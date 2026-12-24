/* NU Chemistry Study — premium layer (v14)
   Focus timer, bookmarks, continue-reading, reading comfort controls,
   daily fact, achievement badges, keyboard shortcuts. All client-side. */
(function(){
'use strict';
var esc=window.esc||function(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var bn=window.bnNum||window.bn||function(n){return String(n).replace(/[\u09E6-\u09EF]/g,function(d){return String(d.charCodeAt(0)-0x09E6);});};
function lsGet(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}

/* ---------- Daily chemistry fact ---------- */
var FACTS=[
'পানির অণুতে H–O–H কোণ 104.5° — এই বাঁকানো আকৃতির কারণেই পানি এত ভালো দ্রাবক।',
'pH স্কেল লগারিদমিক: pH 3 মানে pH 4-এর চেয়ে 10 গুণ বেশি অম্লীয়।',
'হীরা ও গ্রাফাইট দুটোই কার্বন, কিন্তু বন্ধনের ধরন আলাদা বলে ধর্ম সম্পূর্ণ ভিন্ন।',
'এক মোল গ্যাস STP-তে 22.4 লিটার জায়গা নেয় — অ্যাভোগাড্রোর ধ্রুবক 6.022×10²³।',
'লেবুর রসের pH প্রায় 2, আর বিশুদ্ধ পানির pH 7।',
'সোডিয়াম পানিতে ফেললে আগুন ধরে, কিন্তু খাবার লবণে (NaCl) সেটি নিরাপদ — বন্ধনই সব বদলে দেয়।',
'তাপমাত্রা 10°C বাড়লে অনেক বিক্রিয়ার হার প্রায় দ্বিগুণ হয়ে যায়।',
'রক্তের pH প্রায় 7.4 — বাফার ব্যবস্থা এটিকে স্থির রাখে।',
'অক্সিজেনের পর ভূত্বকে সবচেয়ে বেশি মৌল সিলিকন।',
'বরফ পানিতে ভাসে কারণ কঠিন অবস্থায় পানির ঘনত্ব তরলের চেয়ে কম — প্রায় সব পদার্থের উল্টো।',
'হাইড্রোজেন মহাবিশ্বের সবচেয়ে হালকা ও সবচেয়ে বেশি পরিমাণে থাকা মৌল।',
'ক্যাটালিস্ট বিক্রিয়ার হার বাড়ায়, কিন্তু নিজে শেষ পর্যন্ত অপরিবর্তিত থাকে।',
'ইলেকট্রন আবিষ্কার করেন জে. জে. থমসন (1897), প্রোটনের ধারণা দেন রাদারফোর্ড।',
'NaCl স্ফটিকে প্রতিটি Na⁺-কে ঘিরে থাকে 6টি Cl⁻ — সমন্বয় সংখ্যা 6।',
'শক্তিশালী অম্ল ও শক্তিশালী ক্ষারের প্রশমন তাপ প্রায় −57.1 kJ/mol।',
'আলোর বেগে চললে ভর অসীম হতো — তাই ফোটনের স্থির ভর শূন্য।',
'ক্যালকুলাসে অন্তরজ মানে তাৎক্ষণিক পরিবর্তনের হার — বিক্রিয়ার হার বুঝতে এটাই মূল।',
'মিথেনের চতুস্তলকীয় কোণ 109.5°, অ্যামোনিয়ার পিরামিডীয় কোণ 107°।',
'তামার তারে বিদ্যুৎ চলে মুক্ত ইলেকট্রনের স্রোতের কারণে।',
'আয়োডিন গরম করলে তরল না হয়ে সরাসরি বেগুনি বাষ্প হয় — ঊর্ধ্বপাতন।',
'DNA-র দ্বি-হেলিক্স ধরে রাখে হাইড্রোজেন বন্ধন।',
'সাবান পানির পৃষ্ঠটান কমিয়ে ময়লা তুলতে সাহায্য করে।',
'হিলিয়াম বেলুন ওপরে ওঠে কারণ হিলিয়াম বাতাসের চেয়ে হালকা।',
'লোহায় মরিচা ধরা একটি ধীর জারণ বিক্রিয়া — অক্সিজেন ও পানি দুটোই লাগে।',
'কার্বন-14-এর অর্ধায়ু প্রায় 5,730 বছর — পুরনো নমুনার বয়স মাপতে ব্যবহৃত হয়।',
'এক ফোঁটা পানিতে প্রায় 1.67×10²¹টি অণু থাকে।',
'টাংস্টেনের গলনাঙ্ক সব ধাতুর মধ্যে সর্বোচ্চ, প্রায় 3,422°C।',
'ফ্লোরিন সবচেয়ে বেশি তড়িৎ-ঋণাত্মক মৌল।',
'চিনি পানিতে দ্রবীভূত হয় হাইড্রোজেন বন্ধনের কারণে, তেল হয় না।',
'বজ্রপাতের তাপে বাতাসের নাইট্রোজেন অক্সাইডে পরিণত হয়ে মাটিতে সার জোগায়।'
];
window.premFact=function(){
  var d=new Date(),start=new Date(d.getFullYear(),0,0);
  var day=Math.floor((d-start)/86400000);
  return FACTS[day%FACTS.length];
};

/* ---------- Bookmarks + continue reading ---------- */
window.premBookmarks=function(){return lsGet('nucs_bookmarks',[]);};
window.premIsBookmarked=function(i,j){
  return premBookmarks().some(function(b){return b.i===i&&b.j===j;});
};
window.premToggleBookmark=function(i,j,title,course,btn){
  var list=premBookmarks(),idx=-1;
  list.forEach(function(b,k){if(b.i===i&&b.j===j)idx=k;});
  if(idx>=0)list.splice(idx,1);
  else list.unshift({i:i,j:j,title:title,course:course,at:Date.now()});
  lsSet('nucs_bookmarks',list.slice(0,60));
  if(btn){var on=idx<0;btn.textContent=on?'🔖 বুকমার্ক করা আছে':'🔖 বুকমার্ক করুন';
    btn.classList.toggle('prem-on',on);btn.setAttribute('aria-pressed',on?'true':'false');}
  if(idx<0&&typeof featAward==='function')featAward(2,'bookmark-'+i+'-'+j);
};
window.premTrackReading=function(i,j,title,course){
  var list=lsGet('nucs_recent',[]).filter(function(r){return !(r.i===i&&r.j===j);});
  list.unshift({i:i,j:j,title:title,course:course,at:Date.now()});
  lsSet('nucs_recent',list.slice(0,12));
};
window.premReadingProgress=function(i,j){
  var p=lsGet('nucs_readprog',{});return p[i+':'+j]||0;
};
var progTimer=null;
window.premWatchProgress=function(i,j){
  function onScroll(){
    var art=document.querySelector('.article');if(!art)return;
    var r=art.getBoundingClientRect(),total=art.offsetHeight-window.innerHeight;
    if(total<=0)return;
    var pct=Math.max(0,Math.min(100,Math.round(-r.top/total*100)));
    var bar=document.getElementById('premReadBar');
    if(bar)bar.style.width=pct+'%';
    clearTimeout(progTimer);
    progTimer=setTimeout(function(){
      var p=lsGet('nucs_readprog',{}),k=i+':'+j;
      if(pct>(p[k]||0)){p[k]=pct;lsSet('nucs_readprog',p);}
    },400);
  }
  window.removeEventListener('scroll',window.__premScroll||function(){});
  window.__premScroll=onScroll;
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();
};

/* ---------- Reading comfort: font size + reading mode ---------- */
window.premFontSize=function(){return lsGet('nucs_fontsize',100);};
window.premApplyFont=function(){
  var v=premFontSize();
  document.documentElement.style.setProperty('--read-scale',(v/100).toFixed(2));
  document.documentElement.style.setProperty('--note-font',(1.06*v/100).toFixed(3)+'rem');
};
window.premFontStep=function(d){
  var v=Math.max(80,Math.min(160,premFontSize()+d*5));
  lsSet('nucs_fontsize',v);var rd=lsGet('nucs_reading',{});rd.font=v;lsSet('nucs_reading',rd);premApplyFont();
  var el=document.getElementById('premFontVal');if(el)el.textContent=bn(v)+'%';
};
window.premToggleReadMode=function(btn){
  var on=document.body.classList.toggle('reading-mode');
  lsSet('nucs_readmode',on);
  if(btn){btn.textContent=on?'📖 রিডিং মোড চালু':'📖 রিডিং মোড';
    btn.classList.toggle('prem-on',on);btn.setAttribute('aria-pressed',on?'true':'false');}
};

/* Chapter toolbar injected by app.js */
window.premChapterBar=function(i,j,title,course){
  var bm=premIsBookmarked(i,j),pct=premReadingProgress(i,j);
  var rm=lsGet('nucs_readmode',false);
  return '<div class="prem-readbar" aria-hidden="true"><span id="premReadBar" style="width:'+pct+'%"></span></div>'+
  '<div class="prem-toolbar" role="group" aria-label="পড়ার সরঞ্জাম">'+
  '<button type="button" class="prem-tool'+(bm?' prem-on':'')+'" aria-pressed="'+bm+'" onclick="premToggleBookmark('+i+','+j+','+JSON.stringify(title).replace(/"/g,'&quot;')+','+JSON.stringify(course).replace(/"/g,'&quot;')+',this)">🔖 '+(bm?'বুকমার্ক করা আছে':'বুকমার্ক করুন')+'</button>'+
  '<span class="prem-fontctl"><button type="button" class="prem-tool" onclick="premFontStep(-1)" aria-label="লেখা ছোট করুন">অ−</button>'+
  '<span id="premFontVal" class="prem-fontval">'+bn(premFontSize())+'%</span>'+
  '<button type="button" class="prem-tool" onclick="premFontStep(1)" aria-label="লেখা বড় করুন">অ+</button></span>'+
  '<button type="button" class="prem-tool'+(rm?' prem-on':'')+'" aria-pressed="'+rm+'" onclick="premToggleReadMode(this)">📖 রিডিং মোড'+(rm?' চালু':'')+'</button>'+
  '<button type="button" class="prem-tool" onclick="window.print()">🖨 ছাপান / PDF</button>'+
  (pct>0?'<span class="meta">আগে '+bn(pct)+'% পড়া হয়েছে</span>':'')+
  '</div>';
};

/* ---------- Focus / Pomodoro timer ---------- */
var focus={left:25*60,total:25*60,timer:null,running:false,mode:'focus'};
function focusPaint(){
  var el=document.getElementById('premFocusTime');if(!el)return;
  var m=Math.floor(focus.left/60),s=focus.left%60;
  el.textContent=bn(String(m).padStart(2,'0'))+':'+bn(String(s).padStart(2,'0'));
  var ring=document.getElementById('premFocusRing');
  if(ring){var c=2*Math.PI*54;ring.style.strokeDashoffset=(c*(1-focus.left/focus.total)).toFixed(1);}
  var btn=document.getElementById('premFocusBtn');
  if(btn)btn.textContent=focus.running?'⏸ থামান':'▶ শুরু করুন';
  var lbl=document.getElementById('premFocusMode');
  if(lbl)lbl.textContent=focus.mode==='focus'?'🎯 মনোযোগ':'☕ বিরতি';
  /* Preset buttons: the chosen duration is visibly selected. */
  document.querySelectorAll('.prem-preset').forEach(function(b){
    var on=focus.mode==='focus'&&+b.dataset.min*60===focus.total;
    b.classList.toggle('prem-on',on);
    b.setAttribute('aria-pressed',on?'true':'false');
  });
}
window.premFocusSet=function(min){
  focus.total=focus.left=min*60;focus.mode='focus';
  clearInterval(focus.timer);focus.running=false;focusPaint();
};
window.premFocusToggle=function(){
  if(focus.running){clearInterval(focus.timer);focus.running=false;focusPaint();return;}
  focus.running=true;focusPaint();
  focus.timer=setInterval(function(){
    focus.left--;
    if(focus.left<=0){
      clearInterval(focus.timer);focus.running=false;
      try{var ctx=new (window.AudioContext||window.webkitAudioContext)();
        var o=ctx.createOscillator(),g=ctx.createGain();
        o.connect(g);g.connect(ctx.destination);o.frequency.value=880;
        g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+1.2);
        o.start();o.stop(ctx.currentTime+1.2);}catch(e){}
      if(focus.mode==='focus'){
        var log=lsGet('nucs_focuslog',[]);
        log.unshift({min:Math.round(focus.total/60),at:Date.now()});
        lsSet('nucs_focuslog',log.slice(0,100));
        if(typeof featAward==='function')featAward(10,'focus-'+Date.now());
        focus.mode='break';focus.total=focus.left=5*60;
        var note=document.getElementById('premFocusNote');
        if(note)note.textContent='🎉 এক সেশন শেষ! 5 মিনিটের বিরতি নিন, তারপর আবার শুরু করুন।';
      }else{
        focus.mode='focus';focus.total=focus.left=25*60;
        var note2=document.getElementById('premFocusNote');
        if(note2)note2.textContent='বিরতি শেষ — আবার পড়ায় ফিরুন!';
      }
      premPaintBadges();
    }
    focusPaint();
  },1000);
};
window.premFocusReset=function(){
  clearInterval(focus.timer);focus.running=false;
  focus.mode='focus';focus.left=focus.total;focusPaint();
};
function focusStats(){
  var log=lsGet('nucs_focuslog',[]),today=new Date().toDateString();
  var mins=log.filter(function(x){return new Date(x.at).toDateString()===today;})
    .reduce(function(a,x){return a+x.min;},0);
  return {sessions:log.length,todayMin:mins,
    totalMin:log.reduce(function(a,x){return a+x.min;},0)};
}

/* ---------- Achievement badges ---------- */
window.premBadges=function(){
  var pts=0,streak=0;
  try{var s=lsGet('nucs_streak',null);
    if(s){pts=s.points||0;streak=s.count||0;}}catch(e){}
  var tests=lsGet('nucs_testhistory',[]).length;
  var bm=premBookmarks().length,fs=focusStats();
  var read=Object.keys(lsGet('nucs_readprog',{})).filter(function(k){
    return lsGet('nucs_readprog',{})[k]>=80;}).length;
  return [
    {icon:'🌱',name:'শুরু করেছেন',desc:'প্রথম পয়েন্ট অর্জন',got:pts>0||bm>0||read>0},
    {icon:'🔥',name:'3 দিনের স্ট্রিক',desc:'টানা 3 দিন পড়া',got:streak>=3},
    {icon:'⭐',name:'100 পয়েন্ট',desc:'মোট 100 পয়েন্ট',got:pts>=100},
    {icon:'🏆',name:'500 পয়েন্ট',desc:'মোট 500 পয়েন্ট',got:pts>=500},
    {icon:'📝',name:'পরীক্ষার্থী',desc:'5টি মডেল টেস্ট',got:tests>=5},
    {icon:'🔖',name:'সংগ্রাহক',desc:'10টি বুকমার্ক',got:bm>=10},
    {icon:'🎯',name:'মনোযোগী',desc:'5টি ফোকাস সেশন',got:fs.sessions>=5},
    {icon:'📚',name:'পাঠক',desc:'10টি অধ্যায় 80%+ পড়া',got:read>=10}
  ];
};
window.premPaintBadges=function(){
  var el=document.getElementById('premBadges');if(!el)return;
  el.innerHTML=premBadges().map(function(b){
    return '<div class="prem-badge'+(b.got?' got':' locked')+'" title="'+esc(b.desc)+'">'+
      '<span class="prem-badge-icon">'+b.icon+'</span><b>'+esc(b.name)+'</b>'+
      '<small>'+esc(b.desc)+'</small>'+
      '<span class="prem-badge-state">'+(b.got?'✓ অর্জিত':'🔒 এখনো পাননি')+'</span></div>';
  }).join('');
};

/* ---------- Home premium section ---------- */
window.premHomeSection=function(){
  var recent=lsGet('nucs_recent',[]),bm=premBookmarks(),fs=focusStats();
  var html='<div class="panel prem-fact"><h3>💡 আজকের রসায়ন তথ্য</h3><p>'+esc(premFact())+'</p></div>';
  if(recent.length){
    html+='<div class="panel prem-continue"><h3>▶ পড়া চালিয়ে যান</h3>'+
      recent.slice(0,3).map(function(r){
        var pct=premReadingProgress(r.i,r.j);
        return '<button type="button" class="chapter" onclick="showChapter('+r.i+','+r.j+')"><b>'+esc(r.title)+'</b>'+
          '<span class="meta" style="display:block">'+esc(r.course)+(pct?' · '+bn(pct)+'% পড়া':'')+'</span>'+
          (pct?'<span class="progress"><span style="width:'+pct+'%"></span></span>':'')+'</button>';
      }).join('')+'</div>';
  }
  if(bm.length){
    html+='<div class="panel prem-bookmarks"><h3>🔖 আমার বুকমার্ক</h3>'+
      bm.slice(0,6).map(function(b){
        return '<button type="button" class="chapter" onclick="showChapter('+b.i+','+b.j+')"><b>'+esc(b.title)+'</b>'+
          '<span class="meta" style="display:block">'+esc(b.course)+'</span></button>';
      }).join('')+'</div>';
  }
  html+='<div class="panel prem-focus"><h3>🎯 ফোকাস টাইমার</h3>'+
    '<div class="prem-focus-wrap"><svg class="prem-ring" viewBox="0 0 120 120" aria-hidden="true">'+
    '<circle cx="60" cy="60" r="54" class="prem-ring-bg"/><circle id="premFocusRing" cx="60" cy="60" r="54" class="prem-ring-fg"/></svg>'+
    '<div class="prem-focus-center"><div id="premFocusTime" class="prem-focus-time">25:00</div>'+
    '<div id="premFocusMode" class="prem-focus-mode">🎯 মনোযোগ</div></div></div>'+
    '<div class="prem-focus-btns" role="group" aria-label="ফোকাসের সময় বেছে নিন">'+
    '<button type="button" class="prem-preset" data-min="25" aria-pressed="true" onclick="premFocusSet(25)">25 মিনিট</button>'+
    '<button type="button" class="prem-preset" data-min="50" aria-pressed="false" onclick="premFocusSet(50)">50 মিনিট</button>'+
    '<button type="button" class="prem-preset" data-min="90" aria-pressed="false" onclick="premFocusSet(90)">90 মিনিট</button></div>'+
    '<div class="prem-focus-btns prem-focus-actions">'+
    '<button type="button" id="premFocusBtn" class="prem-focus-start" onclick="premFocusToggle()">▶ শুরু করুন</button>'+
    '<button type="button" class="prem-tool" onclick="premFocusReset()">↺ রিসেট</button></div>'+
    '<p id="premFocusNote" class="meta" aria-live="polite">আজ '+bn(fs.todayMin)+' মিনিট ফোকাস পড়া · মোট '+bn(fs.sessions)+'টি সেশন</p></div>';
  html+='<div class="panel prem-badges-panel"><h3>🏅 আমার ব্যাজ</h3><div id="premBadges" class="prem-badges"></div></div>';
  setTimeout(function(){focusPaint();premPaintBadges();},0);
  return html;
};

/* ---------- Keyboard shortcuts ---------- */
document.addEventListener('keydown',function(e){
  var tag=(e.target&&e.target.tagName)||'';
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='/'){e.preventDefault();
    if(document.body.classList.contains('compact-hero')&&typeof showCourses==='function')showCourses();
    var s=document.getElementById('searchInput');
    if(s){s.focus();s.scrollIntoView({behavior:'smooth',block:'center'});}}
  else if(e.key==='h'||e.key==='H'){if(typeof navHome==='function')navHome();}
  else if(e.key==='Backspace'){e.preventDefault();if(typeof navBack==='function')navBack();}
  else if(e.key==='d'||e.key==='D'){var t=document.getElementById('themeToggle');if(t)t.click();}
  else if(e.key>='1'&&e.key<='9'){
    var tabs=document.querySelectorAll('.tabs .tab'),idx=+e.key-1;
    if(tabs[idx])tabs[idx].click();
  }
});

/* ---------- Search suggestions ---------- */
window.premSearchSuggestions=function(){
  var input=document.getElementById('searchInput');
  if(!input||input.dataset.premSug)return;
  input.dataset.premSug='1';
  var box=document.createElement('div');
  box.className='prem-suggest';box.hidden=true;
  input.parentNode.style.position='relative';
  input.parentNode.appendChild(box);
  var topics=['বাফার','pH','সাম্য ধ্রুবক','হাইব্রিডাইজেশন','টাইট্রেশন','পর্যায় সারণি',
    'ক্যালকুলাস','গ্যাসের সূত্র','জারণ-বিজারণ','অম্ল-ক্ষার','সমাবয়বতা','তড়িৎ রসায়ন',
    'কোয়ান্টাম সংখ্যা','বন্ধন','হারের সূত্র','থার্মোডাইনামিক্স'];
  input.addEventListener('input',function(){
    var q=input.value.trim();
    if(q.length<1){box.hidden=true;return;}
    var hits=topics.filter(function(t){return t.indexOf(q)>=0;}).slice(0,6);
    if(!hits.length){box.hidden=true;return;}
    box.innerHTML=hits.map(function(t){
      return '<button type="button" class="prem-suggest-item">'+esc(t)+'</button>';
    }).join('');
    box.hidden=false;
    box.querySelectorAll('.prem-suggest-item').forEach(function(b){
      b.addEventListener('click',function(){
        input.value=b.textContent;box.hidden=true;
        document.getElementById('searchForm').requestSubmit();
      });
    });
  });
  input.addEventListener('blur',function(){setTimeout(function(){box.hidden=true;},200);});
};

/* init */
premApplyFont();
if(lsGet('nucs_readmode',false))document.body.classList.add('reading-mode');
premSearchSuggestions();
})();
