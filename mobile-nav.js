(() => {
  const tabs = document.getElementById('tabs');
  if (!tabs) return;

  // Classify secondary tabs into the mobile "More" bottom sheet (< 1024px)
  const SECONDARY = new Set(['Analytics', 'Journal', 'Settings']);
  const SHORT = {
    'Dashboard': 'Home',
    'Focus Timer': 'Focus',
    'Leaderboard': 'Rank',
    'Syllabus': 'Syllabus'
  };

  // Mark secondary tabs & store crisp original names
  const secondaryBtns = [];
  tabs.querySelectorAll('button').forEach(btn => {
    const full = btn.textContent.trim();
    if (SECONDARY.has(full)) {
      btn.classList.add('mobile-more-item');
      secondaryBtns.push({ label: full, btn });
    } else if (SHORT[full]) {
      btn.dataset.fullLabel = full;
      btn.dataset.shortLabel = SHORT[full];
      btn.setAttribute('aria-label', full);
    }
  });

  // Add "More" button on mobile bottom tab bar
  const moreBtn = document.createElement('button');
  moreBtn.type = 'button';
  moreBtn.id = 'mobile-more-btn';
  moreBtn.setAttribute('aria-haspopup', 'dialog');
  moreBtn.setAttribute('aria-expanded', 'false');
  moreBtn.textContent = 'More';
  tabs.appendChild(moreBtn);

  // Build frosted iOS bottom sheet drawer
  const sheet = document.createElement('div');
  sheet.id = 'mobile-more-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', 'More sections');
  sheet.setAttribute('aria-hidden', 'true');
  sheet.innerHTML = `
    <div class="more-sheet-card">
      <div class="more-sheet-handle" aria-hidden="true"></div>
      <h3>More</h3>
      <div id="more-sheet-list" style="display:grid;gap:8px"></div>
    </div>
  `;
  document.body.appendChild(sheet);
  const sheetList = sheet.querySelector('#more-sheet-list');

  const closeSheet = () => {
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    moreBtn.setAttribute('aria-expanded', 'false');
  };

  const syncSheetActive = () => {
    const anySecActive = secondaryBtns.some(({ btn }) => btn.classList.contains('go'));
    moreBtn.classList.toggle('active', anySecActive);
    sheetList.querySelectorAll('button').forEach((sb, idx) => {
      sb.classList.toggle('go', secondaryBtns[idx]?.btn.classList.contains('go'));
    });
  };

  secondaryBtns.forEach(({ label, btn }) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', () => {
      btn.click();
      closeSheet();
      syncSheetActive();
    });
    sheetList.appendChild(b);
  });

  moreBtn.addEventListener('click', e => {
    e.stopPropagation();
    const open = !sheet.classList.contains('open');
    sheet.classList.toggle('open', open);
    sheet.setAttribute('aria-hidden', String(!open));
    moreBtn.setAttribute('aria-expanded', String(open));
    if (open) syncSheetActive();
  });
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && sheet.classList.contains('open')) closeSheet();
  });
  tabs.addEventListener('click', e => {
    if (e.target !== moreBtn && e.target.closest('button')) {
      setTimeout(syncSheetActive, 20);
    }
  });

  // Ensure non-critical images lazy-load cleanly (keep wordmark eager!)
  const markLazyImgs = () => {
    document.querySelectorAll('img').forEach(img => {
      const src = img.getAttribute('src') || '';
      if (!src.includes('wordmark') && !src.includes('arise-icon') && !src.includes('arise-logo')) {
        img.setAttribute('loading', 'lazy');
      }
    });
  };
  markLazyImgs();
  window.addEventListener('load', markLazyImgs, { once: true });
})();
