(() => {
  const DATA = window.APP_DATA;
  const STORAGE_KEY = 'lamarti_pdhi_app_v1';
  const THUMB_CACHE_KEY = 'lamarti_wiki_thumbs_v1';

  const POLE_ICONS = {
    factory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20h20M4 20V10l6 4V10l6 4V4h4v16"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    state: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M4 18h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 3l9 5H3l9-5Z"/></svg>',
    community: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>',
    people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20v-1a5 5 0 0 1 10 0v1M14 20v-1a4 4 0 0 1 7 0v1"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 11 18-5v12L3 14v-3Z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>'
  };

  let thumbCache = {};
  try {
    thumbCache = JSON.parse(localStorage.getItem(THUMB_CACHE_KEY) || '{}');
  } catch (e) {
    thumbCache = {};
  }

  function getInitials(name) {
    return name
      .replace(/["'()]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2 || w === 'Che')
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('');
  }

  function fetchProfilePhoto(profile, imgEl) {
    if (!profile.wiki || !imgEl) return;
    if (thumbCache[profile.wiki]) {
      imgEl.src = thumbCache[profile.wiki];
      imgEl.classList.remove('hidden');
      return;
    }
    fetch(`https://es.wikipedia.org/api/rest_v1/page/summary/${profile.wiki}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        const src = json?.thumbnail?.source;
        if (src) {
          thumbCache[profile.wiki] = src;
          try {
            localStorage.setItem(THUMB_CACHE_KEY, JSON.stringify(thumbCache));
          } catch (e) {}
          imgEl.src = src;
          imgEl.classList.remove('hidden');
        }
      })
      .catch(() => {});
  }

  const state = {
    section: 'hub', // 'hub' | 'pizarron' | 'axes'
    activeTab: '',
    quizIndex: 0,
    answers: new Array(DATA.questions.length).fill(null),
    quizCompleted: false
  };

  // Load saved local 12 Axes progress (solo en este dispositivo)
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved) {
      if (Array.isArray(saved.answers) && saved.answers.length === DATA.questions.length) {
        state.answers = saved.answers;
      }
      state.quizCompleted = Boolean(saved.quizCompleted);
    }
  } catch (e) {
    console.warn('No se pudo cargar estado previo', e);
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          answers: state.answers,
          quizCompleted: state.quizCompleted
        })
      );
    } catch (e) {
      // ignore
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  // ARCHIVE HUB NAVIGATION (Formación y Plenario cerrados; solo Pizarrón lectura y 12 Axes abiertos)
  function goHome() {
    state.section = 'hub';
    state.activeTab = '';
    document.getElementById('hub-view').classList.remove('hidden');
    document.getElementById('nav-archivo').classList.add('hidden');
    document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
    const subEl = document.getElementById('topbar-sub');
    if (subEl) subEl.textContent = 'Archivo 2026 · Formación 23/11 & Plenario fin de año';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function switchTab(tabId) {
    if (tabId !== 'pizarron' && tabId !== 'axes') {
      showToast('Esta instancia ya finalizó y está cerrada.');
      goHome();
      return;
    }
    state.section = tabId;
    state.activeTab = tabId;
    document.getElementById('hub-view').classList.add('hidden');
    document.getElementById('nav-archivo').classList.remove('hidden');
    document.querySelectorAll('#nav-archivo .step-btn[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabId}`);
    });
    const subEl = document.getElementById('topbar-sub');
    if (subEl) {
      subEl.textContent =
        tabId === 'pizarron'
          ? 'Pizarrón Colectivo · Solo lectura · Formación 23/11'
          : '12 Axes · Brújula interna de Patria Grande (práctica local)';
    }
    if (tabId === 'pizarron') fetchPizarron();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('btn-open-pizarron')?.addEventListener('click', () => switchTab('pizarron'));
  document.getElementById('btn-open-axes')?.addEventListener('click', () => switchTab('axes'));
  document.getElementById('brand-home-btn')?.addEventListener('click', goHome);
  document.querySelectorAll('[data-back-hub]').forEach((btn) => {
    btn.addEventListener('click', goHome);
  });
  document.querySelectorAll('.step-btn[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goto));
  });

  // ==========================================
  // MODULE 1: 12 AXES PATRIA GRANDE
  // ==========================================
  const elIntro = document.getElementById('axes-intro');
  const elQuiz = document.getElementById('axes-quiz');
  const elResults = document.getElementById('axes-results');
  const btnViewSaved = document.getElementById('btn-view-saved-results');

  if (state.quizCompleted) {
    btnViewSaved.classList.remove('hidden');
  }

  document.getElementById('btn-start-quiz').addEventListener('click', () => {
    state.quizIndex = 0;
    state.answers.fill(null);
    state.quizCompleted = false;
    saveState();
    elIntro.classList.add('hidden');
    elResults.classList.add('hidden');
    elQuiz.classList.remove('hidden');
    renderQuestion();
  });

  btnViewSaved.addEventListener('click', () => {
    elIntro.classList.add('hidden');
    elQuiz.classList.add('hidden');
    elResults.classList.remove('hidden');
    renderResults();
  });

  document.getElementById('btn-retake-quiz').addEventListener('click', () => {
    state.quizIndex = 0;
    state.answers.fill(null);
    state.quizCompleted = false;
    saveState();
    elResults.classList.add('hidden');
    elQuiz.classList.remove('hidden');
    renderQuestion();
  });

  document.getElementById('btn-reset-quiz').addEventListener('click', () => {
    state.quizIndex = 0;
    state.answers.fill(null);
    renderQuestion();
  });

  document.getElementById('btn-prev-q').addEventListener('click', () => {
    if (state.quizIndex > 0) {
      state.quizIndex--;
      renderQuestion();
    }
  });

  function advanceOrFinish() {
    if (state.quizIndex < DATA.questions.length - 1) {
      state.quizIndex++;
      saveState();
      renderQuestion();
    } else {
      state.quizCompleted = true;
      saveState();
      btnViewSaved.classList.remove('hidden');
      elQuiz.classList.add('hidden');
      elResults.classList.remove('hidden');
      renderResults();
    }
  }

  document.getElementById('btn-next-q').addEventListener('click', () => {
    if (state.answers[state.quizIndex] === null) {
      state.answers[state.quizIndex] = 0; // neutral si saltea
    }
    advanceOrFinish();
  });

  document.querySelectorAll('.likert-btn-clean').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = Number(btn.dataset.value);
      state.answers[state.quizIndex] = val;
      saveState();
      const autoAdv = document.getElementById('chk-auto-advance')?.checked;
      if (autoAdv) {
        advanceOrFinish();
      } else {
        renderQuestion();
      }
    });
  });

  function buildRadarSVG(values6, accentColor = '#178548') {
    const cx = 140;
    const cy = 135;
    const maxR = 88;
    const n = 6;
    const labels = ['Desarrollo', 'Estado/Com.', 'Patria Gde.', 'Escuela', 'Tecnología', 'Método'];

    const pt = (idx, r) => {
      const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
      return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
    };

    const rings = [0.25, 0.5, 0.75, 1]
      .map((f) => {
        const pts = Array.from({ length: n }, (_, i) => pt(i, maxR * f).map((v) => v.toFixed(1)).join(',')).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="#dce2ec" stroke-width="1" />`;
      })
      .join('');

    const spokes = Array.from({ length: n }, (_, i) => {
      const [x, y] = pt(i, maxR);
      const [lx, ly] = pt(i, maxR + 20);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#dce2ec" stroke-width="1" />
        <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#525d73">${labels[i]}</text>
      `;
    }).join('');

    const dataPts = values6.map((v, i) => pt(i, (Math.max(12, v) / 100) * maxR));
    const polyStr = dataPts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const dots = dataPts
      .map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${accentColor}" stroke="#fff" stroke-width="1.5" />`)
      .join('');

    return `
      <svg viewBox="0 0 280 270" aria-label="Gráfico radar de 6 ejes">
        ${rings}
        ${spokes}
        <polygon points="${polyStr}" fill="${accentColor}" fill-opacity="0.22" stroke="${accentColor}" stroke-width="2.2" />
        <circle cx="${cx}" cy="${cy}" r="3" fill="#11223a" />
        ${dots}
      </svg>
    `;
  }

  // Hero radar presets & 01 / EL MODELO explorer
  const HERO_PRESETS = [
    { vec: [24, 22, 82, 28, 36, 20], axisIdx: 0, title: 'Perfil: Pedagogía Popular & Periferias', score: 78 },
    { vec: [84, 86, 48, 66, 72, 82], axisIdx: 1, title: 'Perfil: Estado Planificador & Industria', score: 85 },
    { vec: [54, 56, 62, 50, 64, 52], axisIdx: 5, title: 'Perfil: Síntesis PDHI & La Martí', score: 62 }
  ];

  function renderHeroRadar(presetIdx) {
    const p = HERO_PRESETS[presetIdx] || HERO_PRESETS[0];
    const wrap = document.getElementById('hero-radar-svg-wrap');
    const footer = document.getElementById('hero-radar-footer');
    if (wrap) wrap.innerHTML = buildRadarSVG(p.vec);
    if (footer) {
      footer.innerHTML = `
        <strong>${p.title}</strong>
        <span class="pill">Afinidad ${p.score}%</span>
      `;
    }
  }

  document.querySelectorAll('#hero-radar-tabs .radar-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#hero-radar-tabs .radar-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderHeroRadar(Number(tab.dataset.preset));
    });
  });
  renderHeroRadar(0);

  let selectedModelIdx = 0;
  function renderModelExplorer() {
    const listEl = document.getElementById('axes-selector-list');
    const focusEl = document.getElementById('axis-focus-card');
    if (!listEl || !focusEl) return;

    listEl.innerHTML = DATA.axes
      .map(
        (ax, idx) => `
        <button class="axis-sel-btn ${idx === selectedModelIdx ? 'active' : ''}" data-ax-idx="${idx}">
          <span class="axis-sel-num">0${idx + 1}</span>
          <span>${ax.name}</span>
        </button>
      `
      )
      .join('');

    listEl.querySelectorAll('.axis-sel-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedModelIdx = Number(btn.dataset.axIdx);
        renderModelExplorer();
      });
    });

    const ax = DATA.axes[selectedModelIdx];
    const firstQ = DATA.questions.find((q) => q.axis === ax.id);
    focusEl.innerHTML = `
      <div class="focus-watermark">0${selectedModelIdx + 1}</div>
      <div class="eyebrow">12 AXES / EN FOCO</div>
      <h3 style="font-size:1.55rem; color:#11223a; margin-bottom:0.65rem;">${ax.name}</h3>
      <p style="color:var(--muted); margin:0;">“${firstQ ? firstQ.text : ''}”</p>
      <div class="focus-spectrum">
        <span style="color:${ax.leftColor}">${ax.leftName}</span>
        <div class="focus-line" style="background: linear-gradient(90deg, ${ax.leftColor}, ${ax.rightColor});"></div>
        <span style="color:${ax.rightColor}; text-align:right;">${ax.rightName}</span>
      </div>
    `;
  }
  renderModelExplorer();

  function renderQuestion() {
    const q = DATA.questions[state.quizIndex];
    const axisKey = q.axis || q.displayAxis;
    const axisObj = DATA.axes.find((a) => a.id === axisKey) || DATA.axes[0];
    const total = DATA.questions.length;
    const answeredCount = state.answers.filter((a) => a !== null).length;
    const pct = Math.round((answeredCount / total) * 100);

    document.getElementById('quiz-progress-text').textContent = `Pregunta ${state.quizIndex + 1} de ${total}`;
    document.getElementById('quiz-pct-text').textContent = `${pct}% completo`;
    document.getElementById('quiz-watermark').textContent = String(state.quizIndex + 1).padStart(2, '0');

    const pillEl = document.getElementById('quiz-axis-pill');
    pillEl.style.background = `${axisObj.leftColor}18`;
    pillEl.style.color = axisObj.leftColor;
    pillEl.innerHTML = `${POLE_ICONS[axisObj.leftIcon] || ''}<span>${axisObj.name}</span>`;

    // 12-segment progress bar (2 questions per segment)
    const segsEl = document.getElementById('quiz-segments');
    const currentSeg = Math.floor(state.quizIndex / 2);
    segsEl.innerHTML = Array.from({ length: 12 }, (_, i) => {
      let cls = 'quiz-seg';
      if (i < currentSeg) cls += ' done';
      else if (i === currentSeg) cls += ' current';
      return `<div class="${cls}"></div>`;
    }).join('');

    const wrap = document.getElementById('quiz-question-wrap');
    if (wrap) {
      wrap.classList.remove('question-animate');
      void wrap.offsetWidth;
      wrap.classList.add('question-animate');
    }
    document.getElementById('quiz-question-text').textContent = q.text;
    document.getElementById('btn-prev-q').disabled = state.quizIndex === 0;
    document.getElementById('btn-next-q').textContent = state.quizIndex === total - 1 ? 'Ver resultados →' : 'Próximo →';

    const currentAns = state.answers[state.quizIndex];
    document.querySelectorAll('.likert-btn-clean').forEach((b) => {
      b.classList.toggle('selected', Number(b.dataset.value) === currentAns);
    });
  }

  // Keyboard shortcuts 1-5 and ArrowLeft when quiz is visible
  document.addEventListener('keydown', (e) => {
    if (state.activeTab !== 'axes' || elQuiz.classList.contains('hidden')) return;
    const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 };
    if (e.key in keyMap) {
      const btns = document.querySelectorAll('.likert-btn-clean');
      btns[keyMap[e.key]]?.click();
    } else if (e.key === 'ArrowLeft' && state.quizIndex > 0) {
      document.getElementById('btn-prev-q').click();
    }
  });

  function computeAxisScores() {
    return DATA.axes.map((axis) => {
      let raw = 0;
      let maxAbs = 0;
      DATA.questions.forEach((q, idx) => {
        if (q.axis === axis.id) {
          const ans = state.answers[idx] || 0;
          raw += ans * q.direction;
          maxAbs += 2; // max value per question is 2
        }
      });
      // Map [-maxAbs, +maxAbs] to [0, 100] for left pole
      const leftPct = Math.round(((raw + maxAbs) / (2 * maxAbs)) * 100);
      const rightPct = 100 - leftPct;
      return { axis, leftPct, rightPct };
    });
  }

  function getVerdict(leftPct, axis) {
    if (leftPct >= 70) return `Fuerte perfil: ${axis.leftName}`;
    if (leftPct >= 56) return `Inclinación a ${axis.leftName}`;
    if (leftPct <= 30) return `Fuerte perfil: ${axis.rightName}`;
    if (leftPct <= 44) return `Inclinación a ${axis.rightName}`;
    return 'Síntesis equilibrada';
  }

  function computeProfileMatches(userVector) {
    const maxDist = Math.sqrt(6 * 100 * 100);
    return DATA.profiles
      .map((p) => {
        let sumSq = 0;
        for (let i = 0; i < 6; i++) {
          const diff = userVector[i] - p.vector[i];
          sumSq += diff * diff;
        }
        const dist = Math.sqrt(sumSq);
        const affinity = Math.max(0, Math.round((1 - dist / maxDist) * 100));
        return { ...p, affinity };
      })
      .sort((a, b) => b.affinity - a.affinity);
  }

  function renderResults() {
    const scores = computeAxisScores();
    const barsEl = document.getElementById('axes-bars-container');
    barsEl.innerHTML = scores
      .map(({ axis, leftPct, rightPct }) => {
        const verdict = getVerdict(leftPct, axis);
        return `
          <div class="axis-item">
            <div class="axis-meta">
              <span class="axis-title">${axis.name}</span>
              <span class="axis-verdict">${verdict}</span>
            </div>
            <div class="axis-poles">
              <span>${axis.leftName}</span>
              <span>${axis.rightName}</span>
            </div>
            <div class="axis-bar-row">
              <div class="pole-badge" style="background:${axis.leftColor}" title="${axis.leftName}">
                ${POLE_ICONS[axis.leftIcon] || ''}
              </div>
              <div class="bar-wrapper">
                <div class="bar-left" data-target="${leftPct}" style="width:50%; background:${axis.leftColor}">
                  ${leftPct >= 14 ? leftPct + '%' : ''}
                </div>
                <div class="bar-right" data-target="${rightPct}" style="width:50%; background:${axis.rightColor}">
                  ${rightPct >= 14 ? rightPct + '%' : ''}
                </div>
              </div>
              <div class="pole-badge" style="background:${axis.rightColor}" title="${axis.rightName}">
                ${POLE_ICONS[axis.rightIcon] || ''}
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        barsEl.querySelectorAll('.bar-left, .bar-right').forEach((bar) => {
          bar.style.width = `${bar.dataset.target}%`;
        });
      });
    });

    const userVec = scores.map((s) => s.leftPct);
    const resultsRadarWrap = document.getElementById('results-radar-svg-wrap');
    if (resultsRadarWrap) {
      resultsRadarWrap.innerHTML = buildRadarSVG(userVec, '#0e5930');
    }

    // Top 3 strongest poles with their historical milestones
    const strongestPoles = scores
      .map(({ axis, leftPct, rightPct }) => {
        const isLeft = leftPct >= rightPct;
        const pct = isLeft ? leftPct : rightPct;
        const key = `${axis.id}_${isLeft ? 'left' : 'right'}`;
        return {
          axisName: axis.name,
          pct,
          key,
          data: DATA.poleMilestones[key]
        };
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 3);

    document.getElementById('dominant-poles-milestones').innerHTML = strongestPoles
      .map(
        (sp, idx) => `
        <div class="match-card ${idx === 0 ? 'top-match' : ''}">
          <div class="match-head">
            <span class="match-type">${sp.axisName}</span>
            <span class="match-pct">${sp.pct}%</span>
          </div>
          <h4>${sp.data.title}</h4>
          <ul style="margin:0.35rem 0 0; padding-left:1.1rem; font-size:0.86rem;">
            ${sp.data.milestones.map((ms) => `<li>${ms}</li>`).join('')}
          </ul>
        </div>
      `
      )
      .join('');

    let internaSum = 0;
    let trapScore = 0;
    let troskoScore = 0;
    const eeGroups = { fiscal: 0, tradicional: 0, mercado: 0 };
    DATA.questions.forEach((q, idx) => {
      const val = state.answers[idx] || 0;
      if (q.axis) {
        internaSum += val;
      } else if (q.eeGroup) {
        trapScore += val;
        eeGroups[q.eeGroup] = (eeGroups[q.eeGroup] || 0) + val;
      }
      if (q.troskoDir) {
        troskoScore += val * q.troskoDir;
      }
    });

    const isTrapTrigger = trapScore >= 4;
    const isBlindReject = internaSum <= -18;
    const isTroskoTrigger = !isTrapTrigger && !isBlindReject && trapScore <= -6 && troskoScore >= 9;
    const eeEl = document.getElementById('easter-egg-alert');

    if (isTroskoTrigger && Array.isArray(DATA.troskoProfiles)) {
      const maxDist6 = Math.sqrt(6 * 100 * 100);
      const eeList = DATA.troskoProfiles
        .map((p) => {
          let sumSq = 0;
          for (let i = 0; i < 6; i++) {
            const diff = userVec[i] - p.vector[i];
            sumSq += diff * diff;
          }
          return { ...p, affinity: Math.max(0, Math.round((1 - Math.sqrt(sumSq) / maxDist6) * 100)) };
        })
        .sort((a, b) => b.affinity - a.affinity);

      const mainEE = eeList[0];
      eeEl.style.background = '#f5f0fb';
      eeEl.style.borderColor = '#6d28d9';
      eeEl.innerHTML = `
        <div class="eyebrow" style="color:#6d28d9;">🚩 EASTER EGG · ALERTA DE ASAMBLEA</div>
        <h3 style="margin-bottom:0.35rem;">¿Seguro/a que no te confundiste de frente?</h3>
        <p style="margin:0;">
          Rechazaste todas las trampas de derecha, pero también marcaste distancia fuerte con el peronismo, las alianzas y el 17 de octubre.
          Estás muy cerca del <strong>Frente de Izquierda</strong> — tu perfil se parece bastante a <strong>${mainEE.name}</strong>.
        </p>
      `;
      eeEl.classList.remove('hidden');

      const constEl = document.getElementById('constellation-matches');
      constEl.innerHTML = eeList
        .map(
          (m, idx) => `
          <div class="match-card ${idx === 0 ? 'top-match' : ''}" style="border-color:#6d28d9; background:#f5f0fb;">
            <div class="match-head">
              <span class="match-type" style="background:#6d28d9;">${m.type}</span>
              <span class="match-pct" style="color:#6d28d9;">${m.affinity}%</span>
            </div>
            <div class="match-identity">
              <div class="match-avatar">
                <span>${getInitials(m.name)}</span>
                <img class="hidden" alt="${m.name}" data-wiki-idx="tr_${idx}" />
              </div>
              <h4>${m.name}</h4>
            </div>
            <p>${m.bio}</p>
          </div>
        `
        )
        .join('');

      eeList.forEach((m, idx) => {
        const img = constEl.querySelector(`img[data-wiki-idx="tr_${idx}"]`);
        if (img) {
          img.onerror = () => img.classList.add('hidden');
          fetchProfilePhoto(m, img);
        }
      });

      document.getElementById('all-profiles-list').innerHTML = '';
      return;
    }

    if ((isTrapTrigger || isBlindReject) && Array.isArray(DATA.easterEggProfiles)) {
      // Map each trap pair [-4, +4] -> [0, 100]
      const fiscalPct = Math.round(((eeGroups.fiscal + 4) / 8) * 100);
      const tradicionalPct = Math.round(((eeGroups.tradicional + 4) / 8) * 100);
      const mercadoPct = Math.round(((eeGroups.mercado + 4) / 8) * 100);
      const eeUserVec = isBlindReject && !isTrapTrigger
        ? [85, 70, 85, ...userVec]
        : [fiscalPct, tradicionalPct, mercadoPct, ...userVec];

      const maxDist9 = Math.sqrt(9 * 100 * 100);
      const eeList = DATA.easterEggProfiles
        .map((p) => {
          let sumSq = 0;
          for (let i = 0; i < 9; i++) {
            const diff = eeUserVec[i] - p.vector[i];
            sumSq += diff * diff;
          }
          return { ...p, affinity: Math.max(0, Math.round((1 - Math.sqrt(sumSq) / maxDist9) * 100)) };
        })
        .sort((a, b) => b.affinity - a.affinity)
        .slice(0, 3);

      const mainEE = eeList[0];
      const reasonTxt = isBlindReject && !isTrapTrigger
        ? 'ya que rechazaste casi todas las afirmaciones del test'
        : 'ya que coincidiste con varias posturas ajenas al programa del PDHI';
      eeEl.style.background = '#fdf3f2';
      eeEl.style.borderColor = 'var(--crimson)';
      eeEl.innerHTML = `
        <div class="eyebrow" style="color:var(--crimson);">⚠️ EASTER EGG · ALERTA DE BRÚJULA</div>
        <h3 style="margin-bottom:0.35rem;">¿Seguro/a que no te confundiste de reunión?</h3>
        <p style="margin:0;">
          Te recomendamos replantearte si pertenecés a <strong>Patria Grande</strong> o revisar un poco tu manera de ver el mundo,
          ${reasonTxt} y tenés un perfil más cercano a <strong>${mainEE.name}</strong>.
        </p>
      `;
      eeEl.classList.remove('hidden');

      const constEl = document.getElementById('constellation-matches');
      constEl.innerHTML = eeList
        .map(
          (m, idx) => `
          <div class="match-card ${idx === 0 ? 'top-match' : ''}" style="border-color:var(--crimson); background:#fdf3f2;">
            <div class="match-head">
              <span class="match-type" style="background:var(--crimson);">${m.type}</span>
              <span class="match-pct" style="color:var(--crimson);">${m.affinity}%</span>
            </div>
            <div class="match-identity">
              <div class="match-avatar">
                <span>${getInitials(m.name)}</span>
                <img class="hidden" alt="${m.name}" data-wiki-idx="ee_${idx}" />
              </div>
              <h4>${m.name}</h4>
            </div>
            <p>${m.bio}</p>
          </div>
        `
        )
        .join('');

      eeList.forEach((m, idx) => {
        const img = constEl.querySelector(`img[data-wiki-idx="ee_${idx}"]`);
        if (img) {
          img.onerror = () => img.classList.add('hidden');
          fetchProfilePhoto(m, img);
        }
      });

      document.getElementById('all-profiles-list').innerHTML = '';
      return;
    }

    eeEl.classList.add('hidden');
    eeEl.style.background = '';
    eeEl.style.borderColor = '';
    eeEl.innerHTML = '';

    const matches = computeProfileMatches(userVec);

    // Pick balanced constellation: top 2 Referente/Prócer, top 1 Movimiento Histórico, top 1 Hito del PDHI
    const topPeople = matches.filter((m) => m.type === 'Referente' || m.type === 'Prócer').slice(0, 2);
    const topMov = matches.find((m) => m.type === 'Movimiento Histórico');
    const topHito = matches.find((m) => m.type === 'Hito del PDHI');
    const featured = [...topPeople, topMov, topHito].filter(Boolean).sort((a, b) => b.affinity - a.affinity);

    const constEl = document.getElementById('constellation-matches');
    constEl.innerHTML = featured
      .map(
        (m, idx) => `
        <div class="match-card ${idx === 0 ? 'top-match' : ''}">
          <div class="match-head">
            <span class="match-type">${m.type}</span>
            <span class="match-pct">${m.affinity}% afinidad</span>
          </div>
          <div class="match-identity">
            <div class="match-avatar">
              <span>${getInitials(m.name)}</span>
              <img class="hidden" alt="${m.name}" data-wiki-idx="${idx}" />
            </div>
            <h4>${m.name}</h4>
          </div>
          <p>${m.bio}</p>
        </div>
      `
      )
      .join('');

    featured.forEach((m, idx) => {
      const img = constEl.querySelector(`img[data-wiki-idx="${idx}"]`);
      if (img) {
        img.onerror = () => img.classList.add('hidden');
        fetchProfilePhoto(m, img);
      }
    });

    const allEl = document.getElementById('all-profiles-list');
    allEl.innerHTML = matches
      .map(
        (m, idx) => `
        <div class="profile-chip">
          <div class="chip-left">
            <div class="chip-avatar">
              <span>${getInitials(m.name)}</span>
              <img class="hidden" alt="${m.name}" data-all-idx="${idx}" />
            </div>
            <span>${m.name} <small style="color:var(--muted)">(${m.type})</small></span>
          </div>
          <strong>${m.affinity}%</strong>
        </div>
      `
      )
      .join('');

    matches.forEach((m, idx) => {
      const img = allEl.querySelector(`img[data-all-idx="${idx}"]`);
      if (img) {
        img.onerror = () => img.classList.add('hidden');
        fetchProfilePhoto(m, img);
      }
    });
  }

  document.getElementById('btn-toggle-all-profiles').addEventListener('click', () => {
    const list = document.getElementById('all-profiles-list');
    list.classList.toggle('hidden');
  });

  document.getElementById('btn-copy-results').addEventListener('click', () => {
    const scores = computeAxisScores();
    const matches = computeProfileMatches(scores.map((s) => s.leftPct));
    const lines = [
      '🧭 *Mi Brújula Patria Grande / La Martí (12 Axes)*',
      ...scores.map(
        (s) => `• *${s.axis.name}*: ${s.leftPct}% ${s.axis.leftName} / ${s.rightPct}% ${s.axis.rightName}`
      ),
      '',
      `✨ *Mayor afinidad*: ${matches[0].name} (${matches[0].affinity}%), ${matches[1].name} (${matches[1].affinity}%), ${matches[2].name} (${matches[2].affinity}%)`
    ];
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      showToast('Resumen copiado al portapapeles');
    });
  });

  // ==========================================
  // PIZARRÓN COLECTIVO (ARCHIVO SOLO LECTURA)
  // ==========================================
  let boardEntries = [];
  const PIZARRON_URL = DATA.firebaseDbUrl ? `${DATA.firebaseDbUrl.replace(/\/+$/, '')}/lamarti_pizarron.json` : '';

  function formatTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  }

  function renderPizarron() {
    const countEl = document.getElementById('board-count');
    if (countEl) countEl.textContent = String(boardEntries.length);
    const sumCountEl = document.getElementById('summary-board-count');
    if (sumCountEl && boardEntries.length > 0) sumCountEl.textContent = String(boardEntries.length);

    const grid = document.getElementById('pizarron-grid');
    if (!grid) return;

    grid.innerHTML = DATA.plan12Ejes
      .map((e) => {
        const items = boardEntries.filter((b) => Number(b.ejeNum) === e.num);
        return `
          <div class="pizarron-eje-card">
            <div class="eje-header">
              <span class="eje-num">Eje ${e.num}</span>
              <span class="eje-group-badge">${items.length} ${items.length === 1 ? 'aporte' : 'aportes'}</span>
            </div>
            <h4>${e.title}</h4>
            <div class="postit-list">
              ${
                items.length
                  ? items
                      .map(
                        (it) => `
                        <div class="postit-card">
                          <div class="postit-meta">
                            <span>${it.group || 'Grupo'}</span>
                            <span>${formatTime(it.createdAt)}</span>
                          </div>
                          <div>${String(it.text || '').replace(/</g, '&lt;').replace(/\n/g, '<br>')}</div>
                        </div>
                      `
                      )
                      .join('')
                  : '<div class="postit-empty">Sin aportes registrados en este eje.</div>'
              }
            </div>
          </div>
        `;
      })
      .join('');
  }

  function fetchPizarron() {
    if (!PIZARRON_URL) {
      renderPizarron();
      return;
    }
    fetch(`${PIZARRON_URL}?t=${Date.now()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) {
          boardEntries = [];
        } else {
          boardEntries = Object.values(data).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
        }
        renderPizarron();
      })
      .catch(() => {
        renderPizarron();
      });
  }

  document.getElementById('btn-refresh-board')?.addEventListener('click', () => {
    fetchPizarron();
    showToast('Pizarrón actualizado (solo lectura)');
  });

  document.getElementById('btn-print-pdf')?.addEventListener('click', () => {
    fetchPizarron();
    setTimeout(() => window.print(), 250);
  });

  document.getElementById('btn-export-notes')?.addEventListener('click', () => {
    const lines = ['# Pizarrón Colectivo · Formación 23/11 · Plan de Educación Humana Integral (La Martí)'];
    let hasItems = false;

    DATA.plan12Ejes.forEach((e) => {
      const items = boardEntries.filter((b) => Number(b.ejeNum) === e.num);
      if (items.length) {
        hasItems = true;
        lines.push(`\n## Eje ${e.num}: ${e.title}`);
        items.forEach((it) => {
          lines.push(`- **${it.group}**: ${it.text}`);
        });
      }
    });

    if (!hasItems) {
      showToast('Todavía no hay aportes cargados en el Pizarrón');
      return;
    }
    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      showToast('Pizarrón copiado al portapapeles');
    });
  });

  // INIT (Solo lectura — sin envíos ni modificaciones en Firebase)
  fetchPizarron();
})();
