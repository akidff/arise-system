(() => {
  const cfg = window.ARISE_CONFIG || {};
  const ok = cfg.url && !cfg.url.startsWith('YOUR') && window.supabase;
  const sb = ok ? window.supabase.createClient(cfg.url, cfg.key) : null;
  window.sb = sb;

  let ready;
  const signedIn = new Promise(r => { ready = r; });

  // Single Reactive Auth Session Hub (zero-refresh account switching, AbortController + epoch guards)
  let activeUid = null;
  let currentUid = null;
  let resolved = false;
  let sessionEpoch = 0;
  let sessionCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  let docVisHandler = null;
  let switchSplashTimer = null;
  const resetHooks = [];
  const hydrateHooks = [];

  const nsKey = name => `arise_${activeUid || 'guest'}_${name}`;
  const clearOutgoingStorage = (uid = null) => {
    try {
      const toDrop = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k) continue;
        if (k === 'khata' || (k.startsWith('arise-') && k !== 'arise-theme-global') || (uid ? k.startsWith(`arise_${uid}_`) : k.startsWith('arise_'))) {
          toDrop.push(k);
        }
      }
      toDrop.forEach(k => localStorage.removeItem(k));
    } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
  };
  const clearAllUserStorage = () => clearOutgoingStorage(null);

  const closeAllOverlaysAndToasts = () => {
    ['arise-auth-modal', 'syl-confirm-modal'].forEach(id => document.getElementById(id)?.remove());
    ['mobile-more-sheet', 'cmd-k', 'recall-overlay', 'cal-pop'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove('open');
        el.setAttribute('aria-hidden', 'true');
      }
    });
    const moreBtn = document.getElementById('mobile-more-btn');
    if (moreBtn) { moreBtn.setAttribute('aria-expanded', 'false'); moreBtn.classList.remove('active'); }
    const dt = document.getElementById('date-trigger');
    if (dt) dt.setAttribute('aria-expanded', 'false');
    ['toast', 'arise-mini-toast'].forEach(id => {
      const t = document.getElementById(id);
      if (t) { t.classList.remove('show', 'err'); t.textContent = ''; }
    });
  };

  const setSplash = (show, label = '') => {
    let sp = document.getElementById('boot-splash');
    if (show) {
      if (!sp) {
        sp = document.createElement('div');
        sp.id = 'boot-splash';
        sp.setAttribute('aria-label', label || 'Loading Arise System');
        sp.innerHTML = '<div class="bs-inner"><img src="arise-icon.png" alt="Arise System"><div class="bs-bar"><i></i></div></div>';
        document.body.appendChild(sp);
      }
      sp.classList.remove('hide');
    } else if (sp) {
      sp.classList.add('hide');
    }
  };

  const finishHydrateSplash = () => {
    clearTimeout(switchSplashTimer);
    setSplash(false);
    document.documentElement.classList.remove('auth-loading');
  };
  window.ARISE_SESSION_FINISH_HYDRATE = finishHydrateSplash;

  window.ARISE_SESSION = {
    get epoch() { return sessionEpoch; },
    get userId() { return activeUid; },
    signal: () => sessionCtrl?.signal,
    isCurrent: ep => ep === sessionEpoch && !!activeUid,
    onReset: fn => { if (typeof fn === 'function') resetHooks.push(fn); },
    onHydrate: fn => {
      if (typeof fn !== 'function') return;
      hydrateHooks.push(fn);
      // If a user is already hydrated when this module loads, hydrate immediately once
      if (activeUid) {
        const ep = sessionEpoch;
        const sig = sessionCtrl?.signal;
        queueMicrotask(() => { if (ep === sessionEpoch && activeUid) fn(currentUserObj, ep, sig); });
      }
    }
  };
  let currentUserObj = null;

  window.ARISE_STORAGE = {
    uid: () => activeUid,
    key: nsKey,
    get: name => { try { return localStorage.getItem(nsKey(name)); } catch (e) { return null; } },
    set: (name, val) => { try { localStorage.setItem(nsKey(name), val); } catch (e) {} },
    remove: name => { try { localStorage.removeItem(nsKey(name)); } catch (e) {} },
    getTab: () => { try { return sessionStorage.getItem(nsKey('tab')); } catch (e) { return null; } },
    setTab: val => { try { sessionStorage.setItem(nsKey('tab'), val); } catch (e) {} },
    clearAll: clearAllUserStorage
  };

  window.claude = {
    use: async name => {
      if (name === 'downloads') {
        return {
          save: async ({ filename, data, type = 'application/json' }) => {
            const url = URL.createObjectURL(new Blob([data], { type }));
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }
        };
      }
      const me = await signedIn;
      const boundUid = activeUid || me.id;
      if (name === 'user') return { id: async () => activeUid || me.id };
      return {
        collection: () => ({
          doc: id => ({
            set: async data => {
              const uid = activeUid;
              if (!uid) throw new Error('Signed out');
              let q = sb.from('docs').upsert({ user_id: uid, id, data });
              if (sessionCtrl?.signal && typeof q.abortSignal === 'function') q = q.abortSignal(sessionCtrl.signal);
              const { error } = await q;
              if (error) throw error;
            }
          }),
          onSnapshot: (next, fail) => {
            const myEpoch = sessionEpoch;
            const myUid = boundUid;
            const mySig = sessionCtrl?.signal;
            const load = async () => {
              if (myEpoch !== sessionEpoch || activeUid !== myUid) return;
              try {
                let q = sb.from('docs').select('id,data').eq('user_id', myUid).limit(1000);
                if (mySig && typeof q.abortSignal === 'function') q = q.abortSignal(mySig);
                const { data, error } = await q;
                if (myEpoch !== sessionEpoch || activeUid !== myUid) return;
                if (error) return fail(error);
                next({ docs: (data || []).map(r => ({ id: r.id, data: () => r.data })), metadata: { fromCache: false } });
              } catch (err) {
                if (err?.name === 'AbortError' || myEpoch !== sessionEpoch || activeUid !== myUid) return;
                fail(err);
              }
            };
            load();
            if (docVisHandler) document.removeEventListener('visibilitychange', docVisHandler);
            docVisHandler = () => {
              if (!document.hidden && activeUid === myUid && myEpoch === sessionEpoch) load();
            };
            document.addEventListener('visibilitychange', docVisHandler);
          }
        })
      };
    }
  };

  // Crisp inline SVG icons (zero CDN dependency on auth screen)
  const IC_GOOGLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>';
  const IC_FB = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.88v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07z"/></svg>';
  const IC_MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
  const IC_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  const IC_USER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/></svg>';
  const IC_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
  const IC_EYE_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>';

  document.body.insertAdjacentHTML('beforeend', `
<div id="auth" class="cg-overlay" hidden>
  <div class="cg-shell">
    <img src="arise-icon.png" alt="Arise System" class="cg-logo">
    <div class="cg-card" role="region" aria-label="Authentication">
      <h1 class="cg-title" id="cg-title">Sign in to Arise System</h1>
      <p class="cg-sub" id="cg-sub">Focus sessions, syllabus tracking, and weekly rank.</p>

      <div class="cg-seg" id="cg-seg" role="tablist" aria-label="Sign in or create account">
        <button type="button" role="tab" data-cg-mode="signin" class="is-on" aria-selected="true">Sign In</button>
        <button type="button" role="tab" data-cg-mode="signup" aria-selected="false">Create Account</button>
      </div>

      <div class="cg-oauth">
        <button type="button" class="cg-oauth-btn" id="oa-google" aria-label="Continue with Google">${IC_GOOGLE}<span>Google</span></button>
        <button type="button" class="cg-oauth-btn" id="oa-facebook" aria-label="Continue with Facebook">${IC_FB}<span>Facebook</span></button>
      </div>

      <div class="cg-div">or continue with email</div>

      <form id="af" novalidate>
        <div class="cg-field" id="cg-uname-wrap" hidden>
          <label for="uname">Username (@handle)</label>
          <div class="cg-input-wrap">
            <span class="cg-ic">${IC_USER}</span>
            <input id="uname" type="text" placeholder="e.g. arif_hsc" pattern="[a-z0-9_]{3,24}" minlength="3" maxlength="24" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false">
          </div>
          <small class="un-status" id="cg-uname-status" aria-live="polite"></small>
        </div>

        <div class="cg-field">
          <label for="email">Email</label>
          <div class="cg-input-wrap">
            <span class="cg-ic">${IC_MAIL}</span>
            <input id="email" type="email" placeholder="you@example.com" autocomplete="email" required>
          </div>
        </div>

        <div class="cg-field">
          <div class="cg-label-row">
            <label for="pw">Password</label>
            <button type="button" id="areset">Forgot password?</button>
          </div>
          <div class="cg-input-wrap">
            <span class="cg-ic">${IC_LOCK}</span>
            <input id="pw" type="password" placeholder="8+ characters" autocomplete="current-password" minlength="8" required>
            <button type="button" class="cg-pw-toggle" id="cg-pw-eye" aria-label="Show password">${IC_EYE}</button>
          </div>
        </div>

        <button type="submit" id="cg-submit">Sign In</button>
      </form>

      <div id="amsg" role="alert" aria-live="polite"></div>
    </div>

    <div class="cg-status-pill" aria-label="Season status">
      <span class="cg-live-dot" aria-hidden="true"></span>
      <span>Season 01 Live · Focus &amp; Rank</span>
    </div>

    <footer class="cg-footer">
      <a href="privacy.html">Privacy Policy</a>
      <span aria-hidden="true">·</span>
      <a href="privacy.html">Terms</a>
    </footer>
  </div>
</div>`);

  const g = id => document.getElementById(id);
  let mode = 'signin';
  let authBusy = false;

  const setMsg = (t, tone = 'info') => {
    const el = g('amsg');
    if (!el) return;
    el.textContent = t || '';
    el.classList.toggle('is-err', tone === 'err');
    el.classList.toggle('is-ok', tone === 'ok');
  };

  let bootDone = false;
  const finishBoot = () => {
    if (bootDone) return;
    bootDone = true;
    document.documentElement.classList.remove('auth-loading');
    const sp = document.getElementById('boot-splash');
    if (sp) {
      sp.classList.add('hide');
      setTimeout(() => sp.remove(), 320);
    }
  };

  const friendlyAuthErr = err => {
    const raw = String(err?.message || err || '').toLowerCase();
    if (/provider is not enabled|unsupported provider/.test(raw)) return 'This social login provider is not enabled yet in Supabase Auth.';
    if (/invalid login|invalid credentials/.test(raw)) return 'Incorrect email or password.';
    if (/email not confirmed/.test(raw)) return 'Please confirm your email address before signing in.';
    if (/already registered|user already exists/.test(raw)) return 'An account with this email already exists.';
    if (/rate limit|too many requests/.test(raw)) return 'Too many attempts. Please wait a minute and try again.';
    if (/weak password|at least 6|at least 8/.test(raw)) return 'Password must be at least 8 characters long.';
    if (/different credential|linked|identity.*already/.test(raw)) return 'This email is already linked to another sign-in method. Use that provider instead.';
    if (/popup.*closed|cancelled|access_denied/.test(raw)) return 'Sign-in was cancelled before completing.';
    if (/23505|duplicate key|unique constraint|already taken/.test(raw)) return 'That username was just taken. Please pick another one.';
    if (/reserved/.test(raw)) return 'That username is reserved. Please choose another one.';
    if (/network|fetch/.test(raw)) return 'Network error. Check your internet connection and try again.';
    if (raw.length > 140 || /sql|postgres|relation |column |stack|syntax error|pgrst|jwt/i.test(raw)) return 'Something went wrong. Please try again.';
    return String(err?.message || 'Something went wrong. Please try again.');
  };

  // Show/hide OAuth errors returned in URL hash/query after redirect
  try {
    const q = new URLSearchParams(location.search);
    const h = new URLSearchParams(location.hash.slice(1));
    const urlErr = q.get('error_description') || h.get('error_description') || q.get('error') || h.get('error');
    if (urlErr) setMsg(friendlyAuthErr(decodeURIComponent(urlErr.replace(/\+/g, ' '))), 'err');
  } catch (e) {}

  // Reusable frosted in-app modal (replaces alert/confirm/prompt)
  function openModal({ title, bodyHtml, okText = 'Confirm', cancelText = 'Cancel', danger = false, onConfirm }) {
    document.getElementById('arise-auth-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'arise-auth-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.style.cssText = 'position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:16px;background:rgba(5,10,22,0.62);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);';
    modal.innerHTML = `<div class="syl-modal-card" style="transform:scale(1) translateY(0)">
      <h3>${title}</h3>
      <div>${bodyHtml}</div>
      <p id="am-err" style="color:#FECACA;font-size:.82rem;margin:6px 0 0;min-height:0"></p>
      <div class="syl-modal-actions" style="margin-top:14px">
        ${cancelText ? `<button type="button" id="am-cancel">${cancelText}</button>` : ''}
        <button type="button" id="am-ok" class="${danger ? '' : 'go'}" style="${danger ? 'background:rgba(239,68,68,0.22);border:1px solid rgba(248,113,113,0.45);color:#FECACA' : ''}">${okText}</button>
      </div>
    </div>`;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    modal.querySelector('#am-cancel')?.addEventListener('click', close);
    const onEsc = e => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onEsc); } };
    document.addEventListener('keydown', onEsc);
    modal.querySelector('#am-ok').addEventListener('click', async () => {
      const okBtn = modal.querySelector('#am-ok');
      const errEl = modal.querySelector('#am-err');
      okBtn.disabled = true;
      errEl.textContent = '';
      try {
        const keep = await onConfirm(modal);
        if (keep !== false) close();
      } catch (err) {
        errEl.textContent = friendlyAuthErr(err);
      } finally {
        okBtn.disabled = false;
      }
    });
  }

  // Segmented Mode Toggle (Sign In / Create Account)
  const setMode = next => {
    mode = next === 'signup' ? 'signup' : 'signin';
    g('cg-title').textContent = mode === 'signup' ? 'Create your Arise account' : 'Sign in to Arise System';
    g('cg-sub').textContent = mode === 'signup' ? 'Start tracking focus, syllabus progress, and rank.' : 'Focus sessions, syllabus tracking, and weekly rank.';
    g('cg-uname-wrap').hidden = mode !== 'signup';
    g('areset').hidden = mode === 'signup';
    g('cg-submit').textContent = mode === 'signup' ? 'Create Account' : 'Sign In';
    g('pw').setAttribute('autocomplete', mode === 'signup' ? 'new-password' : 'current-password');
    g('cg-seg').querySelectorAll('button').forEach(b => {
      const on = b.dataset.cgMode === mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (!authBusy) syncSubmitEnabled();
    setMsg('');
  };
  g('cg-seg').addEventListener('click', e => {
    const b = e.target.closest('[data-cg-mode]');
    if (b && !authBusy) setMode(b.dataset.cgMode);
  });

  // Live case-insensitive @username sanitization & debounced availability check
  const RESERVED_USERNAMES = new Set([
    'admin', 'system', 'arise', 'arise_system',
    'support', 'moderator', 'official', 'root', 'null', 'undefined'
  ]);
  const sanitizeHandle = s => String(s || '').toLowerCase().trim().replace(/[^a-z0-9_]/g, '').slice(0, 24);
  let unState = 'empty'; // 'empty' | 'checking' | 'ok' | 'taken' | 'invalid' | 'reserved' | 'unknown'
  let unTimer = null;
  let unReqId = 0;

  const setUnStatus = (state, msg, tone = '') => {
    unState = state;
    const el = g('cg-uname-status');
    if (el) {
      el.textContent = msg || '';
      el.className = 'un-status' + (tone ? ' ' + tone : '');
    }
    syncSubmitEnabled();
  };

  function syncSubmitEnabled() {
    const sub = g('cg-submit');
    if (!sub) return;
    if (authBusy) { sub.disabled = true; return; }
    if (mode === 'signup') {
      const blocked = unState === 'checking' || unState === 'taken' || unState === 'invalid' || unState === 'reserved';
      sub.disabled = blocked;
    } else {
      sub.disabled = false;
    }
  }

  const unameEl = g('uname');
  if (unameEl) {
    unameEl.addEventListener('input', () => {
      const clean = sanitizeHandle(unameEl.value);
      if (unameEl.value !== clean) unameEl.value = clean;
      clearTimeout(unTimer);
      unReqId++;
      const myReq = unReqId;
      if (!clean) return setUnStatus('empty', '');
      if (!/^[a-z0-9_]{3,24}$/.test(clean)) {
        return setUnStatus('invalid', 'Use 3–24 letters, numbers, or _', 'is-warn');
      }
      if (RESERVED_USERNAMES.has(clean)) {
        return setUnStatus('reserved', '✕ Reserved handle — pick another', 'is-err');
      }
      if (!sb) return setUnStatus('unknown', '');
      setUnStatus('checking', 'Checking…', 'is-checking');
      unTimer = setTimeout(async () => {
        try {
          const { data, error } = await sb.rpc('is_username_available', { candidate: clean });
          if (myReq !== unReqId) return;
          if (error) return setUnStatus('unknown', 'Could not verify right now', 'is-warn');
          if (data === true) setUnStatus('ok', '✓ Available', 'is-ok');
          else setUnStatus('taken', '✕ Already taken', 'is-err');
        } catch (err) {
          if (myReq === unReqId) setUnStatus('unknown', 'Could not verify right now', 'is-warn');
        }
      }, 400);
    });
  }

  // Password show/hide toggle
  g('cg-pw-eye').addEventListener('click', () => {
    const pw = g('pw');
    const showing = pw.type === 'text';
    pw.type = showing ? 'password' : 'text';
    g('cg-pw-eye').innerHTML = showing ? IC_EYE : IC_EYE_OFF;
    g('cg-pw-eye').setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
  });

  if (!sb) {
    g('auth').hidden = false;
    setMsg('Setup needed: add your Supabase URL and key to config.js.', 'err');
    finishBoot();
    return;
  }

  const setBusy = (b, label = '') => {
    authBusy = b;
    ['oa-google', 'oa-facebook', 'areset', 'cg-submit'].forEach(id => {
      const el = g(id);
      if (el) el.disabled = b;
    });
    const sub = g('cg-submit');
    if (sub) {
      sub.innerHTML = b && label
        ? `<span class="cg-spin" aria-hidden="true"></span><span>${label}</span>`
        : (mode === 'signup' ? 'Create Account' : 'Sign In');
    }
    if (!b) syncSubmitEnabled();
  };

  // Cache Supabase external OAuth provider status (public /auth/v1/settings endpoint)
  let providerFlags = null;
  async function checkProviderEnabled(provider) {
    if (!cfg.url || !cfg.key) return null;
    try {
      if (!providerFlags) {
        const res = await fetch(cfg.url.replace(/\/$/, '') + '/auth/v1/settings', {
          headers: { apikey: cfg.key }
        });
        if (!res.ok) return null;
        const json = await res.json();
        providerFlags = json?.external || {};
      }
      if (typeof providerFlags[provider] === 'boolean') return providerFlags[provider];
    } catch (e) {
      return null;
    }
    return null;
  }

  // Direct Google & Facebook OAuth (never redirects to raw Supabase 400 JSON page)
  async function startOAuth(provider, btnId, origIcon, label) {
    if (authBusy) return;
    const btn = g(btnId);
    const niceName = provider === 'facebook' ? 'Facebook' : 'Google';
    setBusy(true);
    setMsg('');
    if (btn) btn.innerHTML = `<span class="cg-spin" aria-hidden="true"></span><span>Connecting…</span>`;
    try {
      const enabled = await checkProviderEnabled(provider);
      if (enabled === false) {
        setMsg(`${niceName} sign-in is not enabled yet. Please use email/password for now.`, 'err');
        return;
      }
      const { data, error } = await sb.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin,
          skipBrowserRedirect: true
        }
      });
      if (error) {
        const raw = String(error?.message || '').toLowerCase();
        if (/unsupported provider|not enabled|validation_failed/.test(raw)) {
          setMsg(`${niceName} sign-in is not enabled yet. Please use email/password for now.`, 'err');
        } else {
          setMsg(friendlyAuthErr(error), 'err');
        }
        return;
      }
      if (data?.url) {
        try {
          const parsed = new URL(data.url);
          const expectedOrigin = new URL(cfg.url).origin;
          if (parsed.protocol === 'https:' && parsed.origin === expectedOrigin) {
            window.location.assign(parsed.toString());
            return;
          }
        } catch (e) {}
        setMsg('Could not safely start social sign-in. Please use email/password for now.', 'err');
        return;
      }
      setMsg(`${niceName} sign-in could not be started. Please use email/password for now.`, 'err');
    } catch (err) {
      setMsg(friendlyAuthErr(err), 'err');
    } finally {
      setBusy(false);
      if (btn) btn.innerHTML = `${origIcon}<span>${label}</span>`;
    }
  }
  g('oa-google').addEventListener('click', () => startOAuth('google', 'oa-google', IC_GOOGLE, 'Google'));
  g('oa-facebook').addEventListener('click', () => startOAuth('facebook', 'oa-facebook', IC_FB, 'Facebook'));

  // Email / Password Sign In & Create Account
  g('af').onsubmit = async e => {
    e.preventDefault();
    if (authBusy) return;
    const email = g('email').value.trim();
    const password = g('pw').value;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setMsg('Please enter a valid email address.', 'err');
      g('email').focus();
      return;
    }
    if (!password || password.length < 8) {
      setMsg('Password must be at least 8 characters long.', 'err');
      g('pw').focus();
      return;
    }

    if (mode === 'signup') {
      const uname = sanitizeHandle(g('uname').value);
      if (g('uname').value !== uname) g('uname').value = uname;
      if (uname) {
        if (!/^[a-z0-9_]{3,24}$/.test(uname)) {
          setUnStatus('invalid', 'Use 3–24 letters, numbers, or _', 'is-warn');
          setMsg('Use 3–24 letters, numbers, or _ for your username.', 'err');
          g('uname').focus();
          return;
        }
        if (RESERVED_USERNAMES.has(uname)) {
          setUnStatus('reserved', '✕ Reserved handle — pick another', 'is-err');
          setMsg('That username is reserved. Please choose another one.', 'err');
          g('uname').focus();
          return;
        }
        if (unState === 'taken') {
          setMsg('That username was just taken. Please pick another one.', 'err');
          g('uname').focus();
          return;
        }
        if (unState !== 'ok') {
          setBusy(true, 'Checking handle…');
          try {
            const { data: avail, error: aErr } = await sb.rpc('is_username_available', { candidate: uname });
            if (!aErr && avail === false) {
              setBusy(false);
              setUnStatus('taken', '✕ Already taken', 'is-err');
              setMsg('That username was just taken. Please pick another one.', 'err');
              g('uname').focus();
              return;
            }
          } catch (err) {}
          setBusy(false);
        }
      }
      setBusy(true, 'Creating account…');
      setMsg('');
      try {
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: location.origin, data: uname ? { username: uname } : {} }
        });
        if (error) setMsg(friendlyAuthErr(error), 'err');
        else if (!data.session) setMsg('Check your email to confirm your account, then sign in.', 'ok');
      } catch (err) {
        setMsg(friendlyAuthErr(err), 'err');
      } finally {
        setBusy(false);
      }
    } else {
      setBusy(true, 'Signing in…');
      setMsg('');
      try {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) setMsg(friendlyAuthErr(error), 'err');
      } catch (err) {
        setMsg(friendlyAuthErr(err), 'err');
      } finally {
        setBusy(false);
      }
    }
  };

  // Forgot Password
  g('areset').onclick = async () => {
    if (authBusy) return;
    const email = g('email').value.trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setMsg('Enter your email address first, then click Forgot password?', 'err');
      g('email').focus();
      return;
    }
    setBusy(true, 'Sending link…');
    try {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin });
      if (error) setMsg(friendlyAuthErr(error), 'err');
      else setMsg('Check your email for the password reset link.', 'ok');
    } catch (err) {
      setMsg(friendlyAuthErr(err), 'err');
    } finally {
      setBusy(false);
    }
  };

  const resetWorkspace = (reason = 'reset') => {
    const prevUid = activeUid || currentUid;
    sessionEpoch++;
    try { sessionCtrl?.abort(); } catch (e) {}
    sessionCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (docVisHandler) {
      document.removeEventListener('visibilitychange', docVisHandler);
      docVisHandler = null;
    }
    try { sb?.removeAllChannels?.(); } catch (e) {}
    closeAllOverlaysAndToasts();
    if (prevUid) clearOutgoingStorage(prevUid);
    else clearAllUserStorage();

    activeUid = null;
    currentUid = null;
    currentUserObj = null;

    try { if (typeof window.ARISE_WIPE_MEMORY === 'function') window.ARISE_WIPE_MEMORY(); } catch (e) {}
    try { if (typeof window.ARISE_WIPE_ADMIN === 'function') window.ARISE_WIPE_ADMIN(); } catch (e) {}
    resetHooks.forEach(fn => { try { fn(reason); } catch (e) {} });

    const appEl = document.getElementById('app');
    if (appEl) appEl.disabled = true;
    const st = document.getElementById('status');
    if (st) st.textContent = reason === 'switch' ? 'Loading…' : '';
  };

  const applySession = session => {
    if (!session) {
      if (currentUid || bootDone) resetWorkspace('signout');
      g('auth').hidden = false;
      setMode('signin');
      ['email', 'pw', 'uname'].forEach(id => { const el = g(id); if (el) el.value = ''; });
      clearTimeout(unTimer); unReqId++; setUnStatus('empty', '');
      setMsg('');
      finishBoot();
      return;
    }

    const nextUid = session.user.id;
    // Benign token refresh or duplicate event for the exact same user — preserve active workspace!
    if (currentUid && currentUid === nextUid) {
      currentUserObj = session.user;
      g('auth').hidden = true;
      finishBoot();
      return;
    }

    // Switching from Account A -> Account B (or fresh login after Sign Out): ZERO reload, ZERO bleed!
    const wasSignedIn = !!currentUid;
    if (wasSignedIn || bootDone) {
      setSplash(true, 'Switching workspace…');
      clearTimeout(switchSplashTimer);
      switchSplashTimer = setTimeout(finishHydrateSplash, 2600);
    }
    resetWorkspace('switch');

    currentUid = nextUid;
    activeUid = nextUid;
    currentUserObj = session.user;
    g('auth').hidden = true;
    setMsg('');

    if (!resolved) {
      resolved = true;
      ready(session.user);
    }

    const ep = sessionEpoch;
    const sig = sessionCtrl?.signal;
    hydrateHooks.forEach(fn => {
      try { fn(session.user, ep, sig); } catch (e) {}
    });

    finishBoot();
  };

  sb.auth.getSession()
    .then(({ data }) => applySession(data?.session || null))
    .catch(() => applySession(null));

  setTimeout(finishBoot, 4000);

  sb.auth.onAuthStateChange((event, session) => setTimeout(async () => {
    if (event === 'SIGNED_OUT') {
      applySession(null);
      return;
    }
    if (event === 'TOKEN_REFRESHED') {
      if (session?.user?.id === currentUid) currentUserObj = session.user;
      return;
    }
    if (event === 'USER_UPDATED') {
      if (session?.user?.id === currentUid) {
        currentUserObj = session.user;
        window.dispatchEvent(new CustomEvent('arise:user-updated', { detail: session.user }));
      }
      return;
    }
    if (event === 'PASSWORD_RECOVERY') {
      openModal({
        title: 'Set a new password',
        bodyHtml: '<input id="new-pw" type="password" minlength="8" placeholder="New password (8+ characters)" style="width:100%">',
        okText: 'Update password',
        onConfirm: async m => {
          const p = m.querySelector('#new-pw').value;
          if (!p || p.length < 8) {
            m.querySelector('#am-err').textContent = 'Password must be at least 8 characters.';
            return false;
          }
          const { error } = await sb.auth.updateUser({ password: p });
          if (error) throw error;
          window.ARISE_TOAST?.('Password updated.');
        }
      });
    }
    if (!session) return;
    if (event === 'INITIAL_SESSION' && bootDone && session.user.id === currentUid) return;
    applySession(session);
  }, 0));

  const leave = async () => {
    resetWorkspace('signout');
    g('auth').hidden = false;
    setMode('signin');
    ['email', 'pw', 'uname'].forEach(id => { const el = g(id); if (el) el.value = ''; });
    clearTimeout(unTimer); unReqId++; setUnStatus('empty', '');
    setMsg('');
    try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
  };

  document.addEventListener('DOMContentLoaded', () => {
    const box = g('themes')?.closest('section');
    if (!box) return;
    box.insertAdjacentHTML('beforeend', '<p><b>Account</b></p><div class="row"><button type="button" id="out">Sign out</button><button type="button" id="del">Delete account</button></div>');
    g('out').onclick = leave;
    g('del').onclick = () => {
      openModal({
        title: 'Delete account permanently?',
        bodyHtml: '<p style="margin:0;color:#CBD5E1">All study logs, syllabus progress, exams, and profile data will be permanently deleted. This cannot be undone.</p>',
        okText: 'Delete permanently',
        danger: true,
        onConfirm: async () => {
          const { error } = await sb.rpc('delete_me');
          if (error) throw error;
          await leave();
        }
      });
    };
  });
})();
