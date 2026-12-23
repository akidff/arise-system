(() => {
  const timer = document.getElementById('timer');
  const modes = document.getElementById('modes');
  const custom = document.getElementById('custom');
  const tsub = document.getElementById('tsub');
  const clock = document.getElementById('clock');
  const tgo = document.getElementById('tgo');
  const tmsg = document.getElementById('tmsg');
  if (!timer || !modes || !tsub || !clock) return;

  timer.classList.add('timer-studio');

  /* === Row 1: Clean Centered Mode Bar with Inline Custom Toggle === */
  // Reorder buttons cleanly: 25/5, 50/10, 90m, Stopwatch, Custom
  const customToggle = document.createElement('button');
  customToggle.type = 'button';
  customToggle.id = 'custom-toggle';
  customToggle.textContent = 'Custom';

  const orderLabels = ['25/5', '50/10', '90m', 'Stopwatch'];
  orderLabels.forEach(lbl => {
    const b = [...modes.querySelectorAll('button')].find(x => x.textContent.trim() === lbl);
    if (b) modes.appendChild(b);
  });
  modes.appendChild(customToggle);

  const customRow = document.createElement('div');
  customRow.id = 'custom-wrap';
  customRow.hidden = true;
  if (custom) {
    custom.placeholder = 'মিনিট (1–240)';
    customRow.appendChild(custom);
  }
  const modeRow = document.createElement('div');
  modeRow.className = 'timer-row-modes';
  modes.before(modeRow);
  modeRow.appendChild(modes);
  modeRow.appendChild(customRow);

  customToggle.addEventListener('click', () => {
    const open = customRow.hidden;
    customRow.hidden = !open;
    customToggle.classList.toggle('go', open);
    if (open && custom) custom.focus();
  });
  modes.addEventListener('click', e => {
    const b = e.target.closest('button[data-len]');
    if (b) {
      customRow.hidden = true;
      customToggle.classList.remove('go');
    }
  });
  // Keep custom toggle highlighted if current preset is a custom minute count
  const syncCustomState = () => {
    const hasPreset = !!modes.querySelector('button.go[data-len]');
    if (!hasPreset && !customRow.hidden) customToggle.classList.add('go');
  };
  if (custom) custom.addEventListener('change', () => setTimeout(syncCustomState, 40));

  /* === Row 2: Spacious Linked Bengali Subject & Chapter Picker === */
  const picker = document.createElement('div');
  picker.className = 'timer-picker';
  picker.innerHTML = `
    <div class="tp-field">
      <label for="tp-subj">বিষয় (Subject)</label>
      <select id="tp-subj" aria-label="বিষয় নির্বাচন করো"></select>
    </div>
    <div class="tp-field">
      <label for="tp-ch">অধ্যায় (Chapter)</label>
      <select id="tp-ch" aria-label="অধ্যায় নির্বাচন করো"></select>
    </div>
  `;
  const customTopicWrap = document.createElement('div');
  customTopicWrap.id = 'tp-custom-wrap';
  customTopicWrap.hidden = true;
  customTopicWrap.innerHTML = '<label for="tsub">কাস্টম টপিক (Custom Topic)</label>';
  tsub.placeholder = 'যেকোনো বিষয় বা টপিক লিখো...';
  customTopicWrap.appendChild(tsub);

  // Move quick subject chips right below picker cleanly
  const chipsRow = timer.querySelector('.chips');
  modeRow.after(picker);
  picker.after(customTopicWrap);
  if (chipsRow) customTopicWrap.after(chipsRow);

  const subjSel = document.getElementById('tp-subj');
  const chSel = document.getElementById('tp-ch');

  function getSubjectsSource() {
    const live = window.ARISE_SYLLABUS?.getSubjects?.() || [];
    if (live.length) return live;
    // Fallback to official NCTB HSC Bengali list so dropdown is never empty
    return (window.ARISE_SYLLABUS?.getHscBn?.() || []).map(([name, chs], idx) => ({
      id: 'hsc-' + idx,
      name,
      chapters: chs.map((t, i) => ({ id: 'c-' + idx + '-' + i, title: t }))
    }));
  }

  function syncTsubValue() {
    const sVal = subjSel.value;
    if (sVal === '__custom__') {
      customTopicWrap.hidden = false;
      return;
    }
    customTopicWrap.hidden = true;
    const cVal = chSel.value;
    const full = cVal ? `${sVal} — ${cVal}` : sVal;
    tsub.value = full;
    tsub.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function populateChapters(subName, wantedCh = '') {
    const list = getSubjectsSource();
    const sub = list.find(s => s.name === subName);
    const chs = sub?.chapters || [];
    chSel.innerHTML = '<option value="">সম্পূর্ণ বিষয় (General)</option>' +
      chs.map(c => `<option value="${esc(c.title)}">${esc(c.title)}</option>`).join('');
    if (wantedCh && chs.some(c => c.title === wantedCh)) chSel.value = wantedCh;
    chSel.disabled = subjSel.value === '__custom__';
  }

  function refreshPicker(forceSub = '', forceCh = '') {
    const list = getSubjectsSource();
    const prevSub = forceSub || subjSel.value;
    const prevCh = forceCh || chSel.value;
    subjSel.innerHTML =
      list.map(s => `<option value="${esc(s.name)}">${esc(s.name)}</option>`).join('') +
      '<option value="__custom__">কাস্টম টপিক (Custom)</option>';
    if (prevSub === '__custom__') {
      subjSel.value = '__custom__';
      customTopicWrap.hidden = false;
    } else if (prevSub && list.some(s => s.name === prevSub)) {
      subjSel.value = prevSub;
    } else if (list.length) {
      subjSel.value = list[0].name;
    }
    populateChapters(subjSel.value, prevCh);
  }

  window.ARISE_REFRESH_TIMER_PICKER = () => {
    const cur = subjSel.value;
    const ch = chSel.value;
    refreshPicker(cur, ch);
  };

  window.ARISE_SYNC_TIMER_PICKER = (subName, chTitle = '') => {
    const list = getSubjectsSource();
    if (list.some(s => s.name === subName)) {
      refreshPicker(subName, chTitle);
      customTopicWrap.hidden = true;
      tsub.value = chTitle ? `${subName} — ${chTitle}` : subName;
      tsub.dispatchEvent(new Event('input', { bubbles: true }));
    } else {
      refreshPicker('__custom__', '');
      customTopicWrap.hidden = false;
      tsub.value = chTitle ? `${subName} — ${chTitle}` : subName;
      tsub.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  subjSel.addEventListener('change', () => {
    populateChapters(subjSel.value, '');
    syncTsubValue();
    if (subjSel.value === '__custom__') tsub.focus();
  });
  chSel.addEventListener('change', syncTsubValue);

  // Restore saved tsub selection cleanly on boot
  const savedTopic = tsub.value || '';
  if (savedTopic.includes(' — ')) {
    const [s, c] = savedTopic.split(' — ');
    window.ARISE_SYNC_TIMER_PICKER(s.trim(), c.trim());
  } else if (savedTopic) {
    window.ARISE_SYNC_TIMER_PICKER(savedTopic.trim(), '');
  } else {
    refreshPicker();
  }

  /* === Row 3: Hero Countdown inside Circular SVG Progress Ring === */
  const hero = document.createElement('div');
  hero.className = 'timer-hero';
  hero.innerHTML = `
    <svg class="timer-ring" viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <linearGradient id="tRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1D63ED"/>
          <stop offset="100%" stop-color="#22D3EE"/>
        </linearGradient>
      </defs>
      <circle class="tr-bg" cx="110" cy="110" r="98"/>
      <circle class="tr-arc" id="timer-arc" cx="110" cy="110" r="98" pathLength="100"/>
    </svg>
    <div class="timer-center"></div>
  `;
  clock.before(hero);
  hero.querySelector('.timer-center').appendChild(clock);

  if (tmsg) tmsg.textContent = 'Space to start / pause';

  const arcEl = document.getElementById('timer-arc');
  let maxSecs = 25 * 60;

  function updateRing() {
    if (!arcEl) return;
    const parts = (clock.textContent || '0:0').split(':').map(Number);
    const curSecs = parts.length === 2 ? parts[0] * 60 + parts[1] : 0;
    const activeBtn = modes.querySelector('button.go[data-len]');
    const modeLen = activeBtn ? Number(activeBtn.dataset.len) : (Number(custom?.value) || 0);
    if (modeLen > 0) {
      maxSecs = modeLen * 60;
      const pct = Math.max(0, Math.min(100, (curSecs / maxSecs) * 100));
      arcEl.style.strokeDasharray = `${pct} 100`;
    } else {
      // Stopwatch gentle loop arc
      const pct = Math.min(100, ((curSecs % 3600) / 3600) * 100);
      arcEl.style.strokeDasharray = `${Math.max(4, pct)} 100`;
    }
  }
  window.ARISE_UPDATE_TIMER_RING = updateRing;
  updateRing();
  new MutationObserver(updateRing).observe(clock, { childList: true, characterData: true, subtree: true });
  modes.addEventListener('click', () => requestAnimationFrame(updateRing));
  if (tgo) tgo.addEventListener('click', () => requestAnimationFrame(updateRing));
})();
