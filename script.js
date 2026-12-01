document.addEventListener('DOMContentLoaded', () => {
  /* =========================================
     1. DOCK DE ACESSIBILIDADE (HOVER / TOQUE)
     ========================================= */
  const htmlEl = document.documentElement;
  const a11yDock = document.getElementById('a11y-dock');
  const a11yTrigger = a11yDock ? a11yDock.querySelector('.a11y-trigger') : null;
  const btnFontDec = document.getElementById('btn-font-dec');
  const btnFontInc = document.getElementById('btn-font-inc');
  const fontScaleDisplay = document.getElementById('font-scale-display');
  const btnUppercase = document.getElementById('btn-uppercase');
  const btnContrast = document.getElementById('btn-contrast');

  const MIN_SCALE = 0.8;
  const MAX_SCALE = 1.5;
  const STEP_SCALE = 0.1;

  let fontScale = parseFloat(localStorage.getItem('fisica_font_scale')) || 1;
  let isUppercase = localStorage.getItem('fisica_uppercase') === 'true';
  let isHighContrast = localStorage.getItem('fisica_high_contrast') === 'true';

  if (a11yDock && a11yTrigger) {
    a11yDock.addEventListener('mouseenter', () => {
      a11yTrigger.setAttribute('aria-expanded', 'true');
    });

    a11yDock.addEventListener('mouseleave', () => {
      if (!a11yDock.classList.contains('open')) {
        a11yTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    a11yTrigger.addEventListener('click', () => {
      const isOpen = a11yDock.classList.toggle('open');
      a11yTrigger.setAttribute('aria-expanded', String(isOpen));
    });
  }

  function applyAccessibilityState() {
    fontScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(fontScale * 10) / 10));
    htmlEl.style.setProperty('--font-scale', fontScale);
    if (fontScaleDisplay) fontScaleDisplay.textContent = `${Math.round(fontScale * 100)}%`;

    if (btnFontDec) btnFontDec.disabled = fontScale <= MIN_SCALE;
    if (btnFontInc) btnFontInc.disabled = fontScale >= MAX_SCALE;

    htmlEl.classList.toggle('uppercase-mode', isUppercase);
    if (btnUppercase) {
      btnUppercase.setAttribute('aria-pressed', String(isUppercase));
      btnUppercase.textContent = isUppercase ? 'AA' : 'Aa';
    }

    htmlEl.classList.toggle('high-contrast', isHighContrast);
    if (btnContrast) {
      btnContrast.setAttribute('aria-pressed', String(isHighContrast));
    }

    localStorage.setItem('fisica_font_scale', String(fontScale));
    localStorage.setItem('fisica_uppercase', String(isUppercase));
    localStorage.setItem('fisica_high_contrast', String(isHighContrast));
  }

  if (btnFontDec) {
    btnFontDec.addEventListener('click', () => {
      fontScale -= STEP_SCALE;
      applyAccessibilityState();
    });
  }

  if (btnFontInc) {
    btnFontInc.addEventListener('click', () => {
      fontScale += STEP_SCALE;
      applyAccessibilityState();
    });
  }

  if (btnUppercase) {
    btnUppercase.addEventListener('click', () => {
      isUppercase = !isUppercase;
      applyAccessibilityState();
    });
  }

  if (btnContrast) {
    btnContrast.addEventListener('click', () => {
      isHighContrast = !isHighContrast;
      applyAccessibilityState();
    });
  }

  applyAccessibilityState();

  /* =========================================
     2. INTERAÇÃO DA MAÇÃ NO HERO
     ========================================= */
  const btnAppleDrop = document.getElementById('btn-apple-drop');
  const fallingApple = document.getElementById('falling-apple');

  if (btnAppleDrop && fallingApple) {
    btnAppleDrop.addEventListener('click', () => {
      fallingApple.classList.remove('dropped');
      void fallingApple.offsetWidth;
      fallingApple.classList.add('dropped');
    });
  }

  /* =========================================
     3. SIMULADOR DA 2ª LEI DE NEWTON (CORRIGIDO)
     ========================================= */
  const inputMassa = document.getElementById('input-massa');
  const inputAceleracao = document.getElementById('input-aceleracao');
  const outMassa = document.getElementById('out-massa');
  const outAceleracao = document.getElementById('out-aceleracao');
  const outForca = document.getElementById('out-forca');
  const outVelocidade = document.getElementById('out-velocidade');
  const stageStatus = document.getElementById('stage-status');

  const simBlock = document.getElementById('sim-block');
  const blockFace = simBlock ? simBlock.querySelector('.block-face') : null;
  const blockLabel = document.getElementById('block-label');
  const forceVector = document.getElementById('force-vector');
  const vectorLabel = document.getElementById('vector-label');
  const trackArea = document.querySelector('.track-area');

  const btnSimToggle = document.getElementById('btn-sim-toggle');
  const btnSimReset = document.getElementById('btn-sim-reset');

  let posX = 0;
  let velocity = 0;
  let isRunning = true;

  function updatePhysicsReadout() {
    if (!inputMassa || !inputAceleracao) return;

    const m = parseFloat(inputMassa.value);
    const a = parseFloat(inputAceleracao.value);
    const f = m * a;

    if (outMassa) outMassa.textContent = `${m} kg`;
    if (outAceleracao) outAceleracao.textContent = `${a} m/s²`;
    if (outForca) outForca.textContent = `${f.toFixed(1)} N`;

    if (simBlock) {
      const blockSize = 64 + Math.round((m / 50) * 42);
      simBlock.style.width = `${blockSize}px`;
      simBlock.style.height = `${blockSize}px`;
    }
    if (blockLabel) blockLabel.textContent = `${m} kg`;

    if (forceVector && stageStatus) {
      if (f === 0) {
        forceVector.style.display = 'none';
        if (blockFace) blockFace.textContent = velocity > 0 ? '◠‿◠' : '•‿•';
        stageStatus.textContent = velocity > 0 ? '1ª Lei: Inércia (v constante)' : 'Paradinho (F = 0 N)';
      } else {
        forceVector.style.display = 'flex';
        if (blockFace) blockFace.textContent = a > 12 ? '≧◡≦' : '◕‿◕';
        const vectorWidth = Math.min(145, 22 + Math.round((f / 1000) * 125));
        forceVector.style.width = `${vectorWidth}px`;
        if (vectorLabel) vectorLabel.textContent = `${f.toFixed(0)} N`;
        stageStatus.textContent = isRunning ? 'Acelerando!' : 'Pausado';
      }
    }
  }

  // Loop de animação usando setInterval (funciona em 100% dos navegadores)
  setInterval(() => {
    if (!isRunning || !inputAceleracao || !simBlock || !trackArea) return;

    const dt = 0.03; // 30ms
    const a = parseFloat(inputAceleracao.value);
    velocity += a * dt;
    if (velocity > 60) velocity = 60;

    posX += velocity * 14 * dt;
    const trackWidth = trackArea.offsetWidth || 400;
    const blockWidth = simBlock.offsetWidth || 76;
    const maxTrack = Math.max(120, trackWidth - blockWidth - 40);

    if (posX > maxTrack) {
      posX = 0;
    }

    simBlock.style.left = `${posX}px`;
    if (outVelocidade) outVelocidade.textContent = `${velocity.toFixed(1)} m/s`;

    if (a === 0 && velocity > 0 && stageStatus) {
      stageStatus.textContent = '1ª Lei: Inércia (v constante)';
    }
  }, 30);

  if (inputMassa) inputMassa.addEventListener('input', updatePhysicsReadout);
  if (inputAceleracao) inputAceleracao.addEventListener('input', updatePhysicsReadout);

  if (btnSimToggle) {
    btnSimToggle.addEventListener('click', () => {
      isRunning = !isRunning;
      btnSimToggle.textContent = isRunning ? '⏸️ Pausar' : '▶️ Continuar';
      updatePhysicsReadout();
    });
  }

  if (btnSimReset) {
    btnSimReset.addEventListener('click', () => {
      posX = 0;
      velocity = 0;
      if (simBlock) simBlock.style.left = '0px';
      if (outVelocidade) outVelocidade.textContent = '0.0 m/s';
      updatePhysicsReadout();
    });
  }

  updatePhysicsReadout();

  /* =========================================
     4. QUIZ INTERATIVO
     ========================================= */
  const quizForm = document.getElementById('quiz-form');
  const btnQuizReset = document.getElementById('btn-quiz-reset');
  const quizScore = document.getElementById('quiz-score');

  const answers = {
    q1: {
      correct: 'b',
      explanation: 'Isso mesmo! ✨ Pela 2ª Lei de Newton, a = F / m = 20 N / 5 kg = 4 m/s².'
    },
    q2: {
      correct: 'b',
      explanation: 'Acertou! 🌟 Ação e reação atuam em corpos diferentes, por isso não se anulam.'
    },
    q3: {
      correct: 'b',
      explanation: 'Perfeito! 🚀 Pela 1ª Lei (Inércia), sem força resultante ela segue em frente com velocidade constante.'
    }
  };

  if (quizForm) {
    quizForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let score = 0;
      const total = Object.keys(answers).length;

      for (const [qKey, data] of Object.entries(answers)) {
        const selected = quizForm.querySelector(`input[name="${qKey}"]:checked`);
        const fbEl = document.getElementById(`fb-${qKey}`);
        if (!fbEl) continue;

        if (!selected) {
          fbEl.textContent = 'Escolha uma opção antes de verificar 😊';
          fbEl.className = 'quiz-feedback err';
          continue;
        }

        if (selected.value === data.correct) {
          score++;
          fbEl.textContent = data.explanation;
          fbEl.className = 'quiz-feedback ok';
        } else {
          fbEl.textContent = `Quase lá! ${data.explanation.replace(/^.*?[!✨🌟🚀]\s*/, '')}`;
          fbEl.className = 'quiz-feedback err';
        }
      }

      const stars = '⭐'.repeat(score);
      if (quizScore) quizScore.textContent = `Você acertou ${score} de ${total}! ${stars}`;
    });
  }

  if (btnQuizReset && quizForm) {
    btnQuizReset.addEventListener('click', () => {
      quizForm.reset();
      if (quizScore) quizScore.textContent = '';
      ['q1', 'q2', 'q3'].forEach((qKey) => {
        const fbEl = document.getElementById(`fb-${qKey}`);
        if (fbEl) {
          fbEl.textContent = '';
          fbEl.className = 'quiz-feedback';
        }
      });
    });
  }
});
