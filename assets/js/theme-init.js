(() => {
  const root = document.documentElement;
  let theme = '';
  let scale = '';
  try {
    theme = localStorage.getItem('na-recall-theme') || '';
    scale = localStorage.getItem('na-recall-font-scale') || '';
  } catch (_) {}
  if (theme !== 'dark' && theme !== 'light') {
    theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.dataset.theme = theme;
  if (scale !== '') root.style.setProperty('--reading-scale', scale);
})();
