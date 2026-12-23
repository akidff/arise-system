(() => {
  const TRACKS = ['SSC', 'HSC', 'Admission', 'University', 'Job Prep', 'Self-Study'];
  const GROUPS = ['Science', 'Business Studies', 'Humanities'];
  const YEARS = ['2025', '2026', '2027', '2028', '2029', '2030'];

  // Shared toast helper used by profile.js and syllabus.js
  let toastTimer = null;
  window.ARISE_TOAST = (msg, isErr = false) => {
    let t = document.getElementById('arise-mini-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'arise-mini-toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.toggle('err', !!isErr);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
  };

  const initials = name => {
    const s = String(name || 'H').trim();
    const parts = s.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return s.slice(0, 2).toUpperCase();
  };

  const safeImgUrl = url => {
    if (typeof url !== 'string') return '';
    if (/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(url)) return url;
    if (/^https:\/\/[^\s"'<>]+$/i.test(url)) return url;
    return '';
  };

  const avatarHtml = (url, name, cls = '') => {
    const src = safeImgUrl(url);
    return src
      ? `<span class="av-circle ${cls}"><img src="${src}" alt="${esc(name || 'Avatar')}"></span>`
      : `<span class="av-circle ${cls}">${esc(initials(name))}</span>`;
  };

  const trackLabel = p => {
    if (!p) return '';
    const tr = p.track || '';
    const grp = (tr === 'SSC' || tr === 'HSC') && p.study_group ? p.study_group : '';
    const yr = (tr === 'SSC' || tr === 'HSC') && p.target_year ? p.target_year : '';
    return [tr, grp, yr].filter(Boolean).join(' · ');
  };

  const needsGroup = tr => tr === 'SSC' || tr === 'HSC';

  // Compress uploaded image to <= 256x256 WebP/JPEG data URL on client canvas
  async function compressAvatar(file, maxLen = 115000) {
    if (!file || !file.type.startsWith('image/')) throw new Error('Please choose an image file.');
    const objUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.onload = () => res(i);
        i.onerror = () => rej(new Error('Could not read that image.'));
        i.src = objUrl;
      });
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
      const sx = ((img.naturalWidth || img.width) - side) / 2;
      const sy = ((img.naturalHeight || img.height) - side) / 2;
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

      for (const mime of ['image/webp', 'image/jpeg']) {
        for (const q of [0.82, 0.72, 0.60, 0.48, 0.36]) {
          const out = canvas.toDataURL(mime, q);
          if (out.startsWith('data:' + mime) && out.length <= maxLen) return out;
        }
      }
      // Fallback smaller dimensions for extremely noisy images
      const small = document.createElement('canvas');
      small.width = 160; small.height = 160;
      small.getContext('2d').drawImage(canvas, 0, 0, 160, 160);
      return small.toDataURL('image/jpeg', 0.65);
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }

  // Local profile state synced with Supabase + setup.profileMeta fallback
  const localMeta = () => store.setup?.profileMeta || {};
  let profile = {
    user_id: null,
    username: '',
    display_name: '',
    track: 'HSC',
    study_group: 'Science',
    target_year: '',
    bio: '',
    avatar_url: '',
    public: true
  };
  let draftAvatar = null; // null = unchanged, '' = removed, 'data:...' = new image
  let lbTrackFilter = 'all';
  let lbCache = [];

  window.ARISE_PROFILE = {
    get: () => ({
      ...profile,
      ...(localMeta().track ? {
        track: profile.track || localMeta().track,
        study_group: profile.study_group || localMeta().study_group || '',
        target_year: profile.target_year || localMeta().target_year || '',
        bio: profile.bio || localMeta().bio || '',
        avatar_url: profile.avatar_url || localMeta().avatar_url || ''
      } : {})
    }),
    avatarHtml,
    trackLabel,
    initials
  };

  // === Upgrade Settings -> Profile Designer ===
  const pf = document.getElementById('pf');
  if (pf) {
    const sec = pf.closest('section');
    if (sec) sec.querySelector('h2').textContent = 'Profile & Academic Track';
    pf.className = 'prof-designer';
    pf.style.flexDirection = '';
    pf.innerHTML = `
      <div class="av-uploader">
        <div id="av-preview">${avatarHtml('', 'Hunter', 'av-lg')}</div>
        <div class="av-actions">
          <div class="av-btn-row">
            <label class="av-upload-btn" for="av-file">Upload Photo</label>
            <input id="av-file" type="file" accept="image/*" hidden>
            <button type="button" id="av-remove" hidden>Remove</button>
          </div>
          <small id="av-hint">Square cropped &amp; compressed (256×256, max ~100KB).</small>
        </div>
      </div>
      <div class="prof-grid">
        <div class="prof-field">
          <label for="dn">Display Name</label>
          <input id="dn" placeholder="Your name" maxlength="40" required>
        </div>
        <div class="prof-field">
          <label for="un">Username</label>
          <input id="un" placeholder="username (a-z, 0-9, _)" pattern="[a-z0-9_]{3,24}" minlength="3" maxlength="24" autocapitalize="none" autocorrect="off" spellcheck="false" required>
          <small class="un-status" id="pf-un-status" aria-live="polite"></small>
        </div>
        <div class="prof-field">
          <label for="tr">Study Track</label>
          <select id="tr">${TRACKS.map(t => `<option value="${t}">${t}</option>`).join('')}</select>
        </div>
        <div class="prof-field" id="grp-field">
          <label for="grp">Group</label>
          <select id="grp"><option value="">None</option>${GROUPS.map(g => `<option value="${g}">${g}</option>`).join('')}</select>
        </div>
        <div class="prof-field" id="yr-field">
          <label for="tyr">Target Year</label>
          <select id="tyr"><option value="">Not set</option>${YEARS.map(y => `<option value="${y}">${y}</option>`).join('')}</select>
        </div>
      </div>
      <div class="prof-field">
        <label for="bio">Study Goal / Bio</label>
        <textarea id="bio" maxlength="160" placeholder="e.g., Targeting GPA 5.0 in HSC Science — 4h deep focus daily."></textarea>
      </div>
      <div class="prof-preview-row">
        <span class="track-badge" id="prof-track-badge">HSC</span>
        <label><input type="checkbox" id="pub" checked> Appear on public leaderboard</label>
      </div>
      <div class="row">
        <button class="go" type="submit">Save Profile</button>
      </div>
    `;

    const syncTrackUI = () => {
      const tr = $('tr').value;
      const show = needsGroup(tr);
      $('grp-field').style.display = show ? '' : 'none';
      $('yr-field').style.display = show ? '' : 'none';
      const lbl = trackLabel({ track: tr, study_group: $('grp').value, target_year: $('tyr').value });
      $('prof-track-badge').textContent = lbl || tr;
    };

    const syncAvatarUI = () => {
      const url = draftAvatar !== null ? draftAvatar : (profile.avatar_url || localMeta().avatar_url || '');
      const name = $('dn').value.trim() || profile.display_name || profile.username || 'H';
      $('av-preview').innerHTML = avatarHtml(url, name, 'av-lg');
      $('av-remove').hidden = !safeImgUrl(url);
    };

    $('tr').addEventListener('change', syncTrackUI);
    $('grp').addEventListener('change', syncTrackUI);
    $('tyr').addEventListener('change', syncTrackUI);
    $('dn').addEventListener('input', syncAvatarUI);

    $('av-file').addEventListener('change', async e => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      $('av-hint').textContent = 'Compressing photo…';
      try {
        const dataUrl = await compressAvatar(file);
        draftAvatar = dataUrl;
        syncAvatarUI();
        const kb = Math.round((dataUrl.length * 0.75) / 1024);
        $('av-hint').textContent = `Ready (${kb} KB). Click Save Profile to apply.`;
      } catch (err) {
        $('av-hint').textContent = err.message || 'Image upload failed.';
        window.ARISE_TOAST(err.message || 'Image upload failed.', true);
      }
    });

    $('av-remove').addEventListener('click', () => {
      draftAvatar = '';
      syncAvatarUI();
      $('av-hint').textContent = 'Photo removed. Click Save Profile to apply.';
    });

    const RESERVED_USERNAMES = new Set([
      'admin', 'system', 'arise', 'arise_system',
      'support', 'moderator', 'official', 'root', 'null', 'undefined'
    ]);
    const sanitizeHandle = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9_]/g, '').slice(0, 24);
    let pfUnState = 'ok'; // 'ok' | 'checking' | 'taken' | 'invalid' | 'reserved' | 'unknown'
    let pfUnTimer = null;
    let pfUnReqId = 0;

    const saveBtnRef = () => pf.querySelector('button[type="submit"]');
    const setPfUnStatus = (state, msg, tone = '') => {
      pfUnState = state;
      const el = document.getElementById('pf-un-status');
      if (el) {
        el.textContent = msg || '';
        el.className = 'un-status' + (tone ? ' ' + tone : '');
      }
      const btn = saveBtnRef();
      if (btn && !savingProfile) {
        btn.disabled = (state === 'checking' || state === 'taken' || state === 'invalid' || state === 'reserved');
      }
    };

    const unInput = $('un');
    if (unInput) {
      unInput.addEventListener('input', () => {
        const clean = sanitizeHandle(unInput.value);
        if (unInput.value !== clean) unInput.value = clean;
        clearTimeout(pfUnTimer);
        pfUnReqId++;
        const myReq = pfUnReqId;
        if (!clean || !/^[a-z0-9_]{3,24}$/.test(clean)) {
          return setPfUnStatus('invalid', 'Use 3–24 letters, numbers, or _', 'is-warn');
        }
        if (RESERVED_USERNAMES.has(clean)) {
          return setPfUnStatus('reserved', '✕ Reserved handle — pick another', 'is-err');
        }
        if (profile.username && clean === profile.username.toLowerCase()) {
          return setPfUnStatus('ok', '✓ Current handle', 'is-ok');
        }
        const sb = window.sb;
        if (!sb) return setPfUnStatus('unknown', '');
        setPfUnStatus('checking', 'Checking…', 'is-checking');
        pfUnTimer = setTimeout(async () => {
          try {
            const { data, error } = await sb.rpc('is_username_available', { candidate: clean });
            if (myReq !== pfUnReqId) return;
            if (error) return setPfUnStatus('unknown', 'Could not verify right now', 'is-warn');
            if (data === true) setPfUnStatus('ok', '✓ Available', 'is-ok');
            else setPfUnStatus('taken', '✕ Already taken', 'is-err');
          } catch (err) {
            if (myReq === pfUnReqId) setPfUnStatus('unknown', 'Could not verify right now', 'is-warn');
          }
        }, 400);
      });
    }

    function fillForm(p) {
      $('dn').value = p.display_name || '';
      $('un').value = p.username || '';
      if (p.username) setPfUnStatus('ok', '✓ Current handle', 'is-ok');
      else setPfUnStatus('invalid', 'Use 3–24 letters, numbers, or _', 'is-warn');
      if ([...$('tr').options].some(o => o.value === p.track)) $('tr').value = p.track;
      $('grp').value = p.study_group || '';
      $('tyr').value = p.target_year || '';
      $('bio').value = p.bio || '';
      $('pub').checked = p.public !== false;
      syncTrackUI();
      syncAvatarUI();
      renderSidebarMe();
    }

    function renderSidebarMe() {
      const meEl = document.getElementById('me');
      if (!meEl) return;
      const p = window.ARISE_PROFILE.get();
      const lvEl = document.getElementById('lv');
      const rnEl = document.getElementById('rankname');
      const name = p.display_name || (p.username ? '@' + p.username : 'Hunter');
      const sub = `${rnEl?.textContent || 'Bronze rank'} · Lv ${lvEl?.textContent || 1}`;
      const badge = trackLabel(p);
      meEl.innerHTML = `
        <div class="me-card">
          ${avatarHtml(p.avatar_url, name)}
          <div class="me-meta">
            <b>${esc(name)}</b>
            <small>${esc(p.username ? '@' + p.username + ' · ' : '')}${esc(sub)}</small>
            ${badge ? `<span class="track-badge">${esc(badge)}</span>` : ''}
          </div>
        </div>
      `;
    }

    // Keep sidebar Hunter mini-card refreshed on render()
    if (typeof window.render === 'function') {
      const baseR = window.render;
      window.render = function () {
        baseR();
        renderSidebarMe();
      };
    }

    // Save Profile handler (submit-locked + Supabase extended cols + safe fallback to setup.profileMeta)
    let savingProfile = false;
    pf.onsubmit = async e => {
      e.preventDefault();
      if (savingProfile) return;
      const tr = $('tr').value;
      const grp = needsGroup(tr) ? $('grp').value : '';
      const yr = needsGroup(tr) ? $('tyr').value : '';
      const bio = $('bio').value.trim().slice(0, 160);
      const dn = $('dn').value.trim().slice(0, 40);
      const un = sanitizeHandle($('un').value);
      if ($('un').value !== un) $('un').value = un;
      if (!/^[a-z0-9_]{3,24}$/.test(un)) {
        setPfUnStatus('invalid', 'Use 3–24 letters, numbers, or _', 'is-warn');
        const msg = 'Use 3–24 letters, numbers, or _.';
        $('pm').textContent = msg;
        window.ARISE_TOAST(msg, true);
        return;
      }
      if (RESERVED_USERNAMES.has(un)) {
        setPfUnStatus('reserved', '✕ Reserved handle — pick another', 'is-err');
        const msg = 'That username is reserved. Please choose another one.';
        $('pm').textContent = msg;
        window.ARISE_TOAST(msg, true);
        return;
      }
      if (pfUnState === 'checking' || pfUnState === 'taken') {
        const msg = pfUnState === 'taken' ? 'That username was just taken. Please pick another one.' : 'Checking username availability…';
        $('pm').textContent = msg;
        window.ARISE_TOAST(msg, true);
        return;
      }
      const pub = $('pub').checked;
      const avatar = safeImgUrl(draftAvatar !== null ? draftAvatar : (profile.avatar_url || localMeta().avatar_url || ''));

      savingProfile = true;
      const saveBtn = pf.querySelector('button[type="submit"]');
      if (saveBtn) saveBtn.disabled = true;
      try {

      const updated = {
        ...profile,
        display_name: dn,
        username: un,
        track: tr,
        study_group: grp,
        target_year: yr,
        bio,
        avatar_url: avatar,
        public: pub
      };

      // Always keep compact metadata in setup so offline/pre-SQL works seamlessly
      let fallbackUsed = false;
      const sb = window.sb;
      if (sb && profile.user_id) {
        const extPayload = {
          user_id: profile.user_id,
          username: un,
          display_name: dn,
          track: tr,
          study_group: grp,
          target_year: yr,
          bio,
          avatar_url: avatar,
          public: pub
        };
        let { error } = await sb.from('profiles').upsert(extPayload);
        if (error && (error.code === '42703' || error.code === 'PGRST204' || /column/i.test(error.message || ''))) {
          // Table not migrated yet — save core columns cleanly
          fallbackUsed = true;
          const core = await sb.from('profiles').upsert({
            user_id: profile.user_id,
            username: un,
            display_name: dn,
            track: tr,
            public: pub
          });
          error = core.error;
        }
        if (error) {
          const isDup = error.code === '23505' || /duplicate key|unique constraint/i.test(error.message || '');
          const isRes = /reserved/i.test(error.message || '');
          const msg = isDup
            ? 'That username was just taken. Please pick another one.'
            : isRes
              ? 'That username is reserved. Please choose another one.'
              : 'Could not save profile. Please check your entries.';
          if (isDup) setPfUnStatus('taken', '✕ Already taken', 'is-err');
          else if (isRes) setPfUnStatus('reserved', '✕ Reserved handle — pick another', 'is-err');
          $('pm').textContent = msg;
          window.ARISE_TOAST(msg, true);
          return;
        }
      }

      // Persist metadata in setup (keep avatar under 55KB inside setup if fallback used)
      const metaForSetup = {
        track: tr,
        study_group: grp,
        target_year: yr,
        bio,
        avatar_url: avatar.length <= 75000 ? avatar : ''
      };
      if (typeof editSetup === 'function') {
        editSetup(c => { c.profileMeta = metaForSetup; });
      }
      profile = updated;
      draftAvatar = null;
      syncAvatarUI();
      renderSidebarMe();
      const okMsg = fallbackUsed
        ? 'Profile saved! Run security_lockdown.sql in Supabase to share photo & bio publicly.'
        : 'Profile saved.';
      $('pm').textContent = okMsg;
      window.ARISE_TOAST(fallbackUsed ? 'Profile saved (run SQL for public photo).' : 'Profile saved.');
      window.dispatchEvent(new CustomEvent('arise:profile-updated', { detail: profile }));
      if (sb) refreshLeaderboard();
      } finally {
        savingProfile = false;
        const btn = saveBtnRef();
        if (btn) btn.disabled = (pfUnState === 'checking' || pfUnState === 'taken' || pfUnState === 'invalid' || pfUnState === 'reserved');
      }
    };

    // === Leaderboard Track Filter + Avatar Rendering ===
    const lbf = document.getElementById('lbf');
    if (lbf && !document.getElementById('lb-track-filter')) {
      const tf = document.createElement('div');
      tf.id = 'lb-track-filter';
      tf.className = 'lb-track-filter';
      tf.innerHTML = '<button type="button" data-tf="all" class="on">All</button><button type="button" data-tf="mine">My Track</button>';
      lbf.after(tf);
      tf.addEventListener('click', e => {
        const b = e.target.closest('[data-tf]');
        if (!b) return;
        lbTrackFilter = b.dataset.tf;
        tf.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
        renderLbEnhanced();
      });
    }

    function lbLevel(x) {
      let L = 1, n = 100;
      while (x >= n) { x -= n; L++; n += 50; }
      return L;
    }

    function getSinceDate() {
      const activeModeBtn = document.querySelector('#lbf button.go');
      const m = activeModeBtn ? activeModeBtn.textContent.trim() : 'Week';
      const d = new Date();
      if (m === 'All time') return '2000-01-01';
      if (m !== 'Today') d.setDate(d.getDate() - (d.getDay() + 6) % 7);
      return iso(d);
    }

    function getTimeframe() {
      const activeModeBtn = document.querySelector('#lbf button.go');
      const m = activeModeBtn ? activeModeBtn.textContent.trim().toLowerCase() : 'week';
      if (m === 'today') return 'today';
      if (m === 'all time' || m === 'all_time') return 'all_time';
      return 'week';
    }

    function renderLbEnhanced() {
      const podium = document.getElementById('podium');
      const rowsEl = document.getElementById('rows');
      const standing = document.getElementById('standing');
      if (!podium || !rowsEl) return;

      const activeModeBtn = document.querySelector('#lbf button.go');
      const mode = activeModeBtn ? activeModeBtn.textContent.trim() : 'Week';
      // Deduplicate safely by username and sanitize numeric fields against NaN
      const seen = new Set();
      let rows = lbCache.filter(r => {
        if (!r || !r.username || seen.has(r.username)) return false;
        seen.add(r.username);
        return true;
      }).map(r => {
        const totalXp = Number.isFinite(+r.total_xp) ? Math.max(0, +r.total_xp) : 0;
        const lv = Number.isFinite(+r.level) && +r.level > 0 ? +r.level : lbLevel(totalXp);
        return {
          ...r,
          me: !!(r.is_current_user ?? r.me),
          xp: Number.isFinite(+r.xp) ? Math.max(0, +r.xp) : 0,
          minutes: Number.isFinite(+r.minutes) ? Math.max(0, +r.minutes) : (Number.isFinite(+r.study_hours) ? Math.round(+r.study_hours * 60) : 0),
          total_xp: totalXp,
          streak: Number.isFinite(+r.streak) ? Math.max(0, +r.streak) : 0,
          level: lv,
          rank_tier: r.rank_tier || rank(lv)
        };
      });

      if (lbTrackFilter === 'mine') {
        const myTrack = window.ARISE_PROFILE.get().track;
        if (myTrack) rows = rows.filter(r => (r.track || '') === myTrack);
      }
      if (mode === 'My league') {
        const m = rows.find(r => r.me);
        rows = m ? rows.filter(r => rank(lbLevel(+r.total_xp)) === rank(lbLevel(+m.total_xp))) : [];
      }

      const whoBlock = (r, isPod) => {
        const av = r.me ? (r.avatar_url || window.ARISE_PROFILE.get().avatar_url) : r.avatar_url;
        const badge = trackLabel(r.me ? { ...r, study_group: r.study_group || profile.study_group, target_year: r.target_year || profile.target_year } : r);
        const cls = isPod ? 'podium-who' : 'lb-who';
        return `<div class="${cls}">${avatarHtml(av, r.display_name || r.username, 'av-sm')}<div><b>${esc(r.display_name || r.username)}</b><br><small>@${esc(r.username)}${badge ? ' · ' + esc(badge) : ''}</small></div></div>`;
      };

      const behind = (list, i) => i > 0 ? `${list[i - 1].xp - list[i].xp + 1} XP to pass #${i} @${esc(list[i - 1].username)}` : 'You are in the lead';

      podium.innerHTML = rows.slice(0, 3).map((r, i) =>
        `<div style="border-top-color:${['#D4AF37', '#A8B0BC', '#B87333'][i]}"><b class="num">#${i + 1}</b>${whoBlock(r, true)}<div class="num">${r.xp} XP, ${fmt(+r.minutes)}</div><small>${esc(r.rank_tier)}, ${r.streak} day streak</small></div>`
      ).join('');

      rowsEl.innerHTML = rows.map((r, i) =>
        `<tr class="${r.me ? 'me' : ''}"><td>${i + 1}${mode === 'Week' && i < 5 ? ' ↑' : ''}</td><td>${whoBlock(r, false)}</td><td>${esc(r.rank_tier)}</td><td>${fmt(+r.minutes)}</td><td>${r.streak}</td><td>${r.xp}</td></tr>`
      ).join('') || '<tr><td colspan="6">No hunters in this view yet.</td></tr>';

      if (standing) {
        const i = rows.findIndex(r => r.me);
        standing.innerHTML = i < 0
          ? 'Save a profile in Settings to see your standing.'
          : `Your standing: <b class="num">#${i + 1}</b>. ${behind(rows, i)}.`;
      }
      const liveEl = document.getElementById('live');
      if (liveEl) {
        const w = rows.findIndex(r => r.me);
        if (w >= 0) {
          liveEl.innerHTML = `<div class="big">#${w + 1}</div>${behind(rows, w)}`;
        }
      }
    }

    let lbReqId = 0;
    async function refreshLeaderboard() {
      const sb = window.sb;
      if (!sb || !window.ARISE_STORAGE?.uid?.()) return;
      const myReq = ++lbReqId;
      const myEpoch = window.ARISE_SESSION?.epoch;
      const sig = window.ARISE_SESSION?.signal?.();
      const isStale = () => myReq !== lbReqId || (window.ARISE_SESSION && myEpoch !== window.ARISE_SESSION.epoch);
      try {
        const tf = getTimeframe();
        const trFilter = lbTrackFilter === 'mine' ? (window.ARISE_PROFILE.get().track || 'all') : 'all';
        // Prefer privacy-safe minimal-column get_leaderboard() RPC
        let q = sb.rpc('get_leaderboard', { timeframe: tf, track_filter: trFilter });
        if (sig && typeof q.abortSignal === 'function') q = q.abortSignal(sig);
        let { data, error } = await q;
        if (isStale()) return;
        if (error) {
          const st = document.getElementById('standing');
          if (st) st.textContent = 'Could not load the leaderboard right now.';
          return;
        }
        lbCache = Array.isArray(data) ? data : [];
        renderLbEnhanced();
      } catch (e) {
        if (isStale() || e?.name === 'AbortError') return;
        const st = document.getElementById('standing');
        if (st) st.textContent = 'Could not load the leaderboard right now.';
      }
    }

    function resetProfileUI() {
      lbReqId++;
      clearTimeout(pfUnTimer);
      pfUnReqId++;
      draftAvatar = null;
      lbTrackFilter = 'all';
      lbCache = [];
      profile = {
        user_id: null,
        username: '',
        display_name: '',
        track: 'HSC',
        study_group: 'Science',
        target_year: '',
        bio: '',
        avatar_url: '',
        public: true
      };
      const tfEl = document.getElementById('lb-track-filter');
      if (tfEl) tfEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tf === 'all'));
      const clearIds = ['me', 'podium', 'rows', 'standing', 'pm', 'pf-un-status'];
      clearIds.forEach(cid => { const el = document.getElementById(cid); if (el) el.innerHTML = ''; });
      const liveEl = document.getElementById('live');
      if (liveEl) liveEl.textContent = 'Loading…';
      const ah = document.getElementById('av-hint');
      if (ah) ah.textContent = 'Square cropped & compressed (256×256, max ~100KB).';
      fillForm(profile);
    }

    window.ARISE_LB_ACTIVE = true;
    window.ARISE_LB_REFRESH = refreshLeaderboard;

    // Re-sync enhanced leaderboard when switching tabs or filter buttons
    if (lbf) {
      lbf.addEventListener('click', () => setTimeout(refreshLeaderboard, 80));
    }
    const tabs = document.getElementById('tabs');
    if (tabs) {
      tabs.addEventListener('click', e => {
        if (e.target.textContent?.trim() === 'Leaderboard') setTimeout(refreshLeaderboard, 160);
      });
    }

    // Load profile fresh from Supabase on every login / zero-refresh account switch
    async function bootProfile(userObj, ep = window.ARISE_SESSION?.epoch, sig = window.ARISE_SESSION?.signal?.()) {
      const isStale = () => ep != null && window.ARISE_SESSION && ep !== window.ARISE_SESSION.epoch;
      const meta = localMeta();
      profile = {
        ...profile,
        user_id: userObj?.id || null,
        track: meta.track || 'HSC',
        study_group: meta.study_group || 'Science',
        target_year: meta.target_year || '',
        bio: meta.bio || '',
        avatar_url: meta.avatar_url || ''
      };
      fillForm(profile);

      if (!window.sb) return;
      try {
        const id = userObj?.id || (await (await window.claude.use('user')).id());
        if (isStale() || !id) return;
        profile.user_id = id;
        let q = window.sb
          .from('profiles')
          .select('user_id,username,display_name,track,study_group,target_year,bio,avatar_url,public')
          .eq('user_id', id);
        if (sig && typeof q.abortSignal === 'function') q = q.abortSignal(sig);
        let { data, error: pErr } = await q.maybeSingle();
        if (isStale()) return;
        if (pErr && (pErr.code === '42703' || pErr.code === 'PGRST204')) {
          let cq = window.sb
            .from('profiles')
            .select('user_id,username,display_name,track,public')
            .eq('user_id', id);
          if (sig && typeof cq.abortSignal === 'function') cq = cq.abortSignal(sig);
          const coreRes = await cq.maybeSingle();
          if (isStale()) return;
          data = coreRes.data;
        }
        const liveMeta = localMeta();
        if (data) {
          profile = {
            ...profile,
            ...data,
            study_group: data.study_group || liveMeta.study_group || '',
            target_year: data.target_year || liveMeta.target_year || '',
            bio: data.bio || liveMeta.bio || '',
            avatar_url: data.avatar_url || liveMeta.avatar_url || ''
          };
          fillForm(profile);
          refreshLeaderboard();
        } else {
          // Auto-create a strictly unique, collision-free profile row for first-time email/OAuth users
          const { data: authData } = await window.sb.auth.getUser();
          if (isStale()) return;
          const user = authData?.user || userObj;
          if (user) {
            const randSuffix = () => Math.random().toString(36).replace(/[^a-z0-9]/g, '').slice(0, 4) || String(Math.floor(1000 + Math.random() * 8999));
            let rawBase = sanitizeHandle(user.user_metadata?.username || (user.email || '').split('@')[0] || 'hunter').slice(0, 18);
            if (rawBase.length < 3 || RESERVED_USERNAMES.has(rawBase)) rawBase = 'hunter';
            const disp = String(user.user_metadata?.full_name || user.user_metadata?.name || rawBase).trim().slice(0, 40) || 'Hunter';
            const oauthAvatar = safeImgUrl(user.user_metadata?.avatar_url || user.user_metadata?.picture || '');
            const makePayload = (un, withExt) => ({
              user_id: id,
              username: un,
              display_name: disp,
              track: 'HSC',
              public: true,
              ...(withExt && oauthAvatar ? { avatar_url: oauthAvatar } : {})
            });

            let created = '';
            for (let attempt = 0; attempt < 6; attempt++) {
              if (isStale()) return;
              const suffix = attempt === 0 ? '' : '_' + randSuffix();
              const candidate = (rawBase.slice(0, 24 - suffix.length) + suffix).slice(0, 24);
              let res = await window.sb.from('profiles').insert(makePayload(candidate, true));
              if (res.error && (res.error.code === '42703' || res.error.code === 'PGRST204')) {
                res = await window.sb.from('profiles').insert(makePayload(candidate, false));
              }
              if (!res.error) {
                created = candidate;
                break;
              }
              if (res.error.code !== '23505' && !/duplicate|reserved/i.test(res.error.message || '')) break;
            }
            if (created && !isStale()) {
              profile = { ...profile, username: created, display_name: disp, avatar_url: oauthAvatar };
              fillForm(profile);
              refreshLeaderboard();
            }
          }
        }
      } catch (e) {}
    }

    if (window.ARISE_SESSION) {
      window.ARISE_SESSION.onReset(resetProfileUI);
      window.ARISE_SESSION.onHydrate((user, ep, sig) => bootProfile(user, ep, sig));
    } else {
      setTimeout(() => bootProfile(null), 50);
    }
    window.addEventListener('arise:user-updated', () => {
      if (window.ARISE_SESSION?.userId) bootProfile({ id: window.ARISE_SESSION.userId }, window.ARISE_SESSION.epoch, window.ARISE_SESSION.signal());
    });
  }
})();
