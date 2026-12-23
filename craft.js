(() => {
  /* === 1. Page Visibility API — Pause Heavy Ambient Loops When Hidden === */
  const syncVis = () => document.body.classList.toggle('tab-hidden', document.hidden);
  syncVis();
  document.addEventListener('visibilitychange', syncVis, { passive: true });

  /* === 2. Smart Offline / Sync Status Indicator Pill === */
  const statusEl = document.getElementById('status');
  const classifyStatus = () => {
    if (!statusEl) return;
    const raw = (statusEl.textContent || '').trim();
    const t = raw.toLowerCase();
    if (!navigator.onLine) {
      statusEl.dataset.sync = 'offline';
      if (!/offline/.test(t)) statusEl.textContent = 'Offline — saved locally';
      return;
    }
    if (/saving|loading|syncing/.test(t)) statusEl.dataset.sync = 'busy';
    else if (/not saved|could not|error|fail/.test(t)) statusEl.dataset.sync = 'err';
    else if (/device only|offline/.test(t)) statusEl.dataset.sync = 'offline';
    else {
      statusEl.dataset.sync = 'ok';
      if (raw === 'Saved') statusEl.textContent = 'Synced';
    }
  };
  if (statusEl) {
    classifyStatus();
    new MutationObserver(classifyStatus).observe(statusEl, { childList: true, characterData: true, subtree: true });
    window.addEventListener('online', () => {
      statusEl.dataset.sync = 'ok';
      statusEl.textContent = 'Synced';
    }, { passive: true });
    window.addEventListener('offline', classifyStatus, { passive: true });
  }

  /* === 3. Subtle Toggleable Web Audio Micro-Tick & Android Haptic Feedback === */
  let tickAc = null;
  function microTick() {
    try {
      const muted = window.ARISE_STORAGE ? window.ARISE_STORAGE.get('mute') : localStorage.getItem('arise-mute');
      if (muted === '1') return;
    } catch (e) {}
    try { navigator.vibrate?.(12); } catch (e) {}
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      tickAc = tickAc || new AC();
      if (tickAc.state === 'suspended') tickAc.resume().catch(() => {});
      const o = tickAc.createOscillator();
      const g = tickAc.createGain();
      const now = tickAc.currentTime;
      o.type = 'sine';
      o.frequency.setValueAtTime(920, now);
      o.frequency.exponentialRampToValueAtTime(480, now + 0.032);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      o.connect(g);
      g.connect(tickAc.destination);
      o.start(now);
      o.stop(now + 0.045);
    } catch (e) {}
  }

  document.addEventListener('change', e => {
    const inp = e.target;
    if (inp && inp.type === 'checkbox' && inp.checked && (inp.dataset.task || inp.dataset.habit || inp.dataset.quest || inp.dataset.planDone)) {
      microTick();
    }
  }, true);

  /* === 4. Quick Command Palette (Ctrl+K / Cmd+K + Mobile Search Button) === */
  const topbar = document.querySelector('.topbar');
  if (topbar && !document.getElementById('cmd-k-btn')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'cmd-k-btn';
    btn.setAttribute('aria-label', 'Quick Command Palette');
    btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><span class="ck-lbl">Search</span><kbd>Ctrl K</kbd>';
    const st = document.getElementById('status');
    if (st) st.before(btn);
    else topbar.appendChild(btn);
  }

  const modal = document.createElement('div');
  modal.id = 'cmd-k';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Quick Command Palette');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = `
    <div class="ck-card">
      <div class="ck-input-row">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94A3B8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        <input id="ck-input" type="search" placeholder="Jump to tab, start timer, or search Bengali chapters..." autocomplete="off">
        <button type="button" id="ck-close" class="x" aria-label="Close">✕</button>
      </div>
      <div id="ck-list" role="listbox"></div>
    </div>
  `;
  document.body.appendChild(modal);

  const ckInput = modal.querySelector('#ck-input');
  const ckList = modal.querySelector('#ck-list');
  let ckItems = [];
  let ckIdx = 0;

  const clickTab = name => {
    const b = [...(document.getElementById('tabs')?.querySelectorAll('button') || [])]
      .find(x => x.textContent.trim() === name);
    if (b) b.click();
  };

  function buildCommands() {
    const cmds = [
      { label: 'Dashboard', hint: 'Tab', run: () => clickTab('Dashboard') },
      { label: 'Focus Timer', hint: 'Tab', run: () => clickTab('Focus Timer') },
      { label: 'Leaderboard', hint: 'Tab', run: () => clickTab('Leaderboard') },
      { label: 'Syllabus', hint: 'Tab', run: () => clickTab('Syllabus') },
      { label: 'Analytics', hint: 'Tab', run: () => clickTab('Analytics') },
      { label: 'Journal', hint: 'Tab', run: () => clickTab('Journal') },
      { label: 'Settings', hint: 'Tab', run: () => clickTab('Settings') },
      { label: 'Start 25/5 Focus Timer', hint: 'Action', run: () => { clickTab('Focus Timer'); document.querySelector('#modes button[data-len="25"]')?.click(); document.getElementById('tgo')?.click(); } },
      { label: 'Start 50/10 Focus Timer', hint: 'Action', run: () => { clickTab('Focus Timer'); document.querySelector('#modes button[data-len="50"]')?.click(); document.getElementById('tgo')?.click(); } },
      { label: 'Jump to Today', hint: 'Date', run: () => document.getElementById('history-back')?.click() },
      { label: 'Download JSON Backup', hint: 'Export', run: () => document.getElementById('exp')?.click() },
      { label: 'Export Study Log CSV', hint: 'Export', run: () => document.getElementById('exp-csv')?.click() }
    ];
    const subs = window.ARISE_SYLLABUS?.getSubjects?.() || [];
    subs.forEach(s => {
      (s.chapters || []).forEach(ch => {
        cmds.push({
          label: `${ch.title}`,
          hint: s.name,
          search: `${s.name} ${ch.title}`.toLowerCase(),
          run: () => {
            clickTab('Focus Timer');
            window.ARISE_SYNC_TIMER_PICKER?.(s.name, ch.title);
          }
        });
      });
    });
    return cmds;
  }

  function renderList() {
    const q = (ckInput.value || '').trim().toLowerCase();
    const all = buildCommands();
    ckItems = q
      ? all.filter(c => (c.search || (c.label + ' ' + c.hint).toLowerCase()).includes(q)).slice(0, 24)
      : all.slice(0, 12);
    if (ckIdx >= ckItems.length) ckIdx = 0;
    ckList.innerHTML = ckItems.length
      ? ckItems.map((c, i) => `<button type="button" class="ck-item ${i === ckIdx ? 'sel' : ''}" data-ck="${i}"><span>${esc(c.label)}</span><small>${esc(c.hint)}</small></button>`).join('')
      : '<div class="ck-empty">No matches found.</div>';
  }

  const openCmd = () => {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    ckInput.value = '';
    ckIdx = 0;
    renderList();
    setTimeout(() => ckInput.focus(), 30);
  };
  const closeCmd = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  document.getElementById('cmd-k-btn')?.addEventListener('click', openCmd);
  modal.querySelector('#ck-close').addEventListener('click', closeCmd);
  modal.addEventListener('click', e => { if (e.target === modal) closeCmd(); });
  ckInput.addEventListener('input', () => { ckIdx = 0; renderList(); });
  ckList.addEventListener('click', e => {
    const b = e.target.closest('[data-ck]');
    if (!b) return;
    const item = ckItems[+b.dataset.ck];
    closeCmd();
    item?.run();
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      if (document.getElementById('auth') && !document.getElementById('auth').hidden) return;
      e.preventDefault();
      if (modal.classList.contains('open')) closeCmd();
      else openCmd();
      return;
    }
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); closeCmd(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); ckIdx = (ckIdx + 1) % Math.max(1, ckItems.length); renderList(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); ckIdx = (ckIdx - 1 + Math.max(1, ckItems.length)) % Math.max(1, ckItems.length); renderList(); }
    else if (e.key === 'Enter' && ckItems[ckIdx]) { e.preventDefault(); const it = ckItems[ckIdx]; closeCmd(); it.run(); }
  });

  /* === 5. Subtle Shimmer Skeleton on Empty Leaderboard Table === */
  const rowsEl = document.getElementById('rows');
  if (rowsEl && !rowsEl.children.length && window.sb) {
    rowsEl.innerHTML = [1, 2, 3].map(() =>
      '<tr><td colspan="6"><div class="lb-skel"></div></td></tr>'
    ).join('');
  }
})();
