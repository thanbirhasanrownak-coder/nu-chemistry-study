/* NU Chemistry Study — core app.
   Globals other modules rely on: app, DATA, allCards, esc(), md(), setTab(),
   showCourses/showCourse/showChapter/showFlashcards/showTools.
   Phone/slow-connection first: only this file loads up front. Course JSON
   (~150-220 KB each) and module scripts (lab/sims/periodic/tests/study/
   features) are fetched on first use and then cached. */
const COURSE_IDS=[1,3,4,5,6,7,8,9,10,11,12,13];
/* Home renders instantly from this manifest; keep in sync with data/*.json.
   chapters = chapter count, detailed = chapters with full notes. */
const COURSE_META=[
  {id:1,icon:'⚛️',accent:'#2563eb',title:'ভৌত রসায়ন-১ (Physical Chemistry-I)',code:'212801',chapters:7,detailed:7},
  {id:3,icon:'🧬',accent:'#059669',title:'জৈব রসায়নের মৌলিক বিষয় (Fundamentals of Organic Chemistry)',code:'212803',chapters:6,detailed:6},
  {id:4,icon:'🔷',accent:'#0891b2',title:'অজৈব রসায়নের মৌলিক বিষয় (Fundamentals of Inorganic Chemistry)',code:'212805',chapters:6,detailed:6},
  {id:5,icon:'🧪',accent:'#7c3aed',title:'রসায়ন ব্যবহারিক-১ (Part-A): গুণগত অজৈব বিশ্লেষণ',code:'212806',chapters:6,detailed:6},
  {id:6,icon:'💎',accent:'#db2777',title:'রসায়ন ব্যবহারিক-২ (Part-B): অজৈব পরিশোধন ও প্রস্তুতি, প্রাথমিক স্ফটিক রসায়ন',code:'212806',chapters:5,detailed:5},
  {id:7,icon:'∑',accent:'#d97706',title:'গণিতের ভিত্তি (Foundations of Mathematics)',code:'213709',chapters:11,detailed:11},
  {id:8,icon:'∫',accent:'#ea580c',title:'ক্যালকুলাস-১ (Calculus-I)',code:'213711',chapters:7,detailed:7},
  {id:9,icon:'🌊',accent:'#0284c7',title:'পদার্থবিজ্ঞান-১: বলবিদ্যা, পদার্থের ধর্ম, তরঙ্গ ও আলোকবিদ্যা',code:'212707',chapters:10,detailed:10},
  {id:10,icon:'🔥',accent:'#dc2626',title:'পদার্থবিজ্ঞান-২: তাপ, তাপগতিবিদ্যা ও বিকিরণ',code:'212709',chapters:8,detailed:8},
  {id:11,icon:'🏛️',accent:'#65a30d',title:'বাংলাদেশের ইতিহাস: ভাষা, সংস্কৃতি ও পরিচয়',code:'219901',chapters:8,detailed:8},
  {id:12,icon:'💻',accent:'#4f46e5',title:'তথ্য ও যোগাযোগ প্রযুক্তি (ICT)',code:'219903',chapters:9,detailed:9},
  {id:13,icon:'🖥️',accent:'#9333ea',title:'ল্যাব: তথ্য ও যোগাযোগ প্রযুক্তি (ICT Lab)',code:'219904',chapters:8,detailed:8}
];
let DATA=[],allCards=[],cardIdx=0,cardFlipped=false;
let deck=[],deckCourse='all',currentView='courses',navToken=0,allLoaded=false;
const app=document.getElementById('app');
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
/* Shared helpers for the lazy modules (premium/lab/sims/tests/study):
   bnNum converts ASCII digits to Bengali digits anywhere in a string. */
window.bnNum=bn;window.bn=bn;window.esc=esc;
/* Escape a plain chemical formula and mark sub/superscripts:
   chemFmt('H2SO4') -> H<sub class="chem-sub">2</sub>SO<sub...>4</sub>,
   chemFmt('Ca^2+') -> Ca<sup class="chem-sup">2+</sup>. */
window.chemFmt=s=>esc(s)
  .replace(/\^([0-9]*[+\-])/g,'<sup class="chem-sup">$1</sup>')
  .replace(/([A-Za-z\]])([0-9]+)/g,'$1<sub class="chem-sub">$2</sub>');

/* ---------- Markdown-ish notes renderer ----------
   Notes use ##/### headings, - bullets, ১./1. numbered lists, **bold**,
   *italic*, `code`, | tables | and standalone formula lines. */
function md(t){
  const lines=String(t||'').split('\n');let html='',listType=null,inTable=false,tableHeadDone=false;
  const inline=s=>esc(s).split(/(`[^`]+`)/g).map(part=>
    part.startsWith('`')&&part.endsWith('`')?'<code>'+part.slice(1,-1)+'</code>'
    :part.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g,'$1<i>$2</i>')
  ).join('');
  const closeList=()=>{if(listType){html+='</'+listType+'>';listType=null;}};
  const closeTable=()=>{if(inTable){html+='</tbody></table></div>';inTable=false;tableHeadDone=false;}};
  for(const raw of lines){
    const line=raw.trim();
    if(line.startsWith('|')&&line.endsWith('|')&&line.length>2){
      const cells=line.slice(1,-1).split('|').map(c=>c.trim());
      if(cells.every(c=>/^[-: ]+$/.test(c)))continue; /* separator row */
      closeList();
      if(!inTable){html+='<div class="tablewrap"><table><thead>';inTable=true;
        html+='<tr>'+cells.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>';tableHeadDone=true;continue;}
      html+='<tr>'+cells.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>';continue;
    }
    closeTable();
    if(!line){closeList();continue;}
    if(line.startsWith('#### ')){closeList();html+='<h4>'+inline(line.slice(5))+'</h4>';continue;}
    if(line.startsWith('### ')){closeList();html+='<h4>'+inline(line.slice(4))+'</h4>';continue;}
    if(line.startsWith('## ')){closeList();html+='<h3>'+inline(line.slice(3))+'</h3>';continue;}
    if(line.startsWith('# ')){closeList();html+='<h3>'+inline(line.slice(2))+'</h3>';continue;}
    if(/^[-•*]\s/.test(line)){
      if(listType!=='ul'){closeList();html+='<ul>';listType='ul';}
      const indent=/^\s{2,}/.test(raw)?' style="margin-left:1.4em"':'';
      html+='<li'+indent+'>'+inline(line.replace(/^[-•*]\s/,''))+'</li>';continue;
    }
    const ol=line.match(/^[০-৯\d]+[.)]\s+(.*)$/);
    if(ol&&!/^\*\*/.test(line)){
      if(listType!=='ol'){closeList();html+='<ol>';listType='ol';}
      html+='<li>'+inline(ol[1])+'</li>';continue;
    }
    closeList();
    /* Standalone equation line (no Bengali prose) gets a formula panel. */
    if(line.length<=110&&/[=⇌→]/.test(line)&&!/[ঀ-৿]/.test(line)&&!line.startsWith('**')){
      html+='<p class="formula">'+inline(line)+'</p>';continue;
    }
    html+='<p>'+inline(line)+'</p>';
  }
  closeList();closeTable();
  return html;
}

/* ---------- Flashcards generated from chapter notes ----------
   Notes follow a fixed shape: "## মূল ধারণা ও সংজ্ঞা" and "## সূত্র ও
   প্রতিপাদন" sections hold definition lines like
   "- **পরিভাষা:** ব্যাখ্যা…" or "**পরিভাষা** ব্যাখ্যা…". Turn up to six of
   those per chapter into question/answer cards, entirely client-side. */
function generatedCards(ch){
  const cards=[],seen=new Set();let section='';
  const clean=t=>String(t||'').replace(/\*\*(.+?)\*\*/g,'$1')
    .replace(/\*([^*]+)\*/g,'$1').replace(/`([^`]+)`/g,'$1').trim();
  for(const raw of String(ch.notes||'').split('\n')){
    const line=raw.trim();
    if(line.startsWith('## ')){section=line.slice(3).trim();continue;}
    const isDef=section==='মূল ধারণা ও সংজ্ঞা',isFormula=section==='সূত্র ও প্রতিপাদন';
    if(!isDef&&!isFormula)continue;
    const m=line.match(/^(?:[-•*]\s+|[০-৯\d]+[.)]\s+)?\*\*(.+?)\*\*\s*[:：]?\s*(.+)$/);
    if(!m)continue;
    const term=clean(m[1].replace(/^[০-৯\d]+[.)]\s*/,'')).replace(/[:：]+$/,'').trim();
    let back=clean(m[2]);
    if(term.length<2||term.length>70||back.length<25)continue;
    if(/^(সমস্যা|উদাহরণ|ধাপ|নোট|সতর্কতা|মনে রাখ|কেন |পরিধি$|গুরুত্ব|একক ও মাত্রা$)/.test(term))continue;
    const key=term.toLowerCase();
    if(seen.has(key))continue;seen.add(key);
    if(back.length>340){ /* trim at a sentence end near the cap */
      const cut=back.slice(0,340),end=Math.max(cut.lastIndexOf('।'),cut.lastIndexOf('. '));
      back=(end>180?cut.slice(0,end+1):cut.trim()+'…');
    }
    cards.push({term,
      front:isFormula?'“'+term+'” — সূত্র ও অর্থ লিখুন।':'“'+term+'” বলতে কী বোঝায়?',
      back});
    if(cards.length>=6)break;
  }
  return cards;
}

/* ---------- Lazy loading: data + module scripts ---------- */
const courseCache={},scriptCache={};
function fetchCourse(i){
  if(!courseCache[i]){
    courseCache[i]=fetch('data/course-'+COURSE_IDS[i]+'.json?v=13')
      .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
      .catch(e=>{delete courseCache[i];throw e;}); /* allow retry */
  }
  return courseCache[i];
}
async function loadCourse(i){
  const c=await fetchCourse(i);
  if(!allLoaded)DATA[i]=c; /* sparse until loadAll publishes the full set */
  return c;
}
let loadAllPromise=null;
function loadAll(){
  if(allLoaded)return Promise.resolve(DATA);
  if(!loadAllPromise){
    loadAllPromise=Promise.all(COURSE_IDS.map((_,i)=>fetchCourse(i))).then(courses=>{
      DATA=courses;allLoaded=true;
      allCards=[];
      DATA.forEach(c=>c.chapters.forEach(ch=>{
        const own=(ch.flashcards||[]).map(f=>({...f,course:c.course.title,chapter:ch.title}));
        own.forEach(f=>allCards.push(f));
        /* Most chapters ship no prepared cards, so top every chapter up
           with cards generated from its own notes (see generatedCards):
           all 12 courses end up represented in the deck + SRS. */
        generatedCards(ch).forEach(f=>{
          if(!own.some(o=>o.front.includes(f.term)||f.front.includes(o.front.slice(0,24))))
            allCards.push({front:f.front,back:f.back,course:c.course.title,chapter:ch.title,generated:true});
        });
      }));
      return DATA;
    }).catch(e=>{loadAllPromise=null;throw e;});
  }
  return loadAllPromise;
}
const load=loadAll; /* backwards-compatible alias */
function loadScript(src){
  if(!scriptCache[src]){
    scriptCache[src]=new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src=src;
      s.onload=resolve;s.onerror=()=>{delete scriptCache[src];s.remove();reject(new Error(src));};
      document.body.appendChild(s);
    });
  }
  return scriptCache[src];
}
const ensureFeatures=()=>Promise.all([loadScript('features.js?v=13'),loadScript('premium.js?v=13')]).then(()=>{navWrapModules();}).catch(()=>null);
function loadingView(msg){app.innerHTML='<p class="loading" role="status">'+esc(msg||'লোড হচ্ছে…')+'</p>';}
function errorView(retryFn){
  app.innerHTML='<div class="empty"><p>লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>'+
    '<button type="button" id="retryBtn">আবার চেষ্টা করুন</button></div>';
  const b=document.getElementById('retryBtn');if(b)b.addEventListener('click',retryFn);
}


/* ---------- In-app navigation history: sticky Home/Back bar ----------
   Every page/section registers an entry {key,label,restore,scroll}.
   The bar stays visible while scrolling, Back steps one entry back,
   Home returns to the course list, and browser Back/Forward are kept
   in sync through history.pushState/popstate. */
let navEntries=[{key:'home',label:'হোম',restore:()=>showCourses(),scroll:0}];
let navPos=0,navSuppress=false;
function navPaint(){
  const back=document.getElementById('navBackBtn');
  const cur=document.getElementById('navCurrent');
  if(back)back.disabled=navPos<=0;
  if(cur)cur.textContent=navEntries[navPos]?navEntries[navPos].label:'হোম';
}
function navGo(key,label,restore,opts){
  if(navSuppress)return;
  const cur=navEntries[navPos];
  if(cur&&cur.key===key){cur.label=label;cur.restore=restore;navPaint();return;}
  if(opts&&opts.replacePrefix&&cur&&cur.key.startsWith(opts.replacePrefix)){
    cur.key=key;cur.label=label;cur.restore=restore;navPaint();return;
  }
  if(cur)cur.scroll=window.scrollY||0;
  navEntries=navEntries.slice(0,navPos+1);
  navEntries.push({key,label,restore,scroll:0});
  navPos++;
  try{history.pushState({nucsPos:navPos},'');}catch(e){}
  navPaint();
}
function navRename(label){
  const cur=navEntries[navPos];if(cur){cur.label=label;navPaint();}
}
function navRestore(entry){
  if(!entry)return;
  navSuppress=true;
  try{entry.restore();}finally{navSuppress=false;}
  navPaint();
  if(entry.scroll>0)setTimeout(()=>window.scrollTo(0,entry.scroll),380);
}
function navBack(){
  if(navPos<=0)return;
  const before=navPos;
  try{history.back();}catch(e){}
  /* Fallback if popstate does not fire (e.g. history was replaced). */
  setTimeout(()=>{
    if(navPos===before&&navPos>0){navPos--;navRestore(navEntries[navPos]);}
  },350);
}
function navHome(){
  if(navEntries[navPos]&&navEntries[navPos].key==='home'){
    window.scrollTo({top:0,behavior:'smooth'});return;
  }
  showCourses();
}
window.addEventListener('popstate',e=>{
  const pos=e.state&&typeof e.state.nucsPos==='number'?e.state.nucsPos:null;
  if(pos===null){
    if(/#challenge=/.test(location.hash))return; /* challenge handler owns it */
    if(navPos!==0){navPos=0;navRestore(navEntries[0]);}
    return;
  }
  if(pos!==navPos&&navEntries[pos]){navPos=pos;navRestore(navEntries[pos]);}
});
try{history.replaceState({nucsPos:0},'');}catch(e){}

/* Wrap a module's section-opening function so entering that section
   registers a history entry; restore re-opens it via the original. */
function navWrap(name,make){
  const orig=window[name];
  if(typeof orig!=='function'||orig.__nucsNav)return;
  const wrapped=function(...args){
    if(!navSuppress){
      const spec=make(args,orig);
      if(spec)navGo(spec.key,spec.label,spec.restore);
    }
    return orig.apply(this,args);
  };
  wrapped.__nucsNav=true;
  window[name]=wrapped;
}
const NAV_LAB_LABELS={titration:'টাইট্রেশন',mixing:'বিকারক মেশানো',unknown:'অজ্ঞাত লবণ',
  calc:'দ্রবণ ক্যালকুলেটর',notebook:'ল্যাব নোটবুক',catalogue:'প্র্যাকটিক্যাল ক্যাটালগ'};
const NAV_SIM_LABELS={ph:'pH ও বাফার',gas:'গ্যাসের সূত্র',cell:'ড্যানিয়েল কোষ',
  mol:'অণু ল্যাব ও VSEPR',crystal:'স্ফটিক গঠন',balance:'সমীকরণ ব্যালান্সার'};
const NAV_STU_LABELS={flow:'গুণগত বিশ্লেষণ',questions:'প্রশ্নব্যাংক',formulas:'সূত্রের শিট',
  import:'নোট ইমপোর্ট',alexa:'Alexa'};
function navWrapModules(){
  const showLabOrig=window.showLab,showPeriodicOrig=window.showPeriodic,
        showTestsOrig=window.showTests,showPlannerOrig=window.showPlanner;
  navWrap('labShowSection',(a,orig)=>({key:'lab:'+a[0],
    label:'ভার্চুয়াল ল্যাব · '+(NAV_LAB_LABELS[a[0]]||a[0]),
    restore:()=>{if(!document.getElementById('labContent')&&showLabOrig)showLabOrig();orig(a[0]);}}));
  navWrap('labPracOpen',(a,orig)=>({key:'lab:prac:'+a[0],label:'প্র্যাকটিক্যাল',
    restore:()=>{if(showLabOrig)showLabOrig();
      if(typeof window.labShowSection==='function')window.labShowSection('catalogue');
      orig(a[0]);}}));
  navWrap('simSetTab',(a,orig)=>({key:'sims:'+a[0],
    label:'সিমুলেটর · '+(NAV_SIM_LABELS[a[0]]||a[0]),restore:()=>orig(a[0])}));
  navWrap('stuSetSub',(a,orig)=>({key:'study:'+a[0],
    label:'প্রশ্ন ব্যাংক ও Alexa · '+(NAV_STU_LABELS[a[0]]||a[0]),restore:()=>orig(a[0])}));
  navWrap('perSelect',(a,orig)=>({key:'periodic:el:'+a[0],label:'পর্যায় সারণি · মৌল '+bn(a[0]),
    restore:()=>{if(showPeriodicOrig)showPeriodicOrig();orig(a[0]);}}));
  navWrap('perSetView',(a,orig)=>({key:'periodic:view:'+a[0],
    label:'পর্যায় সারণি · '+(a[0]==='list'?'তালিকা':'সারণি'),
    restore:()=>{if(showPeriodicOrig)showPeriodicOrig();orig(a[0]);}}));
  const testRestore=()=>{if(showTestsOrig)showTestsOrig();};
  navWrap('tstStartExam',(a,orig)=>({key:'tests:exam:'+a[0],label:'মডেল টেস্ট',restore:testRestore}));
  navWrap('tstStartQuiz',(a,orig)=>({key:'tests:quiz',label:'কুইজ',restore:()=>orig()}));
  navWrap('tstStartSrs',(a,orig)=>({key:'tests:srs',label:'দৈনিক রিভিশন',restore:()=>orig()}));
  navWrap('tstStartViva',(a,orig)=>({key:'tests:viva',label:'ভাইভা অনুশীলন',restore:()=>orig()}));
  navWrap('featRevision',(a,orig)=>({key:'revision:'+a[0]+':'+a[1],label:'রিভিশন শিট',
    restore:()=>orig(a[0],a[1])}));
  navWrap('featChallengeStart',(a,orig)=>({key:'challenge',label:'বন্ধুদের চ্যালেঞ্জ',
    restore:()=>{if(!document.getElementById('challengeOut')&&showPlannerOrig)showPlannerOrig();
      orig(a[0],a[1]);}}));
}

/* ---------- Home: progress, weak topics, courses ---------- */
function weakTopics(){
  const map={};
  lsGet('nucs_testhistory',[]).forEach(h=>(h.weak||[]).forEach(w=>{map[w]=(map[w]||0)+1;}));
  const srs=lsGet('nucs_srs',{});
  Object.keys(srs).forEach(k=>{const r=srs[k];
    if(r&&r.lapses>0){const ch=r.chapter||k.split('|')[1];if(ch)map[ch]=(map[ch]||0)+r.lapses;}});
  return Object.keys(map).sort((a,b)=>map[b]-map[a]).slice(0,5).map(t=>({title:t,count:map[t]}));
}
async function openWeak(title){
  const token=++navToken;loadingView('অধ্যায় খোলা হচ্ছে…');
  try{
    await loadAll();if(token!==navToken)return;
    for(let i=0;i<DATA.length;i++){const j=DATA[i].chapters.findIndex(ch=>ch.title===title);
      if(j>=0){showChapter(i,j);return;}}
    showCourses();
  }catch(e){if(token===navToken)errorView(()=>openWeak(title));}
}
/* Chapters of course i read to 80%+ (premium.js tracks nucs_readprog). */
function courseReadCount(i){
  const prog=lsGet('nucs_readprog',{});
  return Object.keys(prog).filter(k=>k.startsWith(i+':')&&prog[k]>=80).length;
}
function showCourses(){
  navGo('home','হোম',()=>showCourses());
  navToken++;setTab('courses');setHeroCompact(false);
  const totalCh=COURSE_META.reduce((a,c)=>a+c.chapters,0);
  const detailed=allLoaded
    ?DATA.reduce((a,c)=>a+c.chapters.filter(ch=>(ch.notes||'').trim()).length,0)
    :COURSE_META.reduce((a,c)=>a+c.detailed,0);
  const pct=totalCh?Math.round(detailed/totalCh*100):0;
  const weak=weakTopics();
  app.innerHTML=
    '<div id="homeBanner">'+(typeof featHomeBanner==='function'?featHomeBanner():'')+'</div>'+
    '<div id="premHome">'+(typeof premHomeSection==='function'?premHomeSection():'')+'</div>'+
    '<div class="panel"><h3>📚 নোটের অগ্রগতি</h3>'+
    '<p><b>'+bn(detailed)+' / '+bn(totalCh)+'</b> অধ্যায়ে বিস্তারিত নোট তৈরি ('+bn(pct)+'%)</p>'+
    '<div class="progress" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="বিস্তারিত নোটের অগ্রগতি"><span style="width:'+pct+'%"></span></div>'+
    '<p class="meta">'+bn(COURSE_META.length)+'টি কোর্স · '+bn(totalCh)+'টি অধ্যায়'+
    (allLoaded?' · '+bn(allCards.length)+'টি ফ্ল্যাশকার্ড':'')+'</p></div>'+
    (weak.length?'<div class="panel"><h3>🎯 দুর্বল বিষয়</h3>'+
      weak.map((w,k)=>'<button type="button" class="chapter" data-weak="'+k+'"><b>'+esc(w.title)+'</b> <span class="meta">· '+bn(w.count)+' বার ভুল</span></button>').join('')+
      '<p class="meta">অধ্যায়ে চাপ দিলে নোট খুলবে। আগে এগুলো আবার পড়ে নিন।</p></div>':'')+
    '<div class="grid">'+COURSE_META.map((c,i)=>{
      const read=courseReadCount(i),rpct=c.chapters?Math.round(read/c.chapters*100):0;
      return '<button type="button" class="card" style="--accent:'+(c.accent||'#4c1d95')+'" onclick="showCourse('+i+')" aria-label="'+esc(c.title)+' — অধ্যায়ের তালিকা খুলুন"><span class="course-icon" aria-hidden="true">'+(c.icon||'📘')+'</span><h3>'+esc(c.title)+'</h3>'+
      '<span class="meta">কোর্স কোড: '+esc(c.code)+' · '+bn(c.chapters)+'টি অধ্যায়</span>'+
      '<span class="card-foot"><span class="card-progress"><span class="progress" role="progressbar" aria-valuenow="'+rpct+'" aria-valuemin="0" aria-valuemax="100" aria-label="এই কোর্সের পড়া অগ্রগতি"><span style="width:'+rpct+'%"></span></span>'+
      '<span class="card-progress-text">'+(read?bn(read)+' / '+bn(c.chapters)+' অধ্যায় পড়া হয়েছে':'এখনো শুরু হয়নি')+'</span></span>'+
      '<span class="card-arrow" aria-hidden="true">→</span></span></button>';}).join('')+'</div>';
  app.querySelectorAll('[data-weak]').forEach(b=>b.addEventListener('click',()=>openWeak(weak[+b.dataset.weak].title)));
  if(typeof featHomeBanner!=='function'){
    /* Streak banner is nice-to-have: fetch features.js after first paint. */
    const fill=()=>ensureFeatures().then(()=>{const slot=document.getElementById('homeBanner');
      if(slot&&typeof featHomeBanner==='function'&&currentView==='courses')slot.innerHTML=featHomeBanner();const ps=document.getElementById('premHome');
      if(ps&&typeof premHomeSection==='function')ps.innerHTML=premHomeSection();});
    if('requestIdleCallback' in window)requestIdleCallback(fill,{timeout:2500});else setTimeout(fill,600);
  }
  window.scrollTo(0,0);
}
async function showCourse(i){
  navGo('course:'+i,COURSE_META[i]?COURSE_META[i].title:'কোর্স',()=>showCourse(i));
  const token=++navToken;setTab('courses');setHeroCompact(true);loadingView('কোর্স লোড হচ্ছে…');
  try{
    const c=await loadCourse(i);if(token!==navToken)return;
    app.innerHTML='<button type="button" class="back" onclick="showCourses()">← সব কোর্স</button>'+
      '<h2>'+esc(c.course.title)+'</h2><p class="meta">কোর্স কোড: '+esc(c.course.code)+' · '+bn(c.chapters.length)+'টি অধ্যায়</p>'+
      c.chapters.map((ch,j)=>'<button type="button" class="chapter" onclick="showChapter('+i+','+j+')"><b>'+bn(j+1)+'. '+esc(ch.title)+'</b>'+
        ((ch.flashcards||[]).length?' <span class="meta">· '+bn(ch.flashcards.length)+' ফ্ল্যাশকার্ড</span>':'')+'</button>').join('');
    scrollToContent();
  }catch(e){if(token===navToken)errorView(()=>showCourse(i));}
}
async function showChapter(i,j){
  navGo('chapter:'+i+':'+j,'অধ্যায় '+bn(j+1),()=>showChapter(i,j));
  const token=++navToken;setTab('courses');setHeroCompact(true);loadingView('অধ্যায় লোড হচ্ছে…');
  try{
    const [c]=await Promise.all([loadCourse(i),ensureFeatures()]);
    if(token!==navToken)return;
    const ch=c.chapters[j];if(!ch){showCourse(i);return;}
    navRename(ch.title);
    if(typeof featAward==='function')featAward(5,'chapter-'+i+'-'+j);
    if(typeof premTrackReading==='function')premTrackReading(i,j,ch.title,c.course.title);
    const prev=j>0?'<button type="button" onclick="showChapter('+i+','+(j-1)+')">← আগের অধ্যায়</button>':'<span></span>';
    const next=j<c.chapters.length-1?'<button type="button" onclick="showChapter('+i+','+(j+1)+')">পরের অধ্যায় →</button>':'<span></span>';
    app.innerHTML='<button type="button" class="back" onclick="showCourse('+i+')">← '+esc(c.course.title)+'</button>'+
      '<article class="article"><h2>'+esc(ch.title)+'</h2>'+
      (typeof premChapterBar==='function'?premChapterBar(i,j,ch.title,c.course.title):'')+
      (typeof featRevision==='function'?'<p><button type="button" onclick="featRevision('+i+','+j+')">📄 এক পৃষ্ঠার রিভিশন শিট</button></p>':'')+
      (typeof featAudioBar==='function'?featAudioBar(i,j):'')+
      (ch.summary?'<h3>সারসংক্ষেপ</h3>'+md(ch.summary):'')+'<h3>বিস্তারিত নোট</h3>'+md(ch.notes)+
      ((ch.flashcards||[]).length?'<h3>ফ্ল্যাশকার্ড</h3>'+ch.flashcards.map(f=>'<p><b>প্রশ্ন:</b> '+esc(f.front)+'<br><b>উত্তর:</b> '+esc(f.back)+'</p>').join(''):'')+
      '<nav class="chapternav" aria-label="অধ্যায় নেভিগেশন">'+prev+next+'</nav></article>';
    if(typeof premWatchProgress==='function')premWatchProgress(i,j);
    scrollToContent();
  }catch(e){if(token===navToken)errorView(()=>showChapter(i,j));}
}

/* ---------- Global search across all notes ---------- */
const norm=s=>String(s||'').toLowerCase().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d));
async function doSearch(){
  const qRaw=document.getElementById('searchInput').value.trim();
  if(!qRaw){showCourses();return;}
  navGo('search:'+qRaw,'খোঁজা: '+qRaw,()=>doSearch(),{replacePrefix:'search:'});
  const token=++navToken;setTab('');loadingView('সব নোটে খোঁজা হচ্ছে…');
  try{await loadAll();}catch(e){if(token===navToken)errorView(doSearch);return;}
  if(token!==navToken)return;
  const q=norm(qRaw),hits=[];
  DATA.forEach((c,i)=>c.chapters.forEach((ch,j)=>{
    const fields=[['title',ch.title,4],['summary',ch.summary||'',3],['notes',ch.notes||'',2],
      ['cards',(ch.flashcards||[]).map(f=>f.front+' '+f.back).join(' '),1],
      ['course',c.course.title,1]];
    let score=0,snippet='',pos=-1;
    fields.forEach(([name,text,w])=>{
      const p=norm(text).indexOf(q);
      if(p>=0){score+=w;if(pos<0&&name!=='course'){pos=p;
        snippet=text.slice(Math.max(0,p-60),p+qRaw.length+90);}}
    });
    if(score)hits.push({i,j,c,ch,score,snippet});
  }));
  hits.sort((a,b)=>b.score-a.score);
  const highlight=s=>{
    const p=norm(s).indexOf(q);if(p<0)return esc(s);
    return esc(s.slice(0,p))+'<mark>'+esc(s.slice(p,p+qRaw.length))+'</mark>'+esc(s.slice(p+qRaw.length));
  };
  app.innerHTML='<h2 aria-live="polite">খোঁজার ফলাফল: '+esc(qRaw)+' ('+bn(hits.length)+'টি অধ্যায়)</h2>'+
    (hits.length?hits.map(h=>'<button type="button" class="chapter" onclick="showChapter('+h.i+','+h.j+')"><b>'+highlight(h.ch.title)+'</b>'+
      '<span class="meta" style="display:block">'+esc(h.c.course.title)+'</span>'+
      (h.snippet?'<span class="snippet">…'+highlight(h.snippet)+'…</span>':'')+'</button>').join('')
    :'<p class="empty">কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</p>');
  scrollToContent();
}

/* ---------- Flashcards: flip / shuffle / prev-next / course filter /
   জানি–জানি না grading into the shared SRS store (nucs_srs, same key
   shape tests.js uses: course|chapter|front|hash(back)) ---------- */
let deckGrades={}; /* srsKey -> true (জানি) / false (জানি না), this session */
function srsHash(t){let h=0;for(let i=0;i<t.length;i++)h=((h<<5)-h+t.charCodeAt(i))|0;return (h>>>0).toString(36);}
function srsKey(f){return (f.course||'')+'|'+(f.chapter||'')+'|'+String(f.front||'')+'|'+srsHash(String(f.back||''));}
function buildDeck(){
  deck=allCards.filter(f=>deckCourse==='all'||f.course===deckCourse);
  cardIdx=0;cardFlipped=false;deckGrades={};
}
async function showFlashcards(){
  navGo('flashcards','ফ্ল্যাশকার্ড',()=>showFlashcards());
  const token=++navToken;setTab('flashcards');loadingView('ফ্ল্যাশকার্ড লোড হচ্ছে…');
  try{await loadAll();}catch(e){if(token===navToken)errorView(showFlashcards);return;}
  if(token!==navToken)return;
  if(!allCards.length){app.innerHTML='<p class="empty">কোনো ফ্ল্যাশকার্ড নেই।</p>';return;}
  buildDeck();renderCard();scrollToContent();
}
function renderCard(){
  if(!deck.length){app.innerHTML='<p class="empty">এই কোর্সে কোনো ফ্ল্যাশকার্ড নেই।</p>';return;}
  cardIdx=Math.min(Math.max(cardIdx,0),deck.length-1);
  const f=deck[cardIdx];
  /* Filter lists every course (with its card count), not only the
     courses that happened to ship prepared cards. */
  const counts={};allCards.forEach(c=>{counts[c.course]=(counts[c.course]||0)+1;});
  const graded=Object.keys(deckGrades).length;
  const known=Object.values(deckGrades).filter(Boolean).length;
  const pct=Math.round((cardIdx+1)/deck.length*100);
  app.innerHTML='<div class="flash"><h2>ফ্ল্যাশকার্ড অনুশীলন</h2>'+
    '<p class="flash-filter"><label for="deckCourse">কোর্স বেছে নিন</label><select id="deckCourse" onchange="setDeckCourse(this.value)">'+
    '<option value="all"'+(deckCourse==='all'?' selected':'')+'>সব কোর্স ('+bn(allCards.length)+'টি কার্ড)</option>'+
    COURSE_META.map(c=>'<option value="'+esc(c.title)+'"'+(deckCourse===c.title?' selected':'')+'>'+esc(c.title)+' ('+bn(counts[c.title]||0)+'টি)</option>').join('')+'</select></p>'+
    '<p class="meta">কার্ড '+bn(cardIdx+1)+' / '+bn(deck.length)+' · '+esc(f.course)+' · '+esc(f.chapter)+'</p>'+
    '<div class="progress flash-progress" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100" aria-label="ফ্ল্যাশকার্ড অগ্রগতি"><span style="width:'+pct+'%"></span></div>'+
    '<p class="meta flash-score" aria-live="polite">এই সেশনে জানি: <b>'+bn(known)+'</b> · জানি না: <b>'+bn(graded-known)+'</b>'+(graded?' · মোট মূল্যায়ন '+bn(graded)+'টি':'')+'</p>'+
    '<button type="button" class="flashcard'+(cardFlipped?' is-flipped':'')+'" onclick="flipCard()" aria-label="ফ্ল্যাশকার্ড, চাপ দিলে '+(cardFlipped?'প্রশ্ন':'উত্তর')+' দেখা যাবে">'+
      '<span class="flashcard-inner">'+
        '<span class="flash-face flash-front"><span class="flash-label flash-label-q">প্রশ্ন</span>'+
          '<span class="flash-text">'+esc(f.front)+'</span>'+
          '<span class="flash-cue" aria-hidden="true">↻ উল্টাতে কার্ডে চাপ দিন</span></span>'+
        '<span class="flash-face flash-back"><span class="flash-label flash-label-a">উত্তর</span>'+
          '<span class="flash-text">'+esc(f.back)+'</span>'+
          '<span class="flash-cue" aria-hidden="true">↻ প্রশ্নে ফিরতে আবার চাপ দিন</span></span>'+
      '</span></button>'+
    '<div class="grade-btns" id="gradeBtns"'+(cardFlipped?'':' hidden')+'>'+
      '<button type="button" class="grade-btn grade-dont" onclick="gradeCard(false)">✕ জানি না</button>'+
      '<button type="button" class="grade-btn grade-know" onclick="gradeCard(true)">✓ জানি</button></div>'+
    '<p class="meta" id="flashHint" aria-live="polite">'+(cardFlipped?'নিজেকে মূল্যায়ন করুন — জানি না দিলে কার্ডটি শীঘ্রই আবার রিভিশনে আসবে।':'আগে নিজে উত্তর ভাবুন, তারপর কার্ড উল্টে মিলিয়ে নিন।')+'</p>'+
    '<div class="flashbtns"><button type="button" class="btn-secondary" onclick="moveCard(-1)">← আগের</button>'+
    '<button type="button" onclick="flipCard()">উল্টান</button>'+
    '<button type="button" class="btn-secondary" onclick="moveCard(1)">পরের →</button>'+
    '<button type="button" class="btn-secondary" onclick="shuffleCards()">⇄ এলোমেলো</button></div>'+
    '<p class="meta">কীবোর্ড: ← → কার্ড বদলান, Space উল্টান, উত্তর দেখার পর Y = জানি, N = জানি না</p></div>';
}
function setDeckCourse(v){deckCourse=v;buildDeck();renderCard();}
function flipCard(){
  cardFlipped=!cardFlipped;
  if(cardFlipped){ensureFeatures().then(()=>{if(typeof featAward==='function')featAward(2);});}
  /* Toggle in place so the 3D flip transition actually animates. */
  const card=app.querySelector('.flashcard');
  if(!card){renderCard();return;}
  card.classList.toggle('is-flipped',cardFlipped);
  card.setAttribute('aria-label','ফ্ল্যাশকার্ড, চাপ দিলে '+(cardFlipped?'প্রশ্ন':'উত্তর')+' দেখা যাবে');
  const gb=document.getElementById('gradeBtns');if(gb)gb.hidden=!cardFlipped;
  const hint=document.getElementById('flashHint');
  if(hint)hint.textContent=cardFlipped
    ?'নিজেকে মূল্যায়ন করুন — জানি না দিলে কার্ডটি শীঘ্রই আবার রিভিশনে আসবে।'
    :'আগে নিজে উত্তর ভাবুন, তারপর কার্ড উল্টে মিলিয়ে নিন।';
}
/* জানি = SRS "good" step, জানি না = lapse due again in 10 minutes —
   identical record shape/intervals to tests.js tstGradeSrs, so the
   daily revision queue and weak-topic list pick these up. */
function gradeCard(know){
  if(!deck.length||!cardFlipped)return;
  const f=deck[cardIdx],key=srsKey(f),day=24*60*60*1000;
  const srs=lsGet('nucs_srs',{});
  const legacy=(f.course||'')+'|'+(f.chapter||'')+'|'+String(f.front||'').slice(0,120);
  const rec=(srs&&typeof srs==='object'&&(srs[key]||srs[legacy]))||{interval:0,reps:0,lapses:0,due:0};
  if(know){
    rec.interval=rec.interval?Math.max(1,Math.round(rec.interval*2.2)):1;
    rec.due=Date.now()+rec.interval*day;
  }else{
    rec.lapses=(rec.lapses||0)+1;rec.interval=0;rec.due=Date.now()+10*60*1000;
  }
  rec.reps=(rec.reps||0)+1;rec.chapter=f.chapter;rec.course=f.course;
  const store=(srs&&typeof srs==='object')?srs:{};
  delete store[legacy];store[key]=rec;lsSet('nucs_srs',store);
  deckGrades[key]=know;
  if(know)ensureFeatures().then(()=>{if(typeof featAward==='function')featAward(1);});
  moveCard(1);
}
function moveCard(d){if(!deck.length)return;cardIdx=(cardIdx+d+deck.length)%deck.length;cardFlipped=false;renderCard();}
function shuffleCards(){for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}cardIdx=0;cardFlipped=false;deckGrades={};renderCard();}

/* ---------- Study tools ---------- */
const ELEMENTS=[[1,'H','হাইড্রোজেন',1.008],[2,'He','হিলিয়াম',4.003],[3,'Li','লিথিয়াম',6.94],[4,'Be','বেরিলিয়াম',9.012],[5,'B','বোরন',10.81],[6,'C','কার্বন',12.011],[7,'N','নাইট্রোজেন',14.007],[8,'O','অক্সিজেন',15.999],[9,'F','ফ্লোরিন',18.998],[10,'Ne','নিয়ন',20.18],[11,'Na','সোডিয়াম',22.99],[12,'Mg','ম্যাগনেসিয়াম',24.305],[13,'Al','অ্যালুমিনিয়াম',26.982],[14,'Si','সিলিকন',28.085],[15,'P','ফসফরাস',30.974],[16,'S','সালফার',32.06],[17,'Cl','ক্লোরিন',35.45],[18,'Ar','আর্গন',39.948],[19,'K','পটাশিয়াম',39.098],[20,'Ca','ক্যালসিয়াম',40.078],[21,'Sc','স্ক্যান্ডিয়াম',44.956],[22,'Ti','টাইটানিয়াম',47.867],[23,'V','ভ্যানাডিয়াম',50.942],[24,'Cr','ক্রোমিয়াম',51.996],[25,'Mn','ম্যাঙ্গানিজ',54.938],[26,'Fe','আয়রন',55.845],[27,'Co','কোবাল্ট',58.933],[28,'Ni','নিকেল',58.693],[29,'Cu','কপার',63.546],[30,'Zn','জিংক',65.38],[31,'Ga','গ্যালিয়াম',69.723],[32,'Ge','জার্মেনিয়াম',72.63],[33,'As','আর্সেনিক',74.922],[34,'Se','সেলেনিয়াম',78.971],[35,'Br','ব্রোমিন',79.904],[36,'Kr','ক্রিপ্টন',83.798],[47,'Ag','সিলভার',107.87],[53,'I','আয়োডিন',126.9],[56,'Ba','বেরিয়াম',137.33],[78,'Pt','প্লাটিনাম',195.08],[79,'Au','গোল্ড',196.97],[80,'Hg','মার্কারি',200.59],[82,'Pb','লেড',207.2],[92,'U','ইউরেনিয়াম',238.03]];
const FORMULAS=[['pH','pH = −log[H⁺]'],['pOH','pOH = −log[OH⁻], 25°C-এ pH + pOH = 14'],['বাফার সমীকরণ','pH = pKa + log([লবণ]/[অম্ল])'],['সাম্য ধ্রুবক','Kc = [উৎপাদ]/[বিক্রিয়ক] (সহগ ঘাত হিসেবে)'],['Kp ও Kc','Kp = Kc(RT)^Δn'],['আদর্শ গ্যাস','PV = nRT'],['মোল সংখ্যা','n = ভর (g) / মোলার ভর (g/mol)'],['ঘনমাত্রা','M = মোল / আয়তন (L)'],['লঘুকরণ','M₁V₁ = M₂V₂'],['তাপ','q = mcΔT'],['গিবস শক্তি','ΔG = ΔH − TΔS'],['নের্নস্ট সমীকরণ','E = E° − (0.0592/n) log Q (25°C)'],['হারের সূত্র','rate = k[A]^m[B]^n'],['অর্ধায়ু (প্রথম ক্রম)','t½ = 0.693/k'],['শতকরা ফলন','(প্রকৃত ফলন/তাত্ত্বিক ফলন) × 100%']];
function showTools(){
  navGo('tools','স্টাডি টুলস',()=>showTools());
  navToken++;setTab('tools');
  const enter=fn=>' onkeydown="if(event.key===\'Enter\')'+fn+'()"';
  app.innerHTML='<h2>স্টাডি টুলস</h2>'+
  '<div class="tool"><h3>pH ক্যালকুলেটর</h3><p><label for="hConc">[H⁺] ঘনমাত্রা (mol/L), যেমন 0.001 বা 1e-5</label></p><input id="hConc" inputmode="decimal" placeholder="0.001"'+enter('calcPH')+'><button type="button" onclick="calcPH()">pH বের করুন</button><div class="result" id="phOut" aria-live="polite"></div></div>'+
  '<div class="tool"><h3>সমীকরণ ব্যালান্সার</h3><p><label for="eqIn">সমীকরণ, যেমন: H2 + O2 -&gt; H2O অথবা CH4 + O2 -&gt; CO2 + H2O</label></p><input id="eqIn" style="width:min(480px,100%)" placeholder="H2 + O2 -> H2O"'+enter('balanceEq')+'><button type="button" onclick="balanceEq()">ব্যালান্স করুন</button><div class="result" id="eqOut" aria-live="polite"></div></div>'+
  '<div class="tool"><h3>মোলার ভর ক্যালকুলেটর</h3><p><label for="mmIn">সংকেত, যেমন H2SO4, Ca(OH)2, C6H12O6</label></p><input id="mmIn" placeholder="H2SO4"'+enter('calcMM')+'><button type="button" onclick="calcMM()">মোলার ভর</button><div class="result" id="mmOut" aria-live="polite"></div></div>'+
  '<div class="tool"><h3>সূত্রের শিট</h3>'+FORMULAS.map(f=>'<p><b>'+esc(f[0])+':</b> '+esc(f[1])+'</p>').join('')+'</div>'+
  '<div class="tool"><h3>পর্যায় সারণি (প্রধান মৌল)</h3><p class="meta">সব ১১৮টি মৌলের জন্য ওপরে “পর্যায় সারণি” ট্যাব দেখুন।</p><div class="elements">'+ELEMENTS.map(e=>'<div class="el"><small>'+bn(e[0])+'</small><b>'+e[1]+'</b><small>'+e[2]+'</small><small>'+e[3]+'</small></div>').join('')+'</div></div>';
  scrollToContent();
}
function calcPH(){
  const v=parseFloat(document.getElementById('hConc').value);
  const out=document.getElementById('phOut');
  if(!v||v<=0){out.textContent='সঠিক ধনাত্মক ঘনমাত্রা দিন।';return;}
  const ph=-Math.log10(v);
  out.textContent='pH = '+ph.toFixed(2)+' · pOH = '+(14-ph).toFixed(2)+' · দ্রবণটি '+(ph<7?'অম্লীয়':ph>7?'ক্ষারীয়':'নিরপেক্ষ');
}
function parseFormula(f){
  let i=0;const counts={};
  function parseGroup(){
    const local={};
    while(i<f.length&&f[i]!==')'){
      if(f[i]==='('){i++;const inner=parseGroup();i++;let num='';while(i<f.length&&/\d/.test(f[i]))num+=f[i++];const m=num?parseInt(num):1;for(const k in inner)local[k]=(local[k]||0)+inner[k]*m;}
      else if(/[A-Z]/.test(f[i])){let el=f[i++];if(i<f.length&&/[a-z]/.test(f[i]))el+=f[i++];let num='';while(i<f.length&&/\d/.test(f[i]))num+=f[i++];local[el]=(local[el]||0)+(num?parseInt(num):1);}
      else i++;
    }
    return local;
  }
  const r=parseGroup();for(const k in r)counts[k]=r[k];return counts;
}
function calcMM(){
  const f=document.getElementById('mmIn').value.trim();const out=document.getElementById('mmOut');
  if(!f){out.textContent='সংকেত লিখুন।';return;}
  const mass={};ELEMENTS.forEach(e=>mass[e[1]]=e[3]);
  const counts=parseFormula(f);let total=0;const parts=[];
  for(const el in counts){if(!(el in mass)){out.textContent='এই ক্যালকুলেটরে '+el+' মৌলের ভর নেই।';return;}total+=mass[el]*counts[el];parts.push(el+'×'+counts[el]);}
  out.textContent=f+' এর মোলার ভর ≈ '+total.toFixed(2)+' g/mol ('+parts.join(', ')+')';
}
function gcd(a,b){return b?gcd(b,a%b):a;}
function balanceEq(){
  const out=document.getElementById('eqOut');
  const raw=document.getElementById('eqIn').value.replace(/→|=/g,'->');
  const sides=raw.split('->');if(sides.length!==2){out.textContent='সমীকরণে -> ব্যবহার করুন, যেমন H2 + O2 -> H2O';return;}
  const left=sides[0].split('+').map(s=>s.trim().replace(/^\d+\s*/,''));const right=sides[1].split('+').map(s=>s.trim().replace(/^\d+\s*/,''));
  const species=[...left,...right];const parsed=species.map(parseFormula);
  const els=[...new Set(parsed.flatMap(p=>Object.keys(p)))];
  const n=species.length;
  const A=els.map(el=>parsed.map((p,idx)=>(idx<left.length?1:-1)*(p[el]||0)));
  const rows=A.length;let pivots=[];let r=0;const M=A.map(row=>row.map(v=>[v,1]));
  const frac=(a,b)=>{if(b<0){a=-a;b=-b;}const g=gcd(Math.abs(a),b)||1;return[a/g,b/g];};
  const sub=(x,y)=>frac(x[0]*y[1]-y[0]*x[1],x[1]*y[1]);const mul=(x,y)=>frac(x[0]*y[0],x[1]*y[1]);const div=(x,y)=>frac(x[0]*y[1],x[1]*y[0]);
  for(let c=0;c<n&&r<rows;c++){
    let piv=-1;for(let i=r;i<rows;i++)if(M[i][c][0]!==0){piv=i;break;}
    if(piv<0)continue;
    [M[r],M[piv]]=[M[piv],M[r]];
    const pv=M[r][c];for(let j=c;j<n;j++)M[r][j]=div(M[r][j],pv);
    for(let i=0;i<rows;i++){if(i!==r&&M[i][c][0]!==0){const factor=M[i][c];for(let j=c;j<n;j++)M[i][j]=sub(M[i][j],mul(factor,M[r][j]));}}
    pivots.push(c);r++;
  }
  const free=[...Array(n).keys()].filter(c=>!pivots.includes(c));
  if(free.length!==1){out.textContent='এই সমীকরণটি ব্যালান্স করা যাচ্ছে না, সংকেতগুলো যাচাই করুন।';return;}
  const x=Array(n).fill(null);x[free[0]]=[1,1];
  pivots.forEach((c,idx)=>{x[c]=frac(-M[idx][free[0]][0],M[idx][free[0]][1]);});
  let lcm=1;x.forEach(v=>{lcm=lcm*v[1]/gcd(lcm,v[1]);});
  const coef=x.map(v=>v[0]*lcm/v[1]);
  if(coef.some(v=>v<=0)){out.textContent='এই সমীকরণটি ব্যালান্স করা যাচ্ছে না, সংকেতগুলো যাচাই করুন।';return;}
  let g=0;coef.forEach(v=>g=gcd(g,v));const final=coef.map(v=>v/g);
  const fmt=(arr,off)=>arr.map((s,k)=>(final[off+k]>1?final[off+k]:'')+s).join(' + ');
  out.textContent=fmt(left,0)+' → '+fmt(right,left.length);
}

/* ---------- Tab navigation (lazy module scripts) ---------- */
function setTab(name){
  currentView=name||currentView;
  document.querySelectorAll('.tab').forEach(t=>{
    const on=t.dataset.view===name;
    t.classList.toggle('active',on);t.setAttribute('aria-selected',on?'true':'false');
  });
  /* Any non-home view collapses the big hero+search so content starts
     near the top. 'courses' alone does not expand it (course/chapter
     pages use that tab too) — showCourses() expands it explicitly. */
  if(name!=='courses')setHeroCompact(true);
}
function setHeroCompact(on){
  document.body.classList.toggle('compact-hero',!!on);
}
/* Bring the content area to just under the sticky top bar. */
function scrollToContent(){
  const bar=document.querySelector('.topbar');
  const offset=(bar?bar.offsetHeight:64)+10;
  const y=app.getBoundingClientRect().top+window.scrollY-offset;
  window.scrollTo(0,Math.max(0,y));
}
const MODULE_VIEWS={
  lab:{src:'lab.js?v=13',fn:'showLab',data:false},
  sims:{src:'sims.js?v=13',fn:'showSims',data:false},
  periodic:{src:'periodic.js?v=13',fn:'showPeriodic',data:false},
  tests:{src:'tests.js?v=13',fn:'showTests',data:true},
  study:{src:'study.js?v=13',fn:'showStudy',data:true},
  planner:{src:'features.js?v=13',fn:'showPlanner',data:true}
};
async function openView(v){
  if(v==='courses'){showCourses();return;}
  if(v==='flashcards'){showFlashcards();return;}
  if(v==='tools'){showTools();return;}
  const m=MODULE_VIEWS[v];if(!m){showCourses();return;}
  const VIEW_LABELS={lab:'ভার্চুয়াল ল্যাব',sims:'সিমুলেটর',periodic:'পর্যায় সারণি',
    tests:'মডেল টেস্ট',study:'প্রশ্ন ব্যাংক ও Alexa',planner:'আমার পড়া'};
  navGo('view:'+v,VIEW_LABELS[v]||v,()=>openView(v));
  const token=++navToken;setTab(v);loadingView('লোড হচ্ছে…');
  try{
    await Promise.all([loadScript(m.src),m.data?loadAll():Promise.resolve()]);
    navWrapModules();
    if(token!==navToken)return;
    if(typeof window[m.fn]==='function'){window[m.fn]();scrollToContent();}
    else errorView(()=>openView(v));
  }catch(e){if(token===navToken)errorView(()=>openView(v));}
}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>openView(t.dataset.view)));

/* ---------- Search wiring (submit + gentle live search) ---------- */
document.getElementById('searchForm').addEventListener('submit',e=>{e.preventDefault();doSearch();});
let searchTimer=null;
document.getElementById('searchInput').addEventListener('input',e=>{
  clearTimeout(searchTimer);
  if(e.target.value.trim().length>=2)searchTimer=setTimeout(doSearch,450);
});

/* ---------- Dark mode toggle ---------- */
const themeToggle=document.getElementById('themeToggle');
function paintThemeToggle(){
  const dark=document.documentElement.dataset.theme==='dark';
  const icon=dark
    ?'<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
    :'<svg class="theme-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  themeToggle.innerHTML=icon+'<span>'+(dark?'লাইট':'ডার্ক')+'</span>';
  themeToggle.setAttribute('aria-pressed',dark?'true':'false');
  themeToggle.setAttribute('aria-label',dark?'লাইট মোড চালু করুন':'ডার্ক মোড চালু করুন');
}
themeToggle.addEventListener('click',()=>{
  const next=document.documentElement.dataset.theme==='dark'?'light':'dark';
  document.documentElement.dataset.theme=next;
  try{localStorage.setItem('nucs_theme',next);}catch(e){}
  paintThemeToggle();
});
paintThemeToggle();

/* ---------- Accessibility: keyboard access for clickable divs that
   module scripts render (cards/chapters), flashcard arrow keys ---------- */
function enhanceClickable(root){
  root.querySelectorAll('.card,.chapter,.flashcard,[onclick]').forEach(el=>{
    if(el.tagName==='BUTTON'||el.tagName==='A'||el.hasAttribute('tabindex'))return;
    if(el.querySelector('button,input,select,textarea,a'))return;
    el.setAttribute('tabindex','0');el.setAttribute('role','button');
  });
}
new MutationObserver(()=>enhanceClickable(app)).observe(app,{childList:true,subtree:true});
app.addEventListener('keydown',e=>{
  const el=e.target.closest&&e.target.closest('[role="button"]');
  if(el&&(e.key==='Enter'||e.key===' ')){e.preventDefault();el.click();}
});
document.addEventListener('keydown',e=>{
  if(currentView!=='flashcards'||!deck.length)return;
  if(e.target.closest&&e.target.closest('input,select,textarea,button,a'))return;
  if(e.key==='ArrowRight')moveCard(1);
  else if(e.key==='ArrowLeft')moveCard(-1);
  else if(e.key===' '){e.preventDefault();flipCard();}
  else if(cardFlipped&&(e.key==='y'||e.key==='Y'))gradeCard(true);
  else if(cardFlipped&&(e.key==='n'||e.key==='N'))gradeCard(false);
});

/* ---------- Friend-challenge links (#challenge=seed.score) ----------
   features.js polls for DATA, so load data first, then the script. */
async function openChallengeFromHash(){
  const m=location.hash.match(/#challenge=(\d+)\.(\d+)/);if(!m)return false;
  const token=++navToken;setTab('planner');loadingView('চ্যালেঞ্জ লোড হচ্ছে…');
  try{
    const featuresReady=typeof featChallengeStart==='function';
    await loadAll();await ensureFeatures();
    if(token!==navToken)return true;
    /* If features.js just loaded, its own poller starts the challenge;
       if it was already running, start it here. */
    if(featuresReady&&typeof featChallengeStart==='function')
      featChallengeStart(parseInt(m[1],10),parseInt(m[2],10));
  }catch(e){if(token===navToken)errorView(openChallengeFromHash);}
  return true;
}
window.addEventListener('hashchange',openChallengeFromHash);

/* ---------- Init: home renders instantly, no data fetch needed ---------- */
showCourses();
navPaint();
openChallengeFromHash();
