/* NU Chemistry Study — স্টাডি টুলস হাব (tools.js)
   Premium tool hub: categorized cards, search, favorites + recently used
   (localStorage), and 16 client-side chemistry tools. Every calculator
   shows step-by-step working in Bengali, has an example button, copy
   result, and validates input. Globals prefixed "tool"; entry showTools(). */
(function(){
'use strict';
const tEsc=s=>(typeof esc==='function')?esc(s):String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tBn=s=>String(s).replace(/[\u09E6-\u09EF]/g,d=>String(d.charCodeAt(0)-0x09E6));
const tChem=s=>(typeof window.chemFmt==='function')?window.chemFmt(s):tEsc(s);
/* [Z, symbol, Bengali name, atomic mass, group (0=f-block), period] */
const TOOL_ELEMENTS=[[1,"H","হাইড্রোজেন",1.008,1,1],[2,"He","হিলিয়াম",4.003,18,1],[3,"Li","লিথিয়াম",6.94,1,2],[4,"Be","বেরিলিয়াম",9.012,2,2],[5,"B","বোরন",10.81,13,2],[6,"C","কার্বন",12.011,14,2],[7,"N","নাইট্রোজেন",14.007,15,2],[8,"O","অক্সিজেন",15.999,16,2],[9,"F","ফ্লোরিন",18.998,17,2],[10,"Ne","নিয়ন",20.18,18,2],[11,"Na","সোডিয়াম",22.99,1,3],[12,"Mg","ম্যাগনেসিয়াম",24.305,2,3],[13,"Al","অ্যালুমিনিয়াম",26.982,13,3],[14,"Si","সিলিকন",28.085,14,3],[15,"P","ফসফরাস",30.974,15,3],[16,"S","সালফার",32.06,16,3],[17,"Cl","ক্লোরিন",35.45,17,3],[18,"Ar","আর্গন",39.948,18,3],[19,"K","পটাশিয়াম",39.098,1,4],[20,"Ca","ক্যালসিয়াম",40.078,2,4],[21,"Sc","স্ক্যান্ডিয়াম",44.956,3,4],[22,"Ti","টাইটানিয়াম",47.867,4,4],[23,"V","ভ্যানাডিয়াম",50.942,5,4],[24,"Cr","ক্রোমিয়াম",51.996,6,4],[25,"Mn","ম্যাঙ্গানিজ",54.938,7,4],[26,"Fe","আয়রন",55.845,8,4],[27,"Co","কোবাল্ট",58.933,9,4],[28,"Ni","নিকেল",58.693,10,4],[29,"Cu","কপার",63.546,11,4],[30,"Zn","জিংক",65.38,12,4],[31,"Ga","গ্যালিয়াম",69.723,13,4],[32,"Ge","জার্মেনিয়াম",72.63,14,4],[33,"As","আর্সেনিক",74.922,15,4],[34,"Se","সেলেনিয়াম",78.971,16,4],[35,"Br","ব্রোমিন",79.904,17,4],[36,"Kr","ক্রিপ্টন",83.798,18,4],[37,"Rb","রুবিডিয়াম",85.468,1,5],[38,"Sr","স্ট্রনশিয়াম",87.62,2,5],[39,"Y","ইট্রিয়াম",88.906,3,5],[40,"Zr","জিরকোনিয়াম",91.224,4,5],[41,"Nb","নায়োবিয়াম",92.906,5,5],[42,"Mo","মলিবডেনাম",95.95,6,5],[43,"Tc","টেকনেশিয়াম",98.0,7,5],[44,"Ru","রুথেনিয়াম",101.07,8,5],[45,"Rh","রোডিয়াম",102.91,9,5],[46,"Pd","প্যালাডিয়াম",106.42,10,5],[47,"Ag","সিলভার",107.87,11,5],[48,"Cd","ক্যাডমিয়াম",112.41,12,5],[49,"In","ইন্ডিয়াম",114.82,13,5],[50,"Sn","টিন",118.71,14,5],[51,"Sb","অ্যান্টিমনি",121.76,15,5],[52,"Te","টেলুরিয়াম",127.6,16,5],[53,"I","আয়োডিন",126.9,17,5],[54,"Xe","জেনন",131.29,18,5],[55,"Cs","সিজিয়াম",132.91,1,6],[56,"Ba","বেরিয়াম",137.33,2,6],[57,"La","ল্যান্থানাম",138.91,0,6],[58,"Ce","সেরিয়াম",140.12,0,6],[59,"Pr","প্রাসিওডিমিয়াম",140.91,0,6],[60,"Nd","নিওডিমিয়াম",144.24,0,6],[61,"Pm","প্রোমেথিয়াম",145.0,0,6],[62,"Sm","সামারিয়াম",150.36,0,6],[63,"Eu","ইউরোপিয়াম",151.96,0,6],[64,"Gd","গ্যাডোলিনিয়াম",157.25,0,6],[65,"Tb","টার্বিয়াম",158.93,0,6],[66,"Dy","ডিসপ্রোসিয়াম",162.5,0,6],[67,"Ho","হোলমিয়াম",164.93,0,6],[68,"Er","আর্বিয়াম",167.26,0,6],[69,"Tm","থুলিয়াম",168.93,0,6],[70,"Yb","ইটার্বিয়াম",173.05,0,6],[71,"Lu","লুটেশিয়াম",174.97,0,6],[72,"Hf","হাফনিয়াম",178.49,4,6],[73,"Ta","ট্যান্টালাম",180.95,5,6],[74,"W","টাংস্টেন",183.84,6,6],[75,"Re","রেনিয়াম",186.21,7,6],[76,"Os","অস্মিয়াম",190.23,8,6],[77,"Ir","ইরিডিয়াম",192.22,9,6],[78,"Pt","প্লাটিনাম",195.08,10,6],[79,"Au","গোল্ড",196.97,11,6],[80,"Hg","মার্কারি",200.59,12,6],[81,"Tl","থ্যালিয়াম",204.38,13,6],[82,"Pb","লেড",207.2,14,6],[83,"Bi","বিসমাথ",208.98,15,6],[84,"Po","পোলোনিয়াম",209.0,16,6],[85,"At","অ্যাস্টাটিন",210.0,17,6],[86,"Rn","রেডন",222.0,18,6],[87,"Fr","ফ্রান্সিয়াম",223.0,1,7],[88,"Ra","রেডিয়াম",226.0,2,7],[89,"Ac","অ্যাক্টিনিয়াম",227.0,0,7],[90,"Th","থোরিয়াম",232.04,0,7],[91,"Pa","প্রোট্যাক্টিনিয়াম",231.04,0,7],[92,"U","ইউরেনিয়াম",238.03,0,7],[93,"Np","নেপচুনিয়াম",237.0,0,7],[94,"Pu","প্লুটোনিয়াম",244.0,0,7],[95,"Am","অ্যামেরিসিয়াম",243.0,0,7],[96,"Cm","কিউরিয়াম",247.0,0,7],[97,"Bk","বার্কেলিয়াম",247.0,0,7],[98,"Cf","ক্যালিফোর্নিয়াম",251.0,0,7],[99,"Es","আইনস্টাইনিয়াম",252.0,0,7],[100,"Fm","ফার্মিয়াম",257.0,0,7],[101,"Md","মেন্ডেলেভিয়াম",258.0,0,7],[102,"No","নোবেলিয়াম",259.0,0,7],[103,"Lr","লরেনসিয়াম",266.0,0,7],[104,"Rf","রাদারফোর্ডিয়াম",267.0,4,7],[105,"Db","ডুবনিয়াম",268.0,5,7],[106,"Sg","সিবোর্গিয়াম",269.0,6,7],[107,"Bh","বোরিয়াম",270.0,7,7],[108,"Hs","হ্যাসিয়াম",277.0,8,7],[109,"Mt","মাইটনেরিয়াম",278.0,9,7],[110,"Ds","ডার্মস্টাডটিয়াম",281.0,10,7],[111,"Rg","রন্টজেনিয়াম",282.0,11,7],[112,"Cn","কোপার্নিসিয়াম",285.0,12,7],[113,"Nh","নিহোনিয়াম",286.0,13,7],[114,"Fl","ফ্লেরোভিয়াম",289.0,14,7],[115,"Mc","মস্কোভিয়াম",290.0,15,7],[116,"Lv","লিভারমোরিয়াম",293.0,16,7],[117,"Ts","টেনেসিন",294.0,17,7],[118,"Og","ওগানেসন",294.0,18,7]];
const EL_BY_SYM={};TOOL_ELEMENTS.forEach(e=>EL_BY_SYM[e[1]]=e);

/* ---------- number helpers ---------- */
function tParse(v){
  if(v==null)return NaN;
  let s=String(v).trim().replace(/[\u09E6-\u09EF]/g,d=>String(d.charCodeAt(0)-0x09E6))
    .replace(/,/g,'').replace(/×10\^?/gi,'e').replace(/\s+/g,'');
  if(!s)return NaN;
  const n=Number(s);return isFinite(n)?n:NaN;
}
function tVal(id){const el=document.getElementById(id);return el?tParse(el.value):NaN;}
function tStr(id){const el=document.getElementById(id);return el?el.value.trim():'';}
function tSel(id){const el=document.getElementById(id);return el?el.value:'';}
/* Pretty number: Bengali digits, scientific notation when extreme. */
function tFmt(x,sig){
  if(x==null||!isFinite(x))return '—';
  if(x===0)return '0';
  sig=sig||4;
  const ax=Math.abs(x);
  let s;
  if(ax>=1e7||ax<1e-4){
    const exp=Math.floor(Math.log10(ax));
    const mant=x/Math.pow(10,exp);
    s=trimNum(mant.toPrecision(sig))+'×10^'+exp;
  }else{
    s=trimNum(x.toPrecision(sig));
  }
  return tBn(s.replace('-','−'));
}
function trimNum(s){
  if(s.indexOf('e')>=0){const p=s.split('e');return trimNum(p[0])+'e'+p[1];}
  if(s.indexOf('.')>=0)s=s.replace(/0+$/,'').replace(/\.$/,'');
  return s;
}
function tPlain(x,sig){ /* ASCII version for copy */
  if(x==null||!isFinite(x))return '';
  if(x===0)return '0';
  const ax=Math.abs(x);
  if(ax>=1e7||ax<1e-4)return trimNum(x.toExponential((sig||5)-1));
  return trimNum(x.toPrecision(sig||5));
}
let toolLastCopy='';
function tResult(id,headline,steps,copyText){
  const out=document.getElementById(id);if(!out)return;
  toolLastCopy=copyText||headline.replace(/<[^>]+>/g,'');
  out.innerHTML='<div class="th-answer">'+headline+'</div>'+
    (steps&&steps.length?'<ol class="th-steps">'+steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>':'')+
    '<button type="button" class="th-btn2" onclick="toolCopy(this)">📋 ফলাফল কপি করুন</button>';
}
function tError(id,msg){
  const out=document.getElementById(id);if(!out)return;
  out.innerHTML='<div class="th-error">⚠️ '+tEsc(msg)+'</div>';
}
window.toolCopy=function(btn){
  const done=()=>{if(btn){const o=btn.textContent;btn.textContent='✅ কপি হয়েছে';setTimeout(()=>btn.textContent=o,1600);}};
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(toolLastCopy).then(done).catch(()=>fallbackCopy(done));
  else fallbackCopy(done);
};
function fallbackCopy(done){
  const ta=document.createElement('textarea');ta.value=toolLastCopy;
  ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);
  ta.select();try{document.execCommand('copy');done();}catch(e){}
  ta.remove();
}

/* ---------- formula parsing / molar mass / balancer ---------- */
function tParseFormula(f){
  let i=0;
  function group(){
    const local={};
    while(i<f.length&&f[i]!==')'&&f[i]!==']'){
      const ch=f[i];
      if(ch==='('||ch==='['){i++;const inner=group();i++;
        let num='';while(i<f.length&&/[0-9]/.test(f[i]))num+=f[i++];
        const m=num?parseInt(num,10):1;
        for(const k in inner)local[k]=(local[k]||0)+inner[k]*m;}
      else if(/[A-Z]/.test(ch)){let el=f[i++];
        if(i<f.length&&/[a-z]/.test(f[i]))el+=f[i++];
        let num='';while(i<f.length&&/[0-9]/.test(f[i]))num+=f[i++];
        local[el]=(local[el]||0)+(num?parseInt(num,10):1);}
      else if(ch==='.'||ch==='·'){i++;
        let num='';while(i<f.length&&/[0-9]/.test(f[i]))num+=f[i++];
        const m=num?parseInt(num,10):1;const inner=group();
        for(const k in inner)local[k]=(local[k]||0)+inner[k]*m;}
      else i++;
    }
    return local;
  }
  return group();
}
function tMolarMass(f){
  const counts=tParseFormula(f);let total=0;const parts=[];
  for(const el in counts){
    const e=EL_BY_SYM[el];if(!e)return null;
    total+=e[3]*counts[el];
    parts.push({el,n:counts[el],mass:e[3],sub:e[3]*counts[el]});
  }
  if(!parts.length)return null;
  return {total,counts,parts};
}
function tGcd(a,b){return b?tGcd(b,a%b):a;}
/* Balance an equation string; returns {left,right,coef,species} or null. */
function tBalance(raw){
  const s=String(raw||'').replace(/[\u09E6-\u09EF]/g,d=>String(d.charCodeAt(0)-0x09E6))
    .replace(/→|⟶|=/g,'->');
  const sides=s.split('->');if(sides.length!==2)return null;
  const clean=x=>x.trim().replace(/^\d+\s*/,'').replace(/\s+/g,'');
  const left=sides[0].split('+').map(clean).filter(Boolean);
  const right=sides[1].split('+').map(clean).filter(Boolean);
  if(!left.length||!right.length)return null;
  const species=left.concat(right);
  const parsed=species.map(tParseFormula);
  if(parsed.some(p=>!Object.keys(p).length))return null;
  const els=[...new Set(parsed.flatMap(p=>Object.keys(p)))];
  const n=species.length;
  const A=els.map(el=>parsed.map((p,idx)=>(idx<left.length?1:-1)*(p[el]||0)));
  const rows=A.length;const pivots=[];let r=0;
  const M=A.map(row=>row.map(v=>[v,1]));
  const frac=(a,b)=>{if(b<0){a=-a;b=-b;}const g=tGcd(Math.abs(a),b)||1;return[a/g,b/g];};
  const sub=(x,y)=>frac(x[0]*y[1]-y[0]*x[1],x[1]*y[1]);
  const mul=(x,y)=>frac(x[0]*y[0],x[1]*y[1]);
  const div=(x,y)=>frac(x[0]*y[1],x[1]*y[0]);
  for(let c=0;c<n&&r<rows;c++){
    let piv=-1;for(let i2=r;i2<rows;i2++)if(M[i2][c][0]!==0){piv=i2;break;}
    if(piv<0)continue;
    const tmp=M[r];M[r]=M[piv];M[piv]=tmp;
    const pv=M[r][c];for(let j=c;j<n;j++)M[r][j]=div(M[r][j],pv);
    for(let i2=0;i2<rows;i2++){
      if(i2!==r&&M[i2][c][0]!==0){const f=M[i2][c];
        for(let j=c;j<n;j++)M[i2][j]=sub(M[i2][j],mul(f,M[r][j]));}
    }
    pivots.push(c);r++;
  }
  const free=[...Array(n).keys()].filter(c=>pivots.indexOf(c)<0);
  if(free.length!==1)return null;
  const x=Array(n).fill(null);x[free[0]]=[1,1];
  pivots.forEach((c,idx)=>{x[c]=frac(-M[idx][free[0]][0],M[idx][free[0]][1]);});
  let lcm=1;x.forEach(v=>{lcm=lcm*v[1]/tGcd(lcm,v[1]);});
  const coef=x.map(v=>v[0]*lcm/v[1]);
  if(coef.some(v=>v<=0))return null;
  let g=0;coef.forEach(v=>g=tGcd(g,v));
  const final=coef.map(v=>v/g);
  return {left,right,species,coef:final,els,parsed};
}
function tEqText(b){
  const fmt=(arr,off)=>arr.map((sp,k)=>(b.coef[off+k]>1?tBn(b.coef[off+k]):'')+tChem(sp)).join(' + ');
  return fmt(b.left,0)+' → '+fmt(b.right,b.left.length);
}
function tEqPlain(b){
  const fmt=(arr,off)=>arr.map((sp,k)=>(b.coef[off+k]>1?b.coef[off+k]:'')+sp).join(' + ');
  return fmt(b.left,0)+' -> '+fmt(b.right,b.left.length);
}

/* ---------- tool registry ---------- */
const TOOL_CATS=[
  {id:'all',label:'সব টুল'},
  {id:'calc',label:'🧮 হিসাব করো'},
  {id:'physical',label:'🌡️ ভৌত রসায়নের হিসাব'},
  {id:'energy',label:'⚡ তাপ ও তড়িৎ হিসাব'},
  {id:'structure',label:'⚛️ গঠন বোঝো'},
  {id:'ref',label:'📚 মুখস্থ ও রেফারেন্স'}
];
const TOOLS=[
 {id:'units',cat:'calc',icon:'📏',color:'#2563eb',title:'একক রূপান্তর',desc:'ভর, আয়তন, ঘনমাত্রা, চাপ, তাপমাত্রা ও শক্তির একক বদলান',kw:'unit convert gram litre atm pascal joule kelvin celsius একক'},
 {id:'conc',cat:'calc',icon:'🧪',color:'#0e7490',title:'ঘনমাত্রা ক্যালকুলেটর',desc:'মোলারিটি, মোলালিটি, নরমালিটি, ppm, % ও লঘুকরণ C₁V₁=C₂V₂',kw:'molarity molality normality ppm dilution concentration ঘনমাত্রা লঘুকরণ'},
 {id:'stoich',cat:'calc',icon:'⚖️',color:'#7c3aed',title:'স্টয়কিওমেট্রি ও ফলন',desc:'সমীকরণ থেকে সীমাবদ্ধ বিক্রিয়ক, তাত্ত্বিক ও শতকরা ফলন',kw:'stoichiometry limiting reagent yield mole স্টয়কিওমেট্রি ফলন'},
 {id:'molarmass',cat:'calc',icon:'🔢',color:'#db2777',title:'মোলার ভর ও সংযুক্তি',desc:'যেকোনো সংকেতের মোলার ভর ও মৌলের শতকরা ভর',kw:'molar mass percent composition মোলার ভর'},
 {id:'sigfig',cat:'calc',icon:'🎯',color:'#b45309',title:'সার্থক অঙ্ক ও লগ',desc:'Significant figures, বৈজ্ঞানিক সংকেত, log/antilog অনুশীলন',kw:'significant figures scientific notation log antilog সার্থক'},
 {id:'gas',cat:'physical',icon:'🎈',color:'#0284c7',title:'গ্যাসের সূত্র',desc:'PV=nRT — যেকোনো চলক বের করুন, সঙ্গে সম্মিলিত গ্যাস সূত্র',kw:'gas law pv nrt boyle charles গ্যাস'},
 {id:'ph',cat:'physical',icon:'💧',color:'#047857',title:'pH ও বাফার',desc:'pH/pOH/[H⁺]/[OH⁻], দুর্বল অম্ল-ক্ষার, Ka/Kb ও Henderson–Hasselbalch',kw:'ph poh buffer ka kb acid base বাফার অম্ল'},
 {id:'equil',cat:'physical',icon:'⇌',color:'#4d7c0f',title:'সাম্য ধ্রুবক Kc/Kp',desc:'Kc হিসাব, Kp⇌Kc রূপান্তর ও Q দিয়ে বিক্রিয়ার দিক',kw:'equilibrium kc kp reaction quotient সাম্য'},
 {id:'kinetics',cat:'physical',icon:'⏱️',color:'#c2410c',title:'বিক্রিয়ার গতিবিদ্যা',desc:'হারের সূত্র, অর্ধায়ু (0/1/2 ক্রম) ও Arrhenius সমীকরণ',kw:'kinetics rate half life arrhenius গতিবিদ্যা অর্ধায়ু'},
 {id:'thermo',cat:'energy',icon:'🔥',color:'#dc2626',title:'তাপ রসায়ন',desc:'q=mcΔT, Hess-এর সূত্র, ΔG ও স্বতঃস্ফূর্ততা যাচাই',kw:'thermochemistry enthalpy hess gibbs calorimetry তাপ'},
 {id:'electro',cat:'energy',icon:'🔋',color:'#b45309',title:'তড়িৎ রসায়ন',desc:'প্রমাণ বিভব, কোষের E°, Nernst ও Faraday-এর তড়িৎ বিশ্লেষণ',kw:'electrochemistry cell potential nernst faraday তড়িৎ কোষ'},
 {id:'atomic',cat:'structure',icon:'⚛️',color:'#4f46e5',title:'পারমাণবিক গঠন',desc:'ইলেকট্রন বিন্যাস, কোয়ান্টাম সংখ্যা যাচাই ও আইসোটোপের প্রাচুর্য',kw:'electron configuration quantum numbers isotope ইলেকট্রন বিন্যাস'},
 {id:'balancer',cat:'structure',icon:'🧮',color:'#9333ea',title:'সমীকরণ ব্যালান্সার',desc:'সমীকরণ ব্যালান্স করে পরমাণু মিলিয়ে যাচাই দেখুন',kw:'balance equation ব্যালান্স সমীকরণ'},
 {id:'formulas',cat:'ref',icon:'📐',color:'#0f766e',title:'সূত্রের শিট',desc:'বিষয়ভিত্তিক সব সূত্র — খুঁজুন, কপি করুন, প্রিয়তে রাখুন',kw:'formula sheet সূত্র'},
 {id:'reference',cat:'ref',icon:'🗂️',color:'#be185d',title:'রেফারেন্স কার্ড',desc:'আয়নের চার্জ, দ্রাব্যতা, শিখা পরীক্ষা, কার্যকরী মূলক, নামকরা বিক্রিয়া',kw:'ion charge solubility flame test functional group আয়ন দ্রাব্যতা শিখা'},
 {id:'element',cat:'ref',icon:'🔍',color:'#0369a1',title:'মৌল খুঁজুন',desc:'নাম/প্রতীক/Z দিয়ে মৌলের তথ্য ও ইলেকট্রন বিন্যাস',kw:'element lookup periodic মৌল পর্যায়'}
];
const toolById=id=>TOOLS.find(t=>t.id===id);
let toolCat='all',toolQuery='';

function toolFavs(){const v=lsGet('nucs_tool_fav',[]);return Array.isArray(v)?v:[];}
function toolRecent(){const v=lsGet('nucs_tool_recent',[]);return Array.isArray(v)?v.filter(id=>toolById(id)):[];}
window.toolToggleFav=function(id,ev){
  if(ev)ev.stopPropagation();
  let favs=toolFavs();
  favs=favs.indexOf(id)>=0?favs.filter(x=>x!==id):favs.concat(id);
  lsSet('nucs_tool_fav',favs);
  if(document.getElementById('toolGrid'))toolPaintGrid();
  const star=document.getElementById('toolFavStar');
  if(star)star.textContent=favs.indexOf(id)>=0?'★ প্রিয়তে আছে':'☆ প্রিয়তে রাখুন';
};
function toolCard(t){
  const fav=toolFavs().indexOf(t.id)>=0;
  return '<div class="th-card" role="button" tabindex="0" onclick="toolOpen(\''+t.id+'\')" '+
    'onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();toolOpen(\''+t.id+'\')}">'+
    '<button type="button" class="th-star'+(fav?' on':'')+'" aria-label="প্রিয়তে রাখুন" '+
    'onclick="toolToggleFav(\''+t.id+'\',event)">'+(fav?'★':'☆')+'</button>'+
    '<span class="th-icon" style="background:linear-gradient(140deg,'+t.color+','+t.color+'99)">'+t.icon+'</span>'+
    '<b class="th-card-title">'+tEsc(t.title)+'</b>'+(t.simple?'<span class="th-simple">('+tEsc(t.simple)+')</span>':'')+
    '<span class="th-card-desc">'+tEsc(t.desc)+'</span>'+
    '<span class="th-card-go">খুলুন →</span></div>';
}
function toolPaintGrid(){
  const grid=document.getElementById('toolGrid');if(!grid)return;
  const q=toolQuery.trim().toLowerCase();
  const list=TOOLS.filter(t=>(toolCat==='all'||t.cat===toolCat)&&
    (!q||(t.title+' '+t.desc+' '+t.kw).toLowerCase().indexOf(q)>=0));
  grid.innerHTML=list.length?list.map(toolCard).join('')
    :'<p class="empty">কোনো টুল পাওয়া যায়নি। অন্য শব্দে খুঁজুন।</p>';
  const favs=toolFavs().map(toolById).filter(Boolean);
  const rec=toolRecent().map(toolById).filter(Boolean);
  const strip=document.getElementById('toolStrip');
  if(strip){
    let h='';
    if(favs.length)h+='<div class="th-strip"><span class="th-strip-label">★ প্রিয় টুল</span>'+
      favs.map(t=>'<button type="button" class="th-chip" onclick="toolOpen(\''+t.id+'\')">'+t.icon+' '+tEsc(t.title)+'</button>').join('')+'</div>';
    if(rec.length)h+='<div class="th-strip"><span class="th-strip-label">🕘 সাম্প্রতিক</span>'+
      rec.map(t=>'<button type="button" class="th-chip" onclick="toolOpen(\''+t.id+'\')">'+t.icon+' '+tEsc(t.title)+'</button>').join('')+'</div>';
    strip.innerHTML=h;
  }
}
window.toolSetCat=function(cat){
  toolCat=cat;
  document.querySelectorAll('.th-cat').forEach(b=>b.classList.toggle('active',b.dataset.cat===cat));
  toolPaintGrid();
};
window.toolSearch=function(v){toolQuery=v;toolPaintGrid();};

function showTools(){
  setTab('tools');
  app.innerHTML=
  '<div class="th-hero"><span class="th-hero-icon">🧰</span><div>'+
    '<h2>স্টাডি টুলস</h2>'+
    '<p>'+tBn(TOOLS.length)+'টি রসায়ন টুল এক জায়গায় — প্রতিটিতে ধাপে ধাপে সমাধান, উদাহরণ আর কপি করার সুবিধা।</p></div></div>'+
  '<div class="th-search"><input type="search" id="toolSearchInput" placeholder="টুল খুঁজুন… যেমন: pH, ফলন, বাফার, একক" '+
    'value="'+tEsc(toolQuery)+'" oninput="toolSearch(this.value)" aria-label="টুল খুঁজুন"></div>'+
  '<div class="th-cats">'+TOOL_CATS.map(c=>'<button type="button" class="th-cat'+(toolCat===c.id?' active':'')+
    '" data-cat="'+c.id+'" onclick="toolSetCat(\''+c.id+'\')">'+c.label+'</button>').join('')+'</div>'+
  '<div id="toolStrip"></div>'+
  '<div class="th-grid" id="toolGrid"></div>';
  toolPaintGrid();
}
window.showTools=showTools;

window.toolOpen=function(id,fromRestore){
  const t=toolById(id);if(!t)return;
  if(!fromRestore&&typeof navGo==='function')
    navGo('tool:'+id,'স্টাডি টুলস · '+t.title,()=>{showTools();toolOpen(id,true);});
  let rec=toolRecent().filter(x=>x!==id);rec.unshift(id);lsSet('nucs_tool_recent',rec.slice(0,6));
  setTab('tools');
  const fav=toolFavs().indexOf(id)>=0;
  app.innerHTML=
  '<button type="button" class="th-btn2 th-back" onclick="toolBackHub()">← সব টুল</button>'+
  '<div class="th-tool-head"><span class="th-icon th-icon-lg" style="background:linear-gradient(140deg,'+t.color+','+t.color+'99)">'+t.icon+'</span>'+
    '<div class="th-tool-titles"><h2>'+tEsc(t.title)+(t.simple?' <span class="th-simple">('+tEsc(t.simple)+')</span>':'')+'</h2><p>'+tEsc(t.desc)+'</p></div>'+
    '<button type="button" class="th-btn2" id="toolFavStar" onclick="toolToggleFav(\''+id+'\',event)">'+(fav?'★ প্রিয়তে আছে':'☆ প্রিয়তে রাখুন')+'</button></div>'+
  '<div class="th-panel" id="toolPanel">'+TOOL_RENDER[id]()+'</div>';
  if(TOOL_INIT[id])TOOL_INIT[id]();
  if(typeof scrollToContent==='function')scrollToContent();
};
window.toolBackHub=function(){
  if(typeof navGo==='function')navGo('view:tools','স্টাডি টুলস',()=>showTools());
  showTools();
  if(typeof scrollToContent==='function')scrollToContent();
};

/* ---------- shared field builders ---------- */
function fNum(id,label,ph){
  return '<label class="th-field"><span>'+label+'</span>'+
    '<input id="'+id+'" inputmode="decimal" autocomplete="off" placeholder="'+tEsc(ph||'')+'"></label>';
}
function fText(id,label,ph){
  return '<label class="th-field"><span>'+label+'</span>'+
    '<input id="'+id+'" autocomplete="off" placeholder="'+tEsc(ph||'')+'"></label>';
}
function fSel(id,label,options){
  return '<label class="th-field"><span>'+label+'</span><select id="'+id+'">'+
    options.map(o=>'<option value="'+tEsc(o[0])+'">'+tEsc(o[1])+'</option>').join('')+'</select></label>';
}
function fActions(toolId,outId){
  return '<div class="th-actions">'+
    '<button type="button" onclick="toolCalc(\''+toolId+'\')">হিসাব করুন</button>'+
    '<button type="button" class="th-btn2" onclick="toolExample(\''+toolId+'\')">💡 উদাহরণ দেখুন</button></div>'+
    '<div class="th-out" id="'+outId+'" aria-live="polite"></div>';
}
function fNote(html){return '<p class="th-note">'+html+'</p>';}
function setVals(map){
  for(const id in map){const el=document.getElementById(id);if(el)el.value=map[id];}
}

/* ---------- renders ---------- */
const UNIT_GROUPS={
  mass:{label:'ভর',base:'g',units:{mg:0.001,g:1,kg:1000,tonne:1e6,lb:453.592}},
  volume:{label:'আয়তন',base:'L',units:{mL:0.001,L:1,'m³':1000,'cm³':0.001,gal:3.78541}},
  pressure:{label:'চাপ',base:'atm',units:{atm:1,Pa:1/101325,kPa:1000/101325,bar:0.986923,mmHg:1/760,torr:1/760,psi:0.068046}},
  energy:{label:'শক্তি',base:'J',units:{J:1,kJ:1000,cal:4.184,kcal:4184,'eV (প্রতি কণা)':1.602e-19}},
  amount:{label:'পদার্থের পরিমাণ',base:'mol',units:{mmol:0.001,mol:1,kmol:1000}},
  conc:{label:'ঘনমাত্রা',base:'mol/L',units:{'mol/L (M)':1,'mmol/L':0.001,'µmol/L':1e-6}},
  length:{label:'দৈর্ঘ্য',base:'m',units:{nm:1e-9,'µm':1e-6,mm:0.001,cm:0.01,m:1,km:1000,'Å':1e-10}}
};
const TOOL_RENDER={
units(){
  return fNote('তাপমাত্রার জন্য আলাদা হিসাব নিচে আছে (°C, K, °F)। বাকি সব একক গুণক দিয়ে বদলায়।')+
  '<div class="th-form">'+
  fSel('uGroup','রাশি',Object.keys(UNIT_GROUPS).map(k=>[k,UNIT_GROUPS[k].label]))+
  fNum('uVal','মান','2.5')+
  '<label class="th-field"><span>থেকে</span><select id="uFrom"></select></label>'+
  '<label class="th-field"><span>তে</span><select id="uTo"></select></label></div>'+
  '<div class="th-actions"><button type="button" onclick="toolUnitsFill();toolCalc(\'units\')">হিসাব করুন</button>'+
  '<button type="button" class="th-btn2" onclick="toolExample(\'units\')">💡 উদাহরণ দেখুন</button></div>'+
  '<div class="th-out" id="uOut" aria-live="polite"></div>'+
  '<h3 class="th-sub">🌡️ তাপমাত্রা</h3><div class="th-form">'+
  fNum('uTemp','তাপমাত্রা','25')+
  fSel('uTempFrom','থেকে',[['C','°C (সেলসিয়াস)'],['K','K (কেলভিন)'],['F','°F (ফারেনহাইট)']])+
  fSel('uTempTo','তে',[['K','K (কেলভিন)'],['C','°C (সেলসিয়াস)'],['F','°F (ফারেনহাইট)']])+'</div>'+
  '<div class="th-actions"><button type="button" onclick="toolTempCalc()">তাপমাত্রা বদলান</button></div>'+
  '<div class="th-out" id="uTempOut" aria-live="polite"></div>'+
  '<script>toolUnitsFill()<\/script>';
},
conc(){
  return '<div class="th-form">'+
  fSel('cMode','কী বের করবেন?',[
    ['molarity','মোলারিটি (mol/L) — ভর ও আয়তন থেকে'],
    ['molality','মোলালিটি (mol/kg) — ভর ও দ্রাবকের ভর থেকে'],
    ['normality','নরমালিটি (eq/L) — মোলারিটি থেকে'],
    ['ppm','ppm / শতকরা ঘনমাত্রা'],
    ['dilution','লঘুকরণ C₁V₁ = C₂V₂']])+'</div>'+
  '<div id="cFields"></div>'+
  fActions('conc','cOut')+
  '<script>toolConcFields()<\/script>';
},
stoich(){
  return fNote('সমীকরণ লিখুন (ব্যালান্স না থাকলেও চলবে)। একটি বিক্রিয়কের পরিমাণ দিন, চাইলে দ্বিতীয় বিক্রিয়কও দিন — সীমাবদ্ধ বিক্রিয়ক বের করে দেব।')+
  '<div class="th-form">'+
  fText('sEq','সমীকরণ','CH4 + O2 -> CO2 + H2O')+
  fText('sGiven','যে বিক্রিয়কের পরিমাণ জানা (সংকেত)','CH4')+
  fNum('sAmount','পরিমাণ','16')+
  fSel('sUnit','একক',[['g','গ্রাম (g)'],['mol','মোল (mol)']])+
  fText('sGiven2','দ্বিতীয় বিক্রিয়ক (ঐচ্ছিক)','O2')+
  fNum('sAmount2','দ্বিতীয়টির পরিমাণ (ঐচ্ছিক)','32')+
  fText('sProduct','যে উৎপাদের ফলন চাই (সংকেত)','CO2')+
  fNum('sActual','প্রকৃত ফলন g (ঐচ্ছিক, % ফলনের জন্য)','')+
  '</div>'+fActions('stoich','sOut');
},
molarmass(){
  return fNote('বন্ধনী ও হাইড্রেটও চলবে — যেমন Ca(OH)2, CuSO4.5H2O, K4[Fe(CN)6]।')+
  '<div class="th-form">'+fText('mFormula','রাসায়নিক সংকেত','H2SO4')+'</div>'+
  fActions('molarmass','mOut');
},
sigfig(){
  return '<div class="th-form">'+
  fSel('sfMode','কী করবেন?',[
    ['count','সার্থক অঙ্ক গণনা'],
    ['round','নির্দিষ্ট সার্থক অঙ্কে রাউন্ড'],
    ['sci','বৈজ্ঞানিক সংকেতে রূপান্তর'],
    ['log','log₁₀ ও antilog']])+
  fText('sfVal','সংখ্যা','0.00450')+
  fNum('sfN','সার্থক অঙ্কের সংখ্যা (রাউন্ডের জন্য)','3')+
  '</div>'+fActions('sigfig','sfOut');
},
gas(){
  return fNote('যে চলকটি বের করতে চান সেটি খালি রাখুন, বাকি তিনটি পূরণ করুন। R = 0.08206 L·atm·mol⁻¹·K⁻¹।')+
  '<div class="th-form">'+
  fNum('gP','চাপ P (atm)','1')+
  fNum('gV','আয়তন V (L)','')+
  fNum('gN','মোল সংখ্যা n (mol)','0.5')+
  fNum('gT','তাপমাত্রা T (K)','298')+
  '</div>'+fActions('gas','gOut')+
  '<h3 class="th-sub">সম্মিলিত গ্যাস সূত্র P₁V₁/T₁ = P₂V₂/T₂</h3>'+
  fNote('ছয়টির মধ্যে যেকোনো একটি খালি রাখুন।')+
  '<div class="th-form">'+
  fNum('gP1','P₁ (atm)','1')+fNum('gV1','V₁ (L)','2')+fNum('gT1','T₁ (K)','300')+
  fNum('gP2','P₂ (atm)','2')+fNum('gV2','V₂ (L)','')+fNum('gT2','T₂ (K)','300')+
  '</div><div class="th-actions"><button type="button" onclick="toolGasCombined()">হিসাব করুন</button></div>'+
  '<div class="th-out" id="gOut2" aria-live="polite"></div>';
},
ph(){
  return '<div class="th-form">'+
  fSel('pMode','হিসাবের ধরন',[
    ['fromH','[H⁺] থেকে pH'],
    ['fromPH','pH থেকে [H⁺], [OH⁻], pOH'],
    ['strong','শক্তিশালী অম্ল/ক্ষারের pH'],
    ['weak','দুর্বল অম্ল/ক্ষার (Ka/Kb দেওয়া)'],
    ['buffer','বাফার — Henderson–Hasselbalch']])+'</div>'+
  '<div id="pFields"></div>'+
  fActions('ph','pOut')+
  '<script>toolPhFields()<\/script>';
},
equil(){
  return '<div class="th-form">'+
  fSel('eMode','হিসাবের ধরন',[
    ['kc','সাম্য ঘনমাত্রা থেকে Kc'],
    ['kpkc','Kp ⇌ Kc রূপান্তর'],
    ['q','Q বের করে বিক্রিয়ার দিক']])+'</div>'+
  '<div id="eFields"></div>'+
  fActions('equil','eOut')+
  '<script>toolEquilFields()<\/script>';
},
kinetics(){
  return '<div class="th-form">'+
  fSel('kMode','হিসাবের ধরন',[
    ['halflife','অর্ধায়ু ও অবশিষ্ট ঘনমাত্রা'],
    ['rate','হারের সূত্র rate = k[A]ᵐ[B]ⁿ'],
    ['arrhenius','Arrhenius — তাপমাত্রায় k-এর পরিবর্তন']])+'</div>'+
  '<div id="kFields"></div>'+
  fActions('kinetics','kOut')+
  '<script>toolKineticsFields()<\/script>';
},
thermo(){
  return '<div class="th-form">'+
  fSel('tMode','হিসাবের ধরন',[
    ['q','তাপ q = mcΔT'],
    ['gibbs','ΔG = ΔH − TΔS ও স্বতঃস্ফূর্ততা'],
    ['hess','Hess — গঠন তাপ থেকে ΔH° বিক্রিয়া']])+'</div>'+
  '<div id="tFields"></div>'+
  fActions('thermo','tOut')+
  '<script>toolThermoFields()<\/script>';
},
electro(){
  return '<div class="th-form">'+
  fSel('elMode','হিসাবের ধরন',[
    ['cell','গ্যালভানিক কোষের E° (প্রমাণ বিভব থেকে)'],
    ['nernst','Nernst সমীকরণ'],
    ['faraday','Faraday — তড়িৎ বিশ্লেষণে জমা ভর']])+'</div>'+
  '<div id="elFields"></div>'+
  fActions('electro','elOut')+
  '<script>toolElectroFields()<\/script>';
},
atomic(){
  return '<div class="th-form">'+
  fSel('aMode','হিসাবের ধরন',[
    ['config','ইলেকট্রন বিন্যাস (মৌল/আয়ন)'],
    ['quantum','কোয়ান্টাম সংখ্যা যাচাই (n, l, m, s)'],
    ['isotope','আইসোটোপ থেকে গড় পারমাণবিক ভর']])+'</div>'+
  '<div id="aFields"></div>'+
  fActions('atomic','aOut')+
  '<script>toolAtomicFields()<\/script>';
},
balancer(){
  return fNote('সমীকরণ লিখুন — সহগ না দিলেও চলবে। বাংলা সংখ্যা ও → চিহ্নও চলবে।')+
  '<div class="th-form">'+fText('bEq','সমীকরণ','C3H8 + O2 -> CO2 + H2O')+'</div>'+
  fActions('balancer','bOut');
},
formulas(){
  return '<div class="th-search"><input type="search" id="fSearch" placeholder="সূত্র খুঁজুন… যেমন: বাফার, গ্যাস, ΔG" '+
    'oninput="toolFormulaPaint()" aria-label="সূত্র খুঁজুন"></div>'+
  '<div class="th-cats" id="fCats"></div>'+
  '<div id="fList"></div>'+
  '<script>toolFormulaInit()<\/script>';
},
reference(){
  return '<div class="th-cats" id="rCats"></div><div id="rBody"></div>'+
  '<script>toolRefInit()<\/script>';
},
element(){
  return fNote('প্রতীক (Fe), বাংলা নাম (আয়রন/লোহা) বা পারমাণবিক সংখ্যা (26) দিয়ে খুঁজুন। পুরো সারণির জন্য ওপরের “পর্যায় সারণি” ট্যাব দেখুন।')+
  '<div class="th-form">'+fText('elQuery','মৌল খুঁজুন','Fe')+'</div>'+
  fActions('element','elOut2');
}
};

/* ---------- dynamic field sets ---------- */
window.toolUnitsFill=function(){
  const g=UNIT_GROUPS[tSel('uGroup')||'mass'];if(!g)return;
  const opts=Object.keys(g.units).map(u=>'<option value="'+tEsc(u)+'">'+tEsc(u)+'</option>').join('');
  const from=document.getElementById('uFrom'),to=document.getElementById('uTo');
  if(from&&!from.options.length){from.innerHTML=opts;to.innerHTML=opts;
    to.selectedIndex=Math.min(1,to.options.length-1);}
  const grp=document.getElementById('uGroup');
  if(grp&&!grp.dataset.wired){grp.dataset.wired='1';
    grp.addEventListener('change',()=>{
      const gg=UNIT_GROUPS[grp.value];
      const o=Object.keys(gg.units).map(u=>'<option value="'+tEsc(u)+'">'+tEsc(u)+'</option>').join('');
      from.innerHTML=o;to.innerHTML=o;to.selectedIndex=Math.min(1,to.options.length-1);
    });}
};
window.toolTempCalc=function(){
  const v=tVal('uTemp'),from=tSel('uTempFrom'),to=tSel('uTempTo');
  if(isNaN(v))return tError('uTempOut','তাপমাত্রার মান দিন।');
  let c=from==='C'?v:from==='K'?v-273.15:(v-32)*5/9;
  if(c<-273.15)return tError('uTempOut','পরম শূন্যের (−273.15 °C) নিচে তাপমাত্রা সম্ভব নয়।');
  const out=to==='C'?c:to==='K'?c+273.15:c*9/5+32;
  const sym={C:'°C',K:'K',F:'°F'};
  tResult('uTempOut',tFmt(v)+' '+sym[from]+' = <b>'+tFmt(out,6)+' '+sym[to]+'</b>',
    ['আগে সেলসিয়াসে: '+tFmt(c)+' °C','K = °C + 273.15 · °F = °C×9/5 + 32'],
    tPlain(v)+' '+sym[from]+' = '+tPlain(out)+' '+sym[to]);
};
window.toolConcFields=function(){
  const mode=tSel('cMode'),box=document.getElementById('cFields');if(!box)return;
  const F={
    molarity:'<div class="th-form">'+fText('cFormula','দ্রাবের সংকেত (মোলার ভরের জন্য)','NaOH')+
      fNum('cMass','দ্রাবের ভর (g)','4')+fNum('cVol','দ্রবণের আয়তন (mL)','250')+'</div>',
    molality:'<div class="th-form">'+fText('cFormula','দ্রাবের সংকেত','NaCl')+
      fNum('cMass','দ্রাবের ভর (g)','5.85')+fNum('cSolvent','দ্রাবকের ভর (g)','500')+'</div>',
    normality:'<div class="th-form">'+fNum('cM','মোলারিটি (mol/L)','0.5')+
      fNum('cEq','তুল্যাংক সংখ্যা (n-factor)','2')+'</div>'+
      fNote('n-factor: অম্লের ক্ষেত্রে প্রতিস্থাপনযোগ্য H⁺ সংখ্যা (H₂SO₄ → 2), ক্ষারের ক্ষেত্রে OH⁻ সংখ্যা।'),
    ppm:'<div class="th-form">'+fNum('cMass','দ্রাবের ভর (mg)','5')+
      fNum('cVol','দ্রবণের আয়তন (L)','1')+'</div>'+
      fNote('পানির লঘু দ্রবণে 1 ppm ≈ 1 mg/L। শতকরা (w/v) = g/100 mL।'),
    dilution:'<div class="th-form">'+fNum('cC1','প্রাথমিক ঘনমাত্রা C₁ (M)','2')+
      fNum('cV1','প্রাথমিক আয়তন V₁ (mL)','')+
      fNum('cC2','কাঙ্ক্ষিত ঘনমাত্রা C₂ (M)','0.5')+
      fNum('cV2','কাঙ্ক্ষিত আয়তন V₂ (mL)','200')+'</div>'+
      fNote('চারটির মধ্যে যেকোনো একটি খালি রাখুন।')
  };
  box.innerHTML=F[mode]||'';
};
window.toolPhFields=function(){
  const mode=tSel('pMode'),box=document.getElementById('pFields');if(!box)return;
  const F={
    fromH:'<div class="th-form">'+fNum('pHconc','[H⁺] ঘনমাত্রা (mol/L)','0.001')+'</div>',
    fromPH:'<div class="th-form">'+fNum('pPH','pH মান','4.5')+'</div>',
    strong:'<div class="th-form">'+fSel('pKind','ধরন',[['acid','শক্তিশালী অম্ল'],['base','শক্তিশালী ক্ষার']])+
      fNum('pConc','ঘনমাত্রা (mol/L)','0.01')+
      fNum('pN','প্রতি অণুতে H⁺/OH⁻ সংখ্যা','1')+'</div>',
    weak:'<div class="th-form">'+fSel('pKind','ধরন',[['acid','দুর্বল অম্ল (Ka)'],['base','দুর্বল ক্ষার (Kb)']])+
      fNum('pConc','ঘনমাত্রা C (mol/L)','0.1')+
      fNum('pK','Ka বা Kb (যেমন 1.8e-5)','1.8e-5')+'</div>'+
      fNote('আসন্ন সূত্র [H⁺] ≈ √(Ka·C) ব্যবহার করা হয়; বিয়োজন 5%-এর বেশি হলে সতর্কবার্তা দেখাবে।'),
    buffer:'<div class="th-form">'+fNum('pKa','অম্লের pKa','4.76')+
      fNum('pSalt','লবণ/অনুবন্ধী ক্ষারের ঘনমাত্রা (M)','0.2')+
      fNum('pAcid','অম্লের ঘনমাত্রা (M)','0.1')+'</div>'+
      fNote('যেমন অ্যাসিটিক অ্যাসিড/সোডিয়াম অ্যাসিটেট বাফার: pKa = 4.76।')
  };
  box.innerHTML=F[mode]||'';
};
window.toolEquilFields=function(){
  const mode=tSel('eMode'),box=document.getElementById('eFields');if(!box)return;
  const F={
    kc:fNote('সাম্যাবস্থার ঘনমাত্রা দিন। উৎপাদ ও বিক্রিয়ক কমা দিয়ে আলাদা করুন, সহগ ঘাত হিসেবে বসবে।')+
      '<div class="th-form">'+fText('eProd','উৎপাদের ঘনমাত্রা (M)','0.4, 0.4')+
      fText('eProdCoef','উৎপাদের সহগ','1, 1')+
      fText('eReact','বিক্রিয়কের ঘনমাত্রা (M)','0.2')+
      fText('eReactCoef','বিক্রিয়কের সহগ','2')+'</div>',
    kpkc:'<div class="th-form">'+fSel('eDir','রূপান্তর',[['kc2kp','Kc → Kp'],['kp2kc','Kp → Kc']])+
      fNum('eK','K-এর মান','0.5')+fNum('eDn','Δn (গ্যাসীয় মোলের পার্থক্য)','1')+
      fNum('eT','তাপমাত্রা T (K)','298')+'</div>'+
      fNote('Kp = Kc(RT)^Δn, R = 0.08206 L·atm·mol⁻¹·K⁻¹।'),
    q:'<div class="th-form">'+fNum('eK','সাম্য ধ্রুবক K','10')+
      fText('eProd','বর্তমান উৎপাদের ঘনমাত্রা (M)','0.1')+
      fText('eProdCoef','উৎপাদের সহগ','1')+
      fText('eReact','বর্তমান বিক্রিয়কের ঘনমাত্রা (M)','0.5')+
      fText('eReactCoef','বিক্রিয়কের সহগ','1')+'</div>'
  };
  box.innerHTML=F[mode]||'';
};
window.toolKineticsFields=function(){
  const mode=tSel('kMode'),box=document.getElementById('kFields');if(!box)return;
  const F={
    halflife:'<div class="th-form">'+fSel('kOrder','বিক্রিয়ার ক্রম',[['1','প্রথম ক্রম'],['0','শূন্য ক্রম'],['2','দ্বিতীয় ক্রম']])+
      fNum('kK','হার ধ্রুবক k','0.02')+
      fNum('kA0','প্রাথমিক ঘনমাত্রা [A]₀ (M)','1')+
      fNum('kTime','সময় t (k-এর একক অনুযায়ী)','50')+'</div>',
    rate:'<div class="th-form">'+fNum('kK','হার ধ্রুবক k','0.5')+
      fNum('kA','[A] (M)','0.2')+fNum('kM','A-এর ক্রম m','1')+
      fNum('kB','[B] (M)','0.3')+fNum('kN','B-এর ক্রম n','2')+'</div>',
    arrhenius:'<div class="th-form">'+fNum('kK1','k₁ (T₁ তাপমাত্রায়)','0.01')+
      fNum('kT1','T₁ (K)','300')+fNum('kT2','T₂ (K)','320')+
      fNum('kEa','সক্রিয়ণ শক্তি Ea (kJ/mol)','50')+'</div>'+
      fNote('ln(k₂/k₁) = −Ea/R × (1/T₂ − 1/T₁), R = 8.314 J·mol⁻¹·K⁻¹।')
  };
  box.innerHTML=F[mode]||'';
};
window.toolThermoFields=function(){
  const mode=tSel('tMode'),box=document.getElementById('tFields');if(!box)return;
  const F={
    q:'<div class="th-form">'+fNum('tM','ভর m (g)','100')+
      fNum('tC','আপেক্ষিক তাপ c (J/g·°C)','4.18')+
      fNum('tDT','তাপমাত্রার পরিবর্তন ΔT (°C)','25')+'</div>'+
      fNote('পানির c = 4.18 J/g·°C। ΔT ধনাত্মক হলে তাপ শোষিত, ঋণাত্মক হলে নির্গত।'),
    gibbs:'<div class="th-form">'+fNum('tDH','ΔH (kJ/mol)','-50')+
      fNum('tDS','ΔS (J/mol·K)','100')+
      fNum('tT','তাপমাত্রা T (K)','298')+'</div>',
    hess:fNote('ΔH°f মান কমা দিয়ে দিন (kJ/mol), সহগ আলাদা ঘরে। যেমন CH₄ দহন: উৎপাদ CO₂(−393.5), H₂O(−285.8×2); বিক্রিয়ক CH₄(−74.8), O₂(0)।')+
      '<div class="th-form">'+fText('tProdH','উৎপাদের ΔH°f (kJ/mol)','-393.5, -285.8')+
      fText('tProdCoef','উৎপাদের সহগ','1, 2')+
      fText('tReactH','বিক্রিয়কের ΔH°f (kJ/mol)','-74.8, 0')+
      fText('tReactCoef','বিক্রিয়কের সহগ','1, 2')+'</div>'
  };
  box.innerHTML=F[mode]||'';
};
const STD_POTENTIALS=[
 ['Li⁺/Li',-3.04],['K⁺/K',-2.93],['Ca²⁺/Ca',-2.87],['Na⁺/Na',-2.71],
 ['Mg²⁺/Mg',-2.37],['Al³⁺/Al',-1.66],['Zn²⁺/Zn',-0.76],['Fe²⁺/Fe',-0.44],
 ['Ni²⁺/Ni',-0.25],['Sn²⁺/Sn',-0.14],['Pb²⁺/Pb',-0.13],['H⁺/H₂',0.00],
 ['Cu²⁺/Cu',0.34],['Ag⁺/Ag',0.80],['Hg²⁺/Hg',0.85],['Au³⁺/Au',1.50]
];
window.toolElectroFields=function(){
  const mode=tSel('elMode'),box=document.getElementById('elFields');if(!box)return;
  const opts=STD_POTENTIALS.map((p,i)=>[String(i),p[0]+'  ('+tBn(p[1].toFixed(2))+' V)']);
  const F={
    cell:'<div class="th-form">'+fSel('elAnode','অ্যানোড (জারণ)',opts)+
      fSel('elCathode','ক্যাথোড (বিজারণ)',opts)+'</div>'+
      fNote('E°cell = E°cathode − E°anode। ধনাত্মক হলে গ্যালভানিক কোষ নিজে চলবে।'),
    nernst:'<div class="th-form">'+fNum('elE0','E° (V)','1.10')+
      fNum('elN','ইলেকট্রন সংখ্যা n','2')+
      fNum('elQ','বিক্রিয়া ভাগফল Q','0.01')+
      fNum('elT','তাপমাত্রা T (K)','298')+'</div>'+
      fNote('E = E° − (RT/nF)·ln Q। 25 °C-এ E = E° − (0.0592/n)·log Q।'),
    faraday:'<div class="th-form">'+fText('elFormula','জমা হওয়া মৌলের সংকেত','Cu')+
      fNum('elZ','আয়নের চার্জ z (Cu²⁺ → 2)','2')+
      fNum('elI','তড়িৎপ্রবাহ I (A)','2')+
      fNum('elTime','সময় (মিনিট)','30')+'</div>'+
      fNote('m = (I·t·M)/(z·F), F = 96485 C/mol।')
  };
  box.innerHTML=F[mode]||'';
  if(mode==='cell'){setVals({elAnode:'6',elCathode:'12'});}
};
window.toolAtomicFields=function(){
  const mode=tSel('aMode'),box=document.getElementById('aFields');if(!box)return;
  const F={
    config:'<div class="th-form">'+fText('aSpecies','মৌল বা আয়ন (যেমন Fe, Fe3+, O2-)','Fe')+'</div>'+
      fNote('Cr, Cu-এর মতো ব্যতিক্রমী বিন্যাসও ঠিকমতো দেখাবে।'),
    quantum:'<div class="th-form">'+fNum('aN','প্রধান কোয়ান্টাম সংখ্যা n','3')+
      fNum('aL','অ্যাজিমুথাল l','2')+fNum('aM','চৌম্বকীয় m','-1')+
      fSel('aS','স্পিন s',[['0.5','+½'],['-0.5','−½']])+'</div>',
    isotope:fNote('প্রতিটি আইসোটোপের ভর ও প্রাচুর্য (%) কমা দিয়ে দিন। যেমন Cl: 35 (75.8%), 37 (24.2%)।')+
      '<div class="th-form">'+fText('aMasses','আইসোটোপের ভর','34.969, 36.966')+
      fText('aAbund','প্রাচুর্য (%)','75.78, 24.22')+'</div>'
  };
  box.innerHTML=F[mode]||'';
};
['cMode','pMode','eMode','kMode','tMode','elMode','aMode'].forEach(function(){});
document.addEventListener('change',function(ev){
  const map={cMode:'toolConcFields',pMode:'toolPhFields',eMode:'toolEquilFields',
    kMode:'toolKineticsFields',tMode:'toolThermoFields',elMode:'toolElectroFields',
    aMode:'toolAtomicFields'};
  if(map[ev.target.id]&&typeof window[map[ev.target.id]]==='function')window[map[ev.target.id]]();
});
const TOOL_INIT={units:()=>window.toolUnitsFill(),conc:()=>window.toolConcFields(),
  ph:()=>window.toolPhFields(),equil:()=>window.toolEquilFields(),
  kinetics:()=>window.toolKineticsFields(),thermo:()=>window.toolThermoFields(),
  electro:()=>window.toolElectroFields(),atomic:()=>window.toolAtomicFields(),
  formulas:()=>window.toolFormulaInit(),reference:()=>window.toolRefInit()};

/* ---------- calculations ---------- */
function parseList(id){
  const s=tStr(id);if(!s)return null;
  const parts=s.split(/[,\s]+/).filter(Boolean).map(tParse);
  return parts.some(isNaN)?null:parts;
}
const TOOL_CALC={
units(){
  const g=UNIT_GROUPS[tSel('uGroup')];const v=tVal('uVal');
  const from=tSel('uFrom'),to=tSel('uTo');
  if(!g||isNaN(v))return tError('uOut','মানটি সংখ্যায় দিন।');
  const base=v*g.units[from],out=base/g.units[to];
  tResult('uOut',tFmt(v)+' '+tEsc(from)+' = <b>'+tFmt(out)+' '+tEsc(to)+'</b>',
    ['1 '+tEsc(from)+' = '+tFmt(g.units[from]/g.units[to])+' '+tEsc(to),
     tFmt(v)+' × '+tFmt(g.units[from]/g.units[to])+' = '+tFmt(out)+' '+tEsc(to)],
    tPlain(v)+' '+from+' = '+tPlain(out)+' '+to);
},
conc(){
  const mode=tSel('cMode');
  if(mode==='molarity'||mode==='molality'){
    const f=tStr('cFormula'),mass=tVal('cMass');
    const mm=f?tMolarMass(f):null;
    if(!mm)return tError('cOut','সঠিক সংকেত দিন, যেমন NaOH বা H2SO4।');
    if(!(mass>0))return tError('cOut','দ্রাবের ভর ধনাত্মক সংখ্যায় দিন।');
    const moles=mass/mm.total;
    if(mode==='molarity'){
      const vol=tVal('cVol');if(!(vol>0))return tError('cOut','আয়তন (mL) ধনাত্মক দিন।');
      const M=moles/(vol/1000);
      tResult('cOut','মোলারিটি = <b>'+tFmt(M)+' mol/L</b>',
        [tChem(f)+'-এর মোলার ভর = '+tFmt(mm.total)+' g/mol',
         'মোল সংখ্যা n = '+tFmt(mass)+' ÷ '+tFmt(mm.total)+' = '+tFmt(moles)+' mol',
         'আয়তন = '+tFmt(vol)+' mL = '+tFmt(vol/1000)+' L',
         'M = n/V = '+tFmt(moles)+' ÷ '+tFmt(vol/1000)+' = '+tFmt(M)+' mol/L'],
        'Molarity = '+tPlain(M)+' mol/L');
    }else{
      const solv=tVal('cSolvent');if(!(solv>0))return tError('cOut','দ্রাবকের ভর (g) ধনাত্মক দিন।');
      const m=moles/(solv/1000);
      tResult('cOut','মোলালিটি = <b>'+tFmt(m)+' mol/kg</b>',
        [tChem(f)+'-এর মোলার ভর = '+tFmt(mm.total)+' g/mol',
         'মোল সংখ্যা n = '+tFmt(mass)+' ÷ '+tFmt(mm.total)+' = '+tFmt(moles)+' mol',
         'দ্রাবক = '+tFmt(solv)+' g = '+tFmt(solv/1000)+' kg',
         'm = n/দ্রাবকের kg = '+tFmt(moles)+' ÷ '+tFmt(solv/1000)+' = '+tFmt(m)+' mol/kg'],
        'Molality = '+tPlain(m)+' mol/kg');
    }
  }else if(mode==='normality'){
    const M=tVal('cM'),n=tVal('cEq');
    if(!(M>=0)||!(n>0))return tError('cOut','মোলারিটি ও n-factor সঠিকভাবে দিন।');
    tResult('cOut','নরমালিটি = <b>'+tFmt(M*n)+' eq/L (N)</b>',
      ['N = M × n-factor = '+tFmt(M)+' × '+tFmt(n)+' = '+tFmt(M*n)+' eq/L'],
      'Normality = '+tPlain(M*n)+' eq/L');
  }else if(mode==='ppm'){
    const mg=tVal('cMass'),vol=tVal('cVol');
    if(!(mg>=0)||!(vol>0))return tError('cOut','ভর (mg) ও আয়তন (L) সঠিকভাবে দিন।');
    const ppm=mg/vol, wv=(mg/1000)/(vol*1000)*100;
    tResult('cOut','ঘনমাত্রা = <b>'+tFmt(ppm)+' ppm</b> ≈ '+tFmt(wv)+' % (w/v)',
      ['ppm = mg/L = '+tFmt(mg)+' ÷ '+tFmt(vol)+' = '+tFmt(ppm)+' ppm',
       '% (w/v) = (g ÷ mL) × 100 = '+tFmt(wv)+' %'],
      tPlain(ppm)+' ppm = '+tPlain(wv)+' % w/v');
  }else{ /* dilution */
    const vals={C1:tVal('cC1'),V1:tVal('cV1'),C2:tVal('cC2'),V2:tVal('cV2')};
    const keys=Object.keys(vals),missing=keys.filter(k=>isNaN(vals[k]));
    if(missing.length!==1)return tError('cOut','ঠিক একটি ঘর খালি রাখুন, বাকি তিনটি পূরণ করুন।');
    if(keys.some(k=>!isNaN(vals[k])&&vals[k]<=0))return tError('cOut','সব মান ধনাত্মক হতে হবে।');
    const m=missing[0];
    if(m==='C1')vals.C1=vals.C2*vals.V2/vals.V1;
    if(m==='V1')vals.V1=vals.C2*vals.V2/vals.C1;
    if(m==='C2')vals.C2=vals.C1*vals.V1/vals.V2;
    if(m==='V2')vals.V2=vals.C1*vals.V1/vals.C2;
    const labels={C1:'C₁',V1:'V₁',C2:'C₂',V2:'V₂'};
    const units={C1:'M',V1:'mL',C2:'M',V2:'mL'};
    tResult('cOut',labels[m]+' = <b>'+tFmt(vals[m])+' '+units[m]+'</b>',
      ['C₁V₁ = C₂V₂',
       tFmt(vals.C1)+' × '+tFmt(vals.V1)+' = '+tFmt(vals.C2)+' × '+tFmt(vals.V2)+' = '+tFmt(vals.C1*vals.V1)],
      m+' = '+tPlain(vals[m])+' '+units[m]);
  }
},
stoich(){
  const b=tBalance(tStr('sEq'));
  if(!b)return tError('sOut','সমীকরণটি ব্যালান্স করা যাচ্ছে না — সংকেত ও -> চিহ্ন যাচাই করুন।');
  const given=tStr('sGiven').replace(/\s+/g,''),prod=tStr('sProduct').replace(/\s+/g,'');
  const amt=tVal('sAmount'),unit=tSel('sUnit');
  const gi=b.left.indexOf(given),pi=b.right.indexOf(prod);
  if(gi<0)return tError('sOut','“'+given+'” বিক্রিয়কদের মধ্যে নেই। বিক্রিয়ক: '+b.left.join(', '));
  if(pi<0)return tError('sOut','“'+prod+'” উৎপাদের মধ্যে নেই। উৎপাদ: '+b.right.join(', '));
  if(!(amt>0))return tError('sOut','পরিমাণ ধনাত্মক সংখ্যায় দিন।');
  const mmG=tMolarMass(given),mmP=tMolarMass(prod);
  if(!mmG||!mmP)return tError('sOut','সংকেতে অজানা মৌল আছে।');
  const molesOf=(sp,a,u)=>u==='mol'?a:a/tMolarMass(sp).total;
  let extent=molesOf(given,amt,unit)/b.coef[gi];
  let limiting=given;const steps=['ব্যালান্সড সমীকরণ: '+tEqText(b)];
  steps.push(tChem(given)+': '+tFmt(amt)+' '+unit+' = '+tFmt(molesOf(given,amt,unit))+' mol ÷ সহগ '+tBn(b.coef[gi])+' = বিস্তার '+tFmt(extent));
  const given2=tStr('sGiven2').replace(/\s+/g,''),amt2=tVal('sAmount2');
  if(given2&&amt2>0){
    const gi2=b.left.indexOf(given2);
    if(gi2<0)return tError('sOut','“'+given2+'” বিক্রিয়কদের মধ্যে নেই।');
    if(!tMolarMass(given2))return tError('sOut','দ্বিতীয় সংকেতে অজানা মৌল আছে।');
    const ext2=molesOf(given2,amt2,unit)/b.coef[gi2];
    steps.push(tChem(given2)+': '+tFmt(amt2)+' '+unit+' = '+tFmt(molesOf(given2,amt2,unit))+' mol ÷ সহগ '+tBn(b.coef[gi2])+' = বিস্তার '+tFmt(ext2));
    if(ext2<extent){extent=ext2;limiting=given2;}
    steps.push('সীমাবদ্ধ বিক্রিয়ক: <b>'+tChem(limiting)+'</b> (ছোট বিস্তারটাই আগে শেষ হবে)');
  }
  const prodMoles=extent*b.coef[b.left.length+pi];
  const prodMass=prodMoles*mmP.total;
  steps.push(tChem(prod)+' উৎপন্ন = '+tFmt(extent)+' × সহগ '+tBn(b.coef[b.left.length+pi])+' = '+tFmt(prodMoles)+' mol');
  steps.push('ভর = '+tFmt(prodMoles)+' mol × '+tFmt(mmP.total)+' g/mol = '+tFmt(prodMass)+' g');
  let head='তাত্ত্বিক ফলন: <b>'+tFmt(prodMass)+' g '+tChem(prod)+'</b> ('+tFmt(prodMoles)+' mol)';
  const actual=tVal('sActual');
  if(actual>0){
    const pct=actual/prodMass*100;
    steps.push('শতকরা ফলন = ('+tFmt(actual)+' ÷ '+tFmt(prodMass)+') × 100 = '+tFmt(pct)+' %');
    head+='<br>শতকরা ফলন = <b>'+tFmt(pct)+' %</b>';
  }
  tResult('sOut',head,steps,'Theoretical yield = '+tPlain(prodMass)+' g '+prod);
},
molarmass(){
  const f=tStr('mFormula').replace(/\s+/g,'');
  if(!f)return tError('mOut','সংকেত লিখুন, যেমন H2SO4।');
  const mm=tMolarMass(f);
  if(!mm)return tError('mOut','সংকেতটি বোঝা যাচ্ছে না — মৌলের প্রতীক বড় হাতের অক্ষরে শুরু করুন (H2SO4)।');
  const rows=mm.parts.map(p=>{
    const e=EL_BY_SYM[p.el];
    return tChem(p.el)+' ('+e[2]+') × '+tBn(p.n)+' = '+tFmt(p.mass)+' × '+tBn(p.n)+' = '+tFmt(p.sub)+' g/mol · ভরের '+tFmt(p.sub/mm.total*100,4)+' %';
  });
  tResult('mOut',tChem(f)+'-এর মোলার ভর = <b>'+tFmt(mm.total)+' g/mol</b>',rows,
    f+' molar mass = '+tPlain(mm.total)+' g/mol');
},
sigfig(){
  const mode=tSel('sfMode'),raw=tStr('sfVal').replace(/[\u09E6-\u09EF]/g,d=>String(d.charCodeAt(0)-0x09E6));
  const v=tParse(raw);
  if(isNaN(v))return tError('sfOut','একটি সংখ্যা দিন, যেমন 0.00450।');
  if(mode==='count'){
    let s=raw.replace(/^[+-]/,'');
    let count,why;
    if(/e/i.test(s)){const mant=s.split(/e/i)[0].replace('.','').replace(/^0+/,'');
      count=mant.length;why='বৈজ্ঞানিক সংকেতে শুধু ম্যান্টিসার অঙ্ক গণনা হয়।';}
    else if(s.indexOf('.')>=0){const t=s.replace('.','').replace(/^0+/,'');
      count=t.length;why='দশমিক থাকলে শুরুর শূন্য বাদে সব অঙ্ক (শেষের শূন্যসহ) সার্থক।';}
    else{const t=s.replace(/0+$/,'');count=t.length;
      why='দশমিক না থাকলে শেষের শূন্যগুলো সাধারণত সার্থক নয়।';}
    tResult('sfOut','<b>'+tBn(count)+'টি</b> সার্থক অঙ্ক',[why],
      raw+' has '+count+' significant figures');
  }else if(mode==='round'){
    const n=tVal('sfN');
    if(!(n>=1&&n<=15))return tError('sfOut','সার্থক অঙ্কের সংখ্যা 1–15-এর মধ্যে দিন।');
    const r=v===0?0:Number(v.toPrecision(n));
    tResult('sfOut',tFmt(v)+' → <b>'+tBn(trimNum(r.toPrecision(n)))+'</b> ('+tBn(n)+' সার্থক অঙ্ক)',
      ['প্রথম '+tBn(n)+'টি সার্থক অঙ্ক রেখে পরের অঙ্ক দেখে রাউন্ড করা হয়েছে।'],
      raw+' rounded to '+n+' s.f. = '+r.toPrecision(n));
  }else if(mode==='sci'){
    if(v===0)return tResult('sfOut','<b>0</b>',[],'0');
    const exp=Math.floor(Math.log10(Math.abs(v))),mant=v/Math.pow(10,exp);
    tResult('sfOut',tFmt(v)+' = <b>'+tFmt(mant)+' × 10<sup>'+tBn(exp)+'</sup></b>',
      ['দশমিক বিন্দু '+tBn(Math.abs(exp))+' ঘর '+(exp>=0?'বামে':'ডানে')+' সরানো হয়েছে।'],
      raw+' = '+mant.toPrecision(5)+' x 10^'+exp);
  }else{
    if(v<=0)return tError('sfOut','log-এর জন্য ধনাত্মক সংখ্যা দিন।');
    const lg=Math.log10(v),ln=Math.log(v);
    tResult('sfOut','log₁₀('+tFmt(v)+') = <b>'+tFmt(lg)+'</b> · ln = '+tFmt(ln)+
      '<br>antilog: 10<sup>'+tFmt(v)+'</sup> = <b>'+tFmt(Math.pow(10,v))+'</b>',
      ['log₁₀ মানে 10-এর ঘাত: 10<sup>'+tFmt(lg)+'</sup> = '+tFmt(v),
       'ln হলো e-ভিত্তিক লগ; ln x = 2.303 × log₁₀ x'],
      'log10('+tPlain(v)+') = '+tPlain(lg)+', ln = '+tPlain(ln));
  }
},
gas(){
  const R=0.08206,vals={P:tVal('gP'),V:tVal('gV'),n:tVal('gN'),T:tVal('gT')};
  const keys=Object.keys(vals),missing=keys.filter(k=>isNaN(vals[k]));
  if(missing.length!==1)return tError('gOut','ঠিক একটি ঘর খালি রাখুন, বাকি তিনটি পূরণ করুন।');
  if(keys.some(k=>!isNaN(vals[k])&&vals[k]<=0))return tError('gOut','সব মান ধনাত্মক হতে হবে (T কেলভিনে)।');
  const m=missing[0];
  if(m==='P')vals.P=vals.n*R*vals.T/vals.V;
  if(m==='V')vals.V=vals.n*R*vals.T/vals.P;
  if(m==='n')vals.n=vals.P*vals.V/(R*vals.T);
  if(m==='T')vals.T=vals.P*vals.V/(vals.n*R);
  const units={P:'atm',V:'L',n:'mol',T:'K'};
  tResult('gOut',m+' = <b>'+tFmt(vals[m])+' '+units[m]+'</b>',
    ['PV = nRT, R = 0.08206 L·atm·mol⁻¹·K⁻¹',
     'P = '+tFmt(vals.P)+' atm · V = '+tFmt(vals.V)+' L · n = '+tFmt(vals.n)+' mol · T = '+tFmt(vals.T)+' K'],
    m+' = '+tPlain(vals[m])+' '+units[m]);
},
ph(){
  const mode=tSel('pMode');
  const nature=ph=>ph<7?'অম্লীয়':ph>7?'ক্ষারীয়':'নিরপেক্ষ';
  if(mode==='fromH'){
    const c=tVal('pHconc');if(!(c>0))return tError('pOut','[H⁺] ধনাত্মক ঘনমাত্রা দিন।');
    const ph=-Math.log10(c);
    tResult('pOut','pH = <b>'+tFmt(ph,4)+'</b> · pOH = '+tFmt(14-ph,4)+' · দ্রবণটি '+nature(ph),
      ['pH = −log[H⁺] = −log('+tFmt(c)+') = '+tFmt(ph,4),
       '[OH⁻] = 10⁻¹⁴ ÷ [H⁺] = '+tFmt(1e-14/c)+' mol/L'],
      'pH = '+tPlain(ph,4));
  }else if(mode==='fromPH'){
    const ph=tVal('pPH');if(isNaN(ph))return tError('pOut','pH মান দিন।');
    const h=Math.pow(10,-ph),oh=Math.pow(10,-(14-ph));
    tResult('pOut','[H⁺] = <b>'+tFmt(h)+' mol/L</b> · [OH⁻] = '+tFmt(oh)+' mol/L · pOH = '+tFmt(14-ph,4),
      ['[H⁺] = 10^(−pH) = 10^('+tFmt(-ph,4)+')','pOH = 14 − pH = '+tFmt(14-ph,4),'দ্রবণটি '+nature(ph)],
      '[H+] = '+tPlain(h)+' mol/L, [OH-] = '+tPlain(oh)+' mol/L');
  }else if(mode==='strong'){
    const kind=tSel('pKind'),c=tVal('pConc'),n=tVal('pN')||1;
    if(!(c>0)||!(n>0))return tError('pOut','ঘনমাত্রা ধনাত্মক দিন।');
    const ion=c*n;
    const ph=kind==='acid'?-Math.log10(ion):14+Math.log10(ion);
    tResult('pOut','pH = <b>'+tFmt(ph,4)+'</b> · দ্রবণটি '+nature(ph),
      ['সম্পূর্ণ বিয়োজন: ['+(kind==='acid'?'H⁺':'OH⁻')+'] = '+tFmt(c)+' × '+tBn(n)+' = '+tFmt(ion)+' mol/L',
       kind==='acid'?'pH = −log('+tFmt(ion)+') = '+tFmt(ph,4)
                     :'pOH = −log('+tFmt(ion)+') = '+tFmt(14-ph,4)+', pH = 14 − pOH = '+tFmt(ph,4)],
      'pH = '+tPlain(ph,4));
  }else if(mode==='weak'){
    const kind=tSel('pKind'),c=tVal('pConc'),K=tVal('pK');
    if(!(c>0)||!(K>0))return tError('pOut','ঘনমাত্রা ও Ka/Kb ধনাত্মক দিন।');
    const x=Math.sqrt(K*c),pct=x/c*100;
    const ph=kind==='acid'?-Math.log10(x):14+Math.log10(x);
    const steps=['['+(kind==='acid'?'H⁺':'OH⁻')+'] ≈ √('+(kind==='acid'?'Ka':'Kb')+'·C) = √('+tFmt(K)+' × '+tFmt(c)+') = '+tFmt(x)+' mol/L',
      'বিয়োজনের হার = '+tFmt(pct,3)+' %'+(pct>5?' ⚠️ 5%-এর বেশি — আসন্ন সূত্রের ভুল বাড়তে পারে, দ্বিঘাত সমীকরণ ভালো।':' (5%-এর কম, আসন্ন সূত্র চলবে)'),
      'pH = '+tFmt(ph,4)];
    tResult('pOut','pH = <b>'+tFmt(ph,4)+'</b> · বিয়োজন '+tFmt(pct,3)+' %',steps,'pH = '+tPlain(ph,4));
  }else{
    const pka=tVal('pKa'),salt=tVal('pSalt'),acid=tVal('pAcid');
    if(isNaN(pka)||!(salt>0)||!(acid>0))return tError('pOut','pKa ও দুই ঘনমাত্রাই সঠিকভাবে দিন।');
    const ph=pka+Math.log10(salt/acid);
    tResult('pOut','বাফারের pH = <b>'+tFmt(ph,4)+'</b>',
      ['pH = pKa + log([লবণ]/[অম্ল])',
       '= '+tFmt(pka,4)+' + log('+tFmt(salt)+' ÷ '+tFmt(acid)+') = '+tFmt(pka,4)+' + '+tFmt(Math.log10(salt/acid),4)+' = '+tFmt(ph,4)],
      'Buffer pH = '+tPlain(ph,4));
  }
}
};
window.toolGasCombined=function(){
  const vals={P1:tVal('gP1'),V1:tVal('gV1'),T1:tVal('gT1'),P2:tVal('gP2'),V2:tVal('gV2'),T2:tVal('gT2')};
  const keys=Object.keys(vals),missing=keys.filter(k=>isNaN(vals[k]));
  if(missing.length!==1)return tError('gOut2','ঠিক একটি ঘর খালি রাখুন।');
  if(keys.some(k=>!isNaN(vals[k])&&vals[k]<=0))return tError('gOut2','সব মান ধনাত্মক হতে হবে।');
  const m=missing[0],lhs=vals.P1*vals.V1/vals.T1;
  if(m==='P1')vals.P1=vals.P2*vals.V2*vals.T1/(vals.V1*vals.T2);
  if(m==='V1')vals.V1=vals.P2*vals.V2*vals.T1/(vals.P1*vals.T2);
  if(m==='T1')vals.T1=vals.P1*vals.V1*vals.T2/(vals.P2*vals.V2);
  if(m==='P2')vals.P2=lhs*vals.T2/vals.V2;
  if(m==='V2')vals.V2=lhs*vals.T2/vals.P2;
  if(m==='T2')vals.T2=vals.P2*vals.V2/lhs;
  const units={P1:'atm',V1:'L',T1:'K',P2:'atm',V2:'L',T2:'K'};
  tResult('gOut2',m.replace(/(\d)/,'<sub>$1</sub>')+' = <b>'+tFmt(vals[m])+' '+units[m]+'</b>',
    ['P₁V₁/T₁ = P₂V₂/T₂ = '+tFmt(vals.P1*vals.V1/vals.T1)],
    m+' = '+tPlain(vals[m])+' '+units[m]);
};

function qValue(prod,pc,react,rc){
  let num=1,den=1;
  prod.forEach((c,i)=>num*=Math.pow(c,pc[i]||1));
  react.forEach((c,i)=>den*=Math.pow(c,rc[i]||1));
  return num/den;
}
TOOL_CALC.equil=function(){
  const mode=tSel('eMode');
  if(mode==='kpkc'){
    const dir=tSel('eDir'),K=tVal('eK'),dn=tVal('eDn'),T=tVal('eT');
    if(!(K>0)||isNaN(dn)||!(T>0))return tError('eOut','K, Δn ও T সঠিকভাবে দিন।');
    const factor=Math.pow(0.08206*T,dn);
    const out=dir==='kc2kp'?K*factor:K/factor;
    tResult('eOut',(dir==='kc2kp'?'Kp':'Kc')+' = <b>'+tFmt(out)+'</b>',
      ['Kp = Kc(RT)^Δn, RT = 0.08206 × '+tFmt(T)+' = '+tFmt(0.08206*T),
       '(RT)^Δn = '+tFmt(factor),
       dir==='kc2kp'?'Kp = '+tFmt(K)+' × '+tFmt(factor)+' = '+tFmt(out)
                     :'Kc = '+tFmt(K)+' ÷ '+tFmt(factor)+' = '+tFmt(out)],
      (dir==='kc2kp'?'Kp':'Kc')+' = '+tPlain(out));
    return;
  }
  const prod=parseList('eProd'),pc=parseList('eProdCoef')||[],
        react=parseList('eReact'),rc=parseList('eReactCoef')||[];
  if(!prod||!react||prod.some(c=>c<0)||react.some(c=>c<=0))
    return tError('eOut','ঘনমাত্রাগুলো কমা দিয়ে ধনাত্মক সংখ্যায় দিন।');
  const val=qValue(prod,pc,react,rc);
  if(mode==='kc'){
    tResult('eOut','Kc = <b>'+tFmt(val)+'</b>',
      ['Kc = [উৎপাদ]^সহগ ÷ [বিক্রিয়ক]^সহগ = '+tFmt(val),
       val>1?'Kc > 1: সাম্যে উৎপাদ বেশি।':val<1?'Kc < 1: সাম্যে বিক্রিয়ক বেশি।':'Kc = 1: দুই পাশ সমান।'],
      'Kc = '+tPlain(val));
  }else{
    const K=tVal('eK');if(!(K>0))return tError('eOut','K-এর মান ধনাত্মক দিন।');
    const dir=val<K?'Q < K → বিক্রিয়া সামনের দিকে (উৎপাদের দিকে) যাবে।'
      :val>K?'Q > K → বিক্রিয়া পেছনের দিকে (বিক্রিয়কের দিকে) যাবে।'
      :'Q = K → সিস্টেম সাম্যাবস্থায় আছে।';
    tResult('eOut','Q = <b>'+tFmt(val)+'</b><br>'+dir,
      ['Q একই সূত্রে হিসাব হয়, তবে যেকোনো মুহূর্তের ঘনমাত্রা দিয়ে।','K = '+tFmt(K)],
      'Q = '+tPlain(val)+', K = '+tPlain(K));
  }
};
TOOL_CALC.kinetics=function(){
  const mode=tSel('kMode');
  if(mode==='halflife'){
    const order=tSel('kOrder'),k=tVal('kK'),a0=tVal('kA0'),t=tVal('kTime');
    if(!(k>0)||!(a0>0)||!(t>=0))return tError('kOut','k, [A]₀ ধনাত্মক ও t অঋণাত্মক দিন।');
    let half,remain,steps;
    if(order==='1'){
      half=Math.LN2/k;remain=a0*Math.exp(-k*t);
      steps=['প্রথম ক্রম: t½ = 0.693/k = 0.693 ÷ '+tFmt(k)+' = '+tFmt(half),
             '[A] = [A]₀·e^(−kt) = '+tFmt(a0)+' × e^(−'+tFmt(k*t)+') = '+tFmt(remain)+' M'];
    }else if(order==='0'){
      half=a0/(2*k);remain=Math.max(0,a0-k*t);
      steps=['শূন্য ক্রম: t½ = [A]₀/(2k) = '+tFmt(a0)+' ÷ '+tFmt(2*k)+' = '+tFmt(half),
             '[A] = [A]₀ − kt = '+tFmt(remain)+' M'+(a0-k*t<0?' (বিক্রিয়া আগেই শেষ)':'')];
    }else{
      half=1/(k*a0);remain=1/(1/a0+k*t);
      steps=['দ্বিতীয় ক্রম: t½ = 1/(k[A]₀) = 1 ÷ ('+tFmt(k)+' × '+tFmt(a0)+') = '+tFmt(half),
             '1/[A] = 1/[A]₀ + kt → [A] = '+tFmt(remain)+' M'];
    }
    tResult('kOut','অর্ধায়ু t½ = <b>'+tFmt(half)+'</b> · '+tFmt(t)+' সময় পরে [A] = <b>'+tFmt(remain)+' M</b>',
      steps,'t1/2 = '+tPlain(half)+', [A] = '+tPlain(remain)+' M');
  }else if(mode==='rate'){
    const k=tVal('kK'),A=tVal('kA'),m=tVal('kM'),B=tVal('kB'),n=tVal('kN');
    if([k,A,m,B,n].some(isNaN)||k<0||A<0||B<0)return tError('kOut','সব মান সঠিকভাবে দিন।');
    const rate=k*Math.pow(A,m)*Math.pow(B,n);
    tResult('kOut','হার = <b>'+tFmt(rate)+' mol·L⁻¹·s⁻¹</b>',
      ['rate = k[A]^m[B]^n = '+tFmt(k)+' × '+tFmt(A)+'^'+tFmt(m)+' × '+tFmt(B)+'^'+tFmt(n)+' = '+tFmt(rate),
       'সামগ্রিক ক্রম = m + n = '+tFmt(m+n)],
      'rate = '+tPlain(rate)+' mol/L/s');
  }else{
    const k1=tVal('kK1'),T1=tVal('kT1'),T2=tVal('kT2'),Ea=tVal('kEa')*1000;
    if(!(k1>0)||!(T1>0)||!(T2>0)||isNaN(Ea))return tError('kOut','k₁, T₁, T₂ ধনাত্মক ও Ea দিন।');
    const ratio=Math.exp(-Ea/8.314*(1/T2-1/T1)),k2=k1*ratio;
    tResult('kOut','k₂ = <b>'+tFmt(k2)+'</b> (k₁-এর '+tFmt(ratio,4)+' গুণ)',
      ['ln(k₂/k₁) = −Ea/R × (1/T₂ − 1/T₁)',
       '= −'+tFmt(Ea)+' ÷ 8.314 × (1/'+tFmt(T2)+' − 1/'+tFmt(T1)+') = '+tFmt(Math.log(ratio),4),
       'k₂/k₁ = '+tFmt(ratio,4)+' → k₂ = '+tFmt(k1)+' × '+tFmt(ratio,4)+' = '+tFmt(k2)],
      'k2 = '+tPlain(k2));
  }
};
TOOL_CALC.thermo=function(){
  const mode=tSel('tMode');
  if(mode==='q'){
    const m=tVal('tM'),c=tVal('tC'),dt=tVal('tDT');
    if(!(m>0)||!(c>0)||isNaN(dt))return tError('tOut','ভর ও আপেক্ষিক তাপ ধনাত্মক, ΔT সংখ্যায় দিন।');
    const q=m*c*dt;
    tResult('tOut','q = <b>'+tFmt(q)+' J</b> = '+tFmt(q/1000)+' kJ '+(q>0?'(তাপ শোষিত)':q<0?'(তাপ নির্গত)':''),
      ['q = mcΔT = '+tFmt(m)+' × '+tFmt(c)+' × '+tFmt(dt)+' = '+tFmt(q)+' J'],
      'q = '+tPlain(q)+' J');
  }else if(mode==='gibbs'){
    const dH=tVal('tDH'),dS=tVal('tDS'),T=tVal('tT');
    if(isNaN(dH)||isNaN(dS)||!(T>0))return tError('tOut','ΔH, ΔS ও T (K) সঠিকভাবে দিন।');
    const dG=dH-T*dS/1000;
    const verdict=dG<0?'ΔG < 0 → বিক্রিয়া স্বতঃস্ফূর্ত।':dG>0?'ΔG > 0 → বিক্রিয়া অস্বতঃস্ফূর্ত (উল্টো দিক স্বতঃস্ফূর্ত)।':'ΔG = 0 → সাম্যাবস্থা।';
    const steps=['ΔG = ΔH − TΔS = '+tFmt(dH)+' − '+tFmt(T)+' × ('+tFmt(dS)+' ÷ 1000) = '+tFmt(dG)+' kJ/mol',verdict];
    if(dH!==0&&dS!==0&&((dH>0&&dS>0)||(dH<0&&dS<0)))
      steps.push('ΔG = 0 হবে T = ΔH/ΔS = '+tFmt(Math.abs(dH*1000/dS))+' K তাপমাত্রায়।');
    tResult('tOut','ΔG = <b>'+tFmt(dG)+' kJ/mol</b><br>'+verdict,steps,'dG = '+tPlain(dG)+' kJ/mol');
  }else{
    const ph=parseList('tProdH'),pc=parseList('tProdCoef')||[],
          rh=parseList('tReactH'),rc=parseList('tReactCoef')||[];
    if(!ph||!rh)return tError('tOut','ΔH°f মানগুলো কমা দিয়ে দিন।');
    const sum=(arr,coef)=>arr.reduce((s,v,i)=>s+v*(coef[i]||1),0);
    const dH=sum(ph,pc)-sum(rh,rc);
    tResult('tOut','ΔH°বিক্রিয়া = <b>'+tFmt(dH)+' kJ/mol</b> '+(dH<0?'(তাপোৎপাদী)':dH>0?'(তাপহারী)':''),
      ['ΣΔH°f(উৎপাদ) = '+tFmt(sum(ph,pc))+' kJ/mol',
       'ΣΔH°f(বিক্রিয়ক) = '+tFmt(sum(rh,rc))+' kJ/mol',
       'ΔH° = '+tFmt(sum(ph,pc))+' − ('+tFmt(sum(rh,rc))+') = '+tFmt(dH)+' kJ/mol'],
      'dH = '+tPlain(dH)+' kJ/mol');
  }
};
TOOL_CALC.electro=function(){
  const mode=tSel('elMode');
  if(mode==='cell'){
    const a=STD_POTENTIALS[+tSel('elAnode')],c=STD_POTENTIALS[+tSel('elCathode')];
    if(!a||!c)return tError('elOut','অ্যানোড ও ক্যাথোড বাছুন।');
    const E=c[1]-a[1];
    tResult('elOut','E°cell = <b>'+tFmt(E,4)+' V</b>'+(E>0?' · গ্যালভানিক কোষ চলবে ✅':E<0?' · এই দিকে চলবে না ❌ (উল্টালে চলবে)':' · একই তড়িৎদ্বার'),
      ['ক্যাথোড (বিজারণ): '+c[0]+' E° = '+tFmt(c[1],4)+' V',
       'অ্যানোড (জারণ): '+a[0]+' E° = '+tFmt(a[1],4)+' V',
       'E°cell = '+tFmt(c[1],4)+' − ('+tFmt(a[1],4)+') = '+tFmt(E,4)+' V'],
      'Ecell = '+tPlain(E,4)+' V');
  }else if(mode==='nernst'){
    const E0=tVal('elE0'),n=tVal('elN'),Q=tVal('elQ'),T=tVal('elT');
    if(isNaN(E0)||!(n>0)||!(Q>0)||!(T>0))return tError('elOut','E°, n, Q, T সঠিকভাবে দিন।');
    const E=E0-(8.314*T/(n*96485))*Math.log(Q);
    tResult('elOut','E = <b>'+tFmt(E,5)+' V</b>',
      ['E = E° − (RT/nF)·ln Q',
       'RT/nF = 8.314 × '+tFmt(T)+' ÷ ('+tBn(n)+' × 96485) = '+tFmt(8.314*T/(n*96485),4)+' V',
       'E = '+tFmt(E0,4)+' − '+tFmt(8.314*T/(n*96485),4)+' × ln('+tFmt(Q)+') = '+tFmt(E,5)+' V'],
      'E = '+tPlain(E,5)+' V');
  }else{
    const f=tStr('elFormula').replace(/\s+/g,''),z=tVal('elZ'),I=tVal('elI'),min=tVal('elTime');
    const mm=f?tMolarMass(f):null;
    if(!mm)return tError('elOut','মৌলের সঠিক সংকেত দিন, যেমন Cu বা Ag।');
    if(!(z>0)||!(I>0)||!(min>0))return tError('elOut','z, I ও সময় ধনাত্মক দিন।');
    const Q=I*min*60,molesE=Q/96485,mass=molesE/z*mm.total;
    tResult('elOut','জমা হবে <b>'+tFmt(mass)+' g '+tChem(f)+'</b>',
      ['চার্জ Q = I·t = '+tFmt(I)+' × '+tFmt(min*60)+' s = '+tFmt(Q)+' C',
       'ইলেকট্রন = Q/F = '+tFmt(Q)+' ÷ 96485 = '+tFmt(molesE)+' mol',
       tChem(f)+' = '+tFmt(molesE)+' ÷ '+tBn(z)+' = '+tFmt(molesE/z)+' mol × '+tFmt(mm.total)+' g/mol = '+tFmt(mass)+' g'],
      'Mass deposited = '+tPlain(mass)+' g '+f);
  }
};
const ORBITALS=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6],
 ['5s',2],['4d',10],['5p',6],['6s',2],['4f',14],['5d',10],['6p',6],['7s',2],['5f',14],['6d',10],['7p',6]];
const CONFIG_EXCEPTIONS={24:{'4s':1,'3d':5},29:{'4s':1,'3d':10},41:{'5s':1,'4d':4},
 42:{'5s':1,'4d':5},44:{'5s':1,'4d':7},45:{'5s':1,'4d':8},46:{'5s':0,'4d':10},
 47:{'5s':1,'4d':10},57:{'6s':2,'5d':1},58:{'6s':2,'4f':1,'5d':1},64:{'6s':2,'4f':7,'5d':1},
 78:{'6s':1,'5d':9},79:{'6s':1,'5d':10},89:{'7s':2,'6d':1},90:{'7s':2,'6d':2},
 91:{'7s':2,'5f':2,'6d':1},92:{'7s':2,'5f':3,'6d':1},93:{'7s':2,'5f':4,'6d':1},96:{'7s':2,'5f':7,'6d':1}};
function electronConfig(z,charge){
  charge=charge||0;
  let electrons=z-charge;
  if(electrons<0)return null;
  /* Cations: fill the neutral atom first, then remove electrons from the
     highest shell (4s before 3d). Anions just fill the extra electrons. */
  const fillCount=charge>0?z:electrons;
  const occ={};let left=fillCount;
  for(const [orb,cap] of ORBITALS){
    if(left<=0)break;
    const take=Math.min(cap,left);occ[orb]=take;left-=take;
  }
  if(charge<=0&&CONFIG_EXCEPTIONS[z]&&fillCount===z){
    const ex=CONFIG_EXCEPTIONS[z];
    for(const orb in ex){if(ex[orb]===0)delete occ[orb];else occ[orb]=ex[orb];}
  }
  if(charge>0){ /* remove from highest n first, then highest l */
    let remove=charge;
    const order=Object.keys(occ).sort((a,b)=>{
      const na=+a[0],nb=+b[0];
      if(na!==nb)return nb-na;
      return 'spdf'.indexOf(b[1])-'spdf'.indexOf(a[1]);
    });
    for(const orb of order){
      if(remove<=0)break;
      const take=Math.min(occ[orb],remove);
      occ[orb]-=take;remove-=take;
      if(occ[orb]===0)delete occ[orb];
    }
  }
  const noble=[[2,'He'],[10,'Ne'],[18,'Ar'],[36,'Kr'],[54,'Xe'],[86,'Rn']];
  let core=null,coreE=0;
  noble.forEach(([n,sym])=>{if(electrons>n&&z>n){core=sym;coreE=n;}});
  const full=ORBITALS.filter(([o])=>occ[o]).map(([o])=>o+occ[o]);
  let short=null;
  if(core){
    let skipped=0;const rest=[];
    for(const [o] of ORBITALS){
      if(!occ[o])continue;
      if(skipped+occ[o]<=coreE){skipped+=occ[o];continue;}
      rest.push(o+occ[o]);
    }
    if(rest.length)short='['+core+'] '+rest.join(' ');
  }
  const shells={};
  for(const orb in occ)shells[orb[0]]=(shells[orb[0]]||0)+occ[orb];
  return {electrons,occ,full:full.join(' '),short,
    shells:Object.keys(shells).sort().map(k=>shells[k])};
}
function configHtml(cfg){
  return cfg.full.replace(/([spdf])(\d+)/g,'$1<sup>$2</sup>');
}
TOOL_CALC.atomic=function(){
  const mode=tSel('aMode');
  if(mode==='config'){
    const raw=tStr('aSpecies').replace(/\s+/g,'');
    const m=raw.match(/^([A-Z][a-z]?)(\d*)([+-])?$/);
    if(!m||!EL_BY_SYM[m[1]])return tError('aOut','মৌল বা আয়ন লিখুন, যেমন Fe, Fe3+, O2-।');
    const el=EL_BY_SYM[m[1]];
    const charge=m[3]?(m[2]?+m[2]:1)*(m[3]==='+'?1:-1):0;
    const cfg=electronConfig(el[0],charge);
    if(!cfg)return tError('aOut','এত বেশি চার্জ সম্ভব নয়।');
    const steps=['পারমাণবিক সংখ্যা Z = '+tBn(el[0])+' ('+el[2]+'), ইলেকট্রন = '+tBn(cfg.electrons),
      'খোলস অনুযায়ী: '+cfg.shells.map(tBn).join(', ')];
    if(CONFIG_EXCEPTIONS[el[0]]&&!charge)steps.push('⚠️ এটি ব্যতিক্রমী বিন্যাস (অর্ধ/সম্পূর্ণ পূর্ণ d-অরবিটাল বেশি স্থিতিশীল)।');
    if(cfg.short)steps.push('সংক্ষেপে: '+cfg.short.replace(/([spdf])(\d+)/g,'$1<sup>$2</sup>'));
    tResult('aOut',tChem(raw)+' : <b>'+configHtml(cfg)+'</b>',steps,raw+': '+cfg.full);
  }else if(mode==='quantum'){
    const n=tVal('aN'),l=tVal('aL'),mm=tVal('aM'),s=tParse(tSel('aS'));
    const bad=[];
    if(!(n>=1&&Number.isInteger(n)))bad.push('n ধনাত্মক পূর্ণসংখ্যা হতে হবে (1, 2, 3…)');
    else if(!(l>=0&&l<n&&Number.isInteger(l)))bad.push('l-এর মান 0 থেকে n−1 = '+tBn(n-1)+' পর্যন্ত হতে পারে');
    else if(!(Number.isInteger(mm)&&Math.abs(mm)<=l))bad.push('m-এর মান −l থেকে +l ('+tBn(-l)+' থেকে '+tBn(l)+') পর্যন্ত হতে পারে');
    if(bad.length)return tError('aOut','অসম্ভব: '+bad.join('; ')+'।');
    const orbName=n+'spdf'[l];
    tResult('aOut','✅ সম্ভব — এটি <b>'+tBn(n)+'spdf'[l]+'</b> অরবিটালের ইলেকট্রন',
      ['n = '+tBn(n)+' → খোলস '+tBn(n),
       'l = '+tBn(l)+' → উপখোলস '+'spdf'[l]+' ('+tBn(2*l+1)+'টি অরবিটাল)',
       'm = '+tBn(mm)+' → নির্দিষ্ট অরবিটাল, s = '+(s>0?'+½':'−½')],
      'n='+n+', l='+l+', m='+mm+', s='+s+' -> '+orbName);
  }else{
    const masses=parseList('aMasses'),ab=parseList('aAbund');
    if(!masses||!ab||masses.length!==ab.length||masses.length<2)
      return tError('aOut','ভর ও প্রাচুর্য সমান সংখ্যায়, কমা দিয়ে দিন।');
    const totalAb=ab.reduce((s,v)=>s+v,0);
    if(Math.abs(totalAb-100)>1)return tError('aOut','প্রাচুর্যের যোগফল প্রায় 100% হতে হবে (এখন '+tFmt(totalAb)+'%)।');
    const avg=masses.reduce((s,v,i)=>s+v*ab[i]/100,0);
    tResult('aOut','গড় পারমাণবিক ভর = <b>'+tFmt(avg)+' u</b>',
      masses.map((v,i)=>tFmt(v)+' × '+tFmt(ab[i])+'% = '+tFmt(v*ab[i]/100))
        .concat('যোগফল = '+tFmt(avg)+' u'),
      'Average atomic mass = '+tPlain(avg)+' u');
  }
};
TOOL_CALC.balancer=function(){
  const b=tBalance(tStr('bEq'));
  if(!b)return tError('bOut','ব্যালান্স করা যাচ্ছে না — সংকেত ও -> চিহ্ন যাচাই করুন, যেমন H2 + O2 -> H2O।');
  const rows=b.els.map(el=>{
    let L=0,R=0;
    b.left.forEach((sp,i)=>L+=b.coef[i]*(b.parsed[i][el]||0));
    b.right.forEach((sp,i)=>R+=b.coef[b.left.length+i]*(b.parsed[b.left.length+i][el]||0));
    return tChem(el)+': বামে '+tBn(L)+' = ডানে '+tBn(R)+' ✅';
  });
  tResult('bOut','<b>'+tEqText(b)+'</b>',rows,tEqPlain(b));
};
TOOL_CALC.element=function(){
  const q=tStr('elQuery');
  if(!q)return tError('elOut2','মৌলের নাম, প্রতীক বা Z লিখুন।');
  const aliases={'লোহা':'Fe','সোনা':'Au','তামা':'Cu','রুপা':'Ag','রূপা':'Ag','সীসা':'Pb','টিন':'Sn','দস্তা':'Zn','পারদ':'Hg'};
  let el=aliases[q]?EL_BY_SYM[aliases[q]]:null;
  if(!el&&/^\d+$/.test(q))el=TOOL_ELEMENTS.find(e=>e[0]===+q);
  if(!el)el=TOOL_ELEMENTS.find(e=>e[1].toLowerCase()===q.toLowerCase()||e[2]===q);
  if(!el)el=TOOL_ELEMENTS.find(e=>e[2].indexOf(q)>=0);
  if(!el)return tError('elOut2','“'+q+'” নামে কোনো মৌল পাওয়া যায়নি।');
  const cfg=electronConfig(el[0],0);
  tResult('elOut2','<b>'+tChem(el[1])+' — '+el[2]+'</b> (Z = '+tBn(el[0])+')',
    ['পারমাণবিক ভর ≈ '+tFmt(el[3])+' u',
     'গ্রুপ: '+(el[4]?tBn(el[4]):'f-ব্লক')+' · পর্যায়: '+tBn(el[5]),
     'ইলেকট্রন বিন্যাস: '+configHtml(cfg),
     'খোলস: '+cfg.shells.map(tBn).join(', ')],
    el[1]+' '+el[2]+' Z='+el[0]+' mass='+el[3]);
};
window.toolCalc=function(id){if(TOOL_CALC[id])TOOL_CALC[id]();};

/* ---------- formula sheet ---------- */
const FORMULA_CATS=['সব','প্রিয়','মোল ও ঘনমাত্রা','গ্যাস','সাম্য ও pH','তাপ ও তড়িৎ','গতিবিদ্যা','গঠন'];
const FORMULAS=[
 ['মোল ও ঘনমাত্রা','মোল সংখ্যা','n = m / M','ভর ÷ মোলার ভর'],
 ['মোল ও ঘনমাত্রা','মোলারিটি','M = n / V(L)','মোল ÷ লিটারে আয়তন'],
 ['মোল ও ঘনমাত্রা','মোলালিটি','m = n / দ্রাবকের kg','তাপমাত্রা-নিরপেক্ষ ঘনমাত্রা'],
 ['মোল ও ঘনমাত্রা','লঘুকরণ','C₁V₁ = C₂V₂','লঘু করার আগে-পরে মোল সমান'],
 ['মোল ও ঘনমাত্রা','নরমালিটি','N = M × n-factor','তুল্যাংক/লিটার'],
 ['মোল ও ঘনমাত্রা','শতকরা ফলন','% ফলন = (প্রকৃত ÷ তাত্ত্বিক) × 100',''],
 ['মোল ও ঘনমাত্রা','অ্যাভোগাড্রো','N = n × 6.022×10²³','কণার সংখ্যা'],
 ['গ্যাস','আদর্শ গ্যাস','PV = nRT','R = 0.08206 L·atm·mol⁻¹·K⁻¹'],
 ['গ্যাস','বয়েলের সূত্র','P₁V₁ = P₂V₂','T ধ্রুবক'],
 ['গ্যাস','চার্লসের সূত্র','V₁/T₁ = V₂/T₂','P ধ্রুবক, T কেলভিনে'],
 ['গ্যাস','সম্মিলিত গ্যাস সূত্র','P₁V₁/T₁ = P₂V₂/T₂','n ধ্রুবক'],
 ['গ্যাস','ডাল্টনের আংশিক চাপ','Pমোট = P₁ + P₂ + …',''],
 ['গ্যাস','গ্রাহামের ব্যাপন','হার₁/হার₂ = √(M₂/M₁)','হালকা গ্যাস দ্রুত ব্যাপিত হয়'],
 ['গ্যাস','মোলার আয়তন (STP)','22.4 L/mol','0 °C ও 1 atm-এ'],
 ['সাম্য ও pH','pH','pH = −log[H⁺]',''],
 ['সাম্য ও pH','pOH','pOH = −log[OH⁻], pH + pOH = 14','25 °C-এ'],
 ['সাম্য ও pH','বাফার','pH = pKa + log([লবণ]/[অম্ল])','Henderson–Hasselbalch'],
 ['সাম্য ও pH','সাম্য ধ্রুবক','Kc = [উৎপাদ]^সহগ / [বিক্রিয়ক]^সহগ',''],
 ['সাম্য ও pH','Kp ও Kc','Kp = Kc(RT)^Δn','Δn = গ্যাসীয় মোলের পার্থক্য'],
 ['সাম্য ও pH','দুর্বল অম্ল','[H⁺] ≈ √(Ka·C)','বিয়োজন কম হলে'],
 ['সাম্য ও pH','Ka × Kb','Ka × Kb = Kw = 10⁻¹⁴','অনুবন্ধী জোড়ের জন্য, 25 °C'],
 ['তাপ ও তড়িৎ','তাপ','q = mcΔT','c পানির = 4.18 J/g·°C'],
 ['তাপ ও তড়িৎ','গিবস শক্তি','ΔG = ΔH − TΔS','ΔG < 0 হলে স্বতঃস্ফূর্ত'],
 ['তাপ ও তড়িৎ','Hess-এর সূত্র','ΔH° = ΣΔH°f(উৎপাদ) − ΣΔH°f(বিক্রিয়ক)',''],
 ['তাপ ও তড়িৎ','কোষ বিভব','E°cell = E°cathode − E°anode',''],
 ['তাপ ও তড়িৎ','Nernst','E = E° − (0.0592/n) log Q','25 °C-এ'],
 ['তাপ ও তড়িৎ','Faraday','m = (I·t·M)/(z·F)','F = 96485 C/mol'],
 ['তাপ ও তড়িৎ','ΔG ও কোষ','ΔG° = −nFE°',''],
 ['গতিবিদ্যা','হারের সূত্র','rate = k[A]ᵐ[B]ⁿ','ক্রম পরীক্ষা থেকে পাওয়া যায়'],
 ['গতিবিদ্যা','অর্ধায়ু (1ম ক্রম)','t½ = 0.693/k','ঘনমাত্রার ওপর নির্ভর করে না'],
 ['গতিবিদ্যা','Arrhenius','k = A·e^(−Ea/RT)',''],
 ['গতিবিদ্যা','1ম ক্রমের সমন্বিত','ln[A] = ln[A]₀ − kt',''],
 ['গঠন','শক্তি ও কম্পাঙ্ক','E = hν = hc/λ','h = 6.626×10⁻³⁴ J·s'],
 ['গঠন','ডি ব্রগলি','λ = h/(mv)',''],
 ['গঠন','হাইড্রোজেনের শক্তিস্তর','Eₙ = −13.6/n² eV',''],
 ['গঠন','আনুষ্ঠানিক চার্জ','FC = যোজ্যতা e⁻ − (অবন্ধন e⁻ + ½ বন্ধন e⁻)',''],
 ['গঠন','বন্ধন ক্রম','(বন্ধন e⁻ − প্রতিবন্ধন e⁻) ÷ 2','MO তত্ত্বে']
];
let formulaCat='সব';
function formulaFavs(){const v=lsGet('nucs_formula_fav',[]);return Array.isArray(v)?v:[];}
window.toolFormulaInit=function(){
  const cats=document.getElementById('fCats');if(!cats)return;
  cats.innerHTML=FORMULA_CATS.map(c=>'<button type="button" class="th-cat'+(formulaCat===c?' active':'')+
    '" data-fcat="'+tEsc(c)+'" onclick="toolFormulaCat(\''+c+'\')">'+(c==='প্রিয়'?'★ প্রিয়':c)+'</button>').join('');
  window.toolFormulaPaint();
};
window.toolFormulaCat=function(c){
  formulaCat=c;
  document.querySelectorAll('[data-fcat]').forEach(b=>b.classList.toggle('active',b.dataset.fcat===c));
  window.toolFormulaPaint();
};
window.toolFormulaPaint=function(){
  const list=document.getElementById('fList');if(!list)return;
  const q=(document.getElementById('fSearch')||{}).value||'';
  const favs=formulaFavs();
  const items=FORMULAS.map((f,i)=>({f,i})).filter(({f,i})=>
    (formulaCat==='সব'||(formulaCat==='প্রিয়'?favs.indexOf(i)>=0:f[0]===formulaCat))&&
    (!q||(f[0]+' '+f[1]+' '+f[2]).toLowerCase().indexOf(q.toLowerCase())>=0));
  list.innerHTML=items.length?items.map(({f,i})=>
    '<div class="th-formula"><div class="th-formula-main"><b>'+tEsc(f[1])+'</b>'+
    '<span class="th-formula-eq">'+tEsc(f[2])+'</span>'+
    (f[3]?'<span class="th-formula-note">'+tEsc(f[3])+'</span>':'')+
    '<span class="th-formula-cat">'+tEsc(f[0])+'</span></div>'+
    '<div class="th-formula-btns">'+
    '<button type="button" class="th-btn2" onclick="toolFormulaCopy('+i+',this)">📋</button>'+
    '<button type="button" class="th-btn2'+(favs.indexOf(i)>=0?' th-fav-on':'')+'" onclick="toolFormulaFav('+i+')">'+(favs.indexOf(i)>=0?'★':'☆')+'</button>'+
    '</div></div>').join('')
    :'<p class="empty">কোনো সূত্র পাওয়া যায়নি।</p>';
};
window.toolFormulaCopy=function(i,btn){
  toolLastCopy=FORMULAS[i][1]+': '+FORMULAS[i][2];
  window.toolCopy(btn);
};
window.toolFormulaFav=function(i){
  let favs=formulaFavs();
  favs=favs.indexOf(i)>=0?favs.filter(x=>x!==i):favs.concat(i);
  lsSet('nucs_formula_fav',favs);
  window.toolFormulaPaint();
};

/* ---------- reference cards ---------- */
const REF_TABS=[
 {id:'ions',label:'⚡ আয়নের চার্জ'},
 {id:'solubility',label:'💧 দ্রাব্যতা'},
 {id:'flame',label:'🔥 শিখা পরীক্ষা'},
 {id:'groups',label:'🧬 কার্যকরী মূলক'},
 {id:'named',label:'🏷️ নামকরা বিক্রিয়া'},
 {id:'constants',label:'📌 ধ্রুবক'}
];
let refTab='ions';
function refTable(head,rows){
  return '<div class="tablewrap"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+
    '</tbody></table></div>';
}
const REF_BODY={
ions(){
  return refTable(['চার্জ','সাধারণ আয়ন'],[
   ['+1','H⁺, Li⁺, Na⁺, K⁺, Ag⁺, NH₄⁺'],
   ['+2','Mg²⁺, Ca²⁺, Ba²⁺, Zn²⁺, Cu²⁺, Fe²⁺, Pb²⁺'],
   ['+3','Al³⁺, Fe³⁺, Cr³⁺'],
   ['−1','F⁻, Cl⁻, Br⁻, I⁻, OH⁻, NO₃⁻, CH₃COO⁻, HCO₃⁻'],
   ['−2','O²⁻, S²⁻, SO₄²⁻, CO₃²⁻, CrO₄²⁻, Cr₂O₇²⁻'],
   ['−3','PO₄³⁻, N³⁻']
  ])+fNote('মনে রাখুন: গ্রুপ-1 ধাতু +1, গ্রুপ-2 ধাতু +2, হ্যালোজেন সাধারণত −1।');
},
solubility(){
  return refTable(['লবণ','দ্রাব্যতা','ব্যতিক্রম'],[
   ['নাইট্রেট (NO₃⁻)','সব দ্রবণীয়','—'],
   ['সোডিয়াম/পটাশিয়াম/অ্যামোনিয়াম লবণ','সব দ্রবণীয়','—'],
   ['ক্লোরাইড (Cl⁻)','বেশিরভাগ দ্রবণীয়','AgCl, PbCl₂ অদ্রবণীয় (সাদা অধঃক্ষেপ)'],
   ['সালফেট (SO₄²⁻)','বেশিরভাগ দ্রবণীয়','BaSO₄, PbSO₄, CaSO₄ অদ্রবণীয়'],
   ['কার্বনেট (CO₃²⁻)','বেশিরভাগ অদ্রবণীয়','Na₂CO₃, K₂CO₃, (NH₄)₂CO₃ দ্রবণীয়'],
   ['হাইড্রক্সাইড (OH⁻)','বেশিরভাগ অদ্রবণীয়','NaOH, KOH দ্রবণীয়; Ca(OH)₂ সামান্য'],
   ['সালফাইড (S²⁻)','বেশিরভাগ অদ্রবণীয়','Na₂S, K₂S, (NH₄)₂S দ্রবণীয়']
  ]);
},
flame(){
  const dot=c=>'<span class="th-flame" style="background:'+c+'"></span>';
  return refTable(['মৌল','শিখার রং'],[
   ['লিথিয়াম (Li)',dot('#dc2626')+'গাঢ় লাল'],
   ['সোডিয়াম (Na)',dot('#f59e0b')+'সোনালি হলুদ'],
   ['পটাশিয়াম (K)',dot('#a78bfa')+'হালকা বেগুনি (লাইলাক)'],
   ['ক্যালসিয়াম (Ca)',dot('#f97316')+'ইট-লাল / কমলা-লাল'],
   ['স্ট্রনশিয়াম (Sr)',dot('#ef4444')+'উজ্জ্বল লাল'],
   ['বেরিয়াম (Ba)',dot('#84cc16')+'আপেল-সবুজ'],
   ['কপার (Cu)',dot('#10b981')+'নীল-সবুজ']
  ])+fNote('ভাইভায় খুব আসে: Na = সোনালি হলুদ, K = লাইলাক, Ca = ইট-লাল, Ba = সবুজ।');
},
groups(){
  return refTable(['কার্যকরী মূলক','নাম','উদাহরণ'],[
   ['−OH','অ্যালকোহল','CH₃CH₂OH ইথানল'],
   ['−CHO','অ্যালডিহাইড','CH₃CHO ইথানাল'],
   ['&gt;C=O','কিটোন','CH₃COCH₃ প্রোপানোন'],
   ['−COOH','কার্বক্সিলিক অ্যাসিড','CH₃COOH ইথানয়িক অ্যাসিড'],
   ['−COO−','এস্টার','CH₃COOCH₃ মিথাইল ইথানোয়েট'],
   ['−NH₂','অ্যামিন','CH₃NH₂ মিথাইলঅ্যামিন'],
   ['−CONH₂','অ্যামাইড','CH₃CONH₂ ইথানামাইড'],
   ['C=C','অ্যালকিন','CH₂=CH₂ ইথিন'],
   ['C≡C','অ্যালকাইন','HC≡CH ইথাইন'],
   ['−X (Cl, Br)','হ্যালোঅ্যালকেন','CH₃Cl ক্লোরোমিথেন']
  ]);
},
named(){
  return refTable(['বিক্রিয়া','কী ঘটে'],[
   ['টলেন বিকারক পরীক্ষা','অ্যালডিহাইড → রূপার দর্পণ (Ag জমে)'],
   ['ফেহলিং দ্রবণ পরীক্ষা','অ্যালডিহাইড → ইট-লাল Cu₂O অধঃক্ষেপ'],
   ['আয়োডোফর্ম পরীক্ষা','CH₃CO− বা CH₃CH(OH)− থাকলে হলুদ CHI₃'],
   ['স্যাপোনিফিকেশন','এস্টার + NaOH → সাবান + অ্যালকোহল'],
   ['উর্টজ বিক্রিয়া','2RX + 2Na → R−R + 2NaX'],
   ['ক্যানিজারো বিক্রিয়া','α-H বিহীন অ্যালডিহাইডের স্ব-জারণ-বিজারণ'],
   ['অ্যালডল ঘনীভবন','α-H যুক্ত অ্যালডিহাইড/কিটোনের সংযোজন'],
   ['ফ্রিডেল–ক্রাফটস','বেনজিনে অ্যালকাইল/অ্যাসাইল মূলক সংযোজন (AlCl₃)'],
   ['নাইট্রেশন','বেনজিন + গাঢ় HNO₃/H₂SO₄ → নাইট্রোবেনজিন'],
   ['হ্যাবার পদ্ধতি','N₂ + 3H₂ ⇌ 2NH₃ (Fe প্রভাবক, 450 °C)'],
   ['সংস্পর্শ পদ্ধতি','2SO₂ + O₂ ⇌ 2SO₃ (V₂O₅) → H₂SO₄'],
   ['থার্মাইট বিক্রিয়া','Fe₂O₃ + 2Al → 2Fe + Al₂O₃']
  ]);
},
constants(){
  return refTable(['ধ্রুবক','মান'],[
   ['অ্যাভোগাড্রো সংখ্যা Nₐ','6.022 × 10²³ mol⁻¹'],
   ['গ্যাস ধ্রুবক R','0.08206 L·atm·mol⁻¹·K⁻¹ = 8.314 J·mol⁻¹·K⁻¹'],
   ['ফ্যারাডে ধ্রুবক F','96485 C/mol'],
   ['প্ল্যাঙ্ক ধ্রুবক h','6.626 × 10⁻³⁴ J·s'],
   ['আলোর বেগ c','3.00 × 10⁸ m/s'],
   ['ইলেকট্রনের চার্জ e','1.602 × 10⁻¹⁹ C'],
   ['Kw (25 °C)','1.0 × 10⁻¹⁴'],
   ['STP-তে মোলার আয়তন','22.4 L/mol (0 °C, 1 atm)'],
   ['পানির আপেক্ষিক তাপ','4.18 J/g·°C'],
   ['পরম শূন্য','−273.15 °C = 0 K']
  ]);
}
};
window.toolRefInit=function(){
  const cats=document.getElementById('rCats');if(!cats)return;
  cats.innerHTML=REF_TABS.map(t=>'<button type="button" class="th-cat'+(refTab===t.id?' active':'')+
    '" data-ref="'+t.id+'" onclick="toolRefTab(\''+t.id+'\')">'+t.label+'</button>').join('');
  const body=document.getElementById('rBody');
  if(body)body.innerHTML=REF_BODY[refTab]();
};
window.toolRefTab=function(id){refTab=id;window.toolRefInit();};

/* ---------- examples ---------- */
const TOOL_EXAMPLES={
  units:()=>{setVals({uGroup:'pressure',uVal:'760'});window.toolUnitsFill();
    setVals({uFrom:'mmHg',uTo:'atm'});},
  conc:()=>{setVals({cMode:'molarity'});window.toolConcFields();
    setVals({cFormula:'NaOH',cMass:'4',cVol:'250'});},
  stoich:()=>setVals({sEq:'CH4 + O2 -> CO2 + H2O',sGiven:'CH4',sAmount:'16',
    sUnit:'g',sGiven2:'O2',sAmount2:'32',sProduct:'CO2',sActual:'11'}),
  molarmass:()=>setVals({mFormula:'CuSO4.5H2O'}),
  sigfig:()=>setVals({sfMode:'count',sfVal:'0.00450'}),
  gas:()=>setVals({gP:'1',gV:'',gN:'0.5',gT:'298'}),
  ph:()=>{setVals({pMode:'buffer'});window.toolPhFields();
    setVals({pKa:'4.76',pSalt:'0.2',pAcid:'0.1'});},
  equil:()=>{setVals({eMode:'kc'});window.toolEquilFields();
    setVals({eProd:'0.4, 0.4',eProdCoef:'1, 1',eReact:'0.2',eReactCoef:'2'});},
  kinetics:()=>{setVals({kMode:'halflife'});window.toolKineticsFields();
    setVals({kOrder:'1',kK:'0.02',kA0:'1',kTime:'50'});},
  thermo:()=>{setVals({tMode:'gibbs'});window.toolThermoFields();
    setVals({tDH:'-50',tDS:'100',tT:'298'});},
  electro:()=>{setVals({elMode:'cell'});window.toolElectroFields();},
  atomic:()=>{setVals({aMode:'config'});window.toolAtomicFields();
    setVals({aSpecies:'Fe3+'});},
  balancer:()=>setVals({bEq:'C3H8 + O2 -> CO2 + H2O'}),
  element:()=>setVals({elQuery:'Fe'})
};
window.toolExample=function(id){
  if(TOOL_EXAMPLES[id])TOOL_EXAMPLES[id]();
  window.toolCalc(id);
};
/* ===== v23 parity: personal-site tools (oxidation, empirical, organic map,
   symbol/ion quizzes, quick drill) + tool of the day ===== */
TOOLS.push(
 {id:'oxidation',cat:'structure',icon:'🔺',color:'#b91c1c',title:'জারণ সংখ্যা নির্ণায়ক',desc:'KMnO4, K2Cr2O7 জাতীয় যৌগে মৌলের জারণ সংখ্যা ধাপে ধাপে',kw:'oxidation number জারণ সংখ্যা kmno4'},
 {id:'empirical',cat:'calc',icon:'🧩',color:'#0e7490',title:'স্থূল সংকেত ও শতকরা সংযুক্তি',desc:'শতকরা ভর থেকে স্থূল ও আণবিক সংকেত',kw:'empirical molecular formula স্থূল সংকেত শতকরা'},
 {id:'organicmap',cat:'ref',icon:'🗺️',color:'#15803d',title:'জৈব বিক্রিয়া মানচিত্র',desc:'অ্যালকেন→অ্যালকোহল→অ্যালডিহাইড→কার্বক্সিলিক অ্যাসিড রূপান্তর',kw:'organic reaction map জৈব বিক্রিয়া রূপান্তর'},
 {id:'symbolquiz',cat:'ref',icon:'⏱️',color:'#7c3aed',title:'মৌলের প্রতীক কুইজ',desc:'60 সেকেন্ডে মৌলের নাম দেখে প্রতীক বাছুন',kw:'element symbol quiz প্রতীক কুইজ গেম'},
 {id:'ionquiz',cat:'ref',icon:'⚡',color:'#d97706',title:'আয়ন ও আধান কুইজ',desc:'আয়নের নাম দেখে সঠিক আধান বাছুন',kw:'ion charge quiz আয়ন আধান কুইজ'},
 {id:'drill',cat:'calc',icon:'🏃',color:'#db2777',title:'দ্রুত হিসাব ড্রিল',desc:'মোল, ভর ও ঘনমাত্রার ঝটপট হিসাব অনুশীলনী',kw:'quick drill calculation practice হিসাব অনুশীলনী'}
);
TOOL_CATS.push({id:'practice',label:'🎮 পরীক্ষা দাও'});
['symbolquiz','ionquiz','drill'].forEach(id=>{toolById(id).cat='practice';});


/* v27: simple-meaning subtitles so new students know what each tool does */
const TOOL_SIMPLE={units:'একক বদলানো',conc:'দ্রবণ কত ঘন',stoich:'পরিমাণের হিসাব',
 molarmass:'সংকেতের ভর',sigfig:'অঙ্কের নিয়ম',gas:'গ্যাসের হিসাব',ph:'অম্ল-ক্ষারের হিসাব',
 equil:'সাম্যের হিসাব',kinetics:'হার ও অর্ধায়ু',thermo:'তাপের হিসাব',electro:'কোষের ভোল্টেজ',
 atomic:'ইলেকট্রন বিন্যাস',balancer:'সমীকরণ মেলানো',formulas:'সব সূত্র এক জায়গায়',
 reference:'আয়ন, দ্রাব্যতা, শিখা',element:'মৌলের তথ্য',oxidation:'জারণ সংখ্যা বের করা',
 empirical:'শতকরা থেকে সংকেত',organicmap:'রূপান্তর এক নজরে',symbolquiz:'60 সেকেন্ডের গেম',
 ionquiz:'আধান মেলানো গেম',drill:'ঝটপট হিসাব অনুশীলনী'};
TOOLS.forEach(t=>{if(TOOL_SIMPLE[t.id])t.simple=TOOL_SIMPLE[t.id];});

TOOL_RENDER.oxidation=()=>fNote('সংকেত দিন (যেমন KMnO4, K2Cr2O7, H2SO4, NH4Cl)। আয়ন হলে মোট আধান দিন (যেমন SO4-এর জন্য −2)।')+
 '<div class="th-form">'+fText('oxFormula','যৌগের সংকেত','KMnO4')+fNum('oxCharge','মোট আধান (নিরপেক্ষ হলে 0)','0')+'</div>'+
 fActions('oxidation','oxOut');
TOOL_CALC.oxidation=function(){
  const f=tStr('oxFormula').replace(/\s+/g,'');const charge=tVal('oxCharge')||0;
  const counts=tParseFormula(f);
  const els=Object.keys(counts);
  if(!f||!els.length||els.some(e=>!EL_BY_SYM[e]))return tError('oxOut','সঠিক সংকেত দিন, যেমন KMnO4।');
  const known={F:-1,Li:1,Na:1,K:1,Rb:1,Cs:1,Be:2,Mg:2,Ca:2,Sr:2,Ba:2,Al:3,Zn:2,Ag:1};
  const steps=[];let sum=0;const unknown=[];
  els.forEach(el=>{
    let v=known[el];
    if(v==null&&el==='O')v=-2;
    if(v==null&&el==='H')v=1;
    if(v==null&&(el==='Cl'||el==='Br'||el==='I')&&!counts.O&&!counts.F)v=-1;
    if(v==null)unknown.push(el);
    else{sum+=v*counts[el];steps.push(el+': জারণ সংখ্যা '+tBn(v>0?'+'+v:v)+' × '+tBn(counts[el])+' = '+tBn(v*counts[el]));}
  });
  if(unknown.length!==1)return tError('oxOut','এই যৌগে একাধিক অজানা মৌল ('+unknown.join(', ')+') — সরাসরি বের করা যাচ্ছে না।');
  const u=unknown[0],n=counts[u],x=(charge-sum)/n;
  steps.push('সব জারণ সংখ্যার যোগফল = মোট আধান ('+tBn(charge)+')');
  steps.push(tBn(n)+' × ('+u+') + ('+tBn(sum)+') = '+tBn(charge)+' → '+u+' = '+tBn(x>0?'+'+x:x));
  if(counts.O)steps.push('মনে রাখুন: পারঅক্সাইডে O-এর জারণ সংখ্যা −1 (ব্যতিক্রম)।');
  tResult('oxOut',tChem(f)+'-এ <b>'+u+'</b>-এর জারণ সংখ্যা = <b>'+tBn(x>0?'+'+x:x)+'</b>',steps,
    f+': '+u+' oxidation number '+(x>0?'+':'')+x);
};
TOOL_EXAMPLES.oxidation=()=>setVals({oxFormula:'KMnO4',oxCharge:'0'});

TOOL_RENDER.empirical=()=>fNote('প্রতিটি মৌলের শতকরা ভর দিন (যোগফল ~100)। আণবিক ভর জানা থাকলে আণবিক সংকেতও পাবেন।')+
 '<div class="th-form">'+fNum('emC','C %','40.0')+fNum('emH','H %','6.7')+fNum('emO','O %','53.3')+
 fNum('emN','N %','0')+fNum('emS','S %','0')+fNum('emM','আণবিক ভর (ঐচ্ছিক)','180')+'</div>'+
 fActions('empirical','emOut');
TOOL_CALC.empirical=function(){
  const data=[['C',tVal('emC')],['H',tVal('emH')],['O',tVal('emO')],['N',tVal('emN')],['S',tVal('emS')]]
    .filter(d=>d[1]>0);
  if(data.length<2)return tError('emOut','কমপক্ষে দুটি মৌলের শতকরা ভর দিন।');
  const moles=data.map(d=>[d[0],d[1]/EL_BY_SYM[d[0]][3]]);
  const min=Math.min.apply(null,moles.map(m=>m[1]));
  let ratios=moles.map(m=>[m[0],m[1]/min]);
  let mult=1;
  for(let k=1;k<=6;k++){if(ratios.every(r=>Math.abs(r[1]*k-Math.round(r[1]*k))<0.12)){mult=k;break;}}
  const counts=ratios.map(r=>[r[0],Math.max(1,Math.round(r[1]*mult))]);
  const emp=counts.map(c=>c[0]+(c[1]>1?c[1]:'')).join('');
  const empMass=counts.reduce((a,c)=>a+EL_BY_SYM[c[0]][3]*c[1],0);
  const steps=moles.map(m=>m[0]+': '+tFmt(data.find(d=>d[0]===m[0])[1])+' ÷ '+tFmt(EL_BY_SYM[m[0]][3])+' = '+tFmt(m[1])+' mol → অনুপাত '+tFmt(m[1]/min));
  steps.push('পূর্ণসংখ্যার অনুপাত: '+counts.map(c=>c[0]+' '+tBn(c[1])).join(' : '));
  let head='স্থূল সংকেত = <b>'+tChem(emp)+'</b> (স্থূল ভর '+tFmt(empMass)+')';
  const M=tVal('emM');
  if(M>0){const n=Math.max(1,Math.round(M/empMass));
    const mol=counts.map(c=>c[0]+(c[1]*n>1?c[1]*n:'')).join('');
    head+='<br>আণবিক সংকেত = <b>'+tChem(mol)+'</b>';
    steps.push('n = আণবিক ভর ÷ স্থূল ভর = '+tFmt(M)+' ÷ '+tFmt(empMass)+' ≈ '+tBn(n));}
  tResult('emOut',head,steps,'Empirical: '+emp);
};
TOOL_EXAMPLES.empirical=()=>setVals({emC:'40.0',emH:'6.7',emO:'53.3',emN:'0',emS:'0',emM:'180'});

TOOL_RENDER.organicmap=()=>fNote('কার্যকরী মূলকের রূপান্তর এক নজরে — বিকারক ও শর্তসহ।')+
 '<div class="th-ref-grid">'+[
  ['অ্যালকেন → অ্যালকিন','ডিহাইড্রোজেনেশন / ক্র্যাকিং (তাপ, অনুঘটক)'],
  ['অ্যালকিন → অ্যালকোহল','H₂O যোগ (অম্ল অনুঘটক, হাইড্রেশন)'],
  ['অ্যালকিন → ডাইঅল','ঠান্ডা লঘু KMnO₄ (Baeyer পরীক্ষা)'],
  ['অ্যালকোহল → অ্যালডিহাইড','মৃদু জারণ: PCC / Cu, 300°C'],
  ['অ্যালকোহল → কিটোন','2° অ্যালকোহলের জারণ: K₂Cr₂O₇/H⁺'],
  ['অ্যালডিহাইড → কার্বক্সিলিক অ্যাসিড','জারণ: Tollens / Fehling / K₂Cr₂O₇'],
  ['কার্বক্সিলিক অ্যাসিড → এস্টার','অ্যালকোহল + ঘন H₂SO₄ (এস্টারিফিকেশন)'],
  ['এস্টার → কার্বক্সিলেট + অ্যালকোহল','NaOH দিয়ে স্যাপোনিফিকেশন'],
  ['অ্যালকিল হ্যালাইড → অ্যালকোহল','জলীয় KOH (নিউক্লিওফিলিক প্রতিস্থাপন)'],
  ['অ্যালকিল হ্যালাইড → অ্যালকিন','অ্যালকোহলীয় KOH (অপসারণ)'],
  ['বেনজিন → নাইট্রোবেনজিন','ঘন HNO₃ + ঘন H₂SO₄, 50°C'],
  ['বেনজিন → ব্রোমোবেনজিন','Br₂/FeBr₃ (ইলেকট্রোফিলিক প্রতিস্থাপন)'],
  ['অ্যামিন → ডায়াজোনিয়াম লবণ','NaNO₂/HCl, 0–5°C (ডায়াজোটাইজেশন)'],
  ['কার্বক্সিলিক অ্যাসিড → অ্যামাইড','NH₃, তারপর তাপ'],
  ['কিটোন/অ্যালডিহাইড → অ্যালকোহল','বিজারণ: NaBH₄ / LiAlH₄'],
  ['অ্যালকাইন → অ্যালকিন','H₂, Lindlar অনুঘটক (আংশিক হাইড্রোজেনেশন)']
 ].map(r=>'<div class="th-ref-card"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>').join('')+'</div>';

/* quizzes */
let quizState=null;
function quizStart(kind){
  quizState={kind,score:0,total:0,left:60,timer:null,answer:null};
  const panel=document.getElementById('quizPanel');if(!panel)return;
  clearInterval(quizState.timer);
  quizState.timer=setInterval(()=>{if(!quizState)return;quizState.left--;
    const el=document.getElementById('quizTime');if(el)el.textContent='⏱ '+tBn(Math.max(0,quizState.left))+' সেকেন্ড';
    if(quizState.left<=0){clearInterval(quizState.timer);quizEnd();}},1000);
  quizNext();
}
function quizEnd(){
  const panel=document.getElementById('quizPanel');if(!panel||!quizState)return;
  const bestKey='nucs_quiz_best_'+quizState.kind;
  const best=Math.max(quizState.score,lsGet(bestKey,0));lsSet(bestKey,best);
  panel.innerHTML='<div class="th-answer">সময় শেষ! স্কোর: '+tBn(quizState.score)+' / '+tBn(quizState.total)+
    '<br><small>সেরা স্কোর: '+tBn(best)+'</small></div>'+
    '<div class="th-actions"><button type="button" onclick="quizStart(\''+quizState.kind+'\')">আবার খেলুন</button></div>';
  quizState=null;
}
const ION_QUIZ=[['সোডিয়াম আয়ন','Na⁺'],['ক্যালসিয়াম আয়ন','Ca²⁺'],['অ্যালুমিনিয়াম আয়ন','Al³⁺'],
 ['ক্লোরাইড','Cl⁻'],['সালফেট','SO₄²⁻'],['নাইট্রেট','NO₃⁻'],['কার্বনেট','CO₃²⁻'],
 ['অ্যামোনিয়াম','NH₄⁺'],['হাইড্রোক্সাইড','OH⁻'],['ফসফেট','PO₄³⁻'],['আয়রন(III)','Fe³⁺'],
 ['কপার(II)','Cu²⁺'],['জিংক আয়ন','Zn²⁺'],['সিলভার আয়ন','Ag⁺'],['বাইকার্বনেট','HCO₃⁻']];
function quizNext(){
  const panel=document.getElementById('quizPanel');if(!panel||!quizState)return;
  let q,opts,ans;
  if(quizState.kind==='symbol'){
    const pool=TOOL_ELEMENTS.slice(0,36);
    const e=pool[Math.floor(Math.random()*pool.length)];
    q=e[2]+' ('+e[1].length+' অক্ষরের প্রতীক নয় — নামটির) প্রতীক কোনটি?';
    q='“'+e[2]+'” মৌলের প্রতীক কোনটি?';ans=e[1];
    opts=[ans];while(opts.length<4){const o=pool[Math.floor(Math.random()*pool.length)][1];
      if(opts.indexOf(o)<0)opts.push(o);}
  }else if(quizState.kind==='ion'){
    const it=ION_QUIZ[Math.floor(Math.random()*ION_QUIZ.length)];
    q='“'+it[0]+'” আয়নের সংকেত কোনটি?';ans=it[1];
    opts=[ans];while(opts.length<4){const o=ION_QUIZ[Math.floor(Math.random()*ION_QUIZ.length)][1];
      if(opts.indexOf(o)<0)opts.push(o);}
  }else{ /* drill */
    const kind=Math.floor(Math.random()*3);let a,b;
    if(kind===0){a=2+Math.floor(Math.random()*8);b=[18,44,58.5,80,98][Math.floor(Math.random()*5)];
      q=tBn(a)+' mol × '+tBn(b)+' g/mol = কত গ্রাম?';ans=String(a*b);
      opts=[ans,String(a*b+a),String(a*b-b),String(a+b)];}
    else if(kind===1){a=[0.1,0.25,0.5,1,2][Math.floor(Math.random()*5)];b=[100,250,500,1000][Math.floor(Math.random()*4)];
      q=tBn(a)+' M দ্রবণের '+tBn(b)+' mL-এ কত mol দ্রাব আছে?';ans=String(a*b/1000);
      opts=[ans,String(a*b/100),String(a*10),String(b/1000)];}
    else{a=1+Math.floor(Math.random()*12);q='pH = '+tBn(a)+' হলে [H⁺] = ?';ans='10^-'+a+' M';
      opts=[ans,'10^'+a+' M','10^-'+(14-a)+' M',a+' M'];}
    opts=[...new Set(opts)];while(opts.length<4)opts.push(String(Math.floor(Math.random()*90)+5));
  }
  opts.sort(()=>Math.random()-0.5);
  quizState.answer=ans;
  panel.innerHTML='<div class="th-quiz-head"><span id="quizTime">⏱ '+tBn(quizState.left)+' সেকেন্ড</span>'+
    '<span>স্কোর: '+tBn(quizState.score)+' / '+tBn(quizState.total)+'</span></div>'+
    '<div class="th-answer">'+q+'</div><div class="th-quiz-opts">'+
    opts.map(o=>'<button type="button" class="th-btn2 th-quiz-opt" onclick="quizAnswer(this,\''+
      String(o).replace(/'/g,"\\'")+'\')">'+tEsc(o)+'</button>').join('')+'</div>';
}
window.quizStart=quizStart;
window.quizAnswer=function(btn,val){
  if(!quizState)return;
  quizState.total++;
  const ok=val===quizState.answer;
  if(ok)quizState.score++;
  btn.style.background=ok?'#16a34a':'#dc2626';btn.style.color='#fff';
  setTimeout(quizNext,450);
};
function quizRender(kind,title,desc){
  return fNote(desc)+'<div id="quizPanel"><div class="th-actions">'+
   '<button type="button" onclick="quizStart(\''+kind+'\')">▶ '+title+' শুরু করুন (60 সেকেন্ড)</button></div></div>';
}
TOOL_RENDER.symbolquiz=()=>quizRender('symbol','প্রতীক কুইজ','প্রথম 36টি মৌলের বাংলা নাম দেখে সঠিক প্রতীক বাছুন।');
TOOL_RENDER.ionquiz=()=>quizRender('ion','আয়ন কুইজ','আয়নের নাম দেখে সঠিক সংকেত ও আধান বাছুন।');
TOOL_RENDER.drill=()=>quizRender('drill','দ্রুত হিসাব ড্রিল','মোল-ভর, ঘনমাত্রা আর pH-এর ঝটপট হিসাব।');

})();
