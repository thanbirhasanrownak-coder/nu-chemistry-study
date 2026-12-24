/* ============================================================
   NU Chemistry Study — ভার্চুয়াল ল্যাব (lab.js)
   Pure client-side JS. No libraries, no CDN, no API keys.
   Depends on app.js globals: app, esc(), setTab().
   Defines: showLab() + lab-prefixed helpers only.
   ============================================================ */

function labE(s){
  if(typeof esc==='function')return esc(s);
  return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function labEl(id){return document.getElementById(id);}
function labBn(v){return String(v==null?'':v).replace(/[\u09E6-\u09EF]/g,function(c){return String(c.charCodeAt(0)-0x09E6);});}
function labNum(v,d){var n=Number(v);return isFinite(n)?labBn(n.toFixed(d==null?2:d)):'—';}
/* রাসায়নিক সংকেত/সমীকরণ সাজানো: Na2CO3 -> Na<sub>2</sub>CO<sub>3</sub>,
   Cu2+/SO4^2-/NH4+ -> ঊর্ধ্বলিপি আধান, সহগ (2HCl, ·5H2O) স্বাভাবিক থাকে,
   আলাদা পরিমাপের সংখ্যা বাংলায় (25 mL -> 25 mL)। html=false হলে ইউনিকোড
   সাব/সুপারস্ক্রিপ্ট (select-এর option-এর জন্য, যেখানে HTML চলে না)। */
function labFmtCore(input,html){
  var str=String(input==null?'':input);
  var subD='₀₁₂₃₄₅₆₇₈₉',supD='⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sub(t){return html?'<sub>'+labE(t)+'</sub>':t.split('').map(function(c){return /[0-9]/.test(c)?subD[+c]:(c==='n'?'ₙ':c);}).join('');}
  function sup(t){return html?'<sup>'+labE(t)+'</sup>':t.split('').map(function(c){return /[0-9]/.test(c)?supD[+c]:(c==='+'?'⁺':'⁻');}).join('');}
  function esc(t){return html?labE(t):t;}
  var anionTail=/(NO3|HCO3|HSO4|ClO3|ClO4|MnO4|CrO4|SO4|CO3|SCN|OH|Cl|Br)$/;
  var ionTail=/(NH4|Na|K|Ag|H|Cl|Br|F|I|OH|SCN|Cu|Fe|Zn|Ca|Pb|Ba|Mg|Al|NO3|SO4|CO3)$/;
  var out='',i=0;
  while(i<str.length){
    var rest=str.slice(i),m;
    if(rest.indexOf('->')===0){out+='→';i+=2;continue;}
    if((m=rest.match(/^\^(\d*[+-])/))){out+=sup(m[1]);i+=m[0].length;continue;}
    if((m=rest.match(/^\d+/))){
      var digits=m[0],prev=i>0?str[i-1]:'',next=str[i+digits.length]||'';
      var before=str.slice(0,i);
      if(/[A-Za-z)\]]/.test(prev)){
        if(next==='+'&&!/NH$/.test(before)){out+=sup(digits+'+');i+=digits.length+1;continue;}
        if(next==='-'&&anionTail.test(before)&&!/^[\u0980-\u09FF]/.test(str[i+digits.length+1]||'')){out+=sup(digits+'-');i+=digits.length+1;continue;}
        if(/(cm|dm)$/.test(before)&&digits==='3'){out+=sup(digits);i+=digits.length;continue;}
        out+=sub(digits);i+=digits.length;continue;
      }
      /* সহগ: সংখ্যাটি সরাসরি সংকেতের গায়ে লেগে থাকলে (2HCl, ·5H2O) লাতিনই থাকে */
      if(/[A-Z(\[]/.test(next)&&(i===0||/[\s+·(=→]/.test(prev))){out+=digits;i+=digits.length;continue;}
      out+=labBn(digits);i+=digits.length;continue;
    }
    var ch=str[i];
    if(ch==='+'||ch==='-'){
      var before2=str.slice(0,i),after=str[i+1]||'';
      var isCharge=(ionTail.test(before2)||/[\])]$/.test(before2))&&!/^[\u0980-\u09FF]/.test(after);
      if(isCharge&&(after===''||/[\s),.;:।\]]/.test(after))){out+=sup(ch);i++;continue;}
      out+=esc(ch);i++;continue;
    }
    if(ch==='n'&&i>0&&str[i-1]===')'){out+=sub('n');i++;continue;}
    if(ch==='c'&&i>0&&str[i-1]==='K'&&/(^|[\s(=])K$/.test(str.slice(0,i))){out+=html?'<sub>c</sub>':'c';i++;continue;}
    out+=esc(ch);i++;
  }
  return out;
}
function labFmt(s){return labFmtCore(s,true);}
function labFmtPlain(s){return labFmtCore(s,false);}
function labStoreGet(key,fallback){
  try{var raw=localStorage.getItem(key);if(raw==null)return fallback;var v=JSON.parse(raw);return v==null?fallback:v;}
  catch(e){return fallback;}
}
function labStoreSet(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));return true;}catch(e){return false;}
}

var labCSS=[
'.lab-wrap{line-height:1.75}',
'.lab-wrap h2{color:var(--heading);margin:6px 0 4px;line-height:1.5}',
'.lab-sub{color:var(--muted);font-weight:600;margin:0 0 14px}',
'.lab-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 18px}',
'.lab-tab{cursor:pointer;border:2px solid var(--border);border-radius:999px;padding:10px 16px;font-weight:700;font-size:.95rem;background:var(--surface);color:var(--heading);font-family:inherit}',
'.lab-tab.lab-active{background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);color:#fff;border-color:transparent}',
'.lab-card{background:var(--surface);border-radius:20px;padding:22px;margin:16px 0;box-shadow:0 10px 26px rgba(30,27,75,.1)}',
'.lab-card h3{color:var(--heading);margin:0 0 10px;line-height:1.55}',
'.lab-card h4{color:var(--muted);margin:16px 0 6px}',
'.lab-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:10px 0}',
'.lab-select{width:100%}',
'.lab-btn{min-height:44px;cursor:pointer;border:none;border-radius:999px;padding:11px 20px;font-weight:700;font-size:.98rem;background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);color:#fff;font-family:inherit}',
'.lab-btn:active{transform:scale(.97)}',
'.lab-btn2{cursor:pointer;border:2px solid var(--border);border-radius:999px;padding:9px 18px;font-weight:700;font-size:.95rem;background:var(--surface-solid);color:var(--heading);font-family:inherit}',
'.lab-btn2.lab-active{background:var(--chip-bg);border-color:var(--accent-text);color:var(--heading)}',
'.lab-btn-danger{cursor:pointer;border:2px solid #fda4af;border-radius:999px;padding:7px 14px;font-weight:700;font-size:.88rem;background:var(--err-bg);color:var(--err-text);font-family:inherit}',
'.lab-input,.lab-select,.lab-textarea{padding:11px 14px;min-height:44px;border:2px solid var(--border);border-radius:12px;font-size:1rem;background:var(--surface-solid);color:var(--text);font-family:inherit;max-width:100%}',
'.lab-textarea{width:100%;min-height:110px;resize:vertical;line-height:1.7}',
'.lab-input{width:170px}',
'.lab-label{font-weight:700;color:var(--heading)}',
'.lab-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}',
'.lab-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}',
'.lab-badge{display:inline-block;background:var(--chip-bg);color:var(--accent-text);border-radius:999px;padding:3px 12px;font-size:.85rem;font-weight:700;margin:2px 4px 2px 0}',
'.lab-badge.lab-done{background:var(--ok-bg);color:var(--ok-text)}',
'.lab-result{background:var(--surface-soft);border:2px solid var(--border-soft);border-radius:14px;padding:14px 16px;margin:12px 0;line-height:1.85;white-space:pre-wrap;word-break:break-word}',
'.lab-ok{background:var(--ok-bg);border-color:var(--ok-border);color:var(--ok-text)}',
'.lab-warn{background:var(--warn-bg);border-color:var(--warn-border);color:var(--warn-text)}',
'.lab-err{background:var(--err-bg);border-color:var(--err-border);color:var(--err-text)}',
'.lab-eq{font-family:ui-monospace,Menlo,Consolas,monospace;background:#172554;color:#e0e7ff;border-radius:12px;padding:12px 16px;margin:10px 0;overflow-x:auto;white-space:nowrap;font-size:.98rem}',
'.lab-readouts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:14px 0}',
'.lab-readout{background:var(--surface-solid);border:2px solid var(--border-soft);border-radius:14px;padding:10px 12px;text-align:center}',
'.lab-readout small{display:block;color:var(--muted);font-weight:700}',
'.lab-readout b{font-size:1.25rem;color:var(--heading)}',
'.lab-canvas{width:100%;height:auto;background:var(--canvas-bg);border:2px solid var(--border-soft);border-radius:14px;display:block}',
'.lab-wrap sub,.lab-wrap sup{font-size:.68em;line-height:0}',
'.lab-eq sub,.lab-eq sup{font-size:.7em}',
'.lab-tit-stage{max-width:400px;margin:6px auto 0;text-align:center}',
'.lab-tit-svg{width:100%;height:auto;display:block}',
'.lab-tit-caps{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:400px;margin:2px auto 0}',
'.lab-cap{text-align:center;font-weight:700;color:var(--heading);font-size:.92rem;line-height:1.6}',
'.lab-cap small{display:block;color:var(--muted);font-weight:600}',
'.lab-drop{animation:labDropFall 1.6s ease-in infinite;transform-box:fill-box;transform-origin:center}',
'@keyframes labDropFall{0%{transform:translateY(0);opacity:0}25%{opacity:1}75%{transform:translateY(16px);opacity:1}100%{transform:translateY(20px);opacity:0}}',
'@media(prefers-reduced-motion:reduce){.lab-drop{animation:none}}',
'.lab-tubes{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start;justify-content:center;padding:12px 0 4px}',
'.lab-tube-col{width:112px;text-align:center}',
'.lab-tube-svg{width:92px;height:auto;display:block;margin:0 auto}',
'.lab-plus{font-size:1.6rem;font-weight:800;color:var(--accent-text);padding-top:58px}',
'.lab-empty{border:2px dashed var(--border);border-radius:14px;padding:16px;margin:12px 0;text-align:center;color:var(--muted);background:rgba(245,243,255,.6);line-height:1.8}',
'.lab-progress{height:12px;background:var(--chip-bg);border-radius:999px;overflow:hidden;margin:8px 0}',
'.lab-progress-fill{height:100%;background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);transition:width .3s}',
'.lab-step{background:var(--surface-soft);border:2px solid var(--border-soft);border-radius:16px;padding:18px;font-size:1.05rem;min-height:96px}',
'.lab-prac-card{background:var(--surface);border-radius:18px;padding:18px;box-shadow:0 8px 22px rgba(30,27,75,.09);cursor:pointer;border:2px solid transparent}',
'.lab-prac-card:hover{border-color:var(--border)}',
'.lab-prac-card h3{margin:4px 0 6px;color:var(--heading);line-height:1.55;font-size:1.05rem}',
'.lab-note{background:var(--surface-solid);border:2px solid var(--border-soft);border-radius:16px;padding:16px 18px;margin:12px 0}',
'.lab-note h4{margin:0 0 2px;color:var(--heading)}',
'.lab-note-date{color:var(--muted);font-size:.88rem;font-weight:600}',
'.lab-note-text{white-space:pre-wrap;word-break:break-word;margin:8px 0}',
'.lab-details{background:var(--surface-solid);border:2px solid var(--border-soft);border-radius:12px;padding:10px 14px;margin:8px 0}',
'.lab-details summary{cursor:pointer;font-weight:700;color:var(--heading)}',
'.lab-list{margin:6px 0;padding-left:22px}',
'.lab-list li{margin:4px 0}',
'.lab-small{font-size:.92rem;color:var(--muted)}',
'.lab-guess-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin:12px 0}',
'@media(max-width:560px){.lab-card{padding:16px}.lab-input{width:100%}.lab-select{width:100%}.lab-btn,.lab-btn2{flex:1 1 42%;min-height:44px}.lab-tab{flex:1 1 42%;min-height:44px}.lab-readouts{grid-template-columns:repeat(2,1fr)}.lab-tubes{gap:4px}.lab-tube-col{width:88px}.lab-tube-svg{width:74px}.lab-plus{padding-top:46px;font-size:1.25rem}.lab-tit-caps{gap:6px}.lab-grid,.lab-grid2{grid-template-columns:1fr}}'
].join('\n');

var labState={
  section:'titration',
  tit:null,
  mix:{a:'hcl',b:'na2co3',result:null},
  unk:null,
  prac:{current:null,step:0,calcMsg:{},calcVal:{},calcTries:{},radical:null}
};

function labRandomUnknownConc(){
  /* 0.050 – 0.150 mol/L, 0.001 ধাপে */
  return Math.round((0.05+Math.random()*0.1)*1000)/1000;
}
function labTitFresh(mode){
  return {
    mode:mode||'unknown',
    indicator:'phenol',
    acidVol:25,
    naohConc:0.1,
    acidConcKnown:0.1,
    unknownConc:labRandomUnknownConc(),
    added:0,
    points:[],
    endpointVol:null,
    message:'',
    checkMsg:'',
    checkClass:'',
    revealed:false,
    guess:''
  };
}
labState.tit=labTitFresh('unknown');

var labSections=[
  ['titration','🧪 টাইট্রেশন'],
  ['mixing','⚗️ বিকারক মেশানো'],
  ['unknown','🔍 অজ্ঞাত লবণ'],
  ['calc','🧮 দ্রবণ ক্যালকুলেটর'],
  ['notebook','📓 ল্যাব নোটবুক'],
  ['catalogue','📚 প্র্যাকটিক্যাল ক্যাটালগ']
];

function showLab(){
  if(typeof setTab==='function')setTab('lab');
  if(typeof app==='undefined'||!app)return;
  app.innerHTML=
    '<style>'+labCSS+'</style>'+
    '<div class="lab-wrap">'+
    '<h2>🧪 ভার্চুয়াল রসায়ন ল্যাব</h2>'+
    '<p class="lab-sub">টাইট্রেশন, বিকারক বিক্রিয়া, অজ্ঞাত লবণ শনাক্তকরণ, দ্রবণ হিসাব, ল্যাব নোটবুক ও ধাপে ধাপে প্র্যাকটিক্যাল — সব এক জায়গায়।</p>'+
    '<div class="lab-tabs">'+labSections.map(function(s){
      return '<button class="lab-tab'+(labState.section===s[0]?' lab-active':'')+'" onclick="labShowSection(\''+s[0]+'\')">'+labE(s[1])+'</button>';
    }).join('')+'</div>'+
    '<div id="labContent"></div>'+
    '</div>';
  labRenderSection();
  window.scrollTo(0,0);
}

function labShowSection(name){
  labState.section=name;
  /* ট্যাবের active অবস্থা হালনাগাদ */
  var tabs=document.querySelectorAll('.lab-tab');
  labSections.forEach(function(s,i){
    if(tabs[i])tabs[i].classList.toggle('lab-active',s[0]===name);
  });
  labRenderSection();
}

function labRenderSection(){
  var box=labEl('labContent');
  if(!box)return;
  if(labState.section==='titration')labRenderTitration(box);
  else if(labState.section==='mixing')labRenderMixing(box);
  else if(labState.section==='unknown')labRenderUnknown(box);
  else if(labState.section==='calc')labRenderCalc(box);
  else if(labState.section==='notebook')labRenderNotebook(box);
  else if(labState.section==='catalogue')labRenderCatalogue(box);
  else box.innerHTML='<div class="lab-card">এই অংশটি পাওয়া যায়নি।</div>';
}

/* ================= 1. টাইট্রেশন ================= */

function labTitAcidConc(){
  var t=labState.tit;
  return t.mode==='unknown'?t.unknownConc:t.acidConcKnown;
}
function labTitPH(addedMl){
  var t=labState.tit;
  var molAcid=labTitAcidConc()*(t.acidVol/1000);
  var molBase=t.naohConc*(addedMl/1000);
  var totalL=(t.acidVol+addedMl)/1000;
  var diff=molAcid-molBase;
  /* আধান-ভারসাম্য: [H+] = (D + sqrt(D^2+4Kw))/2, D = অতিরিক্ত অম্লের ঘনমাত্রা।
     সমতুল্য বিন্দুর খুব কাছে পানির স্ব-আয়নীকরণ ধরলেই pH সঠিক পাশে থাকে। */
  var D=diff/totalL;
  var h=(D+Math.sqrt(D*D+4e-14))/2;
  var ph=-Math.log10(h);
  if(ph<0)ph=0;
  if(ph>14.5)ph=14.5;
  return ph;
}
function labTitEqVol(){
  var t=labState.tit;
  if(!t.naohConc)return 0;
  return labTitAcidConc()*t.acidVol/t.naohConc;
}
function labTitColour(ph){
  var t=labState.tit;
  if(t.indicator==='phenol'){
    if(ph<8.2)return {fill:'rgba(125,211,252,0.5)',surface:'#38bdf8',label:'বর্ণহীন (ফেনলফথ্যালিন অম্লীয়/নিরপেক্ষে বর্ণহীন)'};
    if(ph<10)return {fill:'rgba(244,114,182,0.75)',surface:'#db2777',label:'হালকা গোলাপি — এন্ডপয়েন্ট! 🎉'};
    return {fill:'rgba(219,39,119,0.9)',surface:'#9d174d',label:'গাঢ় গোলাপি — এন্ডপয়েন্ট পেরিয়ে গেছে'};
  }
  if(ph<3.1)return {fill:'rgba(220,38,38,0.82)',surface:'#991b1b',label:'লাল (মিথাইল অরেঞ্জ অম্লীয়ে লাল)'};
  if(ph<4.4)return {fill:'rgba(249,115,22,0.88)',surface:'#c2410c',label:'কমলা — এন্ডপয়েন্টের কাছাকাছি'};
  return {fill:'rgba(234,179,8,0.88)',surface:'#a16207',label:'হলুদ — এন্ডপয়েন্ট পেরিয়ে গেছে'};
}
function labTitThreshold(){
  return labState.tit.indicator==='phenol'?8.2:4.4;
}

/* বুরেট ঠিক ফ্লাস্কের মুখের উপরে (একই কেন্দ্ররেখা x=190): দাগ, ট্যাপ, ফোঁটা,
   স্ট্যান্ড ও ক্ল্যাম্পসহ। ফ্লাস্কের তরল নির্দেশকের রঙে স্পষ্ট দেখা যায়। */
function labTitStageSVG(t,col,buretteLeft){
  var cx=190;
  var menY=36+Math.min(t.added,50)*3.6; /* 0 mL দাগ y=36, 50 mL দাগ y=216 */
  var liqY=392-Math.min(t.added,45)*0.55;
  var half=22+(liqY-350)*60/64;
  var g='';
  for(var v=0;v<=50;v+=2){
    var y=36+v*3.6, major=(v%10===0), mid=(v%10===5);
    g+='<line x1="177" y1="'+y+'" x2="'+(major?193:mid?189:185)+'" y2="'+y+'" stroke="#5b21b6" stroke-width="'+(major?1.8:1)+'"/>';
    if(major)g+='<text x="170" y="'+(y+4)+'" text-anchor="end" font-size="11" font-weight="700" fill="#4c1d95">'+labBn(v)+'</text>';
  }
  var bubbles='';
  [[-34,14,4],[-12,26,3],[16,18,5],[36,28,3],[2,34,2.5]].forEach(function(b){
    bubbles+='<circle cx="'+(cx+b[0])+'" cy="'+(liqY+b[1])+'" r="'+b[2]+'" fill="rgba(255,255,255,.65)"/>';
  });
  return '<svg class="lab-tit-svg" viewBox="0 0 380 452" role="img" aria-label="স্ট্যান্ডে বুরেট, নিচে কনিক্যাল ফ্লাস্ক">'+
  '<defs>'+
    '<linearGradient id="labBurLiq" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".5" stop-color="#bae6fd"/><stop offset="1" stop-color="#38bdf8"/></linearGradient>'+
    '<linearGradient id="labGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(255,255,255,.85)"/><stop offset=".5" stop-color="rgba(237,233,254,.25)"/><stop offset="1" stop-color="rgba(255,255,255,.7)"/></linearGradient>'+
    '<clipPath id="labFlaskClip"><path d="M168 312 V350 L108 414 a12 12 0 0 0 11 16 h142 a12 12 0 0 0 11-16 L212 350 V312 Z"/></clipPath>'+
    '<clipPath id="labBurClip"><path d="M174 24 V232 L183 248 h14 L206 232 V24 Z"/></clipPath>'+
  '</defs>'+
  /* বেঞ্চ ও স্ট্যান্ড */
  '<line x1="24" y1="432" x2="356" y2="432" stroke="#c4b5fd" stroke-width="3" stroke-linecap="round"/>'+
  '<rect x="34" y="422" width="92" height="10" rx="5" fill="#7c3aed"/>'+
  '<rect x="54" y="34" width="7" height="392" rx="3" fill="#6d28d9"/>'+
  '<rect x="46" y="78" width="22" height="20" rx="4" fill="#4c1d95"/>'+
  '<rect x="61" y="84" width="113" height="7" rx="3" fill="#6d28d9"/>'+
  '<path d="M172 76 a18 14 0 1 0 36 0" fill="none" stroke="#4c1d95" stroke-width="5"/>'+
  /* বুরেটের তরল ও দাগ */
  '<path d="M174 24 V232 L183 248 h14 L206 232 V24 Z" fill="url(#labGlass)"/>'+
  '<rect x="174" y="'+menY+'" width="32" height="'+(248-menY)+'" fill="url(#labBurLiq)" opacity=".85" clip-path="url(#labBurClip)"/>'+
  '<ellipse cx="'+cx+'" cy="'+menY+'" rx="15" ry="3" fill="#0284c7" opacity=".8"/>'+
  g+
  '<path d="M174 24 V232 L183 248 h14 L206 232 V24" fill="none" stroke="#7c3aed" stroke-width="3"/>'+
  '<rect x="166" y="14" width="48" height="11" rx="5" fill="none" stroke="#7c3aed" stroke-width="3"/>'+
  '<line x1="182" y1="40" x2="182" y2="210" stroke="rgba(255,255,255,.8)" stroke-width="4" stroke-linecap="round"/>'+
  /* ট্যাপ (stopcock) ও নজল */
  '<rect x="170" y="246" width="40" height="17" rx="5" fill="#7c3aed"/>'+
  '<circle cx="'+cx+'" cy="254" r="5" fill="#ede9fe"/>'+
  '<line x1="210" y1="254" x2="234" y2="242" stroke="#4c1d95" stroke-width="6" stroke-linecap="round"/>'+
  '<circle cx="237" cy="241" r="7" fill="#db2777"/>'+
  '<path d="M183 263 h14 l-3 24 a4 4 0 0 1 -8 0 Z" fill="url(#labGlass)" stroke="#7c3aed" stroke-width="2.5"/>'+
  (t.added>0
    ? '<path class="lab-drop" d="M190 292 c5 7 7 11 7 15 a7 7 0 1 1 -14 0 c0-4 2-8 7-15Z" fill="#38bdf8"/>'
    : '<path d="M190 290 c4 6 6 9 6 12 a6 6 0 1 1 -12 0 c0-3 2-6 6-12Z" fill="#7dd3fc" opacity=".85"/>')+
  /* ফ্লাস্ক ও তার তরল */
  '<rect x="96" y="'+liqY+'" width="188" height="'+(432-liqY)+'" fill="'+col.fill+'" clip-path="url(#labFlaskClip)"/>'+
  '<g clip-path="url(#labFlaskClip)">'+bubbles+'</g>'+
  '<ellipse cx="'+cx+'" cy="'+liqY+'" rx="'+Math.max(20,half-5)+'" ry="5" fill="'+col.surface+'" opacity=".55"/>'+
  '<path d="M168 312 V350 L108 414 a12 12 0 0 0 11 16 h142 a12 12 0 0 0 11-16 L212 350 V312" fill="none" stroke="#7c3aed" stroke-width="3.5"/>'+
  '<ellipse cx="'+cx+'" cy="312" rx="27" ry="6" fill="rgba(237,233,254,.6)" stroke="#7c3aed" stroke-width="3"/>'+
  '<path d="M150 366 L126 410" stroke="rgba(255,255,255,.75)" stroke-width="6" stroke-linecap="round"/>'+
  '</svg>';
}

function labRenderTitration(box){
  var t=labState.tit;
  var ph=labTitPH(t.added);
  var col=labTitColour(ph);
  if(!t.points.length)t.points=[[0,labTitPH(0)]];
  var buretteLeft=Math.max(0,50-t.added);
  var html='';
  html+='<div class="lab-card"><h3>টাইট্রেশন: HCl (ফ্লাস্কে) + NaOH (বুরেটে)</h3>';
  html+='<p>কনিক্যাল ফ্লাস্কে <b>'+labNum(t.acidVol,0)+' mL HCl</b> ও কয়েক ফোঁটা নির্দেশক আছে। বুরেট থেকে NaOH যোগ করে এন্ডপয়েন্ট (রঙের স্থায়ী পরিবর্তন) খুঁজুন। এন্ডপয়েন্টের কাছে <b>ফোঁটা ফোঁটা (0.05 mL)</b> করে যোগ করুন।</p>';
  html+='<div class="lab-row">'+
    '<button class="lab-btn2'+(t.mode==='unknown'?' lab-active':'')+'" onclick="labTitSetMode(\'unknown\')">🎲 অজ্ঞাত ঘনমাত্রা মোড</button>'+
    '<button class="lab-btn2'+(t.mode==='known'?' lab-active':'')+'" onclick="labTitSetMode(\'known\')">📖 জানা ঘনমাত্রা মোড</button>'+
    '</div>';
  if(t.mode==='unknown'){
    html+='<div class="lab-result">ফ্লাস্কে HCl-এর ঘনমাত্রা <b>অজ্ঞাত</b> (প্রতিবার এলোমেলো)। NaOH-এর ঘনমাত্রা জানা: <b>'+labNum(t.naohConc,3)+' mol/L</b>। এন্ডপয়েন্ট আয়তন থেকে HCl-এর ঘনমাত্রা বের করে নিচে যাচাই করুন।</div>';
  }else{
    html+='<div class="lab-row">'+
      '<label class="lab-label">HCl ঘনমাত্রা (mol/L) <input class="lab-input" id="labTitAcidConc" type="number" step="0.001" min="0.001" value="'+t.acidConcKnown+'"></label>'+
      '<label class="lab-label">HCl আয়তন (mL) <input class="lab-input" id="labTitAcidVol" type="number" step="1" min="5" max="100" value="'+t.acidVol+'"></label>'+
      '<label class="lab-label">NaOH ঘনমাত্রা (mol/L) <input class="lab-input" id="labTitNaohConc" type="number" step="0.001" min="0.001" value="'+t.naohConc+'"></label>'+
      '<button class="lab-btn2" onclick="labTitApplyKnown()">প্রয়োগ ও রিসেট</button></div>'+
      '<p class="lab-small">তাত্ত্বিক সমতুল্য আয়তন (equivalence volume) = '+labNum(labTitEqVol(),2)+' mL NaOH। নিজে টাইট্রেট করে মিলিয়ে দেখুন।</p>';
  }
  html+='<div class="lab-row"><span class="lab-label">নির্দেশক:</span>'+
    '<button class="lab-btn2'+(t.indicator==='phenol'?' lab-active':'')+'" onclick="labTitSetIndicator(\'phenol\')">ফেনলফথ্যালিন (বর্ণহীন → গোলাপি)</button>'+
    '<button class="lab-btn2'+(t.indicator==='methyl'?' lab-active':'')+'" onclick="labTitSetIndicator(\'methyl\')">মিথাইল অরেঞ্জ (লাল → হলুদ)</button></div>';

  /* বুরেট + ফ্লাস্ক: একই কেন্দ্ররেখায় সাজানো, দুই পাশে সমান প্রস্থের লেবেল */
  html+='<div class="lab-tit-stage">'+labTitStageSVG(t,col,buretteLeft)+'</div>'+
    '<div class="lab-tit-caps">'+
      '<div class="lab-cap">বুরেট — NaOH<small>বাকি '+labNum(buretteLeft,2)+' mL</small></div>'+
      '<div class="lab-cap">কনিক্যাল ফ্লাস্ক — HCl<small>'+labNum(t.acidVol,0)+' mL + নির্দেশক</small></div>'+
    '</div>';
  html+='<p style="text-align:center"><span class="lab-badge">ফ্লাস্কের রঙ: '+labFmt(col.label)+'</span></p>';

  html+='<div class="lab-readouts">'+
    '<div class="lab-readout"><small>যোগ করা NaOH</small><b>'+labNum(t.added,2)+' mL</b></div>'+
    '<div class="lab-readout"><small>বর্তমান pH</small><b>'+labNum(ph,2)+'</b></div>'+
    '<div class="lab-readout"><small>এন্ডপয়েন্ট আয়তন</small><b>'+(t.endpointVol==null?'এখনো নয়':labNum(t.endpointVol,2)+' mL')+'</b></div>'+
    '<div class="lab-readout"><small>দ্রবণের প্রকৃতি</small><b>'+(ph<6.95?'অম্লীয়':ph>7.05?'ক্ষারীয়':'প্রায় নিরপেক্ষ')+'</b></div>'+
    '</div>';

  html+='<div class="lab-row">'+
    '<button class="lab-btn" onclick="labTitAdd(0.05)">💧 1 ফোঁটা (0.05 mL)</button>'+
    '<button class="lab-btn" onclick="labTitAdd(1)">+ 1 mL</button>'+
    '<button class="lab-btn2" onclick="labTitAdd(5)">+ 5 mL (দ্রুত)</button>'+
    '<button class="lab-btn2" onclick="labTitReset(false)">↺ রিসেট</button>'+
    (t.mode==='unknown'?'<button class="lab-btn2" onclick="labTitReset(true)">🎲 নতুন অজ্ঞাত নমুনা</button>':'')+
    '</div>';
  if(t.message)html+='<div class="lab-result lab-warn">'+labFmt(t.message)+'</div>';
  if(t.endpointVol!=null){
    html+='<div class="lab-result lab-ok">✅ এন্ডপয়েন্ট শনাক্ত হয়েছে '+labNum(t.endpointVol,2)+' mL NaOH-এ (নির্দেশকের রঙ বদলেছে)। '+
      (t.mode==='known'?'তাত্ত্বিক সমতুল্য আয়তন ছিল '+labNum(labTitEqVol(),2)+' mL — পার্থক্য '+labNum(Math.abs(t.endpointVol-labTitEqVol()),2)+' mL।':'এবার নিচে HCl-এর ঘনমাত্রা হিসাব করে যাচাই করুন।')+'</div>';
  }

  html+='<h4>pH বক্ররেখা (যোগ করা NaOH বনাম pH)</h4>'+
    '<canvas class="lab-canvas" id="labTitCanvas" width="760" height="420"></canvas>'+
    '<p class="lab-small">লেখা-সহ ছায়া দেওয়া ব্যান্ডটি নির্দেশকের রঙ বদলের pH পরিসর; সবুজ ড্যাশ রেখাটি pH 7 — খাড়া লাফের মাঝখানেই সমতুল্য বিন্দু (শক্তিশালী অম্ল–শক্তিশালী ক্ষার)।</p>';

  /* ফলাফল হিসাব যাচাই */
  html+='<h4>ফলাফল হিসাব ও যাচাই</h4>'+
    '<div class="lab-eq">C(HCl) × V(HCl) = C(NaOH) × V(NaOH)  ⇒  C(HCl) = C(NaOH) × V(NaOH) / V(HCl)</div>'+
    '<div class="lab-row"><label class="lab-label">আপনার হিসাব করা HCl ঘনমাত্রা (mol/L) '+
    '<input class="lab-input" id="labTitGuess" type="number" step="0.001" min="0" placeholder="যেমন 0.098" value="'+labE(t.guess||'')+'"></label>'+
    '<button class="lab-btn" onclick="labTitCheck()">যাচাই করুন</button>'+
    '<button class="lab-btn2" onclick="labTitShowCalc()">এন্ডপয়েন্ট থেকে হিসাব দেখুন</button>'+
    (t.mode==='unknown'?'<button class="lab-btn2" onclick="labTitReveal()">উত্তর দেখুন (হাল ছাড়লে)</button>':'')+
    '</div>';
  if(t.checkMsg)html+='<div class="lab-result '+labE(t.checkClass)+'">'+labFmt(t.checkMsg)+'</div>';
  if(t.revealed&&t.mode==='unknown'){
    html+='<div class="lab-result lab-warn">প্রকৃত অজ্ঞাত ঘনমাত্রা ছিল '+labNum(t.unknownConc,3)+' mol/L। তাত্ত্বিক সমতুল্য আয়তন = '+labNum(labTitEqVol(),2)+' mL। নতুন নমুনা নিয়ে আবার চেষ্টা করুন।</div>';
  }
  html+='<p class="lab-small">সতর্কতা: বাস্তব ল্যাবে NaOH ও HCl ক্ষয়কারী (corrosive) — চোখে সুরক্ষা চশমা পরুন, বুরেটের নিচে ফ্লাস্ক ঘোরাতে ঘোরাতে ফোঁটা যোগ করুন।</p>';
  html+='</div>';
  box.innerHTML=html;
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(labDrawTitCurve);
  else setTimeout(labDrawTitCurve,0);
}

function labTitSetMode(mode){
  var keepIndicator=labState.tit.indicator;
  labState.tit=labTitFresh(mode);
  labState.tit.indicator=keepIndicator;
  labState.tit.points=[[0,labTitPH(0)]];
  labRenderSection();
}
function labTitSetIndicator(ind){
  var t=labState.tit;
  if(t.indicator===ind)return;
  t.indicator=ind;
  /* নতুন নির্দেশকের এন্ডপয়েন্ট আগের যোগ করা আয়তনের আগেই পেরিয়ে যেতে পারে,
     তাই টাইট্রেশন শুরু থেকে আবার করতে হয়। */
  t.added=0;t.endpointVol=null;t.checkMsg='';t.checkClass='';t.guess='';
  t.points=[[0,labTitPH(0)]];
  t.message='নির্দেশক বদলানো হয়েছে বলে টাইট্রেশন আবার শুরু থেকে সাজানো হয়েছে। এবার নতুন নির্দেশকের রঙ বদল লক্ষ করুন।';
  labRenderSection();
}
function labTitApplyKnown(){
  var t=labState.tit;
  var ca=parseFloat((labEl('labTitAcidConc')||{}).value);
  var va=parseFloat((labEl('labTitAcidVol')||{}).value);
  var cb=parseFloat((labEl('labTitNaohConc')||{}).value);
  if(!(ca>0)||!(va>=5&&va<=100)||!(cb>0)){
    t.message='সঠিক মান দিন: ঘনমাত্রা ধনাত্মক হতে হবে, HCl আয়তন 5–100 mL।';
    labRenderSection();return;
  }
  if(ca*va/cb>49){
    t.message='এই মানগুলোতে সমতুল্য আয়তন হবে প্রায় '+labNum(ca*va/cb,1)+' mL, যা 50 mL বুরেটে ধরবে না। NaOH-এর ঘনমাত্রা বাড়ান বা HCl-এর আয়তন/ঘনমাত্রা কমান।';
    labRenderSection();return;
  }
  t.acidConcKnown=ca;t.acidVol=va;t.naohConc=cb;
  labTitReset(false);
}
function labTitReset(newUnknown){
  var t=labState.tit;
  t.added=0;t.endpointVol=null;t.message='';t.checkMsg='';t.checkClass='';t.revealed=false;t.guess='';
  if(newUnknown&&t.mode==='unknown')t.unknownConc=labRandomUnknownConc();
  t.points=[[0,labTitPH(0)]];
  labRenderSection();
}
function labTitAdd(vol){
  var t=labState.tit;
  var prevPH=labTitPH(t.added);
  var next=Math.round((t.added+vol)*100)/100;
  if(next>50){
    t.message='বুরেটে 50 mL-এর বেশি NaOH ধরে না! রিসেট করে আবার শুরু করুন, অথবা এন্ডপয়েন্টের কাছে ফোঁটা ফোঁটা করে যোগ করুন।';
    labRenderSection();return;
  }
  t.added=next;
  var ph=labTitPH(t.added);
  t.points.push([t.added,ph]);
  var th=labTitThreshold();
  if(t.endpointVol==null&&prevPH<th&&ph>=th){
    t.endpointVol=t.added;
    t.message='';
  }else if(t.endpointVol!=null&&ph>11){
    t.message='অনেক বেশি NaOH যোগ হয়ে গেছে — এন্ডপয়েন্ট অনেক আগেই পেরিয়ে গেছে। ভালো টাইট্রেশনে নির্দেশকের প্রথম স্থায়ী রঙ বদলেই থামতে হয়।';
  }else{
    t.message='';
  }
  labRenderSection();
}
function labTitCheck(){
  var t=labState.tit;
  t.guess=(labEl('labTitGuess')||{}).value||'';
  var guess=parseFloat(t.guess);
  if(!(guess>0)){
    t.checkMsg='আগে আপনার হিসাব করা ঘনমাত্রা (mol/L) লিখুন।';
    t.checkClass='lab-warn';labRenderSection();return;
  }
  var truth=labTitAcidConc();
  var rel=Math.abs(guess-truth)/truth*100;
  if(rel<=2){
    t.checkMsg='🎉 চমৎকার! আপনার উত্তর '+labNum(guess,3)+' mol/L, প্রকৃত মান '+labNum(truth,3)+' mol/L — ভুল মাত্র '+labNum(rel,1)+'%। নির্ভুল টাইট্রেশন!';
    t.checkClass='lab-ok';
  }else if(rel<=5){
    t.checkMsg='👍 কাছাকাছি! আপনার উত্তর '+labNum(guess,3)+' mol/L — ভুল প্রায় '+labNum(rel,1)+'%' +
      (t.mode==='unknown'?'। প্রকৃত মান এখনই বলা হচ্ছে না; এন্ডপয়েন্ট আয়তন দিয়ে হিসাবটি আবার যাচাই করে আরেকবার চেষ্টা করুন।'
       :' (প্রকৃত মান '+labNum(truth,3)+' mol/L)। এন্ডপয়েন্টের কাছে আরও ধীরে ফোঁটা যোগ করলে আরও নির্ভুল হবে।');
    t.checkClass='lab-warn';
  }else{
    var hint=t.endpointVol==null?'আগে এন্ডপয়েন্ট পর্যন্ত টাইট্রেট করুন, তারপর সেই আয়তন দিয়ে হিসাব করুন।':
      'ইঙ্গিত: C(HCl) = '+labNum(t.naohConc,3)+' × '+labNum(t.endpointVol,2)+' / '+labNum(t.acidVol,0)+' — এই হিসাবটি আবার করে দেখুন।';
    t.checkMsg='❌ এখনো মেলেনি (ভুল '+labNum(rel,1)+'%)। '+hint;
    t.checkClass='lab-err';
  }
  labRenderSection();
}
function labTitShowCalc(){
  var t=labState.tit;
  if(t.endpointVol==null){
    t.checkMsg='এখনো এন্ডপয়েন্টে পৌঁছাননি। নির্দেশকের রঙ বদলানো পর্যন্ত NaOH যোগ করুন।';
    t.checkClass='lab-warn';labRenderSection();return;
  }
  var c=t.naohConc*t.endpointVol/t.acidVol;
  t.checkMsg='হিসাব: C(HCl) = C(NaOH) × V(NaOH) / V(HCl) = '+labNum(t.naohConc,3)+' × '+labNum(t.endpointVol,2)+' / '+labNum(t.acidVol,0)+' = '+labNum(c,4)+' mol/L ≈ '+labNum(c,3)+' mol/L।';
  t.checkClass='lab-ok';
  labRenderSection();
}
function labTitReveal(){
  labState.tit.revealed=true;
  labRenderSection();
}

function labDrawTitCurve(){
  var cv=labEl('labTitCanvas');
  if(!cv||!cv.getContext)return;
  var t=labState.tit;
  var ctx=cv.getContext('2d');
  if(!ctx)return;
  var W=cv.width||760,H=cv.height||420;
  /* বামে pH শিরোনাম+টিকের জন্য যথেষ্ট জায়গা, যাতে লেবেল কাটা না পড়ে */
  var padL=78,padR=26,padT=36,padB=60;
  var xMax=50,yMax=14;
  function X(v){return padL+(W-padL-padR)*v/xMax;}
  function Y(ph){return padT+(H-padT-padB)*(1-ph/yMax);}
  var P=window.canvasTheme?window.canvasTheme():{dark:false,bg:'#ffffff',plot:'#faf9ff',ink:'#4c1d95',muted:'#312e81',grid:'#b79ced',gridSoft:'#ddd0f7',pill:'rgba(255,255,255,.94)'};
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle=P.bg;ctx.fillRect(0,0,W,H);
  ctx.fillStyle=P.plot;ctx.fillRect(padL,padT,W-padL-padR,H-padT-padB);
  /* নির্দেশকের রঙ বদলের ব্যান্ড (সমতুল্য অঞ্চল) — সীমানা ও লেবেলসহ */
  var band=t.indicator==='phenol'?[8.2,10]:[3.1,4.4];
  var bandName=t.indicator==='phenol'?'ফেনলফথ্যালিনের রঙ বদলের পরিসর':'মিথাইল অরেঞ্জের রঙ বদলের পরিসর';
  ctx.fillStyle=t.indicator==='phenol'?'rgba(244,114,182,0.32)':'rgba(249,115,22,0.34)';
  ctx.fillRect(padL,Y(band[1]),W-padL-padR,Y(band[0])-Y(band[1]));
  ctx.strokeStyle=t.indicator==='phenol'?'#db2777':'#ea580c';
  ctx.setLineDash([6,4]);ctx.lineWidth=1.6;
  [band[0],band[1]].forEach(function(ph){
    ctx.beginPath();ctx.moveTo(padL,Y(ph));ctx.lineTo(W-padR,Y(ph));ctx.stroke();
  });
  ctx.setLineDash([]);
  /* গ্রিড: প্রধান রেখা গাঢ়, মাঝের রেখা হালকা কিন্তু স্পষ্ট */
  ctx.font='bold 15px system-ui,sans-serif';
  for(var ph=0;ph<=14;ph+=1){
    var majorY=(ph%2===0);
    ctx.strokeStyle=majorY?P.grid:P.gridSoft;ctx.lineWidth=majorY?1.4:1;
    ctx.beginPath();ctx.moveTo(padL,Y(ph));ctx.lineTo(W-padR,Y(ph));ctx.stroke();
    if(majorY){ctx.fillStyle=P.muted;ctx.textAlign='right';ctx.fillText(labBn(ph),padL-10,Y(ph)+5);}
  }
  for(var v=0;v<=50;v+=5){
    var majorX=(v%10===0);
    ctx.strokeStyle=majorX?P.grid:P.gridSoft;ctx.lineWidth=majorX?1.4:1;
    ctx.beginPath();ctx.moveTo(X(v),padT);ctx.lineTo(X(v),H-padB);ctx.stroke();
    if(majorX){ctx.fillStyle=P.muted;ctx.textAlign='center';ctx.fillText(labBn(v),X(v),H-padB+22);}
  }
  /* অক্ষ ও শিরোনাম */
  ctx.strokeStyle=P.dark?'#a78bfa':'#5b21b6';ctx.lineWidth=2.6;
  ctx.beginPath();ctx.moveTo(padL,padT);ctx.lineTo(padL,H-padB);ctx.lineTo(W-padR,H-padB);ctx.stroke();
  ctx.fillStyle=P.dark?'#e9e4ff':'#4c1d95';ctx.font='bold 17px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText('যোগ করা NaOH (mL)',(padL+W-padR)/2,H-12);
  ctx.save();ctx.translate(24,(padT+H-padB)/2);ctx.rotate(-Math.PI/2);
  ctx.fillText('pH',0,0);ctx.restore();
  ctx.textAlign='left';ctx.font='bold 16px system-ui,sans-serif';
  ctx.fillText('pH বক্ররেখা',padL,22);
  /* pH 7 রেখা ও তার লেবেল */
  ctx.strokeStyle='#16a34a';ctx.setLineDash([7,5]);ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(padL,Y(7));ctx.lineTo(W-padR,Y(7));ctx.stroke();
  ctx.setLineDash([]);
  ctx.font='bold 14px system-ui,sans-serif';
  var eqLabel='pH 7 — সমতুল্য বিন্দু';
  var eqW=ctx.measureText(eqLabel).width+16;
  ctx.fillStyle=P.dark?'rgba(20,83,45,.95)':'rgba(240,253,244,.95)';
  ctx.fillRect(W-padR-eqW-6,Y(7)-26,eqW,21);
  ctx.strokeStyle='#16a34a';ctx.lineWidth=1.2;ctx.strokeRect(W-padR-eqW-6,Y(7)-26,eqW,21);
  ctx.fillStyle=P.dark?'#bbf7d0':'#14532d';ctx.textAlign='center';
  ctx.fillText(eqLabel,W-padR-eqW/2-6,Y(7)-11);
  /* ব্যান্ডের লেবেল (সাদা পিলের উপর গাঢ় লেখা, ব্যান্ডের ভিতরে ডানদিকে) */
  var bandLabel=bandName+' (pH '+labBn(band[0])+'–'+labBn(band[1])+')';
  ctx.font='bold 14px system-ui,sans-serif';
  var bw=ctx.measureText(bandLabel).width+18;
  var bx=W-padR-bw-8, by=(Y(band[0])+Y(band[1]))/2-12;
  ctx.fillStyle=P.pill;ctx.fillRect(bx,by,bw,24);
  ctx.strokeStyle=t.indicator==='phenol'?'#db2777':'#ea580c';ctx.lineWidth=1.4;ctx.strokeRect(bx,by,bw,24);
  ctx.fillStyle=P.dark?'#e9e4ff':'#4c1d95';ctx.textAlign='center';
  ctx.fillText(bandLabel,bx+bw/2,by+17);
  /* রেকর্ড করা বিন্দুর বক্ররেখা */
  var pts=t.points.length?t.points:[[0,labTitPH(0)]];
  ctx.strokeStyle='#db2777';ctx.lineWidth=3.4;ctx.lineJoin='round';ctx.lineCap='round';
  ctx.beginPath();
  pts.forEach(function(p,i){if(i===0)ctx.moveTo(X(p[0]),Y(p[1]));else ctx.lineTo(X(p[0]),Y(p[1]));});
  ctx.stroke();
  pts.forEach(function(p){
    ctx.fillStyle='#7c3aed';ctx.strokeStyle='#fff';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.arc(X(p[0]),Y(p[1]),4,0,Math.PI*2);ctx.fill();ctx.stroke();
  });
  var last=pts[pts.length-1];
  ctx.fillStyle='#db2777';ctx.strokeStyle='#fff';ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(X(last[0]),Y(last[1]),6.5,0,Math.PI*2);ctx.fill();ctx.stroke();
  /* বর্তমান pH-এর লেবেল, কিনারা থেকে ভিতরে রাখা */
  ctx.font='bold 14px system-ui,sans-serif';
  var curLabel='pH '+labNum(last[1],2);
  var cw=ctx.measureText(curLabel).width+14;
  var cxp=Math.min(Math.max(X(last[0])+10,padL+4),W-padR-cw-4);
  var cyp=Math.max(padT+4,Y(last[1])-30);
  ctx.fillStyle=P.pill;ctx.fillRect(cxp,cyp,cw,22);
  ctx.strokeStyle='#db2777';ctx.lineWidth=1.3;ctx.strokeRect(cxp,cyp,cw,22);
  ctx.fillStyle=P.dark?'#f9a8d4':'#9d174d';ctx.textAlign='center';
  ctx.fillText(curLabel,cxp+cw/2,cyp+16);
  if(t.endpointVol!=null){
    ctx.strokeStyle='#16a34a';ctx.setLineDash([5,4]);ctx.lineWidth=2.2;
    ctx.beginPath();ctx.moveTo(X(t.endpointVol),padT);ctx.lineTo(X(t.endpointVol),H-padB);ctx.stroke();
    ctx.setLineDash([]);
    ctx.font='bold 14px system-ui,sans-serif';
    var epLabel='এন্ডপয়েন্ট '+labNum(t.endpointVol,2)+' mL';
    var ew=ctx.measureText(epLabel).width+16;
    var ex=Math.min(Math.max(X(t.endpointVol)-ew/2,padL+4),W-padR-ew-4);
    ctx.fillStyle='rgba(240,253,244,.96)';ctx.fillRect(ex,padT+6,ew,23);
    ctx.strokeStyle='#16a34a';ctx.lineWidth=1.3;ctx.strokeRect(ex,padT+6,ew,23);
    ctx.fillStyle=P.dark?'#bbf7d0':'#14532d';ctx.textAlign='center';
    ctx.fillText(epLabel,ex+ew/2,padT+22);
  }
}

/* ================= 2. বিকারক মেশানো ================= */

var labReagents=[
  {id:'hcl',name:'লঘু হাইড্রোক্লোরিক অ্যাসিড',formula:'HCl (dil.)',color:'rgba(219,234,254,0.7)',hazard:1},
  {id:'h2so4',name:'লঘু সালফিউরিক অ্যাসিড',formula:'H2SO4 (dil.)',color:'rgba(219,234,254,0.7)',hazard:1},
  {id:'naoh',name:'সোডিয়াম হাইড্রক্সাইড দ্রবণ',formula:'NaOH',color:'rgba(224,231,255,0.7)',hazard:1},
  {id:'nh4oh',name:'অ্যামোনিয়াম হাইড্রক্সাইড (অ্যামোনিয়া দ্রবণ)',formula:'NH4OH',color:'rgba(224,231,255,0.7)',hazard:1},
  {id:'agno3',name:'সিলভার নাইট্রেট দ্রবণ',formula:'AgNO3',color:'rgba(241,245,249,0.85)',hazard:1},
  {id:'bacl2',name:'বেরিয়াম ক্লোরাইড দ্রবণ',formula:'BaCl2',color:'rgba(241,245,249,0.85)',hazard:1},
  {id:'pbno3',name:'লেড নাইট্রেট দ্রবণ',formula:'Pb(NO3)2',color:'rgba(241,245,249,0.85)',hazard:1},
  {id:'fecl3',name:'ফেরিক ক্লোরাইড দ্রবণ',formula:'FeCl3',color:'rgba(217,119,6,0.55)'},
  {id:'cuso4',name:'কপার সালফেট দ্রবণ',formula:'CuSO4',color:'rgba(37,99,235,0.6)'},
  {id:'znso4',name:'জিংক সালফেট দ্রবণ',formula:'ZnSO4',color:'rgba(241,245,249,0.85)'},
  {id:'na2co3',name:'সোডিয়াম কার্বনেট দ্রবণ',formula:'Na2CO3',color:'rgba(241,245,249,0.85)'},
  {id:'nahco3',name:'সোডিয়াম বাইকার্বনেট দ্রবণ',formula:'NaHCO3',color:'rgba(241,245,249,0.85)'},
  {id:'caco3',name:'ক্যালসিয়াম কার্বনেট (কঠিন, চুনাপাথর)',formula:'CaCO3',color:'rgba(226,232,240,0.95)'},
  {id:'limewater',name:'চুনের পানি',formula:'Ca(OH)2',color:'rgba(236,253,245,0.8)',hazard:1},
  {id:'k2cr2o7',name:'পটাশিয়াম ডাইক্রোমেট দ্রবণ',formula:'K2Cr2O7',color:'rgba(249,115,22,0.7)',hazard:1},
  {id:'kmno4',name:'পটাশিয়াম পারম্যাঙ্গানেট দ্রবণ',formula:'KMnO4',color:'rgba(168,85,247,0.75)',hazard:1},
  {id:'feso4',name:'ফেরাস সালফেট দ্রবণ',formula:'FeSO4',color:'rgba(74,222,128,0.45)'},
  {id:'ki',name:'পটাশিয়াম আয়োডাইড দ্রবণ',formula:'KI',color:'rgba(254,249,195,0.8)'},
  {id:'kscn',name:'পটাশিয়াম থায়োসায়ানেট দ্রবণ',formula:'KSCN',color:'rgba(241,245,249,0.85)'},
  {id:'k4fec',name:'পটাশিয়াম ফেরোসায়ানাইড দ্রবণ',formula:'K4[Fe(CN)6]',color:'rgba(254,240,138,0.7)',hazard:1},
  {id:'nh4cl',name:'অ্যামোনিয়াম ক্লোরাইড দ্রবণ',formula:'NH4Cl',color:'rgba(241,245,249,0.85)'},
  {id:'zn',name:'জিংক ধাতু (দানা/পাত)',formula:'Zn',color:'rgba(148,163,184,0.9)'},
  {id:'mg',name:'ম্যাগনেসিয়াম ফিতা',formula:'Mg',color:'rgba(203,213,225,0.95)',hazard:1},
  {id:'cu',name:'কপার ধাতু (তার/পাত)',formula:'Cu',color:'rgba(234,88,12,0.75)'},
  {id:'vinegar',name:'ভিনেগার (অ্যাসিটিক অ্যাসিড)',formula:'CH3COOH',color:'rgba(254,249,195,0.65)'},
  {id:'h2o2',name:'হাইড্রোজেন পারঅক্সাইড',formula:'H2O2',color:'rgba(224,242,254,0.8)',hazard:1},
  {id:'starch',name:'স্টার্চ দ্রবণ',formula:'(C6H10O5)n',color:'rgba(248,250,252,0.95)'},
  {id:'benedict',name:'বেনেডিক্ট/ফেহলিং দ্রবণ (আনুমানিক)',formula:'Cu2+ + ক্ষারীয় টারটারেট',color:'rgba(14,165,233,0.65)',hazard:1},
  {id:'nacl',name:'সোডিয়াম ক্লোরাইড দ্রবণ',formula:'NaCl',color:'rgba(241,245,249,0.85)'},
  {id:'cacl2',name:'ক্যালসিয়াম ক্লোরাইড দ্রবণ',formula:'CaCl2',color:'rgba(241,245,249,0.85)'}
];
function labReagentById(id){
  for(var i=0;i<labReagents.length;i++)if(labReagents[i].id===id)return labReagents[i];
  return labReagents[0];
}

/* বিক্রিয়ার তালিকা: key = 'idA|idB' (যেকোনো ক্রমে খোঁজা হয়)
   মান = [পর্যবেক্ষণ (বাংলা), সমীকরণ, ধরন, ফলাফল দ্রবণের রঙ]
   ধরন: ppt=অধঃক্ষেপ, gas=গ্যাস, colour=রঙ বদল, neutral=প্রশমন, disp=প্রতিস্থাপন, none=দৃশ্যমান বিক্রিয়া নেই */
var labReactions={
'hcl|na2co3':['বুদবুদসহ গ্যাস বের হয় (ফেনা ওঠে); গ্যাসটি চুনের পানিকে ঘোলা করে — CO2।','Na2CO3 + 2HCl -> 2NaCl + H2O + CO2↑','gas','rgba(219,234,254,0.7)'],
'hcl|nahco3':['বুদবুদসহ CO2 গ্যাস বের হয়।','NaHCO3 + HCl -> NaCl + H2O + CO2↑','gas','rgba(219,234,254,0.7)'],
'hcl|caco3':['কঠিন CaCO3 ধীরে ধীরে দ্রবীভূত হয়, বুদবুদসহ CO2 গ্যাস বের হয়।','CaCO3 + 2HCl -> CaCl2 + H2O + CO2↑','gas','rgba(219,234,254,0.7)'],
'hcl|naoh':['দৃশ্যমান রঙ বদল নেই, কিন্তু মিশ্রণ গরম হয় — প্রশমন বিক্রিয়া। নির্দেশক থাকলে রঙ বদলাত।','HCl + NaOH -> NaCl + H2O','neutral','rgba(241,245,249,0.85)'],
'hcl|nh4oh':['অ্যামোনিয়ার গন্ধ কমে যায়, মিশ্রণ সামান্য গরম হয় — প্রশমনে NH4Cl তৈরি হয়।','HCl + NH4OH -> NH4Cl + H2O','neutral','rgba(241,245,249,0.85)'],
'hcl|agno3':['সাদা দইয়ের মতো অধঃক্ষেপ (AgCl) পড়ে; এটি লঘু HNO3-এ অদ্রবণীয়, NH4OH-এ দ্রবণীয়।','HCl + AgNO3 -> AgCl↓ + HNO3','ppt','rgba(248,250,252,0.95)'],
'hcl|pbno3':['সাদা অধঃক্ষেপ (PbCl2) পড়ে; গরম পানিতে দ্রবীভূত হয়, ঠান্ডা হলে আবার স্ফটিক হয়।','2HCl + Pb(NO3)2 -> PbCl2↓ + 2HNO3','ppt','rgba(248,250,252,0.95)'],
'hcl|zn':['বুদবুদসহ হাইড্রোজেন গ্যাস বের হয় (জ্বলন্ত কাঠি ধরলে "পপ" শব্দ); জিংক ধীরে দ্রবীভূত হয়।','Zn + 2HCl -> ZnCl2 + H2↑','gas','rgba(219,234,254,0.7)'],
'hcl|mg':['দ্রুত বুদবুদসহ H2 গ্যাস বের হয়, ম্যাগনেসিয়াম দ্রুত দ্রবীভূত হয়, মিশ্রণ গরম হয়।','Mg + 2HCl -> MgCl2 + H2↑','gas','rgba(219,234,254,0.7)'],
'hcl|cu':['কোনো বিক্রিয়া হয় না — কপার হাইড্রোজেনের চেয়ে কম সক্রিয়, লঘু HCl থেকে H2 সরাতে পারে না।','Cu + HCl -> বিক্রিয়া নেই','none','rgba(254,215,170,0.6)'],
'hcl|limewater':['প্রশমন বিক্রিয়া; দৃশ্যমান রঙ বদল নেই।','2HCl + Ca(OH)2 -> CaCl2 + 2H2O','neutral','rgba(241,245,249,0.85)'],
'hcl|kmno4':['লঘু HCl-এ বিক্রিয়া ধীর; গাঢ় HCl-এ বেগুনি রঙ মিলিয়ে সবুজাভ-হলুদ ক্লোরিন গ্যাস বের হয় (সমীকরণটি গাঢ় অম্লের)। ক্লোরিন বিষাক্ত — বাস্তবে এই মিশ্রণ এড়িয়ে চলুন।','2KMnO4 + 16HCl -> 2KCl + 2MnCl2 + 8H2O + 5Cl2↑','gas,colour','rgba(254,249,195,0.7)'],
'hcl|k2cr2o7':['গাঢ় HCl-সহ গরম করলে কমলা রঙ সবুজ হয় (Cr3+) এবং ক্লোরিন গ্যাস বের হয়; লঘু ঠান্ডা HCl-এ তেমন পরিবর্তন দেখা যায় না।','K2Cr2O7 + 14HCl -> 2KCl + 2CrCl3 + 7H2O + 3Cl2↑','gas,colour','rgba(34,197,94,0.5)'],
'hcl|vinegar':['দুটি অম্ল মেশালে দৃশ্যমান কোনো বিক্রিয়া হয় না।','—','none','rgba(254,249,195,0.6)'],
'hcl|nacl':['দৃশ্যমান কোনো বিক্রিয়া হয় না (দুটি ক্লোরাইড-সমৃদ্ধ দ্রবণ)।','—','none','rgba(219,234,254,0.7)'],
'hcl|bacl2':['দৃশ্যমান কোনো বিক্রিয়া হয় না।','—','none','rgba(219,234,254,0.7)'],
'h2so4|na2co3':['বুদবুদসহ CO2 গ্যাস বের হয়।','Na2CO3 + H2SO4 -> Na2SO4 + H2O + CO2↑','gas','rgba(219,234,254,0.7)'],
'h2so4|nahco3':['বুদবুদসহ CO2 গ্যাস বের হয়।','2NaHCO3 + H2SO4 -> Na2SO4 + 2H2O + 2CO2↑','gas','rgba(219,234,254,0.7)'],
'h2so4|caco3':['প্রথমে বুদবুদ (CO2) ওঠে, তারপর CaCO3-এর গায়ে অদ্রবণীয় CaSO4-এর আস্তরণ পড়ে বিক্রিয়া প্রায় থেমে যায়।','CaCO3 + H2SO4 -> CaSO4↓ + H2O + CO2↑','gas,ppt','rgba(248,250,252,0.9)'],
'h2so4|naoh':['প্রশমন বিক্রিয়া, মিশ্রণ গরম হয়; রঙ বদল নেই।','H2SO4 + 2NaOH -> Na2SO4 + 2H2O','neutral','rgba(241,245,249,0.85)'],
'h2so4|nh4oh':['প্রশমনে অ্যামোনিয়াম সালফেট তৈরি হয়, গন্ধ কমে যায়।','H2SO4 + 2NH4OH -> (NH4)2SO4 + 2H2O','neutral','rgba(241,245,249,0.85)'],
'h2so4|bacl2':['সাদা অধঃক্ষেপ (BaSO4) পড়ে; এটি অম্লেও অদ্রবণীয় — সালফেট শনাক্তকরণের পরীক্ষা।','H2SO4 + BaCl2 -> BaSO4↓ + 2HCl','ppt','rgba(248,250,252,0.95)'],
'h2so4|pbno3':['সাদা অধঃক্ষেপ (PbSO4) পড়ে।','H2SO4 + Pb(NO3)2 -> PbSO4↓ + 2HNO3','ppt','rgba(248,250,252,0.95)'],
'h2so4|zn':['বুদবুদসহ H2 গ্যাস বের হয়।','Zn + H2SO4 (dil.) -> ZnSO4 + H2↑','gas','rgba(219,234,254,0.7)'],
'h2so4|mg':['দ্রুত বুদবুদসহ H2 গ্যাস বের হয়, ম্যাগনেসিয়াম দ্রবীভূত হয়।','Mg + H2SO4 (dil.) -> MgSO4 + H2↑','gas','rgba(219,234,254,0.7)'],
'h2so4|cu':['লঘু H2SO4-এর সঙ্গে কপারের বিক্রিয়া হয় না (গাঢ় গরম H2SO4 লাগে)।','Cu + H2SO4 (dil.) -> বিক্রিয়া নেই','none','rgba(254,215,170,0.6)'],
'h2so4|limewater':['সাদা ঘোলাটে ভাব আসে (সামান্য দ্রবণীয় CaSO4) এবং প্রশমন হয়।','H2SO4 + Ca(OH)2 -> CaSO4↓ + 2H2O','ppt,neutral','rgba(248,250,252,0.9)'],
'h2so4|cacl2':['সাদা ঘোলাটে অধঃক্ষেপ (CaSO4, সামান্য দ্রবণীয়)।','H2SO4 + CaCl2 -> CaSO4↓ + 2HCl','ppt','rgba(248,250,252,0.9)'],
'naoh|cuso4':['হালকা নীল অধঃক্ষেপ (Cu(OH)2) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয় না, গরম করলে কালো CuO হয়।','CuSO4 + 2NaOH -> Cu(OH)2↓ + Na2SO4','ppt','rgba(96,165,250,0.65)'],
'naoh|fecl3':['লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয় না।','FeCl3 + 3NaOH -> Fe(OH)3↓ + 3NaCl','ppt','rgba(180,83,9,0.65)'],
'naoh|znso4':['সাদা অধঃক্ষেপ (Zn(OH)2) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয়ে বর্ণহীন জিংকেট দ্রবণ হয় — উভধর্মী (amphoteric) আচরণ।','ZnSO4 + 2NaOH -> Zn(OH)2↓ + Na2SO4 ; Zn(OH)2 + 2NaOH -> Na2[Zn(OH)4]','ppt','rgba(248,250,252,0.95)'],
'naoh|pbno3':['সাদা অধঃক্ষেপ (Pb(OH)2) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয় (উভধর্মী)।','Pb(NO3)2 + 2NaOH -> Pb(OH)2↓ + 2NaNO3','ppt','rgba(248,250,252,0.95)'],
'naoh|agno3':['বাদামি অধঃক্ষেপ (Ag2O) পড়ে।','2AgNO3 + 2NaOH -> Ag2O↓ + 2NaNO3 + H2O','ppt','rgba(120,53,15,0.6)'],
'naoh|nh4cl':['গরম করলে ঝাঁঝালো অ্যামোনিয়া গ্যাস (NH3) বের হয় — ভেজা লাল লিটমাস নীল হয়।','NH4Cl + NaOH -> NaCl + H2O + NH3↑','gas','rgba(224,231,255,0.7)'],
'naoh|vinegar':['প্রশমন বিক্রিয়া; সোডিয়াম অ্যাসিটেট তৈরি হয়, ভিনেগারের গন্ধ কমে যায়।','CH3COOH + NaOH -> CH3COONa + H2O','neutral','rgba(241,245,249,0.85)'],
'naoh|k2cr2o7':['কমলা রঙ হলুদ হয়ে যায় (ডাইক্রোমেট → ক্রোমেট, ক্ষারীয় মাধ্যমে)।','K2Cr2O7 + 2NaOH -> K2CrO4 + Na2CrO4 + H2O','colour','rgba(250,204,21,0.7)'],
'naoh|feso4':['সবুজাভ সাদা অধঃক্ষেপ (Fe(OH)2) পড়ে; বাতাসে দ্রুত বাদামি হয়ে যায় (Fe(OH)3-তে জারিত)।','FeSO4 + 2NaOH -> Fe(OH)2↓ + Na2SO4','ppt','rgba(74,222,128,0.5)'],
'naoh|cacl2':['সাদা ঘোলাটে অধঃক্ষেপ (Ca(OH)2, সামান্য দ্রবণীয়) — অতিরিক্ত NaOH দিলে স্পষ্ট হয়।','CaCl2 + 2NaOH -> Ca(OH)2↓ + 2NaCl','ppt','rgba(248,250,252,0.9)'],
'naoh|zn':['গরম ও গাঢ় NaOH-এ ধীরে বুদবুদসহ H2 গ্যাস বের হয়, জিংক দ্রবীভূত হয়ে টেট্রাহাইড্রক্সোজিংকেট হয়।','Zn + 2NaOH + 2H2O -> Na2[Zn(OH)4] + H2↑','gas','rgba(224,231,255,0.7)'],
'naoh|h2o2':['অক্সিজেন গ্যাসের বুদবুদ ওঠে — ক্ষারীয় মাধ্যমে H2O2 দ্রুত বিয়োজিত হয়।','2H2O2 -> 2H2O + O2↑','gas','rgba(224,242,254,0.8)'],
'nh4oh|cuso4':['প্রথমে হালকা নীল অধঃক্ষেপ, অতিরিক্ত NH4OH-এ দ্রবীভূত হয়ে গাঢ় নীল দ্রবণ ([Cu(NH3)4]2+ জটিল আয়ন) হয় — Cu2+ শনাক্তকরণ।','CuSO4 + 4NH4OH -> [Cu(NH3)4]SO4 + 4H2O','ppt,colour','rgba(29,78,216,0.75)'],
'nh4oh|fecl3':['লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) পড়ে; অতিরিক্ত NH4OH-এ দ্রবীভূত হয় না।','FeCl3 + 3NH4OH -> Fe(OH)3↓ + 3NH4Cl','ppt','rgba(180,83,9,0.65)'],
'nh4oh|znso4':['সাদা অধঃক্ষেপ (Zn(OH)2) পড়ে; অতিরিক্ত NH4OH-এ দ্রবীভূত হয় (জটিল আয়ন)।','ZnSO4 + 2NH4OH -> Zn(OH)2↓ + (NH4)2SO4','ppt','rgba(248,250,252,0.95)'],
'nh4oh|pbno3':['সাদা অধঃক্ষেপ (Pb(OH)2) পড়ে; অতিরিক্ত NH4OH-এ দ্রবীভূত হয় না (NaOH থেকে পার্থক্য)।','Pb(NO3)2 + 2NH4OH -> Pb(OH)2↓ + 2NH4NO3','ppt','rgba(248,250,252,0.95)'],
'nh4oh|agno3':['প্রথমে বাদামি Ag2O অধঃক্ষেপ, অতিরিক্ত NH4OH-এ দ্রবীভূত হয়ে বর্ণহীন জটিল দ্রবণ হয় (টলেন বিকারকের ভিত্তি)।','AgNO3 + 2NH4OH -> [Ag(NH3)2]NO3 + 2H2O','ppt,colour','rgba(241,245,249,0.85)'],
'nh4oh|feso4':['সবুজাভ সাদা অধঃক্ষেপ (Fe(OH)2), বাতাসে বাদামি হয়ে যায়।','FeSO4 + 2NH4OH -> Fe(OH)2↓ + (NH4)2SO4','ppt','rgba(74,222,128,0.5)'],
'nh4oh|cacl2':['কোনো অধঃক্ষেপ পড়ে না — Ca2+ NH4OH-এ অধঃক্ষিপ্ত হয় না (NaOH থেকে পার্থক্য)।','—','none','rgba(241,245,249,0.85)'],
'nh4oh|vinegar':['প্রশমন বিক্রিয়া; অ্যামোনিয়াম অ্যাসিটেট তৈরি হয়।','CH3COOH + NH4OH -> CH3COONH4 + H2O','neutral','rgba(241,245,249,0.85)'],
'agno3|nacl':['সাদা দইয়ের মতো অধঃক্ষেপ (AgCl) — ক্লোরাইড শনাক্তকরণের পরীক্ষা।','AgNO3 + NaCl -> AgCl↓ + NaNO3','ppt','rgba(248,250,252,0.95)'],
'agno3|cacl2':['সাদা অধঃক্ষেপ (AgCl) পড়ে।','2AgNO3 + CaCl2 -> 2AgCl↓ + Ca(NO3)2','ppt','rgba(248,250,252,0.95)'],
'agno3|ki':['হলুদ অধঃক্ষেপ (AgI) পড়ে; NH4OH-এও প্রায় অদ্রবণীয় — আয়োডাইড শনাক্তকরণ।','AgNO3 + KI -> AgI↓ + KNO3','ppt','rgba(250,204,21,0.75)'],
'agno3|na2co3':['হলদে-সাদা অধঃক্ষেপ (Ag2CO3) পড়ে; লঘু অম্লে বুদবুদসহ দ্রবীভূত হয়।','2AgNO3 + Na2CO3 -> Ag2CO3↓ + 2NaNO3','ppt','rgba(254,240,138,0.7)'],
'agno3|nahco3':['সাদা অধঃক্ষেপ (Ag2CO3) পড়ে, সামান্য CO2 বুদবুদও উঠতে পারে।','2AgNO3 + 2NaHCO3 -> Ag2CO3↓ + 2NaNO3 + H2O + CO2↑','ppt,gas','rgba(248,250,252,0.95)'],
'agno3|kscn':['সাদা অধঃক্ষেপ (AgSCN) পড়ে।','AgNO3 + KSCN -> AgSCN↓ + KNO3','ppt','rgba(248,250,252,0.95)'],
'agno3|fecl3':['সাদা অধঃক্ষেপ (AgCl) পড়ে, দ্রবণ হলদে থাকে (Fe3+)।','3AgNO3 + FeCl3 -> 3AgCl↓ + Fe(NO3)3','ppt','rgba(254,240,138,0.65)'],
'agno3|bacl2':['সাদা অধঃক্ষেপ (AgCl) পড়ে।','2AgNO3 + BaCl2 -> 2AgCl↓ + Ba(NO3)2','ppt','rgba(248,250,252,0.95)'],
'agno3|nh4cl':['সাদা অধঃক্ষেপ (AgCl) পড়ে।','AgNO3 + NH4Cl -> AgCl↓ + NH4NO3','ppt','rgba(248,250,252,0.95)'],
'agno3|cu':['কপারের গায়ে রুপালি সিলভারের আস্তরণ পড়ে, দ্রবণ ধীরে নীল হয় (Cu2+) — প্রতিস্থাপন বিক্রিয়া।','Cu + 2AgNO3 -> Cu(NO3)2 + 2Ag↓','disp,colour','rgba(96,165,250,0.6)'],
'agno3|zn':['জিংকের গায়ে রুপালি সিলভার জমে — প্রতিস্থাপন বিক্রিয়া।','Zn + 2AgNO3 -> Zn(NO3)2 + 2Ag↓','disp','rgba(226,232,240,0.9)'],
'bacl2|na2co3':['সাদা অধঃক্ষেপ (BaCO3) পড়ে; লঘু অম্লে বুদবুদসহ দ্রবীভূত হয়।','BaCl2 + Na2CO3 -> BaCO3↓ + 2NaCl','ppt','rgba(248,250,252,0.95)'],
'bacl2|cuso4':['সাদা অধঃক্ষেপ (BaSO4) পড়ে, নীল রঙ হালকা হয়।','BaCl2 + CuSO4 -> BaSO4↓ + CuCl2','ppt','rgba(191,219,254,0.7)'],
'bacl2|znso4':['সাদা অধঃক্ষেপ (BaSO4) পড়ে — সালফেটের পরীক্ষা।','BaCl2 + ZnSO4 -> BaSO4↓ + ZnCl2','ppt','rgba(248,250,252,0.95)'],
'bacl2|feso4':['সাদা অধঃক্ষেপ (BaSO4) পড়ে, দ্রবণ হালকা সবুজ থাকে।','BaCl2 + FeSO4 -> BaSO4↓ + FeCl2','ppt','rgba(187,247,208,0.7)'],
'bacl2|k2cr2o7':['হলুদ অধঃক্ষেপ (BaCrO4) পড়ে।','2BaCl2 + K2Cr2O7 + H2O -> 2BaCrO4↓ + 2KCl + 2HCl','ppt','rgba(250,204,21,0.75)'],
'pbno3|ki':['উজ্জ্বল হলুদ অধঃক্ষেপ (PbI2) পড়ে — "সোনালি বৃষ্টি" পরীক্ষা; গরম পানিতে দ্রবীভূত হয়ে ঠান্ডায় সোনালি স্ফটিক হয়।','Pb(NO3)2 + 2KI -> PbI2↓ + 2KNO3','ppt','rgba(234,179,8,0.8)'],
'pbno3|na2co3':['সাদা অধঃক্ষেপ (PbCO3) পড়ে।','Pb(NO3)2 + Na2CO3 -> PbCO3↓ + 2NaNO3','ppt','rgba(248,250,252,0.95)'],
'pbno3|k2cr2o7':['হলুদ অধঃক্ষেপ (PbCrO4, ক্রোম ইয়েলো) পড়ে।','2Pb(NO3)2 + K2Cr2O7 + H2O -> 2PbCrO4↓ + 2KNO3 + 2HNO3','ppt','rgba(250,204,21,0.8)'],
'pbno3|cuso4':['সাদা অধঃক্ষেপ (PbSO4) পড়ে, দ্রবণ হালকা নীল থাকে।','Pb(NO3)2 + CuSO4 -> PbSO4↓ + Cu(NO3)2','ppt','rgba(191,219,254,0.7)'],
'pbno3|znso4':['সাদা অধঃক্ষেপ (PbSO4) পড়ে।','Pb(NO3)2 + ZnSO4 -> PbSO4↓ + Zn(NO3)2','ppt','rgba(248,250,252,0.95)'],
'pbno3|nacl':['সাদা অধঃক্ষেপ (PbCl2) পড়ে; গরম পানিতে দ্রবণীয়।','Pb(NO3)2 + 2NaCl -> PbCl2↓ + 2NaNO3','ppt','rgba(248,250,252,0.95)'],
'pbno3|cacl2':['সাদা অধঃক্ষেপ (PbCl2) পড়ে।','Pb(NO3)2 + CaCl2 -> PbCl2↓ + Ca(NO3)2','ppt','rgba(248,250,252,0.95)'],
'fecl3|kscn':['রক্তের মতো গাঢ় লাল রঙ হয় ([Fe(SCN)]2+ জটিল আয়ন) — Fe3+ শনাক্তকরণের সবচেয়ে সংবেদনশীল পরীক্ষা।','FeCl3 + KSCN -> [Fe(SCN)]Cl2 + KCl','colour','rgba(185,28,28,0.8)'],
'fecl3|k4fec':['গাঢ় নীল অধঃক্ষেপ (প্রুশিয়ান ব্লু, Fe4[Fe(CN)6]3) পড়ে — Fe3+ শনাক্তকরণ।','4FeCl3 + 3K4[Fe(CN)6] -> Fe4[Fe(CN)6]3↓ + 12KCl','ppt,colour','rgba(30,58,138,0.85)'],
'fecl3|ki':['বাদামি রঙ হয় — Fe3+ আয়োডাইডকে আয়োডিনে (I2) জারিত করে। স্টার্চ দিলে নীল-কালো হতো।','2FeCl3 + 2KI -> 2FeCl2 + 2KCl + I2','colour','rgba(146,64,14,0.7)'],
'fecl3|na2co3':['লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) ও বুদবুদ (CO2) — পারস্পরিক আর্দ্রবিশ্লেষণ।','2FeCl3 + 3Na2CO3 + 3H2O -> 2Fe(OH)3↓ + 6NaCl + 3CO2↑','ppt,gas','rgba(180,83,9,0.6)'],
'fecl3|limewater':['লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) পড়ে।','2FeCl3 + 3Ca(OH)2 -> 2Fe(OH)3↓ + 3CaCl2','ppt','rgba(180,83,9,0.65)'],
'fecl3|cu':['দ্রবণের রঙ সবুজাভ হয় — FeCl3 কপারকে দ্রবীভূত করে (PCB এচিংয়ে ব্যবহৃত)।','2FeCl3 + Cu -> 2FeCl2 + CuCl2','colour,disp','rgba(21,128,61,0.55)'],
'cuso4|ki':['সাদা অধঃক্ষেপ (CuI) ও বাদামি আয়োডিন (I2) তৈরি হয়; দ্রবণ বাদামি দেখায়।','2CuSO4 + 4KI -> 2CuI↓ + I2 + 2K2SO4','ppt,colour','rgba(146,64,14,0.65)'],
'cuso4|k4fec':['চকলেট-বাদামি অধঃক্ষেপ (Cu2[Fe(CN)6]) পড়ে — Cu2+ শনাক্তকরণ।','2CuSO4 + K4[Fe(CN)6] -> Cu2[Fe(CN)6]↓ + 2K2SO4','ppt','rgba(120,53,15,0.75)'],
'cuso4|na2co3':['সবুজাভ-নীল অধঃক্ষেপ (ক্ষারীয় কপার কার্বনেট) পড়ে, সামান্য CO2 বুদবুদ ওঠে।','2CuSO4 + 2Na2CO3 + H2O -> Cu2(OH)2CO3↓ + 2Na2SO4 + CO2↑','ppt,gas','rgba(45,212,191,0.6)'],
'cuso4|limewater':['হালকা নীল অধঃক্ষেপ (Cu(OH)2) পড়ে।','CuSO4 + Ca(OH)2 -> Cu(OH)2↓ + CaSO4','ppt','rgba(96,165,250,0.65)'],
'cuso4|zn':['জিংকের গায়ে লালচে-বাদামি কপারের আস্তরণ পড়ে, নীল রঙ ধীরে মিলিয়ে যায় — প্রতিস্থাপন।','Zn + CuSO4 -> ZnSO4 + Cu↓','disp,colour','rgba(191,219,254,0.6)'],
'cuso4|mg':['ম্যাগনেসিয়ামের গায়ে কপার জমে, নীল রঙ মিলিয়ে যায় — প্রতিস্থাপন (জিংকের চেয়ে দ্রুত)।','Mg + CuSO4 -> MgSO4 + Cu↓','disp,colour','rgba(191,219,254,0.6)'],
'znso4|na2co3':['সাদা অধঃক্ষেপ (ZnCO3) পড়ে।','ZnSO4 + Na2CO3 -> ZnCO3↓ + Na2SO4','ppt','rgba(248,250,252,0.95)'],
'znso4|k4fec':['সাদা অধঃক্ষেপ (Zn2[Fe(CN)6]) পড়ে।','2ZnSO4 + K4[Fe(CN)6] -> Zn2[Fe(CN)6]↓ + 2K2SO4','ppt','rgba(248,250,252,0.95)'],
'znso4|limewater':['সাদা অধঃক্ষেপ (Zn(OH)2) পড়ে; অতিরিক্ত চুনের পানিতে দ্রবীভূত হতে পারে।','ZnSO4 + Ca(OH)2 -> Zn(OH)2↓ + CaSO4','ppt','rgba(248,250,252,0.95)'],
'na2co3|cacl2':['সাদা অধঃক্ষেপ (CaCO3) পড়ে।','Na2CO3 + CaCl2 -> CaCO3↓ + 2NaCl','ppt','rgba(248,250,252,0.95)'],
'na2co3|limewater':['সাদা অধঃক্ষেপ (CaCO3) পড়ে — কস্টিসাইজেশন প্রক্রিয়া (NaOH তৈরির পুরনো পদ্ধতি)।','Na2CO3 + Ca(OH)2 -> CaCO3↓ + 2NaOH','ppt','rgba(248,250,252,0.95)'],
'na2co3|vinegar':['বুদবুদসহ CO2 গ্যাস বের হয় (বেকিং সোডা-ভিনেগার আগ্নেয়গিরির মতো)।','Na2CO3 + 2CH3COOH -> 2CH3COONa + H2O + CO2↑','gas','rgba(254,249,195,0.65)'],
'nahco3|vinegar':['বুদবুদসহ CO2 গ্যাস বের হয়।','NaHCO3 + CH3COOH -> CH3COONa + H2O + CO2↑','gas','rgba(254,249,195,0.65)'],
'nahco3|limewater':['সাদা অধঃক্ষেপ (CaCO3) পড়ে।','NaHCO3 + Ca(OH)2 -> CaCO3↓ + NaOH + H2O','ppt','rgba(248,250,252,0.95)'],
'caco3|vinegar':['ধীরে বুদবুদসহ CO2 গ্যাস বের হয়, CaCO3 দ্রবীভূত হয় (ডিমের খোসা ভিনেগারে রাখার পরীক্ষা)।','CaCO3 + 2CH3COOH -> Ca(CH3COO)2 + H2O + CO2↑','gas','rgba(254,249,195,0.65)'],
'k2cr2o7|feso4':['অম্লীয় মাধ্যমে কমলা রঙ সবুজ হয় (Cr6+ → Cr3+, Fe2+ → Fe3+)। অম্ল ছাড়া বিক্রিয়া খুব ধীর — লঘু H2SO4 যোগ করলে স্পষ্ট হয়।','K2Cr2O7 + 6FeSO4 + 7H2SO4 -> Cr2(SO4)3 + 3Fe2(SO4)3 + K2SO4 + 7H2O','colour','rgba(34,197,94,0.55)'],
'kmno4|feso4':['অম্লীয় মাধ্যমে বেগুনি রঙ মিলিয়ে বর্ণহীন হয় (Mn7+ → Mn2+)। অম্ল ছাড়া বাদামি MnO2 অধঃক্ষেপ পড়তে পারে।','2KMnO4 + 10FeSO4 + 8H2SO4 -> 2MnSO4 + 5Fe2(SO4)3 + K2SO4 + 8H2O','colour','rgba(254,240,138,0.55)'],
'kmno4|h2o2':['বেগুনি রঙ মিলিয়ে যায় ও অক্সিজেন গ্যাসের বুদবুদ ওঠে (অম্লীয় মাধ্যমে দ্রুত)।','2KMnO4 + 5H2O2 + 3H2SO4 -> 2MnSO4 + K2SO4 + 8H2O + 5O2↑','gas,colour','rgba(254,240,138,0.55)'],
'kmno4|ki':['বেগুনি রঙ বদলে বাদামি আয়োডিন তৈরি হয় (মাধ্যম অনুযায়ী সবুজ ম্যাঙ্গানেটও হতে পারে)।','2KMnO4 + 10KI + 8H2SO4 -> 2MnSO4 + 5I2 + 6K2SO4 + 8H2O','colour','rgba(146,64,14,0.65)'],
'feso4|k4fec':['প্রথমে সাদা অধঃক্ষেপ, বাতাসে জারিত হয়ে ধীরে নীল হয় (টার্নবুল/প্রুশিয়ান ব্লু) — Fe2+ শনাক্তকরণ।','FeSO4 + K4[Fe(CN)6] -> K2Fe[Fe(CN)6]↓ + K2SO4','ppt,colour','rgba(191,219,254,0.75)'],
'feso4|kscn':['রক্ত-লাল রঙ হয় না — KSCN শুধু Fe3+-এর সঙ্গে লাল রঙ দেয়, Fe2+-এর সঙ্গে নয়। Fe2+ বাতাসে জারিত হলে হালকা লাল হতে পারে।','— (Fe2+ এর সঙ্গে বিক্রিয়া নেই)','none','rgba(187,247,208,0.6)'],
'feso4|na2co3':['সবুজাভ সাদা অধঃক্ষেপ (FeCO3) পড়ে; বাতাসে বাদামি হয়ে যায়।','FeSO4 + Na2CO3 -> FeCO3↓ + Na2SO4','ppt','rgba(187,247,208,0.7)'],
'ki|h2o2':['ধীরে বাদামি রঙ হয় — H2O2 আয়োডাইডকে আয়োডিনে জারিত করে। স্টার্চ থাকলে নীল-কালো হতো।','2KI + H2O2 -> I2 + 2KOH','colour','rgba(217,119,6,0.55)'],
'ki|starch':['নীল-কালো রঙ হয় না! স্টার্চ শুধু মুক্ত আয়োডিন (I2)-এর সঙ্গে নীল-কালো রঙ দেয়, আয়োডাইড (I-) এর সঙ্গে নয়। আগে জারক দিয়ে I2 তৈরি করতে হয়।','— (I- এর সঙ্গে বিক্রিয়া নেই)','none','rgba(254,249,195,0.7)'],
'starch|benedict':['ইট-লাল অধঃক্ষেপ হয় না — স্টার্চ বিজারক শর্করা নয়। আগে অম্ল দিয়ে আর্দ্রবিশ্লেষণ করে গ্লুকোজ বানালে বেনেডিক্ট পরীক্ষা ধনাত্মক হবে।','—','none','rgba(14,165,233,0.55)'],
'h2o2|fecl3':['অক্সিজেন গ্যাসের বুদবুদ ওঠে — Fe3+ H2O2 বিয়োজনে প্রভাবক (catalyst) হিসেবে কাজ করে, দ্রবণ বাদামি-হলুদ থাকে।','2H2O2 --Fe3+--> 2H2O + O2↑','gas','rgba(217,119,6,0.5)'],
'h2o2|cuso4':['ধীরে অক্সিজেন গ্যাসের বুদবুদ ওঠে — Cu2+ প্রভাবক হিসেবে H2O2 বিয়োজিত করে।','2H2O2 --Cu2+--> 2H2O + O2↑','gas','rgba(96,165,250,0.6)'],
'vinegar|zn':['ধীরে বুদবুদসহ H2 গ্যাস বের হয় (দুর্বল অম্ল বলে HCl-এর চেয়ে ধীর)।','Zn + 2CH3COOH -> Zn(CH3COO)2 + H2↑','gas','rgba(254,249,195,0.65)'],
'vinegar|mg':['বুদবুদসহ H2 গ্যাস বের হয়, ম্যাগনেসিয়াম দ্রবীভূত হয়।','Mg + 2CH3COOH -> Mg(CH3COO)2 + H2↑','gas','rgba(254,249,195,0.65)'],
'vinegar|limewater':['প্রশমন বিক্রিয়া; ভিনেগারের গন্ধ কমে যায়।','2CH3COOH + Ca(OH)2 -> Ca(CH3COO)2 + 2H2O','neutral','rgba(254,249,195,0.6)'],
'nh4cl|limewater':['গরম করলে ঝাঁঝালো অ্যামোনিয়া গ্যাস বের হয় — অ্যামোনিয়াম লবণের পরীক্ষা।','2NH4Cl + Ca(OH)2 -> CaCl2 + 2H2O + 2NH3↑','gas','rgba(236,253,245,0.8)'],
'nh4cl|na2co3':['গরম করলে অ্যামোনিয়া গ্যাস বের হয়, সামান্য বুদবুদও দেখা যেতে পারে।','2NH4Cl + Na2CO3 -> 2NaCl + H2O + CO2↑ + 2NH3↑','gas','rgba(241,245,249,0.85)'],
'benedict|hcl':['নীল রঙ নষ্ট হয়ে সবুজাভ-হলুদ হয় — অম্ল বেনেডিক্ট দ্রবণের ক্ষারীয় মাধ্যম নষ্ট করে দেয়।','— (ক্ষার প্রশমিত হয়)','colour,neutral','rgba(163,230,53,0.55)'],
'benedict|vinegar':['নীল রঙ হালকা/সবুজাভ হয় — ভিনেগার ক্ষারীয় মাধ্যম প্রশমিত করে।','—','colour,neutral','rgba(163,230,53,0.5)'],
'nacl|cacl2':['দৃশ্যমান কোনো বিক্রিয়া হয় না।','—','none','rgba(241,245,249,0.85)'],
'naoh|na2co3':['দৃশ্যমান কোনো বিক্রিয়া হয় না (দুটোই সোডিয়াম লবণ/ক্ষার)।','—','none','rgba(241,245,249,0.85)'],
'cuso4|znso4':['দৃশ্যমান কোনো বিক্রিয়া হয় না; দ্রবণ নীলই থাকে।','—','none','rgba(96,165,250,0.55)']
};
var labTypeNames={ppt:'⬇️ অধঃক্ষেপ',gas:'🫧 গ্যাস নির্গমন',colour:'🎨 রঙ পরিবর্তন',neutral:'⚖️ প্রশমন',disp:'🔁 প্রতিস্থাপন',none:'— দৃশ্যমান বিক্রিয়া নেই'};

/* তালিকায় সরাসরি না থাকা জোড়ার জন্য নিয়ম-ভিত্তিক অনুমান।
   লক্ষ্য: 30টি বিকারকের সব 435টি জোড়াতেই লঘু দ্রবণ, কক্ষ-তাপমাত্রার
   প্রত্যাশিত পর্যবেক্ষণ দেওয়া। বিশেষ বিক্রিয়াগুলো নিচের ব্যতিক্রম-তালিকায়,
   বাকিগুলোতে দ্রবণীয় আয়নগুলো পাশাপাশি থেকে যায় (দৃশ্যমান বিক্রিয়া নেই)। */
var labMixExceptions={
'hcl|ki':['লঘু HCl-এ তাৎক্ষণিক পরিবর্তন নেই; বাতাসের অক্সিজেনে ধীরে আয়োডিন (I2) তৈরি হয়ে হালকা বাদামি রঙ আসতে পারে।','4KI + 4HCl + O2 -> 4KCl + 2I2 + 2H2O','colour','rgba(217,119,6,0.45)'],
'hcl|k4fec':['⚠️ অম্লের সঙ্গে ফেরোসায়ানাইড গরম করলে বিষাক্ত HCN গ্যাস বের হতে পারে — বাস্তব ল্যাবে এই মিশ্রণ গরম করবেন না। ঠান্ডা লঘু অম্লে ধীরে সাদা/হালকা নীল অধঃক্ষেপ আসতে পারে।','—','ppt','rgba(191,219,254,0.7)'],
'hcl|h2o2':['লঘু অবস্থায় বিক্রিয়া খুব ধীর; গাঢ় হলে ক্লোরাইড জারিত হয়ে ক্লোরিন গ্যাস বের হতে পারে — মিশ্রণটি এড়িয়ে চলুন।','H2O2 + 2HCl -> Cl2↑ + 2H2O','gas','rgba(254,249,195,0.7)'],
'hcl|starch':['রঙ বদল হয় না; গরম করলে অম্ল স্টার্চকে আর্দ্রবিশ্লেষণ করে গ্লুকোজে ভাঙে।','(C6H10O5)n + nH2O -> nC6H12O6','none','rgba(248,250,252,0.9)'],
'h2so4|agno3':['সাদা ঘোলাটে অধঃক্ষেপ (Ag2SO4, সামান্য দ্রবণীয়) পড়তে পারে।','2AgNO3 + H2SO4 -> Ag2SO4↓ + 2HNO3','ppt','rgba(248,250,252,0.95)'],
'h2so4|k2cr2o7':['কমলা রঙই থাকে — অম্লীয় মাধ্যমে ডাইক্রোমেট (Cr2O7^2-) স্থিতিশীল, জারণ ক্ষমতা বাড়ে।','—','colour','rgba(249,115,22,0.7)'],
'h2so4|kmno4':['বেগুনি রঙই থাকে — অম্লীয় মাধ্যমে পারম্যাঙ্গানেট শক্তিশালী জারক হয় (গাঢ় H2SO4-এর সঙ্গে বিস্ফোরক, কখনো মেশাবেন না)।','—','colour','rgba(168,85,247,0.75)'],
'h2so4|ki':['লঘু অম্লে ধীরে বাদামি আয়োডিন (I2) তৈরি হয়; গাঢ় H2SO4 আয়োডাইডকে জোরালোভাবে জারিত করে।','2KI + 2H2SO4 -> I2 + SO2↑ + K2SO4 + 2H2O','colour,gas','rgba(146,64,14,0.65)'],
'h2so4|k4fec':['⚠️ অম্লের সঙ্গে ফেরোসায়ানাইড গরম করলে বিষাক্ত HCN গ্যাস বের হতে পারে — বাস্তবে মেশাবেন না।','—','gas','rgba(254,240,138,0.6)'],
'h2so4|benedict':['নীল রঙ নষ্ট হয়ে সবুজাভ-হলুদ হয় — অম্ল বেনেডিক্ট দ্রবণের ক্ষারীয় মাধ্যম প্রশমিত করে।','—','colour,neutral','rgba(163,230,53,0.55)'],
'naoh|nahco3':['দৃশ্যমান রঙ বদল নেই, কিন্তু প্রশমন হয় — বাইকার্বনেট কার্বনেটে বদলে যায়।','NaHCO3 + NaOH -> Na2CO3 + H2O','neutral','rgba(241,245,249,0.85)'],
'naoh|kmno4':['লঘু NaOH-এ বেগুনি রঙ থাকে; গাঢ় ক্ষারে ধীরে সবুজ ম্যাঙ্গানেট (MnO4^2-) তৈরি হয়।','4KMnO4 + 4NaOH -> 2K2MnO4 + 2Na2MnO4 + O2↑ + 2H2O','colour,gas','rgba(34,197,94,0.55)'],
'nh4oh|k2cr2o7':['কমলা রঙ হলুদ হয়ে যায় — ক্ষারীয় মাধ্যমে ডাইক্রোমেট ক্রোমেটে বদলায়।','K2Cr2O7 + 2NH4OH -> (NH4)2CrO4 + K2CrO4 + H2O','colour','rgba(250,204,21,0.7)'],
'nh4oh|kmno4':['বেগুনি রঙ ধীরে মিলিয়ে বাদামি MnO2 অধঃক্ষেপ পড়ে — অ্যামোনিয়া জারিত হয়।','—','colour,ppt','rgba(146,64,14,0.6)'],
'nh4oh|cu':['তাৎক্ষণিক বিক্রিয়া নেই; বাতাসের উপস্থিতিতে ধীরে কপার দ্রবীভূত হয়ে গাঢ় নীল [Cu(NH3)4]2+ দ্রবণ হয়।','—','colour','rgba(29,78,216,0.6)'],
'nh4oh|h2o2':['অক্সিজেন গ্যাসের বুদবুদ ওঠে — ক্ষারীয় মাধ্যমে H2O2 বিয়োজিত হয়।','2H2O2 -> 2H2O + O2↑','gas','rgba(224,242,254,0.8)'],
'nh4oh|benedict':['রঙ আরও গাঢ় নীল হয় — [Cu(NH3)4]2+ জটিল আয়ন তৈরি হয়।','—','colour','rgba(29,78,216,0.75)'],
'agno3|cuso4':['সামান্য সাদা ঘোলাটে ভাব আসতে পারে (Ag2SO4, সামান্য দ্রবণীয়); দ্রবণ নীলই থাকে।','2AgNO3 + CuSO4 -> Ag2SO4↓ + Cu(NO3)2','ppt','rgba(191,219,254,0.7)'],
'agno3|znso4':['সামান্য সাদা ঘোলাটে ভাব আসতে পারে (Ag2SO4, সামান্য দ্রবণীয়)।','2AgNO3 + ZnSO4 -> Ag2SO4↓ + Zn(NO3)2','ppt','rgba(248,250,252,0.95)'],
'agno3|caco3':['কঠিনের গায়ে হলদে-সাদা Ag2CO3-এর আস্তরণ পড়ে।','CaCO3 + 2AgNO3 -> Ag2CO3↓ + Ca(NO3)2','ppt','rgba(254,240,138,0.7)'],
'agno3|limewater':['বাদামি অধঃক্ষেপ (Ag2O) পড়ে।','2AgNO3 + Ca(OH)2 -> Ag2O↓ + Ca(NO3)2 + H2O','ppt','rgba(120,53,15,0.6)'],
'agno3|k2cr2o7':['ইট-লাল অধঃক্ষেপ (Ag2CrO4) পড়ে — মোহর পদ্ধতিতে এন্ডপয়েন্ট নির্দেশক হিসেবে ব্যবহৃত হয়।','4AgNO3 + K2Cr2O7 + H2O -> 2Ag2CrO4↓ + 2KNO3 + 2HNO3','ppt','rgba(185,28,28,0.7)'],
'agno3|feso4':['ধূসর-কালো সিলভার ধাতু জমে, দ্রবণ হলদে-বাদামি হয় (Fe2+ → Fe3+) — রেডক্স বিক্রিয়া।','Fe2+ + Ag+ -> Fe3+ + Ag↓','disp,colour','rgba(217,119,6,0.55)'],
'agno3|k4fec':['সাদা অধঃক্ষেপ (Ag4[Fe(CN)6]) পড়ে।','4AgNO3 + K4[Fe(CN)6] -> Ag4[Fe(CN)6]↓ + 4KNO3','ppt','rgba(248,250,252,0.95)'],
'agno3|mg':['ম্যাগনেসিয়ামের গায়ে রুপালি সিলভারের আস্তরণ পড়ে — প্রতিস্থাপন বিক্রিয়া।','Mg + 2AgNO3 -> Mg(NO3)2 + 2Ag↓','disp','rgba(226,232,240,0.9)'],
'agno3|vinegar':['সাদা ঘোলাটে অধঃক্ষেপ (সিলভার অ্যাসিটেট, সামান্য দ্রবণীয়) পড়তে পারে।','AgNO3 + CH3COOH -> CH3COOAg↓ + HNO3','ppt','rgba(248,250,252,0.9)'],
'agno3|h2o2':['অক্সিজেনের বুদবুদ ওঠে, ধীরে কালো সিলভার/ Ag2O জমতে পারে — H2O2 এখানে বিজারক।','2AgNO3 + H2O2 -> 2Ag↓ + O2↑ + 2HNO3','gas,disp','rgba(100,116,139,0.6)'],
'agno3|benedict':['বাদামি Ag2O অধঃক্ষেপ পড়ে (বেনেডিক্ট দ্রবণ ক্ষারীয় বলে)।','—','ppt','rgba(120,53,15,0.6)'],
'bacl2|pbno3':['সাদা অধঃক্ষেপ (PbCl2) পড়ে; গরম পানিতে দ্রবীভূত হয়।','BaCl2 + Pb(NO3)2 -> PbCl2↓ + Ba(NO3)2','ppt','rgba(248,250,252,0.95)'],
'bacl2|nahco3':['সাদা অধঃক্ষেপ (BaCO3) পড়ে।','BaCl2 + 2NaHCO3 -> BaCO3↓ + 2NaCl + H2O + CO2↑','ppt','rgba(248,250,252,0.95)'],
'bacl2|k4fec':['সাদা/হালকা হলুদ অধঃক্ষেপ (Ba2[Fe(CN)6], সামান্য দ্রবণীয়) পড়ে।','2BaCl2 + K4[Fe(CN)6] -> Ba2[Fe(CN)6]↓ + 4KCl','ppt','rgba(254,240,138,0.65)'],
'pbno3|fecl3':['সাদা অধঃক্ষেপ (PbCl2) পড়ে, দ্রবণ হলদে থাকে (Fe3+)।','3Pb(NO3)2 + 2FeCl3 -> 3PbCl2↓ + 2Fe(NO3)3','ppt','rgba(254,240,138,0.65)'],
'pbno3|nahco3':['সাদা অধঃক্ষেপ (PbCO3) পড়ে, সামান্য CO2 বুদবুদ ওঠে।','Pb(NO3)2 + 2NaHCO3 -> PbCO3↓ + 2NaNO3 + H2O + CO2↑','ppt,gas','rgba(248,250,252,0.95)'],
'pbno3|limewater':['সাদা অধঃক্ষেপ (Pb(OH)2) পড়ে।','Pb(NO3)2 + Ca(OH)2 -> Pb(OH)2↓ + Ca(NO3)2','ppt','rgba(248,250,252,0.95)'],
'pbno3|feso4':['সাদা অধঃক্ষেপ (PbSO4) পড়ে।','Pb(NO3)2 + FeSO4 -> PbSO4↓ + Fe(NO3)2','ppt','rgba(248,250,252,0.95)'],
'pbno3|kscn':['সাদা অধঃক্ষেপ (Pb(SCN)2, সামান্য দ্রবণীয়) পড়ে।','Pb(NO3)2 + 2KSCN -> Pb(SCN)2↓ + 2KNO3','ppt','rgba(248,250,252,0.95)'],
'pbno3|k4fec':['সাদা অধঃক্ষেপ (Pb2[Fe(CN)6]) পড়ে।','2Pb(NO3)2 + K4[Fe(CN)6] -> Pb2[Fe(CN)6]↓ + 4KNO3','ppt','rgba(248,250,252,0.95)'],
'pbno3|nh4cl':['সাদা অধঃক্ষেপ (PbCl2) পড়ে; গরম পানিতে দ্রবণীয়।','Pb(NO3)2 + 2NH4Cl -> PbCl2↓ + 2NH4NO3','ppt','rgba(248,250,252,0.95)'],
'pbno3|zn':['জিংকের গায়ে ধূসর লেড ধাতুর আস্তরণ পড়ে — প্রতিস্থাপন।','Zn + Pb(NO3)2 -> Zn(NO3)2 + Pb↓','disp','rgba(148,163,184,0.85)'],
'pbno3|mg':['ম্যাগনেসিয়ামের গায়ে ধূসর লেড জমে — প্রতিস্থাপন (দ্রুত)।','Mg + Pb(NO3)2 -> Mg(NO3)2 + Pb↓','disp','rgba(148,163,184,0.85)'],
'fecl3|nahco3':['লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) ও CO2 বুদবুদ — পারস্পরিক আর্দ্রবিশ্লেষণ।','FeCl3 + 3NaHCO3 -> Fe(OH)3↓ + 3NaCl + 3CO2↑','ppt,gas','rgba(180,83,9,0.6)'],
'fecl3|caco3':['ধীরে বুদবুদ (CO2) ওঠে, কঠিনের গায়ে বাদামি Fe(OH)3-এর আস্তরণ পড়ে।','2FeCl3 + 3CaCO3 + 3H2O -> 2Fe(OH)3↓ + 3CaCl2 + 3CO2↑','ppt,gas','rgba(180,83,9,0.6)'],
'fecl3|zn':['হলদে রঙ হালকা সবুজ হয় — Zn, Fe3+-কে Fe2+-এ বিজারিত করে; অতিরিক্ত Zn-এ লোহার আস্তরণও পড়তে পারে।','Zn + 2FeCl3 -> ZnCl2 + 2FeCl2','colour,disp','rgba(187,247,208,0.7)'],
'fecl3|mg':['হলদে রঙ হালকা হয়, ম্যাগনেসিয়াম দ্রবীভূত হয় — Fe3+ থেকে Fe2+ (ও পরে Fe) হয়।','Mg + 2FeCl3 -> MgCl2 + 2FeCl2','colour,disp','rgba(187,247,208,0.7)'],
'fecl3|vinegar':['গাঢ় লালচে-বাদামি রঙ হয় — ফেরিক অ্যাসিটেট জটিল যৌগ তৈরি হয়।','—','colour','rgba(153,27,27,0.65)'],
'fecl3|benedict':['লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) পড়ে — বেনেডিক্ট দ্রবণ ক্ষারীয় বলে।','—','ppt','rgba(180,83,9,0.65)'],
'cuso4|nahco3':['সবুজাভ অধঃক্ষেপ (ক্ষারীয় কপার কার্বনেট) পড়ে, CO2 বুদবুদ ওঠে।','2CuSO4 + 4NaHCO3 -> Cu2(OH)2CO3↓ + 2Na2SO4 + 3CO2↑ + H2O','ppt,gas','rgba(45,212,191,0.6)'],
'cuso4|caco3':['ধীরে কঠিনের গায়ে সবুজাভ ক্ষারীয় কপার কার্বনেটের আস্তরণ পড়ে, নীল রঙ হালকা হয়।','—','ppt,colour','rgba(45,212,191,0.55)'],
'cuso4|kscn':['গাঢ় রঙের অস্থিতিশীল অধঃক্ষেপ (Cu(SCN)2) পড়ে, ধীরে সাদা CuSCN-এ বদলায়।','—','ppt,colour','rgba(69,26,3,0.65)'],
'cuso4|nh4cl':['নীল রঙ সবুজাভ হয় — Cl- আয়ন Cu2+-এর সঙ্গে সবুজ জটিল আয়ন গড়ে।','—','colour','rgba(21,128,61,0.55)'],
'znso4|nahco3':['সাদা অধঃক্ষেপ (ZnCO3) পড়ে, সামান্য CO2 বুদবুদ ওঠে।','ZnSO4 + 2NaHCO3 -> ZnCO3↓ + Na2SO4 + H2O + CO2↑','ppt,gas','rgba(248,250,252,0.95)'],
'znso4|mg':['ম্যাগনেসিয়ামের গায়ে জিংকের আস্তরণ পড়ে — প্রতিস্থাপন।','Mg + ZnSO4 -> MgSO4 + Zn↓','disp','rgba(203,213,225,0.9)'],
'znso4|benedict':['সাদা অধঃক্ষেপ (Zn(OH)2) পড়ে — বেনেডিক্ট দ্রবণ ক্ষারীয় বলে; অতিরিক্ত ক্ষারে দ্রবীভূত হয়।','—','ppt','rgba(248,250,252,0.9)'],
'na2co3|k2cr2o7':['কমলা রঙ হলুদ হয়ে যায় — ক্ষারীয় কার্বনেট ডাইক্রোমেটকে ক্রোমেটে বদলায়।','K2Cr2O7 + Na2CO3 -> K2CrO4 + Na2CrO4 + CO2↑','colour','rgba(250,204,21,0.7)'],
'na2co3|h2o2':['অক্সিজেনের বুদবুদ ওঠে — ক্ষারীয় মাধ্যমে H2O2 বিয়োজিত হয়।','2H2O2 -> 2H2O + O2↑','gas','rgba(224,242,254,0.8)'],
'nahco3|feso4':['সবুজাভ সাদা অধঃক্ষেপ (FeCO3) পড়ে, CO2 বুদবুদ ওঠে; বাতাসে বাদামি হয়।','FeSO4 + 2NaHCO3 -> FeCO3↓ + Na2SO4 + H2O + CO2↑','ppt,gas','rgba(187,247,208,0.7)'],
'nahco3|nh4cl':['ঠান্ডায় তেমন পরিবর্তন নেই; গরম করলে NH3 ও CO2 গ্যাস বের হয়।','NaHCO3 + NH4Cl -> NaCl + H2O + CO2↑ + NH3↑','gas','rgba(241,245,249,0.85)'],
'nahco3|cacl2':['সাদা অধঃক্ষেপ (CaCO3) পড়ে, সামান্য CO2 বুদবুদ ওঠে।','CaCl2 + 2NaHCO3 -> CaCO3↓ + 2NaCl + H2O + CO2↑','ppt,gas','rgba(248,250,252,0.95)'],
'caco3|nh4cl':['ঠান্ডায় খুব ধীর; গরম করলে NH3 ও CO2 গ্যাস বের হয়, CaCO3 দ্রবীভূত হয়।','CaCO3 + 2NH4Cl -> CaCl2 + 2NH3↑ + CO2↑ + H2O','gas','rgba(241,245,249,0.85)'],
'limewater|k2cr2o7':['কমলা রঙ হলুদ হয়, হলুদ CaCrO4 অধঃক্ষেপও পড়তে পারে।','K2Cr2O7 + 2Ca(OH)2 -> 2CaCrO4↓ + 2KOH + H2O','ppt,colour','rgba(250,204,21,0.7)'],
'limewater|feso4':['সবুজাভ সাদা অধঃক্ষেপ (Fe(OH)2) পড়ে; বাতাসে বাদামি হয়।','FeSO4 + Ca(OH)2 -> Fe(OH)2↓ + CaSO4','ppt','rgba(74,222,128,0.5)'],
'limewater|h2o2':['সাদা ঘোলাটে ভাব (CaO2) আসতে পারে, অক্সিজেনের বুদবুদও ওঠে।','Ca(OH)2 + H2O2 -> CaO2↓ + 2H2O','ppt,gas','rgba(248,250,252,0.9)'],
'k2cr2o7|ki':['নিরপেক্ষ দ্রবণে ধীর; অম্ল যোগ করলে বাদামি আয়োডিন (I2) তৈরি হয়, রঙ সবুজাভ হয়।','K2Cr2O7 + 6KI + 7H2SO4 -> Cr2(SO4)3 + 3I2 + 4K2SO4 + 7H2O','colour','rgba(146,64,14,0.65)'],
'k2cr2o7|k4fec':['কমলা রঙ ধীরে সবুজাভ-বাদামি হয় — ডাইক্রোমেট ফেরোসায়ানাইডকে ফেরিসায়ানাইডে জারিত করে (অম্লে দ্রুত)।','—','colour','rgba(101,163,13,0.55)'],
'k2cr2o7|zn':['কমলা রঙ সবুজ হয় (Cr3+), জিংক দ্রবীভূত হয় — বিশেষত অম্লীয় মাধ্যমে দ্রুত।','—','colour,disp','rgba(34,197,94,0.55)'],
'k2cr2o7|mg':['কমলা রঙ সবুজ হয়, ম্যাগনেসিয়াম দ্রবীভূত হয় — রেডক্স বিক্রিয়া।','—','colour,disp','rgba(34,197,94,0.55)'],
'k2cr2o7|cu':['ঠান্ডা নিরপেক্ষ দ্রবণে ধীর; অম্লসহ গরম করলে রঙ সবুজ হয়, কপার দ্রবীভূত হয়।','—','colour','rgba(34,197,94,0.5)'],
'k2cr2o7|h2o2':['অক্সিজেনের বুদবুদ ওঠে, কমলা রঙ সবুজ হয় (অম্লে ক্ষণস্থায়ী নীল পারঅক্সো যৌগ CrO5 তৈরি হয়)।','—','gas,colour','rgba(34,197,94,0.55)'],
'k2cr2o7|benedict':['রঙ সবুজাভ-হলুদ হয় — ক্ষারীয় বেনেডিক্ট ডাইক্রোমেটকে ক্রোমেটে বদলায়, নীল Cu2+ রঙের সঙ্গে মেশে।','—','colour','rgba(163,230,53,0.55)'],
'k2cr2o7|cacl2':['হলুদ অধঃক্ষেপ (CaCrO4, সামান্য দ্রবণীয়) পড়তে পারে।','K2Cr2O7 + CaCl2 + H2O -> CaCrO4↓ + 2KCl + H2CrO4','ppt','rgba(250,204,21,0.7)'],
'kmno4|kscn':['বেগুনি রঙ ধীরে মিলিয়ে যায়, বাদামি MnO2 অধঃক্ষেপ পড়তে পারে — থায়োসায়ানেট জারিত হয়।','—','colour,ppt','rgba(146,64,14,0.6)'],
'kmno4|k4fec':['বেগুনি রঙ মিলিয়ে যায় — ফেরোসায়ানাইড ফেরিসায়ানাইডে জারিত হয়; নিরপেক্ষ মাধ্যমে বাদামি MnO2 পড়তে পারে।','—','colour,ppt','rgba(217,119,6,0.55)'],
'kmno4|zn':['বেগুনি রঙ মিলিয়ে যায়, বাদামি MnO2 জমতে পারে, জিংক দ্রবীভূত হয় — রেডক্স বিক্রিয়া।','—','colour,disp','rgba(146,64,14,0.55)'],
'kmno4|mg':['বেগুনি রঙ দ্রুত মিলিয়ে যায়, ম্যাগনেসিয়াম দ্রবীভূত হয়।','—','colour,disp','rgba(248,250,252,0.85)'],
'kmno4|cu':['বেগুনি রঙ ধীরে হালকা হয়; অম্লীয় মাধ্যমে কপার দ্রবীভূত হয়ে নীল রঙ আসে।','—','colour','rgba(96,165,250,0.55)'],
'kmno4|vinegar':['ঠান্ডায় ধীর; গরম করলে বেগুনি রঙ মিলিয়ে যায় — অ্যাসিটিক অ্যাসিড জারিত হয়।','—','colour','rgba(248,250,252,0.85)'],
'kmno4|starch':['বেগুনি রঙ ধীরে মিলিয়ে বাদামি হয় — স্টার্চ জারিত হয়। নীল-কালো রঙ হয় না (মুক্ত I2 নেই)।','—','colour','rgba(146,64,14,0.55)'],
'kmno4|benedict':['বেগুনি ও নীল রঙ মেশে; টারটারেট জারিত হয়ে বাদামি MnO2 অধঃক্ষেপ পড়তে পারে।','—','colour,ppt','rgba(120,53,15,0.6)'],
'feso4|zn':['জিংকের গায়ে ধূসর-কালো লোহার আস্তরণ পড়ে, সবুজ রঙ হালকা হয় — প্রতিস্থাপন।','Zn + FeSO4 -> ZnSO4 + Fe↓','disp,colour','rgba(100,116,139,0.7)'],
'feso4|mg':['ম্যাগনেসিয়ামের গায়ে লোহার আস্তরণ পড়ে, সবুজ রঙ মিলিয়ে যায় — প্রতিস্থাপন।','Mg + FeSO4 -> MgSO4 + Fe↓','disp,colour','rgba(100,116,139,0.7)'],
'feso4|h2o2':['হালকা সবুজ রঙ হলদে-বাদামি হয় (Fe2+ → Fe3+, ফেন্টন বিক্রিয়া); বাদামি Fe(OH)3 অধঃক্ষেপও পড়তে পারে।','2FeSO4 + H2O2 + H2SO4 -> Fe2(SO4)3 + 2H2O','colour,ppt','rgba(180,83,9,0.6)'],
'feso4|benedict':['সবুজাভ অধঃক্ষেপ (Fe(OH)2) পড়ে বাতাসে বাদামি হয়, নীল রঙ হালকা হয়।','—','ppt,colour','rgba(146,64,14,0.55)'],
'ki|benedict':['সাদা অধঃক্ষেপ (CuI) ও বাদামি আয়োডিন (I2) তৈরি হয় — Cu2+ আয়োডাইডকে জারিত করে।','2Cu2+ + 4I- -> 2CuI↓ + I2','ppt,colour','rgba(146,64,14,0.65)'],
'kscn|h2o2':['ধীরে থায়োসায়ানেট জারিত হয়; তাৎক্ষণিক রঙ বদল সাধারণত দেখা যায় না।','—','colour','rgba(254,249,195,0.6)'],
'kscn|benedict':['গাঢ় রঙের অস্থিতিশীল অধঃক্ষেপ (Cu(SCN)2) পড়তে পারে।','—','ppt,colour','rgba(69,26,3,0.6)'],
'k4fec|h2o2':['হলদে রঙ গাঢ় হয় — ফেরোসায়ানাইড ফেরিসায়ানাইডে জারিত হয়, ধীরে O2 বুদবুদ উঠতে পারে।','—','colour,gas','rgba(217,119,6,0.5)'],
'k4fec|vinegar':['⚠️ অম্লের সঙ্গে ফেরোসায়ানাইড গরম করলে বিষাক্ত HCN বের হতে পারে — গরম করবেন না। ঠান্ডায় তেমন পরিবর্তন নেই।','—','none','rgba(254,240,138,0.6)'],
'k4fec|benedict':['চকলেট-বাদামি অধঃক্ষেপ (Cu2[Fe(CN)6]) পড়ে — Cu2+ শনাক্তকরণ।','—','ppt','rgba(120,53,15,0.75)'],
'nh4cl|zn':['ধীরে ক্ষয় হয় — সামান্য H2/NH3 গ্যাস বের হতে পারে (অ্যামোনিয়াম ক্লোরাইড দ্রবণ জিংককে আক্রমণ করে)।','Zn + 2NH4Cl -> ZnCl2 + 2NH3↑ + H2↑','gas','rgba(241,245,249,0.85)'],
'nh4cl|mg':['ধীরে বুদবুদ ওঠে, ম্যাগনেসিয়াম দ্রবীভূত হয় — NH4+ আয়ন অম্লীয় আচরণ করে।','Mg + 2NH4Cl -> MgCl2 + 2NH3↑ + H2↑','gas','rgba(241,245,249,0.85)'],
'nh4cl|cu':['তাৎক্ষণিক বিক্রিয়া নেই; বাতাসে ধীরে সবুজাভ ক্ষয় (প্যাটিনা) হতে পারে।','—','none','rgba(234,88,12,0.5)'],
'nh4cl|benedict':['রঙ গাঢ় নীল হয় — ক্ষারীয় মাধ্যমে NH4+ থেকে NH3 তৈরি হয়ে [Cu(NH3)4]2+ গড়ে।','—','colour','rgba(29,78,216,0.7)'],
'zn|h2o2':['ধীরে সাদা Zn(OH)2-এর আস্তরণ পড়ে, সামান্য বুদবুদ উঠতে পারে।','Zn + H2O2 -> Zn(OH)2↓','ppt','rgba(248,250,252,0.9)'],
'zn|benedict':['জিংকের গায়ে লালচে-বাদামি কপার জমে, নীল রঙ মিলিয়ে যায় — প্রতিস্থাপন।','—','disp,colour','rgba(191,219,254,0.6)'],
'mg|h2o2':['সাদা Mg(OH)2-এর আস্তরণ পড়ে, বিক্রিয়া ধীরে হয়।','Mg + H2O2 -> Mg(OH)2↓','ppt','rgba(248,250,252,0.9)'],
'mg|benedict':['ম্যাগনেসিয়ামের গায়ে কপার জমে, নীল রঙ মিলিয়ে যায় — প্রতিস্থাপন (দ্রুত)।','—','disp,colour','rgba(191,219,254,0.6)'],
'cu|vinegar':['শুধু ভিনেগারে H2 বের হয় না; বাতাসের উপস্থিতিতে ধীরে নীলাভ-সবুজ কপার অ্যাসিটেট তৈরি হয়।','2Cu + 4CH3COOH + O2 -> 2Cu(CH3COO)2 + 2H2O','colour','rgba(45,212,191,0.5)'],
'cu|h2o2':['অক্সিজেনের বুদবুদ ওঠে — কপার H2O2 বিয়োজনে প্রভাবক; পৃষ্ঠ কালচে হতে পারে।','2H2O2 -> 2H2O + O2↑','gas','rgba(224,242,254,0.7)'],
'vinegar|h2o2':['দৃশ্যমান পরিবর্তন নেই; সাম্যাবস্থায় সামান্য পারঅ্যাসিটিক অ্যাসিড তৈরি হয় (মিশ্রণটি ক্ষয়কারী)।','CH3COOH + H2O2 -> CH3COOOH + H2O','none','rgba(254,249,195,0.6)'],
'h2o2|benedict':['অক্সিজেনের বুদবুদ ওঠে — Cu2+ প্রভাবক হিসেবে H2O2 বিয়োজিত করে, নীল রঙ হালকা হতে পারে।','2H2O2 -> 2H2O + O2↑','gas,colour','rgba(96,165,250,0.6)'],
'benedict|cacl2':['সাদা ঘোলাটে অধঃক্ষেপ (ক্যালসিয়াম টারটারেট/সাইট্রেট) পড়তে পারে, দ্রবণ নীলই থাকে।','—','ppt','rgba(191,219,254,0.7)']
};
function labInferReaction(a,b){
  var ex=labMixExceptions[a+'|'+b]||labMixExceptions[b+'|'+a];
  if(ex)return ex;
  var ra=labReagentById(a),rb=labReagentById(b);
  var coloured=['fecl3','cuso4','k2cr2o7','kmno4','feso4','benedict'];
  var keep=coloured.indexOf(a)>=0?ra:(coloured.indexOf(b)>=0?rb:null);
  return ['দৃশ্যমান অধঃক্ষেপ, গ্যাস বা রঙ বদল হয় না — লঘু দ্রবণে আয়নগুলো পাশাপাশি থেকে যায়'+
    (keep?' (রঙিন আয়নের রঙই দেখা যায়)':'')+
    '। গাঢ় দ্রবণ, তাপ বা অতিরিক্ত বিকারকে আচরণ বদলাতে পারে।',
    '—','none',keep?keep.color:'rgba(241,245,249,0.85)'];
}

function labFindReaction(a,b){
  return labReactions[a+'|'+b]||labReactions[b+'|'+a]||labInferReaction(a,b);
}
function labMixOptions(selected){
  return labReagents.map(function(r){
    return '<option value="'+r.id+'"'+(r.id===selected?' selected':'')+'>'+labE(labFmtPlain(r.name))+' — '+labE(labFmtPlain(r.formula))+'</option>';
  }).join('');
}
/* প্রতিটি বিকারকের নিজস্ব স্পষ্ট রঙ (বর্ণহীনগুলোতেও আলাদা হালকা আভা) */
function labReagentVisual(r){
  var map={
    hcl:['#7dd3fc','liquid'],h2so4:['#67e8f9','liquid'],naoh:['#a5b4fc','liquid'],
    nh4oh:['#c4b5fd','liquid'],agno3:['#e2e8f0','liquid'],bacl2:['#dbeafe','liquid'],
    pbno3:['#e7e5e4','liquid'],fecl3:['#d97706','liquid'],cuso4:['#2563eb','liquid'],
    znso4:['#bae6fd','liquid'],na2co3:['#a5f3fc','liquid'],nahco3:['#d9f99d','liquid'],
    caco3:['#d6d3d1','solid'],limewater:['#6ee7b7','liquid'],k2cr2o7:['#ea580c','liquid'],
    kmno4:['#9333ea','liquid'],feso4:['#4ade80','liquid'],ki:['#fde68a','liquid'],
    kscn:['#fef08a','liquid'],k4fec:['#facc15','liquid'],nh4cl:['#e0e7ff','liquid'],
    zn:['#94a3b8','solid'],mg:['#cbd5e1','solid'],cu:['#ea580c','solid'],
    vinegar:['#fde047','liquid'],h2o2:['#93c5fd','liquid'],starch:['#f1f5f9','liquid'],
    benedict:['#0284c7','liquid'],nacl:['#e2e8f0','liquid'],cacl2:['#a5f3fc','liquid']
  };
  return map[r.id]||[r.color,'liquid'];
}
function labBoostColor(c){
  return String(c||'').replace(/rgba\(([^)]+),([0-9.]+)\)/,function(m,rgb,a){
    return 'rgba('+rgb+','+Math.max(parseFloat(a),0.88)+')';
  });
}
/* রিমসহ টেস্টটিউব: তরলের পৃষ্ঠ, কাচের ঝিলিক; অধঃক্ষেপে তলানি, গ্যাসে বুদবুদ,
   কঠিনে টুকরো। empty=true হলে খালি টিউব (ফলাফলের অপেক্ষমাণ অবস্থা)। */
function labTubeSVG(uid,color,kind){
  var clip='labTubeClip'+uid;
  var inner='';
  if(kind==='empty'){
    inner='<text x="46" y="94" text-anchor="middle" font-size="30" font-weight="800" fill="#c4b5fd">?</text>';
  }else if(kind==='solid'){
    inner='<g clip-path="url(#'+clip+')">'+
      '<ellipse cx="46" cy="140" rx="34" ry="16" fill="'+color+'"/>'+
      '<circle cx="30" cy="132" r="9" fill="'+color+'" stroke="rgba(71,85,105,.55)" stroke-width="1.5"/>'+
      '<circle cx="48" cy="126" r="11" fill="'+color+'" stroke="rgba(71,85,105,.55)" stroke-width="1.5"/>'+
      '<circle cx="64" cy="134" r="8" fill="'+color+'" stroke="rgba(71,85,105,.55)" stroke-width="1.5"/></g>';
  }else{
    inner='<g clip-path="url(#'+clip+')">'+
      '<rect x="10" y="68" width="72" height="90" fill="'+color+'"/>';
    if(kind==='ppt'){
      inner+='<rect x="10" y="130" width="72" height="28" fill="rgba(100,116,139,.38)"/>';
      [[26,138],[40,146],[54,136],[66,144],[34,150],[60,151]].forEach(function(d){
        inner+='<circle cx="'+d[0]+'" cy="'+d[1]+'" r="3" fill="rgba(71,85,105,.65)"/>';
      });
    }
    if(kind==='gas'){
      [[30,118,4],[44,100,5],[58,122,3.5],[38,84,3],[62,92,4.5],[50,132,3]].forEach(function(b){
        inner+='<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="rgba(255,255,255,.8)" stroke="rgba(76,29,149,.3)"/>';
      });
    }
    inner+='</g><ellipse cx="46" cy="68" rx="33" ry="6" fill="'+color+'" stroke="rgba(76,29,149,.4)" stroke-width="1.4"/>';
  }
  return '<svg class="lab-tube-svg" viewBox="0 0 92 168" role="img" aria-label="টেস্টটিউব">'+
    '<defs><clipPath id="'+clip+'"><path d="M12 16 V114 C12 140 26 156 46 156 C66 156 80 140 80 114 V16 Z"/></clipPath></defs>'+
    '<path d="M12 16 V114 C12 140 26 156 46 156 C66 156 80 140 80 114 V16" fill="rgba(237,233,254,.35)" '+
      'stroke="#7c3aed" stroke-width="3"'+(kind==='empty'?' stroke-dasharray="6 5"':'')+'/>'+
    inner+
    '<line x1="23" y1="34" x2="23" y2="116" stroke="rgba(255,255,255,.75)" stroke-width="5" stroke-linecap="round"/>'+
    '<ellipse cx="46" cy="16" rx="37" ry="8" fill="rgba(255,255,255,.55)" stroke="#7c3aed" stroke-width="3"'+(kind==='empty'?' stroke-dasharray="6 5"':'')+'/>'+
    '<ellipse cx="46" cy="16" rx="29" ry="4.5" fill="none" stroke="rgba(124,58,237,.45)" stroke-width="1.6"/>'+
    '</svg>';
}

function labRenderMixing(box){
  var m=labState.mix;
  var ra=labReagentById(m.a),rb=labReagentById(m.b);
  var va=labReagentVisual(ra),vb=labReagentVisual(rb);
  var resKind='empty',resColor='transparent';
  if(m.result){
    resColor=labBoostColor(m.result[3]);
    resKind=m.result[2].indexOf('ppt')>=0?'ppt':(m.result[2].indexOf('gas')>=0?'gas':'liquid');
  }
  var html='<div class="lab-card"><h3>বিকারক মেশানো ('+labBn(labReagents.length)+'টি বিকারক, '+labBn(labReagents.length*(labReagents.length-1)/2)+'টি জোড়া)</h3>'+
    '<p>দুটি বিকারক বেছে "মেশান" চাপুন। সব জোড়ার জন্যই লঘু দ্রবণে কক্ষ-তাপমাত্রার প্রত্যাশিত পর্যবেক্ষণ, সমীকরণ (প্রযোজ্য হলে) এবং অধঃক্ষেপ/গ্যাস/রঙ বদল দেখানো হবে।</p>'+
    '<div class="lab-grid2">'+
    '<label class="lab-label">বিকারক 1<br><select class="lab-select" id="labMixA" onchange="labMixChange()">'+labMixOptions(m.a)+'</select></label>'+
    '<label class="lab-label">বিকারক 2<br><select class="lab-select" id="labMixB" onchange="labMixChange()">'+labMixOptions(m.b)+'</select></label>'+
    '</div>'+
    '<div class="lab-tubes">'+
      '<div class="lab-tube-col">'+labTubeSVG('A',va[0],va[1])+'<div class="lab-cap">'+labFmt(ra.formula)+'</div></div>'+
      '<div class="lab-plus">+</div>'+
      '<div class="lab-tube-col">'+labTubeSVG('B',vb[0],vb[1])+'<div class="lab-cap">'+labFmt(rb.formula)+'</div></div>'+
      '<div class="lab-plus">→</div>'+
      '<div class="lab-tube-col">'+labTubeSVG('R',resColor,resKind)+'<div class="lab-cap">ফলাফল'+(m.result?'':'<small>মেশানো হয়নি</small>')+'</div></div>'+
    '</div>'+
    '<div class="lab-row">'+
      '<button class="lab-btn" onclick="labMixNow()">⚗️ মেশান</button>'+
      '<button class="lab-btn2" onclick="labMixSwap()">⇄ অদলবদল</button>'+
      '<button class="lab-btn2" onclick="labMixRandom()">🎲 এলোমেলো জোড়া</button>'+
    '</div>'+
    '<div class="lab-row"><span class="lab-label">জনপ্রিয় জোড়া:</span>'+
      [['fecl3','kscn','FeCl3 + KSCN'],['pbno3','ki','Pb(NO3)2 + KI'],['hcl','na2co3','HCl + Na2CO3'],['cuso4','nh4oh','CuSO4 + NH4OH'],['agno3','nacl','AgNO3 + NaCl'],['zn','cuso4','Zn + CuSO4']].map(function(p){
        return '<button class="lab-btn2" onclick="labMixPreset(\''+p[0]+'\',\''+p[1]+'\')">'+labFmt(p[2])+'</button>';
      }).join('')+
    '</div>';
  if(m.result){
    var r=m.result;
    html+='<div class="lab-result"><b>পর্যবেক্ষণ:</b> '+labFmt(r[0])+'</div>';
    if(r[1]&&r[1]!=='—')html+='<div class="lab-eq">'+labFmt(r[1])+'</div>';
    html+='<p>'+r[2].split(',').map(function(t){
      return '<span class="lab-badge">'+labE(labTypeNames[t]||t)+'</span>';
    }).join('')+'</p>';
  }else{
    html+='<div class="lab-empty">এখনো মেশানো হয়নি — উপরে দুটি বিকারক বেছে <b>“মেশান”</b> চাপুন।<br>পর্যবেক্ষণ, সমীকরণ ও ফলাফলের রঙ এখানে আসবে।</div>';
  }
  if(ra.hazard||rb.hazard){
    html+='<p class="lab-small">⚠️ সতর্কতা: নির্বাচিত বিকারকের মধ্যে ক্ষয়কারী/বিষাক্ত পদার্থ আছে (যেমন অম্ল, ক্ষার, লেড/সিলভার লবণ, ডাইক্রোমেট)। বাস্তব ল্যাবে সুরক্ষা চশমা ও গ্লাভস পরুন, মুখে/ত্বকে লাগাবেন না, বর্জ্য নির্দিষ্ট পাত্রে ফেলুন।</p>';
  }
  html+='</div>';
  box.innerHTML=html;
}
function labMixChange(){
  var a=labEl('labMixA'),b=labEl('labMixB');
  if(a)labState.mix.a=a.value;
  if(b)labState.mix.b=b.value;
  labState.mix.result=null;labState.mix.tried=false;
  labRenderSection();
}
function labMixNow(){
  var m=labState.mix;
  if(m.a===m.b){
    m.result=['একই বিকারক নিজের সঙ্গে মেশালে কোনো বিক্রিয়া হয় না। দুটি ভিন্ন বিকারক বেছে নিন।','—','none',labReagentById(m.a).color];
    m.tried=true;labRenderSection();return;
  }
  m.result=labFindReaction(m.a,m.b);
  m.tried=true;
  labRenderSection();
}
function labMixSwap(){
  var m=labState.mix;var tmp=m.a;m.a=m.b;m.b=tmp;
  m.result=null;m.tried=false;labRenderSection();
}
function labMixRandom(){
  var m=labState.mix;
  var i=Math.floor(Math.random()*labReagents.length),j;
  do{j=Math.floor(Math.random()*labReagents.length);}while(j===i);
  m.a=labReagents[i].id;m.b=labReagents[j].id;
  labMixNow();
}
function labMixPreset(a,b){
  labState.mix.a=a;labState.mix.b=b;
  labMixNow();
}

/* ================= 3. অজ্ঞাত লবণ শনাক্তকরণ ================= */

var labUnknownTests=[
  {id:'hcl',name:'লঘু HCl যোগ'},
  {id:'naoh',name:'NaOH দ্রবণ যোগ (গরমসহ)'},
  {id:'nh4oh',name:'NH4OH দ্রবণ যোগ (অতিরিক্তসহ)'},
  {id:'agno3',name:'AgNO3 দ্রবণ যোগ'},
  {id:'bacl2',name:'BaCl2 দ্রবণ যোগ'},
  {id:'flame',name:'শিখা পরীক্ষা (flame test)'}
];
var labUnknownSalts=[
  {id:'na2co3',formula:'Na2CO3',name:'সোডিয়াম কার্বনেট',look:'সাদা কঠিনের বর্ণহীন দ্রবণ',
   tests:{hcl:'বুদবুদসহ গ্যাস বের হয়; গ্যাসটি চুনের পানিকে ঘোলা করে (CO2)। কার্বনেট আয়ন আছে!',
     naoh:'কোনো অধঃক্ষেপ পড়ে না, গ্যাসও বের হয় না।',
     nh4oh:'কোনো অধঃক্ষেপ পড়ে না।',
     agno3:'হলদে-সাদা অধঃক্ষেপ (Ag2CO3) পড়ে; লঘু অম্লে বুদবুদসহ দ্রবীভূত হয়।',
     bacl2:'সাদা অধঃক্ষেপ (BaCO3) পড়ে; লঘু অম্লে বুদবুদসহ দ্রবীভূত হয়।',
     flame:'সোনালি-হলুদ শিখা — সোডিয়াম (Na+) আছে।'},
   explain:'HCl-এ CO2 বুদবুদ = কার্বনেট (CO3^2-), সোনালি-হলুদ শিখা = Na+। তাই লবণটি Na2CO3।'},
  {id:'nh4cl',formula:'NH4Cl',name:'অ্যামোনিয়াম ক্লোরাইড',look:'সাদা কঠিনের বর্ণহীন দ্রবণ',
   tests:{hcl:'কোনো বুদবুদ বা অধঃক্ষেপ হয় না।',
     naoh:'গরম করলে ঝাঁঝালো গন্ধের গ্যাস (NH3) বের হয়; ভেজা লাল লিটমাস নীল হয়। অ্যামোনিয়াম আয়ন আছে!',
     nh4oh:'কোনো অধঃক্ষেপ পড়ে না।',
     agno3:'সাদা দইয়ের মতো অধঃক্ষেপ (AgCl) পড়ে — ক্লোরাইড আয়ন আছে।',
     bacl2:'কোনো অধঃক্ষেপ পড়ে না (সালফেট/কার্বনেট নেই)।',
     flame:'বিশেষ কোনো শিখার রঙ পাওয়া যায় না।'},
   explain:'NaOH-এ গরমে NH3 গ্যাস = NH4+, AgNO3-এ সাদা AgCl = Cl-। তাই লবণটি NH4Cl।'},
  {id:'cuso4',formula:'CuSO4',name:'কপার সালফেট',look:'নীল দ্রবণ (নীল স্ফটিক)',
   tests:{hcl:'দৃশ্যমান পরিবর্তন নেই, দ্রবণ নীলই থাকে।',
     naoh:'হালকা নীল অধঃক্ষেপ (Cu(OH)2) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয় না।',
     nh4oh:'প্রথমে হালকা নীল অধঃক্ষেপ, অতিরিক্ত NH4OH-এ দ্রবীভূত হয়ে গাঢ় নীল দ্রবণ হয় — Cu2+ এর নিশ্চিত পরীক্ষা!',
     agno3:'সামান্য সাদা ঘোলাটে ভাব (Ag2SO4, সামান্য দ্রবণীয়)।',
     bacl2:'সাদা অধঃক্ষেপ (BaSO4) পড়ে; অম্লে অদ্রবণীয় — সালফেট আয়ন আছে!',
     flame:'সবুজ/নীলাভ-সবুজ শিখা — কপার আছে।'},
   explain:'নীল দ্রবণ + অতিরিক্ত NH4OH-এ গাঢ় নীল = Cu2+, BaCl2-এ সাদা BaSO4 = SO4^2-। তাই লবণটি CuSO4।'},
  {id:'fecl3',formula:'FeCl3',name:'ফেরিক ক্লোরাইড',look:'হলদে-বাদামি দ্রবণ',
   tests:{hcl:'দৃশ্যমান পরিবর্তন নেই।',
     naoh:'লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয় না — Fe3+ আছে!',
     nh4oh:'লালচে-বাদামি অধঃক্ষেপ (Fe(OH)3) পড়ে; অতিরিক্ত NH4OH-এও দ্রবীভূত হয় না।',
     agno3:'সাদা অধঃক্ষেপ (AgCl) পড়ে — ক্লোরাইড আয়ন আছে।',
     bacl2:'কোনো অধঃক্ষেপ পড়ে না (সালফেট নেই)।',
     flame:'বিশেষ কোনো শিখার রঙ পাওয়া যায় না।'},
   explain:'লালচে-বাদামি Fe(OH)3 অধঃক্ষেপ = Fe3+, সাদা AgCl = Cl-। তাই লবণটি FeCl3।'},
  {id:'znso4',formula:'ZnSO4',name:'জিংক সালফেট',look:'সাদা কঠিনের বর্ণহীন দ্রবণ',
   tests:{hcl:'কোনো বুদবুদ বা অধঃক্ষেপ হয় না।',
     naoh:'সাদা অধঃক্ষেপ (Zn(OH)2) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয় (উভধর্মী)।',
     nh4oh:'সাদা অধঃক্ষেপ পড়ে; অতিরিক্ত NH4OH-এও দ্রবীভূত হয়।',
     agno3:'সামান্য সাদা ঘোলাটে ভাব (Ag2SO4)।',
     bacl2:'সাদা অধঃক্ষেপ (BaSO4) পড়ে; অম্লে অদ্রবণীয় — সালফেট আয়ন আছে!',
     flame:'বিশেষ কোনো শিখার রঙ পাওয়া যায় না।'},
   explain:'সাদা Zn(OH)2 যা অতিরিক্ত NaOH ও NH4OH দুটোতেই দ্রবীভূত হয় = Zn2+, BaSO4 = SO4^2-। তাই লবণটি ZnSO4।'},
  {id:'cacl2',formula:'CaCl2',name:'ক্যালসিয়াম ক্লোরাইড',look:'সাদা কঠিনের বর্ণহীন দ্রবণ',
   tests:{hcl:'কোনো বুদবুদ বা অধঃক্ষেপ হয় না।',
     naoh:'সাদা ঘোলাটে অধঃক্ষেপ (Ca(OH)2, সামান্য দ্রবণীয়) — অতিরিক্ত NaOH দিলে স্পষ্ট হয়।',
     nh4oh:'কোনো অধঃক্ষেপ পড়ে না — Ca2+ NH4OH-এ অধঃক্ষিপ্ত হয় না (গুরুত্বপূর্ণ পার্থক্য)।',
     agno3:'সাদা অধঃক্ষেপ (AgCl) পড়ে — ক্লোরাইড আয়ন আছে।',
     bacl2:'কোনো অধঃক্ষেপ পড়ে না।',
     flame:'ইটের মতো লাল (brick-red) শিখা — ক্যালসিয়াম (Ca2+) আছে!'},
   explain:'ইট-লাল শিখা = Ca2+, সাদা AgCl = Cl-, NH4OH-এ অধঃক্ষেপ নেই। তাই লবণটি CaCl2।'},
  {id:'pbno3',formula:'Pb(NO3)2',name:'লেড নাইট্রেট',look:'সাদা কঠিনের বর্ণহীন দ্রবণ',
   tests:{hcl:'সাদা অধঃক্ষেপ (PbCl2) পড়ে; গরম পানিতে দ্রবীভূত হয় — Pb2+ এর ইঙ্গিত!',
     naoh:'সাদা অধঃক্ষেপ (Pb(OH)2) পড়ে; অতিরিক্ত NaOH-এ দ্রবীভূত হয় (উভধর্মী)।',
     nh4oh:'সাদা অধঃক্ষেপ (Pb(OH)2) পড়ে; অতিরিক্ত NH4OH-এ দ্রবীভূত হয় না (Zn2+ থেকে পার্থক্য)।',
     agno3:'কোনো অধঃক্ষেপ পড়ে না (ক্লোরাইড নেই)।',
     bacl2:'কোনো অধঃক্ষেপ পড়ে না (সালফেট/কার্বনেট নেই)।',
     flame:'ফ্যাকাশে নীলাভ-সাদা/ধূসর শিখা।'},
   explain:'সাদা Pb(OH)2 যা অতিরিক্ত NaOH-এ দ্রবীভূত হয় কিন্তু NH4OH-এ হয় না = Pb2+; Cl-/SO4^2- নেই বলে নাইট্রেট। তাই লবণটি Pb(NO3)2।'},
  {id:'nacl',formula:'NaCl',name:'সোডিয়াম ক্লোরাইড',look:'সাদা কঠিনের বর্ণহীন দ্রবণ',
   tests:{hcl:'কোনো বুদবুদ বা অধঃক্ষেপ হয় না (কার্বনেট নেই)।',
     naoh:'কোনো অধঃক্ষেপ বা গ্যাস হয় না।',
     nh4oh:'কোনো অধঃক্ষেপ পড়ে না।',
     agno3:'সাদা দইয়ের মতো অধঃক্ষেপ (AgCl) পড়ে — ক্লোরাইড আয়ন আছে!',
     bacl2:'কোনো অধঃক্ষেপ পড়ে না।',
     flame:'উজ্জ্বল সোনালি-হলুদ শিখা — সোডিয়াম (Na+) আছে!'},
   explain:'সোনালি-হলুদ শিখা = Na+, সাদা AgCl = Cl-, HCl-এ বুদবুদ নেই (কার্বনেট নয়)। তাই লবণটি NaCl।'}
];
function labUnkFresh(keepScore){
  var prev=labState.unk;
  var salt;
  do{
    salt=labUnknownSalts[Math.floor(Math.random()*labUnknownSalts.length)];
  }while(prev&&labUnknownSalts.length>1&&salt.id===prev.saltId);
  return {
    saltId:salt.id,
    used:[],
    wrong:[],
    log:[],
    solved:false,
    revealed:false,
    feedback:'',
    feedbackClass:'',
    score:keepScore&&prev?prev.score:0,
    solvedCount:keepScore&&prev?prev.solvedCount:0,
    rounds:keepScore&&prev?prev.rounds:1
  };
}
function labUnkSalt(){
  var u=labState.unk;
  for(var i=0;i<labUnknownSalts.length;i++)if(labUnknownSalts[i].id===u.saltId)return labUnknownSalts[i];
  return labUnknownSalts[0];
}
function labRenderUnknown(box){
  if(!labState.unk)labState.unk=labUnkFresh(false);
  var u=labState.unk,salt=labUnkSalt();
  var html='<div class="lab-card"><h3>🔍 অজ্ঞাত লবণ শনাক্তকরণ</h3>'+
    '<p>একটি অজ্ঞাত লবণের নমুনা দেওয়া হয়েছে: <b>'+labFmt(salt.look)+'</b>। পরীক্ষা বেছে পর্যবেক্ষণ দেখুন, তারপর লবণটি অনুমান করুন। <b>কম পরীক্ষায় সঠিক উত্তর দিলে বেশি পয়েন্ট!</b></p>'+
    '<div class="lab-readouts">'+
      '<div class="lab-readout"><small>স্কোর</small><b>'+labBn(u.score)+'</b></div>'+
      '<div class="lab-readout"><small>রাউন্ড</small><b>'+labBn(u.rounds)+'</b></div>'+
      '<div class="lab-readout"><small>সঠিক শনাক্ত</small><b>'+labBn(u.solvedCount)+'</b></div>'+
      '<div class="lab-readout"><small>এই রাউন্ডে পরীক্ষা</small><b>'+labBn(u.used.length)+' / '+labBn(labUnknownTests.length)+'</b></div>'+
    '</div>'+
    '<h4>পরীক্ষা বেছে নিন</h4><div class="lab-row">'+
    labUnknownTests.map(function(t){
      var done=u.used.indexOf(t.id)>=0;
      var locked=done||u.solved||u.revealed;
      return '<button class="lab-btn2'+(done?' lab-active':'')+'" onclick="labUnkTest(\''+t.id+'\')"'+(locked?' disabled style="opacity:.55"':'')+'>'+(done?'✓ ':'')+labFmt(t.name)+'</button>';
    }).join('')+'</div>';
  if(u.log.length){
    html+='<h4>পর্যবেক্ষণের খাতা</h4>'+u.log.map(function(entry){
      return '<div class="lab-result"><b>'+labFmt(entry.test)+':</b> '+labFmt(entry.obs)+'</div>';
    }).join('');
  }else{
    html+='<p class="lab-small">এখনো কোনো পরীক্ষা করা হয়নি। প্রথমে লঘু HCl আর NaOH দিয়ে শুরু করা ভালো কৌশল।</p>';
  }
  html+='<h4>আপনার অনুমান</h4><div class="lab-guess-grid">'+
    labUnknownSalts.map(function(s){
      var eliminated=(u.wrong||[]).indexOf(s.id)>=0;
      var locked=eliminated||u.solved||u.revealed;
      return '<button class="lab-btn2" onclick="labUnkGuess(\''+s.id+'\')"'+(locked?' disabled style="opacity:.5"':'')+'>'+(eliminated?'✗ ':'')+labFmt(s.formula)+'<br><small>'+labE(s.name)+'</small></button>';
    }).join('')+'</div>';
  if(u.feedback)html+='<div class="lab-result '+labE(u.feedbackClass)+'">'+labFmt(u.feedback)+'</div>';
  if(u.solved||u.revealed){
    html+='<div class="lab-result lab-ok"><b>ব্যাখ্যা:</b> '+labFmt(salt.explain)+'</div>';
  }
  html+='<div class="lab-row">'+
    '<button class="lab-btn" onclick="labUnkNew()">🎲 নতুন অজ্ঞাত লবণ</button>'+
    (!u.solved&&!u.revealed?'<button class="lab-btn2" onclick="labUnkReveal()">হাল ছাড়লাম, উত্তর দেখুন</button>':'')+
    '<button class="lab-btn2" onclick="labUnkResetScore()">স্কোর রিসেট</button>'+
    '</div></div>';
  box.innerHTML=html;
}
function labUnkTest(testId){
  var u=labState.unk,salt=labUnkSalt();
  if(u.solved||u.revealed||u.used.indexOf(testId)>=0)return;
  var test=null;
  labUnknownTests.forEach(function(t){if(t.id===testId)test=t;});
  if(!test)return;
  u.used.push(testId);
  u.log.push({test:test.name,obs:salt.tests[testId]||'কোনো পর্যবেক্ষণ নথিভুক্ত নেই।'});
  labRenderSection();
}
function labUnkGuess(saltId){
  var u=labState.unk,salt=labUnkSalt();
  if(u.solved||u.revealed){
    u.feedback='এই রাউন্ড শেষ। "নতুন অজ্ঞাত লবণ" চাপুন।';
    u.feedbackClass='lab-warn';labRenderSection();return;
  }
  if((u.wrong||[]).indexOf(saltId)>=0)return;
  if(saltId===salt.id){
    var pts=Math.max(1,10-u.used.length-2*(u.wrong||[]).length);
    u.score+=pts;u.solvedCount++;u.solved=true;
    u.feedback='🎉 সঠিক! লবণটি '+salt.formula+' ('+salt.name+')। '+u.used.length+'টি পরীক্ষা ও '+(u.wrong||[]).length+'টি ভুল অনুমানের পর শনাক্ত করেছেন — পেয়েছেন '+pts+' পয়েন্ট।';
    u.feedbackClass='lab-ok';
  }else{
    u.wrong=u.wrong||[];u.wrong.push(saltId);
    u.score=Math.max(0,u.score-1);
    var guessed=null;
    labUnknownSalts.forEach(function(s){if(s.id===saltId)guessed=s;});
    u.feedback='❌ '+(guessed?guessed.formula:'')+' নয়। 1 পয়েন্ট কাটা গেছে। পর্যবেক্ষণগুলো আবার মিলিয়ে আরেকটি পরীক্ষা করে দেখুন। (ভুল অনুমানে চূড়ান্ত পয়েন্টও কমবে।)';
    u.feedbackClass='lab-err';
  }
  labRenderSection();
}
function labUnkReveal(){
  var u=labState.unk,salt=labUnkSalt();
  u.revealed=true;
  u.feedback='লবণটি ছিল '+salt.formula+' ('+salt.name+')। ব্যাখ্যাটি পড়ে নতুন রাউন্ড শুরু করুন।';
  u.feedbackClass='lab-warn';
  labRenderSection();
}
function labUnkNew(){
  var prev=labState.unk;
  labState.unk=labUnkFresh(true);
  labState.unk.rounds=(prev?prev.rounds:0)+1;
  labRenderSection();
}
function labUnkResetScore(){
  labState.unk=labUnkFresh(false);
  labRenderSection();
}

/* ================= 4. দ্রবণ প্রস্তুতি / লঘুকরণ ক্যালকুলেটর ================= */

var labSubstances=[
  ['সোডিয়াম ক্লোরাইড (NaCl)',58.44],
  ['সোডিয়াম কার্বনেট, অনার্দ্র (Na2CO3)',105.99],
  ['সোডিয়াম কার্বনেট, স্ফটিক (Na2CO3·10H2O)',286.14],
  ['সোডিয়াম হাইড্রক্সাইড (NaOH)',40.00],
  ['পটাশিয়াম পারম্যাঙ্গানেট (KMnO4)',158.03],
  ['পটাশিয়াম ডাইক্রোমেট (K2Cr2O7)',294.18],
  ['কপার সালফেট, স্ফটিক (CuSO4·5H2O)',249.68],
  ['মোরের লবণ (FeSO4·(NH4)2SO4·6H2O)',392.14],
  ['অক্সালিক অ্যাসিড, স্ফটিক (H2C2O4·2H2O)',126.07],
  ['পটাশ অ্যালাম (KAl(SO4)2·12H2O)',474.39],
  ['ক্রোম অ্যালাম (KCr(SO4)2·12H2O)',499.40],
  ['ক্যালসিয়াম কার্বনেট (CaCO3)',100.09],
  ['গ্লুকোজ (C6H12O6)',180.16],
  ['অন্য (নিজে মোলার ভর লিখুন)',0]
];
function labRenderCalc(box){
  box.innerHTML=
  '<div class="lab-card"><h3>🧮 লঘুকরণ ক্যালকুলেটর (M<sub>1</sub>V<sub>1</sub> = M<sub>2</sub>V<sub>2</sub>)</h3>'+
  '<p>চারটি মানের মধ্যে <b>যেকোনো একটি ঘর খালি</b> রাখুন — সেটিই হিসাব করে দেওয়া হবে। M = মোলার ঘনমাত্রা (mol/L), V = আয়তন (mL বা L, দুই পাশে একই একক)।</p>'+
  '<div class="lab-eq">M<sub>1</sub> × V<sub>1</sub> = M<sub>2</sub> × V<sub>2</sub></div>'+
  '<div class="lab-grid2">'+
    '<label class="lab-label">M<sub>1</sub> — প্রাথমিক ঘনমাত্রা (mol/L)<br><input class="lab-input" id="labCalcM1" type="number" step="any" min="0" placeholder="যেমন 1.0"></label>'+
    '<label class="lab-label">V<sub>1</sub> — প্রাথমিক আয়তন<br><input class="lab-input" id="labCalcV1" type="number" step="any" min="0" placeholder="খালি রাখতে পারেন"></label>'+
    '<label class="lab-label">M<sub>2</sub> — কাঙ্ক্ষিত ঘনমাত্রা (mol/L)<br><input class="lab-input" id="labCalcM2" type="number" step="any" min="0" placeholder="যেমন 0.1"></label>'+
    '<label class="lab-label">V<sub>2</sub> — কাঙ্ক্ষিত আয়তন<br><input class="lab-input" id="labCalcV2" type="number" step="any" min="0" placeholder="যেমন 250"></label>'+
  '</div>'+
  '<div class="lab-row"><button class="lab-btn" onclick="labCalcDilution()">হিসাব করুন</button></div>'+
  '<div id="labCalcDilOut"></div>'+
  '<p class="lab-small">উদাহরণ: 1.0 M দ্রবণ থেকে 250 mL 0.1 M দ্রবণ বানাতে V<sub>1</sub> খালি রেখে M<sub>1</sub>=1.0, M<sub>2</sub>=0.1, V<sub>2</sub>=250 দিন।</p>'+
  '</div>'+
  '<div class="lab-card"><h3>⚖️ নির্দিষ্ট মোলারিটির দ্রবণের জন্য প্রয়োজনীয় ভর</h3>'+
  '<div class="lab-eq">ভর (g) = মোলারিটি (mol/L) × আয়তন (L) × মোলার ভর (g/mol)</div>'+
  '<div class="lab-grid2">'+
    '<label class="lab-label">পদার্থ<br><select class="lab-select" id="labCalcSub" onchange="labCalcSubChange()">'+
      labSubstances.map(function(s,i){return '<option value="'+i+'">'+labE(labFmtPlain(s[0]))+'</option>';}).join('')+
    '</select></label>'+
    '<label class="lab-label">মোলার ভর (g/mol)<br><input class="lab-input" id="labCalcMM" type="number" step="any" min="0" value="'+labSubstances[0][1]+'"></label>'+
    '<label class="lab-label">কাঙ্ক্ষিত মোলারিটি (mol/L)<br><input class="lab-input" id="labCalcMolarity" type="number" step="any" min="0" placeholder="যেমন 0.1"></label>'+
    '<label class="lab-label">আয়তন<br><span class="lab-row" style="margin:0"><input class="lab-input" id="labCalcVol" type="number" step="any" min="0" placeholder="যেমন 250">'+
    '<select class="lab-select" id="labCalcVolUnit"><option value="mL">mL</option><option value="L">L</option></select></span></label>'+
  '</div>'+
  '<div class="lab-row"><button class="lab-btn" onclick="labCalcMass()">ভর বের করুন</button></div>'+
  '<div id="labCalcMassOut"></div>'+
  '<p class="lab-small">পদ্ধতি: হিসাব করা ভর নির্ভুলভাবে ওজন করে আয়তনমাপক ফ্লাস্কে দ্রবীভূত করুন, তারপর দাগ পর্যন্ত পাতিত পানি যোগ করুন। স্ফটিক পানিযুক্ত লবণে (যেমন CuSO<sub>4</sub>·5H<sub>2</sub>O) মোলার ভরে স্ফটিক পানির ভরও ধরতে হয়।</p>'+
  '</div>'+
  '<div class="lab-card"><h3>🧪 মোলার ভর ক্যালকুলেটর</h3>'+
  '<p>যেকোনো সংকেত লিখুন — বন্ধনী ও স্ফটিক পানিসহ। যেমন: H<sub>2</sub>SO<sub>4</sub>, Ca(OH)<sub>2</sub>, K<sub>4</sub>[Fe(CN)<sub>6</sub>], CuSO<sub>4</sub>·5H<sub>2</sub>O, FeSO<sub>4</sub>·(NH<sub>4</sub>)<sub>2</sub>SO<sub>4</sub>·6H<sub>2</sub>O</p>'+
  '<div class="lab-row"><input class="lab-input" id="labMMFormula" style="flex:1 1 220px;width:auto" placeholder="যেমন CuSO4·5H2O">'+
  '<button class="lab-btn" onclick="labCalcMolarMass()">মোলার ভর বের করুন</button></div>'+
  '<div id="labMMOut"></div></div>'+
  '<div class="lab-card"><h3>📊 শতকরা ঘনমাত্রা (% w/v) ও ppm</h3>'+
  '<div class="lab-eq">% (w/v) = দ্রাবের ভর (g) / দ্রবণের আয়তন (mL) × 100 · ppm ≈ mg/L (লঘু জলীয় দ্রবণে)</div>'+
  '<div class="lab-grid2">'+
    '<label class="lab-label">দ্রাবের ভর (g)<br><input class="lab-input" id="labPctMass" type="number" step="any" min="0" placeholder="যেমন 5"></label>'+
    '<label class="lab-label">দ্রবণের আয়তন (mL)<br><input class="lab-input" id="labPctVol" type="number" step="any" min="0" placeholder="যেমন 250"></label>'+
  '</div>'+
  '<div class="lab-row"><button class="lab-btn" onclick="labCalcPercent()">ঘনমাত্রা বের করুন</button></div>'+
  '<div id="labPctOut"></div></div>';
}
function labCalcVal(id){
  var el=labEl(id);
  if(!el||el.value.trim()==='')return null;
  var v=parseFloat(el.value);
  return isFinite(v)?v:NaN;
}
function labCalcDilution(){
  var out=labEl('labCalcDilOut');if(!out)return;
  var M1=labCalcVal('labCalcM1'),V1=labCalcVal('labCalcV1'),M2=labCalcVal('labCalcM2'),V2=labCalcVal('labCalcV2');
  var vals={M1:M1,V1:V1,M2:M2,V2:V2};
  var blanks=Object.keys(vals).filter(function(k){return vals[k]===null;});
  function show(cls,msg){out.innerHTML='<div class="lab-result '+cls+'">'+labFmt(msg)+'</div>';}
  if(Object.keys(vals).some(function(k){return vals[k]!==null&&(!(vals[k]>0));})){
    show('lab-err','সব মান ধনাত্মক সংখ্যা হতে হবে।');return;
  }
  if(blanks.length>1){show('lab-warn','শুধু একটি ঘর খালি রাখুন — বাকি তিনটি মান দিন।');return;}
  if(blanks.length===0){
    var lhs=M1*V1,rhs=M2*V2;
    var ok=Math.abs(lhs-rhs)/Math.max(lhs,rhs)<0.001;
    show(ok?'lab-ok':'lab-warn',
      'M1V1 = '+labNum(M1,4)+' × '+labNum(V1,2)+' = '+labNum(lhs,4)+'\n'+
      'M2V2 = '+labNum(M2,4)+' × '+labNum(V2,2)+' = '+labNum(rhs,4)+'\n'+
      (ok?'✅ দুই পাশ সমান — হিসাব ঠিক আছে।':'⚠️ দুই পাশ সমান নয়। একটি ঘর খালি রেখে আবার হিসাব করুন।'));
    return;
  }
  var b=blanks[0],ans,formula;
  if(b==='M1'){ans=M2*V2/V1;formula='M1 = M2V2 / V1 = '+labNum(M2,4)+' × '+labNum(V2,2)+' / '+labNum(V1,2);}
  else if(b==='V1'){ans=M2*V2/M1;formula='V1 = M2V2 / M1 = '+labNum(M2,4)+' × '+labNum(V2,2)+' / '+labNum(M1,4);}
  else if(b==='M2'){ans=M1*V1/V2;formula='M2 = M1V1 / V2 = '+labNum(M1,4)+' × '+labNum(V1,2)+' / '+labNum(V2,2);}
  else{ans=M1*V1/M2;formula='V2 = M1V1 / M2 = '+labNum(M1,4)+' × '+labNum(V1,2)+' / '+labNum(M2,4);}
  var unit=(b==='V1'||b==='V2')?' (আয়তনের এককে)':' mol/L';
  var msg='✅ '+b+' = '+labNum(ans,4)+unit+'\nহিসাব: '+formula+' = '+labNum(ans,4);
  if(b==='V1')msg+='\nঅর্থাৎ প্রাথমিক দ্রবণের '+labNum(ans,2)+' একক আয়তন নিয়ে কাঙ্ক্ষিত আয়তন পর্যন্ত লঘু করুন।';
  var finalM1=b==='M1'?ans:M1,finalM2=b==='M2'?ans:M2;
  if(finalM2>finalM1)msg+='\n⚠️ সতর্কতা: M2 > M1 — লঘুকরণে ঘনমাত্রা বাড়ানো যায় না! মানগুলো যাচাই করুন।';
  show('lab-ok',msg);
}
function labCalcSubChange(){
  var sel=labEl('labCalcSub'),mm=labEl('labCalcMM');
  if(!sel||!mm)return;
  var sub=labSubstances[parseInt(sel.value,10)];
  if(sub&&sub[1]>0)mm.value=sub[1];
  else{mm.value='';mm.focus();}
}
function labCalcMass(){
  var out=labEl('labCalcMassOut');if(!out)return;
  var mm=labCalcVal('labCalcMM'),molarity=labCalcVal('labCalcMolarity'),vol=labCalcVal('labCalcVol');
  var unitEl=labEl('labCalcVolUnit');
  var unit=unitEl?unitEl.value:'mL';
  function show(cls,msg){out.innerHTML='<div class="lab-result '+cls+'">'+labFmt(msg)+'</div>';}
  if(!(mm>0)||!(molarity>0)||!(vol>0)){
    show('lab-err','মোলার ভর, মোলারিটি ও আয়তন — তিনটিই ধনাত্মক সংখ্যা দিন।');return;
  }
  var volL=unit==='mL'?vol/1000:vol;
  var moles=molarity*volL;
  var mass=moles*mm;
  show('lab-ok',
    '✅ প্রয়োজনীয় ভর = '+labNum(mass,3)+' g\n'+
    'হিসাব: মোল সংখ্যা = '+labNum(molarity,4)+' mol/L × '+labNum(volL,4)+' L = '+labNum(moles,5)+' mol\n'+
    'ভর = '+labNum(moles,5)+' mol × '+labNum(mm,2)+' g/mol = '+labNum(mass,3)+' g\n'+
    'এই ভর ওজন করে '+labNum(vol,2)+' '+unit+' আয়তনমাপক ফ্লাস্কে দ্রবীভূত করে দাগ পর্যন্ত পাতিত পানি যোগ করুন।');
}

var labAtomicMass={H:1.008,He:4.003,Li:6.94,Be:9.012,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Ne:20.18,Na:22.99,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,Ar:39.948,K:39.098,Ca:40.078,Sc:44.956,Ti:47.867,V:50.942,Cr:51.996,Mn:54.938,Fe:55.845,Co:58.933,Ni:58.693,Cu:63.546,Zn:65.38,Ga:69.723,Ge:72.63,As:74.922,Se:78.971,Br:79.904,Kr:83.798,Rb:85.468,Sr:87.62,Y:88.906,Zr:91.224,Mo:95.95,Ag:107.87,Cd:112.41,Sn:118.71,Sb:121.76,Te:127.6,I:126.9,Xe:131.29,Cs:132.91,Ba:137.33,Pt:195.08,Au:196.97,Hg:200.59,Pb:207.2,U:238.03};
/* সংকেত পার্সার: বন্ধনী (), [], স্ফটিক পানি (· বা . দিয়ে, যেমন CuSO4·5H2O)।
   ফেরত: {counts:{মৌল:সংখ্যা}} অথবা {error:'...'} */
function labParseFormula(formula){
  var f=String(formula||'').trim().replace(/\s+/g,'').replace(/\^?\d*[+-]$/,'');
  if(!f)return {error:'আগে একটি সংকেত লিখুন।'};
  var segments=f.split(/[·.*]/);
  var total={};
  for(var s=0;s<segments.length;s++){
    var seg=segments[s];
    if(!seg)return {error:'সংকেতের গঠন ঠিক নেই — স্ফটিক পানির আগে · ঠিকভাবে দিন।'};
    var coef=1,rest=seg;
    var m=seg.match(/^(\d+)([A-Z(\\[].*)$/);
    if(m){coef=parseInt(m[1],10);rest=m[2];}
    var i=0;
    function parseGroup(close){
      var local={};
      while(i<rest.length&&rest[i]!==close){
        var ch=rest[i];
        if(ch==='('||ch==='['){
          i++;
          var inner=parseGroup(ch==='('?')':']');
          if(inner.error)return inner;
          if(rest[i]!==(ch==='('?')':']'))return {error:'বন্ধনী বন্ধ করা হয়নি।'};
          i++;
          var num='';while(i<rest.length&&/\d/.test(rest[i]))num+=rest[i++];
          var mult=num?parseInt(num,10):1;
          for(var k in inner)local[k]=(local[k]||0)+inner[k]*mult;
        }else if(/[A-Z]/.test(ch)){
          var el=ch;i++;
          if(i<rest.length&&/[a-z]/.test(rest[i]))el+=rest[i++];
          if(!(el in labAtomicMass))return {error:'"'+el+'" মৌলটি এই ক্যালকুলেটরে নেই বা সংকেত ভুল।'};
          var n='';while(i<rest.length&&/\d/.test(rest[i]))n+=rest[i++];
          local[el]=(local[el]||0)+(n?parseInt(n,10):1);
        }else{
          return {error:'অপ্রত্যাশিত অক্ষর "'+ch+'" — সংকেত যাচাই করুন (মৌলের প্রথম অক্ষর বড় হাতের)।'};
        }
      }
      return local;
    }
    var part=parseGroup('');
    if(part.error)return part;
    if(i<rest.length)return {error:'সংকেতের গঠন ঠিক নেই — অতিরিক্ত বন্ধনী আছে কি?'};
    for(var el2 in part)total[el2]=(total[el2]||0)+part[el2]*coef;
  }
  return {counts:total};
}
function labMolarMass(formula){
  var parsed=labParseFormula(formula);
  if(parsed.error)return parsed;
  var total=0,parts=[];
  for(var el in parsed.counts){
    var sub=labAtomicMass[el]*parsed.counts[el];
    total+=sub;
    parts.push(el+'×'+parsed.counts[el]+' = '+labNum(sub,3));
  }
  return {mass:total,counts:parsed.counts,parts:parts};
}
function labCalcMolarMass(){
  var out=labEl('labMMOut');if(!out)return;
  var f=(labEl('labMMFormula')||{}).value||'';
  var r=labMolarMass(f);
  if(r.error){out.innerHTML='<div class="lab-result lab-err">'+labFmt(r.error)+'</div>';return;}
  var pct=Object.keys(r.counts).map(function(el){
    return el+' '+labNum(labAtomicMass[el]*r.counts[el]/r.mass*100,1)+'%';
  }).join(' · ');
  out.innerHTML='<div class="lab-result lab-ok">✅ '+labFmt(f.trim())+' এর মোলার ভর ≈ '+labNum(r.mass,2)+' g/mol\n'+
    'ভাগে ভাগে: '+labFmt(r.parts.join(' + '))+' = '+labNum(r.mass,3)+' g/mol\n'+
    'ভর অনুযায়ী শতকরা সংযুতি: '+labFmt(pct)+'</div>';
}
function labCalcPercent(){
  var out=labEl('labPctOut');if(!out)return;
  var mass=labCalcVal('labPctMass'),vol=labCalcVal('labPctVol');
  if(!(mass>0)||!(vol>0)){
    out.innerHTML='<div class="lab-result lab-err">ভর ও আয়তন — দুটিই ধনাত্মক সংখ্যা দিন।</div>';return;
  }
  var pct=mass/vol*100;
  var gPerL=mass/(vol/1000);
  out.innerHTML='<div class="lab-result lab-ok">✅ ঘনমাত্রা = '+labNum(pct,3)+'% (w/v) = '+labNum(gPerL,3)+' g/L ≈ '+labNum(gPerL*1000,0)+' ppm (mg/L)\n'+
    'হিসাব: '+labNum(mass,3)+' g / '+labNum(vol,1)+' mL × 100 = '+labNum(pct,3)+'%</div>';
}

/* ================= 5. ল্যাব নোটবুক ================= */

function labNoteLoad(){
  var notes=labStoreGet('nucs_labnotebook',[]);
  if(!Array.isArray(notes))return [];
  return notes.filter(function(n){return n&&typeof n==='object';}).map(function(n){
    return {
      id:String(n.id||'').replace(/[^A-Za-z0-9-]/g,'')||'note',
      title:String(n.title||''),text:String(n.text||''),date:String(n.date||'')
    };
  });
}
function labRenderNotebook(box){
  box.innerHTML=
  '<div class="lab-card"><h3>📓 ল্যাব নোটবুক</h3>'+
  '<p>পরীক্ষার পর্যবেক্ষণ, হিসাব ও ফলাফল এখানে লিখে রাখুন। নোটগুলো এই ব্রাউজারের localStorage-এ সংরক্ষিত থাকে (কী: nucs_labnotebook) — অন্য ডিভাইসে দেখা যাবে না।</p>'+
  '<div class="lab-row"><label class="lab-label" style="flex:1 1 260px">শিরোনাম<br>'+
  '<input class="lab-input" id="labNoteTitle" style="width:100%" placeholder="যেমন: টাইট্রেশন — HCl এর ঘনমাত্রা"></label></div>'+
  '<label class="lab-label">নোট<br><textarea class="lab-textarea" id="labNoteText" placeholder="পর্যবেক্ষণ, তথ্য, হিসাব, সিদ্ধান্ত…"></textarea></label>'+
  '<div class="lab-row"><button class="lab-btn" id="labNoteSaveBtn" onclick="labNoteAdd()">💾 নোট সংরক্ষণ করুন</button>'+
  '<button class="lab-btn2" onclick="labNoteExport()">⬇️ সব নোট .txt ডাউনলোড</button>'+
  '<span id="labNoteMsg" class="lab-small"></span></div>'+
  '<div class="lab-row"><label class="lab-label" style="flex:1 1 260px">নোট খুঁজুন<br>'+
  '<input class="lab-input" id="labNoteSearch" style="width:100%" placeholder="শিরোনাম বা লেখা দিয়ে খুঁজুন" oninput="labNoteRenderList()"></label></div>'+
  '<div id="labNoteList"></div>'+
  '</div>';
  labNoteRenderList();
}
function labNoteRenderList(){
  var list=labEl('labNoteList');if(!list)return;
  var notes=labNoteLoad();
  var qEl=labEl('labNoteSearch');
  var q=qEl?qEl.value.trim().toLowerCase():'';
  var shown=q?notes.filter(function(n){
    return (String(n.title||'')+' '+String(n.text||'')).toLowerCase().indexOf(q)>=0;
  }):notes;
  if(!notes.length){
    list.innerHTML='<p class="lab-small">এখনো কোনো নোট নেই। উপরে প্রথম নোটটি লিখুন।</p>';return;
  }
  if(!shown.length){
    list.innerHTML='<p class="lab-small">খোঁজার সঙ্গে মিলে এমন নোট পাওয়া যায়নি ('+labBn(notes.length)+'টি নোট আছে)।</p>';return;
  }
  list.innerHTML='<p class="lab-small">মোট '+labBn(notes.length)+'টি নোট'+(q?' — '+labBn(shown.length)+'টি দেখানো হচ্ছে':'')+'</p>'+
    shown.map(function(n){
      var d=new Date(n.date);
      var dateStr=isNaN(d.getTime())?String(n.date||''):d.toLocaleString('bn-BD-u-nu-latn');
      return '<div class="lab-note"><h4>'+labE(n.title||'(শিরোনামহীন)')+'</h4>'+
        '<div class="lab-note-date">🗓️ '+labE(dateStr)+'</div>'+
        '<div class="lab-note-text">'+labE(n.text||'')+'</div>'+
        '<span class="lab-row" style="margin:0"><button class="lab-btn2" onclick="labNoteEdit(\''+labE(String(n.id))+'\')">✏️ সম্পাদনা</button>'+
        '<button class="lab-btn-danger" onclick="labNoteDelete(\''+labE(String(n.id))+'\')">🗑️ মুছে ফেলুন</button></span></div>';
    }).join('')+
    '<div class="lab-row"><button class="lab-btn-danger" onclick="labNoteClearAll()">সব নোট মুছে ফেলুন</button></div>';
}
function labNoteAdd(){
  var titleEl=labEl('labNoteTitle'),textEl=labEl('labNoteText'),msg=labEl('labNoteMsg');
  var title=titleEl?titleEl.value.trim():'';
  var text=textEl?textEl.value.trim():'';
  if(!title&&!text){
    if(msg)msg.textContent='আগে শিরোনাম বা নোটের লেখা দিন।';
    return;
  }
  var notes=labNoteLoad();
  if(labState.noteEditId){
    var found=false;
    notes=notes.map(function(n){
      if(String(n.id)===String(labState.noteEditId)){
        found=true;
        return {id:n.id,title:title||'(শিরোনামহীন)',text:text,date:new Date().toISOString()};
      }
      return n;
    });
    if(!found)labState.noteEditId=null;
  }
  if(!labState.noteEditId){
    notes.unshift({
      id:String(Date.now())+'-'+Math.floor(Math.random()*100000),
      title:title||'(শিরোনামহীন)',
      text:text,
      date:new Date().toISOString()
    });
  }
  labState.noteEditId=null;
  var saveBtn=labEl('labNoteSaveBtn');
  if(saveBtn)saveBtn.textContent='💾 নোট সংরক্ষণ করুন';
  if(!labStoreSet('nucs_labnotebook',notes)){
    if(msg)msg.textContent='সংরক্ষণ করা যায়নি — ব্রাউজারের storage বন্ধ থাকতে পারে।';
    return;
  }
  if(titleEl)titleEl.value='';
  if(textEl)textEl.value='';
  if(msg)msg.textContent='✅ নোট সংরক্ষিত হয়েছে।';
  labNoteRenderList();
}
function labNoteEdit(id){
  var notes=labNoteLoad();
  for(var i=0;i<notes.length;i++){
    if(String(notes[i].id)===String(id)){
      labState.noteEditId=notes[i].id;
      var titleEl=labEl('labNoteTitle'),textEl=labEl('labNoteText'),msg=labEl('labNoteMsg');
      var saveBtn=labEl('labNoteSaveBtn');
      if(titleEl)titleEl.value=notes[i].title;
      if(textEl)textEl.value=notes[i].text;
      if(saveBtn)saveBtn.textContent='💾 পরিবর্তন সংরক্ষণ করুন';
      if(msg)msg.textContent='সম্পাদনা চলছে — বদলে সংরক্ষণ চাপুন।';
      if(titleEl)titleEl.focus();
      return;
    }
  }
}
function labNoteExport(){
  var notes=labNoteLoad();
  var msg=labEl('labNoteMsg');
  if(!notes.length){if(msg)msg.textContent='রপ্তানি করার মতো নোট নেই।';return;}
  var text=notes.map(function(n){
    return '=== '+(n.title||'(শিরোনামহীন)')+' ===\n'+(n.date||'')+'\n\n'+(n.text||'')+'\n';
  }).join('\n');
  try{
    var blob=new Blob([text],{type:'text/plain;charset=utf-8'});
    var url=URL.createObjectURL(blob);
    var a=document.createElement('a');
    a.href=url;a.download='lab-notebook.txt';
    document.body.appendChild(a);a.click();
    document.body.removeChild(a);
    setTimeout(function(){URL.revokeObjectURL(url);},1000);
    if(msg)msg.textContent='✅ '+labBn(notes.length)+'টি নোট ডাউনলোড হয়েছে।';
  }catch(e){
    if(msg)msg.textContent='ডাউনলোড করা যায়নি — নোটগুলো কপি করে রাখুন।';
  }
}

function labNoteDelete(id){
  var notes=labNoteLoad().filter(function(n){return String(n.id)!==String(id);});
  labStoreSet('nucs_labnotebook',notes);
  labNoteRenderList();
}
function labNoteClearAll(){
  if(typeof confirm==='function'&&!confirm('সব ল্যাব নোট মুছে ফেলবেন? এটি ফেরানো যাবে না।'))return;
  labStoreSet('nucs_labnotebook',[]);
  labNoteRenderList();
}

/* ================= 6. সিমুলেশন ল্যাব ক্যাটালগ (গাইডেড প্র্যাকটিক্যাল) ================= */

var labPracticals=[
{id:'safety',title:'ল্যাব নিরাপত্তা ও মৌলিক কৌশল',cat:'ভূমিকা',
 aim:'ল্যাবে নিরাপদে কাজের নিয়ম, বিপদ চিহ্ন (hazard symbols), এবং বুরেট-পিপেট-আয়তনমাপক ফ্লাস্ক ব্যবহারের সঠিক কৌশল শেখা।',
 app:['সুরক্ষা চশমা ও ল্যাব কোট','বুরেট, পিপেট ও পিপেট ফিলার','আয়তনমাপক ফ্লাস্ক','বিকার, কনিক্যাল ফ্লাস্ক','ওজন যন্ত্র (balance)'],
 reag:['পাতিত পানি','লঘু HCl ও লঘু NaOH (অনুশীলনের জন্য)','নির্দেশক দ্রবণ'],
 steps:['ল্যাবে ঢোকার আগে ল্যাব কোট ও সুরক্ষা চশমা পরুন; লম্বা চুল বেঁধে নিন, খোলা জুতা পরবেন না।',
  'প্রতিটি বিকারকের বোতলের লেবেল ও বিপদ চিহ্ন পড়ুন: ক্ষয়কারী, দাহ্য, বিষাক্ত, জারক — কোনটির জন্য কী সতর্কতা, জেনে নিন।',
  'অম্ল লঘু করার সময় সবসময় পানিতে অম্ল ঢালুন (অম্লে পানি নয়), ধীরে ধীরে নাড়তে নাড়তে।',
  'পিপেটে মুখ দিয়ে টানবেন না — পিপেট ফিলার ব্যবহার করুন। বুরেট ধুয়ে (rinse) তারপর দ্রবণ ভরুন, ফানেল সরিয়ে পাঠ নিন।',
  'পাঠ নেওয়ার সময় চোখ মেনিসকাসের সমতলে রাখুন; বর্ণহীন দ্রবণে মেনিসকাসের নিচের অংশ পড়ুন।',
  'কোনো কিছু ছিটকে পড়লে বা ভাঙলে সঙ্গে সঙ্গে শিক্ষককে জানান; চোখে রাসায়নিক গেলে আই-ওয়াশ স্টেশনে অন্তত 15 মিনিট পানি দিন।',
  'কাজ শেষে বর্জ্য নির্দিষ্ট পাত্রে ফেলুন, যন্ত্রপাতি ধুয়ে রাখুন, হাত ধুয়ে ল্যাব ছাড়ুন।'],
 obs:['সঠিক কৌশলে পিপেট থেকে ঠিক 25.00 mL দ্রবণ মাপা যায়।','বুরেটের পাঠ দুই দশমিক ঘর পর্যন্ত (যেমন 24.35 mL) নেওয়া হয়।'],
 result:'নিরাপত্তা নিয়ম, বিপদ চিহ্ন ও বুরেট-পিপেটের সঠিক কৌশল আয়ত্ত হলো; লঘুকরণ গুণকের হিসাব মিলল।',
 calc:{q:'5 mL গাঢ় দ্রবণকে 250 mL পর্যন্ত লঘু করলে লঘুকরণ গুণক (dilution factor) কত?',a:50,unit:'গুণ',tol:0.5,explain:'লঘুকরণ গুণক = চূড়ান্ত আয়তন / প্রাথমিক আয়তন = 250 / 5 = 50 গুণ।'},
 prec:['কখনো ল্যাবে খাওয়া-দাওয়া করবেন না।','অজানা রাসায়নিকের গন্ধ সরাসরি শুঁকবেন না — হাত দিয়ে বাতাস টেনে (wafting) গন্ধ নিন।','ভাঙা কাচ হাতে তুলবেন না; ব্রাশ ও ডাস্টপ্যান ব্যবহার করুন।'],
 viva:[['অম্ল লঘু করতে পানিতে অম্ল ঢালা হয় কেন?','মিশ্রণে প্রচুর তাপ বের হয়; অম্লে পানি ঢাললে পানি ফুটে অম্ল ছিটকে আসতে পারে। পানির বড় আয়তন তাপ শোষণ করে।'],
  ['মেনিসকাসের কোন অংশ পড়তে হয়?','বর্ণহীন দ্রবণে নিচের বাঁকা অংশ, গাঢ় রঙের দ্রবণে (KMnO4) উপরের অংশ।'],
  ['পিপেট ধোয়ার পর পাতিত পানি দিয়ে ধুয়ে ব্যবহার করা যায় কি?','না — যে দ্রবণ মাপবেন, সেই দ্রবণ দিয়েই ধুতে (rinse) হয়, নইলে ঘনমাত্রা কমে যাবে।']]},
{id:'unit-process',title:'একক প্রক্রিয়া (Unit Processes)',cat:'ভূমিকা',
 aim:'পরিস্রাবণ (filtration), কেলাসন (crystallisation), পাতন (distillation), ঊর্ধ্বপাতন (sublimation) ও নিষ্কাশন (extraction) — এই মৌলিক পৃথকীকরণ প্রক্রিয়াগুলো হাতে-কলমে শেখা।',
 app:['ফানেল ও ফিল্টার কাগজ','বিকার ও কাচের রড','পাতন যন্ত্র (distillation flask, condenser)','বাষ্পীভবন পাত্র (evaporating dish)','পৃথকীকরণ ফানেল (separating funnel)'],
 reag:['বালি মেশানো লবণের দ্রবণ','অশুদ্ধ কপার সালফেট','আয়োডিন ও বালির মিশ্রণ','রঙিন পানি'],
 steps:['পরিস্রাবণ: ফিল্টার কাগজ ভাঁজ করে ফানেলে বসান, পানি দিয়ে ভিজিয়ে নিন। কাচের রড বেয়ে মিশ্রণ ঢালুন — বালি কাগজে আটকে যাবে, পরিষ্কার পরিস্রুত (filtrate) পাবেন।',
  'কেলাসন: অশুদ্ধ CuSO4 গরম পানিতে দ্রবীভূত করে গরম অবস্থায় পরিস্রাবণ করুন, তারপর ধীরে ঠান্ডা হতে দিন — নীল স্ফটিক জমবে।',
  'স্ফটিক ফিল্টার করে আলাদা করুন, সামান্য ঠান্ডা পানি দিয়ে ধুয়ে ফিল্টার কাগজের মধ্যে চেপে শুকান।',
  'পাতন: রঙিন পানি পাতন ফ্লাস্কে গরম করুন; বাষ্প কনডেনসারে ঠান্ডা হয়ে বিশুদ্ধ পানি হিসেবে জমবে, রঙ ফ্লাস্কেই থেকে যাবে।',
  'ঊর্ধ্বপাতন: আয়োডিন-বালি মিশ্রণ ধীরে গরম করুন; বেগুনি আয়োডিন বাষ্প ঠান্ডা পৃষ্ঠে স্ফটিক হয়ে জমবে, বালি থেকে যাবে।',
  'নিষ্কাশন (extraction): পৃথকীকরণ ফানেলে জলীয় দ্রবণ ও অমিশ্রণীয় জৈব দ্রাবক নিয়ে ঝাঁকান, স্তর আলাদা হতে দিন, তারপর নিচের স্তর ছেড়ে দিন — দ্রাব্যতার পার্থক্যে পদার্থ এক স্তর থেকে অন্য স্তরে যায়।',
  'প্রতিটি প্রক্রিয়ায় কোন ভৌত ধর্মের পার্থক্য কাজে লাগল, খাতায় লিখুন।'],
 obs:['পরিস্রাবণে অদ্রবণীয় কঠিন আলাদা হয়।','ধীরে ঠান্ডা করলে বড় ও বিশুদ্ধ স্ফটিক পাওয়া যায়।','পাতনে পাওয়া পানি বর্ণহীন; ঊর্ধ্বপাতনে বেগুনি বাষ্প দেখা যায়।'],
 result:'পরিস্রাবণ, কেলাসন, পাতন, ঊর্ধ্বপাতন ও নিষ্কাশন দিয়ে মিশ্রণ আলাদা করা গেল; প্রতিটি ক্ষেত্রে কোন ভৌত ধর্ম কাজে লাগল তা চিহ্নিত হলো।',
 calc:{q:'10.0 g অশুদ্ধ নমুনা থেকে কেলাসনে 8.0 g বিশুদ্ধ স্ফটিক পাওয়া গেলে শতকরা ফলন কত?',a:80,unit:'%',tol:0.5,explain:'শতকরা ফলন = (8.0 / 10.0) × 100% = 80%।'},
 prec:['গরম কাচপাত্র চিমটা দিয়ে ধরুন।','পাতনের সময় ফ্লাস্ক কখনো শুকনো পর্যন্ত গরম করবেন না।','আয়োডিন বাষ্প শ্বাসে নেবেন না — ফিউম হুডে কাজ করুন।'],
 viva:[['কেলাসনে ধীরে ঠান্ডা করা হয় কেন?','ধীরে ঠান্ডা হলে বড় ও বিশুদ্ধ স্ফটিক হয়; দ্রুত ঠান্ডা হলে অশুদ্ধি স্ফটিকে আটকে যায়।'],
  ['ঊর্ধ্বপাতন কোন পদার্থে সম্ভব?','যারা তরল না হয়ে সরাসরি বাষ্প হয় — আয়োডিন, ন্যাপথালিন, অ্যামোনিয়াম ক্লোরাইড, কর্পূর।'],
  ['পাতন ও আংশিক পাতনের পার্থক্য কী?','পাতনে কঠিন-তরল বা স্ফুটনাঙ্কে বড় পার্থক্যের তরল আলাদা হয়; আংশিক পাতনে কাছাকাছি স্ফুটনাঙ্কের তরল মিশ্রণ (যেমন অপরিশোধিত তেল) আলাদা হয়।']]},
{id:'acidic-radical',title:'অম্লীয় মূলক শনাক্তকরণ (Acidic Radicals)',cat:'গুণগত বিশ্লেষণ',
 aim:'অজ্ঞাত লবণে CO3^2-, Cl-, SO4^2-, NO3- ইত্যাদি অম্লীয় মূলক (অ্যানায়ন) পরীক্ষা করে শনাক্ত করা।',
 app:['টেস্টটিউব ও টেস্টটিউব হোল্ডার','স্পিরিট ল্যাম্প/বার্নার','ড্রপার'],
 reag:['লবণের নমুনা','লঘু HCl ও লঘু H2SO4','AgNO3 দ্রবণ','BaCl2 দ্রবণ','গাঢ় H2SO4','FeSO4 স্ফটিক (বলয় পরীক্ষা)','চুনের পানি'],
 steps:['শুকনো লবণে লঘু HCl দিন: বুদবুদসহ গ্যাস বের হলে এবং গ্যাস চুনের পানিকে ঘোলা করলে CO3^2- (কার্বনেট) আছে।',
  'লবণের দ্রবণে লঘু HNO3 দিয়ে অম্লীয় করে AgNO3 দিন: সাদা দইয়ের মতো অধঃক্ষেপ (AgCl) হলে Cl- আছে।',
  'দ্রবণে লঘু HCl দিয়ে অম্লীয় করে BaCl2 দিন: সাদা অধঃক্ষেপ (BaSO4) যা অম্লে অদ্রবণীয় হলে SO4^2- আছে।',
  'বলয় পরীক্ষা (ring test): দ্রবণে সদ্য তৈরি FeSO4 দ্রবণ মিশিয়ে টেস্টটিউবের গা বেয়ে ধীরে গাঢ় H2SO4 ঢালুন — সংযোগস্থলে বাদামি বলয় হলে NO3- আছে।',
  'প্রতিটি পরীক্ষার পর্যবেক্ষণ ও সিদ্ধান্ত ছক আকারে খাতায় লিখুন।'],
 obs:['কার্বনেট: CO2 বুদবুদ, চুনের পানি ঘোলা।','ক্লোরাইড: সাদা AgCl অধঃক্ষেপ।','সালফেট: অম্লে অদ্রবণীয় সাদা BaSO4।','নাইট্রেট: বাদামি বলয়।'],
 result:'পরীক্ষার পর্যবেক্ষণ থেকে অজ্ঞাত লবণের অম্লীয় মূলক (CO3^2-/Cl-/SO4^2-/NO3-) শনাক্ত হলো।',
 calc:{q:'0.010 mol কার্বনেট লবণে অতিরিক্ত অম্ল দিলে STP-তে কত mL CO2 গ্যাস পাওয়া যাবে? (1 mol গ্যাস = 22400 mL)',a:224,unit:'mL',tol:2,explain:'1 mol CO3^2- থেকে 1 mol CO2 হয়। 0.010 × 22400 = 224 mL।'},
 prec:['গাঢ় H2SO4 অত্যন্ত ক্ষয়কারী — বলয় পরীক্ষায় টেস্টটিউব ঠান্ডা পানিতে রেখে ধীরে ঢালুন, নাড়াবেন না।','AgNO3 ত্বকে কালো দাগ ফেলে — গ্লাভস পরুন।'],
 viva:[['AgCl অধঃক্ষেপ NH4OH-এ দ্রবীভূত হয় কেন?','জটিল আয়ন [Ag(NH3)2]+ তৈরি হয় বলে।'],
  ['BaSO4 পরীক্ষার আগে দ্রবণ অম্লীয় করা হয় কেন?','কার্বনেট থাকলে BaCO3-ও সাদা অধঃক্ষেপ দিত; অম্লে BaCO3 দ্রবীভূত হয় কিন্তু BaSO4 হয় না — ভুল সিদ্ধান্ত এড়ানো যায়।'],
  ['বলয় পরীক্ষায় বাদামি বলয়টি কী?','[Fe(NO)]SO4 জটিল যৌগ।']]},
{id:'basic-radical',title:'ক্ষারীয় মূলক শনাক্তকরণ (Basic Radicals)',cat:'গুণগত বিশ্লেষণ',
 aim:'অজ্ঞাত লবণে NH4+, Cu2+, Fe3+, Zn2+, Ca2+, Pb2+ ইত্যাদি ক্ষারীয় মূলক (ক্যাটায়ন) শনাক্ত করা।',
 app:['টেস্টটিউব','ড্রপার','বার্নার'],
 reag:['লবণের দ্রবণ','NaOH দ্রবণ','NH4OH দ্রবণ','K4[Fe(CN)6] দ্রবণ','KSCN দ্রবণ'],
 steps:['লবণে NaOH দিয়ে গরম করুন: ঝাঁঝালো NH3 গ্যাস (ভেজা লাল লিটমাস নীল) বের হলে NH4+ আছে।',
  'দ্রবণে NaOH ফোঁটা ফোঁটা দিন: হালকা নীল অধঃক্ষেপ Cu2+; লালচে-বাদামি Fe3+; সাদা অধঃক্ষেপ যা অতিরিক্ত NaOH-এ দ্রবীভূত হয় Zn2+ বা Pb2+।',
  'আলাদা অংশে অতিরিক্ত NH4OH দিন: গাঢ় নীল দ্রবণ Cu2+ নিশ্চিত করে; সাদা অধঃক্ষেপ দ্রবীভূত হলে Zn2+, না হলে Pb2+।',
  'নিশ্চিতকরণ: Fe3+ এর জন্য KSCN (রক্ত-লাল) বা K4[Fe(CN)6] (প্রুশিয়ান ব্লু); Cu2+ এর জন্য K4[Fe(CN)6] (চকলেট-বাদামি অধঃক্ষেপ)।',
  'Ca2+ সন্দেহ হলে শিখা পরীক্ষা করুন (ইট-লাল শিখা)। পর্যবেক্ষণ ছকে সাজিয়ে সিদ্ধান্ত লিখুন।'],
 obs:['NH4+: NH3 গ্যাস।','Cu2+: নীল অধঃক্ষেপ, অতিরিক্ত NH4OH-এ গাঢ় নীল।','Fe3+: লালচে-বাদামি অধঃক্ষেপ, KSCN-এ রক্ত-লাল।','Zn2+/Pb2+: সাদা অধঃক্ষেপ, অতিরিক্ত NaOH-এ দ্রবণীয়।'],
 result:'NaOH/NH4OH ও নিশ্চিতকরণ পরীক্ষা থেকে অজ্ঞাত লবণের ক্ষারীয় মূলক শনাক্ত হলো।',
 calc:{q:'20 mL 0.10 mol/L NaOH দ্রবণে কত mmol NaOH আছে?',a:2,unit:'mmol',tol:0.05,explain:'মোল = 0.10 × 0.020 = 0.0020 mol = 2.0 mmol।'},
 prec:['NH3 গ্যাসের গন্ধ সরাসরি শুঁকবেন না — লিটমাস দিয়ে পরীক্ষা করুন।','লেড লবণ বিষাক্ত — হাত ধুয়ে নিন, বর্জ্য নির্দিষ্ট পাত্রে ফেলুন।'],
 viva:[['Zn(OH)2 ও Pb(OH)2-কে উভধর্মী বলা হয় কেন?','এরা অম্ল ও অতিরিক্ত ক্ষার — দুটোতেই দ্রবীভূত হয়।'],
  ['Cu2+ এর সঙ্গে অতিরিক্ত NH4OH-এ গাঢ় নীল রঙ কেন হয়?','[Cu(NH3)4]2+ জটিল আয়ন তৈরি হয়।'],
  ['Fe2+ ও Fe3+ KSCN দিয়ে আলাদা করা যায় কি?','হ্যাঁ — শুধু Fe3+ রক্ত-লাল রঙ দেয়, Fe2+ দেয় না।']]},
{id:'flame-test',title:'শিখা পরীক্ষা (Flame Tests)',cat:'গুণগত বিশ্লেষণ',
 aim:'বিভিন্ন ধাতব আয়নের শিখার বৈশিষ্ট্যপূর্ণ রঙ দেখে Na+, K+, Ca2+, Cu2+, Ba2+ শনাক্ত করা।',
 app:['নিক্রোম/প্লাটিনাম তার','বার্নার (নীল শিখা)','ঘড়ি কাচ (watch glass)','কোবাল্ট নীল কাচ'],
 reag:['গাঢ় HCl (তার পরিষ্কারে)','NaCl, KCl, CaCl2, CuSO4, BaCl2 নমুনা'],
 steps:['নিক্রোম তার গাঢ় HCl-এ ডুবিয়ে শিখায় ধরে পরিষ্কার করুন — যতক্ষণ না শিখায় কোনো রঙ আসে।',
  'তার আবার HCl-এ ডুবিয়ে নমুনা লবণে ছোঁয়ান, তারপর শিখার কিনারায় ধরুন।',
  'রঙ লক্ষ করুন: Na+ সোনালি-হলুদ, K+ হালকা বেগুনি (লাইলাক), Ca2+ ইট-লাল, Cu2+ সবুজ/নীলাভ-সবুজ, Ba2+ আপেল-সবুজ।',
  'K+ এর বেগুনি রঙ Na+ এর হলুদে ঢাকা পড়লে কোবাল্ট নীল কাচ দিয়ে দেখুন — হলুদ আটকে বেগুনি দেখা যাবে।',
  'প্রতিটি নমুনার আগে তার আবার পরিষ্কার করুন, নইলে আগের রঙ থেকে যাবে।'],
 obs:['Na+: উজ্জ্বল সোনালি-হলুদ শিখা।','K+: লাইলাক (হালকা বেগুনি)।','Ca2+: ইট-লাল।','Cu2+: সবুজ।','Ba2+: আপেল-সবুজ।'],
 result:'শিখার রঙ দেখে Na+, K+, Ca2+, Cu2+ ও Ba2+ আলাদা করা গেল; কোবাল্ট কাচে K+ নিশ্চিত হলো।',
 calc:{q:'সোডিয়ামের হলুদ শিখার তরঙ্গদৈর্ঘ্য প্রায় কত nm? (সোডিয়াম বাষ্প বাতির পরিচিত মান)',a:589,unit:'nm',tol:3,explain:'সোডিয়ামের D-রেখা প্রায় 589 nm — তাই সোনালি-হলুদ আলো।'},
 prec:['গাঢ় HCl ক্ষয়কারী — সাবধানে ব্যবহার করুন।','গরম তার টেবিলে রাখবেন না; তারের হাতল ধরুন।'],
 viva:[['শিখায় রঙ আসে কেন?','তাপে ইলেকট্রন উচ্চ শক্তিস্তরে উঠে আবার নেমে আসার সময় নির্দিষ্ট তরঙ্গদৈর্ঘ্যের আলো বিকিরণ করে।'],
  ['তার HCl দিয়ে পরিষ্কার করা হয় কেন?','ধাতব ক্লোরাইড উদ্বায়ী — সহজে বাষ্প হয়ে শিখায় রঙ দেয়; আগের নমুনার অবশেষও দূর হয়।'],
  ['কোবাল্ট নীল কাচের কাজ কী?','সোডিয়ামের হলুদ আলো শোষণ করে পটাশিয়ামের বেগুনি রঙ দেখতে সাহায্য করে।']]},
{id:'density',title:'ঘনত্ব পরিমাপ (Density Measurement)',cat:'ভৌত রসায়ন',
 aim:'নিয়মিত/অনিয়মিত কঠিন ও তরলের ঘনত্ব মেপে পদার্থ শনাক্ত করা এবং পরিমাপের নির্ভুলতা বোঝা।',
 app:['ওজন যন্ত্র','মাপন চোঙ (measuring cylinder)','পিকনোমিটার/ঘনত্ব বোতল','স্কেল/ভার্নিয়ার ক্যালিপার্স'],
 reag:['অজ্ঞাত ধাতব টুকরো','অজ্ঞাত তরল','পাতিত পানি'],
 steps:['শুকনো ধাতব টুকরোটির ভর ওজন যন্ত্রে মাপুন (m)।',
  'মাপন চোঙে নির্দিষ্ট আয়তন পানি নিয়ে পাঠ নিন (V1)। টুকরোটি সাবধানে ডুবিয়ে নতুন পাঠ নিন (V2)। আয়তন V = V2 − V1।',
  'ঘনত্ব ρ = m / V হিসাব করুন এবং পরিচিত ধাতুর ঘনত্বের সঙ্গে মিলিয়ে পদার্থ শনাক্ত করুন।',
  'তরলের জন্য: খালি পিকনোমিটারের ভর, পানিসহ ভর ও তরলসহ ভর মেপে আপেক্ষিক ঘনত্ব বের করুন।',
  'পরিমাপ অন্তত তিনবার করে গড় নিন; তাপমাত্রা লিখে রাখুন।'],
 obs:['পানিতে ডোবালে পানির স্তর বেড়ে যায় — বেড়ে যাওয়া আয়তনই বস্তুর আয়তন।','অ্যালুমিনিয়ামের ঘনত্ব প্রায় 2.7 g/cm3, লোহার প্রায় 7.9 g/cm3।'],
 result:'ভর ও আয়তন মেপে ঘনত্ব বের হলো এবং পরিচিত মানের সঙ্গে মিলিয়ে পদার্থ শনাক্ত হলো।',
 calc:{q:'একটি ধাতব টুকরোর ভর 27.0 g এবং পানি অপসারণে আয়তন 10.0 cm3 হলে ঘনত্ব কত g/cm3?',a:2.7,unit:'g/cm3',tol:0.05,explain:'ρ = m/V = 27.0 / 10.0 = 2.7 g/cm3 — ধাতুটি অ্যালুমিনিয়াম।'},
 prec:['কাচের চোঙে ধাতব টুকরো ফেলবেন না — সুতো দিয়ে ধীরে নামান।','পাঠ নেওয়ার সময় মেনিসকাসের নিচের অংশ চোখের সমতলে রাখুন।'],
 viva:[['ঘনত্ব তাপমাত্রার উপর নির্ভর করে কেন?','তাপে আয়তন বাড়ে (প্রসারণ) কিন্তু ভর একই থাকে, তাই ঘনত্ব কমে।'],
  ['আপেক্ষিক ঘনত্বের একক নেই কেন?','এটি দুটি ঘনত্বের অনুপাত — একক কাটাকাটি হয়ে যায়।'],
  ['পানিতে ভাসে এমন বস্তুর আয়তন কীভাবে মাপবেন?','জ্ঞাত ভরের সিঙ্কার (ডুবুরি) বেঁধে পুরোপুরি ডুবিয়ে অপসারিত পানির আয়তন থেকে সিঙ্কারের আয়তন বাদ দিন।']]},
{id:'nacl-purification',title:'সোডিয়াম ক্লোরাইড বিশুদ্ধকরণ',cat:'প্রস্তুতি',
 aim:'অশুদ্ধ (রক সল্ট/বাজারের লবণ) থেকে বিশুদ্ধ NaCl স্ফটিক তৈরি করা — দ্রবীভূতকরণ, পরিস্রাবণ ও কেলাসনের অনুশীলন।',
 app:['বিকার','ফানেল ও ফিল্টার কাগজ','বাষ্পীভবন পাত্র','বার্নার ও ত্রিপদ স্ট্যান্ড'],
 reag:['অশুদ্ধ লবণ 10 g','পাতিত পানি','(প্রয়োজনে) BaCl2 ও Na2CO3 দ্রবণ — সালফেট/ক্যালসিয়াম অশুদ্ধি দূর করতে'],
 steps:['10 g অশুদ্ধ লবণ প্রায় 40 mL গরম পাতিত পানিতে নাড়তে নাড়তে দ্রবীভূত করুন।',
  'অদ্রবণীয় অশুদ্ধি (বালি, মাটি) পরিস্রাবণ করে আলাদা করুন।',
  'পরিস্রুতে প্রয়োজনে BaCl2 দিয়ে সালফেট অধঃক্ষিপ্ত করুন, তারপর Na2CO3 দিয়ে অতিরিক্ত Ba2+/Ca2+ দূর করে আবার পরিস্রাবণ করুন।',
  'অতিরিক্ত Na2CO3 থাকলে ফোঁটা ফোঁটা লঘু HCl দিয়ে প্রশমিত করুন (বুদবুদ থামা পর্যন্ত), নইলে কার্বনেট অশুদ্ধি থেকে যাবে।',
  'পরিষ্কার দ্রবণ বাষ্পীভবন পাত্রে ধীরে গরম করে ঘন করুন; পৃষ্ঠে স্ফটিকের আস্তরণ দেখা গেলে গরম বন্ধ করে ঠান্ডা হতে দিন।',
  'স্ফটিক পরিস্রাবণ করে আলাদা করুন, সামান্য ঠান্ডা পানি দিয়ে ধুয়ে শুকিয়ে ওজন করুন। ফলন হিসাব করুন।'],
 obs:['পরিস্রাবণে বালি-মাটি আলাদা হয়।','ঘন দ্রবণ ঠান্ডা হলে সাদা ঘনকাকার NaCl স্ফটিক জমে।'],
 result:'অশুদ্ধ লবণ থেকে বিশুদ্ধ সাদা NaCl স্ফটিক পাওয়া গেল; শতকরা ফলন হিসাব হলো।',
 calc:{q:'5.0 g অশুদ্ধ লবণ থেকে 4.5 g বিশুদ্ধ NaCl পাওয়া গেলে শতকরা ফলন কত?',a:90,unit:'%',tol:0.5,explain:'(4.5 / 5.0) × 100% = 90%।'},
 prec:['ফুটন্ত লবণ দ্রবণ ছিটকে আসতে পারে — ধীরে গরম করুন, নাড়তে থাকুন।','শুকনো পর্যন্ত বাষ্পীভূত করবেন না — দ্রবণীয় অশুদ্ধি স্ফটিকে মিশে যাবে।'],
 viva:[['NaCl কেলাসনে ঠান্ডা করে বেশি স্ফটিক পাওয়া যায় না কেন?','NaCl-এর দ্রাব্যতা তাপমাত্রার সঙ্গে প্রায় বদলায় না; তাই বাষ্পীভবন করে ঘন করতে হয়।'],
  ['BaCl2 যোগ করা হয় কেন?','সালফেট অশুদ্ধিকে BaSO4 হিসেবে অধঃক্ষিপ্ত করে দূর করতে।'],
  ['স্ফটিক ঠান্ডা পানি দিয়ে ধোয়া হয় কেন?','গরম পানিতে স্ফটিক বেশি দ্রবীভূত হয়ে ফলন কমবে।']]},
{id:'mohrs-salt',title:'ফেরাস সালফেট ও মোরের লবণ প্রস্তুতি (Mohr\'s Salt)',cat:'প্রস্তুতি',
 aim:'লোহার সঙ্গে লঘু H2SO4-এর বিক্রিয়ায় ফেরাস সালফেট FeSO4·7H2O তৈরি করা এবং তা থেকে অ্যামোনিয়াম সালফেটসহ দ্বৈত লবণ (NH4)2SO4·FeSO4·6H2O (মোরের লবণ) এর হালকা সবুজ স্ফটিক তৈরি করা।',
 app:['বিকার','ফানেল ও ফিল্টার কাগজ','বার্নার','ওজন যন্ত্র'],
 reag:['লোহার গুঁড়া/তারকাঁটা (পরিষ্কার)','লঘু H2SO4','FeSO4·7H2O স্ফটিক (দ্বিতীয় অংশের জন্য)','(NH4)2SO4','পাতিত পানি'],
 steps:['অংশ 1 — ফেরাস সালফেট: বিকারে লঘু H2SO4 নিয়ে ধীরে ধীরে লোহার গুঁড়া যোগ করুন ও হালকা গরম করুন। বুদবুদসহ H2 গ্যাস বের হবে (Fe + H2SO4 -> FeSO4 + H2↑); অতিরিক্ত লোহা থাকা অবস্থায় গরম বন্ধ করুন।',
  'গরম অবস্থায় পরিস্রাবণ করে অতিরিক্ত লোহা আলাদা করুন; হালকা সবুজ পরিস্রুত ঠান্ডা হতে দিন — FeSO4·7H2O-এর হালকা সবুজ স্ফটিক জমবে। স্ফটিক আলাদা করে ফিল্টার কাগজে চেপে শুকান (বেশি গরম/বাতাসে রাখলে বাদামি হয়ে যাবে)।',
  'অংশ 2 — মোরের লবণ: সমমোলার পরিমাণ FeSO4·7H2O ও (NH4)2SO4 আলাদাভাবে অল্প গরম পানিতে দ্রবীভূত করুন।',
  'FeSO4 দ্রবণে কয়েক ফোঁটা লঘু H2SO4 যোগ করুন — Fe2+ যেন Fe3+-এ জারিত না হয়।',
  'দুটি গরম দ্রবণ মিশিয়ে প্রয়োজনে গরম অবস্থায় পরিস্রাবণ করুন।',
  'দ্রবণ ধীরে ঠান্ডা হতে দিন (নাড়াবেন না) — হালকা সবুজ স্ফটিক জমবে।',
  'স্ফটিক পরিস্রাবণ করে সামান্য ঠান্ডা পানি/অ্যালকোহল দিয়ে ধুয়ে ফিল্টার কাগজে চেপে শুকান, ওজন করুন।'],
 obs:['লোহা + লঘু H2SO4-এ H2 বুদবুদ ও হালকা সবুজ দ্রবণ হয়; ঠান্ডা হলে FeSO4·7H2O স্ফটিক জমে।','হালকা সবুজ, স্বচ্ছ মোরের লবণের স্ফটিক পাওয়া যায়।','মোরের লবণ সাধারণ FeSO4-এর চেয়ে বাতাসে অনেক বেশি স্থিতিশীল।'],
 result:'হালকা সবুজ FeSO4·7H2O এবং মোরের লবণ (NH4)2SO4·FeSO4·6H2O-এর স্ফটিক পাওয়া গেল।',
 calc:{q:'250 mL 0.10 mol/L মোরের লবণের দ্রবণ বানাতে কত g লবণ লাগবে? (মোলার ভর 392 g/mol)',a:9.8,unit:'g',tol:0.1,explain:'ভর = 0.10 × 0.250 × 392 = 9.8 g।'},
 prec:['দ্রবণ বেশি গরম/ফোটাবেন না — Fe2+ জারিত হয়ে বাদামি হয়ে যাবে।','অম্ল যোগ করা জরুরি, নইলে আর্দ্রবিশ্লেষণে Fe(OH)3 অধঃক্ষেপ পড়বে।'],
 viva:[['মোরের লবণকে দ্বৈত লবণ (double salt) বলা হয় কেন?','দুটি সরল লবণ নির্দিষ্ট অনুপাতে কেলাসিত হয় এবং দ্রবণে সব আয়ন (NH4+, Fe2+, SO4^2-) আলাদাভাবে পরীক্ষা করা যায়।'],
  ['টাইট্রেশনে প্রমাণ দ্রবণ হিসেবে মোরের লবণ জনপ্রিয় কেন?','বাতাসে স্থিতিশীল, স্ফটিক বিশুদ্ধ পাওয়া যায় এবং ওজন করে সরাসরি প্রমাণ দ্রবণ বানানো যায় (প্রাথমিক প্রমাণ পদার্থ)।'],
  ['লঘু H2SO4 যোগ করা হয় কেন?','Fe2+-এর জারণ ও আর্দ্রবিশ্লেষণ রোধ করতে।'],
  ['FeSO4 স্ফটিক বাতাসে বাদামি হয় কেন?','Fe2+ বাতাসের অক্সিজেনে জারিত হয়ে Fe3+ যৌগ (বাদামি) তৈরি করে; তাই মোরের লবণ বেশি স্থিতিশীল।']]}
];

labPracticals.push(
{id:'potash-alum',title:'পটাশ অ্যালাম প্রস্তুতি',cat:'প্রস্তুতি',
 aim:'পটাশিয়াম সালফেট ও অ্যালুমিনিয়াম সালফেট থেকে KAl(SO4)2·12H2O (পটাশ অ্যালাম)-এর বর্ণহীন অষ্টতলকীয় স্ফটিক তৈরি করা।',
 app:['বিকার','ফানেল ও ফিল্টার কাগজ','বার্নার'],
 reag:['K2SO4','Al2(SO4)3 (বা পটাশিয়াম/অ্যালুমিনিয়াম লবণের সমমোলার দ্রবণ)','লঘু H2SO4 কয়েক ফোঁটা','পাতিত পানি'],
 steps:['সমমোলার K2SO4 ও Al2(SO4)3 আলাদাভাবে গরম পানিতে দ্রবীভূত করুন; Al2(SO4)3 দ্রবণে কয়েক ফোঁটা লঘু H2SO4 দিন।',
  'দুটি গরম দ্রবণ মিশিয়ে ঘন করুন, প্রয়োজনে গরম পরিস্রাবণ করুন।',
  'দ্রবণ নাড়া না দিয়ে ধীরে ঠান্ডা হতে দিন — বর্ণহীন অষ্টতলকীয় (octahedral) স্ফটিক জমবে।',
  'স্ফটিক পরিস্রাবণ করে ঠান্ডা পানি দিয়ে ধুয়ে শুকান ও ওজন করুন।'],
 obs:['বর্ণহীন, স্বচ্ছ অষ্টতলকীয় স্ফটিক পাওয়া যায়।','অ্যালামের দ্রবণ অম্লীয় (আর্দ্রবিশ্লেষণ)।'],
 result:'বর্ণহীন অষ্টতলকীয় পটাশ অ্যালাম KAl(SO4)2·12H2O স্ফটিক পাওয়া গেল।',
 calc:{q:'0.010 mol পটাশ অ্যালাম (মোলার ভর 474 g/mol) এর ভর কত g?',a:4.74,unit:'g',tol:0.05,explain:'ভর = 0.010 × 474 = 4.74 g।'},
 prec:['দ্রবণ দ্রুত ঠান্ডা করলে ছোট ও অশুদ্ধ স্ফটিক হবে — ধীরে ঠান্ডা করুন।'],
 viva:[['অ্যালাম কী ধরনের লবণ?','দ্বৈত লবণ — সাধারণ সংকেত MAl(SO4)2·12H2O, যেখানে M একযোজী ধাতু (K+, Na+, NH4+)।'],
  ['পানি বিশুদ্ধকরণে অ্যালাম ব্যবহার হয় কেন?','আর্দ্রবিশ্লেষণে তৈরি Al(OH)3 ভাসমান অশুদ্ধিকে জমাট বাঁধিয়ে (coagulation) থিতিয়ে দেয়।'],
  ['অ্যালামের দ্রবণ অম্লীয় কেন?','Al3+ আয়নের আর্দ্রবিশ্লেষণে H+ তৈরি হয়।']]},
{id:'chrome-alum',title:'ক্রোম অ্যালাম প্রস্তুতি',cat:'প্রস্তুতি',
 aim:'K2Cr2O7-কে বিজারিত করে Cr3+ বানিয়ে KCr(SO4)2·12H2O (ক্রোম অ্যালাম)-এর বেগুনি স্ফটিক তৈরি করা।',
 app:['বিকার','বরফ-পানির বাথ','ফানেল ও ফিল্টার কাগজ'],
 reag:['K2Cr2O7','গাঢ়/লঘু H2SO4','ইথানল (বিজারক)','পাতিত পানি'],
 steps:['K2Cr2O7 পানিতে দ্রবীভূত করে সাবধানে H2SO4 যোগ করুন (কমলা দ্রবণ)।',
  'বিকার বরফ-পানিতে বসিয়ে ফোঁটা ফোঁটা ইথানল যোগ করুন ও নাড়ুন — রঙ কমলা থেকে সবুজ/বেগুনি হবে (Cr6+ → Cr3+), তাপ বের হবে বলে ধীরে যোগ করুন।',
  'মিশ্রণ ঠান্ডা জায়গায় রেখে দিন — গাঢ় বেগুনি স্ফটিক ধীরে জমবে।',
  'স্ফটিক পরিস্রাবণ করে সামান্য ঠান্ডা পানি দিয়ে ধুয়ে শুকান।'],
 obs:['রঙের পরিবর্তন: কমলা → সবুজ → বেগুনি স্ফটিক।','ক্রোম অ্যালামের স্ফটিক গাঢ় বেগুনি, দ্রবণ বেগুনি/সবুজাভ হতে পারে।'],
 result:'গাঢ় বেগুনি ক্রোম অ্যালাম KCr(SO4)2·12H2O স্ফটিক পাওয়া গেল; রঙ বদলে Cr6+ → Cr3+ বিজারণ বোঝা গেল।',
 calc:{q:'0.020 mol ক্রোম অ্যালাম (মোলার ভর প্রায় 499 g/mol) এর ভর প্রায় কত g?',a:9.99,unit:'g',tol:0.2,explain:'ভর = 0.020 × 499 ≈ 9.98 g ≈ 10.0 g।'},
 prec:['K2Cr2O7 বিষাক্ত ও কার্সিনোজেনিক — গ্লাভস পরুন, ধুলো শ্বাসে নেবেন না, বর্জ্য আলাদা পাত্রে ফেলুন।','ইথানল দাহ্য এবং বিক্রিয়ায় তাপ বের হয় — শিখা থেকে দূরে, বরফ-বাথে ধীরে যোগ করুন।'],
 viva:[['ইথানলের ভূমিকা কী?','বিজারক — Cr6+ কে Cr3+-এ বিজারিত করে, নিজে অ্যাসিটালডিহাইড/অ্যাসিটিক অ্যাসিডে জারিত হয়।'],
  ['দ্রবণ গরম করলে বেগুনি রঙ সবুজ হয় কেন?','Cr3+-এর জটিল আয়নে পানির বদলে সালফেট যুক্ত হয়ে সবুজ জটিল আয়ন তৈরি হয়।'],
  ['ক্রোম অ্যালামের ব্যবহার কী?','চামড়া ট্যানিং (chrome tanning) ও মর্ডান্ট হিসেবে।']]},
{id:'sodium-carbonate',title:'সোডিয়াম কার্বনেট প্রস্তুতি',cat:'প্রস্তুতি',
 aim:'সোডিয়াম বাইকার্বনেটকে তাপ দিয়ে বিয়োজিত করে সোডিয়াম কার্বনেট (Na2CO3) তৈরি ও শনাক্ত করা।',
 app:['ক্রুসিবল/বাষ্পীভবন পাত্র','বার্নার','ত্রিপদ স্ট্যান্ড ও তারজালি','ওজন যন্ত্র'],
 reag:['NaHCO3 (বেকিং সোডা) 8.4 g','লঘু HCl (পরীক্ষার জন্য)','চুনের পানি'],
 steps:['8.4 g NaHCO3 ওজন করে ক্রুসিবলে নিন।',
  'ধীরে গরম করুন — পানির বাষ্প ও CO2 গ্যাস বের হবে; গ্যাস চুনের পানিতে দিলে তা ঘোলা হবে।',
  'ভর স্থির না হওয়া পর্যন্ত (প্রায় 30 মিনিট) গরম করে ঠান্ডা করুন ও ওজন করুন।',
  'উৎপাদে লঘু HCl দিলে বুদবুদ (CO2) ওঠে — কার্বনেট উপস্থিত। ভর কমা থেকে হিসাব মিলিয়ে দেখুন।'],
 obs:['গরম করলে গ্যাস বের হয়, সাদা গুঁড়া (Na2CO3) থেকে যায়।','ভর প্রায় 8.4 g থেকে 5.3 g-এ নেমে আসে।'],
 result:'NaHCO3 তাপে বিয়োজিত হয়ে Na2CO3 দিল; ভর কমা তাত্ত্বিক হিসাবের সঙ্গে মিলল।',
 calc:{q:'8.4 g NaHCO3 (মোলার ভর 84) সম্পূর্ণ বিয়োজিত হলে কত g Na2CO3 (মোলার ভর 106) পাওয়া যাবে? (2NaHCO3 -> Na2CO3 + H2O + CO2)',a:5.3,unit:'g',tol:0.1,explain:'2 × 84 = 168 g NaHCO3 থেকে 106 g Na2CO3। 8.4 g থেকে 106 × 8.4 / 168 = 5.3 g।'},
 prec:['গরম ক্রুসিবল চিমটা দিয়ে ধরুন, ঠান্ডা না হলে ওজন করবেন না।'],
 viva:[['শিল্পে Na2CO3 কীভাবে তৈরি হয়?','সলভে (অ্যামোনিয়া-সোডা) পদ্ধতিতে — NaCl দ্রবণে NH3 ও CO2 দিয়ে NaHCO3 অধঃক্ষিপ্ত করে তাপে বিয়োজিত করা হয়।'],
  ['Na2CO3 ও NaHCO3 আলাদা করবেন কীভাবে?','গরম করলে NaHCO3 বিয়োজিত হয়ে CO2 দেয়, Na2CO3 দেয় না; অথবা ফেনলফথ্যালিনে Na2CO3 গোলাপি, NaHCO3 প্রায় বর্ণহীন।'],
  ['ওয়াশিং সোডা কী?','Na2CO3·10H2O — স্ফটিক পানিযুক্ত সোডিয়াম কার্বনেট।']]},
{id:'crystal-systems',title:'সাতটি স্ফটিক পদ্ধতি (Seven Crystal Systems)',cat:'কঠিন অবস্থা',
 aim:'স্ফটিকের সাতটি পদ্ধতি — ঘনকীয়, চতুর্ভুজীয়, অর্থোরম্বিক, মনোক্লিনিক, ট্রাইক্লিনিক, ষড়ভুজীয় ও রম্বোহেড্রাল — অক্ষের দৈর্ঘ্য ও কোণ দিয়ে চেনা।',
 app:['বিভিন্ন স্ফটিকের মডেল/নমুনা (NaCl, CuSO4·5H2O, K2Cr2O7, চিনি)','আতশ কাচ','স্কেল ও কোণমাপক'],
 reag:['NaCl স্ফটিক','CuSO4·5H2O স্ফটিক','K2Cr2O7 স্ফটিক','মোরের লবণের স্ফটিক'],
 steps:['প্রতিটি স্ফটিকের আকৃতি, পৃষ্ঠ (face) ও কিনারা পর্যবেক্ষণ করুন; স্কেচ আঁকুন।',
  'ঘনকীয় (cubic): a = b = c, সব কোণ 90° — যেমন NaCl।',
  'চতুর্ভুজীয় (tetragonal): a = b ≠ c, সব কোণ 90°। অর্থোরম্বিক: a ≠ b ≠ c, সব কোণ 90° — যেমন KNO3, মোরের লবণ।',
  'মনোক্লিনিক: a ≠ b ≠ c, দুটি কোণ 90°, একটি নয় — যেমন CuSO4·5H2O, জিপসাম। ট্রাইক্লিনিক: সব বাহু ও কোণ অসমান — যেমন K2Cr2O7।',
  'ষড়ভুজীয় (hexagonal): a = b ≠ c, কোণ 90°, 90°, 120° — যেমন বরফ, ZnO। রম্বোহেড্রাল (trigonal): a = b = c, সব কোণ সমান কিন্তু 90° নয় — যেমন ক্যালসাইট CaCO3।',
  'প্রতিটি নমুনা কোন পদ্ধতির, যুক্তিসহ ছকে লিখুন।'],
 obs:['NaCl: ঘনক আকৃতি।','CuSO4·5H2O: তির্যক (মনোক্লিনিক) স্ফটিক।','K2Cr2O7: ট্রাইক্লিনিক কমলা স্ফটিক।'],
 result:'সাতটি স্ফটিক পদ্ধতি অক্ষের দৈর্ঘ্য ও কোণ দিয়ে আলাদা করা গেল; নমুনাগুলো শ্রেণিবদ্ধ হলো।',
 calc:{q:'স্ফটিক পদ্ধতি মোট কয়টি?',a:7,unit:'টি',tol:0,explain:'ঘনকীয়, চতুর্ভুজীয়, অর্থোরম্বিক, মনোক্লিনিক, ট্রাইক্লিনিক, ষড়ভুজীয় ও রম্বোহেড্রাল — মোট 7টি।'},
 prec:['K2Cr2O7 স্ফটিক বিষাক্ত — হাতে ধরার পর হাত ধুয়ে নিন।','স্ফটিক ভাঙবেন না; আতশ কাচ দিয়ে দেখুন।'],
 viva:[['একক কোষ (unit cell) কী?','স্ফটিক জালিকার ক্ষুদ্রতম পুনরাবৃত্ত একক, যা সবদিকে পুনরাবৃত্ত হলে পুরো স্ফটিক গঠিত হয়।'],
  ['NaCl কোন পদ্ধতির স্ফটিক?','ঘনকীয় (cubic), সমন্বয় সংখ্যা 6:6।'],
  ['স্ফটিক ও নিরাকার (amorphous) কঠিনের পার্থক্য কী?','স্ফটিকে কণা নিয়মিত সাজানো ও নির্দিষ্ট গলনাঙ্ক থাকে; নিরাকারে (কাচ) অনিয়মিত সজ্জা ও নির্দিষ্ট গলনাঙ্ক নেই।']]},
{id:'le-chatelier',title:'লা শাতালিয়ের নীতি ও সাম্যাবস্থা',cat:'ভৌত রসায়ন',
 aim:'ঘনমাত্রা, তাপমাত্রা ও চাপ বদলালে সাম্যাবস্থা কোন দিকে সরে — Fe3+ + SCN- ⇌ [Fe(SCN)]2+ ও NO2/N2O4 পদ্ধতিতে পর্যবেক্ষণ করা।',
 app:['টেস্টটিউব','বরফ-পানি ও গরম পানির বাথ','ড্রপার'],
 reag:['FeCl3 দ্রবণ','KSCN দ্রবণ','NO2/N2O4 সিল করা নল (শিক্ষকের তত্ত্বাবধানে)'],
 steps:['FeCl3 ও KSCN মিশিয়ে হালকা লাল সাম্য মিশ্রণ তৈরি করুন; তিনটি টেস্টটিউবে ভাগ করুন।',
  'প্রথমটিতে কয়েক ফোঁটা FeCl3 যোগ করুন — রঙ গাঢ় লাল হবে (সাম্য ডানদিকে সরেছে)।',
  'দ্বিতীয়টিতে KSCN যোগ করুন — রঙ আরও গাঢ় হবে। তৃতীয়টিতে পানি যোগ করে লঘু করুন — রঙ হালকা হবে।',
  'NO2 (বাদামি) ⇌ N2O4 (বর্ণহীন) নলটি বরফ-পানিতে রাখুন — রঙ হালকা হবে; গরম পানিতে রাখুন — রঙ গাঢ় বাদামি হবে।',
  'প্রতিটি পরিবর্তন লা শাতালিয়ের নীতি দিয়ে ব্যাখ্যা করে খাতায় লিখুন।'],
 obs:['বিক্রিয়ক বাড়ালে উৎপাদের দিকে সাম্য সরে, লাল রঙ গাঢ় হয়।','ঠান্ডায় NO2 মিশ্রণ হালকা (N2O4 বেশি), গরমে গাঢ় বাদামি (NO2 বেশি)।'],
 result:'ঘনমাত্রা ও তাপমাত্রা বদলালে সাম্য কোন দিকে সরে, রঙ বদলে তা দেখা গেল এবং লা শাতালিয়ের নীতি দিয়ে ব্যাখ্যা হলো।',
 calc:{q:'সাম্যাবস্থায় [উৎপাদ] = 0.40 mol/L এবং [বিক্রিয়ক] = 0.10 mol/L হলে সরল বিক্রিয়া A ⇌ B এর Kc কত?',a:4,unit:'(এককহীন)',tol:0.05,explain:'Kc = [B]/[A] = 0.40 / 0.10 = 4.0।'},
 prec:['NO2 বিষাক্ত গ্যাস — সিল করা নল খুলবেন না, শিক্ষকের তত্ত্বাবধানে দেখুন।','FeCl3 ত্বকে দাগ ফেলে — সাবধানে ব্যবহার করুন।'],
 viva:[['লা শাতালিয়ের নীতি কী?','সাম্যাবস্থায় বাইরে থেকে শর্ত বদলালে পদ্ধতি সেই পরিবর্তনকে প্রশমিত করার দিকে সরে যায়।'],
  ['প্রভাবক (catalyst) সাম্যাবস্থার অবস্থান বদলায় কি?','না — প্রভাবক শুধু সাম্যে পৌঁছানোর গতি বাড়ায়, Kc বা সাম্যের সংযুতি বদলায় না।'],
  ['তাপোৎপাদী বিক্রিয়ায় তাপমাত্রা বাড়ালে Kc কী হয়?','Kc কমে — সাম্য বিক্রিয়কের দিকে সরে।']]},
{id:'calorimetry',title:'ক্যালোরিমিতি: প্রশমন তাপ নির্ণয়',cat:'ভৌত রসায়ন',
 aim:'শক্তিশালী অম্ল ও ক্ষারের প্রশমন তাপ (enthalpy of neutralisation) ক্যালোরিমিটার দিয়ে মাপা।',
 app:['পলিস্টাইরিন কাপ/ক্যালোরিমিটার ও ঢাকনা','থার্মোমিটার (0.1°C পর্যন্ত)','মাপন চোঙ','কাচের রড'],
 reag:['1.0 mol/L HCl 50 mL','1.0 mol/L NaOH 50 mL'],
 steps:['ক্যালোরিমিটারে 50 mL HCl নিয়ে প্রাথমিক তাপমাত্রা মাপুন (T1)।',
  'আলাদা পাত্রে 50 mL NaOH-এর তাপমাত্রা মাপুন; দুটি কাছাকাছি হলে গড় নিন।',
  'NaOH দ্রুত HCl-এ ঢেলে ঢাকনা লাগিয়ে নাড়ুন এবং সর্বোচ্চ তাপমাত্রা লিখুন (T2)।',
  'ΔT = T2 − T1 বের করুন। মোট ভর প্রায় 100 g ধরে q = mcΔT (c = 4.18 J/g°C) হিসাব করুন।',
  'মোল সংখ্যা (0.050 mol পানি তৈরি) দিয়ে ভাগ করে প্রতি মোলে প্রশমন তাপ (kJ/mol) বের করুন; সাহিত্য মান −57.3 kJ/mol-এর সঙ্গে তুলনা করুন।'],
 obs:['মিশ্রণের তাপমাত্রা প্রায় 6–7°C বেড়ে যায়।','শক্তিশালী অম্ল-ক্ষারের প্রশমন তাপ প্রায় −57 kJ/mol।'],
 result:'প্রশমন তাপের পরীক্ষামূলক মান পাওয়া গেল এবং সাহিত্য মান −57.3 kJ/mol-এর সঙ্গে তুলনা হলো।',
 calc:{q:'100 g দ্রবণের তাপমাত্রা 5.0°C বাড়লে শোষিত তাপ q = mcΔT কত J? (c = 4.18 J/g°C)',a:2090,unit:'J',tol:10,explain:'q = 100 × 4.18 × 5.0 = 2090 J = 2.09 kJ।'},
 prec:['থার্মোমিটার দিয়ে নাড়বেন না — ভেঙে যেতে পারে।','ঢাকনা ব্যবহার করুন, নইলে তাপ বেরিয়ে গিয়ে মান কম আসবে।'],
 viva:[['দুর্বল অম্লের প্রশমন তাপ কম হয় কেন?','দুর্বল অম্লের আয়নীকরণে কিছু তাপ ব্যয় হয়, তাই মোট নির্গত তাপ কম।'],
  ['পরীক্ষায় পাওয়া মান সাহিত্য মানের চেয়ে কম হয় কেন?','কাপ ও পরিবেশে তাপ হারায়, থার্মোমিটার/কাপও তাপ শোষণ করে।'],
  ['প্রশমন তাপের সংজ্ঞা কী?','1 mol পানি তৈরি হতে অম্ল ও ক্ষারের বিক্রিয়ায় নির্গত তাপ।']]},
{id:'functional-groups',title:'জৈব কার্যকরী মূলক শনাক্তকরণ',cat:'জৈব রসায়ন',
 aim:'অ্যালকোহল, কার্বক্সিলিক অ্যাসিড, অ্যালডিহাইড/কিটোন ও ফেনল — কার্যকরী মূলকের বৈশিষ্ট্যপূর্ণ পরীক্ষা শেখা।',
 app:['টেস্টটিউব','পানির বাথ (water bath)','ড্রপার'],
 reag:['ইথানল','অ্যাসিটিক অ্যাসিড','অ্যাসিটালডিহাইড/গ্লুকোজ দ্রবণ','ফেনল দ্রবণ','NaHCO3 দ্রবণ','বেনেডিক্ট দ্রবণ','FeCl3 দ্রবণ','সোডিয়াম ধাতু (শিক্ষকের তত্ত্বাবধানে)'],
 steps:['কার্বক্সিলিক অ্যাসিড: নমুনায় NaHCO3 দিন — বুদবুদসহ CO2 বের হলে –COOH মূলক আছে (ফেনল এই পরীক্ষা দেয় না)।',
  'অ্যালকোহল: শুকনো ইথানলে ছোট সোডিয়াম টুকরো দিলে H2 বুদবুদ ওঠে (শিক্ষকের তত্ত্বাবধানে)।',
  'অ্যালডিহাইড/বিজারক শর্করা: বেনেডিক্ট দ্রবণসহ পানির বাথে গরম করুন — ইট-লাল অধঃক্ষেপ (Cu2O) হলে বিজারক মূলক আছে।',
  'ফেনল: FeCl3 দ্রবণ দিলে বেগুনি রঙ হয়।',
  'প্রতিটি পরীক্ষার পর্যবেক্ষণ ও মূলকের নাম ছকে লিখুন; অজ্ঞাত নমুনা দিয়ে নিজে যাচাই করুন।'],
 obs:['–COOH: NaHCO3-এ CO2 বুদবুদ।','অ্যালডিহাইড: বেনেডিক্টে ইট-লাল অধঃক্ষেপ।','ফেনল: FeCl3-এ বেগুনি রঙ।'],
 result:'বৈশিষ্ট্যপূর্ণ পরীক্ষায় –COOH, অ্যালকোহল, অ্যালডিহাইড ও ফেনল আলাদা করা গেল।',
 calc:{q:'ইথানলের (C2H6O) মোলার ভর কত g/mol? (C=12, H=1, O=16)',a:46,unit:'g/mol',tol:0.5,explain:'2×12 + 6×1 + 16 = 46 g/mol।'},
 prec:['সোডিয়াম পানির সঙ্গে বিস্ফোরকভাবে বিক্রিয়া করে — শুধু শিক্ষকের তত্ত্বাবধানে, শুকনো যন্ত্রে।','ফেনল ত্বক পোড়ায় — গ্লাভস পরুন। বেনেডিক্ট পরীক্ষা সরাসরি শিখায় নয়, পানির বাথে গরম করুন।'],
 viva:[['ফেনল NaHCO3-এর সঙ্গে বুদবুদ দেয় না কেন?','ফেনল কার্বনিক অ্যাসিডের চেয়েও দুর্বল অম্ল, তাই বাইকার্বনেট থেকে CO2 সরাতে পারে না।'],
  ['বেনেডিক্ট পরীক্ষায় ইট-লাল অধঃক্ষেপটি কী?','Cu2O (কিউপ্রাস অক্সাইড) — Cu2+ বিজারিত হয়ে তৈরি হয়।'],
  ['অ্যালডিহাইড ও কিটোন আলাদা করবেন কীভাবে?','টলেন/বেনেডিক্ট পরীক্ষা অ্যালডিহাইড দেয়, সাধারণ কিটোন দেয় না।']]}
);

/* ক্যাটালগের বাকি অংশ: আগে থেকে তৈরি সিমুলেটর/ল্যাব অংশের লিংক।
   ধাপে-ধাপে প্র্যাকটিক্যাল (15টি, পটাশ ও ক্রোম অ্যালাম আলাদা) + লিংক (11টি) = 26টি। */
var labSimLinks=[
  ['🧪','টাইট্রেশন সিমুলেটর','ফোঁটা ফোঁটা NaOH, নির্দেশকের রঙ, লাইভ pH বক্ররেখা ও অজ্ঞাত HCl ঘনমাত্রা','lab','titration'],
  ['⚗️','বিকারক মেশানো','30টি বিকারকের 435টি জোড়ার পর্যবেক্ষণ ও সমীকরণ','lab','mixing'],
  ['🔍','অজ্ঞাত লবণ শনাক্তকরণ','পরীক্ষা বেছে অজ্ঞাত লবণ শনাক্ত করুন, স্কোরসহ','lab','unknown'],
  ['🧮','দ্রবণ ক্যালকুলেটর','লঘুকরণ, প্রয়োজনীয় ভর, মোলার ভর ও শতকরা ঘনমাত্রা','lab','calc'],
  ['📓','ল্যাব নোটবুক','পর্যবেক্ষণ লিখে রাখুন (localStorage), রপ্তানিসহ','lab','notebook'],
  ['📈','pH ও বাফার সিমুলেটর','পানি বনাম অ্যাসিটেট বাফারে অম্ল/ক্ষার যোগের গ্রাফ','sim','ph'],
  ['🎈','গ্যাসের সূত্র সিমুলেটর','কণার অ্যানিমেশন ও বয়েল/চার্লস/গে-লুসাক গ্রাফ','sim','gas'],
  ['🔋','ড্যানিয়েল কোষ','নের্নস্ট সমীকরণ, ইলেকট্রন প্রবাহ ও লবণ সেতু','sim','cell'],
  ['🧬','অণু ল্যাব ও VSEPR','16টি অণুর 3D মডেল ও VSEPR আকৃতি নির্মাতা','sim','mol'],
  ['💎','স্ফটিক গঠন','NaCl, হীরা ও গ্রাফাইটের 3D জালি','sim','crystal'],
  ['⚖️','সমীকরণ ব্যালান্সার','সাধারণ ও আয়নিক সমীকরণ ব্যালান্স ও অনুশীলন মোড','sim','balance']
];
function labOpenLink(kind,target){
  if(kind==='lab'){labShowSection(target);window.scrollTo(0,0);return;}
  function go(){
    if(typeof simState!=='undefined')simState.tab=target;
    if(typeof showSims==='function')showSims();
  }
  if(typeof showSims==='function'){go();return;}
  /* sims.js অলসভাবে (lazy) লোড হয় — ক্যাটালগ থেকে সরাসরি গেলে আগে লোড করুন */
  if(typeof loadScript==='function'){
    loadScript('sims.js').then(go).catch(function(){
      var box=labEl('labContent');
      if(box)box.innerHTML='<div class="lab-card"><p>সিমুলেটর লোড করা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।</p>'+
        '<button class="lab-btn" onclick="labRenderSection()">ক্যাটালগে ফিরুন</button></div>';
    });
  }
}

/* অম্লীয়/ক্ষারীয় মূলক প্র্যাকটিক্যালে বদলানো যায় এমন অজ্ঞাত নমুনা */
var labRadicalData={
  acidic:{
    label:'অম্লীয় মূলক (অ্যানায়ন)',
    tests:[['hcl','লঘু HCl'],['agno3','AgNO3 (HNO3 দিয়ে অম্লীয় করে)'],['bacl2','BaCl2 (HCl দিয়ে অম্লীয় করে)'],['ring','বলয় পরীক্ষা (FeSO4 + গাঢ় H2SO4)']],
    options:[
      {id:'co3',formula:'CO3^2-',name:'কার্বনেট',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{hcl:'বুদবুদসহ গ্যাস; গ্যাস চুনের পানিকে ঘোলা করে (CO2)।',agno3:'হলদে-সাদা অধঃক্ষেপ, অম্লে বুদবুদসহ দ্রবীভূত হয়।',bacl2:'সাদা অধঃক্ষেপ, কিন্তু অম্লীয় দ্রবণে দ্রবীভূত হয়ে যায় (BaCO3)।',ring:'বাদামি বলয় হয় না।'}},
      {id:'cl',formula:'Cl-',name:'ক্লোরাইড',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{hcl:'কোনো বুদবুদ বা অধঃক্ষেপ হয় না।',agno3:'সাদা দইয়ের মতো অধঃক্ষেপ (AgCl); NH4OH-এ দ্রবীভূত হয়।',bacl2:'কোনো অধঃক্ষেপ হয় না।',ring:'বাদামি বলয় হয় না।'}},
      {id:'so4',formula:'SO4^2-',name:'সালফেট',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{hcl:'কোনো বুদবুদ বা অধঃক্ষেপ হয় না।',agno3:'সামান্য সাদা ঘোলাটে ভাব (Ag2SO4)।',bacl2:'সাদা অধঃক্ষেপ (BaSO4), অম্লেও অদ্রবণীয়।',ring:'বাদামি বলয় হয় না।'}},
      {id:'no3',formula:'NO3-',name:'নাইট্রেট',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{hcl:'কোনো বুদবুদ বা অধঃক্ষেপ হয় না।',agno3:'কোনো অধঃক্ষেপ হয় না।',bacl2:'কোনো অধঃক্ষেপ হয় না।',ring:'সংযোগস্থলে বাদামি বলয় হয় ([Fe(NO)]SO4)।'}}
    ]
  },
  basic:{
    label:'ক্ষারীয় মূলক (ক্যাটায়ন)',
    tests:[['naoh','NaOH (অতিরিক্তসহ, গরম)'],['nh4oh','NH4OH (অতিরিক্তসহ)'],['flame','শিখা পরীক্ষা'],['confirm','নিশ্চিতকরণ (KSCN / K4[Fe(CN)6])']],
    options:[
      {id:'nh4',formula:'NH4+',name:'অ্যামোনিয়াম',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{naoh:'গরম করলে ঝাঁঝালো NH3 গ্যাস; ভেজা লাল লিটমাস নীল হয়।',nh4oh:'কোনো অধঃক্ষেপ হয় না।',flame:'বিশেষ শিখার রঙ নেই।',confirm:'বিশেষ রঙ/অধঃক্ষেপ হয় না।'}},
      {id:'cu',formula:'Cu2+',name:'কপার(II)',look:'নীল দ্রবণ',
       obs:{naoh:'হালকা নীল অধঃক্ষেপ Cu(OH)2; অতিরিক্ত NaOH-এ দ্রবীভূত হয় না।',nh4oh:'প্রথমে হালকা নীল অধঃক্ষেপ, অতিরিক্তে গাঢ় নীল দ্রবণ।',flame:'সবুজ/নীলাভ-সবুজ শিখা।',confirm:'K4[Fe(CN)6]-এ চকলেট-বাদামি অধঃক্ষেপ।'}},
      {id:'fe',formula:'Fe3+',name:'আয়রন(III)',look:'হলদে-বাদামি দ্রবণ',
       obs:{naoh:'লালচে-বাদামি অধঃক্ষেপ Fe(OH)3; অতিরিক্তে দ্রবীভূত হয় না।',nh4oh:'লালচে-বাদামি অধঃক্ষেপ; অতিরিক্তেও দ্রবীভূত হয় না।',flame:'বিশেষ শিখার রঙ নেই।',confirm:'KSCN-এ রক্ত-লাল রঙ; K4[Fe(CN)6]-এ প্রুশিয়ান ব্লু।'}},
      {id:'zn',formula:'Zn2+',name:'জিংক',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{naoh:'সাদা অধঃক্ষেপ Zn(OH)2; অতিরিক্ত NaOH-এ দ্রবীভূত হয়।',nh4oh:'সাদা অধঃক্ষেপ; অতিরিক্ত NH4OH-এও দ্রবীভূত হয়।',flame:'বিশেষ শিখার রঙ নেই।',confirm:'K4[Fe(CN)6]-এ সাদা অধঃক্ষেপ।'}},
      {id:'ca',formula:'Ca2+',name:'ক্যালসিয়াম',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{naoh:'সাদা ঘোলাটে অধঃক্ষেপ Ca(OH)2 (সামান্য দ্রবণীয়)।',nh4oh:'কোনো অধঃক্ষেপ হয় না।',flame:'ইট-লাল শিখা।',confirm:'বিশেষ রঙ/অধঃক্ষেপ হয় না।'}},
      {id:'pb',formula:'Pb2+',name:'লেড(II)',look:'সাদা লবণের বর্ণহীন দ্রবণ',
       obs:{naoh:'সাদা অধঃক্ষেপ Pb(OH)2; অতিরিক্ত NaOH-এ দ্রবীভূত হয়।',nh4oh:'সাদা অধঃক্ষেপ; অতিরিক্ত NH4OH-এ দ্রবীভূত হয় না।',flame:'ফ্যাকাশে নীলাভ-ধূসর শিখা।',confirm:'K4[Fe(CN)6]-এ সাদা অধঃক্ষেপ; KI দিলে হলুদ PbI2 হতো।'}}
    ]
  }
};
function labRadicalKind(pracId){
  return pracId==='acidic-radical'?'acidic':(pracId==='basic-radical'?'basic':null);
}
function labRadicalFresh(kind){
  var prev=labState.prac.radical;
  var opts=labRadicalData[kind].options;
  var idx;
  do{idx=Math.floor(Math.random()*opts.length);}
  while(prev&&prev.kind===kind&&opts.length>1&&idx===prev.idx);
  return {kind:kind,idx:idx,used:[],log:[],wrong:[],solved:false,revealed:false,feedback:'',feedbackClass:''};
}
function labRadicalPanel(p){
  var kind=labRadicalKind(p.id);
  if(!kind)return '';
  var r=labState.prac.radical;
  if(!r||r.kind!==kind){r=labRadicalFresh(kind);labState.prac.radical=r;}
  var data=labRadicalData[kind];
  var sample=data.options[r.idx];
  var html='<h4>🎲 নিজে চেষ্টা করুন: অজ্ঞাত নমুনা ('+labFmt(data.label)+')</h4>'+
    '<div class="lab-result">নমুনা: <b>'+labFmt(sample.look)+'</b>। পরীক্ষা বেছে পর্যবেক্ষণ দেখুন, তারপর মূলকটি অনুমান করুন। "নতুন অজ্ঞাত নমুনা" চাপলে নমুনা বদলে যাবে।</div>'+
    '<div class="lab-row">'+data.tests.map(function(test){
      var done=r.used.indexOf(test[0])>=0;
      var locked=done||r.solved||r.revealed;
      return '<button class="lab-btn2'+(done?' lab-active':'')+'" onclick="labRadicalTest(\''+test[0]+'\')"'+(locked?' disabled style="opacity:.55"':'')+'>'+(done?'✓ ':'')+labFmt(test[1])+'</button>';
    }).join('')+'</div>';
  if(r.log.length){
    html+=r.log.map(function(e){
      return '<div class="lab-result"><b>'+labFmt(e.test)+':</b> '+labFmt(e.obs)+'</div>';
    }).join('');
  }
  html+='<div class="lab-guess-grid">'+data.options.map(function(o){
      var eliminated=r.wrong.indexOf(o.id)>=0;
      var locked=eliminated||r.solved||r.revealed;
      return '<button class="lab-btn2" onclick="labRadicalGuess(\''+o.id+'\')"'+(locked?' disabled style="opacity:.5"':'')+'>'+(eliminated?'✗ ':'')+labFmt(o.formula)+'<br><small>'+labE(o.name)+'</small></button>';
    }).join('')+'</div>';
  if(r.feedback)html+='<div class="lab-result '+labE(r.feedbackClass)+'">'+labFmt(r.feedback)+'</div>';
  html+='<div class="lab-row"><button class="lab-btn" onclick="labRadicalNew()">🎲 নতুন অজ্ঞাত নমুনা</button>'+
    (!r.solved&&!r.revealed?'<button class="lab-btn2" onclick="labRadicalReveal()">হাল ছাড়লাম, উত্তর দেখুন</button>':'')+'</div>';
  return html;
}
function labRadicalTest(testId){
  var r=labState.prac.radical;
  if(!r||r.solved||r.revealed||r.used.indexOf(testId)>=0)return;
  var data=labRadicalData[r.kind];
  var sample=data.options[r.idx];
  var testName=testId;
  data.tests.forEach(function(test){if(test[0]===testId)testName=test[1];});
  r.used.push(testId);
  r.log.push({test:testName,obs:sample.obs[testId]||'কোনো পর্যবেক্ষণ নথিভুক্ত নেই।'});
  labRenderSection();
}
function labRadicalGuess(optionId){
  var r=labState.prac.radical;
  if(!r||r.solved||r.revealed||r.wrong.indexOf(optionId)>=0)return;
  var data=labRadicalData[r.kind];
  var sample=data.options[r.idx];
  if(optionId===sample.id){
    r.solved=true;
    r.feedback='🎉 সঠিক! মূলকটি '+sample.formula+' ('+sample.name+')। '+r.used.length+'টি পরীক্ষা ও '+r.wrong.length+'টি ভুল অনুমানের পর শনাক্ত করেছেন।';
    r.feedbackClass='lab-ok';
  }else{
    r.wrong.push(optionId);
    r.feedback='❌ এটি নয়। পর্যবেক্ষণগুলো ছকের সঙ্গে আবার মিলিয়ে আরেকটি পরীক্ষা করুন।';
    r.feedbackClass='lab-err';
  }
  labRenderSection();
}
function labRadicalReveal(){
  var r=labState.prac.radical;
  if(!r)return;
  var sample=labRadicalData[r.kind].options[r.idx];
  r.revealed=true;
  r.feedback='মূলকটি ছিল '+sample.formula+' ('+sample.name+')। পর্যবেক্ষণগুলো কেন এই সিদ্ধান্তে নিয়ে যায়, মিলিয়ে দেখুন।';
  r.feedbackClass='lab-warn';
  labRenderSection();
}
function labRadicalNew(){
  var r=labState.prac.radical;
  if(!r)return;
  labState.prac.radical=labRadicalFresh(r.kind);
  labRenderSection();
}

function labPracDoneMap(){
  var v=labStoreGet('nucs_labdone',{});
  if(Array.isArray(v)){
    var map={};v.forEach(function(id){map[id]=true;});return map;
  }
  return (v&&typeof v==='object')?v:{};
}
function labPracById(id){
  for(var i=0;i<labPracticals.length;i++)if(labPracticals[i].id===id)return labPracticals[i];
  return null;
}
function labRenderCatalogue(box){
  var current=labState.prac.current;
  if(current){
    var p=labPracById(current);
    if(p){labRenderPractical(box,p);return;}
    labState.prac.current=null;
  }
  var done=labPracDoneMap();
  var doneCount=labPracticals.filter(function(p){return done[p.id];}).length;
  var pct=Math.round(doneCount/labPracticals.length*100);
  box.innerHTML='<div class="lab-card"><h3>📚 সিমুলেশন ল্যাব ক্যাটালগ — প্রথম বর্ষের '+labBn(labPracticals.length+labSimLinks.length)+'টি প্র্যাকটিক্যাল ও সিমুলেশন</h3>'+
    '<p>'+labBn(labPracticals.length)+'টি ধাপে-ধাপে গাইডেড প্র্যাকটিক্যাল (উদ্দেশ্য, যন্ত্রপাতি, ধাপ, পর্যবেক্ষণ, হিসাবের প্রশ্ন, ফলাফল, সতর্কতা ও ভাইভা) এবং '+labBn(labSimLinks.length)+'টি ইন্টার‌অ্যাক্টিভ সিমুলেটরের লিংক। গাইডেড প্র্যাকটিক্যাল শেষ করে "সম্পন্ন" চিহ্নিত করুন — অগ্রগতি এই ব্রাউজারে সংরক্ষিত থাকে।</p>'+
    '<p><span class="lab-badge lab-done">গাইডেড সম্পন্ন: '+labBn(doneCount)+' / '+labBn(labPracticals.length)+' ('+labBn(pct)+'%)</span></p>'+
    '<div class="lab-progress"><div class="lab-progress-fill" style="width:'+pct+'%"></div></div>'+
    '</div>'+
    '<h3 style="color:var(--heading)">ধাপে-ধাপে গাইডেড প্র্যাকটিক্যাল ('+labBn(labPracticals.length)+'টি)</h3>'+
    '<div class="lab-grid">'+labPracticals.map(function(p,i){
      return '<div class="lab-prac-card" role="button" tabindex="0" onclick="labPracOpen(\''+p.id+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();labPracOpen(\''+p.id+'\')}">'+
        '<span class="lab-badge">'+labFmt(p.cat)+'</span>'+
        (done[p.id]?'<span class="lab-badge lab-done">✓ সম্পন্ন</span>':'')+
        '<h3>'+labBn(i+1)+'. '+labFmt(p.title)+'</h3>'+
        '<div class="lab-small">'+labFmt(p.aim)+'</div></div>';
    }).join('')+'</div>'+
    '<h3 style="color:var(--heading);margin-top:22px">ইন্টার‌অ্যাক্টিভ সিমুলেটর ('+labBn(labSimLinks.length)+'টি)</h3>'+
    '<div class="lab-grid">'+labSimLinks.map(function(l,i){
      return '<div class="lab-prac-card" role="button" tabindex="0" onclick="labOpenLink(\''+l[3]+'\',\''+l[4]+'\')" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();labOpenLink(\''+l[3]+'\',\''+l[4]+'\')}">'+
        '<span class="lab-badge">সিমুলেটর</span>'+
        '<h3>'+labBn(labPracticals.length+i+1)+'. '+labFmt(l[0]+' '+l[1])+'</h3>'+
        '<div class="lab-small">'+labFmt(l[2])+'</div></div>';
    }).join('')+'</div>';
}
function labPracOpen(id){
  labState.prac.current=id;
  labState.prac.step=0;
  labRenderSection();
  window.scrollTo(0,0);
}
function labPracBack(){
  labState.prac.current=null;
  labRenderSection();
}
function labPracStep(delta){
  var p=labPracById(labState.prac.current);
  if(!p)return;
  var next=labState.prac.step+delta;
  if(next<0)next=0;
  if(next>p.steps.length-1)next=p.steps.length-1;
  labState.prac.step=next;
  labRenderSection();
}
function labPracCheck(id){
  var p=labPracById(id);if(!p)return;
  var input=labEl('labPracCalcInput');
  var val=input?parseFloat(input.value):NaN;
  labState.prac.calcVal[id]=input?input.value:'';
  if(!isFinite(val)){
    labState.prac.calcMsg[id]={cls:'lab-warn',msg:'আগে আপনার উত্তরটি সংখ্যায় লিখুন।'};
  }else if(Math.abs(val-p.calc.a)<=p.calc.tol){
    labState.prac.calcMsg[id]={cls:'lab-ok',msg:'🎉 সঠিক! উত্তর '+labNum(p.calc.a,2)+' '+p.calc.unit+'। '+p.calc.explain};
  }else{
    labState.prac.calcTries[id]=(labState.prac.calcTries[id]||0)+1;
    if(labState.prac.calcTries[id]>=2){
      labState.prac.calcMsg[id]={cls:'lab-err',msg:'❌ মেলেনি। সমাধান: '+p.calc.explain+' উত্তরটি নিজে আবার হিসাব করে মিলিয়ে নিন।'};
    }else{
      labState.prac.calcMsg[id]={cls:'lab-err',msg:'❌ মেলেনি। একক ও সূত্রটি আবার যাচাই করে আরেকবার চেষ্টা করুন — দ্বিতীয়বার ভুল হলে পুরো সমাধান দেখানো হবে।'};
    }
  }
  labRenderSection();
}
function labPracToggleDone(id){
  var done=labPracDoneMap();
  if(done[id])delete done[id];else done[id]=true;
  labStoreSet('nucs_labdone',done);
  labRenderSection();
}
function labRenderPractical(box,p){
  var done=labPracDoneMap();
  var step=Math.min(labState.prac.step,p.steps.length-1);
  var stepPct=Math.round((step+1)/p.steps.length*100);
  var calcMsg=labState.prac.calcMsg[p.id];
  var calcVal=labState.prac.calcVal[p.id]||'';
  var html='<div class="lab-card">'+
    '<button class="lab-btn2" onclick="labPracBack()">← ক্যাটালগে ফিরুন</button>'+
    '<h3 style="margin-top:14px">'+labFmt(p.title)+' '+(done[p.id]?'<span class="lab-badge lab-done">✓ সম্পন্ন</span>':'')+'</h3>'+
    '<p><span class="lab-badge">'+labFmt(p.cat)+'</span></p>'+
    '<h4>🎯 উদ্দেশ্য</h4><p>'+labFmt(p.aim)+'</p>'+
    '<div class="lab-grid2">'+
      '<div><h4>🧰 যন্ত্রপাতি</h4><ul class="lab-list">'+p.app.map(function(x){return '<li>'+labFmt(x)+'</li>';}).join('')+'</ul></div>'+
      '<div><h4>⚗️ বিকারক</h4><ul class="lab-list">'+p.reag.map(function(x){return '<li>'+labFmt(x)+'</li>';}).join('')+'</ul></div>'+
    '</div>'+
    '<h4>👣 ধাপে ধাপে নির্দেশনা (ধাপ '+labBn(step+1)+' / '+labBn(p.steps.length)+')</h4>'+
    '<div class="lab-progress"><div class="lab-progress-fill" style="width:'+stepPct+'%"></div></div>'+
    '<div class="lab-step"><b>ধাপ '+labBn(step+1)+':</b> '+labFmt(p.steps[step])+'</div>'+
    '<div class="lab-row">'+
      '<button class="lab-btn2" onclick="labPracStep(-1)"'+(step===0?' disabled style="opacity:.5"':'')+'>← আগের ধাপ</button>'+
      '<button class="lab-btn" onclick="labPracStep(1)"'+(step===p.steps.length-1?' disabled style="opacity:.5"':'')+'>পরের ধাপ →</button>'+
    '</div>'+
    '<details class="lab-details"><summary>সব ধাপ একসঙ্গে দেখুন</summary><ol class="lab-list">'+
      p.steps.map(function(s){return '<li>'+labFmt(s)+'</li>';}).join('')+'</ol></details>'+
    labRadicalPanel(p)+
    '<h4>👀 প্রত্যাশিত পর্যবেক্ষণ</h4><ul class="lab-list">'+p.obs.map(function(x){return '<li>'+labFmt(x)+'</li>';}).join('')+'</ul>'+
    (p.result?'<h4>🏁 ফলাফল</h4><div class="lab-result lab-ok">'+labFmt(p.result)+'</div>':'')+
    '<h4>🧮 হিসাবের প্রশ্ন</h4><p>'+labFmt(p.calc.q)+'</p>'+
    '<div class="lab-row"><input class="lab-input" id="labPracCalcInput" type="number" step="any" placeholder="আপনার উত্তর" value="'+labE(calcVal)+'">'+
    '<span class="lab-label">'+labFmt(p.calc.unit)+'</span>'+
    '<button class="lab-btn" onclick="labPracCheck(\''+p.id+'\')">যাচাই করুন</button></div>'+
    (calcMsg?'<div class="lab-result '+labE(calcMsg.cls)+'">'+labFmt(calcMsg.msg)+'</div>':'')+
    '<h4>⚠️ সতর্কতা</h4><ul class="lab-list">'+p.prec.map(function(x){return '<li>'+labFmt(x)+'</li>';}).join('')+'</ul>'+
    '<h4>🎤 ভাইভা প্রশ্ন (উত্তর দেখতে চাপুন)</h4>'+
    p.viva.map(function(v){
      return '<details class="lab-details"><summary>'+labFmt(v[0])+'</summary><p>'+labFmt(v[1])+'</p></details>';
    }).join('')+
    '<div class="lab-row" style="margin-top:18px">'+
      '<button class="lab-btn" onclick="labPracToggleDone(\''+p.id+'\')">'+(done[p.id]?'↺ সম্পন্ন চিহ্ন তুলে নিন':'✅ এই প্র্যাকটিক্যাল সম্পন্ন করেছি')+'</button>'+
      '<button class="lab-btn2" onclick="labPracBack()">ক্যাটালগে ফিরুন</button>'+
    '</div></div>';
  box.innerHTML=html;
}
