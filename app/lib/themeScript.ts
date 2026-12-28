// Runs before the page is painted, so that the html element already carries the
// visitor's theme. Same order as useDarkMode: saved choice, then system setting.
export const themeScript = `(function () {
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var dark = saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
})();`;
