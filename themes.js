(() => {
  const THEMES = [
    {
      name: 'Hunter Blue',
      id: 'hunter-blue',
      base: '#060E20',
      a1: '#0B1F4B', a2: '#1D63ED', a3: '#22D3EE',
      b1: '#071022', b2: '#1D63ED', b3: '#22D3EE',
      accent: '#38BDF8',
      ringA: '#1D63ED', ringB: '#22D3EE',
      hueBase: 200,
      preview: 'radial-gradient(circle at 18% 78%, #1D63ED 0%, transparent 62%), radial-gradient(circle at 86% 24%, #22D3EE 0%, transparent 56%), #060E20'
    },
    {
      name: 'Shadow Purple',
      id: 'shadow-purple',
      base: '#0A0716',
      a1: '#1E1348', a2: '#4F46E5', a3: '#9333EA',
      b1: '#0D0820', b2: '#4F46E5', b3: '#A855F7',
      accent: '#A78BFA',
      ringA: '#4F46E5', ringB: '#A78BFA',
      hueBase: 258,
      preview: 'radial-gradient(circle at 18% 78%, #4F46E5 0%, transparent 62%), radial-gradient(circle at 86% 24%, #9333EA 0%, transparent 56%), #0A0716'
    },
    {
      name: 'Crimson Gate',
      id: 'crimson-gate',
      base: '#12060A',
      a1: '#3F0D18', a2: '#DC2626', a3: '#F97316',
      b1: '#18080D', b2: '#E11D48', b3: '#FB923C',
      accent: '#FB7185',
      ringA: '#DC2626', ringB: '#FB923C',
      hueBase: 352,
      preview: 'radial-gradient(circle at 18% 78%, #DC2626 0%, transparent 62%), radial-gradient(circle at 86% 24%, #F97316 0%, transparent 56%), #12060A'
    },
    {
      name: 'Emerald Aura',
      id: 'emerald-aura',
      base: '#04110E',
      a1: '#063830', a2: '#0D9488', a3: '#10B981',
      b1: '#051A15', b2: '#0D9488', b3: '#34D399',
      accent: '#34D399',
      ringA: '#0D9488', ringB: '#34D399',
      hueBase: 160,
      preview: 'radial-gradient(circle at 18% 78%, #0D9488 0%, transparent 62%), radial-gradient(circle at 86% 24%, #10B981 0%, transparent 56%), #04110E'
    },
    {
      name: 'Obsidian Crystal',
      id: 'obsidian-crystal',
      base: '#06070A',
      a1: '#1E293B', a2: '#64748B', a3: '#CBD5E1',
      b1: '#090B10', b2: '#475569', b3: '#94A3B8',
      accent: '#E2E8F0',
      ringA: '#94A3B8', ringB: '#38BDF8',
      hueBase: 210,
      preview: 'radial-gradient(circle at 18% 78%, #64748B 0%, transparent 62%), radial-gradient(circle at 86% 24%, #CBD5E1 0%, transparent 52%), #06070A'
    }
  ];

  const LEGACY_MAP = {
    'Clean OLED Dark': 'Obsidian Crystal',
    'hunter-blue': 'Hunter Blue',
    'shadow-purple': 'Shadow Purple',
    'crimson-gate': 'Crimson Gate',
    'emerald-aura': 'Emerald Aura',
    'obsidian-crystal': 'Obsidian Crystal'
  };

  const GLOBAL_KEY = 'arise-theme-global';
  const findTheme = raw => {
    const mapped = LEGACY_MAP[raw] || raw;
    return THEMES.find(t => t.name === mapped || t.id === mapped) || THEMES[0];
  };

  let active = THEMES[0];

  function updateSilkStops(t) {
    const setStops = (gradId, colors) => {
      const grad = document.getElementById(gradId);
      if (!grad) return;
      const stops = grad.querySelectorAll('stop');
      colors.forEach((c, idx) => {
        if (stops[idx]) stops[idx].setAttribute('stop-color', c);
      });
    };
    setStops('silkG1', [t.a1, t.a2, t.a3]);
    setStops('silkG2', [t.a3, t.a2, t.a1]);
    setStops('silkG3', [t.b1, t.b2, t.b3]);

    // Sync Focus Timer circular progress ring gradient
    const tGrad = document.getElementById('tRingGrad');
    if (tGrad) {
      const st = tGrad.querySelectorAll('stop');
      if (st[0]) st[0].setAttribute('stop-color', t.ringA);
      if (st[1]) st[1].setAttribute('stop-color', t.ringB);
    }
  }

  function updateMetaThemeColor(hex) {
    let m = document.querySelector('meta[name="theme-color"]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'theme-color';
      document.head.appendChild(m);
    }
    m.setAttribute('content', hex);
  }

  function syncCards() {
    const box = document.getElementById('themes');
    if (!box) return;
    box.querySelectorAll('.theme-card').forEach(btn => {
      const on = btn.dataset.themeId === active.id;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  function applyTheme(rawName, persist = true) {
    const t = findTheme(rawName);
    active = t;
    document.documentElement.dataset.ariseTheme = t.id;
    document.documentElement.style.background = t.base;
    document.body.classList.toggle('oled', t.id === 'obsidian-crystal');
    const silkBg = document.getElementById('silk-bg');
    if (silkBg) silkBg.style.filter = '';
    document.documentElement.style.filter = '';
    updateSilkStops(t);
    updateMetaThemeColor(t.base);
    syncCards();

    if (persist) {
      try { localStorage.setItem(GLOBAL_KEY, t.id); } catch (e) {}
      try {
        if (window.ARISE_STORAGE?.uid?.()) window.ARISE_STORAGE.set('theme', t.name);
        else localStorage.setItem('arise-theme', t.name);
      } catch (e) {}
    }

    // Re-tint Last 7 Days stacked bars immediately without flicker
    if (typeof window.render === 'function') {
      try { window.render(); } catch (e) {}
    }
  }

  function renderThemeCards() {
    const box = document.getElementById('themes');
    if (!box) return;
    box.className = 'theme-grid';
    box.innerHTML = THEMES.map(t => `
      <button type="button" class="theme-card ${t.id === active.id ? 'is-active' : ''}" data-theme-id="${t.id}" data-theme-name="${t.name}" aria-pressed="${t.id === active.id}">
        <div class="tc-swatch" style="background:${t.preview}">
          <div class="tc-glass">
            <i style="background:${t.accent}"></i>
            <b></b>
          </div>
        </div>
        <div class="tc-meta">
          <span>${t.name}</span>
          <span class="tc-check" aria-hidden="true">✓</span>
        </div>
      </button>
    `).join('');

    box.onclick = e => {
      const btn = e.target.closest('.theme-card');
      if (!btn) return;
      applyTheme(btn.dataset.themeId, true);
    };
  }

  window.ARISE_THEME = {
    list: () => THEMES.slice(),
    get: () => active,
    hueBase: () => active.hueBase,
    set: (name, persist = true) => applyTheme(name, persist),
    renderCards: renderThemeCards
  };

  // Restore saved theme immediately (checking per-user storage first, then global pre-paint key)
  let initial = 'hunter-blue';
  try {
    initial =
      (window.ARISE_STORAGE?.uid?.() ? window.ARISE_STORAGE.get('theme') : null) ||
      localStorage.getItem(GLOBAL_KEY) ||
      localStorage.getItem('arise-theme') ||
      document.documentElement.dataset.ariseTheme ||
      'hunter-blue';
  } catch (e) {}

  renderThemeCards();
  applyTheme(initial, false);

  // Sync timer gradient once timer-ui.js creates #tRingGrad
  setTimeout(() => updateSilkStops(active), 120);

  // Re-apply active user's preferred theme on zero-refresh account switch
  if (window.ARISE_SESSION) {
    window.ARISE_SESSION.onHydrate(() => {
      let saved = null;
      try {
        saved = window.ARISE_STORAGE?.get?.('theme') || localStorage.getItem(GLOBAL_KEY);
      } catch (e) {}
      if (saved) applyTheme(saved, false);
      else updateSilkStops(active);
    });
  }
})();
