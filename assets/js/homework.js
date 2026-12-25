/* Classroom homework: per-question reveal + local mastery progress. */
(() => {
  'use strict';
  const STORE_KEY = 'naHomeworkMasteryV1';
  const cards = Array.from(document.querySelectorAll('.hw-card'));
  const chapters = Array.from(document.querySelectorAll('.hw-chapter'));
  const total = cards.length;
  const doneTotal = document.getElementById('hwDoneTotal');
  const bar = document.getElementById('hwProgressBar');
  const reset = document.getElementById('hwReset');
  let done = {};
  try {
    const stored = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) done = stored;
  } catch (_) {}

  const refresh = () => {
    let count = 0;
    chapters.forEach(chapter => {
      const list = Array.from(chapter.querySelectorAll('.hw-card'));
      const n = list.filter(card => done[card.dataset.key] === true).length;
      count += n;
      const badge = chapter.querySelector('.hw-ch-done');
      if (badge) badge.textContent = '已掌握 ' + n + ' / ' + list.length;
    });
    cards.forEach(card => {
      const input = card.querySelector('.hw-check input');
      const checked = done[card.dataset.key] === true;
      if (input) input.checked = checked;
      card.classList.toggle('is-done', checked);
    });
    if (doneTotal) doneTotal.textContent = count + ' / ' + total;
    if (bar) bar.style.width = (total ? count / total * 100 : 0) + '%';
    if (reset) reset.disabled = count === 0;
  };
  const persist = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(done)); } catch (_) {}
  };
  cards.forEach(card => {
    const button = card.querySelector('.hw-reveal');
    const answer = card.querySelector('.hw-answer');
    if (button && answer) {
      answer.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        const open = answer.hidden;
        answer.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
        button.textContent = open ? '收起答案与解析' : '显示答案与解析';
      });
    }
    const input = card.querySelector('.hw-check input');
    if (input) input.addEventListener('change', () => {
      if (input.checked) done[card.dataset.key] = true;
      else delete done[card.dataset.key];
      persist();
      refresh();
    });
  });
  if (reset) reset.addEventListener('click', () => {
    if (!Object.keys(done).length) return;
    if (typeof window.confirm === 'function' && !window.confirm('清空全部 64 题的“已掌握”勾选？答案的显示不会受影响。')) return;
    done = {};
    persist();
    refresh();
  });
  refresh();
})();
