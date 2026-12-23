(() => {
  const STATUS_LIST = [
    ['not_started', 'Not Started'],
    ['in_progress', 'In Progress'],
    ['done', 'Done'],
    ['revision', 'Revision']
  ];
  const PRIO_LIST = [
    ['weak', 'Weak / High Priority'],
    ['normal', 'Normal'],
    ['confident', 'Confident']
  ];
  const PALETTE = ['#3B82F6', '#38BDF8', '#A78BFA', '#34D399', '#FBBF24', '#F472B6', '#FB923C', '#2DD4BF', '#818CF8', '#F87171'];

  // Starter templates tailored to Study Track + Group
  const STARTERS = {
    'HSC:Science': [
      ['Physics 1st Paper', ['Vector', 'Dynamics', 'Newtonian Mechanics', 'Work, Energy & Power', 'Gravitation & Gravity', 'Structural Properties of Matter', 'Periodic Motion', 'Waves']],
      ['Physics 2nd Paper', ['Thermodynamics', 'Static Electricity', 'Current Electricity', 'Magnetic Effect of Current', 'Physical Optics', 'Modern Physics', 'Semiconductor & Electronics']],
      ['Chemistry 1st Paper', ['Qualitative Chemistry', 'Periodic Properties', 'Chemical Changes', 'Vocational Chemistry']],
      ['Chemistry 2nd Paper', ['Environmental Chemistry', 'Organic Chemistry', 'Quantitative Chemistry', 'Electrochemistry']],
      ['Higher Math 1st Paper', ['Matrices & Determinants', 'Straight Lines', 'Circles', 'Trigonometry', 'Differentiation', 'Integration']],
      ['Higher Math 2nd Paper', ['Complex Numbers', 'Polynomials', 'Conics', 'Inverse Trig', 'Statics', 'Motion in a Plane']],
      ['Biology', ['Cell & Its Structure', 'Cell Division', 'Plant Physiology', 'Blood & Circulation', 'Respiration', 'Genetics & Evolution']],
      ['ICT', ['World & BD Perspective', 'Communication Systems', 'Number Systems & Digital Devices', 'Web Design & HTML', 'C Programming', 'Database Management']],
      ['English', ['Grammar & Modifiers', 'Passage & Comprehension', 'Paragraph & Essay', 'Formal Letters & Summary']],
      ['Bangla', ['Goddho (Prose)', 'Poddho (Poetry)', 'Sahopath', 'Bangla Grammar & Composition']]
    ],
    'HSC:Business Studies': [
      ['Accounting', ['Accounting Basics', 'Financial Statements', 'Bank Reconciliation', 'Worksheet', 'Cost Accounting']],
      ['Finance & Banking', ['Time Value of Money', 'Capital Budgeting', 'Risk & Return', 'Central & Commercial Banking']],
      ['Business Org & Mgmt', ['Forms of Business', 'Planning & Organizing', 'Leadership', 'Controlling']],
      ['Economics', ['Demand & Supply', 'Market Structure', 'National Income', 'Monetary Policy']],
      ['ICT', ['Communication Systems', 'Number Systems', 'HTML', 'C Programming', 'Database']],
      ['English', ['Grammar', 'Comprehension', 'Formal Writing']],
      ['Bangla', ['Prose', 'Poetry', 'Grammar & Composition']]
    ],
    'HSC:Humanities': [
      ['History', ['Ancient Bengal', 'Mughal Period', 'Language Movement', 'Liberation War 1971']],
      ['Civics & Good Governance', ['State & Citizenship', 'Constitution of BD', 'Public Opinion', 'International Orgs']],
      ['Economics', ['Microeconomics Basics', 'Demand & Supply', 'National Income', 'Trade']],
      ['Geography', ['Earth Structure', 'Atmosphere & Climate', 'Population & Settlement', 'Maps & GIS']],
      ['ICT', ['Communication Systems', 'Number Systems', 'HTML', 'C Programming', 'Database']],
      ['English', ['Grammar', 'Comprehension', 'Composition']],
      ['Bangla', ['Prose', 'Poetry', 'Grammar & Composition']]
    ],
    'SSC:Science': [
      ['Physics', ['Physical Quantities', 'Motion', 'Force', 'Work, Power & Energy', 'Pressure & States of Matter', 'Waves & Sound', 'Reflection & Refraction', 'Static & Current Electricity']],
      ['Chemistry', ['Concept of Chemistry', 'Structure of Matter', 'Periodic Table', 'Chemical Bond', 'Mole Concept', 'Chemical Reactions', 'Acid, Base & Salt', 'Mineral Resources']],
      ['Higher Math', ['Sets & Functions', 'Algebraic Expressions', 'Geometry', 'Trigonometry', 'Vector', 'Probability']],
      ['General Math', ['Real Numbers', 'Sets', 'Algebra', 'Indices & Log', 'Geometry', 'Trigonometry', 'Statistics']],
      ['Biology', ['Life Lessons', 'Cells & Tissues', 'Cell Division', 'Bioenergetics', 'Transport in Organisms', 'Reproduction', 'Heredity']],
      ['ICT', ['ICT & Our Bangladesh', 'Computer Maintenance', 'Internet & Web', 'Multimedia & Database']],
      ['English', ['Grammar', 'Reading Comprehension', 'Writing & Essays']],
      ['Bangla', ['Prose', 'Poetry', 'Grammar & Composition']]
    ],
    'SSC:Business Studies': [
      ['Accounting', ['Introduction', 'Transactions', 'Journal & Ledger', 'Trial Balance', 'Financial Statements']],
      ['Finance & Banking', ['Finance Basics', 'Time Value of Money', 'Risk & Uncertainty', 'Banking']],
      ['Business Entrepreneurship', ['Entrepreneurship Basics', 'Business Plan', 'Marketing', 'Ethics']],
      ['General Math', ['Real Numbers', 'Sets', 'Algebra', 'Trigonometry', 'Statistics']],
      ['ICT', ['ICT Basics', 'Security', 'Internet', 'Spreadsheet & Database']],
      ['English', ['Grammar', 'Comprehension', 'Writing']],
      ['Bangla', ['Prose', 'Poetry', 'Grammar & Composition']]
    ],
    'SSC:Humanities': [
      ['History', ['History & Civilization', 'Ancient Bengal', 'British Rule', '1971 Liberation War']],
      ['Civics', ['State & Citizen', 'Law & Liberty', 'Constitution', 'Local Government']],
      ['Geography', ['Solar System', 'Rocks & Landforms', 'Atmosphere', 'Bangladesh Geography']],
      ['General Math', ['Sets', 'Algebra', 'Geometry', 'Statistics']],
      ['General Science', ['Nutrition', 'Blood & Heart', 'Light', 'Electricity']],
      ['ICT', ['ICT Basics', 'Security', 'Internet', 'Spreadsheet']],
      ['English', ['Grammar', 'Comprehension', 'Writing']],
      ['Bangla', ['Prose', 'Poetry', 'Grammar & Composition']]
    ],
    'Admission': [
      ['Physics', ['Mechanics', 'Electrostatics & Current', 'Optics', 'Modern Physics']],
      ['Chemistry', ['Organic Reactions', 'Quantitative Chemistry', 'Thermochemistry', 'Periodic Trends']],
      ['Math', ['Calculus', 'Conics', 'Matrices', 'Trigonometry', 'Probability']],
      ['Biology', ['Botany Core', 'Zoology Core', 'Genetics']],
      ['English', ['Vocabulary & Analogy', 'Grammar Traps', 'Comprehension']],
      ['GK', ['Bangladesh Affairs', 'International Affairs', 'Current Events']]
    ],
    'University': [
      ['Core Course 1', ['Module 1: Foundations', 'Module 2: Core Theory', 'Module 3: Applications', 'Final Review']],
      ['Core Course 2', ['Lecture Set 1', 'Lecture Set 2', 'Problem Set Practice', 'Past Papers']],
      ['Lab & Projects', ['Setup & Proposal', 'Core Implementation', 'Testing & Report']]
    ],
    'Job Prep': [
      ['Quantitative Aptitude', ['Number System', 'Percentage & Profit', 'Algebra & Ratios', 'Data Interpretation']],
      ['English', ['Vocabulary', 'Reading Comprehension', 'Grammar & Corrections']],
      ['General Knowledge', ['National Affairs', 'International Affairs', 'Science & Tech']],
      ['Analytical & IT', ['Logical Reasoning', 'Computer Basics', 'Networking & SQL']]
    ],
    'Self-Study': [
      ['Core Concepts', ['Fundamentals', 'Intermediate Patterns', 'Advanced Topics']],
      ['Practice Projects', ['Mini Project 1', 'Mini Project 2', 'Capstone Build']]
    ]
  };

  const todayStr = () => (typeof localToday === 'function' ? localToday() : iso(new Date()));
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 86400000);
  const addDays = (s, n) => shift(s, n);
  const fmtShort = s => new Date(s + 'T12:00').toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' });
  const toast = (m, err) => window.ARISE_TOAST ? window.ARISE_TOAST(m, err) : console.log(m);

  // State helpers stored directly inside store.setup (auto-synced to Supabase + localStorage)
  const getSyl = () => {
    const s = store.setup?.syllabus || {};
    return {
      subjects: Array.isArray(s.subjects) ? s.subjects : [],
      awardedCh: (s.awardedCh && typeof s.awardedCh === 'object') ? s.awardedCh : {}
    };
  };
  const getExams = () => Array.isArray(store.setup?.exams) ? store.setup.exams : [];
  const getPlan = () => store.setup?.plan || null;

  const updateSetup = fn => {
    if (typeof editSetup === 'function') editSetup(fn);
  };

  const openSubjects = new Set();
  const bulkOpen = new Set();

  // Compute syllabus stats
  function calcStats() {
    const syl = getSyl();
    let total = 0, done = 0;
    const perSubj = new Map();
    syl.subjects.forEach(sub => {
      const chs = Array.isArray(sub.chapters) ? sub.chapters : [];
      const d = chs.filter(c => c.status === 'done').length;
      total += chs.length; done += d;
      perSubj.set(sub.id, { total: chs.length, done: d, pct: chs.length ? Math.round((d / chs.length) * 100) : 0 });
    });
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { total, done, remaining: total - done, pct, perSubj };
  }

  function nextUpcomingExam() {
    const t = todayStr();
    const exams = getExams().filter(e => e.date >= t).sort((a, b) => a.date.localeCompare(b.date));
    return exams[0] || getExams().sort((a, b) => b.date.localeCompare(a.date))[0] || null;
  }

  function examMetrics(exam) {
    if (!exam) return null;
    const t = todayStr();
    const dLeft = daysBetween(t, exam.date);
    const syl = getSyl();
    const inc = Array.isArray(exam.subjectIds) && exam.subjectIds.length
      ? syl.subjects.filter(s => exam.subjectIds.includes(s.id))
      : syl.subjects;
    let total = 0, done = 0;
    inc.forEach(s => {
      const chs = s.chapters || [];
      total += chs.length;
      done += chs.filter(c => c.status === 'done').length;
    });
    const rem = total - done;
    const bufferDays = dLeft >= 5 ? Math.max(1, Math.round(dLeft * 0.18)) : 0;
    const studyDays = Math.max(1, dLeft - bufferDays);
    const needed = rem > 0 ? +(rem / studyDays).toFixed(1) : 0;
    const cap = Number(exam.capPerDay) || 2;
    let health = 'On Track', cls = 'pace-ok';
    if (rem === 0 && total > 0) { health = 'Ready'; cls = 'pace-ok'; }
    else if (dLeft < 0 || needed > cap * 1.35 || (dLeft === 0 && rem > 0)) { health = 'Urgent'; cls = 'pace-bad'; }
    else if (needed > cap) { health = 'Pick Up Pace'; cls = 'pace-warn'; }
    return { dLeft, total, done, rem, bufferDays, studyDays, needed, cap, health, cls, subjects: inc };
  }

  // Smart "What to Study Next" engine (top 3 recommended chapters)
  function getRecommendations(limit = 3) {
    const syl = getSyl();
    const stats = calcStats();
    const upcoming = getExams().filter(e => e.date >= todayStr()).sort((a, b) => a.date.localeCompare(b.date));
    const list = [];

    syl.subjects.forEach(sub => {
      const sp = stats.perSubj.get(sub.id) || { pct: 0 };
      let nearestDays = 9999, examTitle = '';
      for (const ex of upcoming) {
        if (!ex.subjectIds?.length || ex.subjectIds.includes(sub.id)) {
          nearestDays = daysBetween(todayStr(), ex.date);
          examTitle = ex.title;
          break;
        }
      }
      (sub.chapters || []).forEach(ch => {
        if (ch.status === 'done') return;
        let score = 0;
        // 1. Exam proximity
        if (nearestDays < 9999) score += Math.max(0, 120 - Math.min(nearestDays, 120));
        // 2. Lowest completion % subject
        score += (100 - sp.pct) * 0.6;
        // 3. Status & priority
        if (ch.status === 'in_progress') score += 45;
        else if (ch.status === 'revision') score += 25;
        if (ch.prio === 'weak') score += 35;
        else if (ch.prio === 'normal') score += 10;

        list.push({
          subId: sub.id,
          subName: sub.name,
          color: sub.color || '#3B82F6',
          chId: ch.id,
          title: ch.title,
          status: ch.status,
          prio: ch.prio,
          subjPct: sp.pct,
          examTitle,
          dLeft: nearestDays < 9999 ? nearestDays : null,
          score
        });
      });
    });

    return list.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  // Set chapter status + award +25 XP ONCE (prevents duplicate farming!)
  function setChapterStatus(subId, chId, newStatus, anchorEl) {
    let earned = false;
    updateSetup(c => {
      if (!c.syllabus) c.syllabus = { subjects: [], awardedCh: {} };
      if (!c.syllabus.awardedCh) c.syllabus.awardedCh = {};
      const sub = (c.syllabus.subjects || []).find(s => s.id === subId);
      const ch = sub?.chapters?.find(x => x.id === chId);
      if (!ch) return;
      ch.status = newStatus;
      if (newStatus === 'done' && !c.syllabus.awardedCh[chId]) {
        c.syllabus.awardedCh[chId] = todayStr();
        earned = true;
      }
    });
    if (earned) {
      toast('Chapter done! +25 XP earned.');
      if (anchorEl) {
        const r = anchorEl.getBoundingClientRect();
        const chip = document.createElement('span');
        chip.className = 'xp-float';
        chip.textContent = '+25 XP';
        chip.style.left = (r.left + r.width / 2) + 'px';
        chip.style.top = (r.top - 4) + 'px';
        document.body.appendChild(chip);
        chip.addEventListener('animationend', () => chip.remove(), { once: true });
        setTimeout(() => chip.remove(), 1100);
      }
    }
  }

  // Jump straight to Focus Timer with subject & chapter pre-selected
  function studyNow(subName, chTitle) {
    const label = `${subName} — ${chTitle}`;
    const tabs = document.getElementById('tabs');
    const timerBtn = tabs ? [...tabs.querySelectorAll('button')].find(b => b.textContent.trim() === 'Focus Timer') : null;
    if (timerBtn) timerBtn.click();
    const tsub = document.getElementById('tsub');
    if (tsub) {
      tsub.value = label;
      tsub.dispatchEvent(new Event('input', { bubbles: true }));
    }
    toast(`Timer ready: ${subName}`);
    setTimeout(() => document.getElementById('tgo')?.focus(), 80);
  }

  // Auto Study Plan Generator (15–20% revision buffer + balanced round-robin subjects)
  function generatePlan(examId) {
    const exams = getExams();
    const exam = exams.find(e => e.id === examId) || nextUpcomingExam();
    if (!exam) return toast('Add an upcoming exam first.', true);
    const t = todayStr();
    const dLeft = daysBetween(t, exam.date);
    if (dLeft <= 0) return toast('Pick a future exam date to generate a plan.', true);

    const syl = getSyl();
    const stats = calcStats();
    const inc = (exam.subjectIds?.length)
      ? syl.subjects.filter(s => exam.subjectIds.includes(s.id))
      : syl.subjects;

    // Group unfinished chapters by subject, sorted by lowest completion % first
    const queues = inc.map(sub => {
      const sp = stats.perSubj.get(sub.id) || { pct: 0 };
      const chs = (sub.chapters || [])
        .filter(ch => ch.status !== 'done')
        .sort((a, b) => {
          const w = c => (c.status === 'in_progress' ? 0 : c.status === 'revision' ? 1 : 2) * 10 + (c.prio === 'weak' ? 0 : c.prio === 'normal' ? 1 : 2);
          return w(a) - w(b);
        })
        .map(ch => ({ subjId: sub.id, subjName: sub.name, color: sub.color || '#3B82F6', chId: ch.id, title: ch.title }));
      return { pct: sp.pct, chs };
    }).filter(q => q.chs.length > 0).sort((a, b) => a.pct - b.pct);

    const flat = [];
    let added = true;
    while (added) {
      added = false;
      for (const q of queues) {
        if (q.chs.length) { flat.push(q.chs.shift()); added = true; }
      }
    }
    if (!flat.length) return toast('All chapters for this exam are already Done!');

    // Reserve final ~18% of remaining days as Revision & Mock Test Buffer
    const bufferDays = dLeft >= 5 ? Math.max(1, Math.round(dLeft * 0.18)) : 0;
    const studyDays = Math.max(1, dLeft - bufferDays);
    const days = [];
    for (let i = 0; i < dLeft; i++) {
      days.push({ date: addDays(t, i), items: [], isBuffer: i >= studyDays });
    }
    // Distribute evenly across studyDays while keeping round-robin subject balance
    flat.forEach((item, idx) => {
      const dayIdx = Math.min(studyDays - 1, Math.floor((idx * studyDays) / flat.length));
      days[dayIdx].items.push(item);
    });

    updateSetup(c => {
      c.plan = {
        examId: exam.id,
        examTitle: exam.title,
        generatedOn: t,
        bufferDays,
        days
      };
    });
    toast(`Plan generated: ${flat.length} chapters across ${studyDays} days (+${bufferDays}d revision buffer).`);
  }

  function rescheduleMissed() {
    const plan = getPlan();
    if (!plan?.days?.length) return;
    const t = todayStr();
    const syl = getSyl();
    const doneSet = new Set();
    syl.subjects.forEach(s => (s.chapters || []).forEach(ch => { if (ch.status === 'done') doneSet.add(ch.id); }));

    const missed = [];
    plan.days.forEach(d => {
      if (d.date < t && !d.isBuffer) {
        const keep = [];
        d.items.forEach(it => {
          if (doneSet.has(it.chId)) keep.push(it);
          else missed.push(it);
        });
        d.items = keep;
      }
    });
    if (!missed.length) return toast('No missed chapters to reschedule!');
    const targets = plan.days.filter(d => d.date >= t && !d.isBuffer);
    if (!targets.length) return toast('No active days left before exam — refresh the plan.', true);
    missed.forEach((it, idx) => { targets[idx % targets.length].items.push(it); });
    updateSetup(c => { c.plan = plan; });
    toast(`Rescheduled ${missed.length} missed chapter${missed.length === 1 ? '' : 's'} forward.`);
  }

  // === Mount Syllabus Tab & Dashboard Widgets ===
  const app = document.getElementById('app');
  const tabs = document.getElementById('tabs');
  if (!app || !tabs) return;

  const dashWidget = document.createElement('div');
  dashWidget.className = 'dash-syl-grid';
  dashWidget.dataset.page = 'Dashboard';
  dashWidget.id = 'dash-syl-widget';
  const liveCard = document.getElementById('live')?.closest('section');
  if (liveCard) liveCard.after(dashWidget);
  else app.prepend(dashWidget);

  const page = document.createElement('div');
  page.dataset.page = 'Syllabus';
  page.id = 'syl-page';
  page.style.display = 'none';
  page.innerHTML = `
    <section>
      <div class="syl-subbar" style="justify-content:space-between">
        <h2>Syllabus &amp; Progress</h2>
        <div class="row" style="margin:0">
          <button type="button" id="syl-starter">Load Starter Subjects</button>
        </div>
      </div>
      <div class="syl-kpis" id="syl-kpis"></div>
      <form id="syl-add-subj" class="row" style="margin-top:8px">
        <input id="syl-subj-name" placeholder="Add subject (e.g., Physics 1st Paper)" required>
        <button class="go" type="submit">Add Subject</button>
      </form>
      <div id="syl-subjects" class="subj-list"></div>
    </section>

    <section>
      <h2>What to Study Next</h2>
      <div id="syl-next" class="dash-next-list"></div>
    </section>

    <section>
      <h2>Upcoming Exams &amp; Countdown</h2>
      <form id="exam-form" class="prof-designer" style="gap:10px">
        <div class="prof-grid">
          <div class="prof-field"><label for="ex-title">Exam Title</label><input id="ex-title" placeholder="e.g., HSC Board Exam" required></div>
          <div class="prof-field"><label for="ex-date">Exam Date</label><input id="ex-date" type="date" required></div>
          <div class="prof-field"><label for="ex-cap">Daily Capacity (ch/day)</label><input id="ex-cap" type="number" min="0.5" max="20" step="0.5" value="2" required></div>
        </div>
        <div class="prof-field"><span>Included Subjects (leave unchecked for all)</span><div id="ex-subjs" class="exam-subj-checks"></div></div>
        <div class="row" style="margin:0"><button class="go" type="submit">Add Exam</button></div>
      </form>
      <div id="exam-list" class="exam-grid"></div>
    </section>

    <section>
      <div class="syl-subbar" style="justify-content:space-between">
        <h2>Auto Study Plan</h2>
        <div class="row" style="margin:0">
          <select id="plan-exam-sel" aria-label="Select exam for study plan"></select>
          <button type="button" class="go" id="plan-gen">Generate / Refresh Plan</button>
          <button type="button" id="plan-resched">Reschedule Missed</button>
        </div>
      </div>
      <small id="plan-meta"></small>
      <div id="plan-roadmap" class="plan-roadmap"></div>
    </section>
  `;
  app.appendChild(page);

  // Add Syllabus button to sidebar nav right after Leaderboard (or 2nd button)
  const sylTab = document.createElement('button');
  sylTab.type = 'button';
  sylTab.textContent = 'Syllabus';
  const lbTabBtn = [...tabs.querySelectorAll('button')].find(b => b.textContent.trim() === 'Leaderboard');
  if (lbTabBtn) lbTabBtn.after(sylTab);
  else tabs.appendChild(sylTab);

  sylTab.onclick = () => {
    app.querySelectorAll('[data-page]').forEach(el => el.style.display = el.dataset.page === 'Syllabus' ? '' : 'none');
    tabs.querySelectorAll('button').forEach(b => b.classList.toggle('go', b === sylTab));
    renderSyllabus();
  };
  tabs.addEventListener('click', e => {
    if (e.target !== sylTab && e.target.closest('button')) sylTab.classList.remove('go');
  });

  // === Event Wiring ===
  document.getElementById('syl-starter').onclick = () => {
    const p = window.ARISE_PROFILE?.get() || { track: 'HSC', study_group: 'Science' };
    const key1 = `${p.track}:${p.study_group || 'Science'}`;
    const template = STARTERS[key1] || STARTERS[p.track] || STARTERS['HSC:Science'];
    let added = 0;
    updateSetup(c => {
      if (!c.syllabus) c.syllabus = { subjects: [], awardedCh: {} };
      const existing = new Set((c.syllabus.subjects || []).map(s => s.name.toLowerCase()));
      template.forEach(([name, chs], idx) => {
        if (existing.has(name.toLowerCase())) return;
        const sid = uid();
        c.syllabus.subjects.push({
          id: sid,
          name,
          color: PALETTE[(c.syllabus.subjects.length + idx) % PALETTE.length],
          chapters: chs.map(t => ({ id: uid(), title: t, status: 'not_started', prio: 'normal' }))
        });
        added++;
      });
    });
    toast(added ? `Loaded ${added} starter subjects for ${p.track}${p.study_group ? ' ' + p.study_group : ''}.` : 'Starter subjects are already loaded.');
  };

  document.getElementById('syl-add-subj').onsubmit = e => {
    e.preventDefault();
    const name = document.getElementById('syl-subj-name').value.trim();
    if (!name) return;
    const id = uid();
    updateSetup(c => {
      if (!c.syllabus) c.syllabus = { subjects: [], awardedCh: {} };
      c.syllabus.subjects.push({
        id,
        name,
        color: PALETTE[c.syllabus.subjects.length % PALETTE.length],
        chapters: []
      });
    });
    openSubjects.add(id);
    e.target.reset();
    toast(`Added ${name}.`);
  };

  page.addEventListener('click', e => {
    const head = e.target.closest('[data-toggle-sub]');
    if (head) {
      const id = head.dataset.toggleSub;
      if (openSubjects.has(id)) openSubjects.delete(id); else openSubjects.add(id);
      renderSyllabus();
      return;
    }
    const ren = e.target.closest('[data-ren-sub]');
    if (ren) {
      const id = ren.dataset.renSub;
      const cur = getSyl().subjects.find(s => s.id === id);
      if (!cur) return;
      const nv = prompt('Rename subject:', cur.name)?.trim();
      if (nv) updateSetup(c => { const s = c.syllabus.subjects.find(x => x.id === id); if (s) s.name = nv; });
      return;
    }
    const delS = e.target.closest('[data-del-sub]');
    if (delS) {
      const id = delS.dataset.delSub;
      const cur = getSyl().subjects.find(s => s.id === id);
      if (!cur || !confirm(`Delete "${cur.name}" and its chapters?`)) return;
      updateSetup(c => { c.syllabus.subjects = c.syllabus.subjects.filter(x => x.id !== id); });
      return;
    }
    const bToggle = e.target.closest('[data-bulk-toggle]');
    if (bToggle) {
      const id = bToggle.dataset.bulkToggle;
      if (bulkOpen.has(id)) bulkOpen.delete(id); else bulkOpen.add(id);
      renderSyllabus();
      return;
    }
    const bAdd = e.target.closest('[data-bulk-add]');
    if (bAdd) {
      const id = bAdd.dataset.bulkAdd;
      const ta = page.querySelector(`[data-bulk-ta="${id}"]`);
      const lines = (ta?.value || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      if (!lines.length) return;
      updateSetup(c => {
        const sub = c.syllabus.subjects.find(x => x.id === id);
        if (!sub) return;
        lines.forEach(t => sub.chapters.push({ id: uid(), title: t, status: 'not_started', prio: 'normal' }));
      });
      bulkOpen.delete(id);
      toast(`Added ${lines.length} chapters.`);
      return;
    }
    const edCh = e.target.closest('[data-edit-ch]');
    if (edCh) {
      const [sid, cid] = edCh.dataset.editCh.split(':');
      const ch = getSyl().subjects.find(s => s.id === sid)?.chapters?.find(x => x.id === cid);
      if (!ch) return;
      const nv = prompt('Edit chapter name:', ch.title)?.trim();
      if (nv) updateSetup(c => { const x = c.syllabus.subjects.find(s => s.id === sid)?.chapters?.find(k => k.id === cid); if (x) x.title = nv; });
      return;
    }
    const delCh = e.target.closest('[data-del-ch]');
    if (delCh) {
      const [sid, cid] = delCh.dataset.delCh.split(':');
      updateSetup(c => {
        const s = c.syllabus.subjects.find(x => x.id === sid);
        if (s) s.chapters = s.chapters.filter(k => k.id !== cid);
      });
      return;
    }
    const sn = e.target.closest('[data-study-now]');
    if (sn) {
      studyNow(sn.dataset.snSub, sn.dataset.snCh);
      return;
    }
    const delEx = e.target.closest('[data-del-exam]');
    if (delEx) {
      const id = delEx.dataset.delExam;
      updateSetup(c => { c.exams = (c.exams || []).filter(x => x.id !== id); });
      return;
    }
    const openSylBtn = e.target.closest('[data-go-syl]');
    if (openSylBtn) sylTab.click();
  });

  dashWidget.addEventListener('click', e => {
    const sn = e.target.closest('[data-study-now]');
    if (sn) studyNow(sn.dataset.snSub, sn.dataset.snCh);
    if (e.target.closest('[data-go-syl]')) sylTab.click();
  });

  page.addEventListener('submit', e => {
    const f = e.target.closest('[data-add-ch]');
    if (f) {
      e.preventDefault();
      const sid = f.dataset.addCh;
      const inp = f.querySelector('input');
      const title = inp?.value.trim();
      if (!title) return;
      updateSetup(c => {
        const sub = c.syllabus.subjects.find(x => x.id === sid);
        if (sub) sub.chapters.push({ id: uid(), title, status: 'not_started', prio: 'normal' });
      });
      inp.value = '';
    }
  });

  page.addEventListener('change', e => {
    const st = e.target.dataset.chStatus;
    if (st) {
      const [sid, cid] = st.split(':');
      setChapterStatus(sid, cid, e.target.value, e.target);
      return;
    }
    const pr = e.target.dataset.chPrio;
    if (pr) {
      const [sid, cid] = pr.split(':');
      updateSetup(c => {
        const ch = c.syllabus.subjects.find(s => s.id === sid)?.chapters?.find(k => k.id === cid);
        if (ch) ch.prio = e.target.value;
      });
      return;
    }
    const pc = e.target.dataset.planDone;
    if (pc) {
      const [sid, cid] = pc.split(':');
      setChapterStatus(sid, cid, e.target.checked ? 'done' : 'in_progress', e.target);
    }
  });

  document.getElementById('exam-form').onsubmit = e => {
    e.preventDefault();
    const title = document.getElementById('ex-title').value.trim();
    const dt = document.getElementById('ex-date').value;
    const capPerDay = Math.max(0.5, Number(document.getElementById('ex-cap').value) || 2);
    if (!title || !dt) return;
    const subjectIds = [...document.querySelectorAll('#ex-subjs input:checked')].map(i => i.value);
    const id = uid();
    updateSetup(c => {
      if (!Array.isArray(c.exams)) c.exams = [];
      c.exams.push({ id, title, date: dt, subjectIds, capPerDay });
    });
    e.target.reset();
    document.getElementById('ex-cap').value = '2';
    toast(`Exam "${title}" added.`);
  };

  document.getElementById('plan-gen').onclick = () => {
    const sel = document.getElementById('plan-exam-sel').value;
    generatePlan(sel);
  };
  document.getElementById('plan-resched').onclick = rescheduleMissed;

  // === Rendering ===
  function renderDashWidget() {
    const stats = calcStats();
    const nx = nextUpcomingExam();
    const em = examMetrics(nx);
    const recs = getRecommendations(3);

    const examBlock = em
      ? `<div class="dday-num">${em.dLeft >= 0 ? 'D-' + em.dLeft : 'Passed'}</div>
         <div class="row" style="margin:4px 0;align-items:center"><b>${esc(nx.title)}</b><span class="pace-pill ${em.cls}">${em.health}</span></div>
         <small>${esc(fmtShort(nx.date))} · ${em.needed} ch/day needed (cap ${em.cap})</small>`
      : `<small>No upcoming exam set yet.</small>`;

    const nextHtml = recs.length
      ? recs.map(r => `
        <div class="next-item">
          <span class="subj-dot" style="background:${r.color}"></span>
          <div class="next-item-info">
            <b>${esc(r.title)}</b>
            <small>${esc(r.subName)} · ${r.prio === 'weak' ? 'High priority' : r.status === 'in_progress' ? 'In progress' : r.subjPct + '% done'}</small>
          </div>
          <button type="button" class="study-now-btn" data-study-now="1" data-sn-sub="${esc(r.subName)}" data-sn-ch="${esc(r.title)}">Study Now</button>
        </div>
      `).join('')
      : `<small>${stats.total ? 'All syllabus chapters completed!' : 'Add subjects in Syllabus to unlock smart study recommendations.'}</small>`;

    dashWidget.innerHTML = `
      <section class="dash-syl-card">
        <div class="syl-subbar" style="justify-content:space-between;margin-bottom:4px">
          <h2 style="margin:0">Syllabus &amp; Next Exam</h2>
          <button type="button" class="study-now-btn" data-go-syl="1">Open</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px">
          <b class="num" style="font-size:1.35rem">${stats.pct}%</b>
          <small class="num">${stats.done}/${stats.total} chapters</small>
        </div>
        <div class="syl-bar"><i style="width:${stats.pct}%"></i></div>
        <div style="margin-top:12px">${examBlock}</div>
      </section>
      <section class="dash-syl-card">
        <h2 style="margin:0">Next Up to Study</h2>
        <div class="dash-next-list">${nextHtml}</div>
      </section>
    `;
  }

  function renderSyllabus() {
    const syl = getSyl();
    const stats = calcStats();
    const nx = nextUpcomingExam();
    const em = examMetrics(nx);

    // KPI Bar
    document.getElementById('syl-kpis').innerHTML = `
      <div class="syl-kpi"><small>Overall Completed</small><strong>${stats.pct}%</strong><div class="syl-bar"><i style="width:${stats.pct}%"></i></div></div>
      <div class="syl-kpi"><small>Chapters Done</small><strong>${stats.done} / ${stats.total}</strong></div>
      <div class="syl-kpi"><small>Estimated Pace</small><strong>${em ? em.needed + ' ch/day' : '—'}</strong></div>
      <div class="syl-kpi"><small>Next Exam</small><strong>${em ? (em.dLeft >= 0 ? 'D-' + em.dLeft : 'Passed') : 'None'}</strong></div>
    `;

    // Subject Accordion Cards
    const subEl = document.getElementById('syl-subjects');
    subEl.innerHTML = syl.subjects.length ? syl.subjects.map(sub => {
      const sp = stats.perSubj.get(sub.id) || { total: 0, done: 0, pct: 0 };
      const isOpen = openSubjects.has(sub.id);
      const isBulk = bulkOpen.has(sub.id);
      const chRows = (sub.chapters || []).map(ch => `
        <div class="ch-row ${ch.status === 'done' ? 'is-done' : ''}">
          <span class="prio-dot prio-${ch.prio || 'normal'}" title="${ch.prio || 'normal'}"></span>
          <span class="ch-title">${esc(ch.title)}</span>
          <select data-ch-status="${sub.id}:${ch.id}" aria-label="Status">
            ${STATUS_LIST.map(([k, lb]) => `<option value="${k}" ${ch.status === k ? 'selected' : ''}>${lb}</option>`).join('')}
          </select>
          <select data-ch-prio="${sub.id}:${ch.id}" aria-label="Priority">
            ${PRIO_LIST.map(([k, lb]) => `<option value="${k}" ${(ch.prio || 'normal') === k ? 'selected' : ''}>${lb}</option>`).join('')}
          </select>
          <div class="ch-actions">
            <button type="button" data-study-now="1" data-sn-sub="${esc(sub.name)}" data-sn-ch="${esc(ch.title)}" title="Study in timer">Timer</button>
            <button type="button" class="x" data-edit-ch="${sub.id}:${ch.id}" title="Edit">✎</button>
            <button type="button" class="x" data-del-ch="${sub.id}:${ch.id}" title="Delete">✕</button>
          </div>
        </div>
      `).join('');

      return `
        <div class="subj-card ${isOpen ? 'open' : ''}">
          <button type="button" class="subj-head" data-toggle-sub="${sub.id}">
            <span class="subj-dot" style="background:${sub.color || '#3B82F6'}"></span>
            <div class="subj-meta">
              <div class="subj-meta-top">
                <b>${esc(sub.name)}</b>
                <span class="subj-pct">${sp.pct}% · ${sp.done}/${sp.total} chapters</span>
              </div>
              <div class="syl-bar"><i style="width:${sp.pct}%;background:${sub.color || '#3B82F6'}"></i></div>
            </div>
            <span class="subj-chev">›</span>
          </button>
          <div class="subj-body">
            <div class="subj-tools">
              <form data-add-ch="${sub.id}" class="row" style="margin:0;flex:1;min-width:200px">
                <input placeholder="Add chapter..." required>
                <button class="go" type="submit">Add</button>
              </form>
              <div class="row" style="margin:0">
                <button type="button" data-bulk-toggle="${sub.id}">Bulk Add</button>
                <button type="button" data-ren-sub="${sub.id}">Rename</button>
                <button type="button" class="x" data-del-sub="${sub.id}">Delete</button>
              </div>
            </div>
            ${isBulk ? `
              <div class="bulk-box">
                <small>Paste one chapter per line:</small>
                <textarea data-bulk-ta="${sub.id}" placeholder="Chapter 1: Vector&#10;Chapter 2: Dynamics&#10;Chapter 3: Optics"></textarea>
                <div><button type="button" class="go" data-bulk-add="${sub.id}">Add All</button></div>
              </div>` : ''}
            <div class="ch-list">${chRows || '<small>No chapters yet. Add one above or use Bulk Add.</small>'}</div>
          </div>
        </div>
      `;
    }).join('') : '<small>No subjects yet. Click <b>Load Starter Subjects</b> above or add a custom subject.</small>';

    // What to Study Next
    const recs = getRecommendations(3);
    document.getElementById('syl-next').innerHTML = recs.length ? recs.map(r => `
      <div class="next-item">
        <span class="subj-dot" style="background:${r.color}"></span>
        <div class="next-item-info">
          <b>${esc(r.title)}</b>
          <small>${esc(r.subName)}${r.dLeft != null ? ` · D-${r.dLeft} (${esc(r.examTitle)})` : ''} · ${r.prio === 'weak' ? 'Weak / High Priority' : r.status === 'in_progress' ? 'In Progress' : r.subjPct + '% subject done'}</small>
        </div>
        <button type="button" class="go study-now-btn" data-study-now="1" data-sn-sub="${esc(r.subName)}" data-sn-ch="${esc(r.title)}">Study Now</button>
      </div>
    `).join('') : '<small>Nothing pending — you are all caught up!</small>';

    // Exam subject checkboxes
    const exSubjs = document.getElementById('ex-subjs');
    exSubjs.innerHTML = syl.subjects.length
      ? syl.subjects.map(s => `<label><input type="checkbox" value="${s.id}"> ${esc(s.name)}</label>`).join('')
      : '<small>Add subjects above first (or leave blank for all).</small>';

    // Exams list
    const exams = getExams().sort((a, b) => a.date.localeCompare(b.date));
    document.getElementById('exam-list').innerHTML = exams.length ? exams.map(ex => {
      const m = examMetrics(ex);
      return `
        <div class="exam-card">
          <div class="exam-card-top">
            <b>${esc(ex.title)}</b>
            <button type="button" class="x" data-del-exam="${ex.id}" title="Delete exam">✕</button>
          </div>
          <div class="row" style="margin:0;align-items:center;justify-content:space-between">
            <span class="dday-num" style="font-size:1.35rem">${m.dLeft >= 0 ? 'D-' + m.dLeft : 'Passed'}</span>
            <span class="pace-pill ${m.cls}">${m.health}</span>
          </div>
          <small>${esc(fmtShort(ex.date))} · ${m.done}/${m.total} ch done · Need ${m.needed}/day (cap ${m.cap}) · ${m.bufferDays}d revision buffer</small>
        </div>
      `;
    }).join('') : '<small>No upcoming exams added yet.</small>';

    // Plan exam dropdown
    const sel = document.getElementById('plan-exam-sel');
    const prevSel = sel.value;
    sel.innerHTML = exams.map(ex => `<option value="${ex.id}">${esc(ex.title)} (${esc(ex.date)})</option>`).join('') || '<option value="">No exams</option>';
    if (prevSel && exams.some(ex => ex.id === prevSel)) sel.value = prevSel;

    // Study Plan Roadmap
    const plan = getPlan();
    const metaEl = document.getElementById('plan-meta');
    const mapEl = document.getElementById('plan-roadmap');
    if (!plan?.days?.length) {
      metaEl.textContent = 'Add an exam and click Generate / Refresh Plan to create a balanced Day-by-Day & Weekly Roadmap with an automatic 15–20% revision buffer.';
      mapEl.innerHTML = '';
      return;
    }

    const chStatusMap = new Map();
    syl.subjects.forEach(s => (s.chapters || []).forEach(ch => chStatusMap.set(ch.id, ch.status)));
    const t = todayStr();
    metaEl.textContent = `Plan for ${plan.examTitle || 'Exam'} · Generated ${plan.generatedOn} · Final ${plan.bufferDays} day${plan.bufferDays === 1 ? '' : 's'} reserved for Revision & Mock Tests.`;

    let html = '', curWeek = -1;
    plan.days.forEach((d, idx) => {
      const wk = Math.floor(idx / 7) + 1;
      if (wk !== curWeek) {
        curWeek = wk;
        html += `<div class="plan-week-head">Week ${wk}</div>`;
      }
      const isT = d.date === t;
      const uncheckedPast = d.date < t && !d.isBuffer && d.items.some(it => chStatusMap.get(it.chId) !== 'done');
      const cls = ['plan-day', isT ? 'is-today' : '', d.isBuffer ? 'is-buffer' : '', uncheckedPast ? 'is-missed' : ''].filter(Boolean).join(' ');
      const body = d.isBuffer
        ? '<small>Revision &amp; Mock Test Buffer — review weak chapters and solve past papers.</small>'
        : (d.items.length
          ? d.items.map(it => {
              const done = chStatusMap.get(it.chId) === 'done';
              return `<div class="plan-item ${done ? 'done' : ''}"><label><input type="checkbox" data-plan-done="${it.subjId}:${it.chId}" ${done ? 'checked' : ''}><span class="subj-dot" style="background:${it.color}"></span><span>${esc(it.title)} <small>(${esc(it.subjName)})</small></span></label><button type="button" class="study-now-btn" data-study-now="1" data-sn-sub="${esc(it.subjName)}" data-sn-ch="${esc(it.title)}">Timer</button></div>`;
            }).join('')
          : '<small>Light review / catch-up day.</small>');
      html += `<div class="${cls}"><div class="plan-day-head"><strong>${esc(fmtShort(d.date))}${isT ? ' · Today' : ''}</strong>${d.isBuffer ? '<span class="pace-pill pace-warn">Revision</span>' : uncheckedPast ? '<span class="pace-pill pace-bad">Missed</span>' : ''}</div>${body}</div>`;
    });
    mapEl.innerHTML = html;
  }

  // Hook global render() so Dashboard widget & Syllabus stay live-synced
  if (typeof window.render === 'function') {
    const baseR = window.render;
    window.render = function () {
      baseR();
      renderDashWidget();
      if (page.style.display !== 'none') renderSyllabus();
    };
  }

  renderDashWidget();
})();
