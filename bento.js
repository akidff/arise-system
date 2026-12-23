(() => {
  const app = document.getElementById('app');
  const topbar = document.querySelector('.topbar');
  if (!app || !topbar) return;

  /* === 1. Organize Sticky Top Bar (Left: Date + Search | Right: Streak + Sync + Start Focus) === */
  const left = document.createElement('div');
  left.className = 'tb-left';
  const right = document.createElement('div');
  right.className = 'tb-right';

  const dateWrap = document.getElementById('date-wrap');
  const nowBtn = document.getElementById('now');
  const cmdBtn = document.getElementById('cmd-k-btn');
  const statusEl = document.getElementById('status');

  if (dateWrap) left.appendChild(dateWrap);
  if (nowBtn) left.appendChild(nowBtn);
  if (cmdBtn) left.appendChild(cmdBtn);

  const streakPill = document.createElement('span');
  streakPill.id = 'tb-streak';
  streakPill.className = 'streak-pill';
  streakPill.textContent = '0d streak';
  right.appendChild(streakPill);

  if (statusEl) right.appendChild(statusEl);

  const startFocusBtn = document.createElement('button');
  startFocusBtn.type = 'button';
  startFocusBtn.id = 'tb-start-focus';
  startFocusBtn.className = 'go';
  startFocusBtn.textContent = 'Start Focus';
  startFocusBtn.addEventListener('click', () => {
    const tBtn = [...(document.getElementById('tabs')?.querySelectorAll('button') || [])]
      .find(b => b.textContent.trim() === 'Focus Timer');
    if (tBtn) tBtn.click();
    setTimeout(() => document.getElementById('tgo')?.focus(), 80);
  });
  right.appendChild(startFocusBtn);

  topbar.innerHTML = '';
  topbar.append(left, right);

  /* === 2. Assemble Swiss-Grid Dashboard Bento Wrapper (#dash-root) === */
  const targetEl = app.querySelector('.target');
  const sysEl = app.querySelector('.sys');
  const todayEl = app.querySelector('.today');
  const liveCard = document.getElementById('live')?.closest('section');
  const dueStrip = document.getElementById('due-recall-strip');
  const dashSyl = document.getElementById('dash-syl-widget');
  const questsCard = document.getElementById('quests')?.closest('section');
  const tasksCard = document.getElementById('tasks')?.closest('section');
  const sessionsCard = document.getElementById('sessions')?.closest('section');
  const weekCard = document.getElementById('week')?.closest('section');

  const dashRoot = document.createElement('div');
  dashRoot.id = 'dash-root';
  dashRoot.dataset.page = 'Dashboard';

  // Row 1: Slim My Targets Strip
  if (targetEl) {
    const fg = targetEl.querySelector('#fg');
    const ul = targetEl.querySelector('#targets');
    const head = document.createElement('div');
    head.className = 'target-bar-head';
    const title = document.createElement('span');
    title.className = 'target-bar-title';
    title.textContent = '🎯 My Targets';
    head.appendChild(title);
    if (fg) head.appendChild(fg);
    targetEl.innerHTML = '';
    targetEl.appendChild(head);
    if (ul) targetEl.appendChild(ul);
    targetEl.removeAttribute('data-page');
    dashRoot.appendChild(targetEl);
  }

  // Row 2: Equal-Height 3-Column KPI Hero Grid
  const kpiRow = document.createElement('div');
  kpiRow.className = 'bento-kpi-3';

  if (todayEl) {
    const ring = todayEl.querySelector('#ring');
    const total = todayEl.querySelector('#total');
    const segs = todayEl.querySelector('#segs');
    const sum = todayEl.querySelector('#summary');
    const dayxp = todayEl.querySelector('#dayxp');
    const goalLbl = todayEl.querySelector('label');

    const top = document.createElement('div');
    top.className = 'kpi-study-top';
    const leftCol = document.createElement('div');
    const h2 = document.createElement('h2');
    h2.textContent = "Today's Study";
    h2.style.margin = '0 0 2px';
    leftCol.appendChild(h2);
    if (total) leftCol.appendChild(total);
    top.appendChild(leftCol);
    if (ring) top.appendChild(ring);

    const meta = document.createElement('div');
    meta.className = 'today-meta';
    if (sum) meta.appendChild(sum);
    if (dayxp) meta.appendChild(dayxp);

    if (goalLbl) goalLbl.className = 'kpi-goal-row';

    todayEl.innerHTML = '';
    todayEl.append(top);
    if (segs) todayEl.appendChild(segs);
    todayEl.appendChild(meta);
    if (goalLbl) todayEl.appendChild(goalLbl);
    todayEl.removeAttribute('data-page');
    kpiRow.appendChild(todayEl);
  }

  if (sysEl) {
    const rankEl = sysEl.querySelector('#rank');
    const lvH2 = sysEl.querySelector('h2');
    const rankName = sysEl.querySelector('#rankname');
    const stroke = sysEl.querySelector('.stroke');
    const xptext = sysEl.querySelector('#xptext');
    const ladder = sysEl.querySelector('#ladder');

    const inner = document.createElement('div');
    inner.className = 'sys-card-inner';
    const headRow = document.createElement('div');
    headRow.className = 'sys-head-row';
    if (rankEl) headRow.appendChild(rankEl);
    const meta = document.createElement('div');
    meta.className = 'sys-head-meta';
    if (lvH2) meta.appendChild(lvH2);
    if (rankName) meta.appendChild(rankName);
    headRow.appendChild(meta);
    inner.appendChild(headRow);
    if (stroke) inner.appendChild(stroke);
    if (xptext) inner.appendChild(xptext);

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.id = 'toggle-ranks-btn';
    toggleBtn.textContent = 'View Ranks ▾';
    toggleBtn.setAttribute('aria-expanded', 'false');
    if (ladder) {
      ladder.hidden = true;
      toggleBtn.addEventListener('click', () => {
        const open = ladder.hidden;
        ladder.hidden = !open;
        toggleBtn.setAttribute('aria-expanded', String(open));
        toggleBtn.textContent = open ? 'Hide Ranks ▴' : 'View Ranks ▾';
      });
    }
    inner.appendChild(toggleBtn);
    if (ladder) inner.appendChild(ladder);

    sysEl.innerHTML = '';
    sysEl.appendChild(inner);
    sysEl.removeAttribute('data-page');
    kpiRow.appendChild(sysEl);
  }

  if (liveCard) {
    liveCard.id = 'live-rank-card';
    liveCard.setAttribute('role', 'button');
    liveCard.setAttribute('tabindex', '0');
    const h2 = liveCard.querySelector('h2');
    const liveHead = document.createElement('div');
    liveHead.className = 'live-head';
    if (h2) { h2.style.margin = '0'; liveHead.appendChild(h2); }
    const arrow = document.createElement('span');
    arrow.className = 'live-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '→';
    liveHead.appendChild(arrow);
    liveCard.prepend(liveHead);

    const goLb = () => {
      const lbBtn = [...(document.getElementById('tabs')?.querySelectorAll('button') || [])]
        .find(b => b.textContent.trim() === 'Leaderboard');
      if (lbBtn) lbBtn.click();
    };
    liveCard.addEventListener('click', goLb);
    liveCard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); goLb(); } });
    liveCard.removeAttribute('data-page');
    kpiRow.appendChild(liveCard);
  }

  dashRoot.appendChild(kpiRow);

  // Due for Recall strip directly above Row 3
  if (dueStrip) {
    dueStrip.removeAttribute('data-page');
    dashRoot.appendChild(dueStrip);
  }

  // Row 3: Action Row (1.2fr Next Up | 0.8fr Syllabus & Exam)
  if (dashSyl) {
    dashSyl.removeAttribute('data-page');
    dashRoot.appendChild(dashSyl);
  }

  // Row 4: Daily Quests | Today's Goals
  const row4 = document.createElement('div');
  row4.className = 'bento-2col';
  if (questsCard) row4.appendChild(questsCard);
  if (tasksCard) row4.appendChild(tasksCard);
  dashRoot.appendChild(row4);

  // Row 5: Study Log | Last 7 Days
  const row5 = document.createElement('div');
  row5.className = 'bento-2col';
  if (sessionsCard) row5.appendChild(sessionsCard);
  if (weekCard) row5.appendChild(weekCard);
  dashRoot.appendChild(row5);

  // Remove now-empty legacy .bento wrapper
  app.querySelectorAll('.bento').forEach(b => { if (!b.children.length) b.remove(); });
  app.prepend(dashRoot);

  // Match initial Dashboard visibility with currently active tab
  const activeTabName = [...(document.querySelectorAll('#tabs button') || [])]
    .find(b => b.classList.contains('go'))?.textContent?.trim() || 'Dashboard';
  dashRoot.style.display = activeTabName === 'Dashboard' ? '' : 'none';

  /* === 3. Keep Top Bar Streak Badge Live-Synced === */
  function syncStreakPill() {
    const sumTxt = document.getElementById('summary')?.textContent || '';
    const m = /streak\s+(\d+)\s+day/i.exec(sumTxt);
    const n = m ? m[1] : '0';
    streakPill.textContent = `🔥 ${n}d streak`;
  }
  syncStreakPill();
  if (typeof window.render === 'function') {
    const baseR = window.render;
    window.render = function () {
      baseR();
      syncStreakPill();
    };
  }
})();
