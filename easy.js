/* NU Chemistry Study — ease-of-use layer (v29)
   আজ কী পড়ব flow, mobile bottom nav, global search (chapters+tools+
   simulators), first-time guide, share deep links, install prompt.
   Loaded with defer after app.js; uses its globals (showChapter,
   openView, loadAll, COURSE_META, weakTopics, lsGet/lsSet, esc, bn). */
(function () {
  'use strict';
  var escF = window.esc || function (s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var bnF = window.bn || function (n) { return String(n).replace(/[\u09E6-\u09EF]/g, function (d) { return String(d.charCodeAt(0)-0x09E6); }); };
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  window.easyToast = toast;
  function toast(msg) {
    var t = document.getElementById('easyToast');
    if (!t) { t = document.createElement('div'); t.id = 'easyToast'; t.className = 'easy-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* ---------- Tool / simulator registry for global search ---------- */
  var TOOLS = [
    ['units', 'একক রূপান্তর', 'একক বদলানো', 'unit gram litre atm'],
    ['conc', 'ঘনমাত্রা ক্যালকুলেটর', 'দ্রবণ কত ঘন', 'molarity dilution ppm'],
    ['stoich', 'স্টয়কিওমেট্রি ও ফলন', 'পরিমাণের হিসাব', 'stoichiometry yield limiting'],
    ['molarmass', 'মোলার ভর ও সংযুক্তি', 'সংকেতের ভর', 'molar mass'],
    ['sigfig', 'সার্থক অঙ্ক ও লগ', 'অঙ্কের নিয়ম', 'significant log'],
    ['gas', 'গ্যাসের সূত্র', 'PV=nRT হিসাব', 'gas boyle charles'],
    ['ph', 'pH ও বাফার', 'অম্ল-ক্ষারের হিসাব', 'ph buffer ka'],
    ['equil', 'সাম্য ধ্রুবক Kc/Kp', 'সাম্যের হিসাব', 'equilibrium kc kp'],
    ['kinetics', 'বিক্রিয়ার গতিবিদ্যা', 'হার ও অর্ধায়ু', 'kinetics half life'],
    ['thermo', 'তাপ রসায়ন', 'তাপের হিসাব', 'hess gibbs enthalpy'],
    ['electro', 'তড়িৎ রসায়ন', 'কোষের ভোল্টেজ', 'nernst faraday cell'],
    ['atomic', 'পারমাণবিক গঠন', 'ইলেকট্রন বিন্যাস', 'electron configuration quantum'],
    ['balancer', 'সমীকরণ ব্যালান্সার', 'সমীকরণ মেলানো', 'balance equation'],
    ['formulas', 'সূত্রের শিট', 'সব সূত্র এক জায়গায়', 'formula sheet'],
    ['reference', 'রেফারেন্স কার্ড', 'আয়ন, দ্রাব্যতা, শিখা', 'ion solubility flame'],
    ['element', 'মৌল খুঁজুন', 'মৌলের তথ্য', 'element periodic'],
    ['oxidation', 'জারণ সংখ্যা নির্ণায়ক', 'জারণ সংখ্যা বের করা', 'oxidation kmno4'],
    ['empirical', 'স্থূল সংকেত ও শতকরা সংযুক্তি', 'শতকরা থেকে সংকেত', 'empirical formula'],
    ['organicmap', 'জৈব বিক্রিয়া মানচিত্র', 'রূপান্তর এক নজরে', 'organic reaction'],
    ['symbolquiz', 'মৌলের প্রতীক কুইজ', '60 সেকেন্ডের গেম', 'symbol quiz'],
    ['ionquiz', 'আয়ন ও আধান কুইজ', 'আধান মেলানো গেম', 'ion quiz'],
    ['drill', 'দ্রুত হিসাব ড্রিল', 'ঝটপট হিসাব অনুশীলনী', 'drill practice']
  ];
  var PLACES = [
    ['sim:ph', '🧪 pH ও বাফার সিমুলেটর', 'ছবি দেখে বোঝো', 'buffer simulator'],
    ['sim:gas', '🎈 গ্যাসের সূত্র সিমুলেটর', 'ছবি দেখে বোঝো', 'gas simulator piston'],
    ['sim:cell', '🔋 ড্যানিয়েল কোষ', 'ছবি দেখে বোঝো', 'daniell cell electrochemical'],
    ['sim:mol', '⚛️ অণু ল্যাব ও VSEPR', 'ছবি দেখে বোঝো', 'molecule vsepr shape'],
    ['sim:crystal', '💎 স্ফটিক গঠন', 'ছবি দেখে বোঝো', 'crystal nacl lattice'],
    ['sim:balance', '⚖️ সমীকরণ ব্যালান্সার (সিমুলেটর)', 'ছবি দেখে বোঝো', 'balance'],
    ['lab:titration', '💧 টাইট্রেশন ল্যাব', 'হাতে-কলমে অনুশীলন', 'titration burette'],
    ['lab:mixing', '🧪 বিকারক মেশানো', 'হাতে-কলমে অনুশীলন', 'reagent mixing'],
    ['lab:unknown', '🔎 অজ্ঞাত লবণ শনাক্তকরণ', 'হাতে-কলমে অনুশীলন', 'unknown salt'],
    ['lab:catalogue', '📋 প্র্যাকটিক্যাল ক্যাটালগ', 'হাতে-কলমে অনুশীলন', 'practical catalogue'],
    ['view:periodic', '⚛️ পর্যায় সারণি', '118 মৌল, 3D পরমাণু', 'periodic table element'],
    ['view:flashcards', '🃏 ফ্ল্যাশকার্ড', 'মুখস্থ করো', 'flashcard revision'],
    ['view:tests', '📝 মডেল টেস্ট', 'পরীক্ষা দাও', 'model test exam mcq'],
    ['view:study', '💬 প্রশ্ন ব্যাংক ও Alexa', 'পরীক্ষা দাও', 'question bank alexa viva'],
    ['view:planner', '📅 আমার পড়া', 'রুটিন, স্ট্রিক, দুর্বল অধ্যায়', 'planner routine streak'],
    ['view:tools', '🧰 স্টাডি টুলস', 'সব হিসাবের টুল', 'tools calculator']
  ];

  /* ---------- Deep links: #chapter=i.j #tool=id #sim=name ... ---------- */
  function routeHash() {
    try {
      var e = navEntries[navPos]; if (!e) return '';
      var k = e.key, m;
      if (k === 'home') return '';
      if ((m = k.match(/^chapter:(\d+):(\d+)$/))) return '#chapter=' + m[1] + '.' + m[2];
      if ((m = k.match(/^course:(\d+)$/))) return '#course=' + m[1];
      if ((m = k.match(/^tool:(.+)$/))) return '#tool=' + m[1];
      if ((m = k.match(/^sims:(.+)$/))) return '#sim=' + m[1];
      if ((m = k.match(/^lab:(titration|mixing|unknown|calc|notebook|catalogue)$/))) return '#lab=' + m[1];
      if ((m = k.match(/^view:(.+)$/))) return '#view=' + m[1];
      if ((m = k.match(/^periodic:el:(\d+)$/))) return '#periodic=' + m[1];
      if ((m = k.match(/^tests:exam:(.+)$/))) return '#test=' + m[1];
      if (k === 'tests:quiz') return '#test=quiz';
      if (k === 'tests:viva') return '#test=viva';
      if (k === 'tests:srs') return '#test=srs';
      if (k === 'flashcards') return '#view=flashcards';
    } catch (err) {}
    return '';
  }
  window.easyShare = function () {
    var url = location.origin + location.pathname + routeHash();
    var title = 'NU Chemistry Study';
    try { var e = navEntries[navPos]; if (e && e.label) title = e.label + ' · NU Chemistry Study'; } catch (err) {}
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        function () { toast('🔗 লিংক কপি হয়েছে — বন্ধুকে পাঠান, সরাসরি এই পেজেই পৌঁছাবে।'); },
        function () { toast(url); });
    } else { toast(url); }
  };
  var routeBusy = false;
  function openRoute(hash) {
    var m;
    if (!hash || /#challenge=/.test(hash) || routeBusy) return false;
    function go(fn) { routeBusy = true; Promise.resolve().then(fn).catch(function () {}).then(function () { routeBusy = false; }); return true; }
    if ((m = hash.match(/^#chapter=(\d+)\.(\d+)$/))) { var i = +m[1], j = +m[2]; return go(function () { return showChapter(i, j); }); }
    if ((m = hash.match(/^#course=(\d+)$/))) { var ci = +m[1]; return go(function () { return showCourse(ci); }); }
    if ((m = hash.match(/^#tool=([\w-]+)$/))) { var id = m[1]; return go(function () {
      return loadScript('tools.js?v=38').then(function () { showTools(); toolOpen(id); }); }); }
    if ((m = hash.match(/^#sim=([\w-]+)$/))) { var s = m[1]; return go(function () {
      return openView('sims').then(function () { if (typeof simSetTab === 'function') simSetTab(s); }); }); }
    if ((m = hash.match(/^#lab=([\w-]+)$/))) { var l = m[1]; return go(function () {
      return openView('lab').then(function () { if (typeof labShowSection === 'function') labShowSection(l); }); }); }
    if ((m = hash.match(/^#periodic=(\d+)$/))) { var z = +m[1]; return go(function () {
      return openView('periodic').then(function () { if (typeof perSelect === 'function') perSelect(z); }); }); }
    if ((m = hash.match(/^#test=([\w-]+)$/))) { var t = m[1]; return go(function () {
      return openView('tests').then(function () {
        if (t === 'quiz' && typeof tstStartQuiz === 'function') tstStartQuiz();
        else if (t === 'viva' && typeof tstStartViva === 'function') tstStartViva();
        else if (t === 'srs' && typeof tstStartSrs === 'function') tstStartSrs();
        else if (typeof tstStartExam === 'function') tstStartExam(t);
      }); }); }
    if ((m = hash.match(/^#view=([\w-]+)$/))) { var v = m[1]; return go(function () { return openView(v); }); }
    return false;
  }
  window.addEventListener('hashchange', function () { openRoute(location.hash); });

  /* ---------- আজ কী পড়ব flow ---------- */
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function pickChapterSync() {
    var recent = lsGet('nucs_recent', []), prog = lsGet('nucs_readprog', {}), done = lsGet('nucs_done_chapters', {});
    for (var k = 0; k < recent.length; k++) {
      var r = recent[k];
      if (r && !done[r.i + '-' + r.j] && (prog[r.i + ':' + r.j] || 0) < 80)
        return { i: r.i, j: r.j, title: r.title, course: r.course, why: 'আগের পড়া শেষ করুন' };
    }
    /* Deterministic chapter of the day across all 91 chapters. */
    var total = COURSE_META.reduce(function (a, c) { return a + c.chapters; }, 0);
    var d = new Date(), start = new Date(d.getFullYear(), 0, 0);
    var n = Math.floor((d - start) / 86400000) % total, i = 0;
    while (n >= COURSE_META[i].chapters) { n -= COURSE_META[i].chapters; i++; }
    return { i: i, j: n, title: '', course: COURSE_META[i].title, why: 'আজকের অধ্যায়' };
  }
  function flowState() { var f = lsGet('nucs_todayflow', null); return (f && f.date === todayKey()) ? f : null; }
  function paintFlowPill() {
    var f = flowState(), pill = document.getElementById('easyFlowPill');
    if (!f || f.step > 3) { if (pill) pill.remove(); return; }
    if (!pill) {
      pill = document.createElement('div'); pill.id = 'easyFlowPill'; pill.className = 'easy-flow-pill';
      document.body.appendChild(pill);
    }
    var labels = ['', 'অধ্যায় পড়া শেষ? এবার ফ্ল্যাশকার্ড', 'কার্ড শেষ? এবার ছোট কুইজ', 'আজকের পড়া শেষ! 🎉'];
    var btns = ['', 'ধাপ 2: ফ্ল্যাশকার্ড →', 'ধাপ 3: কুইজ →', 'শেষ করুন ✓'];
    pill.innerHTML = '<span class="easy-flow-dots" aria-hidden="true">' +
      [1, 2, 3].map(function (s) { return '<i class="' + (s < f.step ? 'done' : s === f.step ? 'on' : '') + '"></i>'; }).join('') +
      '</span><span class="easy-flow-label">' + labels[f.step] + '</span>' +
      '<button type="button" class="easy-flow-next" onclick="easyFlowNext()">' + btns[f.step] + '</button>' +
      '<button type="button" class="easy-flow-x" aria-label="আজকের ফ্লো বন্ধ করুন" onclick="easyFlowStop()">✕</button>';
  }
  window.easyFlowStop = function () { lsSet('nucs_todayflow', null); paintFlowPill(); paintTodayCard(); };
  window.easyFlowNext = function () {
    var f = flowState(); if (!f) return;
    if (f.step === 1) {
      f.step = 2; lsSet('nucs_todayflow', f); paintFlowPill();
      loadAll().then(function () {
        try { deckCourse = DATA[f.i].course.title; } catch (e) {}
        showFlashcards();
      }).catch(function () { showFlashcards(); });
    } else if (f.step === 2) {
      f.step = 3; lsSet('nucs_todayflow', f); paintFlowPill();
      openView('tests').then(function () { if (typeof tstStartQuiz === 'function') tstStartQuiz(); });
    } else {
      lsSet('nucs_todayflow', { date: todayKey(), step: 4, i: f.i, j: f.j });
      paintFlowPill(); paintTodayCard();
      toast('🎉 আজকের পড়া শেষ! স্ট্রিক ধরে রাখতে কাল আবার আসুন।');
      if (typeof ensureFeatures === 'function') ensureFeatures().then(function () {
        if (typeof featAward === 'function') featAward(10, 'todayflow-' + todayKey());
      });
    }
  };
  window.easyTodayStart = function () {
    var pick = pickChapterSync();
    /* Weak chapter wins when we can resolve it. */
    var weak = (typeof weakTopics === 'function') ? weakTopics() : [];
    function begin(i, j) {
      lsSet('nucs_todayflow', { date: todayKey(), step: 1, i: i, j: j });
      paintFlowPill(); paintTodayCard();
      showChapter(i, j);
    }
    if (weak.length) {
      loadAll().then(function () {
        for (var i = 0; i < DATA.length; i++) {
          var j = DATA[i].chapters.findIndex(function (ch) { return ch.title === weak[0].title; });
          if (j >= 0) { begin(i, j); return; }
        }
        begin(pick.i, pick.j);
      }).catch(function () { begin(pick.i, pick.j); });
    } else begin(pick.i, pick.j);
  };
  function todayCardHTML() {
    var f = flowState(), pick = pickChapterSync();
    var weak = (typeof weakTopics === 'function') ? weakTopics() : [];
    var what = weak.length ? ('দুর্বল অধ্যায়: ' + weak[0].title)
      : pick.title ? (pick.why + ': ' + pick.title) : (pick.why + ' · ' + pick.course);
    var doneToday = f && f.step > 3;
    var doneMap = lsGet('nucs_done_chapters', {});
    var doneN = Object.keys(doneMap).filter(function (k) { return doneMap[k]; }).length;
    var pct = Math.min(100, Math.round(doneN / 91 * 100));
    var ring = '<div class="easy-ring" role="img" aria-label="91টি অধ্যায়ের মধ্যে ' +
      bnF(doneN) + 'টি শেষ, ' + bnF(pct) + ' শতাংশ" style="--pct:' + pct + '">' +
      '<span><b>' + bnF(pct) + '%</b><small>' + bnF(doneN) + '/91 অধ্যায়</small></span></div>';
    return '<div class="panel easy-today" id="easyToday">' + ring +
      '<div class="easy-today-text"><h3>🌅 আজ কী পড়ব?</h3>' +
      '<p>' + escF(what) + '</p>' +
      '<p class="meta">এক চাপেই শুরু: 1) অধ্যায় পড়ুন → 2) ফ্ল্যাশকার্ড → 3) ছোট কুইজ। ভাবতে হবে না কোথা থেকে শুরু করবেন।</p></div>' +
      (doneToday
        ? '<button type="button" class="easy-big-btn" onclick="easyTodayStart()">আবার পড়ুন ↻</button><p class="meta easy-done-note">✅ আজকের পড়া শেষ হয়েছে</p>'
        : '<button type="button" class="easy-big-btn" onclick="easyTodayStart()">▶ আজকের পড়া শুরু করুন</button>') +
      '<div class="easy-today-actions">' +
      '<button type="button" class="easy-chip-btn" id="easyInstallBtn" onclick="easyInstall()">📲 অ্যাপ ইনস্টল করুন</button>' +
      '<button type="button" class="easy-chip-btn" onclick="easyGuide(true)">❓ কীভাবে ব্যবহার করব</button>' +
      '<button type="button" class="easy-chip-btn" onclick="easySearchOpen()">🔍 সবকিছু খুঁজুন</button>' +
      '</div></div>';
  }
  function paintTodayCard() {
    var old = document.getElementById('easyToday');
    if (old) old.outerHTML = todayCardHTML();
  }
  function injectHomeExtras() {
    var app = document.getElementById('app');
    if (!app || document.getElementById('easyToday')) return;
    if (!document.getElementById('homeBanner')) return; /* home only */
    /* Below the course list, never at the top: entry must be the
       hero/search/tabs/courses exactly like before. */
    app.insertAdjacentHTML('beforeend', todayCardHTML());
  }

  /* ---------- Install / PWA ---------- */
  var installPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installPrompt = e; });
  window.easyInstall = function () {
    if (window.matchMedia('(display-mode: standalone)').matches) { toast('✅ অ্যাপ ইতিমধ্যে ইনস্টল করা আছে।'); return; }
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.then(function (r) {
        if (r && r.outcome === 'accepted') toast('🎉 ইনস্টল হচ্ছে — এখন অফলাইনেও পড়তে পারবেন।');
        installPrompt = null;
      }).catch(function () {});
      return;
    }
    showSheet('📲 অ্যাপ ইনস্টল করুন',
      '<p>ইনস্টল করলে সাইটটা অ্যাপের মতো খুলবে আর <b>ইন্টারনেট ছাড়াও</b> চলবে।</p>' +
      '<ol class="easy-steps"><li><b>Android / Chrome:</b> ব্রাউজারের ⋮ মেনু → “Install app” বা “Add to Home screen” চাপুন।</li>' +
      '<li><b>iPhone / Safari:</b> নিচের শেয়ার বোতাম → “Add to Home Screen” চাপুন।</li>' +
      '<li><b>কম্পিউটার:</b> ঠিকানা বারের ডান পাশের ইনস্টল আইকনে চাপুন।</li></ol>');
  };

  /* ---------- Generic sheet (guide / install help) ---------- */
  function showSheet(title, bodyHTML) {
    closeSheet();
    var wrap = document.createElement('div');
    wrap.id = 'easySheet'; wrap.className = 'easy-sheet-wrap';
    wrap.innerHTML = '<div class="easy-sheet" role="dialog" aria-modal="true" aria-label="' + escF(title) + '">' +
      '<div class="easy-sheet-head"><b>' + title + '</b>' +
      '<button type="button" class="easy-x" aria-label="বন্ধ করুন" onclick="easySheetClose()">✕</button></div>' +
      bodyHTML + '</div>';
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeSheet(); });
    document.body.appendChild(wrap);
    var x = wrap.querySelector('.easy-x'); if (x) x.focus({ preventScroll: true });
  }
  function closeSheet() { var s = document.getElementById('easySheet'); if (s) s.remove(); }
  window.easySheetClose = closeSheet;
  window.easyGuide = function (force) {
    if (!force && lsGet('nucs_guide_seen', false)) return;
    showSheet('👋 স্বাগতম! 3 ধাপে শুরু করুন',
      '<ol class="easy-steps">' +
      '<li><b>📚 নোট পড়ুন:</b> কোর্স বেছে অধ্যায়ে যান। হোমের একদম নিচে “আজ কী পড়ব” কার্ড থেকেও আজকের অধ্যায় খুলবে।</li>' +
      '<li><b>🧪 ছবি দেখে বোঝো:</b> সিমুলেটর আর ভার্চুয়াল ল্যাবে অ্যানিমেশন দেখে ধারণা পরিষ্কার করুন, হিসাবের জন্য স্টাডি টুলস।</li>' +
      '<li><b>📝 পরীক্ষা দাও:</b> ফ্ল্যাশকার্ডে মুখস্থ করুন, মডেল টেস্টে নিজেকে যাচাই করুন। ভুলগুলো “আমার পড়া”তে জমা থাকবে।</li></ol>' +
      '<p class="meta">উপরে 🔍 চাপলে অধ্যায়, টুল, সিমুলেটর — সব একসঙ্গে খুঁজতে পারবেন। ফোনে নিচের মেনু দিয়েও সহজে ঘুরতে পারবেন।</p>' +
      '<button type="button" class="easy-big-btn" onclick="easyGuideDone()">বুঝেছি, শুরু করি ▶</button>');
  };
  window.easyGuideDone = function () { lsSet('nucs_guide_seen', true); closeSheet(); };

  /* ---------- Global search overlay ---------- */
  var searchDataReady = false;
  window.easySearchOpen = function () {
    closeSheet();
    var wrap = document.createElement('div');
    wrap.id = 'easySheet'; wrap.className = 'easy-sheet-wrap easy-search-wrap';
    wrap.innerHTML = '<div class="easy-sheet easy-search-sheet" role="dialog" aria-modal="true" aria-label="সবকিছু খুঁজুন">' +
      '<div class="easy-sheet-head"><b>🔍 সবকিছু খুঁজুন</b>' +
      '<button type="button" class="easy-x" aria-label="বন্ধ করুন" onclick="easySheetClose()">✕</button></div>' +
      '<input type="search" id="easySearchInput" placeholder="যেমন: বাফার, pH, টাইট্রেশন, ফলন, ড্যানিয়েল…" autocomplete="off" aria-label="খুঁজুন">' +
      '<div id="easySearchOut"><p class="meta">অধ্যায়, টুল আর সিমুলেটর — সব একসঙ্গে খোঁজা হবে।</p></div></div>';
    wrap.addEventListener('click', function (e) { if (e.target === wrap) closeSheet(); });
    document.body.appendChild(wrap);
    var input = document.getElementById('easySearchInput');
    input.focus();
    if (!searchDataReady && typeof loadAll === 'function')
      loadAll().then(function () { searchDataReady = true; paintSearch(input.value); }).catch(function () {});
    else searchDataReady = true;
    input.addEventListener('input', function () { paintSearch(input.value); });
    input.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(
        document.querySelectorAll('#easySearchOut .easy-result'));
      var idx = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && items.length) { e.preventDefault(); (items[idx + 1] || items[0]).focus(); }
      else if (e.key === 'ArrowUp' && items.length) { e.preventDefault(); (items[idx - 1] || items[items.length - 1]).focus(); }
      else if (e.key === 'Enter' && items.length && document.activeElement === input) {
        e.preventDefault(); items[0].click();
      }
    });
    wrap.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.easy-result')) {
        var q = input.value.trim();
        if (q.length >= 2) {
          var rec = lsGet('nucs_recent_search', []).filter(function (x) { return x !== q; });
          rec.unshift(q); lsSet('nucs_recent_search', rec.slice(0, 6));
        }
      }
    });
  };
  function paintSearch(qRaw) {
    var out = document.getElementById('easySearchOut'); if (!out) return;
    var q = String(qRaw || '').trim().toLowerCase();
    if (q.length < 2) {
      var recent = lsGet('nucs_recent', []).slice(0, 4);
      var recQ = lsGet('nucs_recent_search', []);
      out.innerHTML = '<p class="meta">কমপক্ষে 2টি অক্ষর লিখুন। <kbd>↑</kbd><kbd>↓</kbd> দিয়ে বেছে <kbd>Enter</kbd> চাপুন।</p>' +
        (recQ.length ? '<h4 class="easy-group">🔎 সাম্প্রতিক খোঁজ</h4><div class="easy-recent-q">' +
          recQ.map(function (q) {
            return '<button type="button" class="easy-chip-btn" onclick="easySearchAgain(this)" data-q="' +
              escF(q) + '">' + escF(q) + '</button>';
          }).join('') + '</div>' : '') + (recent.length
        ? '<h4 class="easy-group">🕘 সম্প্রতি দেখা অধ্যায়</h4>' + recent.map(function (r) {
            return '<button type="button" class="easy-result" onclick="easySheetClose();showChapter(' + r.i + ',' + r.j + ')"><b>' +
              escF(r.title) + '</b><span>' + escF(r.course) + '</span></button>';
          }).join('')
        : '');
      return;
    }
    function hit(s) { return String(s || '').toLowerCase().indexOf(q) >= 0; }
    var chapters = [];
    if (typeof DATA !== 'undefined' && Array.isArray(DATA))
      DATA.forEach(function (c, i) { (c.chapters || []).forEach(function (ch, j) {
        if (hit(ch.title) || hit(ch.summary)) chapters.push({ i: i, j: j, title: ch.title, course: c.course.title });
      }); });
    var tools = TOOLS.filter(function (t) { return hit(t[1]) || hit(t[2]) || hit(t[3]); });
    var places = PLACES.filter(function (p) { return hit(p[1]) || hit(p[2]) || hit(p[3]); });
    function group(label, items) {
      return items.length ? '<h4 class="easy-group">' + label + '</h4>' + items.join('') : '';
    }
    var html =
      group('📚 অধ্যায়', chapters.slice(0, 8).map(function (c) {
        return '<button type="button" class="easy-result" onclick="easySheetClose();showChapter(' + c.i + ',' + c.j + ')"><b>' +
          escF(c.title) + '</b><span>' + escF(c.course) + '</span></button>';
      })) +
      group('🧰 টুল', tools.slice(0, 8).map(function (t) {
        return '<button type="button" class="easy-result" onclick="easySheetClose();easyOpenTool(\'' + t[0] + '\')"><b>' +
          escF(t[1]) + '</b><span>' + escF(t[2]) + '</span></button>';
      })) +
      group('🧪 সিমুলেটর ও ল্যাব', places.slice(0, 8).map(function (p) {
        return '<button type="button" class="easy-result" onclick="easySheetClose();easyOpenPlace(\'' + p[0] + '\')"><b>' +
          escF(p[1]) + '</b><span>' + escF(p[2]) + '</span></button>';
      }));
    out.innerHTML = html || '<p class="empty">কিছু পাওয়া যায়নি। অন্য শব্দে চেষ্টা করুন।</p>';
  }
  window.easySearchAgain = function (btn) {
    var input = document.getElementById('easySearchInput');
    if (input) { input.value = btn.dataset.q; paintSearch(input.value); input.focus(); }
  };
  window.easyOpenTool = function (id) {
    loadScript('tools.js?v=38').then(function () { showTools(); toolOpen(id); }).catch(function () {});
  };
  window.easyOpenPlace = function (key) {
    var parts = key.split(':'), kind = parts[0], name = parts[1];
    if (kind === 'sim') openView('sims').then(function () { if (typeof simSetTab === 'function') simSetTab(name); });
    else if (kind === 'lab') openView('lab').then(function () { if (typeof labShowSection === 'function') labShowSection(name); });
    else openView(name);
  };

  /* ---------- Tools hub: job shortcuts ---------- */
  function injectToolJobs() {
    var hero = document.querySelector('.th-hero');
    if (!hero || document.getElementById('easyJobs')) return;
    var jobs = document.createElement('div');
    jobs.id = 'easyJobs'; jobs.className = 'easy-jobs';
    jobs.innerHTML = '<span class="easy-jobs-label">কী করতে চান?</span>' +
      '<button type="button" onclick="toolSetCat(\'calc\')">🧮 হিসাব করো</button>' +
      '<button type="button" onclick="easyOpenPlace(\'view:sims\')">📈 ছবি দেখে বোঝো</button>' +
      '<button type="button" onclick="easyOpenPlace(\'view:flashcards\')">🃏 মুখস্থ করো</button>' +
      '<button type="button" onclick="easyOpenPlace(\'view:tests\')">📝 পরীক্ষা দাও</button>';
    hero.insertAdjacentElement('afterend', jobs);
  }

  /* ---------- Mobile bottom navigation ---------- */
  var BNAV = [
    ['home', '🏠', 'হোম'], ['courses', '📚', 'কোর্স'], ['lab', '🧪', 'ল্যাব'],
    ['tests', '📝', 'টেস্ট'], ['planner', '📅', 'আমার পড়া']
  ];
  function bnavActiveKey() {
    var key = '', view = '';
    try { key = navEntries[navPos].key; } catch (e) {}
    try { view = currentView; } catch (e) {}
    if (key === 'home') return 'home';
    if (view === 'lab' || view === 'sims' || view === 'periodic') return 'lab';
    if (view === 'tests' || view === 'study' || view === 'flashcards') return 'tests';
    if (view === 'planner' || view === 'tools') return 'planner';
    return 'courses';
  }
  function paintBnav() {
    var nav = document.getElementById('easyBnav'); if (!nav) return;
    var active = bnavActiveKey();
    nav.querySelectorAll('button').forEach(function (b) {
      var on = b.dataset.key === active;
      b.classList.toggle('active', on);
      b.setAttribute('aria-current', on ? 'page' : 'false');
    });
  }
  window.easyBnavGo = function (key) {
    if (key === 'home') {
      if (typeof navHome === 'function') navHome();
      else if (typeof showCourses === 'function') { showCourses(); window.scrollTo(0, 0); }
      else window.location.href = window.location.pathname;
    }
    else openView(key);
    setTimeout(paintBnav, 60);
  };
  function injectBnav() {
    if (document.getElementById('easyBnav')) return;
    var nav = document.createElement('nav');
    nav.id = 'easyBnav'; nav.className = 'easy-bnav'; nav.setAttribute('aria-label', 'নিচের মেনু');
    nav.innerHTML = BNAV.map(function (b) {
      return '<button type="button" data-key="' + b[0] + '" onclick="easyBnavGo(\'' + b[0] + '\')">' +
        '<span class="easy-bnav-icon" aria-hidden="true">' + b[1] + '</span><span>' + b[2] + '</span></button>';
    }).join('');
    document.body.appendChild(nav);
    paintBnav();
  }

  /* ---------- Top bar: search + share buttons ---------- */
  function injectTopbar() {
    var bar = document.querySelector('.topbar');
    if (!bar || document.getElementById('easySearchBtn')) return;
    var theme = document.getElementById('themeToggle');
    function mk(id, label, aria, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.id = id; b.className = 'theme-toggle easy-top-btn';
      b.innerHTML = label; b.setAttribute('aria-label', aria);
      b.addEventListener('click', fn);
      bar.insertBefore(b, theme);
      return b;
    }
    mk('easySearchBtn', '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><span class="easy-top-label"> খুঁজুন</span>', 'সবকিছু খুঁজুন', function () { easySearchOpen(); });
    mk('easyShareBtn', '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg><span class="easy-top-label"> শেয়ার</span>', 'এই পেজের লিংক শেয়ার করুন', function () { easyShare(); });
  }

  /* ---------- Overflow (⋯) menu: secondary actions on small screens ---------- */
  function injectOverflow() {
    var bar = document.querySelector('.topbar');
    if (!bar || document.getElementById('easyOverflowBtn')) return;
    var wrap = document.createElement('div');
    wrap.className = 'tb-overflow-wrap';
    wrap.innerHTML =
      '<button type="button" id="easyOverflowBtn" class="theme-toggle tb-overflow" ' +
      'aria-haspopup="menu" aria-expanded="false" aria-label="আরও অপশন">⋯</button>' +
      '<div id="easyOverflowMenu" class="tb-menu" role="menu" hidden>' +
      '<button type="button" role="menuitem" data-act="tools">🧰 সব টুলস</button>' +
      '<button type="button" role="menuitem" data-act="aa">🎚️ পড়ার সেটিংস</button>' +
      '<button type="button" role="menuitem" data-act="search">🔍 সবকিছু খুঁজুন</button>' +
      '<button type="button" role="menuitem" data-act="share">🔗 শেয়ার করুন</button>' +
      '<button type="button" role="menuitem" data-act="theme">🌙 ডার্ক / লাইট মোড</button>' +
      '<button type="button" role="menuitem" data-act="install">📲 অ্যাপ ইনস্টল করুন</button>' +
      '<button type="button" role="menuitem" data-act="guide">❓ কীভাবে ব্যবহার করব</button>' +
      '</div>';
    bar.appendChild(wrap);
    var btn = wrap.querySelector('#easyOverflowBtn');
    var menu = wrap.querySelector('#easyOverflowMenu');
    function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { var f = menu.querySelector('button'); if (f) f.focus(); }
    });
    menu.addEventListener('click', function (e) {
      var item = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!item) return;
      close();
      var act = item.dataset.act;
      if (act === 'tools' && window.openAllTools) openAllTools();
      else if (act === 'aa' && window.openReadingSettings) openReadingSettings();
      else if (act === 'search') easySearchOpen();
      else if (act === 'share') easyShare();
      else if (act === 'theme') { var t = document.getElementById('themeToggle'); if (t) t.click(); }
      else if (act === 'install') easyInstall();
      else if (act === 'guide') easyGuide(true);
    });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !wrap.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { close(); btn.focus(); }
    });
  }

  /* ---------- Offline indicator + back-to-top ---------- */
  function injectChrome() {
    if (!document.getElementById('easyOffline')) {
      var off = document.createElement('div');
      off.id = 'easyOffline'; off.className = 'easy-offline'; off.hidden = true;
      off.setAttribute('role', 'status');
      off.textContent = '📴 অফলাইন — সংরক্ষিত নোট ও টুল চলবে';
      document.body.appendChild(off);
      function paintOff() { off.hidden = navigator.onLine; }
      window.addEventListener('online', function () { paintOff(); toast('✅ আবার অনলাইন'); });
      window.addEventListener('offline', paintOff);
      paintOff();
    }
    if (!document.getElementById('easyTop')) {
      var top = document.createElement('button');
      top.type = 'button'; top.id = 'easyTop'; top.className = 'easy-top';
      top.setAttribute('aria-label', 'উপরে ফিরুন'); top.title = 'উপরে ফিরুন';
      top.textContent = '↑'; top.hidden = true;
      top.addEventListener('click', function () {
        var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });
      document.body.appendChild(top);
      var ticking = false;
      window.addEventListener('scroll', function () {
        if (ticking) return; ticking = true;
        requestAnimationFrame(function () {
          top.hidden = window.scrollY < 600; ticking = false;
        });
      }, { passive: true });
    }
  }

  /* ---------- Footer guide link ---------- */
  function injectFooter() {
    var f = document.querySelector('.site-footer');
    if (!f || document.getElementById('easyGuideLink')) return;
    var p = document.createElement('p');
    p.innerHTML = '<button type="button" id="easyGuideLink" class="easy-footer-link" onclick="easyGuide(true)">❓ কীভাবে ব্যবহার করব</button>' +
      ' · <button type="button" class="easy-footer-link" onclick="easyInstall()">📲 অ্যাপ ইনস্টল করুন</button>';
    f.appendChild(p);
  }

  /* ---------- Breadcrumb: where am I ---------- */
  function paintCrumb() {
    var app = document.getElementById('app'); if (!app) return;
    var key = '', label = '';
    try { key = navEntries[navPos].key; label = navEntries[navPos].label; } catch (e) {}
    var old = document.getElementById('easyCrumb');
    if (!key || key === 'home') { if (old) old.remove(); return; }
    var view = ''; try { view = currentView; } catch (e) {}
    var parents = { courses: 'কোর্সসমূহ', flashcards: 'ফ্ল্যাশকার্ড', lab: 'ভার্চুয়াল ল্যাব',
      sims: 'সিমুলেটর', periodic: 'পর্যায় সারণি', tests: 'মডেল টেস্ট',
      study: 'প্রশ্ন ব্যাংক ও Alexa', tools: 'স্টাডি টুলস', planner: 'আমার পড়া' };
    var parent = parents[view] || '';
    var html = '<button type="button" class="easy-crumb-home" onclick="navHome()">🏠 হোম</button>' +
      (parent && label !== parent ? '<span aria-hidden="true">›</span><span>' + escF(parent) + '</span>' : '') +
      '<span aria-hidden="true">›</span><b aria-current="page">' + escF(label) + '</b>';
    if (old) { if (old.innerHTML !== html) old.innerHTML = html; return; }
    var div = document.createElement('nav');
    div.id = 'easyCrumb'; div.className = 'easy-crumb'; div.setAttribute('aria-label', 'আপনি এখন কোথায়');
    div.innerHTML = html;
    app.insertAdjacentElement('afterbegin', div);
  }

  /* ---------- Toast confirmations for bookmark / favourite ---------- */
  var toastWrapped = {};
  function wrapToasts() {
    [['premToggleBookmark', function (args, btn) {
        return btn && btn.classList.contains('prem-on') ? '🔖 বুকমার্ক করা হয়েছে' : 'বুকমার্ক সরানো হয়েছে';
      }],
     ['toolToggleFav', function (args) {
        var favs = lsGet('nucs_tool_fav', []);
        return favs.indexOf(args[0]) >= 0 ? '★ প্রিয় টুলে যোগ হয়েছে' : 'প্রিয় থেকে সরানো হয়েছে';
      }]].forEach(function (pair) {
      var name = pair[0];
      if (toastWrapped[name] || typeof window[name] !== 'function') return;
      var orig = window[name];
      window[name] = function () {
        var r = orig.apply(this, arguments);
        try { toast(pair[1](arguments, arguments[4])); } catch (e) {}
        return r;
      };
      toastWrapped[name] = true;
    });
  }

  /* ---------- Init + observers ---------- */
  function init() {
    injectTopbar(); injectOverflow(); injectChrome(); injectBnav(); injectFooter(); injectHomeExtras(); paintFlowPill();
    var app = document.getElementById('app');
    if (app) new MutationObserver(function () {
      injectHomeExtras(); injectToolJobs(); paintBnav(); paintCrumb(); wrapToasts();
    }).observe(app, { childList: true, subtree: false });
    setInterval(function(){paintBnav();paintCrumb();wrapToasts();}, 1500);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeSheet();
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault(); easySearchOpen();
      }
    });
    if (location.hash && !/#challenge=/.test(location.hash)) {
      /* Let the initial home render settle, then follow the deep link. */
      setTimeout(function () { openRoute(location.hash); }, 60);
    }
    /* Guide never auto-opens on entry (its sheet/focus could move the
       first screen); it stays available from ⋯ menu, footer, today card. */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
