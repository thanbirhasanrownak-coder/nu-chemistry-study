/* NU Chemistry Study — extra features: planner, weak chapters, revision sheet,
   streak/points, audio notes, friend challenge. Client-side only. */
(function(){
'use strict';
var LS=function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
var LSS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
var bn=function(n){return String(n).replace(/[\u09E6-\u09EF]/g,function(d){return String(d.charCodeAt(0)-0x09E6);});};
var today=function(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
var featEsc=function(t){return (typeof esc==='function')?esc(t):String(t==null?'':t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
/* Formula typography: H2SO4 -> H<sub>2</sub>SO<sub>4</sub>, Kp=Kc(RT)^Δn and
   x^(n-1)/[A]^m -> proper <sup>. Escapes first, safe on note text. */
var featChem=function(t){
  var h=featEsc(t);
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
};
var featEmpty=function(icon,title,desc,btnHtml){
  return '<div class="feat-empty"><div class="feat-empty-ic" aria-hidden="true">'+icon+'</div>'+
    '<b>'+title+'</b><p>'+desc+'</p>'+(btnHtml||'')+'</div>';
};
/* Bengali long date from an ISO yyyy-mm-dd value (never mm/dd/yyyy). */
var featBnDate=function(iso){
  if(!iso)return '';
  var m=String(iso).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(!m)return bn(iso);
  var months=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
  var days=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'];
  var d=new Date(+m[1],+m[2]-1,+m[3]);
  if(isNaN(d.getTime()))return bn(iso);
  return days[d.getDay()]+', '+bn(+m[3])+' '+months[+m[2]-1]+' '+bn(m[1]);
};
var featGo=function(view){
  return (typeof openView==='function')?' onclick="openView(\''+view+'\')"':'';
};
function featInjectCss(){
  if(document.getElementById('feat-css'))return;
  var st=document.createElement('style');st.id='feat-css';
  st.textContent=[
  '.feat-wrap{max-width:980px;margin:0 auto}.feat-title{text-align:center;color:var(--heading,#4c1d95);margin:6px 0 10px}',
  '.feat-lead{max-width:760px;margin:0 auto 16px;text-align:center;color:var(--muted,#6d28d9);font-weight:600;line-height:1.8}',
  '.feat-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:stretch}.feat-grid>.panel{margin:0}',
  '.feat-span2{grid-column:1/-1}.feat-col{display:flex;flex-direction:column}.feat-bottom{margin-top:auto;padding-top:14px}',
  '.feat-statrow{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0}',
  '.feat-stat{background:var(--surface,rgba(255,255,255,.9));border:1px solid var(--border-soft,#ddd6fe);border-radius:16px;padding:14px 8px;text-align:center;box-shadow:0 6px 18px rgba(30,27,75,.08)}',
  '.feat-stat b{display:block;font-size:1.4rem;color:var(--heading,#4c1d95)}.feat-stat span{font-size:.88rem;font-weight:700;color:var(--muted,#6d28d9)}',
  '.feat-setup{display:grid;grid-template-columns:1.15fr .85fr;gap:20px;align-items:start}',
  '.feat-info{background:var(--grad-soft,linear-gradient(92deg,rgba(37,99,235,.12),rgba(124,58,237,.12),rgba(219,39,119,.12)));border:1px solid var(--border-soft,#ddd6fe);border-radius:16px;padding:14px 18px;line-height:1.8}',
  '.feat-field{display:flex;flex-direction:column;gap:6px;margin:10px 0}',
  '.feat-field>span{font-weight:800;color:var(--heading,#4c1d95)}',
  '.feat-wrap .panel input,.feat-wrap .panel select,.feat-wrap .panel textarea{width:100%;box-sizing:border-box;margin:0;padding:13px 14px;border:2px solid var(--border,#c4b5fd);border-radius:14px;font-size:1rem;font-weight:600;background:var(--input-bg,#fff);color:var(--text,#172554);font-family:inherit}',
  '.feat-wrap .panel select{appearance:none;-webkit-appearance:none;padding-right:42px;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'9\' viewBox=\'0 0 14 9\'%3E%3Cpath d=\'M1 1l6 6 6-6\' fill=\'none\' stroke=\'%237c3aed\' stroke-width=\'2.4\' stroke-linecap=\'round\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center}',
  '.feat-wrap .panel input:focus,.feat-wrap .panel select:focus{outline:3px solid rgba(124,58,237,.35);border-color:var(--accent-text)}',
  '.feat-datebn{font-weight:800;color:var(--heading,#4c1d95);background:var(--th-bg,#ede9fe);border-radius:12px;padding:10px 14px;margin-top:8px;text-align:center}',
  '.feat-btn{background:var(--grad,linear-gradient(90deg,#2563eb,#7c3aed,#db2777));color:#fff;border:none;border-radius:999px;padding:13px 22px;font-weight:800;font-size:1rem;cursor:pointer;font-family:inherit;box-shadow:0 8px 20px rgba(124,58,237,.3)}',
  '.feat-btn2{background:var(--surface,#fff);color:var(--heading,#6d28d9);border:2px solid var(--border,#c4b5fd);border-radius:999px;padding:12px 20px;font-weight:800;font-size:1rem;cursor:pointer;font-family:inherit}',
  '.feat-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.feat-actions button{flex:1 1 160px;min-height:50px}',
  '.feat-block{width:100%}',
  '.feat-empty{text-align:center;border:2px dashed var(--border,#c4b5fd);border-radius:18px;padding:24px 18px;margin:10px 0;background:var(--grad-soft,rgba(124,58,237,.06))}',
  '.feat-empty-ic{font-size:2.1rem;line-height:1.2}.feat-empty b{display:block;font-size:1.08rem;color:var(--heading,#4c1d95);margin:6px 0}',
  '.feat-empty p{margin:0 auto 14px;max-width:540px;color:var(--muted,#6d28d9);font-weight:600;line-height:1.8}',
  '.feat-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}',
  '.feat-chip{display:inline-block;background:var(--chip-bg);color:var(--accent-text);border-radius:999px;padding:3px 12px;font-size:.87rem;font-weight:800}',
  'html[data-theme=dark] .feat-chip{background:var(--chip-bg);color:var(--chip-text)}',
  '.feat-bar{display:block;height:10px;border-radius:999px;background:var(--border-soft,#ddd6fe);overflow:hidden;margin:6px 0}',
  '.feat-bar>span{display:block;height:100%;background:var(--grad,linear-gradient(90deg,#2563eb,#7c3aed,#db2777));border-radius:999px}',
  '.feat-chart{background:var(--surface,rgba(255,255,255,.85));border:1px solid var(--border-soft,#ddd6fe);border-radius:16px;padding:14px;margin:10px 0}',
  '.feat-chart h4{margin:0 0 8px;color:var(--heading,#4c1d95)}.feat-chart svg{width:100%;height:auto;display:block}',
  '.feat-charts{display:grid;grid-template-columns:1fr 1fr;gap:14px}',
  '.feat-mistake{border:2px solid var(--border-soft,#ede9fe);border-left:6px solid #db2777;border-radius:16px;padding:14px 16px;margin:10px 0;background:var(--surface,rgba(255,255,255,.9));line-height:1.8}',
  '.feat-mistake .feat-ans{display:none;background:var(--th-bg,#f5f3ff);border-radius:12px;padding:10px 14px;margin-top:10px}',
  '.feat-revcard{background:var(--card-grad,linear-gradient(150deg,#1e3a8a,#4c1d95 55%,#831843));color:#fff;border-radius:22px;padding:30px 24px;min-height:170px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;box-shadow:0 18px 40px rgba(30,27,75,.3);line-height:1.85}',
  '.feat-revcard .feat-rev-tag{background:rgba(255,255,255,.22);border-radius:999px;padding:2px 14px;font-weight:800;font-size:.88rem}',
  '.feat-revcard .feat-rev-q{font-size:1.18rem;font-weight:700}.feat-revcard .feat-rev-a{font-size:1.05rem;background:rgba(255,255,255,.16);border-radius:14px;padding:12px 16px;width:100%;box-sizing:border-box}',
  '.feat-course{border:1px solid var(--border-soft,#ddd6fe);border-radius:16px;padding:14px 16px;margin:10px 0;background:var(--surface,rgba(255,255,255,.85))}',
  '.feat-course summary{cursor:pointer;font-weight:800;color:var(--heading,#4c1d95);line-height:1.7}',
  '.feat-chap{display:flex;gap:10px;align-items:flex-start;padding:8px 4px;border-bottom:1px solid var(--border-soft,#ede9fe);line-height:1.7}',
  '.feat-chap:last-child{border-bottom:none}.feat-chap input{width:22px;height:22px;flex:none;accent-color:var(--accent-text);margin-top:3px}',
  '.feat-chap .feat-done-t{opacity:.65;text-decoration:line-through}',
  '.feat-weak{display:block;width:100%;text-align:left}',
  'sub,sup{font-size:.72em}',
  /* study-tools calculators (markup in app.js showTools; features loads early, so style+enhance here too) */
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
  '@media(max-width:760px){.feat-grid{grid-template-columns:1fr}.feat-setup{grid-template-columns:1fr}.feat-charts{grid-template-columns:1fr}.feat-statrow{grid-template-columns:1fr 1fr}#app:has(>.tool){grid-template-columns:1fr}#app>.tool:nth-child(5){grid-template-columns:1fr}}'
  ].join('\n');
  document.head.appendChild(st);
}
/* Sub/superscripts inside the app.js study-tools view (formula sheet +
   calculator results), which writes plain text like H2SO4 / (RT)^Δn. */
var featToolBusy=false;
function featEnhanceTools(){
  if(featToolBusy)return;
  var tools=document.querySelectorAll('#app>.tool');
  if(!tools.length)return;
  featToolBusy=true;
  try{
    tools.forEach(function(tool){
      tool.querySelectorAll('p').forEach(function(el){
        if(el.dataset.featChem||el.querySelector('label,input,select,button,a'))return;
        var t=el.textContent||'';
        if(/\^|[A-Za-z][0-9]/.test(t)){el.innerHTML=featChem(t);el.dataset.featChem='1';}
      });
      var res=tool.querySelector('.result');
      if(res){
        var rt=res.textContent||'';
        if(rt&&res.dataset.featSrc!==rt&&(/\^|[A-Za-z][0-9]/.test(rt))){
          res.dataset.featSrc=rt;res.innerHTML=featChem(rt);
        }
      }
    });
  }catch(e){}
  featToolBusy=false;
}
function featWatchTools(){
  featInjectCss();featEnhanceTools();
  if(typeof MutationObserver==='undefined'||featWatchTools.on)return;
  var appEl=document.getElementById('app');if(!appEl)return;
  featWatchTools.on=true;
  var timer=null;
  new MutationObserver(function(){
    clearTimeout(timer);timer=setTimeout(featEnhanceTools,60);
  }).observe(appEl,{childList:true,subtree:true,characterData:true});
}

/* ---------- 5. Streak & points ---------- */
function streakData(){
  var s=LS('nucs_streak',{last:'',count:0,points:0,seen:{}});
  if(!s||typeof s!=='object')s={last:'',count:0,points:0,seen:{}};
  if(!s.seen||typeof s.seen!=='object')s.seen={};
  return s;
}
function dateStr(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function liveStreak(s){
  /* A streak from last week must not still display as current. */
  var t=today(),y=new Date();y.setDate(y.getDate()-1);
  return (s.last===t||s.last===dateStr(y))?s.count:0;
}
window.featAward=function(points,key){
  var s=streakData(),t=today();
  if(key){
    if(s.seen[key]===t)return;
    /* seen only dedupes within a day; prune old entries so the
       record does not grow forever. */
    Object.keys(s.seen).forEach(function(k){if(s.seen[k]!==t)delete s.seen[k];});
    s.seen[key]=t;
  }else{
    /* Unkeyed awards (e.g. flipping a flashcard) are capped per day
       so repeatedly flipping one card cannot farm unlimited points. */
    if(s.unkeyedDay!==t){s.unkeyedDay=t;s.unkeyedPoints=0;}
    if((s.unkeyedPoints||0)>=100)return;
    points=Math.min(points,100-(s.unkeyedPoints||0));
    s.unkeyedPoints=(s.unkeyedPoints||0)+points;
  }
  if(s.last!==t){
    var y=new Date();y.setDate(y.getDate()-1);
    s.count=(s.last===dateStr(y))?s.count+1:1;s.last=t;
  }
  s.points+=points;LSS('nucs_streak',s);
  featSnapshot(s);
};
function featSnapshot(s){
  /* One row per day in nucs_stats_daily: {date,points,streak}. Powers the
     personal-stats charts; pruned to the last 90 days. */
  s=s||streakData();
  var rows=LS('nucs_stats_daily',[]);if(!Array.isArray(rows))rows=[];
  var t=today(),found=null;
  rows.forEach(function(r){if(r.date===t)found=r;});
  if(found){found.points=s.points;found.streak=liveStreak(s);}
  else rows.push({date:t,points:s.points,streak:liveStreak(s)});
  rows.sort(function(a,b){return a.date<b.date?-1:1;});
  LSS('nucs_stats_daily',rows.slice(-90));
}
window.featHomeBanner=function(){
  var s=streakData();
  var mistakes=LS('nucs_mistakes',[]);
  var done=LS('nucs_done_chapters',{});
  var doneCount=(done&&typeof done==='object')?Object.keys(done).filter(function(k){return done[k];}).length:0;
  return '<div class="panel" style="text-align:center"><b>🔥 পড়ার স্ট্রিক: '+bn(liveStreak(s))+' দিন</b> &nbsp;·&nbsp; <b>⭐ পয়েন্ট: '+bn(s.points)+'</b>'+
    ' &nbsp;·&nbsp; <b>✅ শেষ অধ্যায়: '+bn(doneCount)+'টি</b> &nbsp;·&nbsp; <b>📓 ভুলের খাতা: '+bn(Array.isArray(mistakes)?mistakes.length:0)+'টি</b>'+
    '<div class="meta">অধ্যায় পড়লে, ফ্ল্যাশকার্ড উল্টালে আর মডেল টেস্ট দিলে পয়েন্ট বাড়বে। প্রতিদিন পড়লে স্ট্রিক বাড়তে থাকবে। বিস্তারিত “আমার পড়া” ট্যাবে।</div></div>';
};

/* ---------- Planner tab (1,2,5,7) ---------- */
window.showPlanner=function(){
  featInjectCss();featSnapshot();
  setTab('planner');
  var s=streakData();
  var savedCourse=LS('nucs_routinecourse',-1);
  var examVal=LS('nucs_examdate','');
  var mistakes=LS('nucs_mistakes',[]);
  var doneMap=LS('nucs_done_chapters',{});
  var totalChapters=0,doneCount=0;
  if(typeof DATA!=='undefined'&&Array.isArray(DATA))DATA.forEach(function(c,i){
    (c.chapters||[]).forEach(function(ch,j){totalChapters++;
      if(doneMap&&doneMap[i+'-'+j])doneCount++;});});
  var donePct=totalChapters?Math.round(doneCount/totalChapters*100):0;
  app.innerHTML='<div class="feat-wrap"><h2 class="feat-title">📅 আমার পড়া</h2>'+
    '<p class="feat-lead">আপনার পড়ার সব হিসাব এক জায়গায় — স্ট্রিক, পয়েন্ট, পরীক্ষার রুটিন, '+
    'দুর্বল অধ্যায়, ভুলের খাতা, দ্রুত রিভিশন আর অধ্যায় শেষ করার অগ্রগতি। সব তথ্য শুধু এই ব্রাউজারেই থাকে।</p>'+
    '<div class="feat-statrow">'+
      '<div class="feat-stat"><b>🔥 '+bn(liveStreak(s))+'</b><span>দিনের স্ট্রিক</span></div>'+
      '<div class="feat-stat"><b>⭐ '+bn(s.points)+'</b><span>মোট পয়েন্ট</span></div>'+
      '<div class="feat-stat"><b>✅ '+bn(doneCount)+'/'+bn(totalChapters)+'</b><span>শেষ অধ্যায় ('+bn(donePct)+'%)</span></div>'+
      '<div class="feat-stat"><b>📓 '+bn(Array.isArray(mistakes)?mistakes.length:0)+'</b><span>ভুলের খাতায় প্রশ্ন</span></div>'+
    '</div>'+
    '<div class="feat-grid">'+

    '<div class="panel feat-span2"><h3>⏳ পরীক্ষার কাউন্টডাউন ও পড়ার রুটিন</h3>'+
    '<div class="feat-setup"><div>'+
    '<label class="feat-field"><span>পরীক্ষার তারিখ</span>'+
    '<input type="date" id="examDate" value="'+esc(examVal)+'" onchange="featExamDatePaint()"></label>'+
    '<div class="feat-datebn" id="examDateBn">'+(examVal?'📅 পরীক্ষা: '+featBnDate(examVal):'তারিখ বাছলেই এখানে বাংলায় দেখা যাবে')+'</div>'+
    '<label class="feat-field"><span>কোন কোর্সের রুটিন?</span>'+
    '<select id="routineCourse"><option value="-1"'+(savedCourse<0?' selected':'')+'>সব কোর্স</option>'+
    DATA.map(function(c,i){return '<option value="'+i+'"'+(savedCourse===i?' selected':'')+'>'+esc(c.course.title)+'</option>';}).join('')+'</select></label>'+
    '<div class="feat-actions"><button type="button" class="feat-btn" onclick="featRoutine()">রুটিন বানান</button></div>'+
    '</div><div class="feat-info"><b>রুটিন যেভাবে কাজ করে</b><ul style="margin:8px 0;padding-left:20px">'+
    '<li>পরীক্ষার আগের শেষ দিনটি রিভিশনের জন্য আলাদা রাখা হয়।</li>'+
    '<li>বাকি দিনগুলোতে অধ্যায় সমানভাবে ভাগ করে দেওয়া হয়।</li>'+
    '<li>প্রতিদিনের অধ্যায়ে টিক দিলে অগ্রগতি ও পয়েন্ট বাড়ে।</li>'+
    '<li>অধ্যায়ের নামে চাপ দিলেই নোট খুলে যাবে।</li></ul>'+
    '<p style="margin:0">💡 তারিখ বদলালে রুটিন আবার বানিয়ে নিন — আগের টিকগুলো থেকে যাবে।</p></div></div>'+
    '<div id="routineOut"></div></div>'+

    '<div class="panel feat-span2"><h3>📊 আমার পরিসংখ্যান</h3>'+statsHtml()+'</div>'+

    '<div class="panel feat-span2"><h3>📓 ভুলের খাতা</h3><div id="mistakeOut">'+mistakesHtml()+'</div></div>'+

    '<div class="panel feat-col"><h3>⚡ দ্রুত রিভিশন</h3>'+
    '<p>এলোমেলো সূত্র ও সংজ্ঞার কার্ড — মনে মনে উত্তর বলুন, তারপর মিলিয়ে দেখুন। '+
    '“মনে ছিল না” দিলে কার্ডটি ভুলের খাতায় যাবে।</p><div id="quickRevOut">'+quickRevHtml()+'</div></div>'+

    '<div class="panel feat-col"><h3>🎯 দুর্বল অধ্যায়</h3><div id="weakOut">'+weakHtml()+'</div></div>'+

    '<div class="panel feat-span2"><h3>✅ অধ্যায় শেষ করার অগ্রগতি</h3>'+
    '<p>অধ্যায় পড়া শেষ হলে টিক দিন। কোর্সভিত্তিক অগ্রগতি এখানে জমা থাকবে '+
    '(মোট <b>'+bn(doneCount)+' / '+bn(totalChapters)+'</b> অধ্যায়, '+bn(donePct)+'%)।</p>'+
    '<span class="feat-bar"><span style="width:'+donePct+'%"></span></span>'+
    '<div id="doneOut">'+doneChaptersHtml()+'</div></div>'+

    '<div class="panel feat-span2"><h3>🏆 বন্ধুদের চ্যালেঞ্জ</h3>'+
    '<p>10টি প্রশ্নের একটি চ্যালেঞ্জ টেস্ট দিন, তারপর লিংকটা বন্ধুকে পাঠান। বন্ধু একই প্রশ্নের উত্তর দিয়ে আপনার স্কোরের সঙ্গে তুলনা করতে পারবে। '+
    'দুজনেই একই প্রশ্ন পাবেন, তাই তুলনাটা ন্যায্য হবে।</p>'+
    '<div class="feat-chips"><span class="feat-chip">10টি প্রশ্ন</span><span class="feat-chip">একই প্রশ্ন দুজনের জন্য</span>'+
    '<span class="feat-chip">লিংকেই স্কোর</span></div>'+
    '<div class="feat-actions"><button type="button" class="feat-btn" onclick="featChallengeStart()">নতুন চ্যালেঞ্জ শুরু করুন</button></div>'+
    '<div id="challengeOut"></div></div>'+

    '</div></div>';
  if(examVal)featRoutine(true);
  window.scrollTo(0,0);
};
window.featExamDatePaint=function(){
  var inp=document.getElementById('examDate'),out=document.getElementById('examDateBn');
  if(!inp||!out)return;
  out.textContent=inp.value?('📅 পরীক্ষা: '+featBnDate(inp.value)):'তারিখ বাছলেই এখানে বাংলায় দেখা যাবে';
};
function featRefreshPlanner(){
  var y=window.pageYOffset||0;
  showPlanner();
  window.scrollTo(0,y);
}

/* 1. Countdown + routine */
window.featRoutine=function(silent){
  var inp=document.getElementById('examDate');if(!inp)return;
  var val=inp.value;var out=document.getElementById('routineOut');
  if(!val){if(!silent)out.innerHTML=featEmpty('📅','আগে পরীক্ষার তারিখ বেছে নিন',
      'ওপরের তারিখের ঘরে পরীক্ষার দিনটি বাছলেই দিন অনুযায়ী রুটিন তৈরি হয়ে যাবে।',
      '<button type="button" class="feat-btn" onclick="document.getElementById(\'examDate\').focus()">তারিখ বাছুন</button>');return;}
  LSS('nucs_examdate',val);
  var exam=new Date(val+'T00:00:00'),now=new Date();now.setHours(0,0,0,0);
  var days=Math.round((exam-now)/86400000);
  if(days<0){out.innerHTML=featEmpty('⏰','এই তারিখটা পেরিয়ে গেছে',
      'পরীক্ষার তারিখ ছিল '+featBnDate(val)+'। সামনের কোনো তারিখ বেছে আবার রুটিন বানান।',
      '<button type="button" class="feat-btn" onclick="document.getElementById(\'examDate\').focus()">নতুন তারিখ বাছুন</button>');return;}
  var ci=parseInt(document.getElementById('routineCourse').value,10);
  if(isNaN(ci))ci=-1;
  LSS('nucs_routinecourse',ci);
  var chapters=[];
  DATA.forEach(function(c,i){if(ci>=0&&i!==ci)return;
    c.chapters.forEach(function(ch,j){chapters.push({i:i,j:j,course:c.course.title,title:ch.title});});});
  var studyDays=Math.max(1,days-1); /* last day kept for revision */
  var perDay=Math.ceil(chapters.length/studyDays);
  var done=LS('nucs_routinedone',{});
  var doneCount=chapters.filter(function(ch){return done[ch.i+'-'+ch.j];}).length;
  var hoursLeft=Math.max(0,Math.round((exam-new Date())/3600000));
  featExamDatePaint();
  var html='<p class="result">📅 পরীক্ষা: '+featBnDate(val)+'<br>⏳ পরীক্ষার বাকি: '+bn(days)+' দিন ('+bn(hoursLeft)+' ঘণ্টা) · মোট অধ্যায়: '+bn(chapters.length)+
    ' · প্রতিদিন প্রায় '+bn(perDay)+'টি অধ্যায়'+(days>1?' (শেষ দিনটা রিভিশনের জন্য রাখা হয়েছে)':'')+
    '<br>রুটিনের অগ্রগতি: '+bn(doneCount)+' / '+bn(chapters.length)+' অধ্যায় শেষ ('+
    bn(chapters.length?Math.round(doneCount/chapters.length*100):0)+'%)</p>';
  for(var d=0;d<studyDays&&d*perDay<chapters.length;d++){
    var date=new Date(now);date.setDate(date.getDate()+d);
    var label=date.toLocaleDateString('bn-BD-u-nu-latn',{day:'numeric',month:'long',weekday:'long'});
    html+='<h4>দিন '+bn(d+1)+' — '+esc(bn(label))+'</h4>';
    chapters.slice(d*perDay,(d+1)*perDay).forEach(function(ch){
      var key=ch.i+'-'+ch.j;
      html+='<label style="display:block;margin:6px 0"><input type="checkbox" '+(done[key]?'checked':'')+
        ' onchange="featRoutineToggle(\''+key+'\',this.checked)"> '+
        '<a href="#" onclick="showChapter('+ch.i+','+ch.j+');return false;">'+esc(ch.title)+'</a> '+
        '<span class="meta">('+esc(ch.course)+')</span></label>';
    });
  }
  out.innerHTML=html;
};
window.featRoutineToggle=function(key,on){
  var done=LS('nucs_routinedone',{});done[key]=!!on;LSS('nucs_routinedone',done);
  var doneCh=featDoneMap();
  if(on)doneCh[key]=Date.now();else delete doneCh[key];
  LSS('nucs_done_chapters',doneCh);
  if(on)featAward(5,'routine-'+key);
};

/* 2. Weak chapters */
function weakHtml(){
  var map={};
  LS('nucs_testhistory',[]).forEach(function(h){
    (h.weak||[]).forEach(function(w){map[w]=(map[w]||0)+1;});});
  var srs=LS('nucs_srs',{});
  if(!srs||typeof srs!=='object')srs={};
  Object.keys(srs).forEach(function(k){
    var rec=srs[k];if(rec&&rec.lapses>0){
      /* SRS key is course|chapter|front… — chapter is field 2, and
         newer records also store it directly. Field 1 is the course,
         which previously made this list show course names that
         never matched a chapter. */
      var chapter=rec.chapter||k.split('|')[1]||'';
      if(chapter)map[chapter]=(map[chapter]||0)+rec.lapses;}});
  var mistakes=LS('nucs_mistakes',[]);
  if(Array.isArray(mistakes))mistakes.forEach(function(m){
    if(m&&m.chapter)map[m.chapter]=(map[m.chapter]||0)+(m.count||1);});
  var list=Object.keys(map).sort(function(a,b){return map[b]-map[a];});
  if(!list.length)return featEmpty('🎯','এখনো কোনো দুর্বল অধ্যায় ধরা পড়েনি',
    'মডেল টেস্ট, কুইজ বা দৈনিক রিভিশনে ভুল হলেই সেই অধ্যায় এখানে উঠে আসবে, যাতে আগে সেটাই আবার পড়তে পারেন।',
    '<div class="feat-actions"><button type="button" class="feat-btn"'+featGo('tests')+'>মডেল টেস্ট দিন</button>'+
    '<button type="button" class="feat-btn2"'+featGo('study')+'>প্রশ্নব্যাংক দেখুন</button></div>');
  var max=map[list[0]]||1;
  return list.slice(0,15).map(function(title){
    var loc=null;
    if(typeof DATA!=='undefined'&&Array.isArray(DATA))
      DATA.forEach(function(c,i){c.chapters.forEach(function(ch,j){if(ch.title===title)loc={i:i,j:j,course:c.course.title};});});
    var inner='<b>'+featChem(title)+'</b> <span class="meta">· '+bn(map[title])+' বার ভুল'+(loc?' · '+esc(loc.course):'')+'</span>'+
      '<span class="feat-bar"><span style="width:'+Math.round(map[title]/max*100)+'%"></span></span>';
    return '<div class="chapter feat-weak" '+(loc?'onclick="showChapter('+loc.i+','+loc.j+')"':'')+'>'+inner+'</div>';
  }).join('')+'<p class="meta">অধ্যায়ে চাপ দিলে নোট খুলবে। আগে এগুলো আবার পড়ে, তারপর ভুলের খাতার প্রশ্নগুলো মিলিয়ে দেখুন।</p>';
}

/* ---------- Personal stats dashboard (SVG charts, no library) ---------- */
function featSvgLine(pts,unit){
  /* pts: [{label,value}] chronological; value already in display units. */
  if(pts.length<2)return '';
  var W=520,H=190,padL=44,padR=14,padT=16,padB=30;
  var max=Math.max.apply(null,pts.map(function(p){return p.value;}));
  var min=Math.min.apply(null,pts.map(function(p){return p.value;}));
  if(max===min){max+=1;min=Math.max(0,min-1);}
  var x=function(i){return padL+(W-padL-padR)*(pts.length===1?0.5:i/(pts.length-1));};
  var y=function(v){return padT+(H-padT-padB)*(1-(v-min)/(max-min));};
  var line=pts.map(function(p,i){return (i?'L':'M')+x(i).toFixed(1)+' '+y(p.value).toFixed(1);}).join(' ');
  var area=line+' L'+x(pts.length-1).toFixed(1)+' '+(H-padB)+' L'+x(0).toFixed(1)+' '+(H-padB)+' Z';
  var dots=pts.map(function(p,i){
    return '<circle cx="'+x(i).toFixed(1)+'" cy="'+y(p.value).toFixed(1)+'" r="4.5" fill="#db2777" stroke="#fff" stroke-width="1.6">'+
      '<title>'+featEsc(p.label)+': '+bn(p.value)+unit+'</title></circle>'+
      '<text x="'+x(i).toFixed(1)+'" y="'+(y(p.value)-10).toFixed(1)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#7c3aed">'+bn(p.value)+unit+'</text>';
  }).join('');
  var first=pts[0],last=pts[pts.length-1];
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="লাইন চার্ট">'+
    '<defs><linearGradient id="featLineGrad" x1="0" y1="0" x2="1" y2="0">'+
    '<stop offset="0" stop-color="#2563eb"/><stop offset=".55" stop-color="#7c3aed"/><stop offset="1" stop-color="#db2777"/></linearGradient></defs>'+
    [0,0.5,1].map(function(f){
      var v=min+(max-min)*f,yy=y(v);
      return '<line x1="'+padL+'" y1="'+yy.toFixed(1)+'" x2="'+(W-padR)+'" y2="'+yy.toFixed(1)+'" stroke="#ddd6fe" stroke-width="1"/>'+
        '<text x="'+(padL-6)+'" y="'+(yy+4).toFixed(1)+'" text-anchor="end" font-size="11" fill="#6d28d9">'+bn(Math.round(v))+unit+'</text>';
    }).join('')+
    '<path d="'+area+'" fill="rgba(124,58,237,.14)"/>'+
    '<path d="'+line+'" fill="none" stroke="url(#featLineGrad)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'+
    dots+
    '<text x="'+x(0)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="#6d28d9">'+featEsc(first.label)+'</text>'+
    '<text x="'+x(pts.length-1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="#6d28d9">'+featEsc(last.label)+'</text>'+
    '</svg>';
}
function featSvgBars(pts,unit){
  if(!pts.length)return '';
  var W=520,H=190,padL=40,padR=10,padT=22,padB=30;
  var max=Math.max(1,Math.max.apply(null,pts.map(function(p){return p.value;})));
  var bw=(W-padL-padR)/pts.length;
  var bars=pts.map(function(p,i){
    var h=(H-padT-padB)*p.value/max,xx=padL+i*bw+bw*0.18,ww=bw*0.64,yy=H-padB-h;
    return '<rect x="'+xx.toFixed(1)+'" y="'+yy.toFixed(1)+'" width="'+ww.toFixed(1)+'" height="'+Math.max(h,2).toFixed(1)+
      '" rx="6" fill="url(#featBarGrad)"><title>'+featEsc(p.label)+': '+bn(p.value)+unit+'</title></rect>'+
      '<text x="'+(xx+ww/2).toFixed(1)+'" y="'+(yy-6).toFixed(1)+'" text-anchor="middle" font-size="12" font-weight="700" fill="#7c3aed">'+bn(p.value)+'</text>'+
      '<text x="'+(xx+ww/2).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle" font-size="11" fill="#6d28d9">'+featEsc(p.label)+'</text>';
  }).join('');
  return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="বার চার্ট">'+
    '<defs><linearGradient id="featBarGrad" x1="0" y1="1" x2="0" y2="0">'+
    '<stop offset="0" stop-color="#2563eb"/><stop offset=".6" stop-color="#7c3aed"/><stop offset="1" stop-color="#db2777"/></linearGradient></defs>'+
    '<line x1="'+padL+'" y1="'+(H-padB)+'" x2="'+(W-padR)+'" y2="'+(H-padB)+'" stroke="#c4b5fd" stroke-width="2"/>'+
    bars+'</svg>';
}
function statsHtml(){
  var history=LS('nucs_testhistory',[]);
  if(!Array.isArray(history))history=[];
  var scores=history.filter(function(h){return h&&h.total;}).slice(0,12).reverse()
    .map(function(h){
      var d=new Date(h.date);
      return {label:isNaN(d.getTime())?'':bn(d.getDate())+'/'+bn(d.getMonth()+1),
        value:Math.round((h.score||0)/h.total*100)};
    });
  var daily=LS('nucs_stats_daily',[]);
  if(!Array.isArray(daily))daily=[];
  var s=streakData();
  var gains=[];
  for(var i=Math.max(0,daily.length-7);i<daily.length;i++){
    var prev=i>0?daily[i-1].points:0;
    var parts=String(daily[i].date||'').split('-');
    gains.push({label:parts.length===3?bn(+parts[2])+'/'+bn(+parts[1]):'',
      value:Math.max(0,(daily[i].points||0)-prev)});
  }
  var avg=scores.length?Math.round(scores.reduce(function(a,p){return a+p.value;},0)/scores.length):0;
  var best=scores.length?Math.max.apply(null,scores.map(function(p){return p.value;})):0;
  var html='<div class="feat-chips">'+
    '<span class="feat-chip">মোট টেস্ট: '+bn(history.length)+'টি</span>'+
    '<span class="feat-chip">গড় MCQ স্কোর: '+(scores.length?bn(avg)+'%':'—')+'</span>'+
    '<span class="feat-chip">সেরা স্কোর: '+(scores.length?bn(best)+'%':'—')+'</span>'+
    '<span class="feat-chip">স্ট্রিক: '+bn(liveStreak(s))+' দিন</span>'+
    '<span class="feat-chip">পয়েন্ট: '+bn(s.points)+'</span></div><div class="feat-charts">';
  html+='<div class="feat-chart"><h4>📈 টেস্টের স্কোর (শেষ '+bn(Math.max(scores.length,0))+'টি, %)</h4>'+
    (scores.length>=2?featSvgLine(scores,'%')
      :featEmpty('📈','স্কোরের চার্ট এখনো তৈরি হয়নি',
        scores.length?'আরও একটি মডেল টেস্ট দিলেই স্কোর ওঠানামার লাইন চার্ট দেখা যাবে।'
          :'দুটি মডেল টেস্ট দিলেই এখানে স্কোরের অগ্রগতির লাইন চার্ট দেখা যাবে।',
        '<button type="button" class="feat-btn"'+featGo('tests')+'>মডেল টেস্ট দিন</button>'))+'</div>';
  html+='<div class="feat-chart"><h4>⭐ প্রতিদিনের পয়েন্ট (শেষ '+bn(gains.length)+' দিন)</h4>'+
    (gains.length&&gains.some(function(g){return g.value>0;})?featSvgBars(gains,' পয়েন্ট')
      :featEmpty('⭐','পয়েন্টের হিসাব জমা হচ্ছে',
        'অধ্যায় পড়া, ফ্ল্যাশকার্ড আর টেস্ট থেকে পয়েন্ট পেলেই প্রতিদিনের বার চার্ট এখানে বাড়তে থাকবে। বর্তমান পয়েন্ট: '+bn(s.points)+'।',
        '<button type="button" class="feat-btn"'+featGo('flashcards')+'>ফ্ল্যাশকার্ড অনুশীলন করুন</button>'))+'</div>';
  html+='</div><p class="meta">চার্টের বিন্দু/বারে চাপ বা মাউস রাখলে তারিখসহ মান দেখা যাবে। পয়েন্টের দৈনিক হিসাব আজ থেকে জমা হচ্ছে।</p>';
  return html;
}

/* ---------- Mistake notebook (fed by tests.js -> nucs_mistakes) ---------- */
function featMistakes(){
  var list=LS('nucs_mistakes',[]);
  return Array.isArray(list)?list.filter(function(m){return m&&m.q;}):[];
}
function mistakesHtml(){
  var list=featMistakes();
  if(!list.length)return featEmpty('📓','ভুলের খাতা এখনো খালি — ভালো লক্ষণ!',
    'মডেল টেস্ট, কুইজ, দৈনিক রিভিশন, ভাইভা বা দ্রুত রিভিশনে ভুল হলেই প্রশ্নটি আপনার উত্তর ও সঠিক উত্তরসহ এখানে জমা হবে। একই ভুল আবার হলে তার সংখ্যাও বাড়বে।',
    '<div class="feat-actions"><button type="button" class="feat-btn"'+featGo('tests')+'>মডেল টেস্ট দিন</button>'+
    '<button type="button" class="feat-btn2" onclick="featQuickRevNext(true)">দ্রুত রিভিশন করুন</button></div>');
  var byChapter={};
  list.forEach(function(m){if(m.chapter)byChapter[m.chapter]=(byChapter[m.chapter]||0)+1;});
  var top=Object.keys(byChapter).sort(function(a,b){return byChapter[b]-byChapter[a];}).slice(0,5);
  var html='<p>মোট <b>'+bn(list.length)+'টি ভুল প্রশ্ন</b> জমা আছে। উত্তর দেখে মিলিয়ে নিন; '+
    'শিখে ফেললে “শিখে ফেলেছি” চাপ দিয়ে খাতা থেকে সরিয়ে দিন।</p>'+
    (top.length?'<div class="feat-chips">'+top.map(function(c){
      return '<span class="feat-chip">'+featEsc(c)+': '+bn(byChapter[c])+'টি</span>';}).join('')+'</div>':'');
  html+=list.slice(0,30).map(function(m,i){
    var when=m.date?featBnDate(String(m.date).slice(0,10)):'';
    return '<div class="feat-mistake"><b>'+bn(i+1)+'.</b> '+featChem(m.q)+
      '<div class="meta">'+featEsc([m.course,m.chapter,m.source].filter(Boolean).join(' · '))+
      (when?' · '+when:'')+((m.count||1)>1?' · '+bn(m.count)+' বার ভুল হয়েছে':'')+'</div>'+
      '<div class="meta">আপনার উত্তর: '+(m.mine?featChem(m.mine):'(উত্তর দেননি)')+'</div>'+
      '<div class="feat-ans" id="featMistakeAns'+i+'"><b>সঠিক উত্তর:</b> '+featChem(m.correct||'')+'</div>'+
      '<div class="feat-actions">'+
      '<button type="button" class="feat-btn2" onclick="featMistakeReveal('+i+',this)">সঠিক উত্তর দেখুন</button>'+
      '<button type="button" class="feat-btn" onclick="featMistakeRemove('+i+')">✓ শিখে ফেলেছি, সরান</button>'+
      '</div></div>';
  }).join('');
  if(list.length>30)html+='<p class="meta">আরও '+bn(list.length-30)+'টি পুরনো ভুল আছে — ওপরেরগুলো শিখে সরালে সেগুলো দেখা যাবে।</p>';
  html+='<div class="feat-actions"><button type="button" class="feat-btn2" onclick="featMistakeClear()">পুরো খাতা মুছুন</button></div>';
  return html;
}
window.featMistakeReveal=function(i,btn){
  var el=document.getElementById('featMistakeAns'+i);if(!el)return;
  var open=el.style.display==='block';
  el.style.display=open?'none':'block';
  if(btn)btn.textContent=open?'সঠিক উত্তর দেখুন':'উত্তর লুকান';
};
window.featMistakeRemove=function(i){
  var list=featMistakes();
  if(i<0||i>=list.length)return;
  list.splice(i,1);LSS('nucs_mistakes',list);
  featAward(5);
  var out=document.getElementById('mistakeOut');
  if(out)out.innerHTML=mistakesHtml();
  var weak=document.getElementById('weakOut');
  if(weak)weak.innerHTML=weakHtml();
};
window.featMistakeClear=function(){
  if(!window.confirm('ভুলের খাতার সব প্রশ্ন মুছে ফেলবেন?'))return;
  LSS('nucs_mistakes',[]);
  var out=document.getElementById('mistakeOut');
  if(out)out.innerHTML=mistakesHtml();
};

/* ---------- Quick revision: random formula / definition cards ---------- */
var featFormulas=[
 ['সূত্র','pH-এর সংজ্ঞা কী?','pH = −log[H⁺]'],
 ['সূত্র','Kp ও Kc-এর সম্পর্ক কী?','Kp = Kc(RT)^Δn'],
 ['সূত্র','বাফার দ্রবণের pH-এর সূত্র (Henderson–Hasselbalch)?','pH = pKa + log([লবণ]/[অম্ল])'],
 ['সূত্র','গিবস মুক্ত শক্তির সূত্র?','ΔG = ΔH − TΔS'],
 ['সূত্র','আদর্শ গ্যাসের সমীকরণ?','PV = nRT'],
 ['সূত্র','প্রথম ক্রম বিক্রিয়ার অর্ধায়ু?','t½ = 0.693/k'],
 ['সূত্র','হারের সূত্রের সাধারণ রূপ?','rate = k[A]^m[B]^n'],
 ['সূত্র','নের্নস্ট সমীকরণ (25°C)?','E = E° − (0.0592/n) log Q'],
 ['সূত্র','লঘুকরণের সূত্র?','M1V1 = M2V2'],
 ['সূত্র','অ্যালকেনের সাধারণ সংকেত?','CnH2n+2'],
 ['সূত্র','অ্যালকাইনের সাধারণ সংকেত?','CnH2n−2'],
 ['সূত্র','স্ফুটনাঙ্ক বৃদ্ধির সূত্র?','ΔTb = Kb·m'],
 ['সংজ্ঞা','প্রাইমারি স্ট্যান্ডার্ড পদার্থ কাকে বলে?','বিশুদ্ধ, স্থিতিশীল, সঠিক ভর নিয়ে সরাসরি নির্দিষ্ট ঘনমাত্রার দ্রবণ বানানো যায় এমন পদার্থ; যেমন Na2CO3, অক্সালিক অম্ল।'],
 ['সংজ্ঞা','বাফার দ্রবণ কাকে বলে?','দুর্বল অম্ল ও তার লবণ (বা দুর্বল ক্ষার ও তার লবণ)-এর মিশ্রণ, যা সামান্য অম্ল/ক্ষার যোগেও pH প্রায় স্থির রাখে।'],
 ['সংজ্ঞা','লে শাতালিয়ের নীতি কী?','সাম্যাবস্থায় শর্ত বদলালে সাম্য এমন দিকে সরে যাতে পরিবর্তনের প্রভাব আংশিক প্রশমিত হয়।'],
 ['সংজ্ঞা','সক্রিয়ণ শক্তি কাকে বলে?','বিক্রিয়া ঘটতে বিক্রিয়ক অণুর ন্যূনতম যে অতিরিক্ত শক্তি লাগে। অনুঘটক এটি কমিয়ে হার বাড়ায়।'],
 ['সংজ্ঞা','হুন্ডের নীতি কী?','সমশক্তির অরবিটালে ইলেকট্রন প্রথমে এককভাবে একই স্পিনে ঢোকে, তারপর জোড় বাঁধে।'],
 ['সংজ্ঞা','লিগ্যান্ড কাকে বলে?','কেন্দ্রীয় ধাতব আয়নকে মুক্ত জোড় ইলেকট্রন দান করে সমন্বয় বন্ধন গঠনকারী অণু বা আয়ন।'],
 ['সংজ্ঞা','সমাবয়বতা কাকে বলে?','একই আণবিক সংকেত কিন্তু গঠন বা বিন্যাস আলাদা হওয়ার ধর্ম; যেমন n-বিউটেন ও আইসোবিউটেন।'],
 ['সংজ্ঞা','টিন্ডাল প্রভাব কী?','কোলয়েড কণা আলোর রশ্মিকে ছড়িয়ে দেওয়ার ঘটনা; প্রকৃত দ্রবণে এটি দেখা যায় না।']
];
var featRev={card:null,revealed:false,seen:0,known:0,lastKey:''};
function featRevPool(){
  var pool=featFormulas.map(function(f){return {tag:f[0],q:f[1],a:f[2],chapter:'সূত্র ও সংজ্ঞা',course:'দ্রুত রিভিশন'};});
  if(typeof allCards!=='undefined'&&Array.isArray(allCards)){
    allCards.forEach(function(c){
      if(c&&c.front&&c.back)pool.push({tag:'সংজ্ঞা',q:c.front,a:c.back,
        chapter:c.chapter||'',course:c.course||''});
    });
  }
  return pool;
}
function featRevPick(){
  var pool=featRevPool();
  if(!pool.length)return null;
  var card=pool[Math.floor(Math.random()*pool.length)],guard=0;
  while(pool.length>1&&card.q===featRev.lastKey&&guard++<12)
    card=pool[Math.floor(Math.random()*pool.length)];
  featRev.lastKey=card.q;
  return card;
}
function quickRevHtml(){
  if(!featRev.card){featRev.card=featRevPick();featRev.revealed=false;}
  var c=featRev.card;
  if(!c)return featEmpty('⚡','রিভিশন কার্ড তৈরি করা যায়নি',
    'ফ্ল্যাশকার্ড লোড হয়নি। পেজটি আবার লোড করে চেষ্টা করুন।',
    '<button type="button" class="feat-btn" onclick="location.reload()">আবার লোড করুন</button>');
  return '<div class="feat-revcard"><span class="feat-rev-tag">'+featEsc(c.tag)+
    (c.chapter?' · '+featEsc(c.chapter):'')+'</span>'+
    '<div class="feat-rev-q">'+featChem(c.q)+'</div>'+
    (featRev.revealed?'<div class="feat-rev-a"><b>উত্তর:</b> '+featChem(c.a)+'</div>'
      :'<div class="meta" style="color:#e0e7ff">মনে মনে উত্তর বলুন, তারপর মিলিয়ে দেখুন</div>')+
    '</div>'+
    '<div class="feat-chips"><span class="feat-chip">দেখা কার্ড: '+bn(featRev.seen)+'</span>'+
    '<span class="feat-chip">মনে ছিল: '+bn(featRev.known)+'</span></div>'+
    (featRev.revealed
      ?'<div class="feat-actions"><button type="button" class="feat-btn" onclick="featQuickRevGrade(true)">✓ মনে ছিল</button>'+
       '<button type="button" class="feat-btn2" onclick="featQuickRevGrade(false)">✗ মনে ছিল না</button></div>'
      :'<div class="feat-actions"><button type="button" class="feat-btn" onclick="featQuickRevReveal()">উত্তর দেখুন</button>'+
       '<button type="button" class="feat-btn2" onclick="featQuickRevNext()">বাদ দিয়ে পরের কার্ড →</button></div>');
}
function featQuickRevPaint(){
  var out=document.getElementById('quickRevOut');
  if(out)out.innerHTML=quickRevHtml();
}
window.featQuickRevReveal=function(){featRev.revealed=true;featQuickRevPaint();};
window.featQuickRevNext=function(scroll){
  featRev.card=featRevPick();featRev.revealed=false;featQuickRevPaint();
  if(scroll){var out=document.getElementById('quickRevOut');
    if(out)out.scrollIntoView({behavior:'smooth',block:'center'});}
};
window.featQuickRevGrade=function(known){
  var c=featRev.card;
  featRev.seen++;
  if(known){featRev.known++;featAward(2);}
  else if(c){
    var list=featMistakes(),at=-1;
    for(var k=0;k<list.length;k++)if(list[k].q===c.q&&list[k].correct===c.a){at=k;break;}
    var entry=at>=0?list.splice(at,1)[0]:{q:c.q,correct:c.a,count:0};
    entry.mine='মনে ছিল না';entry.course=c.course||'দ্রুত রিভিশন';
    entry.chapter=c.chapter||'';entry.source='দ্রুত রিভিশন';
    entry.date=new Date().toISOString();entry.count=(entry.count||0)+1;
    list.unshift(entry);LSS('nucs_mistakes',list.slice(0,200));
    var out=document.getElementById('mistakeOut');
    if(out)out.innerHTML=mistakesHtml();
  }
  featRev.card=featRevPick();featRev.revealed=false;featQuickRevPaint();
};

/* ---------- Chapter completion checkmarks + course progress ---------- */
function featDoneMap(){
  var d=LS('nucs_done_chapters',{});
  return (d&&typeof d==='object'&&!Array.isArray(d))?d:{};
}
function doneChaptersHtml(){
  if(typeof DATA==='undefined'||!Array.isArray(DATA)||!DATA.length)
    return featEmpty('✅','কোর্সের তথ্য এখনো লোড হয়নি',
      'নোট লোড হলেই এখানে কোর্সভিত্তিক অধ্যায়ের তালিকা ও টিক দেওয়ার ঘর দেখা যাবে।',
      '<button type="button" class="feat-btn" onclick="location.reload()">আবার লোড করুন</button>');
  var done=featDoneMap();
  return DATA.map(function(c,i){
    var chapters=c.chapters||[];
    var doneCount=chapters.filter(function(ch,j){return done[i+'-'+j];}).length;
    var pct=chapters.length?Math.round(doneCount/chapters.length*100):0;
    return '<details class="feat-course"'+(doneCount&&doneCount<chapters.length?' open':'')+'>'+
      '<summary>'+featEsc(c.course.title)+' — '+bn(doneCount)+' / '+bn(chapters.length)+
      ' অধ্যায় শেষ ('+bn(pct)+'%)'+(pct===100?' 🎉':'')+'</summary>'+
      '<span class="feat-bar"><span style="width:'+pct+'%"></span></span>'+
      chapters.map(function(ch,j){
        var key=i+'-'+j,on=!!done[key];
        return '<label class="feat-chap"><input type="checkbox" '+(on?'checked':'')+
          ' onchange="featDoneToggle('+i+','+j+',this.checked)">'+
          '<span class="'+(on?'feat-done-t':'')+'"><a href="#" onclick="showChapter('+i+','+j+');return false;">'+
          featChem(ch.title)+'</a>'+(on?' <span class="feat-chip">✓ শেষ</span>':'')+'</span></label>';
      }).join('')+'</details>';
  }).join('');
}
window.featDoneToggle=function(i,j,on){
  var done=featDoneMap(),key=i+'-'+j;
  if(on){done[key]=Date.now();featAward(5,'done-chapter-'+key);}
  else delete done[key];
  LSS('nucs_done_chapters',done);
  var routine=LS('nucs_routinedone',{});
  if(routine&&typeof routine==='object'){routine[key]=!!on;LSS('nucs_routinedone',routine);}
  featRefreshPlanner();
};

/* 3. One-page revision sheet */
window.featRevision=function(i,j){
  var c=DATA[i],ch=c.chapters[j],notes=String(ch.notes||'');
  var sections={},current='';
  notes.split('\n').forEach(function(raw){
    var line=raw.trim();
    if(/^##\s/.test(line)){current=line.replace(/^##\s/,'');sections[current]=[];return;}
    if(current&&line)sections[current].push(line);
  });
  function pick(names,max){
    var out=[];
    Object.keys(sections).forEach(function(name){
      if(names.some(function(n){return name.indexOf(n)>=0;}))out=out.concat(sections[name]);});
    return out.slice(0,max);
  }
  var defs=pick(['মূল ধারণা','সংজ্ঞা'],8);
  var formulas=[];
  notes.split('\n').forEach(function(raw){
    var line=raw.trim().replace(/^[-•*]\s/,'');
    if(line.charAt(0)==='|'||line.charAt(0)==='#'||line.indexOf('ইঙ্গিত')>=0)return;
    if(line.indexOf('=')>0&&line.length<160&&/[A-Za-z]/.test(line)&&formulas.indexOf(line)<0)formulas.push(line);
  });
  var mistakes=pick(['সাধারণ ভুল','ভুল ধারণা'],6);
  var recall=pick(['দ্রুত মনে','রিভিশন','সারসংক্ষেপ'],8);
  /* No regex lookbehind: older Safari cannot even parse it, which
     would kill this whole file on those phones. */
  var keyPoints=String(ch.summary||'').replace(/([।.])\s+/g,'$1\n').split('\n')
    .map(function(x){return x.trim();})
    .filter(function(x){return x.length>20;}).slice(0,5);
  function listHtml(items){return items.length?'<ul>'+items.map(function(x){
    return '<li>'+featChem(x.replace(/\*\*/g,'').replace(/^[-•*]\s/,''))+'</li>';}).join('')+'</ul>':
    featEmpty('📄','এই অংশে কিছু পাওয়া যায়নি','অধ্যায়ের মূল নোটে এই অংশটি বিস্তারিত আছে।',
      '<button type="button" class="feat-btn" onclick="showChapter('+i+','+j+')">অধ্যায়ের নোট খুলুন</button>');}
  app.innerHTML='<button class="back" onclick="showChapter('+i+','+j+')">← অধ্যায়ে ফিরুন</button>'+
    '<article class="article"><h2>📄 এক পৃষ্ঠার রিভিশন: '+featChem(ch.title)+'</h2>'+
    '<p class="meta">'+esc(c.course.title)+'</p>'+
    '<h3>মূল পয়েন্ট</h3>'+listHtml(keyPoints)+
    '<h3>সংজ্ঞা ও মূল ধারণা</h3>'+listHtml(defs)+
    '<h3>গুরুত্বপূর্ণ সূত্র</h3>'+listHtml(formulas.slice(0,12))+
    '<h3>সাধারণ ভুল</h3>'+listHtml(mistakes)+
    '<h3>দ্রুত মনে করুন</h3>'+listHtml(recall)+
    '<button onclick="window.print()">🖨 ছাপান / PDF রাখুন</button></article>';
  featAward(3,'revision-'+i+'-'+j);
  window.scrollTo(0,0);
};

/* 6. Audio notes (Web Speech API) */
var audioState={chunks:[],idx:0,playing:false,gen:0};
window.featAudioBar=function(i,j){
  featInjectCss();
  return '<div class="panel"><h3>🎧 অডিও নোট</h3>'+
    '<p class="meta">অধ্যায়ের নোট বাংলা কণ্ঠে শুনুন — হাঁটতে হাঁটতে বা চোখ বিশ্রাম দিয়ে রিভিশনের জন্য ভালো।</p>'+
    '<label class="feat-field"><span>পড়ার গতি</span><select id="audioRate"><option value="0.8">ধীরে</option>'+
    '<option value="1" selected>স্বাভাবিক</option><option value="1.25">দ্রুত</option>'+
    '<option value="1.5">আরও দ্রুত</option></select></label>'+
    '<div class="feat-actions"><button type="button" class="feat-btn" onclick="featAudioPlay('+i+','+j+')">▶ শুনুন</button>'+
    '<button type="button" class="feat-btn2" onclick="featAudioPause()">⏸ থামান/চালান</button>'+
    '<button type="button" class="feat-btn2" onclick="featAudioStop()">⏹ বন্ধ করুন</button></div>'+
    '<div class="meta" id="audioMsg" aria-live="polite"></div></div>';
};
function bnVoice(){
  var voices=(window.speechSynthesis?speechSynthesis.getVoices():[])||[];
  return voices.filter(function(v){return /^bn/i.test(v.lang);})[0]||null;
}
window.featAudioPlay=function(i,j){
  var msg=document.getElementById('audioMsg');
  if(!window.speechSynthesis){if(msg)msg.textContent='এই ব্রাউজারে অডিও পড়ার সুবিধা নেই।';return;}
  var ch=DATA[i].chapters[j];
  var text=(ch.title+'. '+(ch.summary||'')+' '+String(ch.notes||''))
    .replace(/[#*|`>-]/g,' ').replace(/\s+/g,' ');
  var chunks=text.match(/[^।.!?]+[।.!?]+/g)||[];
  var joined=chunks.join('');
  var rest=text.slice(joined.length).trim();
  if(rest)chunks.push(rest); /* trailing text without punctuation */
  /* Very long sentences stall some TTS engines; split them. */
  audioState.chunks=[];
  chunks.forEach(function(c){
    c=c.trim();if(!c)return;
    while(c.length>220){audioState.chunks.push(c.slice(0,220));c=c.slice(220);}
    if(c)audioState.chunks.push(c);
  });
  audioState.idx=0;audioState.playing=true;
  /* Generation token: cancel() fires the old utterance's onerror,
     which must not advance/double-speak the new session. */
  var gen=++audioState.gen;
  speechSynthesis.cancel();
  if(msg)msg.textContent=bnVoice()?'বাংলা কণ্ঠে পড়া হচ্ছে…':'বাংলা কণ্ঠ পাওয়া যায়নি, ডিফল্ট কণ্ঠে পড়া হচ্ছে।';
  setTimeout(function(){if(gen===audioState.gen)speakNext(gen);},60);
  featAward(3,'audio-'+i+'-'+j);
};
function speakNext(gen){
  if(gen!==audioState.gen||!audioState.playing)return;
  if(!document.getElementById('audioMsg')){
    /* User left the chapter page; do not keep reading aloud. */
    audioState.playing=false;audioState.gen++;
    if(window.speechSynthesis)speechSynthesis.cancel();
    return;
  }
  if(audioState.idx>=audioState.chunks.length){
    audioState.playing=false;
    var msg=document.getElementById('audioMsg');
    if(msg)msg.textContent='শোনা শেষ।';
    return;
  }
  var u=new SpeechSynthesisUtterance(audioState.chunks[audioState.idx].trim());
  var v=bnVoice();if(v)u.voice=v;u.lang=v?v.lang:'bn-BD-u-nu-latn';
  var rate=document.getElementById('audioRate');
  u.rate=rate?parseFloat(rate.value):1;
  u.onend=function(){if(gen!==audioState.gen)return;audioState.idx++;speakNext(gen);};
  u.onerror=function(e){
    if(gen!==audioState.gen)return;
    if(e&&(e.error==='interrupted'||e.error==='canceled'))return;
    audioState.idx++;speakNext(gen);
  };
  speechSynthesis.speak(u);
}
window.featAudioPause=function(){
  if(!window.speechSynthesis||!audioState.playing)return;
  if(speechSynthesis.paused)speechSynthesis.resume();
  else if(speechSynthesis.speaking)speechSynthesis.pause();
};
window.featAudioStop=function(){
  audioState.playing=false;audioState.gen++;
  if(window.speechSynthesis)speechSynthesis.cancel();
  var msg=document.getElementById('audioMsg');
  if(msg)msg.textContent='অডিও বন্ধ করা হয়েছে।';
};

/* 7. Friend challenge (seeded test, score in URL hash) */
function seededRand(seed){
  var s=seed>>>0||1;
  return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};
}
function challengeQuestions(seed){
  var rnd=seededRand(seed);
  /* Sort a copy deterministically first: shuffling flashcards in the
     app mutates allCards order, which would otherwise give the two
     friends different questions for the same seed/link. */
  var pool=allCards.filter(function(f){return f.front&&f.back;}).slice()
    .sort(function(a,b){
      var ka=(a.chapter||'')+'|'+a.front+'|'+a.back;
      var kb=(b.chapter||'')+'|'+b.front+'|'+b.back;
      return ka<kb?-1:ka>kb?1:0;
    });
  var idx=pool.map(function(_,k){return k;});
  for(var a=idx.length-1;a>0;a--){var b=Math.floor(rnd()*(a+1));var t=idx[a];idx[a]=idx[b];idx[b]=t;}
  return idx.slice(0,10).map(function(k){
    var card=pool[k],opts=[card.back],guard=0;
    while(opts.length<4&&guard++<200){
      var other=pool[Math.floor(rnd()*pool.length)].back;
      if(opts.indexOf(other)<0)opts.push(other);
    }
    for(var a=opts.length-1;a>0;a--){var b=Math.floor(rnd()*(a+1));var t=opts[a];opts[a]=opts[b];opts[b]=t;}
    return {q:card.front,options:opts,answer:opts.indexOf(card.back),chapter:card.chapter};
  });
}
var chal=null;
window.featChallengeStart=function(seed,challengerScore){
  seed=seed||Math.floor(Math.random()*1e9);
  chal={seed:seed,qs:challengeQuestions(seed),answers:{},
    challenger:challengerScore,submitted:false};
  renderChallenge();
};
function renderChallenge(){
  var out=document.getElementById('challengeOut')||app;
  if(!chal.qs.length){
    featInjectCss();
    out.innerHTML=featEmpty('🏆','চ্যালেঞ্জের প্রশ্ন তৈরি করা যায়নি',
      'ফ্ল্যাশকার্ড এখনো লোড হয়নি। পেজটি আবার লোড করে চেষ্টা করুন।',
      '<button type="button" class="feat-btn" onclick="location.reload()">আবার লোড করুন</button>');
    return;
  }
  var html='<h4>🏆 চ্যালেঞ্জ টেস্ট ('+bn(chal.qs.length)+'টি প্রশ্ন)</h4>';
  if(chal.challenger!=null)html+='<p class="result">বন্ধুর স্কোর: '+bn(chal.challenger)+' / '+bn(chal.qs.length)+' — দেখুন আপনি বেশি পান কি না!</p>';
  html+=chal.qs.map(function(q,qi){
    return '<div class="chapter"><b>'+bn(qi+1)+'.</b> '+featChem(q.q)+
      q.options.map(function(o,oi){
        return '<label style="display:block;margin:6px 0"><input type="radio" name="chal'+qi+'" value="'+oi+'"> '+featChem(o)+'</label>';
      }).join('')+'</div>';
  }).join('');
  html+='<button onclick="featChallengeSubmit()">জমা দিন</button><div id="chalResult"></div>';
  if(out===app){setTab('planner');app.innerHTML='<div class="panel">'+html+'</div>';}
  else out.innerHTML=html;
  window.scrollTo(0,0);
}
window.featChallengeSubmit=function(){
  if(!chal||chal.submitted)return;
  chal.submitted=true;
  var score=0,review='';
  chal.qs.forEach(function(q,qi){
    var sel=document.querySelector('input[name=chal'+qi+']:checked');
    var mine=sel?parseInt(sel.value,10):-1;
    var ok=mine===q.answer;
    if(ok)score++;
    review+='<div class="chapter"><b>'+bn(qi+1)+'.</b> '+featChem(q.q)+
      '<div class="meta">'+(mine<0?'উত্তর দেননি':(ok?'✓ সঠিক':'✗ আপনার উত্তর: '+featChem(q.options[mine])))+
      (ok?'':' · সঠিক উত্তর: '+featChem(q.options[q.answer]))+'</div></div>';
  });
  document.querySelectorAll('input[name^=chal]').forEach(function(r){r.disabled=true;});
  if(typeof tstRecordMistakes==='function'){
    var chalAnswers={};
    chal.qs.forEach(function(q,qi){
      var sel=document.querySelector('input[name=chal'+qi+']:checked');
      chalAnswers[qi]=sel?parseInt(sel.value,10):null;});
    tstRecordMistakes(chal.qs.map(function(q){return {q:q.q,options:q.options,
      answer:q.answer,course:'বন্ধুদের চ্যালেঞ্জ',chapter:q.chapter||''};}),chalAnswers,'বন্ধুদের চ্যালেঞ্জ');
  }
  featAward(10+score*2);
  var link=location.href.split('#')[0]+'#challenge='+chal.seed+'.'+score;
  var verdict=chal.challenger==null?'এবার লিংকটা বন্ধুকে পাঠান, সে একই প্রশ্নে পরীক্ষা দিতে পারবে।':
    (score>chal.challenger?'🎉 আপনি জিতেছেন!':score===chal.challenger?'🤝 ড্র হয়েছে!':'বন্ধু জিতেছে, আবার চেষ্টা করুন!');
  document.getElementById('chalResult').innerHTML=
    '<p class="result">আপনার স্কোর: '+bn(score)+' / '+bn(chal.qs.length)+'। '+verdict+'</p>'+
    '<label class="feat-field"><span>বন্ধুকে পাঠানোর লিংক</span><input id="chalLink" readonly value="'+esc(link)+'"></label>'+
    '<div class="feat-actions"><button type="button" class="feat-btn" onclick="featCopyChallenge(this)">লিংক কপি করুন</button></div>'+
    '<h4>উত্তর মিলিয়ে দেখুন</h4>'+review;
};
window.featCopyChallenge=function(btn){
  var inp=document.getElementById('chalLink');if(!inp)return;
  inp.select();
  function done(){if(btn)btn.textContent='✓ কপি হয়েছে';}
  if(navigator.clipboard&&navigator.clipboard.writeText)
    navigator.clipboard.writeText(inp.value).then(done,function(){document.execCommand('copy');done();});
  else{document.execCommand('copy');done();}
};
/* Open a shared challenge link */
function checkChallengeHash(){
  var m=location.hash.match(/#challenge=(\d+)\.(\d+)/);
  if(!m)return;
  if(typeof DATA!=='undefined'&&DATA.length&&typeof allCards!=='undefined'&&allCards.length){
    featChallengeStart(parseInt(m[1],10),parseInt(m[2],10));
  }else{
    /* Data still loading (slow connection): keep retrying briefly. */
    var tries=0;
    var t=setInterval(function(){
      tries++;
      if(typeof DATA!=='undefined'&&DATA.length&&allCards.length){
        clearInterval(t);checkChallengeHash();
      }else if(tries>75)clearInterval(t);
    },400);
  }
}
featWatchTools();
window.featChem=featChem;window.featBnDate=featBnDate;
var loadTimer=setInterval(function(){
  if(typeof DATA!=='undefined'&&DATA.length){clearInterval(loadTimer);checkChallengeHash();}
},400);
setTimeout(function(){clearInterval(loadTimer);},30000);
window.addEventListener('hashchange',checkChallengeHash);
})();
