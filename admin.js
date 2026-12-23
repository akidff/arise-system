(() => {
  const sb = window.sb;
  const app = document.getElementById('app');
  const tabs = document.getElementById('tabs');
  if (!sb || !app || !tabs) return;

  let isAdmin = false;
  let adminBtn = null;
  let adminSheetBtn = null;
  let adminPage = null;

  const escTxt = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const toast = (m, err) => window.ARISE_TOAST ? window.ARISE_TOAST(m, err) : console.log(m);

  function goDashboard() {
    const dashBtn = [...tabs.querySelectorAll('button')].find(b => b.textContent.trim() === 'Dashboard');
    if (dashBtn) dashBtn.click();
  }

  function mountAdminUI() {
    if (adminPage) return;

    adminPage = document.createElement('div');
    adminPage.id = 'admin-page';
    adminPage.dataset.page = 'Admin';
    adminPage.style.display = 'none';
    adminPage.innerHTML = `
      <section>
        <div class="adm-head">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <h2 style="margin:0">Owner Admin Panel</h2>
            <span class="adm-badge">READ-ONLY · RLS LOCKED</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <small id="adm-updated">Loading…</small>
            <button type="button" class="go" id="adm-refresh">Refresh Live Stats</button>
          </div>
        </div>
      </section>

      <div class="adm-kpis" id="adm-kpis"></div>

      <div class="adm-2col">
        <section>
          <h2 style="margin:0">14-Day Activity Trend</h2>
          <div id="adm-chart" class="adm-chart"></div>
          <small>Hover any bar to inspect daily active users &amp; total study hours.</small>
        </section>
        <section>
          <h2 style="margin:0">Academic Track Breakdown</h2>
          <div id="adm-tracks" class="adm-tracks"></div>
        </section>
      </div>

      <div class="adm-2col">
        <section>
          <h2 style="margin:0">Recent Signups (Last 10)</h2>
          <div class="adm-tbl-wrap">
            <table>
              <thead><tr><th>Hunter</th><th>Track</th><th>Joined</th><th>Board</th></tr></thead>
              <tbody id="adm-recent"></tbody>
            </table>
          </div>
        </section>
        <section>
          <h2 style="margin:0">Fair-Play / Anti-Cheat Flags</h2>
          <div class="adm-tbl-wrap">
            <table>
              <thead><tr><th>Hunter</th><th>Date</th><th>Manual</th><th>Action</th></tr></thead>
              <tbody id="adm-flags"></tbody>
            </table>
          </div>
        </section>
      </div>
    `;
    app.appendChild(adminPage);

    adminBtn = document.createElement('button');
    adminBtn.type = 'button';
    adminBtn.textContent = 'Admin';
    adminBtn.classList.add('mobile-more-item');
    adminBtn.dataset.fullLabel = 'Admin';
    adminBtn.dataset.shortLabel = 'Admin';
    adminBtn.setAttribute('aria-label', 'Admin');

    const moreBtn = document.getElementById('mobile-more-btn');
    if (moreBtn) moreBtn.before(adminBtn);
    else tabs.appendChild(adminBtn);

    const openAdminPage = () => {
      if (!isAdmin) return goDashboard();
      app.querySelectorAll('[data-page]').forEach(el => {
        el.style.display = el.dataset.page === 'Admin' ? '' : 'none';
      });
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('go', b === adminBtn));
      const sheetList = document.getElementById('more-sheet-list');
      if (sheetList) sheetList.querySelectorAll('button').forEach(sb => sb.classList.toggle('go', sb === adminSheetBtn));
      if (moreBtn) moreBtn.classList.add('active');
      try { window.ARISE_STORAGE?.setTab?.('Admin'); } catch (e) {}
      loadStats();
    };

    adminBtn.onclick = openAdminPage;

    // Mirror Admin inside the mobile "More" drawer so the phone bottom bar stays a clean 5 tabs
    const sheetList = document.getElementById('more-sheet-list');
    if (sheetList && !sheetList.querySelector('[data-admin-sheet]')) {
      adminSheetBtn = document.createElement('button');
      adminSheetBtn.type = 'button';
      adminSheetBtn.dataset.adminSheet = '1';
      adminSheetBtn.textContent = 'Admin';
      adminSheetBtn.addEventListener('click', () => {
        openAdminPage();
        const sheet = document.getElementById('mobile-more-sheet');
        if (sheet) {
          sheet.classList.remove('open');
          sheet.setAttribute('aria-hidden', 'true');
        }
        if (moreBtn) moreBtn.setAttribute('aria-expanded', 'false');
      });
      sheetList.appendChild(adminSheetBtn);
    }

    tabs.addEventListener('click', e => {
      const clicked = e.target.closest('button');
      if (!clicked || clicked === adminBtn || clicked.id === 'mobile-more-btn') return;
      adminBtn.classList.remove('go');
      if (adminSheetBtn) adminSheetBtn.classList.remove('go');
      if (adminPage) adminPage.style.display = 'none';
    });

    adminPage.querySelector('#adm-refresh').addEventListener('click', loadStats);
    adminPage.addEventListener('click', async e => {
      const b = e.target.closest('[data-mod-user]');
      if (!b || b.disabled) return;
      const uname = String(b.dataset.modUser || '').trim();
      if (!/^[a-zA-Z0-9_]{3,24}$/.test(uname)) {
        toast('Invalid username.', true);
        return;
      }
      const nextVis = b.dataset.modNext === 'true';
      b.disabled = true;
      try {
        const { error } = await sb.rpc('admin_set_leaderboard_visibility', {
          target_username: uname,
          is_visible: nextVis
        });
        if (error) throw error;
        toast(nextVis ? `@${uname} restored to Leaderboard.` : `@${uname} hidden from Leaderboard.`);
        lastLoadAt = 0;
        loadStats();
      } catch (err) {
        toast('Moderation action failed.', true);
        b.disabled = false;
      }
    });
  }

  let loadingStats = false;
  let lastLoadAt = 0;
  async function loadStats() {
    if (!isAdmin || !adminPage || loadingStats) return;
    const now = Date.now();
    if (now - lastLoadAt < 1200) return;
    loadingStats = true;
    lastLoadAt = now;
    const btn = adminPage.querySelector('#adm-refresh');
    if (btn) btn.disabled = true;
    const upd = adminPage.querySelector('#adm-updated');
    upd.textContent = 'Refreshing…';
    try {
      const { data, error } = await sb.rpc('get_admin_overview');
      if (error) throw error;
      renderOverview(data || {});
      upd.textContent = 'Updated ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch (err) {
      upd.textContent = 'Unauthorized or unavailable';
      toast('Could not load admin stats.', true);
    } finally {
      loadingStats = false;
      if (btn) btn.disabled = false;
    }
  }

  function renderOverview(d) {
    const kpi = (label, val, sub) => `<section class="adm-kpi"><small>${label}</small><strong>${escTxt(val)}</strong><span>${escTxt(sub)}</span></section>`;
    const flags = Array.isArray(d.suspicious_flags) ? d.suspicious_flags : [];
    adminPage.querySelector('#adm-kpis').innerHTML = [
      kpi('Total Users', d.total_users ?? 0, `+${d.new_users_today ?? 0} today · +${d.new_users_7d ?? 0} in 7d`),
      kpi('Active Today', d.active_users_today ?? 0, `${d.active_users_7d ?? 0} active in 7d`),
      kpi('Total Hours (7d)', `${d.total_study_hours_7d ?? 0}h`, `${d.total_study_hours_today ?? 0}h today · ${d.total_study_hours_all_time ?? 0}h all-time`),
      kpi('Anti-Cheat Flags', flags.length, '≥12h or ≥6 manual logs/day')
    ].join('');

    // 14-Day Trend Bars
    const daily = Array.isArray(d.daily_activity_14d) ? d.daily_activity_14d : [];
    const maxH = Math.max(1, ...daily.map(x => Number(x.total_hours) || 0));
    adminPage.querySelector('#adm-chart').innerHTML = daily.map(x => {
      const h = Number(x.total_hours) || 0;
      const pct = Math.max(2, Math.round((h / maxH) * 100));
      const dayLbl = String(x.date || '').slice(5);
      const tip = `${x.date}: ${h}h across ${x.active_users || 0} active users`;
      const scale = (pct / 100).toFixed(3);
      return `<div class="adm-bar-col" title="${escTxt(tip)}"><div class="adm-bar-track"><div class="adm-bar-fill" style="transform:scaleY(${scale})"></div></div><small>${escTxt(dayLbl.slice(3))}</small></div>`;
    }).join('') || '<small>No activity data yet.</small>';

    // Academic Track Breakdown
    const tr = d.track_breakdown || {};
    const rows = [
      ['HSC বিজ্ঞান (Science)', Number(tr.hsc_science) || 0],
      ['HSC ব্যবসায় শিক্ষা (Commerce)', Number(tr.hsc_commerce) || 0],
      ['SSC', Number(tr.ssc) || 0],
      ['Other', Number(tr.other) || 0]
    ];
    const sumTr = Math.max(1, rows.reduce((a, r) => a + r[1], 0));
    adminPage.querySelector('#adm-tracks').innerHTML = rows.map(([lb, n]) => {
      const p = Math.round((n / sumTr) * 100);
      return `<div class="adm-track-row"><div class="adm-track-top"><span>${escTxt(lb)}</span><strong class="num">${n} (${p}%)</strong></div><div class="adm-track-bar"><i style="width:${p}%"></i></div></div>`;
    }).join('');

    // Recent Signups (NO email exposed!)
    const recent = Array.isArray(d.recent_signups) ? d.recent_signups : [];
    adminPage.querySelector('#adm-recent').innerHTML = recent.map(r =>
      `<tr><td><b>${escTxt(r.display_name)}</b><br><small>@${escTxt(r.username)}</small></td><td>${escTxt(r.track)}${r.study_group ? ' · ' + escTxt(r.study_group) : ''}</td><td class="num">${escTxt(r.joined_date)}</td><td>${r.is_public ? '<span class="pace-pill pace-ok">Public</span>' : '<span class="pace-pill pace-warn">Hidden</span>'}</td></tr>`
    ).join('') || '<tr><td colspan="4">No signups yet.</td></tr>';

    // Anti-Cheat Flags
    adminPage.querySelector('#adm-flags').innerHTML = flags.map(f => {
      const nextVis = f.is_public ? 'false' : 'true';
      const btnLbl = f.is_public ? 'Hide' : 'Restore';
      return `<tr><td><b>${escTxt(f.display_name)}</b><br><small>@${escTxt(f.username)}</small></td><td class="num">${escTxt(f.flag_date)}</td><td class="num">${escTxt(f.manual_hours)}h (${escTxt(f.manual_entries)}×)</td><td><button type="button" class="adm-mod-btn ${f.is_public ? 'is-hide' : ''}" data-mod-user="${escTxt(f.username)}" data-mod-next="${nextVis}">${btnLbl}</button></td></tr>`;
    }).join('') || '<tr><td colspan="4"><span class="pace-pill pace-ok">Clean — no flags in last 14d</span></td></tr>';
  }

  // Strictly verify admin access server-side on every login / account switch
  let adminReqId = 0;
  function teardownAdminUI() {
    adminReqId++;
    isAdmin = false;
    loadingStats = false;
    lastLoadAt = 0;
    if (adminBtn) { adminBtn.remove(); adminBtn = null; }
    if (adminSheetBtn) { adminSheetBtn.remove(); adminSheetBtn = null; }
    if (adminPage) { adminPage.remove(); adminPage = null; }
  }
  window.ARISE_WIPE_ADMIN = teardownAdminUI;

  async function checkAdmin(ep = window.ARISE_SESSION?.epoch, signal = window.ARISE_SESSION?.signal?.()) {
    const myReq = ++adminReqId;
    const isStale = () => myReq !== adminReqId || (ep != null && window.ARISE_SESSION && ep !== window.ARISE_SESSION.epoch);
    try {
      const { data: sess } = await sb.auth.getSession();
      if (isStale()) return;
      if (!sess?.session) return teardownAdminUI();
      let q = sb.rpc('is_me_admin');
      if (signal && typeof q.abortSignal === 'function') q = q.abortSignal(signal);
      const { data, error } = await q;
      if (isStale()) return;
      if (!error && data === true) {
        isAdmin = true;
        mountAdminUI();
      } else {
        teardownAdminUI();
        const saved = window.ARISE_STORAGE?.getTab?.();
        if (saved === 'Admin') goDashboard();
      }
    } catch (e) {
      if (!isStale()) teardownAdminUI();
    }
  }

  if (window.ARISE_SESSION) {
    window.ARISE_SESSION.onReset(teardownAdminUI);
    window.ARISE_SESSION.onHydrate((_user, ep, sig) => {
      const defer = window.requestIdleCallback || (fn => setTimeout(fn, 220));
      defer(() => { if (ep === window.ARISE_SESSION.epoch) checkAdmin(ep, sig); });
    });
  } else {
    const defer = window.requestIdleCallback || (fn => setTimeout(fn, 350));
    defer(() => checkAdmin());
  }
})();
