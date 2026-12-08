(function () {
  try {
    var raw = localStorage.getItem('splice_v18_prefs');
    if (!raw) return;
    var p = JSON.parse(raw);
    if (p.theme === 'daylight') document.documentElement.dataset.theme = 'daylight';
    if (p.easyView) document.documentElement.dataset.easyView = 'true';
    if (p.lang === 'ar') {
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    }
  } catch (e) {}
})();