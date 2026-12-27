(() => {
  const root = document.documentElement;
  const body = document.body;
  const page = body.dataset.page || 'home';
  const topbar = document.querySelector('.topbar');
  const chapterIds = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'];
  const masteredKey = 'na-recall-mastery-v1';
  const themeKey = 'na-recall-theme';
  const fontKey = 'na-recall-font-scale';
  const recallKey = 'na-recall-formula-test-on';
  const sectionsKey = 'na-recall-section-done-v1';
  const lastPositionKey = 'na-recall-last-position-v1';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const storage = {
    get(key) {
      try { return localStorage.getItem(key); } catch (_) { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch (_) {}
    }
  };
  const readJSON = (key, fallback) => {
    try {
      const value = JSON.parse(storage.get(key) || 'null');
      return value ?? fallback;
    } catch (_) {
      return fallback;
    }
  };

  /* Quiet sound feedback, on by default and synthesized in the browser; no audio files or network. */
  let audioContext = null;
  const soundPatterns = {
    check: [[659.25, 0, .08], [783.99, .07, .13]],
    uncheck: [[392, 0, .075]],
    reveal: [[587.33, 0, .085]],
    recallOn: [[440, 0, .06], [349.23, .06, .1]],
    recallOff: [[349.23, 0, .06], [440, .06, .1]],
    draw: [[493.88, 0, .06], [659.25, .07, .1]],
    complete: [[523.25, 0, .09], [659.25, .1, .11], [783.99, .2, .2]],
    step: [[523.25, 0, .045]],
    stepBack: [[392, 0, .045]],
    labDone: [[523.25, 0, .075], [659.25, .085, .085], [783.99, .17, .16]]
  };

  function ensureAudio() {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioContext) audioContext = new AudioCtor();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  }

  function playSound(name) {
    try {
      const ctx = ensureAudio();
      if (!ctx) return;
      const start = ctx.currentTime + .012;
      (soundPatterns[name] || []).forEach(([frequency, offset, duration]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = start + offset;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, t);
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.exponentialRampToValueAtTime(.035, t + .012);
        gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + duration + .025);
      });
    } catch (_) {}
  }
  window.__naPlaySound = playSound;

  /* Keep wide tables inside their own scroll area, never widen the whole page. */
  document.querySelectorAll('.notes-card table').forEach(table => {
    if (table.closest('.tablewrap')) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'tablewrap';
    table.parentNode.insertBefore(wrapper, table);
    wrapper.append(table);
  });

  /* Theme */
  const themeButton = document.getElementById('theme');
  const themeIcon = document.getElementById('themeIcon');
  const themeLabel = document.getElementById('themeLabel');
  const themeQuery = matchMedia('(prefers-color-scheme: dark)');

  function paintTheme(theme) {
    if (!themeButton) return;
    const dark = theme === 'dark';
    if (themeIcon) themeIcon.textContent = dark ? '☀' : '☾';
    if (themeLabel) themeLabel.textContent = dark ? '浅色' : '深色';
    themeButton.setAttribute('aria-label', dark ? '切换为浅色模式' : '切换为深色模式');
    themeButton.title = dark ? '切换为浅色模式' : '切换为深色模式';
  }
  let currentTheme = root.dataset.theme === 'dark' ? 'dark' : 'light';
  paintTheme(currentTheme);
  themeButton?.addEventListener('click', () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = currentTheme;
    storage.set(themeKey, currentTheme);
    paintTheme(currentTheme);
  });
  themeQuery.addEventListener('change', event => {
    if (storage.get(themeKey)) return;
    currentTheme = event.matches ? 'dark' : 'light';
    root.dataset.theme = currentTheme;
    paintTheme(currentTheme);
  });

  /* Font size */
  const sizes = [0.9, 0.95, 1, 1.05, 1.1, 1.15, 1.2];
  const minusButton = document.getElementById('fontMinus');
  const plusButton = document.getElementById('fontPlus');
  const sizeNodes = Array.from(document.querySelectorAll('[data-font-value]'));
  let sizeIndex = sizes.indexOf(Number(storage.get(fontKey)));
  if (sizeIndex < 0) sizeIndex = sizes.indexOf(1);

  function paintFont() {
    const scale = sizes[sizeIndex];
    root.style.setProperty('--reading-scale', String(scale));
    sizeNodes.forEach(node => { node.textContent = Math.round(scale * 100) + '%'; });
    if (minusButton) minusButton.disabled = sizeIndex === 0;
    if (plusButton) plusButton.disabled = sizeIndex === sizes.length - 1;
  }
  if (minusButton && plusButton) {
    minusButton.addEventListener('click', () => {
      if (sizeIndex <= 0) return;
      sizeIndex--;
      paintFont();
      storage.set(fontKey, String(sizes[sizeIndex]));
    });
    plusButton.addEventListener('click', () => {
      if (sizeIndex >= sizes.length - 1) return;
      sizeIndex++;
      paintFont();
      storage.set(fontKey, String(sizes[sizeIndex]));
    });
  }
  paintFont();

  /* Chapter-level mastery and home progress cards. */
  let mastered = [];
  const savedMastery = readJSON(masteredKey, []);
  if (Array.isArray(savedMastery)) mastered = savedMastery.filter(id => chapterIds.includes(id));

  function saveMastery() {
    storage.set(masteredKey, JSON.stringify(mastered));
  }

  function paintHomeProgress() {
    document.querySelectorAll('.chapter-card-link').forEach(card => {
      const done = mastered.includes(card.dataset.chapter);
      card.classList.toggle('done', done);
      const state = card.querySelector('.card-state');
      if (state) state.setAttribute('aria-label', done ? '已背完' : '未背完');
    });
    const count = mastered.length;
    document.querySelectorAll('[data-home-count]').forEach(node => { node.textContent = count + ' / 9 章'; });
    document.querySelectorAll('[data-home-bar]').forEach(bar => {
      bar.style.transform = 'scaleX(' + count / chapterIds.length + ')';
    });
  }

  function paintHomeworkEntry() {
    const saved = readJSON('naHomeworkMasteryV1', {});
    const count = saved && typeof saved === 'object' && !Array.isArray(saved)
      ? Object.keys(saved).filter(key => saved[key] === true).length
      : 0;
    document.querySelectorAll('[data-homework-done]').forEach(node => { node.textContent = String(count); });
  }

  const chapterId = body.dataset.chapter;
  const masteryToggle = document.getElementById('masteryToggle');
  if (page === 'chapter' && chapterId) {
    if (masteryToggle) masteryToggle.checked = mastered.includes(chapterId);
    masteryToggle?.addEventListener('change', () => {
      if (masteryToggle.checked) {
        if (!mastered.includes(chapterId)) mastered.push(chapterId);
      } else {
        mastered = mastered.filter(id => id !== chapterId);
      }
      saveMastery();
      playSound(masteryToggle.checked ? 'check' : 'uncheck');
    });
  } else {
    paintHomeProgress();
    paintHomeworkEntry();
    window.addEventListener('pageshow', () => { paintHomeProgress(); paintHomeworkEntry(); });
  }

  /* Continue-reading link on the home page. */
  const pageVersion = '20261227-18';
  const resumeLink = document.getElementById('resumeLink');
  if (resumeLink) {
    const last = readJSON(lastPositionKey, null);
    const chapterFiles = new Set(chapterIds.map((id, i) => `chapter-${String(i + 1).padStart(2, '0')}.html`));
    if (last && chapterFiles.has(last.file) && typeof last.section === 'string' && /^sec-\d+$/.test(last.section)) {
      resumeLink.href = last.file + '?v=' + pageVersion + '#' + last.section;
      const label = document.getElementById('resumeLabel');
      const title = document.getElementById('resumeTitle');
      const meta = document.getElementById('resumeMeta');
      if (label) label.textContent = '接着上次';
      if (title) title.textContent = last.sectionTitle || last.chapterTitle || '继续上次的小节';
      if (meta) meta.textContent = (last.chapterTitle || '') + ' · 继续上次的小节';
    }
  }

  /* Formula recall on chapter pages. */
  const recallButton = document.getElementById('recall');
  const formulas = Array.from(document.querySelectorAll('.formula'));
  let recallController = null;
  let lastQuizFormula = null;
  if (recallButton && formulas.length) {
    const toggleFormula = formula => {
      if (!body.classList.contains('recall')) return;
      formula.classList.toggle('revealed');
      playSound(formula.classList.contains('revealed') ? 'reveal' : 'uncheck');
    };
    formulas.forEach(formula => {
      formula.tabIndex = -1;
      const label = document.createElement('span');
      label.className = 'recall-label';
      label.setAttribute('aria-hidden', 'true');
      formula.append(label);
      formula.addEventListener('click', () => {
        toggleFormula(formula);
      });
      formula.addEventListener('keydown', event => {
        if (!body.classList.contains('recall') || (event.key !== 'Enter' && event.key !== ' ')) return;
        event.preventDefault();
        toggleFormula(formula);
      });
    });

    let recallOn = storage.get(recallKey) === '1';
    function paintRecall(resetRevealed = true) {
      body.classList.toggle('recall', recallOn);
      recallButton.setAttribute('aria-pressed', String(recallOn));
      recallButton.setAttribute('aria-label', recallOn ? '显示公式，退出自测' : '遮住公式，开始自测');
      recallButton.title = recallOn ? '显示公式，退出自测' : '遮住公式，开始自测';
      formulas.forEach(formula => {
        if (resetRevealed) formula.classList.remove('revealed');
        formula.tabIndex = recallOn ? 0 : -1;
        if (recallOn) {
          formula.setAttribute('role', 'button');
          formula.setAttribute('aria-label', '自测公式，点击或按回车核对');
        } else {
          formula.removeAttribute('role');
          formula.removeAttribute('aria-label');
          formula.classList.remove('is-quiz');
        }
      });
      if (!recallOn) lastQuizFormula = null;
    }
    paintRecall(false);
    recallController = {
      isOn: () => recallOn,
      set(next) {
        if (recallOn === next) return;
        recallOn = next;
        storage.set(recallKey, recallOn ? '1' : '0');
        paintRecall(true);
      }
    };
    recallButton.addEventListener('click', () => {
      recallOn = !recallOn;
      storage.set(recallKey, recallOn ? '1' : '0');
      paintRecall(true);
      playSound(recallOn ? 'recallOn' : 'recallOff');
    });
  }

  /* Per-section recall marks: any order, any time. */
  const headingSections = page === 'chapter' ? Array.from(document.querySelectorAll('.notes-card h3[id^="sec-"]')) : [];
  const sectionTitles = new Map(headingSections.map(h => [h.id, h.textContent.trim().replace(/\s+/g, ' ')]));
  const sectionState = readJSON(sectionsKey, {});
  let doneSections = new Set();
  if (chapterId && Array.isArray(sectionState[chapterId])) {
    doneSections = new Set(sectionState[chapterId].filter(id => sectionTitles.has(id)));
  }

  function saveSectionState() {
    if (!chapterId) return;
    const next = (sectionState && typeof sectionState === 'object' && !Array.isArray(sectionState)) ? sectionState : {};
    next[chapterId] = Array.from(doneSections);
    storage.set(sectionsKey, JSON.stringify(next));
  }

  function paintSectionProgress() {
    if (!headingSections.length) return;
    document.querySelectorAll('.section-check').forEach(button => {
      const done = doneSections.has(button.dataset.sectionDone);
      button.setAttribute('aria-pressed', String(done));
      button.setAttribute('aria-label', done ? '取消本节已记住标记' : '标记本节已记住');
      const text = button.querySelector('.section-check-text');
      if (text) text.textContent = done ? '已记住' : '记住了';
    });
    document.querySelectorAll('.toc-group').forEach(group => {
      group.classList.toggle('done', doneSections.has(group.dataset.section));
    });
    const count = doneSections.size;
    const counter = document.querySelector('[data-section-done-count]');
    if (counter) counter.textContent = String(count);
    const chip = document.querySelector('.study-done-chip');
    if (chip) chip.classList.toggle('all-done', count === headingSections.length);
  }

  if (headingSections.length) {
    const metaRow = document.querySelector('.chapter-meta-row');
    if (metaRow) {
      const chip = document.createElement('span');
      chip.className = 'fact-chip study-done-chip';
      chip.innerHTML = '已记住 <strong data-section-done-count>0</strong> / ' + headingSections.length + ' 节';
      metaRow.append(chip);
    }
    headingSections.forEach((heading, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'section-check';
      button.dataset.sectionDone = heading.id;
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', '标记本节已记住');
      button.innerHTML = '<span class="section-check-box" aria-hidden="true"></span><span class="section-check-text">记住了</span>';
      const titleWrap = document.createElement('span');
      titleWrap.className = 'section-heading-text';
      while (heading.firstChild) titleWrap.append(heading.firstChild);
      if (heading.dataset.priority === 'hot') {
        const tag = document.createElement('span');
        tag.className = 'hot-tag';
        tag.textContent = '高频';
        titleWrap.append(tag);
      }
      button.addEventListener('click', () => {
        const wasDone = doneSections.has(heading.id);
        if (wasDone) doneSections.delete(heading.id);
        else doneSections.add(heading.id);
        saveSectionState();
        paintSectionProgress();
        if (!wasDone && doneSections.size === headingSections.length) playSound('complete');
        else playSound(wasDone ? 'uncheck' : 'check');
      });
      heading.append(titleWrap, button);
    });
    paintSectionProgress();

    if (metaRow && recallController && formulas.length) {
      const quizButton = document.createElement('button');
      quizButton.type = 'button';
      quizButton.className = 'fact-chip quiz-button';
      quizButton.id = 'quizButton';
      quizButton.setAttribute('aria-label', '随机抽一条公式自测');
      quizButton.innerHTML = '<span class="quiz-symbol" aria-hidden="true">↻</span><span class="quiz-label">随机抽查一条</span>';
      quizButton.addEventListener('click', () => {
        if (!recallController.isOn()) recallController.set(true);
        let pool = formulas.filter(f => !f.classList.contains('revealed') && f !== lastQuizFormula);
        if (!pool.length) {
          formulas.forEach(f => f.classList.remove('revealed'));
          pool = formulas.filter(f => f !== lastQuizFormula);
          if (!pool.length) pool = formulas;
        }
        const picked = pool[Math.floor(Math.random() * pool.length)];
        formulas.forEach(f => f.classList.remove('is-quiz'));
        picked.classList.remove('revealed');
        picked.classList.add('is-quiz');
        lastQuizFormula = picked;
        const label = quizButton.querySelector('.quiz-label');
        if (label) label.textContent = '再抽一条';
        playSound('draw');
        picked.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      });
      metaRow.append(quizButton);
    }
  }

  /* Past-paper cards: answers start hidden and each card reveals only its own answer. */
  document.querySelectorAll('.exam-card').forEach((card, index) => {
    const answer = card.querySelector('.exam-answer');
    const toggle = card.querySelector('.exam-answer-toggle');
    if (!answer || !toggle) return;
    const hasDynamicLab = Boolean(card.querySelector('[data-lab]'));
    if (!answer.id) answer.id = 'exam-answer-' + (index + 1);
    toggle.setAttribute('aria-controls', answer.id);
    answer.hidden = true;
    const paintExamCard = () => {
      const open = !answer.hidden;
      card.classList.toggle('is-revealed', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? '收起答案' : '显示答案';
      toggle.setAttribute('aria-label', open ? '收起这道真题的答案' : '显示这道真题的答案');
    };
    paintExamCard();
    toggle.addEventListener('click', () => {
      answer.hidden = !answer.hidden;
      paintExamCard();
      playSound(answer.hidden ? 'uncheck' : 'reveal');
    });
    if (hasDynamicLab && !card.querySelector('.exam-lab-badge')) {
      const badge = document.createElement('span');
      badge.className = 'exam-lab-badge';
      badge.textContent = '分步动态演算 · 可直接操作';
      toggle.parentNode.insertBefore(badge, toggle);
    }
  });

  /* Chapter table of contents, search, mobile drawer, and scroll spy. */
  const toc = document.getElementById('chapterToc');
  if (toc) {
    const groups = Array.from(toc.querySelectorAll('.toc-group'));
    const tocNav = toc.querySelector('.toc-nav');
    const tocHeader = toc.querySelector('.toc-header');
    const headings = Array.from(document.querySelectorAll('.notes-card h3[id], .notes-card h4[id]'));
    const tocToggle = document.getElementById('tocToggle');
    const tocClose = document.getElementById('tocClose');
    const tocBackdrop = document.getElementById('tocBackdrop');
    const groupById = new Map(groups.map(group => [group.dataset.section, group]));
    const chapterTitle = document.querySelector('.chapter-title-row h1')?.textContent || '';
    let activeGroupId = null;
    let activeHeadingId = null;
    let lastFocused = null;
    let isSearching = false;

    function setGroupOpen(group, open) {
      if (!group) return;
      group.classList.toggle('open', open);
      const button = group.querySelector('.toc-expand');
      if (button) button.setAttribute('aria-expanded', String(open));
    }

    groups.forEach(group => {
      const button = group.querySelector('.toc-expand');
      button?.addEventListener('click', () => {
        const next = !group.classList.contains('open');
        if (isSearching) {
          setGroupOpen(group, next);
        } else if (next) {
          // Keep the section currently being read open; any other manual preview replaces the previous preview.
          groups.forEach(item => setGroupOpen(item, item === group || item.dataset.section === activeGroupId));
        } else {
          setGroupOpen(group, false);
        }
      });
    });

    /* Search stays inside the current chapter and filters the existing tree. */
    const search = document.createElement('div');
    search.className = 'toc-search';
    search.setAttribute('role', 'search');
    search.innerHTML = '<div class="toc-search-field"><input id="tocSearch" type="search" placeholder="搜索小节，如 Newton" aria-label="搜索本章小节" autocomplete="off" spellcheck="false"><button class="toc-search-clear" id="tocSearchClear" type="button" aria-label="清除搜索" hidden>×</button></div><p class="toc-search-count" id="tocSearchCount" aria-live="polite"></p>';
    tocHeader?.insertAdjacentElement('afterend', search);
    const searchInput = search.querySelector('#tocSearch');
    const searchClear = search.querySelector('#tocSearchClear');
    const searchCount = search.querySelector('#tocSearchCount');
    const searchEmpty = document.createElement('p');
    searchEmpty.className = 'toc-search-empty';
    searchEmpty.hidden = true;
    tocNav?.append(searchEmpty);
    let wasSearching = false;
    function runSearch() {
      const query = (searchInput?.value || '').trim().toLowerCase();
      const searching = query.length > 0;
      if (!searching) {
        groups.forEach(group => {
          group.hidden = false;
          group.querySelectorAll('.toc-sub li').forEach(item => { item.hidden = false; });
          if (wasSearching) setGroupOpen(group, group.classList.contains('active'));
        });
        if (searchClear) searchClear.hidden = true;
        if (searchCount) searchCount.textContent = '';
        searchEmpty.hidden = true;
        wasSearching = false;
        isSearching = false;
        return;
      }

      let hitGroups = 0;
      groups.forEach(group => {
        const groupText = group.querySelector('.toc-link')?.textContent.toLowerCase() || '';
        const groupMatch = groupText.includes(query);
        let childMatch = false;
        group.querySelectorAll('.toc-sub li').forEach(item => {
          const match = groupMatch || item.textContent.toLowerCase().includes(query);
          item.hidden = !match;
          if (!groupMatch && match) childMatch = true;
        });
        const show = groupMatch || childMatch;
        group.hidden = !show;
        if (show) {
          hitGroups++;
          setGroupOpen(group, true);
        }
      });
      if (searchClear) searchClear.hidden = false;
      if (searchCount) searchCount.textContent = hitGroups ? '找到 ' + hitGroups + ' 个小节' : '没有匹配的小节';
      searchEmpty.textContent = '换个关键词试试，或点 × 回到完整目录。';
      searchEmpty.hidden = hitGroups > 0;
      wasSearching = true;
      isSearching = true;
    }
    searchInput?.addEventListener('input', runSearch);
    searchInput?.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        searchInput.value = '';
        runSearch();
      }
    });
    searchClear?.addEventListener('click', () => {
      if (!searchInput) return;
      searchInput.value = '';
      runSearch();
      searchInput.focus();
    });
    toc.querySelectorAll('.toc-link, .toc-sublink').forEach(link => {
      link.addEventListener('click', () => {
        if (body.classList.contains('toc-open')) setDrawer(false, false);
      });
    });

    function ensureActiveVisible(link) {
      if (!link || !tocNav) return;
      if (getComputedStyle(tocNav).visibility === 'hidden') return;
      const navRect = tocNav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      if (linkRect.top < navRect.top + 10) tocNav.scrollTop -= navRect.top + 10 - linkRect.top;
      else if (linkRect.bottom > navRect.bottom - 10) tocNav.scrollTop += linkRect.bottom - navRect.bottom + 10;
    }

    function setDrawer(open, restoreFocus = true) {
      if (!tocToggle) return;
      const isOpen = body.classList.contains('toc-open');
      if (open === isOpen) return;
      body.classList.toggle('toc-open', open);
      tocToggle.setAttribute('aria-expanded', String(open));
      if (open) {
        lastFocused = document.activeElement;
        if (activeGroupId && !isSearching) groups.forEach(group => setGroupOpen(group, group.dataset.section === activeGroupId));
        requestAnimationFrame(() => {
          ensureActiveVisible(toc.querySelector('.toc-sublink.current') || toc.querySelector('.toc-link.current'));
        });
        setTimeout(() => {
          if (body.classList.contains('toc-open')) tocClose?.focus({ preventScroll: true });
        }, 260);
      } else if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus({ preventScroll: true });
      }
    }

    tocToggle?.addEventListener('click', () => setDrawer(!body.classList.contains('toc-open')));
    tocClose?.addEventListener('click', () => setDrawer(false));
    tocBackdrop?.addEventListener('click', () => setDrawer(false));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && body.classList.contains('toc-open')) setDrawer(false);
    });

    function saveLastPosition() {
      if (!activeGroupId || !chapterId) return;
      const file = location.pathname.split('/').pop() || '';
      const payload = {
        file,
        chapterId,
        chapterTitle,
        section: activeGroupId,
        sectionTitle: sectionTitles.get(activeGroupId) || activeGroupId
      };
      storage.set(lastPositionKey, JSON.stringify(payload));
    }

    function updateActive() {
      if (!headings.length) return;
      const cut = (topbar ? topbar.offsetHeight : 64) + 104;
      let heading = headings[0];
      for (const item of headings) {
        if (item.getBoundingClientRect().top <= cut) heading = item;
        else break;
      }
      const headingId = heading ? heading.id : null;
      const groupId = heading ? (heading.dataset.group || heading.id) : null;
      if (!headingId) return;

      if (headingId !== activeHeadingId) {
        activeHeadingId = headingId;
        toc.querySelectorAll('.toc-link, .toc-sublink').forEach(link => {
          link.classList.toggle('current', link.dataset.target === activeHeadingId);
        });
      }
      if (groupId !== activeGroupId) {
        activeGroupId = groupId;
        groups.forEach(group => group.classList.toggle('active', group.dataset.section === activeGroupId));
        if (!isSearching) groups.forEach(group => setGroupOpen(group, group.dataset.section === activeGroupId));
        ensureActiveVisible(toc.querySelector('.toc-link.current, .toc-sublink.current'));
        saveLastPosition();
      }
    }

    window.__updateChapterToc = updateActive;
    updateActive();
    requestAnimationFrame(updateActive);
  }

  /* Mind maps: wheel / buttons zoom around the pointer; drag or touch pans inside the frame. */
  document.querySelectorAll('.mindmap-scroll, .master-diagram-scroll').forEach(scroller => {
    const svg = scroller.querySelector('svg');
    if (!svg) return;
    const MIN_ZOOM = .6, MAX_ZOOM = 3, STEP = 1.2;
    let zoom = 1, baseWidth = 0, baseViewportHeight = 0;
    let viewportWidth = window.innerWidth;

    const bar = document.createElement('div');
    bar.className = 'map-zoom';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', '导图缩放');
    bar.innerHTML = '<button type="button" class="map-zoom-btn" data-map-act="out" aria-label="缩小导图">−</button>'
      + '<output class="map-zoom-value" aria-live="polite" aria-atomic="true">100%</output>'
      + '<button type="button" class="map-zoom-btn" data-map-act="in" aria-label="放大导图">＋</button>'
      + '<button type="button" class="map-zoom-reset" data-map-act="reset">复位</button>'
      + '<span class="map-zoom-hint">滚轮或按钮缩放 · 放大后可拖动平移</span>';
    scroller.insertAdjacentElement('afterend', bar);
    const value = bar.querySelector('.map-zoom-value');
    const zoomOut = bar.querySelector('[data-map-act="out"]');
    const zoomIn = bar.querySelector('[data-map-act="in"]');
    const resetButton = bar.querySelector('[data-map-act="reset"]');

    const updateOverflow = () => {
      scroller.classList.toggle('has-overflow', scroller.scrollWidth > scroller.clientWidth + 1);
    };
    const measureBase = () => {
      svg.style.removeProperty('width'); svg.style.removeProperty('min-width'); svg.style.removeProperty('max-width');
      scroller.style.removeProperty('height');
      baseWidth = svg.getBoundingClientRect().width;
      baseViewportHeight = scroller.getBoundingClientRect().height;
    };
    const updateBar = () => {
      const percent = Math.round(zoom * 100);
      value.textContent = percent + '%';
      value.setAttribute('aria-label', '当前缩放 ' + percent + '%');
      zoomOut.disabled = zoom <= MIN_ZOOM + .001;
      zoomIn.disabled = zoom >= MAX_ZOOM - .001;
      resetButton.disabled = Math.abs(zoom - 1) < .001;
      scroller.classList.toggle('is-zoomed', Math.abs(zoom - 1) >= .001);
      updateOverflow();
    };
    const centerBase = () => {
      if (!baseWidth) return;
      updateOverflow();
      scroller.scrollLeft = Math.max(0, (scroller.scrollWidth - scroller.clientWidth) / 2);
      scroller.scrollTop = 0;
    };
    const applyWidth = target => {
      if (Math.abs(target - 1) < .0005) {
        target = 1;
        svg.style.removeProperty('width'); svg.style.removeProperty('min-width'); svg.style.removeProperty('max-width');
        scroller.style.removeProperty('height');
      } else {
        svg.style.width = (baseWidth * target) + 'px';
        svg.style.minWidth = '0'; svg.style.maxWidth = 'none';
        scroller.style.height = target > 1 ? baseViewportHeight + 'px' : '';
      }
      zoom = target;
      updateBar();
    };
    let anchorFrame = 0, pendingAnchor = null;
    const zoomAround = (target, clientX, clientY) => {
      if (!baseWidth) measureBase();
      if (!baseWidth) return;
      target = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, target));
      if (Math.abs(target - zoom) < .0005) return;
      const before = svg.getBoundingClientRect();
      let fx = .5, fy = .5;
      if (Number.isFinite(clientX) && before.width) {
        fx = Math.min(1, Math.max(0, (clientX - before.left) / before.width));
      }
      if (Number.isFinite(clientY) && before.height) {
        fy = Math.min(1, Math.max(0, (clientY - before.top) / before.height));
      }
      applyWidth(target);
      pendingAnchor = { clientX, clientY, fx, fy };
      if (anchorFrame) return;
      // SVG layout settles before the next frame; then keep the same diagram point under the pointer.
      anchorFrame = requestAnimationFrame(() => {
        // SVG width is applied on the next paint; measure once that paint is committed.
        anchorFrame = requestAnimationFrame(() => {
          anchorFrame = 0;
          const anchor = pendingAnchor;
          pendingAnchor = null;
          if (!anchor) return;
          const after = svg.getBoundingClientRect();
          if (Number.isFinite(anchor.clientX)) {
            scroller.scrollLeft += after.left - (anchor.clientX - anchor.fx * after.width);
          }
          if (Number.isFinite(anchor.clientY)) {
            scroller.scrollTop += after.top - (anchor.clientY - anchor.fy * after.height);
          }
          updateOverflow();
        });
      });
    };
    const zoomAtCenter = target => {
      const r = scroller.getBoundingClientRect();
      zoomAround(target, r.left + r.width / 2, r.top + Math.min(r.height, innerHeight) / 2);
    };
    const reset = () => {
      applyWidth(1);
      centerBase();
    };
    const step = direction => {
      const target = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, (zoom || 1) * (direction > 0 ? STEP : 1 / STEP)));
      zoomAtCenter(target);
    };

    bar.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const action = button.dataset.mapAct;
      if (action === 'reset') reset();
      else if (action === 'in') step(1);
      else if (action === 'out') step(-1);
    });
    scroller.addEventListener('wheel', event => {
      const raw = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaMode === 2 ? event.deltaY * scroller.clientHeight : event.deltaY;
      if (!raw || Math.abs(raw) < .01) return;
      const factor = Math.exp(-raw * .0015);
      const target = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * factor));
      // At a zoom limit let the normal page scroll take over again.
      if (Math.abs(target - zoom) < .0005) return;
      event.preventDefault();
      zoomAround(target, event.clientX, event.clientY);
    }, { passive: false });
    scroller.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === '+' || event.key === '=') { event.preventDefault(); step(1); }
      else if (event.key === '-' || event.key === '_') { event.preventDefault(); step(-1); }
      else if (event.key === '0') { event.preventDefault(); reset(); }
    });

    // Mouse drag pans a zoomed map. A real click still follows its knowledge node link.
    let drag = null, suppressClick = false;
    scroller.addEventListener('pointerdown', event => {
      suppressClick = false;
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      if (scroller.scrollWidth <= scroller.clientWidth + 1 && scroller.scrollHeight <= scroller.clientHeight + 1) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: scroller.scrollLeft, top: scroller.scrollTop, moved: false };
    });
    scroller.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        scroller.classList.add('is-dragging');
        try { scroller.setPointerCapture(event.pointerId); } catch (_) {}
      }
      scroller.scrollLeft = drag.left - dx;
      scroller.scrollTop = drag.top - dy;
      event.preventDefault();
    });
    const endDrag = event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (drag.moved) suppressClick = true;
      scroller.classList.remove('is-dragging');
      try { if (scroller.hasPointerCapture(event.pointerId)) scroller.releasePointerCapture(event.pointerId); } catch (_) {}
      drag = null;
    };
    scroller.addEventListener('pointerup', endDrag);
    scroller.addEventListener('pointercancel', endDrag);
    scroller.addEventListener('click', event => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    measureBase();
    centerBase();
    updateBar();
    requestAnimationFrame(centerBase);
    window.addEventListener('resize', () => {
      if (window.innerWidth !== viewportWidth) {
        viewportWidth = window.innerWidth;
        applyWidth(1);
        measureBase();
        centerBase();
      } else {
        updateOverflow();
      }
    });
  });

  /* Scroll progress, back-to-top, and resize cleanup. */
  const pageProgress = document.getElementById('pageProgress');
  const toTop = document.getElementById('toTop');
  let ticking = false;

  function updateScrollState() {
    ticking = false;
    if (pageProgress) {
      const max = root.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      pageProgress.style.transform = 'scaleX(' + ratio + ')';
    }
    if (toTop) toTop.classList.toggle('show', window.scrollY > 760);
    if (typeof window.__updateChapterToc === 'function') window.__updateChapterToc();
  }
  function requestScrollUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateScrollState);
  }
  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960 && body.classList.contains('toc-open')) {
      body.classList.remove('toc-open');
      document.getElementById('tocToggle')?.setAttribute('aria-expanded', 'false');
    }
    requestScrollUpdate();
  });
  toTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
  updateScrollState();
})();
