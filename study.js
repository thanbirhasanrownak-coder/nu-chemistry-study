/* NU Chemistry Study — study.js
   Static GitHub Pages version: pure client-side JS, no external libraries.
   No API key is embedded in this file. An optional visitor-supplied Gemini
   key is kept only in that visitor's own browser localStorage. */
'use strict';

/* ---------- small helpers (all globals prefixed with stu) ---------- */
/* Default landing sub-tab is the question bank (not qualitative analysis).
   Another module may request a sub-tab before this file first loads via
   window.__stuWantSub (e.g. features.js quick-revision -> 'formulas'). */
var stuSub = (typeof window!=='undefined'&&window.__stuWantSub)||'questions';
var stuQSource = 'all';
var stuQSection = 'all';
var stuQCourse = 'all';
var stuQSearch = '';
var stuQShown = 40;
var stuQStar = 'all';
function stuStarScore(q){
  var t=q.text||'';var score=0;
  ['ব্যাখ্যা','প্রমাণ','নির্ণয়','পার্থক্য','উদাহরণ','গাণিতিক','আলোচনা','বর্ণনা','কীভাবে','কেন'].forEach(function(w){if(t.indexOf(w)>=0)score+=2;});
  if(q.section==='গ')score+=3; else if(q.section==='খ')score+=1;
  if(t.length>90)score+=2; else if(t.length>55)score+=1;
  if(/[0-90-9]/.test(t))score+=1;
  return score;
}
function stuIsStar(q){return stuStarScore(q)>=6;}
/* User's own stars (feature: star important questions), kept apart
   from the automatic "important" heuristic above. */
function stuStarKey(q){
  var s=(q.section||'')+'|'+(q.text||''),h=0;
  for(var i=0;i<s.length;i++)h=((h<<5)-h+s.charCodeAt(i))|0;
  return 'q'+(h>>>0).toString(36);
}
function stuMyStars(){
  var v=stuLoad('nucs_stars',{});
  return (v&&typeof v==='object'&&!Array.isArray(v))?v:{};
}
function stuIsMyStar(q){return !!stuMyStars()[stuStarKey(q)];}
function stuToggleStar(key){
  var stars=stuMyStars();
  if(stars[key])delete stars[key];else stars[key]=Date.now();
  stuSave('nucs_stars',stars);
  stuRefresh();
}
var stuFormulaSearch = '';
var stuChat = [];
var stuBusy = false;

function stuApp() {
  if (typeof app !== 'undefined' && app) return app;
  return document.getElementById('app');
}
function stuEsc(s) {
  if (typeof esc === 'function') return esc(s);
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function stuBn(n){return String(n).replace(/[\u09E6-\u09EF]/g,function(d){return String(d.charCodeAt(0)-0x09E6);});}
/* Formula typography: H2SO4 -> H<sub>2</sub>SO<sub>4</sub>, Kp=Kc(RT)^Δn and
   x^(n-1)/[A]^m -> proper <sup>, CnH2n+2 -> C<sub>n</sub>H<sub>2n+2</sub>.
   Escapes first, so safe on note/question text. */
function stuChem(t){
  var h=stuEsc(t);
  h=h.replace(/\^\(([^)]+)\)/g,'<sup>$1</sup>');
  h=h.replace(/\^([A-Za-z0-9+\-−Δ][A-Za-z0-9+\-−Δ]*|[\u0980-\u09FF]+)/g,'<sup>$1</sup>');
  h=h.replace(/_([A-Za-z0-9]+)/g,'<sub>$1</sub>');
  h=h.replace(/([A-Z])([0-9]+n(?:[+\-−][0-9]+)?)(?![A-Za-z0-9])/g,'$1<sub>$2</sub>');
  h=h.replace(/([A-Za-z\]\)])([0-9]+)/g,'$1<sub>$2</sub>');
  h=h.replace(/\b([A-Z][a-z]?)(n)(?=[A-Z0-9+\-−<]|$)/g,'$1<sub>$2</sub>');
  h=h.replace(/\bE([kp])\b/g,'E<sub>$1</sub>');
  h=h.replace(/\bSn\b/g,'S<sub>n</sub>').replace(/ΔT([bf])\b/g,'ΔT<sub>$1</sub>')
     .replace(/\bpK([abw])\b/g,'pK<sub>$1</sub>');
  return h;
}
function stuEmpty(icon,title,desc,btnHtml){
  return '<div class="stu-empty"><div class="stu-empty-ic" aria-hidden="true">'+icon+'</div>'+
    '<b>'+title+'</b><p>'+desc+'</p>'+(btnHtml||'')+'</div>';
}
function stuMd(t) {
  if (typeof md === 'function') return md(t);
  return '<p>' + stuEsc(t).replace(/\n/g, '<br>') + '</p>';
}
function stuData() {
  if (typeof DATA !== 'undefined' && Array.isArray(DATA)) return DATA;
  return [];
}
function stuLoad(key, fallback) {
  try {
    var v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch (e) { return fallback; }
}
function stuSave(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { return false; }
}
function stuEl(id) { return document.getElementById(id); }
function stuTokens(text) {
  return String(text || '').toLowerCase().match(/[\u0980-\u09FFa-z0-9]+/g) || [];
}
var stuStop = {};
('এবং এর একটি হয় করা থেকে জন্য ও না যে এই তা হবে আছে করে কে দিয়ে মধ্যে হলে তবে কিন্তু বা কোনো ' +
 'the and of to in is are for with on a an by at from as be or it this that').split(' ')
 .forEach(function (w) { stuStop[w] = 1; });
function stuKeyTerms(text, limit) {
  var freq = {};
  stuTokens(text).forEach(function (w) {
    /* Keep 2-char terms like pH/Kw — dropping them made "pH" searches
       return nothing. */
    if (w.length < 2 || stuStop[w] || /^\d+$/.test(w)) return;
    freq[w] = (freq[w] || 0) + 1;
  });
  return Object.keys(freq).map(function (w) { return [w, freq[w]]; })
    .sort(function (a, b) { return b[1] - a[1]; }).slice(0, limit || 15);
}
function stuToggle(id, btn) {
  var d = stuEl(id);
  if (!d) return;
  /* Panels start hidden via CSS, so inline style.display is '' at
     first — checking it directly made the first click a no-op. */
  var open = window.getComputedStyle
    ? window.getComputedStyle(d).display !== 'none'
    : d.style.display === 'block';
  d.style.display = open ? 'none' : 'block';
  if (btn) btn.textContent = open ? btn.getAttribute('data-show') : btn.getAttribute('data-hide');
}
function stuRefresh() {
  /* Re-render the study tab without losing the scroll position
     (filter changes, star toggles, add/delete on a phone). */
  var y = window.pageYOffset || 0;
  showStudy(true);
  window.scrollTo(0, y);
}
function stuOpenChapter(i, j) {
  if (typeof showChapter === 'function') { showChapter(i, j); }
  else { alert('অধ্যায় খোলার ফাংশন পাওয়া যাচ্ছে না। কোর্স তালিকা থেকে অধ্যায়টি খুলুন।'); }
}

/* ---------- CSS ---------- */
function stuInjectCss() {
  if (stuEl('stu-style')) return;
  var s = document.createElement('style');
  s.id = 'stu-style';
  s.textContent = [
    '.stu-wrap{max-width:980px;margin:0 auto;line-height:1.8}',
    '.stu-subtabs{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:6px 0 18px}',
    '.stu-subtabs button{background:var(--surface);color:var(--heading);border:2px solid var(--border);padding:10px 16px;font-size:.98rem}',
    '.stu-subtabs button.stu-on{background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);color:#fff;border-color:transparent}',
    '.stu-card{background:var(--surface);border-radius:18px;padding:20px;margin:14px 0;box-shadow:0 10px 26px rgba(30,27,75,.1)}',
    '.stu-card h3{margin-top:0;color:var(--heading);line-height:1.5}',
    '.stu-note{background:var(--warn-bg);border:2px solid var(--warn-border);color:var(--warn-text);border-radius:14px;padding:12px 16px;margin:12px 0}',
    '.stu-warn{background:var(--err-bg);border:2px solid var(--err-border);color:var(--err-text);border-radius:14px;padding:12px 16px;margin:12px 0}',
    '.stu-ok{background:var(--ok-bg);border:2px solid var(--ok-border);color:var(--ok-text);border-radius:14px;padding:12px 16px;margin:12px 0}',
    '.stu-flow{display:flex;flex-direction:column;align-items:stretch;gap:0}',
    '.stu-step{background:var(--surface-soft);border:2px solid var(--border);border-radius:16px;padding:14px 16px;cursor:pointer;text-align:left;width:100%;color:var(--text);font-weight:400}',
    '.stu-step b{color:var(--heading);font-size:1.05rem}',
    '.stu-arrow{text-align:center;font-size:1.4rem;color:var(--accent-text);line-height:1.3;padding:2px 0}',
    '.stu-detail{display:none;background:var(--surface-solid);border:2px dashed var(--border);border-radius:14px;padding:12px 16px;margin-top:8px}',
    '.stu-tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}',
    '.stu-table{border-collapse:collapse;width:100%;min-width:560px;font-size:.95rem;background:var(--surface-solid)}',
    '.stu-table th,.stu-table td{border:1px solid var(--border-soft);padding:8px 10px;text-align:left;vertical-align:top}',
    '.stu-table th{background:var(--chip-bg);color:var(--heading)}',
    '.stu-swatch{display:inline-block;width:16px;height:16px;border-radius:50%;border:1px solid #94a3b8;vertical-align:-3px;margin-right:6px}',
    '.stu-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}',
    '.stu-row>*{flex:1 1 160px}',
    '.stu-wrap input,.stu-wrap select,.stu-wrap textarea{width:100%;padding:11px 14px;border:2px solid var(--border);border-radius:12px;font-size:1rem;background:var(--surface-solid);color:var(--text);font-family:inherit;box-sizing:border-box}',
    '.stu-wrap textarea{min-height:110px;resize:vertical;line-height:1.7}',
    '.stu-btn{padding:11px 20px;font-size:.98rem}',
    '.stu-btn2{background:var(--surface-solid);color:var(--muted);border:2px solid var(--border)}',
    '.stu-btn-danger{background:linear-gradient(90deg,#dc2626,#db2777)}',
    '.stu-tag{display:inline-block;background:var(--chip-bg);color:var(--accent-text);border-radius:999px;padding:2px 12px;font-size:.85rem;font-weight:700;margin:2px 4px 2px 0}',
    '.stu-q{background:var(--surface-solid);border:2px solid var(--border-soft);border-radius:14px;padding:14px 16px;margin:10px 0}',
    '.stu-ans{display:none;background:var(--surface-soft);border-radius:12px;padding:10px 14px;margin-top:10px}',
    '.stu-formula{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;background:var(--surface-solid);border:2px solid var(--border-soft);border-radius:12px;padding:10px 14px;margin:8px 0}',
    '.stu-formula b{color:var(--heading)}',
    '.stu-formula code{font-size:1.02rem;word-break:break-word}',
    '.stu-muted{color:var(--muted);font-weight:600;font-size:.92rem}',
    '.stu-pre{white-space:pre-wrap;word-break:break-word;background:var(--surface-soft);border:1px solid var(--border-soft);border-radius:12px;padding:12px;max-height:320px;overflow:auto;font-family:inherit}',
    '.stu-msg{border-radius:16px;padding:12px 16px;margin:10px 0;max-width:92%}',
    '.stu-msg-user{background:var(--chip-bg);margin-left:auto}',
    '.stu-msg-ai{background:var(--surface-solid);border:2px solid var(--border-soft);margin-right:auto}',
    '@media(max-width:560px){.stu-card{padding:16px}.stu-msg{max-width:100%}.stu-formula{flex-direction:column;gap:2px}}',
    /* ---- v13 ---- */
    '.stu-card{background:var(--surface,rgba(255,255,255,.9));color:var(--text,#172554)}',
    '.stu-card h3{color:var(--heading,#4c1d95)}.stu-muted{color:var(--muted,#6d28d9)}',
    '.stu-q{background:var(--surface,rgba(255,255,255,.92));border-color:var(--border-soft,#ede9fe);color:var(--text,#172554)}',
    '.stu-ans{background:var(--th-bg,#f5f3ff)}',
    '.stu-wrap input,.stu-wrap select,.stu-wrap textarea{background:var(--input-bg,#fff);color:var(--text,#172554);border-color:var(--border,#c4b5fd)}',
    '.stu-wrap select{appearance:none;-webkit-appearance:none;padding-right:42px;font-weight:600;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'9\' viewBox=\'0 0 14 9\'%3E%3Cpath d=\'M1 1l6 6 6-6\' fill=\'none\' stroke=\'%237c3aed\' stroke-width=\'2.4\' stroke-linecap=\'round\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center}',
    '.stu-wrap input:focus,.stu-wrap select:focus,.stu-wrap textarea:focus{outline:3px solid rgba(124,58,237,.35);border-color:var(--accent-text)}',
    '.stu-btn{background:var(--grad,linear-gradient(90deg,#2563eb,#7c3aed,#db2777));color:#fff;box-shadow:0 8px 20px rgba(124,58,237,.3)}',
    '.stu-btn2{background:var(--surface,#fff);color:var(--heading,#6d28d9);border:2px solid var(--border,#c4b5fd);box-shadow:none}',
    '.stu-field{display:flex;flex-direction:column;gap:6px;flex:1 1 180px;min-width:0}',
    '.stu-field>span{font-weight:800;color:var(--heading,#4c1d95);font-size:.95rem}',
    '.stu-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;align-items:end;margin:12px 0}',
    '.stu-filters .stu-field{flex:none}',
    '.stu-qactions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}',
    '.stu-qactions button{flex:1 1 140px;min-height:48px;padding:11px 14px}',
    '.stu-empty{text-align:center;border:2px dashed var(--border,#c4b5fd);border-radius:18px;padding:24px 18px;margin:10px 0;background:var(--grad-soft,rgba(124,58,237,.06))}',
    '.stu-empty-ic{font-size:2.1rem;line-height:1.2}.stu-empty b{display:block;font-size:1.08rem;color:var(--heading,#4c1d95);margin:6px 0}',
    '.stu-empty p{margin:0 auto 14px;max-width:520px;color:var(--muted,#6d28d9);font-weight:600}',
    '.stu-statrow{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}',
    '.stu-stat{background:var(--grad-soft,rgba(124,58,237,.07));border:1px solid var(--border-soft,#ddd6fe);border-radius:14px;padding:10px 6px;text-align:center}',
    '.stu-stat b{display:block;font-size:1.3rem;color:var(--heading,#4c1d95)}.stu-stat span{font-size:.85rem;font-weight:700;color:var(--muted,#6d28d9)}',
    /* flowchart: centered column, connector arrows, group color dots */
    '.stu-flow{max-width:720px;margin:0 auto;align-items:center}',
    '.stu-step{width:100%;background:var(--surface,linear-gradient(135deg,#eef2ff,#fdf4ff));color:var(--text,#172554);border-color:var(--border,#c4b5fd);text-align:left}',
    '.stu-step-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '.stu-dot{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.85);box-shadow:0 2px 8px rgba(30,27,75,.35)}',
    '.stu-arrow{display:flex;flex-direction:column;align-items:center;gap:0;padding:4px 0;color:var(--accent-text);text-align:center}',
    '.stu-arrow .stu-arrow-line{width:3px;height:16px;border-radius:3px;background:linear-gradient(180deg,#2563eb,#7c3aed,#db2777)}',
    '.stu-arrow .stu-arrow-head{font-size:1.05rem;line-height:.8}',
    '.stu-arrow .stu-arrow-label{font-size:.9rem;font-weight:800;color:var(--muted,#6d28d9);background:var(--th-bg,#ede9fe);border-radius:999px;padding:2px 14px;margin:3px 0}',
    '.stu-detail{width:100%;box-sizing:border-box;background:var(--surface,#fff);border-color:var(--border,#c4b5fd)}',
    '.stu-legend{display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:center;margin:10px 0;font-weight:700;font-size:.92rem}',
    '.stu-legend span{display:inline-flex;align-items:center;gap:7px}',
    /* Alexa chat bubbles with avatar */
    '.stu-chatbox{display:flex;flex-direction:column;gap:12px;background:var(--grad-soft,rgba(124,58,237,.06));border:1px solid var(--border-soft,#ddd6fe);border-radius:20px;padding:16px;margin:12px 0;max-height:560px;overflow-y:auto}',
    '.stu-msgrow{display:flex;gap:10px;align-items:flex-end;max-width:92%}',
    '.stu-msgrow-user{align-self:flex-end;flex-direction:row-reverse}',
    '.stu-msgrow-ai{align-self:flex-start}',
    '.stu-avatar{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.15rem;color:#fff;background:var(--grad,linear-gradient(135deg,#2563eb,#7c3aed,#db2777));box-shadow:0 6px 16px rgba(124,58,237,.35)}',
    '.stu-avatar-user{background:linear-gradient(135deg,#059669,#0ea5e9)}',
    '.stu-bubble{border-radius:20px;padding:12px 16px;line-height:1.75;box-shadow:0 6px 18px rgba(30,27,75,.1);overflow-wrap:break-word;min-width:0}',
    '.stu-bubble b.stu-who{display:block;font-size:.85rem;margin-bottom:3px}',
    '.stu-msgrow-ai .stu-bubble{background:var(--surface-solid,#fff);color:var(--text,#172554);border:1px solid var(--border-soft,#ede9fe);border-bottom-left-radius:6px}',
    '.stu-msgrow-user .stu-bubble{background:var(--grad,linear-gradient(135deg,#2563eb,#7c3aed,#db2777));color:#fff;border-bottom-right-radius:6px}',
    '.stu-msgrow-user .stu-bubble p{margin:0}.stu-bubble p{margin:4px 0}',
    '.stu-typing{display:inline-flex;gap:5px;padding:4px 2px}.stu-typing i{width:8px;height:8px;border-radius:50%;background:#a78bfa;animation:stuBlink 1.1s infinite}',
    '.stu-typing i:nth-child(2){animation-delay:.18s}.stu-typing i:nth-child(3){animation-delay:.36s}',
    '@keyframes stuBlink{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}',
    '.stu-keyrow{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end}',
    '.stu-keyrow .stu-field{flex:none}',
    /* formula sheet */
    '.stu-formula{align-items:center;background:var(--surface,#fff);border-color:var(--border-soft,#ede9fe)}',
    '.stu-formula code{font-family:inherit;font-weight:700;color:var(--text,#172554);background:var(--th-bg,#f5f3ff);border-radius:10px;padding:6px 12px}',
    '.stu-formula .stu-btn2{flex:none}',
    'sub,sup{font-size:.72em}',
    /* study-tools calculators (markup lives in app.js showTools; style it here) */
    '#app:has(>.tool){display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:stretch}',
    '#app:has(>.tool)>h2{grid-column:1/-1;text-align:center;color:var(--heading,#4c1d95);margin:4px 0}',
    '#app>.tool{margin:0;display:flex;flex-direction:column}',
    '#app>.tool h3{margin-top:0;color:var(--heading,#4c1d95)}',
    '#app>.tool label{font-weight:800;color:var(--heading,#4c1d95)}',
    '#app>.tool input,#app>.tool select{width:100%!important;box-sizing:border-box;margin:8px 0;padding:13px 14px;border:2px solid var(--border,#c4b5fd);border-radius:14px;font-size:1rem;font-weight:600;background:var(--input-bg,#fff);color:var(--text,#172554);font-family:inherit}',
    '#app>.tool input:focus,#app>.tool select:focus{outline:3px solid rgba(124,58,237,.35);border-color:var(--accent-text)}',
    '#app>.tool>button{width:100%;margin-top:2px;background:var(--grad,linear-gradient(90deg,#2563eb,#7c3aed,#db2777));color:#fff;box-shadow:0 8px 20px rgba(124,58,237,.3)}',
    '#app>.tool .result{margin-top:14px;min-height:56px;display:flex;align-items:center;border:2px dashed var(--border,#c4b5fd);border-radius:14px;padding:12px 16px;background:var(--grad-soft,rgba(124,58,237,.06));color:var(--text,#172554)}',
    '#app>.tool .result:empty::before{content:"ফলাফল এখানে দেখা যাবে…";color:var(--muted,#6d28d9);font-weight:600}',
    '#app>.tool:nth-child(5),#app>.tool:nth-child(6){grid-column:1/-1}',
    '#app>.tool:nth-child(5){display:grid;grid-template-columns:1fr 1fr;gap:4px 22px}',
    '#app>.tool:nth-child(5) h3{grid-column:1/-1}',
    '#app>.tool:nth-child(5) p{margin:6px 0;background:var(--th-bg,#f5f3ff);border-radius:10px;padding:8px 12px}',
    '@media(max-width:760px){#app:has(>.tool){grid-template-columns:1fr}#app>.tool:nth-child(5){grid-template-columns:1fr}.stu-statrow{grid-template-columns:1fr 1fr}.stu-msgrow{max-width:100%}.stu-keyrow{grid-template-columns:1fr}}'
  ].join('\n');
  document.head.appendChild(s);
}

/* ---------- shell ---------- */
function showStudy(keepScroll) {
  stuInjectCss();
  if (typeof setTab === 'function') setTab('study');
  var tabs = [
    ['questions', 'প্রশ্নব্যাংক'],
    ['flow', 'গুণগত বিশ্লেষণ'],
    ['formulas', 'সূত্রের শিট'],
    ['import', 'নোট ইমপোর্ট'],
    ['alexa', 'Alexa']
  ];
  var root = stuApp();
  if (!root) return;
  root.innerHTML = '<div class="stu-wrap">' +
    '<h2 style="text-align:center;color:var(--heading)">স্টাডি হাব</h2>' +
    '<div class="stu-subtabs">' + tabs.map(function (t) {
      return '<button class="' + (stuSub === t[0] ? 'stu-on' : '') +
        '" onclick="stuSetSub(\'' + t[0] + '\')">' + stuEsc(t[1]) + '</button>';
    }).join('') + '</div><div id="stuBody"></div></div>';
  stuRenderSub();
  if (!keepScroll) window.scrollTo(0, 0);
}
function stuSetSub(name) { stuSub = name; showStudy(); }
function stuRenderSub() {
  var body = stuEl('stuBody');
  if (!body) return;
  if (stuSub === 'questions') stuRenderQuestions(body);
  else if (stuSub === 'formulas') stuRenderFormulas(body);
  else if (stuSub === 'import') stuRenderImport(body);
  else if (stuSub === 'alexa') stuRenderAlexa(body);
  else stuRenderFlow(body);
}

/* ================================================================
   1. Qualitative analysis flowchart
   ================================================================ */
var stuCationGroups = [
  { g: 'গ্রুপ I', reagent: 'লঘু HCl', ions: 'Ag⁺, Pb²⁺, Hg₂²⁺ (মারকিউরাস)',
    ppt: 'সাদা ক্লোরাইড: AgCl, PbCl₂, Hg₂Cl₂',
    detail: 'PbCl₂ গরম পানিতে দ্রবীভূত হয়, ঠান্ডা করলে সাদা সূচাকার স্ফটিক ফিরে আসে; KI দিলে হলুদ PbI₂। AgCl অ্যামোনিয়ায় দ্রবীভূত হয়, লঘু HNO₃ যোগে আবার অধঃক্ষিপ্ত হয়। Hg₂Cl₂-এ NH₄OH দিলে কালো হয়ে যায় (Hg + HgNH₂Cl)।',
    why: 'এই তিনটি ক্লোরাইডের Ksp খুব কম, তাই লঘু HCl-এর কম Cl⁻ ঘনমাত্রাতেই অধঃক্ষেপ পড়ে; অন্য ক্লোরাইড দ্রবণীয়।' },
  { g: 'গ্রুপ II', reagent: 'অম্লীয় মাধ্যমে H₂S (লঘু HCl-এর উপস্থিতিতে)',
    ions: 'Hg²⁺, Pb²⁺, Bi³⁺, Cu²⁺, Cd²⁺ (IIA) এবং As³⁺/As⁵⁺, Sb³⁺, Sn²⁺/Sn⁴⁺ (IIB)',
    ppt: 'সালফাইড: HgS কালো, PbS কালো, Bi₂S₃ বাদামি-কালো, CuS কালো, CdS হলুদ; As₂S₃ হলুদ, Sb₂S₃ কমলা, SnS বাদামি, SnS₂ হলুদ',
    detail: 'হলুদ অ্যামোনিয়াম সালফাইডে IIB-এর সালফাইড দ্রবীভূত হয় (থায়ো-লবণ তৈরি করে), IIA দ্রবীভূত হয় না — এভাবেই দুই উপগ্রুপ আলাদা করা হয়। Cu²⁺-এর নীল দ্রবণে NH₄OH অতিরিক্ত দিলে গাঢ় নীল [Cu(NH₃)₄]²⁺; K₄[Fe(CN)₆] দিলে চকলেট-বাদামি অধঃক্ষেপ। CdS-এর হলুদ রং বৈশিষ্ট্যপূর্ণ।',
    why: 'অম্লীয় মাধ্যমে S²⁻ ঘনমাত্রা খুব কম থাকে; শুধু অত্যন্ত কম Ksp-এর সালফাইডগুলোই অধঃক্ষিপ্ত হয়।' },
  { g: 'গ্রুপ III', reagent: 'NH₄Cl-এর উপস্থিতিতে NH₄OH (অ্যামোনিয়া বাফার)',
    ions: 'Fe³⁺, Al³⁺, Cr³⁺',
    ppt: 'হাইড্রক্সাইড: Fe(OH)₃ লালচে-বাদামি, Al(OH)₃ সাদা জেলির মতো, Cr(OH)₃ সবুজ/ধূসর-সবুজ',
    detail: 'আগে H₂S ফুটিয়ে তাড়াতে হয় এবং Fe²⁺ থাকলে গাঢ় HNO₃ দিয়ে Fe³⁺-এ জারিত করতে হয়। Fe³⁺ + KSCN → রক্ত-লাল রং; Fe³⁺ + K₄[Fe(CN)₆] → প্রুশিয়ান নীল। Al(OH)₃ অতিরিক্ত NaOH-এ দ্রবীভূত হয় (অ্যাম্ফোটেরিক), NH₄Cl যোগে ফিরে আসে।',
    why: 'NH₄Cl সম-আয়ন প্রভাবে OH⁻ ঘনমাত্রা কম রাখে, যাতে শুধু Fe³⁺, Al³⁺, Cr³⁺-এর হাইড্রক্সাইড পড়ে, Mg(OH)₂ না পড়ে।' },
  { g: 'গ্রুপ IV', reagent: 'ক্ষারীয় (অ্যামোনিয়াকাল) মাধ্যমে H₂S',
    ions: 'Zn²⁺, Mn²⁺, Co²⁺, Ni²⁺',
    ppt: 'সালফাইড: ZnS সাদা, MnS মাংসল/হালকা গোলাপি, CoS কালো, NiS কালো',
    detail: 'ZnS লঘু অ্যাসিটিক অ্যাসিডে দ্রবীভূত হয় না কিন্তু লঘু HCl-এ হয়। Mn²⁺-কে PbO₂/গাঢ় HNO₃ দিয়ে জারিত করলে বেগুনি MnO₄⁻। Ni²⁺ + ডাইমিথাইলগ্লাইঅক্সিম (ক্ষারীয় মাধ্যমে) → গোলাপি-লাল অধঃক্ষেপ। Co²⁺ + NH₄SCN (অ্যামাইল অ্যালকোহল স্তরে) → নীল রং।',
    why: 'ক্ষারীয় মাধ্যমে S²⁻ ঘনমাত্রা বেশি, তাই তুলনামূলক বেশি Ksp-এর ZnS, MnS, CoS, NiS-ও অধঃক্ষিপ্ত হয়।' },
  { g: 'গ্রুপ V', reagent: 'NH₄Cl ও NH₄OH-এর উপস্থিতিতে (NH₄)₂CO₃',
    ions: 'Ba²⁺, Sr²⁺, Ca²⁺',
    ppt: 'সাদা কার্বনেট: BaCO₃, SrCO₃, CaCO₃',
    detail: 'শিখা পরীক্ষা: Ba²⁺ আপেল-সবুজ, Sr²⁺ লাল (ক্রিমসন), Ca²⁺ ইটের মতো লাল। Ba²⁺ + K₂CrO₄ (অ্যাসিটিক মাধ্যমে) → হলুদ BaCrO₄। Ca²⁺ + অ্যামোনিয়াম অক্সালেট → সাদা CaC₂O₄, যা অ্যাসিটিক অ্যাসিডে অদ্রবণীয়।',
    why: 'অ্যামোনিয়া বাফারে CO₃²⁻ নিয়ন্ত্রিত থাকে; MgCO₃ যাতে না পড়ে সেজন্য NH₄Cl জরুরি।' },
  { g: 'গ্রুপ VI', reagent: 'কোনো গ্রুপ বিকারক নেই — পরিস্রুতে থেকে যায়',
    ions: 'Mg²⁺, Na⁺, K⁺, NH₄⁺',
    ppt: 'Mg²⁺ + Na₂HPO₄ (অ্যামোনিয়াকাল) → সাদা স্ফটিকাকার MgNH₄PO₄',
    detail: 'Na⁺ শিখায় সোনালি হলুদ; K⁺ হালকা বেগুনি (লাইলাক), কোবাল্ট কাচের ভেতর দিয়ে দেখলে স্পষ্ট। NH₄⁺ মূল নমুনায় NaOH দিয়ে গরম করলে NH₃ গ্যাস: ভেজা লাল লিটমাস নীল হয়, HCl-ভেজা কাচদণ্ডে সাদা ধোঁয়া, নেসলার বিকারকে বাদামি অধঃক্ষেপ। NH₄⁺ পরীক্ষা সবসময় মূল নমুনা থেকে করতে হয়, কারণ গ্রুপ বিকারকেই NH₄⁺ যোগ হয়।',
    why: 'এদের ক্লোরাইড, সালফাইড, হাইড্রক্সাইড ও কার্বনেট ওই শর্তে অধঃক্ষিপ্ত হয় না।' }
];
var stuAnions = [
  ['CO₃²⁻ কার্বনেট', 'লঘু অ্যাসিড', 'বুদবুদসহ CO₂ গ্যাস; চুনের পানি ঘোলা হয়', 'BaCl₂ দিলে সাদা BaCO₃, অ্যাসিডে দ্রবণীয়'],
  ['HCO₃⁻ বাইকার্বনেট', 'লঘু অ্যাসিড / MgSO₄', 'CO₂ নির্গত হয়; ঠান্ডায় MgSO₄-এ অধঃক্ষেপ নেই, ফোটালে পড়ে', 'কার্বনেট থেকে আলাদা করতে এই পরীক্ষা'],
  ['SO₃²⁻ সালফাইট', 'লঘু অ্যাসিড', 'ঝাঁজালো গন্ধের SO₂; অ্যাসিডযুক্ত K₂Cr₂O₇ সবুজ হয়', 'BaCl₂ দিলে সাদা BaSO₃, লঘু HCl-এ দ্রবণীয়'],
  ['S²⁻ সালফাইড', 'লঘু অ্যাসিড', 'পচা ডিমের গন্ধের H₂S; সীসা অ্যাসিটেট কাগজ কালো হয়', 'সোডিয়াম নাইট্রোপ্রুসাইডে বেগুনি রং'],
  ['Cl⁻ ক্লোরাইড', 'AgNO₃ (HNO₃ মাধ্যমে)', 'সাদা দইয়ের মতো AgCl', 'NH₄OH-এ দ্রবণীয়; ক্রোমিল ক্লোরাইড পরীক্ষায় লাল বাষ্প'],
  ['Br⁻ ব্রোমাইড', 'AgNO₃ / ক্লোরিন পানি', 'হালকা হলুদ AgBr; ক্লোরিন পানিতে কমলা Br₂', 'গাঢ় NH₄OH-এ আংশিক দ্রবণীয়'],
  ['I⁻ আয়োডাইড', 'AgNO₃ / ক্লোরিন পানি', 'হলুদ AgI (NH₄OH-এ অদ্রবণীয়); I₂ স্টার্চকে নীল করে', 'জৈব স্তরে বেগুনি রং'],
  ['SO₄²⁻ সালফেট', 'BaCl₂ (HCl মাধ্যমে)', 'সাদা BaSO₄', 'লঘু HCl-এ অদ্রবণীয় — এটাই নিশ্চিতকরণ'],
  ['NO₃⁻ নাইট্রেট', 'সদ্য প্রস্তুত FeSO₄ + গাঢ় H₂SO₄', 'দুই স্তরের সংযোগে বাদামি বলয় (brown ring)', 'বাদামি বলয় পরীক্ষা; Cu + গাঢ় H₂SO₄-এ বাদামি NO₂'],
  ['NO₂⁻ নাইট্রাইট', 'লঘু অ্যাসিড', 'বাদামি NO₂ গ্যাস', 'KI-স্টার্চ কাগজ নীল হয়'],
  ['PO₄³⁻ ফসফেট', 'অ্যামোনিয়াম মলিবডেট + গাঢ় HNO₃, গরম', 'ক্যানারি-হলুদ অধঃক্ষেপ', '(NH₄)₃[PMo₁₂O₄₀]'],
  ['C₂O₄²⁻ অক্সালেট', 'CaCl₂', 'সাদা CaC₂O₄', 'অ্যাসিটিক অ্যাসিডে অদ্রবণীয়, লঘু HCl-এ দ্রবণীয়; গরম অম্লীয় KMnO₄ বর্ণহীন করে'],
  ['CH₃COO⁻ অ্যাসিটেট', 'গাঢ় H₂SO₄ / FeCl₃', 'ভিনেগারের গন্ধ; FeCl₃-এ গাঢ় লাল রং, ফোটালে বাদামি অধঃক্ষেপ', 'ইথানল + গাঢ় H₂SO₄-এ ফলের গন্ধের এস্টার'],
  ['BO₃³⁻ বোরেট', 'গাঢ় H₂SO₄ + ইথানল, জ্বালানো', 'সবুজ শিখা (ইথাইল বোরেট)', 'হলুদের কাগজ লালচে-বাদামি হয়']
];
var stuFlames = [
  ['Li⁺ লিথিয়াম', 'গাঢ় লাল (ক্রিমসন)', '#dc2626'],
  ['Na⁺ সোডিয়াম', 'সোনালি হলুদ', '#f59e0b'],
  ['K⁺ পটাশিয়াম', 'হালকা বেগুনি (লাইলাক)', '#a78bfa'],
  ['Ca²⁺ ক্যালসিয়াম', 'ইটের মতো লাল', '#ea580c'],
  ['Sr²⁺ স্ট্রনশিয়াম', 'লাল (স্কারলেট/ক্রিমসন)', '#e11d48'],
  ['Ba²⁺ বেরিয়াম', 'আপেল-সবুজ', '#65a30d'],
  ['Cu²⁺ কপার', 'নীল-সবুজ', '#0d9488'],
  ['বোরেট', 'সবুজ', '#16a34a']
];

var stuGroupColors = ['#2563eb', '#7c3aed', '#db2777', '#ea580c', '#059669', '#0ea5e9'];
function stuRenderFlow(body) {
  var html = '<div class="stu-card"><h3>ক্যাটায়ন গ্রুপ বিশ্লেষণের ফ্লোচার্ট</h3>' +
    '<p>মূল দ্রবণ থেকে শুরু করে ধাপে ধাপে গ্রুপ বিকারক যোগ করা হয়। প্রতিটি ধাপে অধঃক্ষেপ আলাদা করে পরিস্রুত নিয়ে পরের ধাপে যাওয়া হয়। তীরের ওপরের লেবেলটাই ওই ধাপের বিকারক; যেকোনো ধাপে চাপ দিলে বিস্তারিত খুলবে।</p>' +
    '<div class="stu-legend">' + stuCationGroups.map(function (g, idx) {
      return '<span><i class="stu-dot" style="background:' + stuGroupColors[idx % stuGroupColors.length] +
        '"></i>' + stuEsc(g.g) + '</span>';
    }).join('') + '</div>' +
    '<div class="stu-flow"><div class="stu-step" style="cursor:default;text-align:center"><b>🧪 শুরু: নমুনার দ্রবণ</b><br><span class="stu-muted">NH<sub>4</sub><sup>+</sup> পরীক্ষা আলাদাভাবে মূল নমুনা থেকেই করুন</span></div>';
  stuCationGroups.forEach(function (g, idx) {
    var color = stuGroupColors[idx % stuGroupColors.length];
    html += '<div class="stu-arrow" aria-hidden="true"><span class="stu-arrow-line"></span>' +
      '<span class="stu-arrow-label">+ ' + stuChem(g.reagent) + '</span>' +
      '<span class="stu-arrow-line"></span><span class="stu-arrow-head">▼</span></div>' +
      '<button class="stu-step" style="border-left:8px solid ' + color + '" onclick="stuToggle(\'stuGrp' + idx + '\')">' +
      '<span class="stu-step-head"><i class="stu-dot" style="background:' + color + '"></i>' +
      '<b>' + stuEsc(g.g) + '</b><span>' + stuChem(g.ions) + '</span></span>' +
      '<span>অধঃক্ষেপ: ' + stuChem(g.ppt) + '</span><br>' +
      '<span class="stu-muted">বিস্তারিত দেখতে চাপ দিন ▾</span></button>' +
      /* Detail lives outside the button: inside, any click on the
         text (even to select it) toggled it shut again. */
      '<div class="stu-detail" id="stuGrp' + idx + '">' +
      '<b>নিশ্চিতকরণ পরীক্ষা:</b> ' + stuChem(g.detail) + '<br>' +
      '<b>কেন এই বিকারক:</b> ' + stuChem(g.why) + '</div>';
  });
  html += '</div><div class="stu-note"><b>মনে রাখুন:</b> গ্রুপ II-এর পর H₂S পুরোপুরি ফুটিয়ে তাড়াতে হয়, নইলে গ্রুপ III-তে সালফাইড অধঃক্ষেপ বিভ্রান্তি তৈরি করে। প্রতিটি গ্রুপের অধঃক্ষেপ ধুয়ে নেওয়া জরুরি।</div></div>';

  html += '<div class="stu-card"><h3>অ্যানায়ন পরীক্ষা</h3><div class="stu-tablewrap"><table class="stu-table">' +
    '<tr><th>অ্যানায়ন</th><th>বিকারক</th><th>পর্যবেক্ষণ</th><th>নিশ্চিতকরণ</th></tr>' +
    stuAnions.map(function (a) {
      return '<tr>' + a.map(function (c) { return '<td>' + stuChem(c) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table></div></div>';

  html += '<div class="stu-card"><h3>শিখা পরীক্ষার রং</h3><div class="stu-tablewrap"><table class="stu-table" style="min-width:320px">' +
    '<tr><th>আয়ন</th><th>শিখার রং</th></tr>' +
    stuFlames.map(function (f) {
      return '<tr><td>' + stuChem(f[0]) + '</td><td><span class="stu-swatch" style="background:' +
        stuEsc(f[2]) + '"></span>' + stuEsc(f[1]) + '</td></tr>';
    }).join('') + '</table></div>' +
    '<p class="stu-muted">প্লাটিনাম তার গাঢ় HCl-এ ডুবিয়ে বুনসেন শিখার অদীপ্ত অংশে ধরুন। Na⁺-এর তীব্র হলুদ রং K⁺-এর বেগুনি ঢেকে দিতে পারে — তখন কোবাল্ট কাচ ব্যবহার করুন।</p></div>';
  body.innerHTML = html;
}

/* ================================================================
   2. Question bank
   ================================================================ */
var stuPrepared = [
  ['ভৌত রসায়ন', 'ক', '25°C-এ বিশুদ্ধ পানির Kw-এর মান কত?', '1.0 × 10⁻¹⁴ (mol/L)²।'],
  ['ভৌত রসায়ন', 'ক', 'প্রভাবক সাম্য ধ্রুবক বদলায় কি?', 'না; শুধু সাম্যে পৌঁছানোর হার বাড়ায়।'],
  ['ভৌত রসায়ন', 'খ', 'Kp = Kc(RT)^Δn সম্পর্কটি প্রতিপাদন করো।', 'আদর্শ গ্যাসে p = cRT বসিয়ে Kp-এর রাশিতে প্রতিটি আংশিক চাপ প্রতিস্থাপন করো; ঘাতের যোগফল থেকে Δn আসে। Δn = গ্যাসীয় উৎপাদের মোল − বিক্রিয়কের মোল।'],
  ['ভৌত রসায়ন', 'খ', '0.01 M HCl দ্রবণের pH কত? ব্যাখ্যা করো।', 'শক্তিশালী অম্ল সম্পূর্ণ বিয়োজিত, [H⁺] = 0.01 M, pH = −log(10⁻²) = 2।'],
  ['ভৌত রসায়ন', 'গ', 'বাফার দ্রবণের ক্রিয়া Henderson–Hasselbalch সমীকরণসহ ব্যাখ্যা করো।', 'Ka-এর রাশি থেকে pH = pKa + log([A⁻]/[HA]) প্রতিপাদন; অম্ল যোগে A⁻ তা গ্রহণ করে, ক্ষার যোগে HA তা প্রশমিত করে — অনুপাত সামান্য বদলায় বলে pH প্রায় স্থির। গাণিতিক উদাহরণ দাও।'],
  ['ভৌত রসায়ন', 'গ', 'প্রথম ক্রম বিক্রিয়ার হার সমীকরণ প্রতিপাদন করে অর্ধায়ুর রাশি বের করো।', '−d[A]/dt = k[A] সমাকলন করে ln([A]₀/[A]) = kt; [A] = [A]₀/2 বসালে t½ = 0.693/k, যা প্রাথমিক ঘনমাত্রার ওপর নির্ভর করে না।'],
  ['জৈব রসায়ন', 'ক', 'কার্বোক্যাটায়নের স্থায়িত্বের ক্রম লেখো।', '3° > 2° > 1° > CH₃⁺ (অতিসংযোজন ও আবেশ প্রভাব)।'],
  ['জৈব রসায়ন', 'ক', 'টলেন বিকারক কোন যৌগ শনাক্ত করে?', 'অ্যালডিহাইড (রুপার দর্পণ); কিটোন সাধারণত বিক্রিয়া করে না।'],
  ['জৈব রসায়ন', 'খ', 'SN1 ও SN2 বিক্রিয়ার মধ্যে পার্থক্য লেখো।', 'SN1: দুই ধাপ, হার = k[RX], কার্বোক্যাটায়ন মধ্যবর্তী, রেসেমিকরণ। SN2: এক ধাপ, হার = k[RX][Nu], পশ্চাৎ আক্রমণে বিন্যাস উল্টে যায়।'],
  ['জৈব রসায়ন', 'খ', 'মারকভনিকভ নিয়ম উদাহরণসহ ব্যাখ্যা করো।', 'অসম অ্যালকিনে HBr যোগে H যায় বেশি H-যুক্ত কার্বনে, কারণ স্থিতিশীল কার্বোক্যাটায়ন তৈরি হয়। পারক্সাইডে ব্যতিক্রম (খারাশ প্রভাব)।'],
  ['জৈব রসায়ন', 'গ', 'অ্যালডল ঘনীভবন বিক্রিয়ার ক্রিয়াকৌশল আলোচনা করো।', 'ক্ষার α-H তুলে এনোলেট তৈরি করে; এনোলেট অন্য কার্বনিল কার্বনে আক্রমণ করে β-হাইড্রক্সি কার্বনিল; তাপে পানি নির্গত হয়ে α,β-অসম্পৃক্ত যৌগ। উদাহরণ: অ্যাসিটালডিহাইড থেকে ক্রোটোনালডিহাইড।'],
  ['জৈব রসায়ন', 'গ', 'বেনজিনের ইলেকট্রোফিলিক প্রতিস্থাপন বিক্রিয়ার সাধারণ ক্রিয়াকৌশল ব্যাখ্যা করো।', 'ইলেকট্রোফাইল আক্রমণে অ্যারেনিয়াম আয়ন (σ-জটিল), তারপর প্রোটন নির্গমনে অ্যারোমাটিকতা ফিরে আসে। নাইট্রেশন/সালফোনেশন উদাহরণ ও সক্রিয়ক/নিষ্ক্রিয়ক গ্রুপের প্রভাব।'],
  ['অজৈব রসায়ন', 'ক', 'Fe³⁺-এর ইলেকট্রন বিন্যাস লেখো।', '[Ar] 3d⁵ (4s থেকে আগে ইলেকট্রন যায়)।'],
  ['অজৈব রসায়ন', 'ক', 'পানির অণুর আকৃতি ও বন্ধন কোণ কত?', 'বাঁকানো (V-আকৃতি), কোণ প্রায় 104.5°।'],
  ['অজৈব রসায়ন', 'খ', 'VSEPR তত্ত্ব দিয়ে NH₃ ও H₂O-এর কোণের পার্থক্য ব্যাখ্যা করো।', 'NH₃-তে এক জোড়া, H₂O-তে দুই জোড়া নিঃসঙ্গ ইলেকট্রন; নিঃসঙ্গ জোড়ার বিকর্ষণ বেশি বলে কোণ 107° থেকে 104.5°-এ কমে।'],
  ['অজৈব রসায়ন', 'খ', 'আয়নীকরণ শক্তির সাধারণ প্রবণতা ও ব্যতিক্রম ব্যাখ্যা করো।', 'পর্যায়ে বাম থেকে ডানে বাড়ে, গ্রুপে নিচে কমে। ব্যতিক্রম: Be > B (পূর্ণ 2s), N > O (অর্ধপূর্ণ 2p স্থায়িত্ব)।'],
  ['অজৈব রসায়ন', 'গ', 'স্ফটিক ক্ষেত্র তত্ত্ব দিয়ে অষ্টতলকীয় জটিলে d-অরবিটাল বিভাজন আলোচনা করো।', 'eg (উচ্চ শক্তি) ও t2g (নিম্ন) বিভাজন, Δo; শক্তিশালী/দুর্বল ক্ষেত্র লিগ্যান্ড, উচ্চ/নিম্ন স্পিন, CFSE হিসাব ও রঙের কারণ।'],
  ['অজৈব রসায়ন', 'গ', 'হাইড্রোজেন বন্ধন কী? পানির অস্বাভাবিক ধর্মে এর ভূমিকা ব্যাখ্যা করো।', 'N/O/F-এর সঙ্গে যুক্ত H ও অন্য অণুর নিঃসঙ্গ জোড়ার আকর্ষণ। উচ্চ স্ফুটনাঙ্ক, বরফের কম ঘনত্ব, পৃষ্ঠটান ও দ্রাবক ক্ষমতা ব্যাখ্যা করো।'],
  ['ব্যবহারিক', 'ক', 'গ্রুপ III-তে NH₄Cl কেন যোগ করা হয়?', 'সম-আয়ন প্রভাবে OH⁻ কম রেখে শুধু Fe³⁺, Al³⁺, Cr³⁺ অধঃক্ষিপ্ত করতে; Mg(OH)₂ আটকাতে।'],
  ['ব্যবহারিক', 'ক', 'বাদামি বলয় পরীক্ষা কোন আয়নের জন্য?', 'NO₃⁻ নাইট্রেটের জন্য।'],
  ['ব্যবহারিক', 'খ', 'টাইট্রেশনে নির্দেশক নির্বাচনের নীতি ব্যাখ্যা করো।', 'নির্দেশকের pKa যেন তুল্য বিন্দুর pH-এর কাছাকাছি হয়; শক্তিশালী অম্ল-ক্ষারে যেকোনো, দুর্বল অম্ল-শক্তিশালী ক্ষারে ফেনলফথ্যালিন, বিপরীতে মিথাইল অরেঞ্জ।'],
  ['ব্যবহারিক', 'খ', 'প্রাথমিক প্রমাণ দ্রবণ বলতে কী বোঝায়? উদাহরণ দাও।', 'যার ঘনমাত্রা সরাসরি ওজন থেকে নির্ভুল জানা যায়; বিশুদ্ধ, স্থিতিশীল, বেশি তুল্য ভর। যেমন Na₂CO₃, অক্সালিক অ্যাসিড।'],
  ['ব্যবহারিক', 'গ', 'মিশ্রণ থেকে Cu²⁺ ও Zn²⁺ শনাক্তকরণের ধাপগুলো বর্ণনা করো।', 'অম্লীয় H₂S-এ CuS (কালো, গ্রুপ II) অধঃক্ষিপ্ত হয়, Zn²⁺ পরিস্রুতে থাকে; গ্রুপ IV-তে ক্ষারীয় H₂S-এ ZnS (সাদা)। প্রতিটির নিশ্চিতকরণ পরীক্ষাসহ লেখো।'],
  ['ব্যবহারিক', 'গ', 'অজানা লবণে SO₄²⁻ ও Cl⁻ থাকলে শনাক্তকরণ পদ্ধতি লেখো।', 'BaCl₂/HCl-এ সাদা BaSO₄ (HCl-এ অদ্রবণীয়); AgNO₃/HNO₃-এ সাদা AgCl যা NH₄OH-এ দ্রবণীয়। বিক্রিয়ার সমীকরণসহ।']
];

var stuNoteQCache = null;
function stuExtractNoteQuestions() {
  if (stuNoteQCache && stuNoteQCache.n === stuData().length) return stuNoteQCache.qs;
  var out = [];
  stuData().forEach(function (c, i) {
    (c.chapters || []).forEach(function (ch, j) {
      var notes = String(ch.notes || '');
      var lines = notes.split('\n');
      var inQ = false, section = '';
      lines.forEach(function (raw) {
        var line = raw.trim();
        if (/^#{1,3}\s/.test(line)) {
          inQ = line.indexOf('পরীক্ষায় আসার মতো প্রশ্ন') >= 0;
          section = '';
          return;
        }
        if (!inQ) return;
        var m = line.match(/([কখগ])\s*[-–—]?\s*বিভাগ/);
        if (m) { section = m[1]; return; }
        if (/^[-•*]\s+/.test(line)) {
          var text = line.replace(/^[-•*]\s+/, '');
          var hint = '';
          var parts = text.split(/\*\*ইঙ্গিত:?\*\*/);
          if (parts.length > 1) { text = parts[0].trim(); hint = parts.slice(1).join(' ').trim(); }
          text = text.replace(/\*\*/g, '').trim();
          if (text.length > 4) {
            out.push({ source: 'notes', course: (c.course && c.course.title) || '',
              chapter: ch.title || '', section: section || '—', text: text,
              answer: hint, i: i, j: j });
          }
        }
      });
    });
  });
  if (stuData().length) stuNoteQCache = { n: stuData().length, qs: out };
  return out;
}
function stuOwnQuestions() {
  var list = stuLoad('nucs_questions', []);
  return Array.isArray(list) ? list : [];
}
function stuRenderQuestions(body) {
  var data = stuData();
  var noteQs = stuExtractNoteQuestions();
  var own = stuOwnQuestions();
  var all = [];
  noteQs.forEach(function (q) { all.push(q); });
  stuPrepared.forEach(function (p) {
    all.push({ source: 'prepared', course: p[0], chapter: 'প্রস্তুত অনুশীলনী',
      section: p[1], text: p[2], answer: p[3] });
  });
  own.forEach(function (q, idx) {
    all.push({ source: 'own',
      course: q.subject || 'আমার প্রশ্ন',
      chapter: 'নিজে যোগ করা' + (q.year ? ' · বছর: ' + stuBn(q.year) : ''),
      section: q.section || '—', text: q.text || '',
      answer: q.answer || '', ownIdx: idx });
  });

  var filtered = all.filter(function (q) {
    if (stuQSource !== 'all' && q.source !== stuQSource) return false;
    if (stuQSection !== 'all' && q.section !== stuQSection) return false;
    if (stuQCourse !== 'all' && q.course !== stuQCourse) return false;
    if (stuQStar === 'star' && !stuIsStar(q) && !stuIsMyStar(q)) return false;
    if (stuQStar === 'mine' && !stuIsMyStar(q)) return false;
    if (stuQSearch && (q.text + ' ' + q.course + ' ' + q.chapter).toLowerCase()
        .indexOf(stuQSearch.toLowerCase()) < 0) return false;
    return true;
  });

  var courses = [];
  all.forEach(function (q) { if (courses.indexOf(q.course) < 0) courses.push(q.course); });

  var html = '<div class="stu-card"><h3>প্রশ্নব্যাংক — অনুশীলনী প্রশ্ন</h3>' +
    '<div class="stu-note"><b>গুরুত্বপূর্ণ:</b> এখানকার সব প্রশ্নই <b>অনুশীলনের জন্য তৈরি (practice)</b> — ' +
    'এগুলো জাতীয় বিশ্ববিদ্যালয়ের অফিসিয়াল বিগত বছরের প্রশ্নপত্র নয়। অধ্যায়ের নোট থেকে নেওয়া প্রশ্নের সঙ্গে উত্তরের ইঙ্গিত দেওয়া আছে। ' +
    'আপনার কাছে আসল বিগত প্রশ্ন থাকলে নিচের ফর্মে নিজে যোগ করে রাখতে পারবেন (শুধু আপনার ব্রাউজারে সংরক্ষিত হবে)। ' +
    '★ চিহ্ন দেওয়া প্রশ্নগুলো প্রশ্নের ধরন দেখে গুরুত্বপূর্ণ হিসেবে বাছাই করা অনুশীলনী প্রশ্ন, বিগত বছরে কতবার এসেছে তার হিসাব নয়।</div>' +
    '<div class="stu-statrow">' +
      '<div class="stu-stat"><b>' + stuBn(all.length) + '</b><span>মোট প্রশ্ন</span></div>' +
      '<div class="stu-stat"><b>' + stuBn(noteQs.length) + '</b><span>নোট থেকে</span></div>' +
      '<div class="stu-stat"><b>' + stuBn(stuPrepared.length) + '</b><span>প্রস্তুত অনুশীলনী</span></div>' +
      '<div class="stu-stat"><b>' + stuBn(own.length) + '</b><span>আপনার যোগ করা</span></div></div>' +
    (data.length ? '' : '<p class="stu-muted">কোর্সের তথ্য এখনো লোড হয়নি, তাই নোটের প্রশ্ন দেখা যাচ্ছে না।</p>') +
    '<div class="stu-filters">' +
    '<label class="stu-field"><span>উৎস</span><select onchange="stuQSource=this.value;stuQShown=40;stuRefresh()">' +
      [['all', 'সব উৎস'], ['notes', 'অধ্যায়ের নোট থেকে'], ['prepared', 'প্রস্তুত অনুশীলনী'], ['own', 'আমার যোগ করা']]
      .map(function (o) { return '<option value="' + o[0] + '"' + (stuQSource === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
    '<label class="stu-field"><span>বিভাগ</span><select onchange="stuQSection=this.value;stuQShown=40;stuRefresh()">' +
      [['all', 'সব বিভাগ'], ['ক', 'ক-বিভাগ (অতি সংক্ষিপ্ত)'], ['খ', 'খ-বিভাগ (সংক্ষিপ্ত)'], ['গ', 'গ-বিভাগ (রচনামূলক)']]
      .map(function (o) { return '<option value="' + o[0] + '"' + (stuQSection === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
    '<label class="stu-field"><span>কোর্স/বিষয়</span><select onchange="stuQCourse=this.value;stuQShown=40;stuRefresh()"><option value="all">সব কোর্স/বিষয়</option>' +
      courses.map(function (c) {
        return '<option value="' + stuEsc(c) + '"' + (stuQCourse === c ? ' selected' : '') + '>' + stuEsc(c) + '</option>';
      }).join('') + '</select></label>' +
    '<label class="stu-field"><span>গুরুত্ব</span><select onchange="stuQStar=this.value;stuQShown=40;stuRefresh()">' +
      [['all', 'সব প্রশ্ন'], ['star', '★ গুরুত্বপূর্ণ'], ['mine', '★ আমার স্টার দেওয়া']]
      .map(function (o) { return '<option value="' + o[0] + '"' + (stuQStar === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
    '<label class="stu-field"><span>খুঁজুন</span><input type="search" placeholder="প্রশ্ন খুঁজুন…" value="' + stuEsc(stuQSearch) +
      '" oninput="stuQSearch=this.value;stuQShown=40;stuRefreshQList()"></label>' +
    '</div><div id="stuQList">' + stuQListHtml(filtered) + '</div></div>';

  html += '<div class="stu-card"><h3>নিজের বিগত প্রশ্ন যোগ করুন</h3>' +
    '<p class="stu-muted">যোগ করা প্রশ্ন শুধু এই ব্রাউজারের localStorage-এ থাকে; অন্য কেউ দেখতে পায় না।</p>' +
    '<div class="stu-filters"><label class="stu-field"><span>বছর</span><input id="stuQYear" placeholder="যেমন 2023"></label>' +
    '<label class="stu-field"><span>বিষয়/কোর্স</span><input id="stuQSubject" placeholder="যেমন ভৌত রসায়ন"></label>' +
    '<label class="stu-field"><span>বিভাগ</span><select id="stuQSec"><option value="ক">ক-বিভাগ</option><option value="খ">খ-বিভাগ</option><option value="গ">গ-বিভাগ</option></select></label></div>' +
    '<label class="stu-field"><span>প্রশ্ন</span><textarea id="stuQText" placeholder="প্রশ্নটি লিখুন…"></textarea></label>' +
    '<label class="stu-field" style="margin-top:10px"><span>উত্তর / রূপরেখা (ঐচ্ছিক)</span><textarea id="stuQAns" placeholder="উত্তর বা উত্তরের রূপরেখা…"></textarea></label>' +
    '<input type="hidden" id="stuQEditIdx" value="-1">' +
    '<div class="stu-row"><button class="stu-btn" id="stuQAddBtn" onclick="stuAddQuestion()">প্রশ্ন যোগ করুন</button></div>' +
    '<div id="stuQMsg"></div></div>';
  body.innerHTML = html;
}
function stuQListHtml(filtered) {
  if (!filtered.length) return stuEmpty('🔍', 'এই ফিল্টারে কোনো প্রশ্ন মিলল না',
    'ফিল্টার বা খোঁজার শব্দ বদলে দেখুন, অথবা সব ফিল্টার মুছে পুরো প্রশ্নব্যাংক আবার দেখুন।',
    '<button class="stu-btn" onclick="stuQSource=\'all\';stuQSection=\'all\';stuQCourse=\'all\';stuQStar=\'all\';stuQSearch=\'\';stuQShown=40;stuRefresh()">সব ফিল্টার মুছুন</button>');
  var show = filtered.slice(0, stuQShown);
  var html = '<p class="stu-muted">দেখানো হচ্ছে ' + stuBn(show.length) + ' / ' + stuBn(filtered.length) + 'টি প্রশ্ন</p>';
  html += show.map(function (q, idx) {
    var id = 'stuAns' + idx;
    var mine = stuIsMyStar(q);
    var h = '<div class="stu-q">' + (stuIsStar(q) ? '<span class="stu-tag" style="background:#f59e0b;color:#451a03">★ গুরুত্বপূর্ণ</span>' : '') +
      (mine ? '<span class="stu-tag" style="background:#be185d;color:#fff">★ আমার স্টার</span>' : '') +
      '<span class="stu-tag">' + stuEsc(q.section) + '-বিভাগ</span>' +
      '<span class="stu-tag">' + stuEsc(q.course) + '</span>' +
      (q.chapter ? '<span class="stu-tag">' + stuEsc(q.chapter) + '</span>' : '') +
      '<p style="margin:8px 0">' + stuChem(q.text) + '</p><div class="stu-qactions">' +
      '<button class="stu-btn stu-btn2" onclick="stuToggleStar(\'' + stuStarKey(q) + '\')">' +
      (mine ? '★ স্টার তুলুন' : '☆ স্টার দিন') + '</button>';
    if (q.answer) {
      h += '<button class="stu-btn stu-btn2" data-show="উত্তর/ইঙ্গিত দেখুন" data-hide="লুকান" ' +
        'onclick="stuToggle(\'' + id + '\',this)">উত্তর/ইঙ্গিত দেখুন</button>';
    }
    if (typeof q.i === 'number') {
      h += '<button class="stu-btn stu-btn2" onclick="stuOpenChapter(' + q.i + ',' + q.j + ')">অধ্যায় খুলুন</button>';
    }
    if (q.source === 'own') {
      h += '<button class="stu-btn stu-btn2" onclick="stuEditQuestion(' + q.ownIdx + ')">সম্পাদনা</button>' +
        '<button class="stu-btn stu-btn-danger" onclick="stuDeleteQuestion(' + q.ownIdx + ')">মুছে ফেলুন</button>';
    }
    h += '</div>';
    if (q.answer) h += '<div class="stu-ans" id="' + id + '">' + stuMd(q.answer) + '</div>';
    return h + '</div>';
  }).join('');
    if (filtered.length > stuQShown) {
    html += '<div class="stu-qactions"><button class="stu-btn" onclick="stuQShown+=40;stuRefresh()">আরও প্রশ্ন দেখুন (বাকি ' +
      stuBn(filtered.length - stuQShown) + 'টি)</button></div>';
  }
  return html;
}
function stuRefreshQList() {
  /* re-render whole sub-tab but keep focus simple: rebuild list only via full render on debounce */
  clearTimeout(stuRefreshQList.t);
  stuRefreshQList.t = setTimeout(function () {
    var body = stuEl('stuBody');
    if (body && stuSub === 'questions') {
      var val = stuQSearch;
      stuRenderQuestions(body);
      var inp = body.querySelector('input[type=search]');
      if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
    }
  }, 350);
}
function stuAddQuestion() {
  var year = stuEl('stuQYear').value.trim();
  var subject = stuEl('stuQSubject').value.trim();
  var section = stuEl('stuQSec').value;
  var text = stuEl('stuQText').value.trim();
  var answer = stuEl('stuQAns').value.trim();
  var editIdx = parseInt(stuEl('stuQEditIdx').value, 10);
  var msg = stuEl('stuQMsg');
  if (!text) { msg.innerHTML = '<div class="stu-warn">আগে প্রশ্নটি লিখুন।</div>'; return; }
  var list = stuOwnQuestions();
  var dup = list.some(function (q, i) {
    return i !== editIdx && (q.text || '').trim() === text && q.section === section;
  });
  if (dup) { msg.innerHTML = '<div class="stu-warn">এই প্রশ্নটি আগেই যোগ করা আছে।</div>'; return; }
  var entry = { year: year, subject: subject, section: section, text: text,
    answer: answer, added: Date.now() };
  if (editIdx >= 0 && editIdx < list.length) list[editIdx] = entry;
  else list.unshift(entry);
  if (!stuSave('nucs_questions', list)) {
    msg.innerHTML = '<div class="stu-warn">সংরক্ষণ করা যায়নি — ব্রাউজারের স্টোরেজ পূর্ণ বা বন্ধ থাকতে পারে।</div>';
    return;
  }
  stuQSource = 'own';
  stuRefresh();
}
function stuEditQuestion(idx) {
  var q = stuOwnQuestions()[idx];
  if (!q) return;
  stuEl('stuQYear').value = q.year || '';
  stuEl('stuQSubject').value = q.subject || '';
  stuEl('stuQSec').value = q.section || 'ক';
  stuEl('stuQText').value = q.text || '';
  stuEl('stuQAns').value = q.answer || '';
  stuEl('stuQEditIdx').value = idx;
  stuEl('stuQAddBtn').textContent = 'পরিবর্তন সংরক্ষণ করুন';
  stuEl('stuQText').scrollIntoView({ behavior: 'smooth', block: 'center' });
  stuEl('stuQText').focus();
}
function stuDeleteQuestion(idx) {
  var list = stuOwnQuestions();
  if (idx < 0 || idx >= list.length) return;
  if (!confirm('এই প্রশ্নটি মুছে ফেলবেন?')) return;
  list.splice(idx, 1);
  stuSave('nucs_questions', list);
  stuRefresh();
}

/* ================================================================
   3. Formula sheet (60+)
   ================================================================ */
var stuFormulas = {
  'ভৌত রসায়ন': [
    ['pH', 'pH = −log[H⁺]'], ['pOH ও Kw', 'pH + pOH = 14 (25°C); Kw = [H⁺][OH⁻] = 1.0×10⁻¹⁴'],
    ['অম্লীয় বাফার', 'pH = pKa + log([লবণ]/[অম্ল])'],
    ['ক্ষারীয় বাফার', 'pOH = pKb + log([লবণ]/[ক্ষার])'],
    ['সাম্য ধ্রুবক', 'Kc = [উৎপাদ]^সহগ / [বিক্রিয়ক]^সহগ'],
    ['Kp ও Kc', 'Kp = Kc(RT)^Δn'],
    ['গিবস শক্তি', 'ΔG = ΔH − TΔS; ΔG° = −RT ln K'],
    ['আদর্শ গ্যাস', 'PV = nRT (R = 0.0821 L·atm/mol·K = 8.314 J/mol·K)'],
    ['ভ্যান ডার ওয়ালস', '(P + an²/V²)(V − nb) = nRT'],
    ['গ্রাহামের সূত্র', 'r₁/r₂ = √(M₂/M₁)'],
    ['হারের সূত্র', 'rate = k[A]^m[B]^n'],
    ['প্রথম ক্রম', 'ln([A]₀/[A]) = kt; t½ = 0.693/k'],
    ['আরহেনিয়াস', 'k = A·e^(−Ea/RT)'],
    ['নের্নস্ট সমীকরণ', 'E = E° − (0.0592/n) log Q (25°C)'],
    ['ফ্যারাডের সূত্র', 'Q = It; 1 F = 96500 C; m = (M/nF)·Q'],
    ['স্ফুটনাঙ্ক বৃদ্ধি', 'ΔTb = Kb·m; হিমাঙ্ক অবনমন ΔTf = Kf·m'],
    ['অভিস্রবণ চাপ', 'π = CRT'],
    ['বিয়ার–ল্যাম্বার্ট', 'A = εcl']
  ],
  'অজৈব রসায়ন': [
    ['মোল সংখ্যা', 'n = ভর / মোলার ভর'],
    ['মোলারিটি', 'M = মোল / আয়তন (L)'],
    ['লঘুকরণ', 'M₁V₁ = M₂V₂'],
    ['নরমালিটি', 'N = তুল্য সংখ্যা / আয়তন (L); N = M × তুল্য গুণক'],
    ['তুল্য ভর', 'তুল্য ভর = মোলার ভর / যোজ্যতা-গুণক'],
    ['শতকরা গঠন', '% মৌল = (মৌলের মোট ভর / যৌগের মোলার ভর) × 100'],
    ['বন্ধন ক্রম', '(বন্ধনী e⁻ − প্রতিবন্ধনী e⁻) / 2'],
    ['আনুষ্ঠানিক আধান', 'যোজ্যতা e⁻ − (অবন্ধনী e⁻ + ½ বন্ধনী e⁻)'],
    ['চৌম্বক ভ্রামক', 'μ = √(n(n+2)) BM (n = অযুগ্ম e⁻)'],
    ['EAN', 'EAN = Z − জারণ অবস্থা + 2 × লিগ্যান্ড সংখ্যা'],
    ['Ksp (AB₂ ধরন)', 'Ksp = 4s³ (s = দ্রাব্যতা mol/L)'],
    ['আর্দ্রবিশ্লেষণ ধ্রুবক', 'Kh = Kw/Ka (লবণের ক্যাটায়নের জন্য Kh = Kw/Kb)'],
    ['অস্টওয়াল্ড লঘুকরণ', 'Ka = cα²/(1−α) ≈ cα²'],
    ['শতকরা ফলন', '(প্রকৃত ফলন / তাত্ত্বিক ফলন) × 100%']
  ],
  'জৈব রসায়ন': [
    ['অসম্পৃক্ততার মাত্রা (DBE)', 'DBE = (2C + 2 + N − H − X) / 2'],
    ['অ্যালকেন', 'CnH2n+2'], ['অ্যালকিন/সাইক্লোঅ্যালকেন', 'CnH2n'],
    ['অ্যালকাইন', 'CnH2n−2'], ['অ্যালকোহল (সম্পৃক্ত এক-OH)', 'CnH2n+2O'],
    ['Rf মান', 'Rf = যৌগের অতিক্রান্ত দূরত্ব / দ্রাবকের দূরত্ব'],
    ['আপেক্ষিক ঘূর্ণন', '[α] = α / (l × c)'],
    ['এনানশিওমারিক আধিক্য', 'ee% = |R − S| / (R + S) × 100'],
    ['SN1 হার', 'rate = k[RX]'], ['SN2 হার', 'rate = k[RX][Nu⁻]'],
    ['পরমাণু সাশ্রয়', '(কাঙ্ক্ষিত উৎপাদের ভর / সব বিক্রিয়কের ভর) × 100%'],
    ['হ্যামেট সমীকরণ', 'log(k/k₀) = ρσ']
  ],
  'গণিত': [
    ['দ্বিঘাত সমীকরণ', 'x = [−b ± √(b²−4ac)] / 2a'],
    ['ঘাতের অন্তরজ', 'd/dx (xⁿ) = n·x^(n−1)'],
    ['গুণফলের নিয়ম', 'd(uv)/dx = u·dv/dx + v·du/dx'],
    ['শৃঙ্খল নিয়ম', 'dy/dx = dy/du × du/dx'],
    ['eˣ ও ln x-এর অন্তরজ', 'd/dx eˣ = eˣ; d/dx ln x = 1/x'],
    ['সমাকলন (ঘাত)', '∫xⁿ dx = x^(n+1)/(n+1) + C (n ≠ −1)'],
    ['অংশায়ন সমাকলন', '∫u dv = uv − ∫v du'],
    ['বিশেষ সীমা', 'lim(x→0) sin x / x = 1'],
    ['লগের নিয়ম', 'log(ab) = log a + log b; log(aⁿ) = n log a'],
    ['দ্বিপদ বিস্তৃতি', '(a+b)ⁿ = Σ ⁿCr a^(n−r) b^r'],
    ['সমান্তর ধারা', 'Sn = n/2 [2a + (n−1)d]'],
    ['গুণোত্তর ধারা', 'Sn = a(rⁿ−1)/(r−1)'],
    ['ঢাল ও দূরত্ব', 'm = (y₂−y₁)/(x₂−x₁); d = √[(x₂−x₁)² + (y₂−y₁)²]'],
    ['ত্রিকোণমিতি', 'sin²θ + cos²θ = 1; sin 2θ = 2 sinθ cosθ']
  ],
  'পদার্থবিজ্ঞান': [
    ['গতির সমীকরণ', 'v = u + at; s = ut + ½at²; v² = u² + 2as'],
    ['নিউটনের দ্বিতীয় সূত্র', 'F = ma'],
    ['ভরবেগ', 'p = mv'],
    ['গতিশক্তি', 'Ek = ½mv²'],
    ['বিভবশক্তি', 'Ep = mgh'],
    ['কাজ ও ক্ষমতা', 'W = F·s·cosθ; P = W/t = Fv'],
    ['কেন্দ্রমুখী বল', 'F = mv²/r'],
    ['মহাকর্ষ', 'F = G·m₁m₂/r²'],
    ['কুলম্বের সূত্র', 'F = (1/4πε₀)·q₁q₂/r²'],
    ['ওহমের সূত্র', 'V = IR; P = VI = I²R'],
    ['তরঙ্গ', 'v = fλ'],
    ['লেন্স', '1/f = 1/v + 1/u'],
    ['ফোটন শক্তি', 'E = hf = hc/λ'],
    ['ডি ব্রগলি তরঙ্গদৈর্ঘ্য', 'λ = h/(mv)']
  ],
  'ICT-এর মৌলিক': [
    ['বিট ও বাইট', '1 Byte = 8 bit; 1 KB = 1024 Byte'],
    ['ধারণক্ষমতা', '1 MB = 1024 KB; 1 GB = 1024 MB; 1 TB = 1024 GB'],
    ['ডাউনলোডের সময়', 'সময় = ফাইলের আকার (bit) / গতি (bps)'],
    ['বাইনারি ওজন', '2ⁿ … 8, 4, 2, 1 (ডান থেকে বামে)'],
    ['2-এর পরিপূরক', 'বিট উল্টে 1 যোগ করলে ঋণাত্মক সংখ্যা'],
    ['ASCII', 'প্রতিটি অক্ষর 1 Byte; A = 65, a = 97, 0 = 48'],
    ['ছবির ফাইল আকার', 'পিক্সেল সংখ্যা × রঙের গভীরতা (bit)'],
    ['ডি মরগান', '¬(A∧B) = ¬A∨¬B; ¬(A∨B) = ¬A∧¬B'],
    ['ন্যুনতম নমুনায়ন', 'নমুনায়ন হার ≥ 2 × সর্বোচ্চ কম্পাঙ্ক (নাইকুইস্ট)'],
    ['ব্যান্ডউইথ', 'প্রতি সেকেন্ডে স্থানান্তরিত বিট (bps)'],
    ['IPv4', '32 bit = 4টি অক্টেট (যেমন 192.168.0.1)'],
    ['HTML মূল কাঠামো', '<html><head><title>…</title></head><body>…</body></html>']
  ]
};
function stuFormulaCount() {
  var n = 0;
  Object.keys(stuFormulas).forEach(function (k) { n += stuFormulas[k].length; });
  return n;
}
var stuFormulaGroup = 'all';
function stuRenderFormulas(body) {
  body.innerHTML = '<div class="stu-card"><h3>বিস্তারিত সূত্রের শিট</h3>' +
    '<p class="stu-muted">মোট ' + stuBn(stuFormulaCount()) + 'টি সূত্র, ' +
    stuBn(Object.keys(stuFormulas).length) + 'টি ভাগে। খুঁজতে নিচে লিখুন; কপি বাটনে সূত্রটি সাধারণ লেখা হিসেবে কপি হবে।</p>' +
    '<div class="stu-filters"><label class="stu-field"><span>সূত্র খুঁজুন</span><input type="search" id="stuFormulaQ" placeholder="যেমন pH, সমাকলন, বাইনারি" value="' +
    stuEsc(stuFormulaSearch) + '" oninput="stuFormulaSearch=this.value;stuPaintFormulas()"></label>' +
    '<label class="stu-field"><span>ভাগ</span><select onchange="stuFormulaGroup=this.value;stuPaintFormulas()">' +
    '<option value="all">সব ভাগ</option>' +
    Object.keys(stuFormulas).map(function (g) {
      return '<option value="' + stuEsc(g) + '"' +
        (stuFormulaGroup === g ? ' selected' : '') + '>' + stuEsc(g) + '</option>';
    }).join('') + '</select></label></div>' +
    '<div id="stuFormulaList"></div></div>';
  stuPaintFormulas();
}
function stuPlainFormula(t) {
  /* Plain-text copy with unicode super/subscripts instead of caret notation. */
  var sup = { '0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹',
    '+':'⁺','-':'⁻','−':'⁻','n':'ⁿ','m':'ᵐ','r':'ʳ','x':'ˣ','Δ':'Δ' };
  var sub = { '0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉','n':'ₙ' };
  function map(str, table) {
    return str.split('').map(function (c) { return table[c] || c; }).join('');
  }
  return String(t || '')
    .replace(/\^\(([^)]+)\)/g, function (_, g) { return map(g, sup); })
    .replace(/\^([A-Za-z0-9+\-−Δ]+)/g, function (_, g) { return map(g, sup); })
    .replace(/([A-Z])([0-9]+n(?:[+\-−][0-9]+)?)(?![A-Za-z0-9])/g,
      function (_, a, g) { return a + map(g.replace('+','₊').replace(/[\-−]/,'₋'), sub); })
    .replace(/([A-Za-z\]\)])([0-9]+)/g, function (_, a, g) { return a + map(g, sub); });
}
function stuCopyFormula(btn) {
  var text = stuPlainFormula(btn.getAttribute('data-copy') || '');
  function done() { btn.textContent = '✓ কপি হয়েছে'; }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () {});
  } else {
    var ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta);
    ta.select(); try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }
}
function stuPaintFormulas() {
  var box = stuEl('stuFormulaList');
  if (!box) return;
  var q = stuFormulaSearch.trim().toLowerCase();
  var html = '', shown = 0;
  Object.keys(stuFormulas).forEach(function (group) {
    if (stuFormulaGroup !== 'all' && stuFormulaGroup !== group) return;
    var items = stuFormulas[group].filter(function (f) {
      return !q || (group + ' ' + f[0] + ' ' + f[1]).toLowerCase().indexOf(q) >= 0;
    });
    if (!items.length) return;
    shown += items.length;
    html += '<h4 style="color:var(--muted,#6d28d9);margin:18px 0 6px">' + stuEsc(group) +
      ' (' + stuBn(items.length) + 'টি)</h4>' + items.map(function (f) {
        return '<div class="stu-formula"><b>' + stuChem(f[0]) + '</b><code>' + stuChem(f[1]) +
          '</code><button class="stu-btn stu-btn2" data-copy="' + stuEsc(f[0] + ': ' + f[1]) +
          '" onclick="stuCopyFormula(this)">কপি</button></div>';
      }).join('');
  });
  box.innerHTML = (q ? '<p class="stu-muted">' + stuBn(shown) + 'টি সূত্র মিলেছে</p>' : '') +
    (html || stuEmpty('🧮', 'কোনো সূত্র মিলল না',
      'অন্য শব্দ দিয়ে চেষ্টা করুন, অথবা খোঁজা মুছে সব সূত্র আবার দেখুন।',
      '<button class="stu-btn" onclick="stuFormulaSearch=\'\';stuFormulaGroup=\'all\';stuRefresh()">সব সূত্র দেখুন</button>'));
}

/* ================================================================
   4. Import notes + matching
   ================================================================ */
var stuCorpusCache = null;
function stuCorpus() {
  var data = stuData();
  if (stuCorpusCache && stuCorpusCache.n === data.length) return stuCorpusCache.rows;
  var rows = [];
  data.forEach(function (c, i) {
    (c.chapters || []).forEach(function (ch, j) {
      var text = String(ch.summary || '') + '\n' + String(ch.notes || '');
      rows.push({ i: i, j: j, course: (c.course && c.course.title) || '',
        chapter: ch.title || '', titleLower: String(ch.title || '').toLowerCase(),
        text: text, lower: text.toLowerCase() });
    });
  });
  if (data.length) stuCorpusCache = { n: data.length, rows: rows };
  return rows;
}
function stuCountHits(hay, needle, cap) {
  var n = 0, pos = hay.indexOf(needle);
  while (pos >= 0 && n < cap) { n++; pos = hay.indexOf(needle, pos + needle.length); }
  return n;
}
function stuMatchChapters(text, topN) {
  var terms = stuKeyTerms(text, 60);
  var results = [];
  stuCorpus().forEach(function (row) {
    var score = 0, hits = [];
    terms.forEach(function (t) {
      var w = t[0], weight = Math.min(t[1], 5);
      var inTitle = stuCountHits(row.titleLower, w, 3);
      var inBody = stuCountHits(row.lower, w, 10);
      var s = inTitle * 8 * weight + inBody * weight;
      if (s > 0) { score += s; if (hits.length < 6) hits.push(w); }
    });
    var norm = score / Math.sqrt(Math.max(row.lower.length, 1) / 1000 + 1);
    if (score > 0) {
      results.push({ i: row.i, j: row.j, course: row.course,
        chapter: row.chapter, score: Math.round(norm * 10) / 10, hits: hits });
    }
  });
  results.sort(function (a, b) { return b.score - a.score; });
  return results.slice(0, topN || 5);
}
function stuTextStats(text) {
  var words = stuTokens(text);
  var lines = String(text || '').split('\n').filter(function (l) { return l.trim(); }).length;
  var sentences = (String(text || '').match(/[।.!?]+/g) || []).length;
  return { words: words.length, chars: String(text || '').length, lines: lines,
    sentences: sentences, minutes: Math.max(1, Math.round(words.length / 150)) };
}
function stuAnalyseHtml(text) {
  var st = stuTextStats(text);
  var terms = stuKeyTerms(text, 15);
  var matches = stuMatchChapters(text, 5);
  var html = '<div class="stu-ok"><b>বিশ্লেষণ:</b> ' + stuBn(st.words) + 'টি শব্দ · ' + stuBn(st.chars) +
    'টি অক্ষর · ' + stuBn(st.lines) + 'টি লাইন · প্রায় ' + stuBn(st.sentences) + 'টি বাক্য · পড়তে প্রায় ' +
    stuBn(st.minutes) + ' মিনিট</div>';
  if (terms.length) {
    html += '<p><b>মূল শব্দ (ঘনঘন এসেছে):</b><br>' + terms.map(function (t) {
      return '<span class="stu-tag">' + stuEsc(t[0]) + ' ×' + stuBn(t[1]) + '</span>';
    }).join('') + '</p>';
  }
  if (!stuData().length) {
    html += '<div class="stu-note">কোর্সের তথ্য লোড হয়নি, তাই অধ্যায় মেলানো যাচ্ছে না। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।</div>';
  } else if (matches.length) {
    html += '<h4 style="color:var(--muted)">সম্ভাব্য মিলে যাওয়া অধ্যায় (মিলের স্কোর অনুযায়ী)</h4>' +
      matches.map(function (m) {
        return '<div class="stu-q"><b>' + stuEsc(m.chapter) + '</b> ' +
          '<span class="stu-tag">স্কোর ' + stuBn(m.score) + '</span><br>' +
          '<span class="stu-muted">' + stuEsc(m.course) + '</span><br>' +
          '<span class="stu-muted">মিলে যাওয়া শব্দ: ' + stuEsc(m.hits.join(', ')) + '</span>' +
          '<div class="stu-row" style="margin:8px 0 0"><button class="stu-btn stu-btn2" ' +
          'onclick="stuOpenChapter(' + m.i + ',' + m.j + ')">অধ্যায়টি খুলুন</button></div></div>';
      }).join('') +
      '<p class="stu-muted">স্কোর শব্দ মিলের ভিত্তিতে হিসাব করা — এটি সম্ভাব্য মিলের ইঙ্গিত, নিশ্চিত সিদ্ধান্ত নয়।</p>';
  } else {
    html += '<div class="stu-note">কোনো অধ্যায়ের সঙ্গে উল্লেখযোগ্য শব্দমিল পাওয়া যায়নি। আরও লেখা যোগ করে চেষ্টা করুন।</div>';
  }
  return html;
}
function stuImports() {
  var list = stuLoad('nucs_imports', []);
  return Array.isArray(list) ? list : [];
}
function stuRenderImport(body) {
  var imports = stuImports();
  var html = '<div class="stu-card"><h3>নোট ইমপোর্ট ও অধ্যায় মেলানো</h3>' +
    '<p>আপনার নোটের লেখা বসান বা টেক্সট ফাইল আপলোড করুন — সাইট শব্দ মিলিয়ে বলবে এটি সম্ভবত কোন কোর্স/অধ্যায়ের সঙ্গে মেলে। সবকিছু আপনার ব্রাউজারেই হয়, কোথাও পাঠানো হয় না।</p>' +
    '<div class="stu-note"><b>PDF ও ছবি সম্পর্কে সৎ কথা:</b> এই static (শুধু ব্রাউজারভিত্তিক) সংস্করণ PDF বা ছবি থেকে লেখা বের করতে পারে না। ' +
    'PDF থেকে লেখা কপি করে নিচে বসান, অথবা ছবির লেখা টাইপ/OCR করে বসান। .txt, .md, .csv, .json ফাইল সরাসরি পড়া যায়।</div>' +
    '<label class="stu-field"><span>নোটের শিরোনাম (ঐচ্ছিক)</span><input id="stuImpTitle" placeholder="শিরোনাম লিখুন"></label>' +
    '<label class="stu-field" style="margin-top:10px"><span>নোটের লেখা</span><textarea id="stuImpText" placeholder="এখানে নোটের লেখা বসান…" style="min-height:160px"></textarea></label>' +
    '<div class="stu-row"><input type="file" id="stuImpFile" accept=".txt,.md,.csv,.json,.pdf,image/*" onchange="stuReadFile(this)">' +
    '<button class="stu-btn" onclick="stuAnalyseImport()">বিশ্লেষণ করুন</button>' +
    '<button class="stu-btn stu-btn2" onclick="stuSaveImport()">সংরক্ষণ করুন</button></div>' +
    '<div id="stuImpOut"></div></div>';

  html += '<div class="stu-card"><h3>YouTube / ওয়েব লিংক</h3>' +
    '<div class="stu-note"><b>সৎ কথা:</b> GitHub Pages-এর static সাইট কোনো লিংক খুলে ভিডিও বা ওয়েবপেজের ভেতরের লেখা পড়তে/বিশ্লেষণ করতে পারে না — এর জন্য backend লাগে। ' +
    'তবে ভিডিও বা পেজের <b>শিরোনাম ও বিবরণ</b> কপি করে নিচে বসালে শব্দ মিলিয়ে সম্ভাব্য অধ্যায় সাজেস্ট করা যাবে।</div>' +
    '<label class="stu-field"><span>লিংক (শুধু নিজের রেফারেন্সের জন্য সংরক্ষিত হবে)</span><input id="stuLinkUrl" placeholder="https://…"></label>' +
    '<label class="stu-field" style="margin-top:10px"><span>ভিডিও/পেজের শিরোনাম ও বিবরণ</span><textarea id="stuLinkText" placeholder="শিরোনাম ও বিবরণ এখানে বসান…"></textarea></label>' +
    '<div class="stu-row"><button class="stu-btn" onclick="stuAnalyseLink()">শিরোনাম দিয়ে অধ্যায় মেলান</button></div>' +
    '<div id="stuLinkOut"></div></div>';

  html += '<div class="stu-card"><h3>সংরক্ষিত ইমপোর্ট (' + stuBn(imports.length) + 'টি)</h3>';
  if (!imports.length) {
    html += stuEmpty('🗂', 'এখনো কিছু সংরক্ষণ করা হয়নি',
      'ওপরে নোটের লেখা বসিয়ে “সংরক্ষণ করুন” চাপলেই তা এখানে থাকবে। সংরক্ষিত নোট শুধু এই ব্রাউজারের localStorage-এ থাকে।',
      '<button class="stu-btn" onclick="document.getElementById(\'stuImpText\').focus()">নোট বসাতে যান</button>');
  } else {
    html += imports.map(function (im, idx) {
      var when = im.added ? new Date(im.added).toLocaleString('bn-BD-u-nu-latn') : '';
      return '<div class="stu-q"><b>' + stuEsc(im.title || 'শিরোনামহীন নোট') + '</b><br>' +
        '<span class="stu-muted">' + stuEsc(when) + ' · ' + stuBn(im.words || 0) + 'টি শব্দ' +
        (im.topMatch ? ' · সম্ভাব্য অধ্যায়: ' + stuEsc(im.topMatch) : '') + '</span>' +
        (im.url ? '<br><span class="stu-muted">লিংক: ' + stuEsc(im.url) + '</span>' : '') +
        '<div class="stu-row" style="margin:8px 0 0">' +
        '<button class="stu-btn stu-btn2" data-show="লেখা দেখুন" data-hide="লুকান" onclick="stuToggle(\'stuImpView' + idx + '\',this)">লেখা দেখুন</button>' +
        '<button class="stu-btn stu-btn2" onclick="stuReanalyse(' + idx + ')">আবার বিশ্লেষণ</button>' +
        '<button class="stu-btn stu-btn-danger" onclick="stuDeleteImport(' + idx + ')">মুছে ফেলুন</button></div>' +
        '<div class="stu-ans" id="stuImpView' + idx + '"><div class="stu-pre">' + stuEsc(im.text || '') + '</div></div></div>';
    }).join('');
  }
  html += '<div id="stuImpListOut"></div></div>';
  body.innerHTML = html;
}
function stuReadFile(input) {
  var out = stuEl('stuImpOut');
  var file = input.files && input.files[0];
  if (!file) return;
  var name = file.name.toLowerCase();
  var isText = /\.(txt|md|csv|json)$/.test(name) || /^text\//.test(file.type) ||
    file.type === 'application/json';
  if (!isText) {
    out.innerHTML = '<div class="stu-warn"><b>' + stuEsc(file.name) + '</b> — এই static সংস্করণ PDF/ছবি থেকে লেখা বের করতে পারে না। ' +
      'অনুগ্রহ করে ফাইল থেকে লেখা কপি করে উপরের বাক্সে বসান, অথবা .txt/.md ফাইল আপলোড করুন।</div>';
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    out.innerHTML = '<div class="stu-warn">ফাইলটি 2 MB-এর বেশি বড়। ছোট অংশ কপি করে বসান।</div>';
    return;
  }
  var reader = new FileReader();
  reader.onload = function () {
    stuEl('stuImpText').value = String(reader.result || '');
    if (!stuEl('stuImpTitle').value) stuEl('stuImpTitle').value = file.name;
    stuAnalyseImport();
  };
  reader.onerror = function () {
    out.innerHTML = '<div class="stu-warn">ফাইলটি পড়া যায়নি। লেখা কপি করে বসিয়ে চেষ্টা করুন।</div>';
  };
  reader.readAsText(file);
}
function stuAnalyseImport() {
  var text = stuEl('stuImpText').value;
  var out = stuEl('stuImpOut');
  if (!text.trim()) { out.innerHTML = '<div class="stu-warn">আগে লেখা বসান বা ফাইল আপলোড করুন।</div>'; return; }
  out.innerHTML = stuAnalyseHtml(text);
}
var stuImportMaxChars = 200000;
function stuCapImportText(text, out) {
  if (text.length <= stuImportMaxChars) return text;
  if (out) out.innerHTML = '<div class="stu-note">লেখাটি অনেক বড় — প্রথম ' +
    stuBn(stuImportMaxChars) + ' অক্ষর সংরক্ষণ করা হচ্ছে, যাতে ব্রাউজারের স্টোরেজ ভরে না যায়।</div>';
  return text.slice(0, stuImportMaxChars);
}
function stuSaveImport() {
  var text = stuEl('stuImpText').value;
  var out = stuEl('stuImpOut');
  if (!text.trim()) { out.innerHTML = '<div class="stu-warn">সংরক্ষণের আগে লেখা বসান।</div>'; return; }
  text = stuCapImportText(text, out);
  var title = stuEl('stuImpTitle').value.trim() ||
    text.trim().split('\n')[0].slice(0, 60) || 'শিরোনামহীন নোট';
  var matches = stuMatchChapters(text, 1);
  var list = stuImports();
  list.unshift({ title: title, text: text, words: stuTextStats(text).words,
    topMatch: matches.length ? matches[0].chapter : '', added: Date.now() });
  list = list.slice(0, 30);
  if (!stuSave('nucs_imports', list)) {
    out.innerHTML = '<div class="stu-warn">সংরক্ষণ করা যায়নি — ব্রাউজারের স্টোরেজ পূর্ণ হতে পারে। পুরনো ইমপোর্ট মুছে আবার চেষ্টা করুন।</div>';
    return;
  }
  stuRefresh();
}
function stuAnalyseLink() {
  var url = stuEl('stuLinkUrl').value.trim();
  var text = stuEl('stuLinkText').value;
  var out = stuEl('stuLinkOut');
  if (!text.trim()) {
    out.innerHTML = '<div class="stu-warn">শুধু লিংক দিয়ে এই static সাইট কিছু পড়তে পারে না। ভিডিও/পেজের শিরোনাম ও বিবরণ কপি করে বসান।</div>';
    return;
  }
  var html = stuAnalyseHtml(text);
  html += '<div class="stu-row"><button class="stu-btn stu-btn2" onclick="stuSaveLink()">লিংকসহ সংরক্ষণ করুন</button></div>';
  if (url) html = '<p class="stu-muted">লিংক (রেফারেন্স): ' + stuEsc(url) + '</p>' + html;
  out.innerHTML = html;
}
function stuSaveLink() {
  var url = stuEl('stuLinkUrl').value.trim();
  var text = stuEl('stuLinkText').value;
  if (!text.trim()) return;
  var matches = stuMatchChapters(text, 1);
  var list = stuImports();
  text = stuCapImportText(text, null);
  list.unshift({ title: text.trim().split('\n')[0].slice(0, 60) || 'লিংক নোট',
    text: text, url: /^https?:\/\//i.test(url) ? url : '', words: stuTextStats(text).words,
    topMatch: matches.length ? matches[0].chapter : '', added: Date.now() });
  list = list.slice(0, 30);
  if (stuSave('nucs_imports', list)) stuRefresh();
  else alert('সংরক্ষণ করা যায়নি — ব্রাউজারের স্টোরেজ পূর্ণ হতে পারে।');
}
function stuReanalyse(idx) {
  var list = stuImports();
  var out = stuEl('stuImpListOut');
  if (!list[idx] || !out) return;
  out.innerHTML = '<h4 style="color:var(--muted)">' + stuEsc(list[idx].title || 'নোট') + ' — বিশ্লেষণ</h4>' +
    stuAnalyseHtml(list[idx].text || '');
  out.scrollIntoView({ behavior: 'smooth' });
}
function stuDeleteImport(idx) {
  var list = stuImports();
  if (idx < 0 || idx >= list.length) return;
  if (!confirm('এই সংরক্ষিত নোটটি মুছে ফেলবেন?')) return;
  list.splice(idx, 1);
  stuSave('nucs_imports', list);
  stuRefresh();
}

/* ================================================================
   5. Alexa panel: offline search + optional BYOK Gemini
   ================================================================ */
function stuGeminiKey() {
  try { return localStorage.getItem('nucs_gemini_key') || ''; } catch (e) { return ''; }
}
function stuRenderAlexa(body) {
  var hasKey = !!stuGeminiKey();
  var html = '<div class="stu-card"><h3>Alexa — এই সাইটে যেভাবে কাজ করে</h3>' +
    '<div class="stu-note"><b>সৎ কথা:</b> GitHub Pages শুধু static ফাইল পরিবেশন করে; এখানে backend নেই, তাই ব্যক্তিগত সাইটের বিল্ট-ইন Alexa AI এই public সংস্করণে চালানো যায় না। ' +
    'এর বদলে দুটি উপায় আছে: <b>(1) অফলাইন মোড</b> — আপনার প্রশ্নের শব্দ মিলিয়ে সাইটের নোট থেকেই সেরা অংশ খুঁজে দেখানো হয়; ' +
    '<b>(2) নিজের API key</b> — চাইলে আপনার নিজের ফ্রি Gemini API key বসিয়ে সরাসরি Google-এর সঙ্গে চ্যাট করতে পারবেন।</div>' +
    '<h4 style="color:var(--muted,#6d28d9)">অফলাইন মোড: নোট থেকে খুঁজুন</h4>' +
    '<div class="stu-keyrow"><label class="stu-field"><span>আপনার প্রশ্ন</span><input id="stuAskOffline" placeholder="যেমন: বাফার দ্রবণ কীভাবে কাজ করে?"></label>' +
    '<button class="stu-btn" onclick="stuAskOffline()">নোটে খুঁজুন</button></div>' +
    '<div id="stuOfflineOut"></div></div>';

  html += '<div class="stu-card"><h3>নিজের Gemini API key দিয়ে চ্যাট (ঐচ্ছিক)</h3>' +
    '<div class="stu-warn"><b>নিরাপত্তা:</b> key-টি শুধু <b>আপনার এই ব্রাউজারের localStorage</b>-এ থাকে; সাইটের কোড বা GitHub রিপোতে কোনো key নেই এবং key কোথাও পাঠানো হয় না — শুধু Google-এর API-তে আপনার প্রশ্নের সঙ্গে যায়। ' +
    '<b>নিজের key কখনো কারো সঙ্গে শেয়ার করবেন না</b> এবং অন্যের কম্পিউটার/ফোনে বসাবেন না। কাজ শেষে নিচের বাটনে মুছে ফেলতে পারবেন। ' +
    'ফ্রি key পাওয়া যায় Google AI Studio থেকে (aistudio.google.com)।</div>' +
    (hasKey
      ? '<div class="stu-ok">আপনার key এই ব্রাউজারে সংরক্ষিত আছে (নিরাপত্তার জন্য দেখানো হচ্ছে না)।</div>' +
        '<div class="stu-row"><button class="stu-btn stu-btn-danger" onclick="stuDeleteKey()">সংরক্ষিত key মুছে ফেলুন</button></div>'
      : '<div class="stu-keyrow"><label class="stu-field"><span>Gemini API key (লুকানো থাকবে)</span>' +
        '<input type="password" id="stuKeyIn" placeholder="আপনার Gemini API key বসান" autocomplete="off" spellcheck="false"></label>' +
        '<button class="stu-btn2" type="button" onclick="stuToggleKeyView(this)" aria-label="key দেখান বা লুকান">👁 দেখুন</button>' +
        '<button class="stu-btn" onclick="stuSaveKey()">key সংরক্ষণ করুন</button></div>') +
    '<div id="stuKeyMsg"></div>' +
    '<h4 style="color:var(--muted,#6d28d9)">Alexa-কে জিজ্ঞেস করুন</h4>' +
    '<div id="stuChatBox" class="stu-chatbox" aria-live="polite">' + stuChatHtml() + '</div>' +
    '<label class="stu-field"><span>আপনার প্রশ্ন</span><textarea id="stuChatIn" placeholder="প্রশ্ন লিখুন… (বাংলায় উত্তর পাবেন; Enter চাপলেই পাঠানো হবে, নতুন লাইনের জন্য Shift+Enter)"></textarea></label>' +
    '<div class="stu-qactions"><button class="stu-btn" id="stuSendBtn" onclick="stuSendChat()">পাঠান ➤</button>' +
    '<button class="stu-btn stu-btn2" onclick="stuClearChat()">চ্যাট মুছুন</button></div>' +
    '<p class="stu-muted">উত্তর Google Gemini থেকে আসে; ফ্রি সীমা ও মডেলের প্রাপ্যতা Google-এর ওপর নির্ভর করে। চ্যাটের ইতিহাস সংরক্ষণ করা হয় না।</p></div>';
  body.innerHTML = html;
  var off = stuEl('stuAskOffline');
  if (off) off.addEventListener('keydown', function (e) { if (e.key === 'Enter') stuAskOffline(); });
  stuScrollChat();
  var chatIn = stuEl('stuChatIn');
  if (chatIn) chatIn.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); stuSendChat(); }
  });
}
function stuScrollChat() {
  var box = stuEl('stuChatBox');
  if (box) box.scrollTop = box.scrollHeight;
}
function stuToggleKeyView(btn) {
  var inp = stuEl('stuKeyIn');
  if (!inp) return;
  var show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  if (btn) btn.textContent = show ? '🙈 লুকান' : '👁 দেখুন';
}
function stuSuggest(q) {
  var off = stuEl('stuAskOffline');
  if (off) { off.value = q; stuAskOffline(); off.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}
function stuChatHtml() {
  if (!stuChat.length) {
    return '<div class="stu-msgrow stu-msgrow-ai"><div class="stu-avatar" aria-hidden="true">🤖</div>' +
      '<div class="stu-bubble"><b class="stu-who">Alexa</b>' +
      '<p>আসসালামু আলাইকুম! আমি Alexa। রসায়নের যেকোনো প্রশ্ন করুন — অফলাইনে নোট থেকে খুঁজতে ওপরের বাক্সটি ব্যবহার করুন, ' +
      'আর সরাসরি চ্যাটের জন্য নিজের Gemini API key বসান।</p>' +
      '<div class="stu-qactions">' +
      '<button class="stu-btn2" onclick="stuSuggest(\'বাফার দ্রবণ কীভাবে কাজ করে?\')">বাফার দ্রবণ কীভাবে কাজ করে?</button>' +
      '<button class="stu-btn2" onclick="stuSuggest(\'SN1 ও SN2 বিক্রিয়ার পার্থক্য\')">SN1 ও SN2-এর পার্থক্য</button>' +
      '<button class="stu-btn2" onclick="stuSuggest(\'pH নির্ণয়ের গাণিতিক সমস্যা\')">pH-এর গাণিতিক সমস্যা</button>' +
      '</div></div></div>';
  }
  return stuChat.map(function (m) {
    var user = m.role === 'user';
    return '<div class="stu-msgrow ' + (user ? 'stu-msgrow-user' : 'stu-msgrow-ai') + '">' +
      '<div class="stu-avatar' + (user ? ' stu-avatar-user' : '') + '" aria-hidden="true">' +
      (user ? '🧑‍🎓' : '🤖') + '</div>' +
      '<div class="stu-bubble"><b class="stu-who">' + (user ? 'আপনি' : 'Alexa') + '</b>' +
      (user ? '<p>' + stuEsc(m.text) + '</p>' : stuMd(m.text)) +
      '</div></div>';
  }).join('');
}
function stuOfflineSearch(question) {
  var terms = stuKeyTerms(question, 12).map(function (t) { return t[0]; });
  if (!terms.length) {
    terms = stuTokens(question).filter(function (w) { return !stuStop[w]; });
  }
  var results = [];
  stuCorpus().forEach(function (row) {
    var score = 0, firstPos = -1;
    terms.forEach(function (w) {
      if (row.titleLower.indexOf(w) >= 0) score += 10;
      score += stuCountHits(row.lower, w, 8) * 2;
      var pos = row.lower.indexOf(w);
      if (pos >= 0 && (firstPos < 0 || pos < firstPos)) firstPos = pos;
    });
    if (score > 0) {
      var from = firstPos < 0 ? 0 : firstPos;
      var start = Math.max(0, from - 140);
      var excerpt = (start > 0 ? '…' : '') +
        row.text.slice(start, from + 320).replace(/\s+/g, ' ') + '…';
      results.push({ i: row.i, j: row.j, course: row.course,
        chapter: row.chapter, score: score, excerpt: excerpt });
    }
  });
  /* Flashcards often hold the exact short answer. */
  if (typeof allCards !== 'undefined' && Array.isArray(allCards)) {
    allCards.forEach(function (f) {
      var hay = (String(f.front || '') + ' ' + String(f.back || '')).toLowerCase();
      var score = 0;
      terms.forEach(function (w) { score += stuCountHits(hay, w, 4) * 6; });
      if (score > 0) {
        results.push({ i: -1, j: -1, course: f.course || '',
          chapter: 'ফ্ল্যাশকার্ড · ' + (f.chapter || ''), score: score,
          excerpt: String(f.front || '') + ' — ' + String(f.back || '') });
      }
    });
  }
  results.sort(function (a, b) { return b.score - a.score; });
  return results.slice(0, 5);
}
function stuAskOffline() {
  var q = stuEl('stuAskOffline').value.trim();
  var out = stuEl('stuOfflineOut');
  if (!q) { out.innerHTML = '<div class="stu-warn">আগে প্রশ্নটি লিখুন।</div>'; return; }
  if (!stuData().length) {
    out.innerHTML = '<div class="stu-warn">কোর্সের নোট এখনো লোড হয়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।</div>';
    return;
  }
  var hits = stuOfflineSearch(q);
  if (!hits.length) {
    out.innerHTML = '<div class="stu-note">নোটে মিলে যাওয়া অংশ পাওয়া যায়নি। মূল শব্দগুলো দিয়ে আবার চেষ্টা করুন, ' +
      'যেমন শুধু "বাফার" বা "কার্বোক্যাটায়ন"। চাইলে নিজের Gemini key দিয়ে নিচে সরাসরি জিজ্ঞেস করতে পারেন।</div>';
    return;
  }
  out.innerHTML = '<p class="stu-muted">নোট থেকে সবচেয়ে মিলে যাওয়া অংশগুলো:</p>' + hits.map(function (h) {
    return '<div class="stu-q"><b>' + stuEsc(h.chapter) + '</b><br>' +
      '<span class="stu-muted">' + stuEsc(h.course) + '</span><p>' + stuChem(h.excerpt) + '</p>' +
      (h.i >= 0 ? '<button class="stu-btn stu-btn2" onclick="stuOpenChapter(' + h.i + ',' + h.j + ')">পুরো অধ্যায় খুলুন</button>' : '') +
      '</div>';
  }).join('');
}
function stuClearChat() {
  stuChat = [];
  var box = stuEl('stuChatBox');
  if (box) box.innerHTML = stuChatHtml();
}
function stuSaveKey() {
  var v = stuEl('stuKeyIn').value.replace(/\s+/g, '');
  var msg = stuEl('stuKeyMsg');
  if (!v) { msg.innerHTML = '<div class="stu-warn">আগে key-টি বসান।</div>'; return; }
  try { localStorage.setItem('nucs_gemini_key', v); }
  catch (e) {
    msg.innerHTML = '<div class="stu-warn">key সংরক্ষণ করা যায়নি — ব্রাউজারের স্টোরেজ বন্ধ থাকতে পারে।</div>';
    return;
  }
  showStudy();
}
function stuDeleteKey() {
  try { localStorage.removeItem('nucs_gemini_key'); } catch (e) {}
  showStudy();
}
function stuSendChat() {
  if (stuBusy) return;
  var input = stuEl('stuChatIn');
  var q = input.value.trim();
  if (!q) return;
  var key = stuGeminiKey();
  if (!key) {
    stuChat.push({ role: 'user', text: q, exclude: true });
    stuChat.push({ role: 'ai', exclude: true, text: 'চ্যাট করতে হলে উপরে আপনার নিজের ফ্রি Gemini API key বসাতে হবে। ' +
      'key ছাড়া অফলাইন মোডে নোট থেকে খুঁজতে পারেন।' });
    input.value = '';
    stuEl('stuChatBox').innerHTML = stuChatHtml();
    stuScrollChat();
    return;
  }
  stuChat.push({ role: 'user', text: q });
  input.value = '';
  stuEl('stuChatBox').innerHTML = stuChatHtml() +
    '<div class="stu-msgrow stu-msgrow-ai"><div class="stu-avatar" aria-hidden="true">🤖</div>' +
    '<div class="stu-bubble"><b class="stu-who">Alexa</b>' +
    '<span class="stu-typing" aria-label="Alexa ভাবছে"><i></i><i></i><i></i></span></div></div>';
  stuScrollChat();
  stuBusy = true;
  var btn = stuEl('stuSendBtn');
  if (btn) btn.disabled = true;

  var context = '';
  try {
    var hits = stuOfflineSearch(q).slice(0, 2);
    if (hits.length) {
      context = '\n\nসাইটের নোট থেকে প্রাসঙ্গিক অংশ (সম্ভব হলে এর ভিত্তিতে উত্তর দাও):\n' +
        hits.map(function (h) { return '[' + h.chapter + '] ' + h.excerpt; }).join('\n');
    }
  } catch (e) { context = ''; }

  var history = stuChat.filter(function (m) { return !m.exclude; })
    .slice(-8).map(function (m) {
      return { role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] };
    });
  if (history.length && context) {
    var last = history[history.length - 1];
    last.parts[0].text = last.parts[0].text + context;
  }

  var payload = JSON.stringify({
    systemInstruction: { parts: [{ text:
      'তুমি Alexa, জাতীয় বিশ্ববিদ্যালয়ের প্রথম বর্ষের রসায়ন শিক্ষার্থীদের জন্য একজন টিউটর। ' +
      'সবসময় বাংলায় (বাংলা লিপিতে) সহজ ও ধাপে ধাপে উত্তর দাও। গাণিতিক সমস্যায় প্রতিটি ধাপ দেখাও। ' +
      'নিশ্চিত না হলে সৎভাবে বলো। উত্তরে প্রয়োজনে ছোট শিরোনাম ও তালিকা ব্যবহার করতে পারো।' }] },
    contents: history
  });
  /* Model names retire over time; fall through to the next one only
     when Google says the model itself is unavailable (404/400),
     never on auth/quota errors. */
  var models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  function tryModel(idx) {
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 60000) : null;
    return fetch('https://generativelanguage.googleapis.com/v1beta/models/' +
      models[idx] + ':generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: payload,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) {
          var em = (data && data.error && data.error.message) || ('HTTP ' + r.status);
          var err = new Error(em + ' (স্ট্যাটাস ' + r.status + ')');
          err.status = r.status;
          throw err;
        }
        return data;
      });
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      if ((err.status === 404 || err.status === 400) && idx + 1 < models.length) {
        return tryModel(idx + 1);
      }
      if (err && err.name === 'AbortError') {
        throw new Error('উত্তর পেতে অনেক সময় লাগছে (60 সেকেন্ড)। ইন্টারনেট যাচাই করে আবার চেষ্টা করুন।');
      }
      throw err;
    });
  }
  tryModel(0).then(function (data) {
    var text = '';
    try {
      text = data.candidates[0].content.parts.map(function (p) { return p.text || ''; }).join('');
    } catch (e) { text = ''; }
    if (!text) {
      var reason = (data && data.promptFeedback && data.promptFeedback.blockReason) || '';
      text = 'দুঃখিত, কোনো উত্তর পাওয়া যায়নি' + (reason ? ' (কারণ: ' + reason + ')' : '') +
        '। প্রশ্নটি অন্যভাবে লিখে আবার চেষ্টা করুন।';
    }
    stuChat.push({ role: 'ai', text: text });
  }).catch(function (err) {
    stuChat.push({ role: 'ai', exclude: true, text: 'সংযোগে সমস্যা হয়েছে: ' + String(err && err.message || err) +
      '\n\nসম্ভাব্য কারণ: key ভুল বা মেয়াদ শেষ, ফ্রি সীমা শেষ, ইন্টারনেট সংযোগ নেই, অথবা মডেলটি এখন পাওয়া যাচ্ছে না। ' +
      'key যাচাই করে আবার চেষ্টা করুন; ততক্ষণে অফলাইন মোডে নোট থেকে খুঁজতে পারেন।' });
  }).then(function () {
    stuBusy = false;
    var box = stuEl('stuChatBox');
    if (box) { box.innerHTML = stuChatHtml(); stuScrollChat(); }
    var b = stuEl('stuSendBtn');
    if (b) b.disabled = false;
  });
}
/* Exposed for reuse / verification. */
window.stuChem=stuChem;window.stuBn=stuBn;
