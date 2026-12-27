/* Past papers index + per-paper reading progress (stored locally). */
(() => {
  'use strict';
  const KEY = 'naPastpapersDoneV1';
  let done = {};
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) done = saved;
  } catch (_) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (_) {} };
  const mode = document.body.dataset.page;

  // One paper page: mark this paper as practised.
  if (mode === 'pastpaper') {
    const box = document.querySelector('[data-pp-done]');
    if (box) {
      const id = box.dataset.ppDone;
      box.checked = done[id] === true;
      box.addEventListener('change', () => {
        if (box.checked) done[id] = true; else delete done[id];
        persist();
      });
    }
  }
  // Index: progress + per-card state.
  if (mode === 'pastpapers-index') {
    const cards = Array.from(document.querySelectorAll('[data-paper-id]'));
    const total = cards.length;
    const countNode = document.getElementById('ppDoneTotal');
    const bar = document.getElementById('ppProgressBar');
    const reset = document.getElementById('ppReset');
    const paint = () => {
      const count = cards.filter(card => done[card.dataset.paperId] === true).length;
      cards.forEach(card => {
        const on = done[card.dataset.paperId] === true;
        card.classList.toggle('is-done', on);
        const state = card.querySelector('.pp-index-state');
        if (state) state.textContent = on ? '已练完' : '未练';
      });
      if (countNode) countNode.textContent = count + ' / ' + total;
      if (bar) bar.style.width = (total ? count / total * 100 : 0) + '%';
      if (reset) reset.disabled = count === 0;
    };
    if (reset) reset.addEventListener('click', () => {
      if (!Object.keys(done).length) return;
      if (typeof window.confirm === 'function' && !window.confirm('清空全部往年卷的“已练完”勾选？')) return;
      done = {}; persist(); paint();
    });
    paint();
    window.addEventListener('pageshow', paint);
  }
  // Reveal reference answers and per-question worked solutions.
  document.querySelectorAll('.pp-reveal').forEach(button => {
    const target = document.getElementById(button.getAttribute('aria-controls') || '');
    if (!target) return;
    const showLabel = button.dataset.showLabel || '显示原卷参考答案';
    const hideLabel = button.dataset.hideLabel || '收起原卷参考答案';
    const actionLabel = button.querySelector('.pp-reveal-text');
    target.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      const open = target.hidden;
      target.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (actionLabel) actionLabel.textContent = open ? hideLabel : showLabel;
      else button.textContent = open ? hideLabel : showLabel;
    });
  });
})();
