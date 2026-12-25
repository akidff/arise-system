(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  /* 1. visionOS Interactive Pointer-Tracking Specular Glass Sheen */
  if (finePointer && !reduced) {
    let raf = 0, lastTarget = null, lx = 0, ly = 0;
    document.addEventListener('pointermove', e => {
      const el = e.target.closest('section, .today, .target, .podium div, button.go, #now, .cg-card, #exam-modal .exm-card, #recall-overlay .rc-card, #cmd-k .ck-card, #cal-pop, #history-banner, #standing, #date-pill, .syllabus-card');
      if (!el) return;
      lastTarget = el; lx = e.clientX; ly = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!lastTarget) return;
        const r = lastTarget.getBoundingClientRect();
        lastTarget.style.setProperty('--mouse-x', (lx - r.left) + 'px');
        lastTarget.style.setProperty('--mouse-y', (ly - r.top) + 'px');
      });
    }, { passive: true });
  }

  /* 2. Sliding Glass Pill Indicator (Tabs & Segmented Controls) */
  function attachSlidingPill(container, itemSelector, activeSelector, cls) {
    if (!container) return null;
    let pill = container.querySelector('.' + cls);
    if (!pill) {
      pill = document.createElement('span');
      pill.className = cls;
      pill.setAttribute('aria-hidden', 'true');
      container.prepend(pill);
    }
    const move = (instant) => {
      const candidates = [...container.querySelectorAll(activeSelector)].filter(el => el.offsetWidth > 0 && el.offsetHeight > 0);
      const active = candidates.find(el => el.id === 'mobile-more-btn' && el.classList.contains('active')) || candidates[0];
      if (!active) {
        pill.style.opacity = '0';
        return;
      }
      if (instant) pill.style.transition = 'none';
      pill.style.width = active.offsetWidth + 'px';
      pill.style.height = active.offsetHeight + 'px';
      pill.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
      pill.style.opacity = '1';
      if (instant) requestAnimationFrame(() => { pill.style.transition = ''; });
    };
    const update = () => requestAnimationFrame(() => move(false));
    container.addEventListener('click', e => {
      if (e.target.closest(itemSelector)) {
        requestAnimationFrame(() => requestAnimationFrame(() => move(false)));
      }
    });
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => move(true)).observe(container);
    }
    window.addEventListener('resize', () => move(true), { passive: true });
    move(true);
    return { move, update };
  }

  const tabsElNode = document.getElementById('tabs');
  const tabsCtrl = attachSlidingPill(tabsElNode, 'button', 'button.go, button#mobile-more-btn.active', 'tab-indicator');
  if (tabsElNode && tabsCtrl) {
    new MutationObserver(() => tabsCtrl.update()).observe(tabsElNode, {
      attributes: true,
      subtree: true,
      attributeFilter: ['class']
    });
  }
  const lbfCtrl = attachSlidingPill(document.getElementById('lbf'), 'button', 'button.go', 'seg-indicator');
  const modesCtrl = attachSlidingPill(document.getElementById('modes'), 'button', 'button.go', 'seg-indicator');
  const sylGrpCtrl = attachSlidingPill(document.getElementById('syl-group-seg'), 'button', 'button.seg-on', 'seg-indicator');

  // Theme buttons don't set .go by default — skip when upgraded to live .theme-grid preview cards
  const themesEl = document.getElementById('themes');
  if (themesEl && !themesEl.classList.contains('theme-grid') && !window.ARISE_THEME) {
    const syncThemeActive = () => {
      let cur = 'Hunter Blue';
      try { cur = (window.ARISE_STORAGE ? window.ARISE_STORAGE.get('theme') : localStorage.getItem('arise-theme')) || 'Hunter Blue'; } catch (e) {}
      themesEl.querySelectorAll('button').forEach(b => b.classList.toggle('seg-on', b.textContent.trim() === cur));
    };
    syncThemeActive();
    const themesCtrl = attachSlidingPill(themesEl, 'button', 'button.seg-on', 'seg-indicator');
    themesEl.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      themesEl.querySelectorAll('button').forEach(x => x.classList.toggle('seg-on', x === b));
      themesCtrl && themesCtrl.update();
    });
  }

  /* 2b. Command Gate Auth Segmented Toggle + Status Pill Tone (zero change to auth.js logic) */
  const authEl = document.getElementById('auth');
  const authForm = document.getElementById('af');
  let authSegCtrl = null;
  if (authEl && authForm && !document.getElementById('auth-seg') && !document.getElementById('cg-seg')) {
    authEl.dataset.mode = 'signin';
    const seg = document.createElement('div');
    seg.id = 'auth-seg';
    seg.setAttribute('role', 'tablist');
    seg.setAttribute('aria-label', 'Authentication mode');
    seg.innerHTML = '<button type="button" role="tab" data-amode="signin" class="seg-on" aria-selected="true">Sign in</button><button type="button" role="tab" data-amode="signup" aria-selected="false">Create account</button>';
    authForm.before(seg);
    authSegCtrl = attachSlidingPill(seg, 'button', 'button.seg-on', 'seg-indicator');
    const setMode = mode => {
      authEl.dataset.mode = mode;
      seg.querySelectorAll('button').forEach(b => {
        const on = b.dataset.amode === mode;
        b.classList.toggle('seg-on', on);
        b.setAttribute('aria-selected', String(on));
      });
      authSegCtrl && authSegCtrl.update();
    };
    seg.addEventListener('click', e => {
      const b = e.target.closest('[data-amode]');
      if (b) setMode(b.dataset.amode);
    });
    // Allow pressing Enter in Create Account mode to trigger #aup cleanly
    authForm.addEventListener('submit', e => {
      if (authEl.dataset.mode === 'signup') {
        e.preventDefault();
        e.stopImmediatePropagation();
        document.getElementById('aup')?.click();
      }
    }, true);
    // Color #amsg pill smoothly for errors vs progress/info messages
    const amsg = document.getElementById('amsg');
    if (amsg) {
      const classifyMsg = () => {
        const t = (amsg.textContent || '').toLowerCase();
        const isErr = /invalid|error|fail|already|weak|wrong|not |needed|limit|expired/.test(t);
        amsg.classList.toggle('is-err', isErr);
      };
      classifyMsg();
      new MutationObserver(classifyMsg).observe(amsg, { childList: true, characterData: true, subtree: true });
    }
    // Replay silky card entrance once auth overlay hides after login
    new MutationObserver(() => {
      if (authEl.hidden) {
        requestAnimationFrame(() => {
          tabsCtrl && tabsCtrl.update();
          animateVisibleCards();
        });
      }
    }).observe(authEl, { attributes: true, attributeFilter: ['hidden'] });
  }

  /* 3. Silky Staggered Card Entrances on View Switch */
  const app = document.getElementById('app');
  function animateVisibleCards() {
    if (reduced || !app) return;
    const targets = [];
    app.querySelectorAll('[data-page]').forEach(node => {
      if (node.style.display === 'none') return;
      if (node.matches('section, .today, .target')) {
        targets.push(node);
      } else {
        node.querySelectorAll(':scope > section, :scope > .today, :scope > .target').forEach(c => targets.push(c));
      }
    });
    targets.forEach((el, idx) => {
      el.classList.remove('enter-card');
      el.style.setProperty('--i', String(Math.min(idx, 10)));
      // Trigger reflow once per card to replay entrance smoothly
      void el.offsetWidth;
      el.classList.add('enter-card');
    });
  }

  const tabsEl = document.getElementById('tabs');
  if (tabsEl) {
    tabsEl.addEventListener('click', e => {
      if (!e.target.closest('button')) return;
      requestAnimationFrame(() => {
        animateVisibleCards();
        lbfCtrl && lbfCtrl.update();
        modesCtrl && modesCtrl.update();
        sylGrpCtrl && sylGrpCtrl.update();
        tabsCtrl && tabsCtrl.update();
      });
    });
  }

  /* 4. Rolling Numeric Transitions (XP, Studied Time, Level, Stats) */
  const prevVals = new WeakMap();
  const activeRafs = new WeakMap();

  function tweenNumber(el, nextNum, formatter, key) {
    if (!el || Number.isNaN(nextNum)) return;
    const prev = prevVals.get(el);
    if (prev && prev.key === key && prev.val === nextNum) return;
    const fromVal = (prev && prev.key === key) ? prev.val : nextNum;
    prevVals.set(el, { key, val: nextNum });
    if (reduced || fromVal === nextNum || Math.abs(nextNum - fromVal) > 50000) return;

    const oldRaf = activeRafs.get(el);
    if (oldRaf) cancelAnimationFrame(oldRaf);

    const start = performance.now();
    const dur = 360;
    const step = now => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = Math.round(fromVal + (nextNum - fromVal) * eased);
      el.textContent = formatter(cur);
      if (t < 1) {
        activeRafs.set(el, requestAnimationFrame(step));
      } else {
        el.textContent = formatter(nextNum);
        activeRafs.delete(el);
      }
    };
    activeRafs.set(el, requestAnimationFrame(step));
  }

  const fmtMin = m => m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60 ? m % 60 + 'm' : '') : m + 'm';
  function parseStudied(txt) {
    const h = /(\d+)\s*h/.exec(txt), m = /(\d+)\s*m/.exec(txt);
    return (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
  }

  function observeRollingValues() {
    const totalEl = document.getElementById('total');
    const dayxpEl = document.getElementById('dayxp');
    const lvEl = document.getElementById('lv');
    if (totalEl) {
      const m = parseStudied(totalEl.textContent);
      tweenNumber(totalEl, m, v => fmtMin(v) + ' studied', 'total');
    }
    if (dayxpEl) {
      const match = /\+(\d+)\s*XP(.*)/.exec(dayxpEl.textContent);
      if (match) {
        const suffix = match[2] || '';
        tweenNumber(dayxpEl, +match[1], v => `+${v} XP${suffix}`, 'dayxp' + suffix);
      }
    }
    if (lvEl) {
      const n = parseInt(lvEl.textContent, 10);
      if (!Number.isNaN(n)) tweenNumber(lvEl, n, v => String(v), 'lv');
    }
    document.querySelectorAll('#stats .big').forEach((el, idx) => {
      const n = parseInt(el.textContent, 10);
      if (!Number.isNaN(n)) tweenNumber(el, n, v => String(v), 'stat-' + idx);
    });
  }

  if (typeof window.render === 'function') {
    const prevRender = window.render;
    window.render = function () {
      prevRender();
      observeRollingValues();
      modesCtrl && modesCtrl.update();
      tabsCtrl && tabsCtrl.update();
    };
  }

  /* 5. Floating Mini +XP Pop Badge on Task / Quest / Habit Completion */
  function spawnXpFloat(target, label) {
    if (reduced || !target) return;
    const r = target.getBoundingClientRect();
    const chip = document.createElement('span');
    chip.className = 'xp-float';
    chip.textContent = label;
    chip.style.left = (r.left + r.width / 2) + 'px';
    chip.style.top = (r.top - 4) + 'px';
    document.body.appendChild(chip);
    chip.addEventListener('animationend', () => chip.remove(), { once: true });
    setTimeout(() => chip.remove(), 1100);
  }

  if (app) {
    app.addEventListener('change', e => {
      const inp = e.target;
      if (inp.type !== 'checkbox' || !inp.checked) return;
      if (inp.dataset.task) {
        const txt = inp.parentNode?.textContent || '';
        const xpM = /\+(\d+)\s*XP/.exec(txt);
        spawnXpFloat(inp, `+${xpM ? xpM[1] : 15} XP`);
      } else if (inp.dataset.habit) {
        spawnXpFloat(inp, '+20 XP');
      } else if (inp.dataset.quest) {
        spawnXpFloat(inp, '+XP');
      }
    }, true);
  }

  /* 6. Breathing Focus Ring Sync (follows live Focus Timer state) */
  const tgo = document.getElementById('tgo');
  const syncTimerBreath = () => {
    const running = tgo && tgo.textContent.trim().toLowerCase() === 'pause';
    document.body.classList.toggle('timer-active', !!running);
  };
  if (tgo) {
    syncTimerBreath();
    new MutationObserver(syncTimerBreath).observe(tgo, { childList: true, characterData: true, subtree: true });
  }

  /* Initial settle + webfont resize sync + restore Leaderboard/Syllabus tab if active before refresh */
  const settle = () => {
    tabsCtrl && tabsCtrl.update();
    lbfCtrl && lbfCtrl.update();
    modesCtrl && modesCtrl.update();
    sylGrpCtrl && sylGrpCtrl.update();
    authSegCtrl && authSegCtrl.update();
  };
  try {
    const savedT = window.ARISE_STORAGE ? window.ARISE_STORAGE.getTab() : sessionStorage.getItem('arise-tab');
    if (savedT === 'Leaderboard' || savedT === 'Syllabus') {
      const btn = [...(tabsEl?.querySelectorAll('button') || [])].find(b => b.textContent.trim() === savedT);
      if (btn) btn.click();
    }
  } catch (e) {}
  if (tabsEl) {
    tabsEl.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b) { try { window.ARISE_STORAGE ? window.ARISE_STORAGE.setTab(b.textContent.trim()) : sessionStorage.setItem('arise-tab', b.textContent.trim()); } catch (err) {} }
    });
  }
  requestAnimationFrame(() => {
    settle();
    animateVisibleCards();
  });
  window.addEventListener('load', settle, { once: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(settle).catch(() => {});
  }
})();
