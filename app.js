const COURSE_IDS=[1,3,4,5,6,7,8,9,10,11,12,13];
let DATA=[],allCards=[],cardIdx=0,cardFlipped=false;
const app=document.getElementById('app');
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function md(t){
  const lines=String(t||'').split('\n');let html='',inList=false,inTable=false;
  const inline=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
  for(const raw of lines){
    const line=raw.trim();
    if(line.startsWith('|')&&line.endsWith('|')){
      const cells=line.slice(1,-1).split('|').map(c=>c.trim());
      if(cells.every(c=>/^[-: ]+$/.test(c)))continue;
      if(!inTable){html+='<table>';inTable=true;html+='<tr>'+cells.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr>';continue;}
      html+='<tr>'+cells.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>';continue;
    }
    if(inTable){html+='</table>';inTable=false;}
    if(!line){if(inList){html+='</ul>';inList=false;}continue;}
    if(line.startsWith('### ')){html+='<h4>'+inline(line.slice(4))+'</h4>';continue;}
    if(line.startsWith('## ')){html+='<h3>'+inline(line.slice(3))+'</h3>';continue;}
    if(line.startsWith('# ')){html+='<h3>'+inline(line.slice(2))+'</h3>';continue;}
    if(/^[-•*]\s/.test(line)){if(!inList){html+='<ul>';inList=true;}html+='<li>'+inline(line.replace(/^[-•*]\s/,''))+'</li>';continue;}
    if(inList){html+='</ul>';inList=false;}
    html+='<p>'+inline(line)+'</p>';
  }
  if(inList)html+='</ul>';if(inTable)html+='</table>';
  return html;
}
async function load(){
  const results=await Promise.all(COURSE_IDS.map(async id=>{
    try{const r=await fetch('data/course-'+id+'.json');if(!r.ok)return null;return await r.json();}catch(e){return null;}
  }));
  DATA=results.filter(Boolean);
  allCards=[];
  DATA.forEach(c=>c.chapters.forEach(ch=>(ch.flashcards||[]).forEach(f=>allCards.push({...f,course:c.course.title,chapter:ch.title}))));
  showCourses();
}
function showCourses(){
  setTab('courses');
  const totalCh=DATA.reduce((a,c)=>a+c.chapters.length,0);
  app.innerHTML=(typeof featHomeBanner==='function'?featHomeBanner():'')+'<p class="meta" style="text-align:center">'+DATA.length+'টি কোর্স · '+totalCh+'টি অধ্যায় · '+allCards.length+'টি ফ্ল্যাশকার্ড</p><div class="grid">'+
    DATA.map((c,i)=>'<div class="card" onclick="showCourse('+i+')"><h3>'+esc(c.course.title)+'</h3><div class="meta">কোর্স কোড: '+esc(c.course.code)+' · '+c.chapters.length+'টি অধ্যায়</div></div>').join('')+'</div>';
}
function showCourse(i){
  const c=DATA[i];
  app.innerHTML='<button class="back" onclick="showCourses()">← সব কোর্স</button><h2>'+esc(c.course.title)+'</h2><p class="meta">কোর্স কোড: '+esc(c.course.code)+'</p>'+
    c.chapters.map((ch,j)=>'<div class="chapter" onclick="showChapter('+i+','+j+')"><b>'+esc(ch.title)+'</b>'+((ch.flashcards||[]).length?' <span class="meta">· '+ch.flashcards.length+' ফ্ল্যাশকার্ড</span>':'')+'</div>').join('');
  window.scrollTo(0,0);
}
function showChapter(i,j){
  const c=DATA[i],ch=c.chapters[j];
  if(typeof featAward==='function')featAward(5,'chapter-'+i+'-'+j);
  app.innerHTML='<button class="back" onclick="showCourse('+i+')">← '+esc(c.course.title)+'</button><article class="article"><h2>'+esc(ch.title)+'</h2>'+
    '<p><button onclick="featRevision('+i+','+j+')">📄 এক পৃষ্ঠার রিভিশন শিট</button></p>'+
    (typeof featAudioBar==='function'?featAudioBar(i,j):'')+
    (ch.summary?'<h3>সারসংক্ষেপ</h3>'+md(ch.summary):'')+'<h3>বিস্তারিত নোট</h3>'+md(ch.notes)+
    ((ch.flashcards||[]).length?'<h3>ফ্ল্যাশকার্ড</h3>'+ch.flashcards.map(f=>'<p><b>প্রশ্ন:</b> '+esc(f.front)+'<br><b>উত্তর:</b> '+esc(f.back)+'</p>').join(''):'')+
    '</article>';
  window.scrollTo(0,0);
}
function doSearch(){
  const q=document.getElementById('searchInput').value.trim().toLowerCase();
  if(!q){showCourses();return;}
  const hits=[];
  DATA.forEach((c,i)=>c.chapters.forEach((ch,j)=>{
    const hay=(ch.title+' '+(ch.summary||'')+' '+(ch.notes||'')).toLowerCase();
    const pos=hay.indexOf(q);
    if(pos>=0)hits.push({i,j,c,ch,snippet:hay.slice(Math.max(0,pos-60),pos+120)});
  }));
  setTab('');
  app.innerHTML='<h2>খোঁজার ফলাফল: '+esc(q)+' ('+hits.length+'টি অধ্যায়)</h2>'+
    (hits.length?hits.map(h=>'<div class="chapter" onclick="showChapter('+h.i+','+h.j+')"><b>'+esc(h.ch.title)+'</b><div class="meta">'+esc(h.c.course.title)+'</div><div>…'+esc(h.snippet)+'…</div></div>').join(''):'<p class="empty">কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</p>');
}
function showFlashcards(){
  setTab('flashcards');
  if(!allCards.length){app.innerHTML='<p class="empty">কোনো ফ্ল্যাশকার্ড নেই।</p>';return;}
  cardIdx=Math.min(cardIdx,allCards.length-1);cardFlipped=false;renderCard();
}
function renderCard(){
  const f=allCards[cardIdx];
  app.innerHTML='<div class="flash"><p class="meta">কার্ড '+(cardIdx+1)+' / '+allCards.length+' · '+esc(f.chapter)+'</p>'+
    '<div class="flashcard" onclick="flipCard()">'+esc(cardFlipped?f.back:f.front)+'</div>'+
    '<p class="meta">'+(cardFlipped?'উত্তর দেখানো হচ্ছে':'কার্ডে চাপ দিলে উত্তর দেখা যাবে')+'</p>'+
    '<div class="flashbtns"><button onclick="moveCard(-1)">← আগের</button><button onclick="flipCard()">উল্টান</button><button onclick="moveCard(1)">পরের →</button><button onclick="shuffleCards()">এলোমেলো</button></div></div>';
}
function flipCard(){cardFlipped=!cardFlipped;if(cardFlipped&&typeof featAward==='function')featAward(2);renderCard();}
function moveCard(d){cardIdx=(cardIdx+d+allCards.length)%allCards.length;cardFlipped=false;renderCard();}
function shuffleCards(){for(let i=allCards.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[allCards[i],allCards[j]]=[allCards[j],allCards[i]];}cardIdx=0;cardFlipped=false;renderCard();}
/* Tools */
const ELEMENTS=[[1,'H','হাইড্রোজেন',1.008],[2,'He','হিলিয়াম',4.003],[3,'Li','লিথিয়াম',6.94],[4,'Be','বেরিলিয়াম',9.012],[5,'B','বোরন',10.81],[6,'C','কার্বন',12.011],[7,'N','নাইট্রোজেন',14.007],[8,'O','অক্সিজেন',15.999],[9,'F','ফ্লোরিন',18.998],[10,'Ne','নিয়ন',20.18],[11,'Na','সোডিয়াম',22.99],[12,'Mg','ম্যাগনেসিয়াম',24.305],[13,'Al','অ্যালুমিনিয়াম',26.982],[14,'Si','সিলিকন',28.085],[15,'P','ফসফরাস',30.974],[16,'S','সালফার',32.06],[17,'Cl','ক্লোরিন',35.45],[18,'Ar','আর্গন',39.948],[19,'K','পটাশিয়াম',39.098],[20,'Ca','ক্যালসিয়াম',40.078],[21,'Sc','স্ক্যান্ডিয়াম',44.956],[22,'Ti','টাইটানিয়াম',47.867],[23,'V','ভ্যানাডিয়াম',50.942],[24,'Cr','ক্রোমিয়াম',51.996],[25,'Mn','ম্যাঙ্গানিজ',54.938],[26,'Fe','আয়রন',55.845],[27,'Co','কোবাল্ট',58.933],[28,'Ni','নিকেল',58.693],[29,'Cu','কপার',63.546],[30,'Zn','জিংক',65.38],[31,'Ga','গ্যালিয়াম',69.723],[32,'Ge','জার্মেনিয়াম',72.63],[33,'As','আর্সেনিক',74.922],[34,'Se','সেলেনিয়াম',78.971],[35,'Br','ব্রোমিন',79.904],[36,'Kr','ক্রিপ্টন',83.798],[47,'Ag','সিলভার',107.87],[53,'I','আয়োডিন',126.9],[56,'Ba','বেরিয়াম',137.33],[78,'Pt','প্লাটিনাম',195.08],[79,'Au','গোল্ড',196.97],[80,'Hg','মার্কারি',200.59],[82,'Pb','লেড',207.2],[92,'U','ইউরেনিয়াম',238.03]];
const FORMULAS=[['pH','pH = −log[H⁺]'],['pOH','pOH = −log[OH⁻], 25°C-এ pH + pOH = 14'],['বাফার সমীকরণ','pH = pKa + log([লবণ]/[অম্ল])'],['সাম্য ধ্রুবক','Kc = [উৎপাদ]/[বিক্রিয়ক] (সহগ ঘাত হিসেবে)'],['Kp ও Kc','Kp = Kc(RT)^Δn'],['আদর্শ গ্যাস','PV = nRT'],['মোল সংখ্যা','n = ভর (g) / মোলার ভর (g/mol)'],['ঘনমাত্রা','M = মোল / আয়তন (L)'],['লঘুকরণ','M₁V₁ = M₂V₂'],['তাপ','q = mcΔT'],['গিবস শক্তি','ΔG = ΔH − TΔS'],['নের্নস্ট সমীকরণ','E = E° − (0.0592/n) log Q (25°C)'],['হারের সূত্র','rate = k[A]^m[B]^n'],['অর্ধায়ু (প্রথম ক্রম)','t½ = 0.693/k'],['শতকরা ফলন','(প্রকৃত ফলন/তাত্ত্বিক ফলন) × 100%']];
function showTools(){
  setTab('tools');
  app.innerHTML=
  '<div class="tool"><h3>pH ক্যালকুলেটর</h3><p>[H⁺] ঘনমাত্রা (mol/L) দিন, যেমন 0.001 বা 1e-5</p><input id="hConc" placeholder="0.001"><button onclick="calcPH()">pH বের করুন</button><div class="result" id="phOut"></div></div>'+
  '<div class="tool"><h3>সমীকরণ ব্যালান্সার</h3><p>সমীকরণ লিখুন, যেমন: H2 + O2 -&gt; H2O &nbsp;অথবা&nbsp; CH4 + O2 -&gt; CO2 + H2O</p><input id="eqIn" style="width:min(480px,90%)" placeholder="H2 + O2 -> H2O"><button onclick="balanceEq()">ব্যালান্স করুন</button><div class="result" id="eqOut"></div></div>'+
  '<div class="tool"><h3>মোলার ভর ক্যালকুলেটর</h3><p>সংকেত লিখুন, যেমন H2SO4, Ca(OH)2, C6H12O6</p><input id="mmIn" placeholder="H2SO4"><button onclick="calcMM()">মোলার ভর</button><div class="result" id="mmOut"></div></div>'+
  '<div class="tool"><h3>সূত্রের শিট</h3>'+FORMULAS.map(f=>'<p><b>'+esc(f[0])+':</b> '+esc(f[1])+'</p>').join('')+'</div>'+
  '<div class="tool"><h3>পর্যায় সারণি (প্রধান মৌল)</h3><div class="elements">'+ELEMENTS.map(e=>'<div class="el"><small>'+e[0]+'</small><b>'+e[1]+'</b><small>'+e[2]+'</small><small>'+e[3]+'</small></div>').join('')+'</div></div>';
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
  // Solve A x = 0 with rational Gaussian elimination, last variable free = 1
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
function setTab(name){document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t.dataset.view===name));}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{
  const v=t.dataset.view;
  if(v==='courses')showCourses();
  else if(v==='flashcards')showFlashcards();
  else if(v==='lab'&&typeof showLab==='function')showLab();
  else if(v==='sims'&&typeof showSims==='function')showSims();
  else if(v==='periodic'&&typeof showPeriodic==='function')showPeriodic();
  else if(v==='tests'&&typeof showTests==='function')showTests();
  else if(v==='study'&&typeof showStudy==='function')showStudy();
  else if(v==='planner'&&typeof showPlanner==='function')showPlanner();
  else showTools();
}));
document.getElementById('searchBtn').addEventListener('click',doSearch);
document.getElementById('searchInput').addEventListener('keydown',e=>{if(e.key==='Enter')doSearch();});
load().catch(()=>{app.innerHTML='<p class="empty">তথ্য লোড করা যায়নি। পেজটা রিফ্রেশ করে আবার চেষ্টা করুন।</p>';});
