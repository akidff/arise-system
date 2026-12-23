(() => {
  const cfg = window.ARISE_CONFIG || {};
  const ok = cfg.url && !cfg.url.startsWith('YOUR') && window.supabase;
  const sb = ok ? window.supabase.createClient(cfg.url, cfg.key) : null;
  window.sb = sb;

  let ready;
  const signedIn = new Promise(r => { ready = r; });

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
      if (name === 'user') return { id: async () => me.id };
      return {
        collection: () => ({
          doc: id => ({
            set: async data => {
              const { error } = await sb.from('docs').upsert({ user_id: me.id, id, data });
              if (error) throw error;
            }
          }),
          onSnapshot: (next, fail) => {
            const load = async () => {
              try {
                const { data, error } = await sb.from('docs').select('id,data').limit(1000);
                if (error) return fail(error);
                next({ docs: (data || []).map(r => ({ id: r.id, data: () => r.data })), metadata: { fromCache: false } });
              } catch (err) {
                fail(err);
              }
            };
            load();
            document.addEventListener('visibilitychange', () => {
              if (!document.hidden) load();
            });
          }
        })
      };
    }
  };

  document.body.insertAdjacentHTML('beforeend', `<style>#auth{position:fixed;inset:0;z-index:40;background:#040a17;display:grid;place-items:center;padding:16px;overflow:auto;text-align:center}#auth[hidden]{display:none}#auth form{display:grid;gap:10px;width:min(340px,88vw)}#auth a{color:#6fd6ff}</style>
<div id="auth" hidden><div><h1>Arise System</h1><p>Turn study time into XP, ranks and daily quests.</p><form id="af"><input id="email" type="email" placeholder="Email" autocomplete="email" required><input id="pw" type="password" placeholder="Password (8+ characters)" autocomplete="current-password" minlength="8" required><button class="go">Sign in</button><button type="button" id="aup">Create account</button><button type="button" id="areset">Forgot password?</button></form><p id="amsg" role="alert"></p><a href="privacy.html">Privacy</a></div></div>`);

  const g = id => document.getElementById(id);
  const msg = t => { const el = g('amsg'); if (el) el.textContent = t; };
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
    if (/invalid login|invalid credentials/.test(raw)) return 'Incorrect email or password.';
    if (/email not confirmed/.test(raw)) return 'Please confirm your email address before signing in.';
    if (/already registered|user already exists/.test(raw)) return 'An account with this email already exists.';
    if (/rate limit|too many requests/.test(raw)) return 'Too many attempts. Please wait a minute and try again.';
    if (/weak password|at least 6|at least 8/.test(raw)) return 'Password must be at least 8 characters long.';
    if (/different credential|linked/.test(raw)) return 'This email is already linked to another sign-in method.';
    if (/popup.*closed|cancelled/.test(raw)) return 'Sign-in window was closed before completing.';
    if (/network|fetch/.test(raw)) return 'Network error. Check your internet connection.';
    return err?.message || 'Something went wrong. Please try again.';
  };

  // Reusable frosted in-app modal (replaces alert/confirm/prompt)
  function openModal({ title, bodyHtml, okText = 'Confirm', cancelText = 'Cancel', danger = false, onConfirm }) {
    document.getElementById('arise-auth-modal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'arise-auth-modal';
    modal.className = 'syl-confirm-overlay';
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

  if (!sb) {
    g('auth').hidden = false;
    msg('Setup needed: add your Supabase URL and key to config.js.');
    finishBoot();
    return;
  }

  const creds = () => ({ email: g('email').value.trim(), password: g('pw').value });
  let authBusy = false;
  const setAuthBusy = b => {
    authBusy = b;
    ['aup', 'areset'].forEach(id => { const el = g(id); if (el) el.disabled = b; });
    const sub = g('af')?.querySelector('button.go');
    if (sub) sub.disabled = b;
  };

  g('af').onsubmit = async e => {
    e.preventDefault();
    if (authBusy) return;
    if (!g('af').reportValidity()) return;
    setAuthBusy(true);
    msg('Signing in…');
    try {
      const { error } = await sb.auth.signInWithPassword(creds());
      if (error) msg(friendlyAuthErr(error));
    } catch (err) {
      msg(friendlyAuthErr(err));
    } finally {
      setAuthBusy(false);
    }
  };

  g('aup').onclick = async () => {
    if (authBusy) return;
    if (!g('af').reportValidity()) return;
    const uname = (g('uname')?.value || '').trim().toLowerCase();
    if (uname && !/^[a-z0-9_]{3,20}$/.test(uname)) {
      msg('Username must be 3–20 lowercase letters, numbers, or underscores.');
      return;
    }
    setAuthBusy(true);
    msg('Creating your account…');
    try {
      const { data, error } = await sb.auth.signUp({
        ...creds(),
        options: { emailRedirectTo: location.origin, data: uname ? { username: uname } : {} }
      });
      if (error) msg(friendlyAuthErr(error));
      else msg(data.session ? '' : 'Check your email to confirm your account.');
    } catch (err) {
      msg(friendlyAuthErr(err));
    } finally {
      setAuthBusy(false);
    }
  };

  g('areset').onclick = async () => {
    if (authBusy) return;
    if (!g('email').reportValidity()) return;
    setAuthBusy(true);
    msg('Sending reset link…');
    try {
      const { error } = await sb.auth.resetPasswordForEmail(creds().email, { redirectTo: location.origin });
      msg(error ? friendlyAuthErr(error) : 'Check your email for the password reset link.');
    } catch (err) {
      msg(friendlyAuthErr(err));
    } finally {
      setAuthBusy(false);
    }
  };

  let current = null;
  let resolved = false;
  const applySession = session => {
    if (!session) {
      g('auth').hidden = false;
      finishBoot();
      return;
    }
    if (current && current !== session.user.id) {
      location.reload();
      return;
    }
    current = session.user.id;
    g('auth').hidden = true;
    if (!resolved) {
      resolved = true;
      ready(session.user);
    }
    finishBoot();
  };

  // Explicit initial session check prevents login/dashboard flash on load
  sb.auth.getSession()
    .then(({ data }) => applySession(data?.session || null))
    .catch(() => applySession(null));

  // Safety fallback in case network stalls
  setTimeout(finishBoot, 4000);

  sb.auth.onAuthStateChange((event, session) => setTimeout(async () => {
    if (event === 'SIGNED_OUT') {
      if (current) location.reload();
      else applySession(null);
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
    if (event === 'INITIAL_SESSION' && bootDone) return;
    applySession(session);
  }, 0));

  const leave = async () => {
    try { localStorage.removeItem('arise-timer'); } catch (e) {}
    await sb.auth.signOut({ scope: 'local' });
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
