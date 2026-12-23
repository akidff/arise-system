(() => {
  const RECALL_SEC = 120; // 02:00
  const DAILY_CAP = 10;   // Max 10 bonus recall awards per day (anti-spam)

  const RATING_META = {
    clear:   { label: 'ভালোমতো বুঝেছি', xp: 15, days: 7, cls: 'rc-rate-clear', pace: 'pace-ok' },
    partial: { label: 'আংশিক মনে আছে',  xp: 8,  days: 3, cls: 'rc-rate-partial', pace: 'pace-warn' },
    again:   { label: 'আবার পড়তে হবে', xp: 5,  days: 1, cls: 'rc-rate-again', pace: 'pace-bad' }
  };

  const todayStr = () => (typeof localToday === 'function' ? localToday() : iso(new Date()));
  const topicKey = (sub, ch) => `${String(sub || 'Focus').trim()}||${String(ch || '').trim()}`;
  const toast = (m, err) => window.ARISE_TOAST ? window.ARISE_TOAST(m, err) : console.log(m);

  // Subtle Web Audio chime when 02:00 finishes (respects Sound toggle)
  function playRecallChime() {
    try {
      const muted = window.ARISE_STORAGE ? window.ARISE_STORAGE.get('mute') : localStorage.getItem('arise-mute');
      if (muted === '1') return;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      [523.25, 659.25, 783.99].forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.14;
        o.type = 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.08, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
        o.connect(g); g.connect(ac.destination);
        o.start(t); o.stop(t + 0.4);
      });
    } catch (e) {}
  }

  // Build Clear Glass 2-Minute Active Recall Overlay
  const overlay = document.createElement('div');
  overlay.id = 'recall-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', '2-Minute Active Recall');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <div class="rc-card">
      <div class="rc-top">
        <span class="rc-badge"><i class="rc-badge-dot" aria-hidden="true"></i>ACTIVE RECALL · বই বন্ধ করো</span>
        <button type="button" class="rc-skip" id="rc-skip">Skip recall</button>
      </div>

      <div class="rc-topic">
        <b id="rc-topic-title">Focus Session</b>
        <small id="rc-topic-sub">বই বন্ধ রেখে যা মনে আছে লিখে ফেলো</small>
      </div>

      <div class="rc-ring-wrap">
        <svg class="rc-ring-svg" viewBox="0 0 160 160" aria-hidden="true">
          <defs>
            <linearGradient id="rcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#14B8A6"/>
              <stop offset="100%" stop-color="#F59E0B"/>
            </linearGradient>
          </defs>
          <circle class="rc-ring-bg" cx="80" cy="80" r="70"/>
          <circle class="rc-ring-arc" id="rc-arc" cx="80" cy="80" r="70" pathLength="100" stroke-dashoffset="0"/>
        </svg>
        <div class="rc-clock" id="rc-clock">02:00</div>
      </div>

      <div class="rc-controls">
        <button type="button" class="rc-start-btn" id="rc-toggle">Start 2m Recall</button>
        <button type="button" id="rc-ready">I'm Ready Early</button>
      </div>

      <div class="rc-prompts" aria-label="Guiding prompts">
        <button type="button" class="rc-chip" data-rc-prompt="• মূল সূত্র কী: ">মূল সূত্র কী?</button>
        <button type="button" class="rc-chip" data-rc-prompt="• কেন ঘটে: ">কেন ঘটে?</button>
        <button type="button" class="rc-chip" data-rc-prompt="• কোন জায়গাটা আটকে গেল: ">কোন জায়গাটা আটকে গেল?</button>
      </div>

      <textarea id="rc-note" maxlength="800" placeholder="বই না দেখে ২ মিনিটে লেখো: মূল ধারণা, সূত্র, সংজ্ঞা বা যে অংশটা মনে পড়ছে না..."></textarea>

      <div class="rc-rate-box" id="rc-rate-box" hidden>
        <div class="rc-rate-title">কতটা মনে করতে পেরেছ? (Spaced Repetition সিডিউল হবে)</div>
        <div class="rc-rate-grid">
          <button type="button" class="rc-rate-btn rc-rate-clear" data-rc-rate="clear">
            <span>ভালোমতো বুঝেছি</span><small>+15 XP · 7 দিন পর</small>
          </button>
          <button type="button" class="rc-rate-btn rc-rate-partial" data-rc-rate="partial">
            <span>আংশিক মনে আছে</span><small>+8 XP · 3 দিন পর</small>
          </button>
          <button type="button" class="rc-rate-btn rc-rate-again" data-rc-rate="again">
            <span>আবার পড়তে হবে</span><small>+5 XP · 1 দিন পর</small>
          </button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const g = id => document.getElementById(id);
  const clockEl = g('rc-clock');
  const arcEl = g('rc-arc');
  const toggleBtn = g('rc-toggle');
  const noteEl = g('rc-note');
  const rateBox = g('rc-rate-box');

  // Timer state (timestamp-based Date.now() so tab switches never drift)
  let ctx = { subName: '', chTitle: '', subId: '', chId: '' };
  let running = false;
  let startedAt = 0;
  let accMs = 0;
  let rafInterval = null;
  let finished = false;
  let ratingLocked = false;

  const elapsedMs = () => accMs + (running ? Date.now() - startedAt : 0);
  const fmtClock = sec => String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');

  function updateRecallUI() {
    const used = Math.min(RECALL_SEC, Math.floor(elapsedMs() / 1000));
    const left = Math.max(0, RECALL_SEC - used);
    clockEl.textContent = fmtClock(left);
    arcEl.style.strokeDashoffset = String((used / RECALL_SEC) * 100);
    toggleBtn.textContent = finished ? 'Done' : running ? 'Pause' : used > 0 ? 'Resume' : 'Start 2m Recall';
    if (running && left === 0 && !finished) {
      running = false;
      finished = true;
      stopLoop();
      playRecallChime();
      rateBox.hidden = false;
      toggleBtn.textContent = 'Done';
      rateBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function startLoop() {
    if (rafInterval) return;
    rafInterval = setInterval(updateRecallUI, 250);
  }
  function stopLoop() {
    if (rafInterval) { clearInterval(rafInterval); rafInterval = null; }
  }

  function autoExpand() {
    noteEl.style.height = 'auto';
    noteEl.style.height = Math.min(240, Math.max(112, noteEl.scrollHeight)) + 'px';
  }
  noteEl.addEventListener('input', autoExpand);

  function openRecall(subName, chTitle = '', subId = '', chId = '', autoStart = false) {
    ctx = {
      subName: String(subName || 'Focus').trim(),
      chTitle: String(chTitle || '').trim(),
      subId: String(subId || ''),
      chId: String(chId || '')
    };
    running = false; startedAt = 0; accMs = 0; finished = false; ratingLocked = false;
    stopLoop();
    rateBox.querySelectorAll('[data-rc-rate]').forEach(b => b.disabled = false);
    g('rc-topic-title').textContent = ctx.chTitle ? `${ctx.subName} · ${ctx.chTitle}` : ctx.subName;
    noteEl.value = '';
    autoExpand();
    rateBox.hidden = true;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    updateRecallUI();
    if (autoStart) {
      running = true;
      startedAt = Date.now();
      startLoop();
      updateRecallUI();
    }
    setTimeout(() => noteEl.focus(), 120);
  }

  function closeRecall() {
    running = false;
    stopLoop();
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  }

  toggleBtn.addEventListener('click', () => {
    if (finished) return;
    if (running) {
      accMs += Date.now() - startedAt;
      running = false;
      stopLoop();
    } else {
      running = true;
      startedAt = Date.now();
      startLoop();
    }
    updateRecallUI();
  });

  g('rc-ready').addEventListener('click', () => {
    if (running) { accMs += Date.now() - startedAt; running = false; stopLoop(); }
    finished = true;
    rateBox.hidden = false;
    updateRecallUI();
    rateBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  g('rc-skip').addEventListener('click', closeRecall);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeRecall(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) closeRecall();
  });

  overlay.querySelectorAll('[data-rc-prompt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.rcPrompt;
      const cur = noteEl.value;
      noteEl.value = cur && !cur.endsWith('\n') ? `${cur}\n${p}` : `${cur}${p}`;
      autoExpand();
      noteEl.focus();
    });
  });

  function spawnFloat(el, text) {
    const r = el.getBoundingClientRect();
    const chip = document.createElement('span');
    chip.className = 'xp-float';
    chip.textContent = text;
    chip.style.left = (r.left + r.width / 2) + 'px';
    chip.style.top = (r.top - 4) + 'px';
    document.body.appendChild(chip);
    chip.addEventListener('animationend', () => chip.remove(), { once: true });
    setTimeout(() => chip.remove(), 1100);
  }

  // Save private recall rating, brain dump note, spaced repetition date & Bonus XP
  rateBox.addEventListener('click', e => {
    if (ratingLocked) return;
    const btn = e.target.closest('[data-rc-rate]');
    if (!btn) return;
    const rating = btn.dataset.rcRate;
    const meta = RATING_META[rating];
    if (!meta) return;
    ratingLocked = true;
    rateBox.querySelectorAll('[data-rc-rate]').forEach(b => b.disabled = true);

    const t = todayStr();
    const nextDue = shift(t, meta.days);
    const secUsed = Math.min(RECALL_SEC, Math.max(1, Math.floor(elapsedMs() / 1000)));
    const noteText = noteEl.value.trim().slice(0, 800);
    const key = topicKey(ctx.subName, ctx.chTitle);
    let xpGiven = 0;

    if (typeof editSetup === 'function') {
      editSetup(c => {
        if (!c.recall || typeof c.recall !== 'object') c.recall = {};
        if (!c.recallXp || typeof c.recallXp !== 'object') c.recallXp = {};

        const prev = c.recall[key] || { history: [] };
        const hist = Array.isArray(prev.history) ? prev.history.slice(0, 4) : [];
        hist.unshift({ date: t, sec: secUsed, rating, note: noteText });

        c.recall[key] = {
          subName: ctx.subName,
          chTitle: ctx.chTitle,
          subId: ctx.subId || prev.subId || '',
          chId: ctx.chId || prev.chId || '',
          rating,
          lastDate: t,
          nextDue,
          history: hist
        };

        // Flag chapter as high priority if rated "আবার পড়তে হবে"
        if (rating === 'again' && c.syllabus?.subjects) {
          const sub = c.syllabus.subjects.find(s => (ctx.subId && s.id === ctx.subId) || s.name === ctx.subName);
          const ch = sub?.chapters?.find(x => (ctx.chId && x.id === ctx.chId) || x.title === ctx.chTitle);
          if (ch) ch.prio = 'weak';
        }

        // Daily anti-spam cap for bonus XP
        const todayCount = Object.values(c.recallXp).filter(v => v && v.date === t).length;
        if (todayCount < DAILY_CAP) {
          const rid = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4);
          c.recallXp[rid] = { date: t, xp: meta.xp };
          xpGiven = meta.xp;
        }
      });
    }

    if (xpGiven > 0) spawnFloat(btn, `+${xpGiven} XP`);
    toast(`${meta.label} · ${xpGiven ? `+${xpGiven} Bonus XP · ` : ''}পরের রিভিশন ${meta.days} দিন পর!`);
    setTimeout(closeRecall, 360);
    renderDueStrip();
  });

  // === Dashboard "আজকে রিভিশন বাকি (Due for Recall)" Strip ===
  const dueStrip = document.createElement('section');
  dueStrip.id = 'due-recall-strip';
  dueStrip.dataset.page = 'Dashboard';
  dueStrip.hidden = true;
  const appEl = document.getElementById('app');
  const dashSyl = document.getElementById('dash-syl-widget');
  if (dashSyl) dashSyl.before(dueStrip);
  else if (appEl) appEl.prepend(dueStrip);

  function getDueItems() {
    const map = store.setup?.recall;
    if (!map || typeof map !== 'object') return [];
    const t = todayStr();
    return Object.entries(map)
      .filter(([, v]) => v && v.nextDue && v.nextDue <= t)
      .sort((a, b) => a[1].nextDue.localeCompare(b[1].nextDue))
      .slice(0, 6);
  }

  function renderDueStrip() {
    const due = getDueItems();
    const onDash = [...(document.querySelectorAll('#tabs button') || [])]
      .find(b => b.classList.contains('go'))?.textContent?.trim() === 'Dashboard';
    if (!due.length) {
      dueStrip.hidden = true;
      return;
    }
    if (onDash) dueStrip.style.display = '';
    dueStrip.hidden = false;
    dueStrip.innerHTML = `
      <div class="syl-subbar" style="justify-content:space-between;margin-bottom:4px">
        <h2 style="margin:0">আজকে রিভিশন বাকি (Due for Recall)</h2>
        <span class="pace-pill pace-warn">${due.length}টি বাকি</span>
      </div>
      <div class="due-recall-list">
        ${due.map(([, v]) => {
          const rm = RATING_META[v.rating] || RATING_META.partial;
          const label = v.chTitle ? `${v.chTitle}` : v.subName;
          return `<div class="due-recall-item">
            <div class="due-recall-info">
              <b>${esc(label)}</b>
              <small>${esc(v.subName)} · <span class="pace-pill ${rm.pace}" style="padding:1px 6px;font-size:.66rem">${esc(rm.label)}</span></small>
            </div>
            <button type="button" class="due-recall-btn" data-revise-sub="${esc(v.subName)}" data-revise-ch="${esc(v.chTitle || '')}">Revise Now</button>
          </div>`;
        }).join('')}
      </div>
    `;
  }

  dueStrip.addEventListener('click', e => {
    const b = e.target.closest('[data-revise-sub]');
    if (!b) return;
    const sub = b.dataset.reviseSub;
    const ch = b.dataset.reviseCh;
    const tabs = document.getElementById('tabs');
    const timerBtn = tabs ? [...tabs.querySelectorAll('button')].find(x => x.textContent.trim() === 'Focus Timer') : null;
    if (timerBtn) timerBtn.click();
    if (typeof window.ARISE_SYNC_TIMER_PICKER === 'function') {
      window.ARISE_SYNC_TIMER_PICKER(sub, ch);
    }
    toast(`রিভিশনের জন্য প্রস্তুত: ${sub}`);
    setTimeout(() => document.getElementById('tgo')?.focus(), 80);
  });

  // === Hook Focus Timer Finish & Log + Natural Completion ===
  const getCurrentTimerTopic = () => {
    const raw = (document.getElementById('tsub')?.value || '').trim();
    if (raw.includes(' — ')) {
      const [s, ...rest] = raw.split(' — ');
      return { subName: s.trim(), chTitle: rest.join(' — ').trim() };
    }
    return { subName: raw || 'Focus', chTitle: '' };
  };

  window.ARISE_ON_TIMER_COMPLETE = () => {
    const { subName, chTitle } = getCurrentTimerTopic();
    openRecall(subName, chTitle, '', '', false);
  };

  const tlog = document.getElementById('tlog');
  if (tlog) {
    const origClick = tlog.onclick;
    tlog.onclick = function (e) {
      const topic = getCurrentTimerTopic();
      if (origClick) origClick.call(this, e);
      const tmsgTxt = document.getElementById('tmsg')?.textContent || '';
      if (/^Logged\s+\d+/.test(tmsgTxt)) {
        setTimeout(() => openRecall(topic.subName, topic.chTitle, '', '', false), 140);
      }
    };
  }

  // Public API for Syllabus chapters & History Drawer
  window.ARISE_RECALL = {
    open: openRecall,
    getHistory: (subName, chTitle) => {
      const rec = store.setup?.recall?.[topicKey(subName, chTitle)];
      return Array.isArray(rec?.history) ? rec.history : [];
    },
    ratingMeta: RATING_META,
    renderDueStrip
  };

  if (typeof window.render === 'function') {
    const baseR = window.render;
    window.render = function () {
      baseR();
      renderDueStrip();
    };
  }

  // Hook reactive zero-refresh session reset & hydrate
  if (window.ARISE_SESSION) {
    window.ARISE_SESSION.onReset(() => {
      closeRecall();
      startedAt = 0; accMs = 0; finished = false; ratingLocked = false;
      ctx = { subName: '', chTitle: '', subId: '', chId: '' };
      if (noteEl) noteEl.value = '';
      dueStrip.hidden = true;
      dueStrip.innerHTML = '';
    });
    window.ARISE_SESSION.onHydrate(() => {
      renderDueStrip();
    });
  }

  renderDueStrip();
})();
