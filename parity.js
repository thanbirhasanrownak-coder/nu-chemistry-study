/* parity.js — personal-site parity: reading settings (theme incl.
   eye-comfort, note font size, line spacing) + all-tools menu drawer. */
(function () {
  'use strict';
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var settings = lsGet('nucs_reading', { theme: '', font: 100, lh: 1.85 });
  function applyReading() {
    var root = document.documentElement;
    if (settings.theme === 'eye') {
      root.dataset.theme = 'light'; root.classList.add('eye-comfort');
    } else {
      root.classList.remove('eye-comfort');
      if (settings.theme === 'dark' || settings.theme === 'light') root.dataset.theme = settings.theme;
      else if (settings.theme === 'system')
        root.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    settings.font = Math.max(80, Math.min(160, settings.font || 100));
    root.style.setProperty('--read-scale', (settings.font / 100).toFixed(2));
    root.style.setProperty('--note-font', (1.06 * settings.font / 100).toFixed(3) + 'rem');
    lsSet('nucs_fontsize', settings.font);
    root.style.setProperty('--note-lh', settings.lh);
    if (window.redrawCanvases) window.redrawCanvases();
    var tg = document.getElementById('themeToggle');
    if (tg) tg.setAttribute('aria-pressed', root.dataset.theme === 'dark' ? 'true' : 'false');
  }

  var VIEWS = [
    ['courses', '📚 কোর্সসমূহ'], ['flashcards', '🃏 ফ্ল্যাশকার্ড'], ['lab', '🧪 ভার্চুয়াল ল্যাব'],
    ['sims', '📈 সিমুলেটর'], ['periodic', '⚛️ পর্যায় সারণি'], ['tests', '📝 মডেল টেস্ট'],
    ['study', '💬 প্রশ্ন ব্যাংক ও Alexa'], ['tools', '🧰 স্টাডি টুলস'], ['planner', '📅 আমার পড়া']
  ];
  function drawerHTML() {
    return '<div class="parity-drawer" id="parityDrawer" hidden>' +
      '<div class="parity-sheet" role="dialog" aria-label="সব টুলস ও পড়ার সেটিংস">' +
      '<div class="parity-head"><b>🧰 সব টুলস</b>' +
      '<button type="button" class="parity-close" aria-label="বন্ধ করুন">✕</button></div>' +
      '<input type="search" id="paritySearch" placeholder="খুঁজুন… যেমন: ভাইভা, ল্যাব, টুলস" aria-label="টুল খুঁজুন">' +
      '<div class="parity-list">' + VIEWS.map(function (v) {
        return '<button type="button" class="parity-item" data-view="' + v[0] + '">' + v[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="parity-head"><b>📖 পড়ার সেটিংস</b></div>' +
      '<div class="parity-row"><span>থিম</span><span class="parity-pills" id="parityTheme">' +
      [['system', 'সিস্টেম'], ['light', 'হালকা'], ['dark', 'ডার্ক'], ['eye', 'চোখ-আরাম']].map(function (t) {
        return '<button type="button" data-theme="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</span></div>' +
      '<div class="parity-row"><span>নোটের হরফ</span><span class="parity-pills">' +
      '<button type="button" id="parityFontMinus">অ−</button>' +
      '<span id="parityFontVal"></span>' +
      '<button type="button" id="parityFontPlus">অ+</button></span></div>' +
      '<div class="parity-row"><span>লাইনের ফাঁক</span><span class="parity-pills" id="parityLh">' +
      [[1.6, 'কম'], [1.85, 'স্বাভাবিক'], [2.15, 'বেশি']].map(function (t) {
        return '<button type="button" data-lh="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</span></div>' +
      '<p class="parity-preview">পূর্বদর্শন: বাফার দ্রবণে অল্প অম্ল বা ক্ষার যোগ করলেও pH প্রায় স্থির থাকে।</p>' +
      '</div></div>';
  }
  function paintSettings() {
    document.querySelectorAll('#parityTheme button').forEach(function (b) {
      b.classList.toggle('parity-on', (settings.theme || 'system') === b.dataset.theme);
    });
    document.querySelectorAll('#parityLh button').forEach(function (b) {
      b.classList.toggle('parity-on', Math.abs(settings.lh - parseFloat(b.dataset.lh)) < 0.01);
    });
    var fv = document.getElementById('parityFontVal');
    if (fv) fv.textContent = String(settings.font).replace(/[\u09E6-\u09EF]/g, function (d) { return String(d.charCodeAt(0)-0x09E6); }) + '%';
  }
  function init() {
    var bar = document.querySelector('.topbar');
    if (!bar || document.getElementById('parityBtn')) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.id = 'parityBtn'; btn.className = 'theme-toggle tb-tools';
    btn.innerHTML = '<span aria-hidden="true">🧰</span><span class="tb-tools-label">সব টুলস</span>';
    btn.setAttribute('aria-label', 'সব টুলস');
    btn.title = 'সব টুলস';
    var aa = document.createElement('button');
    aa.type = 'button'; aa.id = 'aaBtn'; aa.className = 'theme-toggle tb-aa';
    aa.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" focusable="false"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>';
    aa.setAttribute('aria-label', 'পড়ার সেটিংস (হরফ, থিম, লাইনের ফাঁক)');
    aa.title = 'পড়ার সেটিংস';
    var themeEl = document.getElementById('themeToggle');
    bar.insertBefore(btn, themeEl);
    bar.insertBefore(aa, themeEl);
    document.body.insertAdjacentHTML('beforeend', drawerHTML());
    var drawer = document.getElementById('parityDrawer');
    btn.addEventListener('click', function () { drawer.hidden = false; paintSettings();
      var ps = document.getElementById('paritySearch'); if (ps) ps.focus(); });
    aa.addEventListener('click', function () { drawer.hidden = false; paintSettings();
      var sheet = drawer.querySelector('.parity-sheet');
      var heads = drawer.querySelectorAll('.parity-head');
      if (sheet && heads[1]) sheet.scrollTop = heads[1].offsetTop - 12;
      var fp = document.getElementById('parityFontPlus'); if (fp) fp.focus(); });
    window.openReadingSettings = function () { aa.click(); };
    window.openAllTools = function () { btn.click(); };
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) drawer.hidden = true;
    });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer || e.target.closest('.parity-close')) drawer.hidden = true;
      var item = e.target.closest('.parity-item');
      if (item) {
        drawer.hidden = true;
        var tab = document.querySelector('.tab[data-view="' + item.dataset.view + '"]');
        if (tab) tab.click();
      }
    });
    document.getElementById('paritySearch').addEventListener('input', function (e) {
      var q = e.target.value.trim();
      document.querySelectorAll('.parity-item').forEach(function (it) {
        it.style.display = !q || it.textContent.indexOf(q) >= 0 ? '' : 'none';
      });
    });
    document.querySelectorAll('#parityTheme button').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.theme = b.dataset.theme; lsSet('nucs_reading', settings);
        try { localStorage.setItem('nucs_theme', settings.theme === 'eye' ? 'light' : settings.theme); } catch (e) {}
        applyReading(); paintSettings();
      });
    });
    document.querySelectorAll('#parityLh button').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.lh = parseFloat(b.dataset.lh); lsSet('nucs_reading', settings);
        applyReading(); paintSettings();
      });
    });
    document.getElementById('parityFontMinus').addEventListener('click', function () {
      settings.font = Math.max(80, settings.font - 10); lsSet('nucs_reading', settings);
      applyReading(); paintSettings();
    });
    document.getElementById('parityFontPlus').addEventListener('click', function () {
      settings.font = Math.min(160, settings.font + 10); lsSet('nucs_reading', settings);
      applyReading(); paintSettings();
    });
    applyReading();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
