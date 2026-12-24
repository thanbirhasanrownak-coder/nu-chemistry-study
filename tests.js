/* NU Chemistry Study — পরীক্ষা ও অনুশীলন (tests.js)
   Pure client-side, no external libraries. Globals prefixed with "tst",
   except the required entry point showTests().
   Questions are generated in the browser from the site's own notes/flashcards
   and are labelled as practice questions, not official NU questions. */
(function(){
'use strict';
function tstEsc(s){return (typeof esc==='function')?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function tstBn(n){return String(n).replace(/[\u09E6-\u09EF]/g,function(d){return String(d.charCodeAt(0)-0x09E6);});}
function tstShuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function tstLSGet(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch(e){return def;}}
function tstLSSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function tstData(){return (typeof DATA!=='undefined'&&Array.isArray(DATA))?DATA:[];}
function tstCards(){return (typeof allCards!=='undefined'&&Array.isArray(allCards))?allCards:[];}
function tstFmtTime(sec){sec=Math.max(0,Math.ceil(sec));var m=Math.floor(sec/60),s=sec%60;
  return tstBn(m)+':'+tstBn(s<10?'0'+s:s);}
/* Formula typography: H2SO4 -> H<sub>2</sub>SO<sub>4</sub>, Kp=Kc(RT)^Δn -> proper
   superscript, x^(n-1)/[A]^m -> <sup>. Escapes first, so safe for note text. */
function tstChem(t){
  var h=tstEsc(t);
  h=h.replace(/\^\(([^)]+)\)/g,'<sup>$1</sup>');
  h=h.replace(/\^([A-Za-z0-9+\-−Δ][A-Za-z0-9+\-−Δ]*|[\u0980-\u09FF]+)/g,'<sup>$1</sup>');
  h=h.replace(/_([A-Za-z0-9]+)/g,'<sub>$1</sub>');
  h=h.replace(/([A-Z])([0-9]+n(?:[+\-−][0-9]+)?)(?![A-Za-z0-9])/g,'$1<sub>$2</sub>');
  h=h.replace(/([A-Za-z\]\)])([0-9]+)/g,'$1<sub>$2</sub>');
  h=h.replace(/\b([A-Z][a-z]?)(n)(?=[A-Z0-9+\-−<]|$)/g,'$1<sub>$2</sub>');
  h=h.replace(/\bSn\b/g,'S<sub>n</sub>').replace(/ΔT([bf])\b/g,'ΔT<sub>$1</sub>')
     .replace(/\bpK([abw])\b/g,'pK<sub>$1</sub>');
  return h;
}
function tstEmpty(icon,title,desc,btnHtml){
  return '<div class="tst-empty"><div class="tst-empty-ic" aria-hidden="true">'+icon+'</div>'+
    '<b>'+title+'</b><p>'+desc+'</p>'+(btnHtml||'')+'</div>';
}
/* Mistake notebook feed: features.js ("আমার পড়া") reads nucs_mistakes.
   Entry: {q,mine,correct,course,chapter,source,date,count}; deduped by
   question+correct answer, newest first, capped at 200. */
function tstRecordMistakes(qs,answers,source){
  var list=tstLSGet('nucs_mistakes',[]);if(!Array.isArray(list))list=[];
  var added=0;
  (qs||[]).forEach(function(q,i){
    if(!q||answers[i]===q.answer)return;
    var correct=(q.options&&q.options[q.answer])||'';
    var mine=(answers[i]==null||!q.options)?'':(q.options[answers[i]]||'');
    var at=-1;
    for(var k=0;k<list.length;k++){if(list[k].q===q.q&&list[k].correct===correct){at=k;break;}}
    var entry=at>=0?list.splice(at,1)[0]:{q:q.q,correct:correct,count:0};
    entry.mine=mine;entry.course=q.course||'';entry.chapter=q.chapter||'';
    entry.source=source||'মডেল টেস্ট';entry.date=new Date().toISOString();
    entry.count=(entry.count||0)+1;list.unshift(entry);added++;
  });
  tstLSSet('nucs_mistakes',list.slice(0,200));
  return added;
}
function tstRecordMistakeCard(card,source){
  if(!card||!card.front)return;
  tstRecordMistakes([{q:card.front,options:['মনে ছিল না',card.back||''],answer:1,
    course:card.course||'',chapter:card.chapter||''}],[0],source||'দৈনিক রিভিশন');
}

/* ---------------- Viva questions (prepared, with model answers) ---------------- */
var tstViva=[
['ব্যবহারিক','প্রাইমারি স্ট্যান্ডার্ড পদার্থ কাকে বলে? দুটি উদাহরণ দিন।','যে পদার্থ বিশুদ্ধ অবস্থায় পাওয়া যায়, বাতাসে স্থিতিশীল, যার সঠিক ভর নিয়ে সরাসরি নির্দিষ্ট ঘনমাত্রার দ্রবণ বানানো যায়, তাকে প্রাইমারি স্ট্যান্ডার্ড বলে। উদাহরণ: অক্সালিক অম্ল (H₂C₂O₄·2H₂O), সোডিয়াম কার্বনেট (Na₂CO₃), পটাশিয়াম ডাইক্রোমেট।'],
['ব্যবহারিক','ব্যুরেট ও পিপেট কেন যে দ্রবণ দিয়ে ব্যবহার করা হবে, সেই দ্রবণ দিয়েই ধুতে হয়?','পানি দিয়ে ধোয়ার পর ভেতরে পানি লেগে থাকলে দ্রবণ লঘু হয়ে ঘনমাত্রা বদলে যেত। সংশ্লিষ্ট দ্রবণ দিয়ে ধুলে লেগে থাকা তরলের ঘনমাত্রা একই থাকে, ফলে টাইট্রেশনের ফল নির্ভুল হয়।'],
['ব্যবহারিক','কনিক্যাল ফ্লাস্ক কেন পানি দিয়ে ধোয়া যায়, দ্রবণ দিয়ে নয়?','কনিক্যাল ফ্লাস্কে নেওয়া দ্রবণের মোল সংখ্যাই গুরুত্বপূর্ণ, আয়তন নয়। পানি মিশলে ঘনমাত্রা কমলেও মোট মোল একই থাকে। কিন্তু দ্রবণ দিয়ে ধুলে অতিরিক্ত মোল যোগ হয়ে ফল ভুল হতো।'],
['ব্যবহারিক','মেনিসকাস পাঠ নেওয়ার সময় চোখ কোন অবস্থানে রাখতে হয় এবং কেন?','চোখ মেনিসকাসের সমতলে রাখতে হয়। ওপরে বা নিচে থেকে দেখলে প্যারালাক্স ত্রুটির কারণে পাঠ বেশি বা কম দেখায়। স্বচ্ছ দ্রবণে নিচের বক্রতল ও গাঢ় রঙিন দ্রবণে (KMnO₄) ওপরের তল পড়া হয়।'],
['ব্যবহারিক','ঘন সালফিউরিক অম্ল লঘু করার সময় অম্লে পানি না ঢেলে পানিতে অম্ল ঢালতে হয় কেন?','লঘুকরণে প্রচুর তাপ উৎপন্ন হয়। অম্লে পানি ঢাললে ওপরের স্তর ফুটে ছিটকে আসতে পারে। পানিতে ধীরে ধীরে অম্ল ঢেলে নাড়ালে তাপ পুরো আয়তনে ছড়িয়ে যায়।'],
['ব্যবহারিক','নির্দেশক (indicator) কীভাবে কাজ করে?','নির্দেশক নিজেই দুর্বল অম্ল বা ক্ষার, যার অম্লীয় ও ক্ষারীয় রূপের রঙ আলাদা। নির্দিষ্ট pH পরিসরে রঙ বদলায় বলে সমাপ্তি বিন্দু বোঝা যায়। যেমন ফেনলফথ্যালিন pH 8.2–10-এ বর্ণহীন থেকে গোলাপি হয়।'],
['ব্যবহারিক','শক্তিশালী অম্ল ও দুর্বল ক্ষারের টাইট্রেশনে কোন নির্দেশক উপযুক্ত এবং কেন?','মিথাইল অরেঞ্জ (pH পরিসর 3.1–4.4)। কারণ সমতুল্য বিন্দুতে লবণের আর্দ্রবিশ্লেষণে দ্রবণ অম্লীয় থাকে (pH < 7), তাই অম্লীয় পরিসরে রঙ বদলানো নির্দেশক লাগে।'],
['ব্যবহারিক','মোলারিটি ও নরমালিটির মধ্যে পার্থক্য কী?','মোলারিটি = প্রতি লিটার দ্রবণে দ্রাবের মোল সংখ্যা। নরমালিটি = প্রতি লিটারে গ্রাম-সমতুল্য সংখ্যা। সম্পর্ক: নরমালিটি = মোলারিটি × যোজ্যতা গুণক (n-factor)।'],
['ব্যবহারিক','শিখা পরীক্ষায় (flame test) সোডিয়াম, পটাশিয়াম ও ক্যালসিয়াম কী রঙ দেয়?','সোডিয়াম সোনালি হলুদ, পটাশিয়াম হালকা বেগুনি (লাইল্যাক), ক্যালসিয়াম ইট-লাল রঙ দেয়। উত্তপ্ত অবস্থায় ইলেকট্রন উচ্চ শক্তিস্তর থেকে ফিরে আসার সময় নির্দিষ্ট তরঙ্গদৈর্ঘ্যের আলো নির্গত হয়।'],
['ব্যবহারিক','পুনঃকেলাসন (recrystallization) দিয়ে কীভাবে কঠিন পদার্থ বিশুদ্ধ করা হয়?','গরম দ্রাবকে পদার্থ দ্রবীভূত করে ছেঁকে অদ্রাব্য অপদ্রব্য সরানো হয়, তারপর ধীরে ঠান্ডা করলে বিশুদ্ধ কেলাস গঠিত হয়; দ্রাব্য অপদ্রব্য মাতৃদ্রবণে থেকে যায়।'],
['ব্যবহারিক','গলনাঙ্ক দিয়ে বিশুদ্ধতা যাচাই করা যায় কীভাবে?','বিশুদ্ধ কঠিনের গলনাঙ্ক তীক্ষ্ণ ও নির্দিষ্ট। অপদ্রব্য থাকলে গলনাঙ্ক কমে যায় এবং বিস্তৃত পরিসরে গলে। তাই পরিমাপিত গলনাঙ্ক সাহিত্যের মানের সঙ্গে মিলিয়ে বিশুদ্ধতা বোঝা যায়।'],
['ব্যবহারিক','রিফ্লাক্স (reflux) কেন করা হয়?','বিক্রিয়া মিশ্রণ ফুটিয়ে দীর্ঘক্ষণ উচ্চ তাপমাত্রায় রাখতে, কিন্তু দ্রাবক যাতে বাষ্প হয়ে উড়ে না যায় সেজন্য কনডেনসারে বাষ্প ঘনীভূত হয়ে ফিরে আসে। এতে বিক্রিয়া সম্পূর্ণ হয় ও দ্রাবক নষ্ট হয় না।'],
['ব্যবহারিক','ক্রোমাটোগ্রাফির মূলনীতি কী? Rf মান কী?','স্থির দশা ও চলমান দশার মধ্যে উপাদানগুলোর বণ্টনের পার্থক্যের ভিত্তিতে পৃথকীকরণ হয়। Rf = উপাদানের অতিক্রান্ত দূরত্ব ÷ দ্রাবক সম্মুখভাগের অতিক্রান্ত দূরত্ব।'],
['ব্যবহারিক','বিয়ার–ল্যাম্বার্ট সূত্রটি বলুন ও প্রয়োগ বলুন।','A = εcl, যেখানে A শোষণ, ε মোলার শোষণ সহগ, c ঘনমাত্রা, l পথের দৈর্ঘ্য। শোষণ মেপে অজানা ঘনমাত্রা নির্ণয়ে (স্পেকট্রোফটোমেট্রি) ব্যবহৃত হয়।'],
['ব্যবহারিক','টলেন বিকারক দিয়ে কোন যৌগ শনাক্ত করা হয়? কী দেখা যায়?','অ্যালডিহাইড শনাক্ত করা হয়। অ্যামোনিয়াযুক্ত AgNO₃ দ্রবণ অ্যালডিহাইড দ্বারা বিজারিত হয়ে টেস্টটিউবের গায়ে রুপার প্রলেপ (সিলভার মিরর) দেয়; কিটোন সাধারণত দেয় না।'],
['ব্যবহারিক','ফেলিং দ্রবণের পরীক্ষায় কী ঘটে?','অ্যালডিহাইড নীল ফেলিং দ্রবণের Cu²⁺-কে বিজারিত করে লাল Cu₂O অধঃক্ষেপ দেয়। অ্যারোমেটিক অ্যালডিহাইড (যেমন বেনজালডিহাইড) সাধারণত এই পরীক্ষায় সাড়া দেয় না।'],
['ব্যবহারিক','আয়োডোফর্ম পরীক্ষা কোন গ্রুপের জন্য ধনাত্মক?','CH₃CO– গ্রুপযুক্ত যৌগ (মিথাইল কিটোন) এবং CH₃CH(OH)– গ্রুপযুক্ত অ্যালকোহলের জন্য। I₂/NaOH দিলে হলুদ CHI₃ অধঃক্ষেপ পড়ে, যার বৈশিষ্ট্যপূর্ণ গন্ধ আছে।'],
['ব্যবহারিক','ফেরিক ক্লোরাইড পরীক্ষায় ফেনল কী রঙ দেয়?','FeCl₃ দ্রবণে ফেনল বেগুনি রঙ দেয়, যা ফেনলিক –OH গ্রুপের উপস্থিতি নির্দেশ করে।'],
['ব্যবহারিক','কার্বক্সিলিক অম্ল NaHCO₃ দ্রবণে বুদবুদ দেয় কেন?','অম্লটি NaHCO₃-এর সঙ্গে বিক্রিয়া করে CO₂ গ্যাস নির্গত করে: RCOOH + NaHCO₃ → RCOONa + CO₂↑ + H₂O। ফেনল দুর্বল অম্ল বলে এই বিক্রিয়া করে না — এভাবেই দুটোকে আলাদা করা যায়।'],
['ব্যবহারিক','অসম্পৃক্ততা পরীক্ষায় ব্রোমিন পানি কীভাবে কাজ করে?','অ্যালকিন/অ্যালকাইনের π-বন্ধনে Br₂ যুক্ত হয়ে বর্ণহীন ডাইব্রোমো যৌগ তৈরি হয়, ফলে ব্রোমিনের কমলা রঙ উধাও হয়ে যায়।'],
['তত্ত্ব','pH কাকে বলে? pH 3 ও pH 5 দ্রবণের [H⁺]-এর অনুপাত কত?','pH = −log[H⁺]। pH 3 দ্রবণে [H⁺]=10⁻³, pH 5-এ 10⁻⁵ mol/L; অর্থাৎ প্রথমটির H⁺ ঘনমাত্রা দ্বিতীয়টির 100 গুণ।'],
['তত্ত্ব','বাফার দ্রবণ কী? একটি উদাহরণসহ কার্যপদ্ধতি বলুন।','দুর্বল অম্ল ও তার লবণ (বা দুর্বল ক্ষার ও তার লবণ)-এর মিশ্রণ, যা সামান্য অম্ল/ক্ষার যোগেও pH প্রায় স্থির রাখে। যেমন CH₃COOH + CH₃COONa: যোগ করা H⁺-কে CH₃COO⁻ এবং OH⁻-কে CH₃COOH প্রশমিত করে।'],
['তত্ত্ব','লে শাতালিয়ের নীতি বিবৃত করুন।','সাম্যাবস্থায় থাকা ব্যবস্থায় ঘনমাত্রা, চাপ বা তাপমাত্রা বদলালে সাম্য এমন দিকে সরে যাতে পরিবর্তনের প্রভাব আংশিক প্রশমিত হয়। যেমন চাপ বাড়ালে কম মোল গ্যাসের দিকে সাম্য সরে।'],
['তত্ত্ব','Kp ও Kc-এর সম্পর্কটি লিখুন।','Kp = Kc(RT)^Δn, যেখানে Δn = উৎপাদের গ্যাসীয় মোল − বিক্রিয়কের গ্যাসীয় মোল। Δn=0 হলে Kp=Kc।'],
['তত্ত্ব','হার ধ্রুবক (rate constant) ও বিক্রিয়ার ক্রম বলতে কী বোঝায়?','হার = k[A]^m[B]^n; k হলো হার ধ্রুবক, যার মান তাপমাত্রার ওপর নির্ভর করে। m+n হলো মোট ক্রম — ঘনমাত্রার ঘাতের যোগফল, যা পরীক্ষা থেকে পাওয়া যায়, সমীকরণের সহগ থেকে নয়।'],
['তত্ত্ব','সক্রিয়ণ শক্তি (activation energy) কী? অনুঘটক কীভাবে কাজ করে?','বিক্রিয়া ঘটতে বিক্রিয়ক অণুর ন্যূনতম যে অতিরিক্ত শক্তি লাগে তাই সক্রিয়ণ শক্তি। অনুঘটক বিকল্প পথ দিয়ে সক্রিয়ণ শক্তি কমিয়ে হার বাড়ায়, কিন্তু নিজে শেষে অপরিবর্তিত থাকে এবং সাম্যের অবস্থান বদলায় না।'],
['তত্ত্ব','ΔG, ΔH ও ΔS-এর সম্পর্ক এবং স্বতঃস্ফূর্ততার শর্ত বলুন।','ΔG = ΔH − TΔS। স্থির তাপমাত্রা ও চাপে ΔG < 0 হলে বিক্রিয়া স্বতঃস্ফূর্ত, ΔG = 0 হলে সাম্য, ΔG > 0 হলে অস্বতঃস্ফূর্ত।'],
['তত্ত্ব','হেসের সূত্র বিবৃত করুন।','কোনো বিক্রিয়ার মোট এনথালপি পরিবর্তন শুধু প্রারম্ভিক ও শেষ অবস্থার ওপর নির্ভর করে, পথের ওপর নয়। তাই ধাপে ধাপে বিক্রিয়ার ΔH যোগ করে মোট ΔH পাওয়া যায়।'],
['তত্ত্ব','তড়িৎ রাসায়নিক কোষে অ্যানোড ও ক্যাথোডে কী ঘটে?','অ্যানোডে জারণ (ইলেকট্রন ত্যাগ) ও ক্যাথোডে বিজারণ (ইলেকট্রন গ্রহণ) ঘটে। গ্যালভানিক কোষে অ্যানোড ঋণাত্মক, তড়িৎবিশ্লেষণ কোষে ধনাত্মক।'],
['তত্ত্ব','নের্নস্ট সমীকরণটি লিখুন।','E = E° − (RT/nF) ln Q; 25°C-এ E = E° − (0.0592/n) log Q। এটি অপ্রমাণ ঘনমাত্রায় কোষ বিভব নির্ণয়ে ব্যবহৃত হয়।'],
['তত্ত্ব','হুন্ডের নীতি ও পাউলির বর্জন নীতি বলুন।','হুন্ড: সমশক্তির অরবিটালে ইলেকট্রন প্রথমে এককভাবে একই স্পিনে ঢোকে। পাউলি: একটি পরমাণুর দুটি ইলেকট্রনের চারটি কোয়ান্টাম সংখ্যাই এক হতে পারে না।'],
['তত্ত্ব','Cr (Z=24) ও Cu (Z=29)-এর ইলেকট্রন বিন্যাস ব্যতিক্রম কেন?','Cr: [Ar] 3d⁵4s¹ এবং Cu: [Ar] 3d¹⁰4s¹। অর্ধপূর্ণ (d⁵) ও পূর্ণ (d¹⁰) উপকক্ষ অতিরিক্ত স্থিতিশীল বলে একটি 4s ইলেকট্রন 3d-তে চলে যায়।'],
['তত্ত্ব','আয়নীকরণ শক্তি পর্যায় বরাবর সাধারণত বাড়ে কেন? ব্যতিক্রম বলুন।','বাম থেকে ডানে কার্যকর নিউক্লীয় আধান বাড়ে ও আকার কমে, তাই ইলেকট্রন সরাতে বেশি শক্তি লাগে। ব্যতিক্রম: Be > B (পূর্ণ 2s) এবং N > O (অর্ধপূর্ণ 2p)।'],
['তত্ত্ব','VSEPR তত্ত্ব অনুযায়ী CH₄, NH₃ ও H₂O-এর আকৃতি ও বন্ধন কোণ বলুন।','CH₄ চতুস্তলকীয় 109.5°, NH₃ পিরামিডীয় প্রায় 107°, H₂O বাঁকানো প্রায় 104.5°। মুক্ত জোড় বন্ধন জোড়ের চেয়ে বেশি বিকর্ষণ করে বলে কোণ কমে।'],
['তত্ত্ব','sp³, sp² ও sp সংকরায়ণে আকৃতি ও কোণ কেমন?','sp³ চতুস্তলকীয় 109.5° (CH₄), sp² সমতলীয় ত্রিভুজ 120° (C₂H₄), sp সরলরৈখিক 180° (C₂H₂)।'],
['তত্ত্ব','SN1 ও SN2 বিক্রিয়ার মূল পার্থক্য বলুন।','SN1 দুই ধাপে, কার্বোক্যাটায়ন মধ্যবর্তী, হার শুধু সাবস্ট্রেটের ওপর নির্ভর করে, তৃতীয়ক হ্যালাইডে অনুকূল। SN2 এক ধাপে, হার সাবস্ট্রেট ও নিউক্লিওফাইল দুটোর ওপরই নির্ভর করে, প্রাথমিক হ্যালাইডে অনুকূল ও বিন্যাস উল্টে যায়।'],
['তত্ত্ব','মার্কভনিকভের সূত্র বলুন।','অপ্রতিসম অ্যালকিনে HX যুক্ত হলে H সেই কার্বনে যুক্ত হয় যেখানে আগে থেকেই বেশি H আছে; X যুক্ত হয় বেশি প্রতিস্থাপিত কার্বনে। কারণ বেশি স্থিতিশীল কার্বোক্যাটায়ন তৈরি হয়।'],
['তত্ত্ব','অ্যারোমেটিক যৌগের হুকেলের নিয়ম কী?','সমতলীয়, চক্রীয়, সম্পূর্ণ সংযুগ্ম ব্যবস্থায় (4n+2)টি π-ইলেকট্রন থাকলে যৌগ অ্যারোমেটিক। বেনজিনে 6টি π-ইলেকট্রন (n=1)।'],
['তত্ত্ব','লিগ্যান্ড কাকে বলে? চিলেটিং লিগ্যান্ডের উদাহরণ দিন।','কেন্দ্রীয় ধাতব আয়নকে মুক্ত জোড় ইলেকট্রন দান করে সমন্বয় বন্ধন গঠনকারী অণু/আয়নই লিগ্যান্ড। EDTA ও ইথিলিনডাইঅ্যামিন (en) বহুদন্তী চিলেটিং লিগ্যান্ড।'],
['তত্ত্ব','কঠিন পানিতে সাবান ফেনা দেয় না কেন?','কঠিন পানির Ca²⁺ ও Mg²⁺ সাবানের সঙ্গে অদ্রাব্য লবণ (স্কাম) তৈরি করে, ফলে সাবান নষ্ট হয় ও ফেনা হয় না। ডিটারজেন্টের Ca/Mg লবণ দ্রাব্য বলে ডিটারজেন্ট কাজ করে।'],
['তত্ত্ব','কোলয়েড ও প্রকৃত দ্রবণের মধ্যে পার্থক্য কী? টিন্ডাল প্রভাব কী?','কোলয়েড কণা 1–1000 nm, প্রকৃত দ্রবণে <1 nm। কোলয়েড আলোর রশ্মিকে ছড়িয়ে দেয় (টিন্ডাল প্রভাব), প্রকৃত দ্রবণ দেয় না।'],
['তত্ত্ব','সমাবয়বতা (isomerism) কাকে বলে? দুই প্রকারের উদাহরণ দিন।','একই আণবিক সংকেত কিন্তু গঠন/বিন্যাস আলাদা হলে সমাবয়বতা বলে। গাঠনিক: n-বিউটেন ও আইসোবিউটেন। জ্যামিতিক: সিস ও ট্রান্স-বিউট-2-ইন।']
];

/* ---------------- Question generation from notes / flashcards ---------------- */
function tstScopeCards(courseIdx){
  var data=tstData(),out=[];
  data.forEach(function(c,i){
    if(courseIdx>=0&&i!==courseIdx)return;
    (c.chapters||[]).forEach(function(ch){
      (ch.flashcards||[]).forEach(function(f){
        if(f&&f.front&&f.back)out.push({front:String(f.front),back:String(f.back),course:c.course.title,chapter:ch.title});
      });
    });
  });
  if(!out.length&&courseIdx<0)out=tstCards().slice();
  return out;
}
var tstClozeCache={};
var tstBadTerm={'ইঙ্গিত':1,'এবং':1,'হয়':1,'করা':1,'থেকে':1,'জন্য':1,'মধ্যে':1,'হলে':1,
  'তবে':1,'কিন্তু':1,'অথবা':1,'যেমন':1,'অর্থাৎ':1,'সুতরাং':1,'কারণ':1,'নোট':1,'উদাহরণ':1};
function tstClozePool(courseIdx){
  var data=tstData(),cacheKey=courseIdx+'/'+data.length;
  if(data.length&&tstClozeCache[cacheKey])return tstClozeCache[cacheKey];
  var items=[],terms={};
  data.forEach(function(c,i){
    if(courseIdx>=0&&i!==courseIdx)return;
    (c.chapters||[]).forEach(function(ch){
      var inQuestions=false;
      String(ch.notes||'').split('\n').forEach(function(raw){
        var line=raw.trim();
        if(/^#{1,3}\s/.test(line)){
          inQuestions=line.indexOf('পরীক্ষায় আসার মতো প্রশ্ন')>=0;return;
        }
        /* Skip the exam-question section (hints would leak answers),
           tables and lines that are themselves questions. */
        if(inQuestions||!line||line.charAt(0)==='|'||line.indexOf('ইঙ্গিত')>=0)return;
        line.split(/[।]+/).forEach(function(s){
          s=s.trim().replace(/^[-•*#>\s]+/,'');
          var m=s.match(/\*\*([^*]{2,42})\*\*/);
          if(!m)return;
          var term=m[1].trim().replace(/[;:,।：]+$/,'').trim();
          if(term.length<2||tstBadTerm[term]||/[:：]$/.test(m[1].trim())||
             /^[\d\s.,:%+\-/=()]+$/.test(term)||/[?？]$/.test(s))return;
          var plain=s.replace(/\*\*/g,'');
          if(plain.length<35||plain.length>240)return;
          /* If the term also appears unbolded, the blank would leak. */
          if(plain.split(term).length>2)return;
          terms[term]=1;
          items.push({sentence:s,term:term,course:c.course.title,chapter:ch.title});
        });
      });
    });
  });
  var pool={items:items,terms:Object.keys(terms)};
  if(data.length)tstClozeCache[cacheKey]=pool;
  return pool;
}
/* preferredPool distractors are tried first (same chapter/course),
   fallbackPool only tops up — shuffling must not destroy that order. */
function tstMakeOptions(correct,preferredPool,fallbackPool){
  var seen={},opts=[correct];seen[correct.toLowerCase()]=1;
  [preferredPool||[],fallbackPool||[]].forEach(function(pool){
    tstShuffle(pool).forEach(function(d0){
      if(opts.length>=4)return;
      var d=String(d0).trim();
      if(!d||seen[d.toLowerCase()])return;
      seen[d.toLowerCase()]=1;opts.push(d);
    });
  });
  if(opts.length<4)return null;
  opts=tstShuffle(opts);
  return {options:opts,answer:opts.indexOf(correct)};
}
function tstGenMCQ(count,courseIdx,difficulty){
  var cards=tstScopeCards(courseIdx);
  var cloze=tstClozePool(courseIdx);
  var qs=[],used={};
  var clozeRatio=difficulty==='easy'?0.15:difficulty==='hard'?0.55:0.3;
  var clozeTarget=Math.min(cloze.items.length,Math.round(count*clozeRatio));
  function addCloze(it){
    var q='শূন্যস্থান পূরণ করুন: '+it.sentence.replace(/\*\*[^*]+\*\*/,'______').replace(/\*\*/g,'');
    if(used[q])return false;
    var sameChapter=[],sameCourse=[],rest=[];
    cloze.items.forEach(function(o){
      if(o.term===it.term)return;
      if(o.chapter===it.chapter&&o.course===it.course)sameChapter.push(o.term);
      else if(o.course===it.course)sameCourse.push(o.term);
      else rest.push(o.term);
    });
    /* Hard: look-alike terms from the same chapter. Easy: distant terms. */
    var made=difficulty==='easy'
      ?tstMakeOptions(it.term,rest,sameCourse.concat(sameChapter))
      :difficulty==='hard'
        ?tstMakeOptions(it.term,sameChapter,sameCourse.concat(rest))
        :tstMakeOptions(it.term,sameCourse.concat(sameChapter),rest);
    if(!made)return false;
    used[q]=1;
    qs.push({q:q,options:made.options,answer:made.answer,course:it.course,chapter:it.chapter,kind:'cloze'});
    return true;
  }
  tstShuffle(cloze.items).forEach(function(it){
    if(qs.length<clozeTarget)addCloze(it);
  });
  /* Flashcard questions: front = question, back = correct answer. */
  var usable=cards.filter(function(f){return f.back.length<=240;});
  var shortFirst=usable.slice().sort(function(a,b){return a.back.length-b.back.length;});
  var keep=difficulty==='easy'?0.5:difficulty==='hard'?1:0.7;
  var preferred=shortFirst.slice(0,Math.max(20,Math.floor(shortFirst.length*keep)));
  tstShuffle(preferred.length?preferred:usable).forEach(function(f){
    if(qs.length>=count||used[f.front])return;
    var sameChapter=cards.filter(function(o){return o.chapter===f.chapter&&o.course===f.course&&o.back!==f.back&&o.back.length<=240;});
    var sameCourse=cards.filter(function(o){return o.course===f.course&&o.chapter!==f.chapter&&o.back!==f.back&&o.back.length<=240;});
    var others=cards.filter(function(o){return o.course!==f.course&&o.back!==f.back&&o.back.length<=240;});
    var backs=function(a){return a.map(function(o){return o.back;});};
    var made;
    if(difficulty==='easy')made=tstMakeOptions(f.back,backs(others),backs(sameCourse.concat(sameChapter)));
    else if(difficulty==='hard'){
      /* Similar-length answers from the same course are harder to eliminate. */
      var near=sameChapter.concat(sameCourse).sort(function(a,b){
        return Math.abs(a.back.length-f.back.length)-Math.abs(b.back.length-f.back.length);
      }).slice(0,12);
      made=tstMakeOptions(f.back,backs(near),backs(others));
    }else made=tstMakeOptions(f.back,backs(sameChapter.concat(sameCourse)),backs(others));
    if(!made)return;
    used[f.front]=1;
    qs.push({q:f.front,options:made.options,answer:made.answer,course:f.course,chapter:f.chapter,kind:'flashcard'});
  });
  /* Top up with more cloze if flashcards ran out. */
  if(qs.length<count){
    tstShuffle(cloze.items).forEach(function(it){
      if(qs.length<count)addCloze(it);
    });
  }
  return tstShuffle(qs).slice(0,count);
}
function tstWrittenPrompts(shortCount,essayCount,courseIdx){
  var data=tstData(),heads=[],examLines=[];
  var generic=/এই অধ্যায়ে কী শিখবে|সারসংক্ষেপ|ভূমিকা|উপসংহার|অনুশীলনী|সূত্র|পরীক্ষায় আসার মতো|শেখার ফলাফল|মূল ধারণা|দ্রুত মনে|সাধারণ ভুল/;
  data.forEach(function(c,i){
    if(courseIdx>=0&&i!==courseIdx)return;
    (c.chapters||[]).forEach(function(ch){
      String(ch.notes||'').split('\n').forEach(function(line){
        var t=line.trim();
        var h=t.match(/^#{2,3}\s+(.+)$/);
        if(h&&!generic.test(h[1])&&h[1].length>=4&&h[1].length<=90)
          heads.push({topic:h[1].replace(/\*\*/g,''),course:c.course.title,chapter:ch.title});
        else if(/(ব্যাখ্যা|আলোচনা|পার্থক্য|বর্ণনা|প্রমাণ|নির্ণয়|বিশ্লেষণ)/.test(t)&&t.length>=25&&t.length<=260&&!/^\|/.test(t)){
          /* Exam-section bullets are good prompts, but strip the hint. */
          var topic=t.replace(/^[-•*]\s+/,'').split(/\*\*ইঙ্গিত:?\*\*/)[0]
            .replace(/\*\*/g,'').trim();
          if(topic.length>=20&&topic.length<=200)
            examLines.push({topic:topic,course:c.course.title,chapter:ch.title});
        }
      });
      heads.push({topic:ch.title,course:c.course.title,chapter:ch.title});
    });
  });
  var pool=tstShuffle(examLines).concat(tstShuffle(heads));
  var seen={},picked=[];
  pool.forEach(function(p){
    var k=p.topic+'|'+p.chapter;
    if(seen[k])return;seen[k]=1;picked.push(p);
  });
  var out=[];
  picked.slice(0,shortCount).forEach(function(p){
    out.push({type:'short',course:p.course,chapter:p.chapter,
      prompt:/[?？]$/.test(p.topic)?p.topic:('সংক্ষেপে ব্যাখ্যা করুন: '+p.topic)});
  });
  picked.slice(shortCount,shortCount+essayCount).forEach(function(p){
    out.push({type:'essay',course:p.course,chapter:p.chapter,
      prompt:'বিস্তারিত আলোচনা করুন: '+p.topic+' — সংজ্ঞা, মূলনীতি/প্রয়োজনীয় সমীকরণ, উদাহরণ ও প্রয়োগসহ লিখুন।'});
  });
  return out;
}

/* ---------------- Timed model tests ---------------- */
var tstExam=null,tstTimer=null;
function tstClearTimer(){if(tstTimer){clearInterval(tstTimer);tstTimer=null;}}
function tstCourseOptions(sel,includeAll){
  var html=includeAll?'<option value="-1"'+(sel<0?' selected':'')+'>সব কোর্স মিলিয়ে</option>':'';
  tstData().forEach(function(c,i){
    html+='<option value="'+i+'"'+(sel===i?' selected':'')+'>'+tstEsc(c.course.title)+'</option>';
  });
  return html;
}
function tstNum(id,def,min,max){
  var v=parseInt((document.getElementById(id)||{}).value,10);
  if(isNaN(v))v=def;
  return Math.min(max,Math.max(min,v));
}
function tstStartExam(kind){
  tstClearTimer();
  var courseIdx=parseInt((document.getElementById('tst-course')||{}).value,10);
  if(isNaN(courseIdx))courseIdx=-1;
  var negative=!!(document.getElementById('tst-negative')||{}).checked;
  var difficulty=(document.getElementById('tst-difficulty')||{}).value||'medium';
  var count,minutes,label,written=[];
  if(kind==='quick'){count=10;minutes=10;label='দ্রুত মডেল টেস্ট';}
  else if(kind==='standard'){count=25;minutes=30;label='স্ট্যান্ডার্ড মডেল টেস্ট';}
  else if(kind==='nu'){count=10;minutes=120;label='NU-ধাঁচের মডেল টেস্ট';
    written=tstWrittenPrompts(5,3,courseIdx);}
  else{
    count=tstNum('tst-custom-count',15,1,50);
    minutes=tstNum('tst-custom-min',20,1,300);
    var shortN=tstNum('tst-custom-short',0,0,10);
    var essayN=tstNum('tst-custom-essay',0,0,6);
    if(shortN+essayN>0)written=tstWrittenPrompts(shortN,essayN,courseIdx);
    label='কাস্টম মডেল টেস্ট';
  }
  var qs=tstGenMCQ(count,courseIdx,difficulty);
  if(!qs.length&&!written.length){tstHome('এই কোর্সে প্রশ্ন তৈরির মতো নোট/ফ্ল্যাশকার্ড পাওয়া যায়নি।');return;}
  var shortCount=written.filter(function(w){return w.type==='short';}).length;
  var essayCount=written.length-shortCount;
  label+=' ('+tstBn(qs.length)+' MCQ'+
    (shortCount?' + '+tstBn(shortCount)+' সংক্ষিপ্ত':'')+
    (essayCount?' + '+tstBn(essayCount)+' রচনামূলক':'')+')';
  tstExam={label:label,kind:kind,qs:qs,written:written,answers:{},writtenAns:{},marked:{},idx:0,
    negative:negative,difficulty:difficulty,paused:false,remainingMs:minutes*60*1000,
    deadline:Date.now()+minutes*60*1000,submitted:false,selfMarks:{}};
  tstSaveDraft();
  tstRenderExam();
  tstStartTimer();
  window.scrollTo(0,0);
}
/* Draft: saved on every change so a reload/closed tab can resume.
   Remaining time is stored, not the wall-clock deadline, so time away
   does not eat the exam clock. */
function tstSaveDraft(){
  var ex=tstExam;
  if(!ex||ex.submitted)return;
  if(!ex.paused)ex.remainingMs=Math.max(0,ex.deadline-Date.now());
  tstLSSet('nucs_examdraft',{v:1,label:ex.label,kind:ex.kind,qs:ex.qs,written:ex.written,
    answers:ex.answers,writtenAns:ex.writtenAns,marked:ex.marked,idx:ex.idx,
    negative:ex.negative,difficulty:ex.difficulty,remainingMs:ex.remainingMs,savedAt:Date.now()});
}
function tstDraft(){
  var d=tstLSGet('nucs_examdraft',null);
  if(!d||!Array.isArray(d.qs)||(!d.qs.length&&!(d.written||[]).length))return null;
  return d;
}
function tstResumeDraft(){
  var d=tstDraft();
  if(!d){tstHome('সংরক্ষিত কোনো খসড়া পরীক্ষা পাওয়া যায়নি।');return;}
  tstExam={label:d.label,kind:d.kind,qs:d.qs,written:d.written||[],answers:d.answers||{},
    writtenAns:d.writtenAns||{},marked:d.marked||{},idx:d.idx||0,negative:!!d.negative,
    difficulty:d.difficulty||'medium',paused:false,
    remainingMs:Math.max(1000,d.remainingMs||60000),
    deadline:Date.now()+Math.max(1000,d.remainingMs||60000),submitted:false,selfMarks:{}};
  tstExam.idx=Math.max(0,Math.min(tstTotalItems()-1,tstExam.idx));
  tstRenderExam();
  tstStartTimer();
  window.scrollTo(0,0);
}
function tstStartTimer(){
  tstClearTimer();
  var tick=0;
  tstTimer=setInterval(function(){
    if(!tstExam||tstExam.submitted){tstClearTimer();return;}
    if(!document.getElementById('tst-exam')){tstClearTimer();return;}
    if(tstExam.paused)return;
    var left=(tstExam.deadline-Date.now())/1000;
    var el=document.getElementById('tst-timer');
    if(el){el.textContent='⏱ বাকি সময়: '+tstFmtTime(left);
      el.classList.toggle('tst-time-low',left<=60);}
    if(++tick%10===0)tstSaveDraft();
    if(left<=0)tstSubmitExam(true);
  },500);
}
function tstMarks(){
  var ex=tstExam;
  var shortCount=ex.written.filter(function(w){return w.type==='short';}).length;
  var essayCount=ex.written.length-shortCount;
  /* NU pattern: ক 10×1 + খ 5×4 + গ 3×10 = 60. Same per-question
     weights are used for custom written sections. */
  return {mcq:ex.qs.length,short:shortCount*4,essay:essayCount*10,
    total:ex.qs.length+shortCount*4+essayCount*10};
}
function tstTotalItems(){return tstExam.qs.length+tstExam.written.length;}
function tstRenderExam(){
  var ex=tstExam,idx=ex.idx,total=tstTotalItems();
  var palette='';
  for(var i=0;i<total;i++){
    var cls='tst-pal';
    if(i===idx)cls+=' tst-pal-cur';
    if(i<ex.qs.length&&ex.answers[i]!=null)cls+=' tst-pal-done';
    if(i>=ex.qs.length&&(ex.writtenAns[i-ex.qs.length]||'').trim())cls+=' tst-pal-done';
    if(ex.marked[i])cls+=' tst-pal-mark';
    palette+='<button type="button" id="tst-pal-'+i+'" class="'+cls+'" onclick="tstGoto('+i+')">'+tstBn(i+1)+'</button>';
  }
  var marks=tstMarks();
  var body='',section='';
  if(idx<ex.qs.length){
    var q=ex.qs[idx];
    section='ক-বিভাগ · MCQ · 1 নম্বর';
    body='<p class="tst-meta">'+tstEsc(q.course)+' · '+tstEsc(q.chapter)+'</p>'+
      '<div class="tst-q">'+tstChem(q.q)+'</div>'+
      q.options.map(function(op,k){
        return '<button type="button" id="tst-opt-'+k+'" class="tst-opt'+(ex.answers[idx]===k?' tst-opt-sel':'')+'" '+
          (ex.paused?'disabled ':'')+'onclick="tstAnswer('+k+')">'+
          '<span class="tst-opt-letter">'+'কখগঘ'[k]+'</span> '+tstChem(op)+'</button>';
      }).join('');
  }else{
    var w=ex.written[idx-ex.qs.length];
    section=w.type==='short'?'খ-বিভাগ · সংক্ষিপ্ত প্রশ্ন · 4 নম্বর':'গ-বিভাগ · রচনামূলক প্রশ্ন · 10 নম্বর';
    body='<p class="tst-meta">'+tstEsc(w.course)+' · '+tstEsc(w.chapter)+
      ' (লিখে জমা দেওয়ার পর নোটের সঙ্গে মিলিয়ে নিজে নম্বর বসাতে পারবেন)</p>'+
      '<div class="tst-q">'+tstChem(w.prompt)+'</div>'+
      '<textarea class="tst-textarea" rows="'+(w.type==='short'?5:10)+'" placeholder="এখানে উত্তর লিখুন…" '+
      (ex.paused?'disabled ':'')+'oninput="tstWrittenInput(this.value)">'+
      tstEsc(ex.writtenAns[idx-ex.qs.length]||'')+'</textarea>';
  }
  var leftSec=ex.paused?ex.remainingMs/1000:(ex.deadline-Date.now())/1000;
  document.getElementById('tst-root').innerHTML=
    '<div id="tst-exam"><div class="tst-exam-head"><div><h2>'+tstEsc(ex.label)+'</h2>'+
    '<p class="tst-note">নোট থেকে তৈরি অনুশীলন প্রশ্ন — এগুলো অফিসিয়াল NU প্রশ্ন নয়। '+
    'মোট নম্বর: '+tstBn(marks.total)+' (ক '+tstBn(marks.mcq)+
    (marks.short?' + খ '+tstBn(marks.short):'')+(marks.essay?' + গ '+tstBn(marks.essay):'')+')।'+
    (ex.negative?' নেগেটিভ মার্কিং চালু: প্রতিটি ভুল MCQ-তে −0.25 (সর্বনিম্ন 0)।':'')+
    ' উত্তর স্বয়ংক্রিয়ভাবে খসড়া হিসেবে সংরক্ষিত হয়।</p></div>'+
    '<div id="tst-timer" class="tst-timer'+(leftSec<=60?' tst-time-low':'')+'">⏱ বাকি সময়: '+tstFmtTime(leftSec)+'</div></div>'+
    (ex.paused?'<div class="tst-panel tst-msg">⏸ পরীক্ষা থামানো আছে — ঘড়ি বন্ধ। আবার শুরু করতে "চালিয়ে যান" চাপুন।</div>':'')+
    '<div class="tst-palette">'+palette+'</div>'+
    '<p class="tst-meta">সবুজ = উত্তর দেওয়া · হলুদ ঘের = পরে দেখার চিহ্ন · বেগুনি = এখনকার প্রশ্ন</p>'+
    '<p class="tst-meta">প্রশ্ন '+tstBn(idx+1)+' / '+tstBn(total)+' · '+section+'</p>'+body+
    '<div class="tst-nav">'+
    '<button type="button" class="tst-btn2" onclick="tstGoto('+(idx-1)+')" '+(idx===0?'disabled':'')+'>← আগের</button>'+
    '<button type="button" class="tst-btn2" id="tst-mark-btn" onclick="tstMark()">'+(ex.marked[idx]?'★ চিহ্ন তুলুন':'☆ পরে দেখার জন্য চিহ্নিত করুন')+'</button>'+
    '<button type="button" class="tst-btn2" onclick="tstGoto('+(idx+1)+')" '+(idx>=total-1?'disabled':'')+'>পরের →</button>'+
    '<button type="button" class="tst-btn2" onclick="tstPauseToggle()">'+(ex.paused?'▶ চালিয়ে যান':'⏸ থামান (Pause)')+'</button>'+
    '<button type="button" class="tst-btn" onclick="tstConfirmSubmit()">জমা দিন</button>'+
    '<button type="button" class="tst-btn2" onclick="tstQuitExam()">বেরিয়ে যান (খসড়া থাকবে)</button>'+
    '</div></div>';
}
function tstSubmitExam(auto){
  if(!tstExam||tstExam.submitted)return;
  tstExam.submitted=true;tstClearTimer();
  var ex=tstExam,correct=0,wrong=0,skipped=0,weakMap={};
  ex.qs.forEach(function(q,i){
    if(ex.answers[i]==null)skipped++;
    else if(ex.answers[i]===q.answer)correct++;
    else{wrong++;weakMap[q.chapter]=(weakMap[q.chapter]||0)+1;}
  });
  var rawScore=correct-(ex.negative?wrong*0.25:0);
  var score=Math.max(0,rawScore);
  ex.score=score;
  try{localStorage.removeItem('nucs_examdraft');}catch(e){}
  var weak=Object.keys(weakMap).sort(function(a,b){return weakMap[b]-weakMap[a];});
  var marks=tstMarks();
  var history=tstLSGet('nucs_testhistory',[]);
  if(!Array.isArray(history))history=[];
  ex.historyId=Date.now();
  history.unshift({id:ex.historyId,date:new Date().toISOString(),label:ex.label,total:ex.qs.length,
    correct:correct,wrong:wrong,skipped:skipped,score:score,weak:weak,
    marksTotal:marks.total,marksObtained:score});
  tstLSSet('nucs_testhistory',history.slice(0,50));
  var mistakeCount=tstRecordMistakes(ex.qs,ex.answers,ex.label);
  if(typeof featAward==='function')featAward(20+correct*2);
  var pct=ex.qs.length?Math.round(score/ex.qs.length*100):0;
  var review=ex.qs.map(function(q,i){
    var mine=ex.answers[i],ok=mine===q.answer;
    return '<div class="tst-review '+(ok?'tst-ok':'tst-bad')+'">'+
      '<p><b>'+tstBn(i+1)+'.</b> '+tstChem(q.q)+'</p>'+
      '<p class="tst-meta">'+tstEsc(q.course)+' · '+tstEsc(q.chapter)+'</p>'+
      (mine==null?'<p>আপনি উত্তর দেননি।</p>':'<p>আপনার উত্তর: '+tstChem(q.options[mine])+(ok?' ✓':' ✗')+'</p>')+
      (ok?'':'<p><b>সঠিক উত্তর:</b> '+tstChem(q.options[q.answer])+'</p>')+'</div>';
  }).join('');
  var writtenReview=ex.written.map(function(w,i){
    var max=w.type==='short'?4:10;
    return '<div class="tst-review"><p><b>'+(w.type==='short'?'খ-বিভাগ সংক্ষিপ্ত':'গ-বিভাগ রচনামূলক')+' '+
      tstBn(i+1)+'.</b> '+tstChem(w.prompt)+'</p>'+
      '<p class="tst-meta">'+tstEsc(w.course)+' · '+tstEsc(w.chapter)+' · পূর্ণ নম্বর '+tstBn(max)+'</p>'+
      '<p><b>আপনার লেখা:</b> '+tstEsc((ex.writtenAns[i]||'').trim()||'(লেখা হয়নি)')+'</p>'+
      '<p class="tst-note">অধ্যায়ের নোটের সঙ্গে মিলিয়ে সৎভাবে নিজের নম্বর বসান: '+
      '<input type="number" class="tst-num" min="0" max="'+max+'" step="0.5" value="0" '+
      'onchange="tstSelfMark('+i+',this.value,'+max+')"> / '+tstBn(max)+'</p></div>';
  }).join('');
  document.getElementById('tst-root').innerHTML=
    '<h2>'+(auto?'সময় শেষ — স্বয়ংক্রিয়ভাবে জমা হয়েছে':'ফলাফল')+'</h2>'+
    '<div class="tst-panel tst-result"><p class="tst-score"><span id="tst-total-score">'+tstBn(score)+'</span> / '+tstBn(marks.total)+
    ' <span class="tst-meta">(ক-বিভাগে '+tstBn(pct)+'%)</span></p>'+
    '<p><b>বিভাগভিত্তিক ফল:</b> ক (MCQ): '+tstBn(score)+' / '+tstBn(marks.mcq)+
    (marks.short?' · খ (সংক্ষিপ্ত, নিজের দেওয়া): <span id="tst-short-score">0</span> / '+tstBn(marks.short):'')+
    (marks.essay?' · গ (রচনামূলক, নিজের দেওয়া): <span id="tst-essay-score">0</span> / '+tstBn(marks.essay):'')+'</p>'+
    '<p>সঠিক: '+tstBn(correct)+' · ভুল: '+tstBn(wrong)+' · উত্তর দেওয়া হয়নি: '+tstBn(skipped)+
    (ex.negative?' · নেগেটিভ মার্কিং (−0.25/ভুল) প্রয়োগের পর স্কোর'+(rawScore<0?' ঋণাত্মক হওয়ায় 0 ধরা হয়েছে':''):'')+'</p>'+
    (ex.written.length?'<p class="tst-note">খ ও গ-বিভাগের নম্বর নিচে নিজে বসালে মোট স্কোর ও ইতিহাস হালনাগাদ হবে।</p>':'')+
    (weak.length?'<p><b>দুর্বল বিষয় (ভুল হয়েছে যেসব অধ্যায়ে):</b> '+weak.map(tstEsc).join(' · ')+'</p>'
      :'<p>কোনো ভুল হয়নি — দুর্বল বিষয় নেই। 🎉</p>')+
    (mistakeCount?'<p class="tst-note">📓 ভুল হওয়া '+tstBn(mistakeCount)+'টি প্রশ্ন <b>ভুলের খাতায়</b> যোগ হয়েছে — “আমার পড়া” ট্যাবে গিয়ে আবার অনুশীলন করতে পারবেন।</p>':'')+
    '<div class="tst-nav tst-nav-center"><button type="button" class="tst-btn" onclick="tstHome()">পরীক্ষার হোমে ফিরুন</button>'+(mistakeCount&&typeof openView==='function'?'<button type="button" class="tst-btn2" onclick="openView(\'planner\')">ভুলের খাতা দেখুন</button>':'')+'</div></div>'+
    '<h3>প্রশ্নভিত্তিক পর্যালোচনা</h3>'+review+writtenReview;
  window.scrollTo(0,0);
}

/* ---------------- Untimed quiz (10 questions, chosen course) ---------------- */
var tstQuiz=null;
function tstStartQuiz(){
  tstClearTimer();
  var sel=document.getElementById('tst-quiz-course');
  /* On the result screen the select is gone; "আবার কুইজ" must reuse
     the course of the quiz just finished, not silently switch. */
  var courseIdx=sel?parseInt(sel.value,10):(tstQuiz?tstQuiz.courseIdx:0);
  if(isNaN(courseIdx)||courseIdx<0)courseIdx=0;
  var difficulty=(document.getElementById('tst-difficulty')||{}).value||
    (tstQuiz&&tstQuiz.difficulty)||'medium';
  var qs=tstGenMCQ(10,courseIdx,difficulty);
  if(!qs.length){tstHome('এই কোর্সে কুইজের প্রশ্ন তৈরি করা যায়নি।');return;}
  tstQuiz={qs:qs,idx:0,score:0,chosen:null,answers:{},courseIdx:courseIdx,
    difficulty:difficulty,awarded:false};
  tstRenderQuiz();
  window.scrollTo(0,0);
}
function tstRenderQuiz(){
  var qz=tstQuiz;
  if(qz.idx>=qz.qs.length){
    if(!qz.awarded){qz.awarded=true;
      tstRecordMistakes(qz.qs,qz.answers,'কুইজ');
      if(typeof featAward==='function')featAward(10+qz.score*2);}
    var weakMap={};
    qz.qs.forEach(function(q,i){
      if(qz.answers[i]!==q.answer)weakMap[q.chapter]=1;});
    var weak=Object.keys(weakMap);
    var review=qz.qs.map(function(q,i){
      var mine=qz.answers[i],ok=mine===q.answer;
      return '<div class="tst-review '+(ok?'tst-ok':'tst-bad')+'">'+
        '<p><b>'+tstBn(i+1)+'.</b> '+tstChem(q.q)+'</p>'+
        '<p class="tst-meta">'+tstEsc(q.course)+' · '+tstEsc(q.chapter)+'</p>'+
        '<p>আপনার উত্তর: '+tstChem(q.options[mine])+(ok?' ✓':' ✗')+'</p>'+
        (ok?'':'<p><b>সঠিক উত্তর:</b> '+tstChem(q.options[q.answer])+'</p>')+'</div>';
    }).join('');
    document.getElementById('tst-root').innerHTML=
      '<h2>কুইজ শেষ!</h2><div class="tst-panel tst-result"><p class="tst-score">'+
      tstBn(qz.score)+' / '+tstBn(qz.qs.length)+'</p>'+
      '<p>'+(qz.score===qz.qs.length?'সবগুলো সঠিক — দারুণ! 🎉':qz.score>=qz.qs.length*0.6?'ভালো হয়েছে, আরেকটু অনুশীলনেই পূর্ণ নম্বর।':'অধ্যায়ের নোট আবার পড়ে চেষ্টা করুন।')+'</p>'+
      (weak.length?'<p><b>আবার দেখুন:</b> '+weak.map(tstEsc).join(' · ')+'</p>':'')+
      '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstStartQuiz()">আবার কুইজ (একই কোর্স)</button>'+
      '<button type="button" class="tst-btn2" onclick="tstHome()">পরীক্ষার হোমে ফিরুন</button></div></div>'+
      '<h3>প্রশ্নভিত্তিক পর্যালোচনা</h3>'+review;
    window.scrollTo(0,0);
    return;
  }
  var q=qz.qs[qz.idx];
  document.getElementById('tst-root').innerHTML=
    '<h2>কুইজ</h2><p class="tst-note">নোট থেকে তৈরি অনুশীলন প্রশ্ন · সময়ের বাধ্যবাধকতা নেই · স্কোর: '+
    tstBn(qz.score)+' / '+tstBn(qz.idx)+'</p>'+
    '<p class="tst-meta">প্রশ্ন '+tstBn(qz.idx+1)+' / '+tstBn(qz.qs.length)+' · '+tstEsc(q.chapter)+'</p>'+
    '<div class="tst-q">'+tstChem(q.q)+'</div>'+
    q.options.map(function(op,k){
      var cls='tst-opt';
      if(qz.chosen!=null){if(k===q.answer)cls+=' tst-opt-right';else if(k===qz.chosen)cls+=' tst-opt-wrong';}
      return '<button type="button" class="'+cls+'" '+(qz.chosen!=null?'disabled':'')+
        ' onclick="tstQuizAnswer('+k+')"><span class="tst-opt-letter">'+'কখগঘ'[k]+'</span> '+tstChem(op)+'</button>';
    }).join('')+
    (qz.chosen!=null?'<p class="'+(qz.chosen===q.answer?'tst-feedback-ok':'tst-feedback-bad')+'">'+
      (qz.chosen===q.answer?'✓ সঠিক!':'✗ ভুল। সঠিক উত্তর: '+tstChem(q.options[q.answer]))+'</p>'+
      '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstQuizNext()">'+
      (qz.idx+1>=qz.qs.length?'ফলাফল দেখুন':'পরের প্রশ্ন →')+'</button></div>':'')+
    '<div class="tst-nav"><button type="button" class="tst-btn2" onclick="tstHome()">কুইজ ছেড়ে বেরিয়ে যান</button></div>';
}

/* ---------------- Daily review: spaced repetition over allCards ---------------- */
function tstHash(s){var h=0;for(var i=0;i<s.length;i++)h=((h<<5)-h+s.charCodeAt(i))|0;return (h>>>0).toString(36);}
function tstSrsKey(card){
  /* Full front + hash of the back: two cards sharing a 120-char front
     prefix must not share one SRS record. */
  return (card.course||'')+'|'+(card.chapter||'')+'|'+String(card.front||'')+
    '|'+tstHash(String(card.back||''));
}
function tstSrsLegacyKey(card){return (card.course||'')+'|'+(card.chapter||'')+'|'+String(card.front||'').slice(0,120);}
function tstSrsRec(srs,card){
  return srs[tstSrsKey(card)]||srs[tstSrsLegacyKey(card)]||null;
}
function tstSrsStats(){
  var srs=tstLSGet('nucs_srs',{}),now=Date.now(),due=0,fresh=0,weakMap={};
  if(!srs||typeof srs!=='object')srs={};
  tstCards().forEach(function(card){
    var rec=tstSrsRec(srs,card);
    if(!rec)fresh++;
    else if(rec.due<=now)due++;
    if(rec&&rec.lapses>0)weakMap[card.chapter]=(weakMap[card.chapter]||0)+rec.lapses;
  });
  var weak=Object.keys(weakMap).sort(function(a,b){return weakMap[b]-weakMap[a];})
    .map(function(ch){return {chapter:ch,lapses:weakMap[ch]};});
  return {due:due,fresh:fresh,weak:weak,total:tstCards().length};
}
var tstSrsSession=null;
function tstStartSrs(){
  tstClearTimer();
  var srs=tstLSGet('nucs_srs',{}),now=Date.now(),due=[],fresh=[];
  if(!srs||typeof srs!=='object')srs={};
  /* Keep card references, not indexes: shuffling flashcards elsewhere
     mutates allCards order and would point at the wrong cards. */
  tstCards().forEach(function(card){
    var rec=tstSrsRec(srs,card);
    if(!rec)fresh.push(card);else if(rec.due<=now)due.push(card);
  });
  var queue=tstShuffle(due).slice(0,50).concat(tstShuffle(fresh).slice(0,10));
  if(!queue.length){tstHome('আজকের জন্য কোনো কার্ড বাকি নেই — সব রিভিশন শেষ! 🎉');return;}
  tstSrsSession={queue:queue,pos:0,revealed:false,done:0,againSeen:{},awarded:false,
    dueLeft:Math.max(0,due.length-50)};
  tstRenderSrs();
  window.scrollTo(0,0);
}
function tstRenderSrs(){
  var s=tstSrsSession;
  if(s.pos>=s.queue.length){
    if(!s.awarded){s.awarded=true;
      if(typeof featAward==='function')featAward(10+s.done);}
    document.getElementById('tst-root').innerHTML=
      '<h2>দৈনিক রিভিশন শেষ!</h2><div class="tst-panel tst-result"><p class="tst-score">'+
      tstBn(s.done)+'টি কার্ড রিভিশন হয়েছে</p>'+
      '<p>কার্ডগুলো আপনার উত্তরের ভিত্তিতে আবার নির্ধারিত দিনে ফিরে আসবে।'+
      (s.dueLeft?' আজকের সেশনের সীমার বাইরে আরও '+tstBn(s.dueLeft)+'টি বাকি কার্ড আছে — আবার শুরু করলে সেগুলো আসবে।':'')+'</p>'+
      '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstHome()">পরীক্ষার হোমে ফিরুন</button></div></div>';
    return;
  }
  var card=s.queue[s.pos];
  document.getElementById('tst-root').innerHTML=
    '<h2>দৈনিক রিভিশন</h2><p class="tst-meta">কার্ড '+tstBn(s.pos+1)+' / '+tstBn(s.queue.length)+
    ' · '+tstEsc(card.course||'')+' · '+tstEsc(card.chapter||'')+'</p>'+
    '<div class="tst-flash"><div>'+tstChem(s.revealed?card.back:card.front)+'</div></div>'+
    (s.revealed
      ?'<p class="tst-note">কতটা মনে ছিল?</p><div class="tst-nav">'+
       '<button type="button" class="tst-btn tst-grade-again" onclick="tstGrade(\'again\')">আবার (মনে নেই)</button>'+
       '<button type="button" class="tst-btn2" onclick="tstGrade(\'hard\')">কঠিন</button>'+
       '<button type="button" class="tst-btn" onclick="tstGrade(\'good\')">ভালো</button>'+
       '<button type="button" class="tst-btn tst-grade-easy" onclick="tstGrade(\'easy\')">সহজ</button></div>'
      :'<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstRevealSrs()">উত্তর দেখুন</button></div>')+
    '<div class="tst-nav"><button type="button" class="tst-btn2" onclick="tstHome()">রিভিশন ছেড়ে বেরিয়ে যান</button></div>';
}
function tstGradeSrs(grade){
  var s=tstSrsSession;
  if(!s||s.pos>=s.queue.length)return;
  var card=s.queue[s.pos];
  var srs=tstLSGet('nucs_srs',{}),key=tstSrsKey(card);
  if(!srs||typeof srs!=='object')srs={};
  var rec=tstSrsRec(srs,card)||{interval:0,reps:0,lapses:0,due:0};
  var day=24*60*60*1000;
  var lapsedToday=!!s.againSeen[key];
  if(grade==='again'){
    tstRecordMistakeCard(card,'দৈনিক রিভিশন');
    rec.lapses++;rec.interval=0;rec.due=Date.now()+10*60*1000;
    /* Re-queue once per session only, so the session always ends. */
    if(!lapsedToday){s.againSeen[key]=1;s.queue.push(card);}
  }
  else if(grade==='hard'){
    rec.interval=rec.interval?Math.max(1,Math.round(rec.interval*1.2)):1;
    if(lapsedToday)rec.interval=1;
    rec.due=Date.now()+rec.interval*day;
  }
  else if(grade==='good'){
    rec.interval=rec.interval?Math.max(1,Math.round(rec.interval*2.2)):1;
    /* A card forgotten minutes ago should not jump weeks ahead. */
    if(lapsedToday)rec.interval=1;
    rec.due=Date.now()+rec.interval*day;
  }
  else{
    rec.interval=rec.interval?Math.max(2,Math.round(rec.interval*3.2)):4;
    if(lapsedToday)rec.interval=1;
    rec.due=Date.now()+rec.interval*day;
  }
  rec.reps++;rec.chapter=card.chapter;rec.course=card.course;
  delete srs[tstSrsLegacyKey(card)];
  srs[key]=rec;tstLSSet('nucs_srs',srs);
  s.done++;s.pos++;s.revealed=false;tstRenderSrs();
}

/* ---------------- Viva practice ---------------- */
var tstVivaState=null,tstVivaTimer=null;
function tstClearVivaTimer(){if(tstVivaTimer){clearInterval(tstVivaTimer);tstVivaTimer=null;}}
function tstStartViva(){
  tstClearTimer();tstClearVivaTimer();
  tstVivaState={order:tstShuffle(tstViva.map(function(_,i){return i;})),pos:0,
    revealed:false,deadline:0,ratings:{},awarded:false};
  tstRenderViva();
  window.scrollTo(0,0);
}
function tstVivaCounts(){
  var known=0,unknown=0,st=tstVivaState;
  Object.keys(st.ratings).forEach(function(k){
    if(st.ratings[k]==='known')known++;else unknown++;});
  return {known:known,unknown:unknown};
}
function tstRenderViva(){
  tstClearVivaTimer();
  var st=tstVivaState;
  if(st.pos>=tstViva.length){
    var c=tstVivaCounts();
    if(!st.awarded){st.awarded=true;
      if(typeof featAward==='function')featAward(15+c.known);}
    document.getElementById('tst-root').innerHTML=
      '<h2>ভাইভা অনুশীলন শেষ!</h2><div class="tst-panel tst-result">'+
      '<p class="tst-score">'+tstBn(c.known)+' / '+tstBn(tstViva.length)+'</p>'+
      '<p>জানতেন: '+tstBn(c.known)+'টি · জানতেন না/আংশিক: '+tstBn(c.unknown)+
      'টি · মূল্যায়ন করেননি: '+tstBn(tstViva.length-c.known-c.unknown)+'টি</p>'+
      '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstStartViva()">আবার ভাইভা</button>'+
      '<button type="button" class="tst-btn2" onclick="tstHome()">পরীক্ষার হোমে ফিরুন</button></div></div>';
    window.scrollTo(0,0);
    return;
  }
  var item=tstViva[st.order[st.pos]];
  st.deadline=Date.now()+60000;st.revealed=false;
  var counts=tstVivaCounts();
  document.getElementById('tst-root').innerHTML=
    '<h2>ভাইভা অনুশীলন</h2><p class="tst-note">মোট '+tstBn(tstViva.length)+
    'টি প্রস্তুত প্রশ্ন। মুখে উত্তর বলার চেষ্টা করুন, তারপর মডেল উত্তর মিলিয়ে দেখুন।'+
    ' এখন পর্যন্ত জানতেন '+tstBn(counts.known)+'টি, জানতেন না '+tstBn(counts.unknown)+'টি।</p>'+
    '<p class="tst-meta">প্রশ্ন '+tstBn(st.pos+1)+' / '+tstBn(tstViva.length)+' · '+tstEsc(item[0])+'</p>'+
    '<div id="tst-viva-timer" class="tst-timer">⏱ '+tstFmtTime(60)+'</div>'+
    '<div class="tst-q">'+tstChem(item[1])+'</div>'+
    '<div id="tst-viva-answer"></div>'+
    '<div class="tst-nav">'+
    '<button type="button" class="tst-btn" onclick="tstVivaReveal()">মডেল উত্তর দেখুন</button>'+
    '<button type="button" class="tst-btn2" onclick="tstVivaNext()">পরের প্রশ্ন →</button>'+
    '<button type="button" class="tst-btn2" onclick="tstVivaRandom()">🎲 এলোমেলো প্রশ্ন</button>'+
    '<button type="button" class="tst-btn2" onclick="tstHome()">ভাইভা ছেড়ে বেরিয়ে যান</button></div>';
  tstVivaTimer=setInterval(function(){
    if(!document.getElementById('tst-viva-timer')){tstClearVivaTimer();return;}
    /* Deadline-based: background-tab throttling cannot stretch it. */
    var left=Math.ceil((st.deadline-Date.now())/1000);
    var el=document.getElementById('tst-viva-timer');
    if(el){el.textContent=left>0?('⏱ '+tstFmtTime(left)):'⏱ সময় শেষ — উত্তর দেখে মিলিয়ে নিন';
      el.classList.toggle('tst-time-low',left<=10);}
    if(left<=0)tstClearVivaTimer();
  },250);
}

/* ---------------- Home ---------------- */
function tstHome(message){
  tstClearTimer();tstClearVivaTimer();
  var root=document.getElementById('tst-root');if(!root)return;
  if(!tstData().length){
    root.innerHTML='<div class="tst-wrap"><h2 class="tst-title">পরীক্ষা ও অনুশীলন</h2>'+
      '<section class="tst-panel">'+tstEmpty('📚','কোর্সের তথ্য এখনো লোড হয়নি',
        'ধীর ইন্টারনেটে নোট আসতে একটু সময় লাগতে পারে। পেজটি আবার লোড করে চেষ্টা করুন।',
        '<button type="button" class="tst-btn" onclick="location.reload()">আবার লোড করুন</button>')+
      '</section></div>';
    return;
  }
  var stats=tstSrsStats();
  var history=tstLSGet('nucs_testhistory',[]);
  if(!Array.isArray(history))history=[];
  var mistakes=tstLSGet('nucs_mistakes',[]);
  var mistakeTotal=Array.isArray(mistakes)?mistakes.length:0;
  var vivaPractical=tstViva.filter(function(v){return v[0]==='ব্যবহারিক';}).length;
  var bestPct=0;
  history.forEach(function(h){if(h.total)bestPct=Math.max(bestPct,Math.round((h.score||0)/h.total*100));});
  var historyHTML=history.length
    ?'<div class="tst-hist-grid">'+history.slice(0,10).map(function(h){
        var d=new Date(h.date);
        var when=isNaN(d.getTime())?'':d.toLocaleDateString('bn-BD-u-nu-latn',{day:'numeric',month:'long',year:'numeric'});
        var pct=h.total?Math.round((h.score||0)/h.total*100):0;
        var scoreTxt=(h.marksTotal&&h.marksTotal!==h.total)
          ?tstBn(h.marksObtained!=null?h.marksObtained:h.score)+'/'+tstBn(h.marksTotal)+
            ' (MCQ '+tstBn(h.score)+'/'+tstBn(h.total)+')'
          :tstBn(h.score)+'/'+tstBn(h.total);
        return '<div class="tst-hist"><b>'+tstEsc(h.label)+'</b>'+
          '<span class="tst-chip">'+tstBn(pct)+'%</span><br>'+
          '<span class="tst-meta">'+tstEsc(when)+' · স্কোর '+scoreTxt+
          ' · সঠিক '+tstBn(h.correct)+' · ভুল '+tstBn(h.wrong)+
          (h.weak&&h.weak.length?' · দুর্বল: '+h.weak.slice(0,3).map(tstEsc).join(', '):'')+'</span>'+
          '<span class="tst-bar"><span style="width:'+Math.max(0,Math.min(100,pct))+'%"></span></span></div>';
      }).join('')+'</div><div class="tst-nav"><button type="button" class="tst-btn2" onclick="tstClearHistory()">ইতিহাস মুছুন</button>'+
      (mistakeTotal&&typeof openView==='function'?'<button type="button" class="tst-btn" onclick="openView(\'planner\')">📓 ভুলের খাতা ('+tstBn(mistakeTotal)+'টি)</button>':'')+'</div>'
    :tstEmpty('🗂','এখনো কোনো মডেল টেস্ট দেওয়া হয়নি',
        'প্রথম টেস্ট দিলেই এখানে স্কোর, সঠিক-ভুলের হিসাব আর দুর্বল অধ্যায় জমা হতে থাকবে। ভুলগুলো নিজে থেকেই ভুলের খাতায় যাবে।',
        '<button type="button" class="tst-btn" onclick="tstStartExam(\'quick\')">প্রথম দ্রুত টেস্ট শুরু করুন →</button>');
  var draft=tstDraft();
  var draftHTML=draft
    ?'<section class="tst-panel tst-span2 tst-draft"><h3>📝 অসমাপ্ত পরীক্ষার খসড়া আছে</h3>'+
     '<p>'+tstEsc(draft.label)+' · বাকি সময় প্রায় '+tstFmtTime((draft.remainingMs||0)/1000)+
     ' · উত্তর দেওয়া MCQ: '+tstBn(Object.keys(draft.answers||{}).length)+'টি</p>'+
     '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstResumeDraft()">খসড়া থেকে চালিয়ে যান</button>'+
     '<button type="button" class="tst-btn2" onclick="tstDiscardDraft()">খসড়া মুছে ফেলুন</button></div></section>'
    :'';
  root.innerHTML=
    '<div class="tst-wrap"><h2 class="tst-title">পরীক্ষা ও অনুশীলন</h2>'+
    (message?'<p class="tst-panel tst-msg tst-center">'+tstEsc(message)+'</p>':'')+
    '<p class="tst-note tst-lead">সব প্রশ্ন এই সাইটের নোট ও ফ্ল্যাশকার্ড থেকে ব্রাউজারেই তৈরি হয় — '+
    'এগুলো <b>নোট থেকে তৈরি অনুশীলন প্রশ্ন</b>, অফিসিয়াল NU প্রশ্ন নয়। '+
    'ভুল উত্তরগুলো “আমার পড়া” ট্যাবের <b>ভুলের খাতায়</b> জমা হয়, যাতে পরে আবার ঝালাই করা যায়।</p>'+
    '<div class="tst-statrow">'+
      '<div class="tst-stat"><b>'+tstBn(history.length)+'</b><span>দেওয়া টেস্ট</span></div>'+
      '<div class="tst-stat"><b>'+(history.length?tstBn(bestPct)+'%':'—')+'</b><span>সেরা MCQ স্কোর</span></div>'+
      '<div class="tst-stat"><b>'+tstBn(stats.due+stats.fresh)+'</b><span>আজকের রিভিশন কার্ড</span></div>'+
      '<div class="tst-stat"><b>'+tstBn(mistakeTotal)+'</b><span>ভুলের খাতায় প্রশ্ন</span></div>'+
    '</div>'+
    '<div class="tst-grid">'+
    draftHTML+

    '<section class="tst-panel tst-span2"><h3>⏱ সময়ভিত্তিক মডেল টেস্ট</h3>'+
    '<div class="tst-setup"><div class="tst-setup-form">'+
    '<label class="tst-label"><span class="tst-label-txt">কোর্স বেছে নিন</span><select id="tst-course" class="tst-select">'+tstCourseOptions(-1,true)+'</select></label>'+
    '<label class="tst-label"><span class="tst-label-txt">কাঠিন্য</span><select id="tst-difficulty" class="tst-select">'+
    '<option value="easy">সহজ</option><option value="medium" selected>মাঝারি</option>'+
    '<option value="hard">কঠিন (একই অধ্যায়ের কাছাকাছি অপশন)</option></select></label>'+
    '<label class="tst-check"><input type="checkbox" id="tst-negative"> নেগেটিভ মার্কিং (প্রতি ভুল MCQ-তে −0.25)</label>'+
    '<p class="tst-note">পরীক্ষা থামানো (pause) যাবে, আর উত্তর খসড়া হিসেবে সংরক্ষিত থাকে — পেজ বন্ধ হলেও পরে চালিয়ে যেতে পারবেন।</p>'+
    '</div><div class="tst-setup-info"><b>কোন টেস্টটা নেবেন?</b><ul>'+
    '<li><b>দ্রুত</b> — পড়ার ফাঁকে 10 মিনিটের ঝালাই।</li>'+
    '<li><b>স্ট্যান্ডার্ড</b> — অধ্যায় শেষে নিজেকে যাচাই।</li>'+
    '<li><b>NU-ধাঁচের</b> — ক + খ + গ বিভাগসহ পুরো পরীক্ষার অভ্যাস; লিখিত অংশে নিজে নম্বর বসাবেন।</li>'+
    '<li><b>কাস্টম</b> — নিজের মতো প্রশ্ন ও সময় সাজান।</li></ul>'+
    '<p class="tst-note">💡 পরামর্শ: আগে নেগেটিভ মার্কিং ছাড়া অনুশীলন করুন, পরীক্ষার কাছাকাছি সময়ে চালু করে আসল চাপের অভ্যাস করুন।</p>'+
    '</div></div>'+
    '<div class="tst-presets">'+
    '<button type="button" class="tst-btn tst-preset" onclick="tstStartExam(\'quick\')"><b>দ্রুত টেস্ট</b><span>10 MCQ · 10 মিনিট</span></button>'+
    '<button type="button" class="tst-btn tst-preset" onclick="tstStartExam(\'standard\')"><b>স্ট্যান্ডার্ড টেস্ট</b><span>25 MCQ · 30 মিনিট</span></button>'+
    '<button type="button" class="tst-btn tst-preset" onclick="tstStartExam(\'nu\')"><b>NU-ধাঁচের টেস্ট</b><span>ক 10 MCQ + খ 5 সংক্ষিপ্ত + গ 3 রচনামূলক · 60 নম্বর · 2 ঘণ্টা</span></button></div>'+
    '<div class="tst-custom"><span class="tst-custom-title">নিজের মতো সাজান</span>'+
    '<label class="tst-label"><span class="tst-label-txt">কাস্টম MCQ</span><input id="tst-custom-count" type="number" min="1" max="50" value="15" class="tst-num"></label>'+
    '<label class="tst-label"><span class="tst-label-txt">সংক্ষিপ্ত (খ)</span><input id="tst-custom-short" type="number" min="0" max="10" value="0" class="tst-num"></label>'+
    '<label class="tst-label"><span class="tst-label-txt">রচনামূলক (গ)</span><input id="tst-custom-essay" type="number" min="0" max="6" value="0" class="tst-num"></label>'+
    '<label class="tst-label"><span class="tst-label-txt">সময় (মিনিট)</span><input id="tst-custom-min" type="number" min="1" max="300" value="20" class="tst-num"></label>'+
    '<button type="button" class="tst-btn tst-custom-btn" onclick="tstStartExam(\'custom\')">কাস্টম টেস্ট শুরু করুন</button></div></section>'+

    '<section class="tst-panel tst-card-col"><h3>🎯 কুইজ (সময় ছাড়া)</h3>'+
    '<p>একটি কোর্সের <b>10টি প্রশ্ন</b>, প্রতিটিতে সঙ্গে সঙ্গে সঠিক-ভুলের ফল। ঘড়ির চাপ ছাড়া ধারণা যাচাইয়ের জন্য সেরা।</p>'+
    '<label class="tst-label"><span class="tst-label-txt">কোর্স বেছে নিন</span><select id="tst-quiz-course" class="tst-select">'+tstCourseOptions(0,false)+'</select></label>'+
    '<div class="tst-chips"><span class="tst-chip">10 প্রশ্ন</span><span class="tst-chip">সময় নেই</span><span class="tst-chip">তাৎক্ষণিক ফল</span></div>'+
    '<div class="tst-nav tst-nav-bottom"><button type="button" class="tst-btn tst-block" onclick="tstStartQuiz()">কুইজ শুরু করুন</button></div></section>'+

    '<section class="tst-panel tst-card-col"><h3>🔁 দৈনিক রিভিশন (স্পেসড রিপিটিশন)</h3>'+
    '<p>ভুলে যাওয়ার আগেই কার্ড ফিরে আসে — যেটা মনে থাকে সেটা দেরিতে, যেটা ভুল হয় সেটা তাড়াতাড়ি আবার দেখা দেয়।</p>'+
    '<div class="tst-chips"><span class="tst-chip">আজ বাকি: '+tstBn(stats.due)+'টি</span>'+
    '<span class="tst-chip">নতুন: '+tstBn(stats.fresh)+'টি (দিনে সর্বোচ্চ 10টি)</span>'+
    '<span class="tst-chip">মোট কার্ড: '+tstBn(stats.total)+'টি</span></div>'+
    (stats.weak.length?'<p><b>দুর্বল বিষয়:</b> '+stats.weak.slice(0,8).map(function(w){
        return tstEsc(w.chapter)+' ('+tstBn(w.lapses)+' বার ভুল)';}).join(' · ')+'</p>'
      :tstEmpty('🌱','এখনো কোনো দুর্বল বিষয় নেই',
          'রিভিশনে কোনো কার্ডে “আবার (মনে নেই)” দিলে সেই অধ্যায় এখানে দুর্বল হিসেবে দেখা যাবে এবং প্রশ্নটি ভুলের খাতায় যাবে।',
          '<button type="button" class="tst-btn2" onclick="tstStartSrs()">আজকের রিভিশন দিয়ে শুরু করুন</button>'))+
    '<div class="tst-nav tst-nav-bottom"><button type="button" class="tst-btn tst-block" onclick="tstStartSrs()">আজকের রিভিশন শুরু করুন</button></div></section>'+

    '<section class="tst-panel tst-card-col"><h3>🎤 ভাইভা অনুশীলন</h3>'+
    '<p><b>'+tstBn(tstViva.length)+'টি প্রস্তুত প্রশ্ন</b> মডেল উত্তরসহ; প্রতি প্রশ্নে 60 সেকেন্ড করে মুখে উত্তর বলার অভ্যাস করুন।</p>'+
    '<div class="tst-chips"><span class="tst-chip">ব্যবহারিক: '+tstBn(vivaPractical)+'টি</span>'+
    '<span class="tst-chip">তত্ত্ব: '+tstBn(tstViva.length-vivaPractical)+'টি</span>'+
    '<span class="tst-chip">প্রতি প্রশ্নে 60 সেকেন্ড</span></div>'+
    '<p class="tst-note">“জানতাম না” বলা প্রশ্নগুলো ভুলের খাতায় জমা হবে, যাতে পরে আবার দেখে নিতে পারেন।</p>'+
    '<div class="tst-nav tst-nav-bottom"><button type="button" class="tst-btn tst-block" onclick="tstStartViva()">ভাইভা শুরু করুন</button></div></section>'+

    '<section class="tst-panel tst-card-col"><h3>📓 ভুলের খাতা</h3>'+
    (mistakeTotal
      ?'<p>এখন পর্যন্ত <b>'+tstBn(mistakeTotal)+'টি ভুল প্রশ্ন</b> জমা হয়েছে। এগুলো আবার অনুশীলন করলেই নম্বর সবচেয়ে দ্রুত বাড়ে — একই ভুল দ্বিতীয়বার না করাই লক্ষ্য।</p>'+
       '<div class="tst-chips"><span class="tst-chip">মডেল টেস্ট + কুইজ + রিভিশন + ভাইভা থেকে জমা</span></div>'
      :tstEmpty('📓','ভুলের খাতা এখনো খালি',
          'মডেল টেস্ট, কুইজ, রিভিশন বা ভাইভায় ভুল হলেই প্রশ্নটি সঠিক উত্তরসহ এখানে জমা হবে।',
          '<button type="button" class="tst-btn2" onclick="tstStartQuiz()">কুইজ দিয়ে শুরু করুন</button>'))+
    (typeof openView==='function'
      ?'<div class="tst-nav tst-nav-bottom"><button type="button" class="tst-btn tst-block" onclick="openView(\'planner\')">আমার পড়ায় ভুলের খাতা খুলুন</button></div>'
      :'')+
    '</section>'+

    '<section class="tst-panel tst-span2"><h3>🗂 আগের ফলাফল</h3>'+historyHTML+'</section>'+
    '</div></div>';
  window.scrollTo(0,0);
}
function tstInjectCSS(){
  if(document.getElementById('tst-css'))return;
  var st=document.createElement('style');st.id='tst-css';
  st.textContent=
  '.tst-panel{background:var(--surface);border-radius:20px;padding:22px;margin:16px 0;box-shadow:0 10px 26px rgba(30,27,75,.1);line-height:1.8}'+
  '.tst-panel h3{margin-top:0;color:var(--heading)}.tst-msg{font-weight:700;color:var(--muted)}'+
  '.tst-note{color:var(--muted);line-height:1.7}.tst-meta{color:var(--muted);font-weight:600;font-size:.92rem}'+
  '.tst-btn{background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);color:#fff;border:none;border-radius:999px;padding:12px 22px;font-weight:700;font-size:1rem;cursor:pointer;font-family:inherit}'+
  '.tst-btn2{background:var(--surface);color:var(--heading);border:2px solid var(--border);border-radius:999px;padding:11px 20px;font-weight:700;font-size:1rem;cursor:pointer;font-family:inherit}'+
  '.tst-btn2:disabled{opacity:.4;cursor:default}.tst-nav{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}'+
  '.tst-select,.tst-num{padding:11px 14px;border:2px solid var(--border);border-radius:12px;font-size:1rem;background:var(--surface-solid);color:var(--text);max-width:100%;font-family:inherit}'+
  '.tst-num{width:90px}.tst-label{display:block;margin:10px 0}.tst-check{display:flex;gap:8px;align-items:center;margin:10px 0;font-weight:600}'+
  '.tst-custom{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:8px}'+
  '.tst-exam-head{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start}'+
  '.tst-timer{font-size:1.25rem;font-weight:800;color:var(--heading);background:var(--chip-bg);border:2px solid var(--border);border-radius:14px;padding:10px 18px;display:inline-block;margin:8px 0;position:sticky;top:8px;z-index:5}'+
  '.tst-opt:disabled{opacity:.55;cursor:default}.tst-select{max-width:100%}'+
  '.tst-time-low{color:var(--err-text);background:var(--err-bg);border-color:var(--err-border)}'+
  '.tst-palette{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}'+
  '.tst-pal{width:40px;height:40px;border-radius:10px;border:2px solid var(--border);background:var(--surface-solid);color:var(--heading);font-weight:700;cursor:pointer;font-family:inherit}'+
  '.tst-pal-done{background:var(--ok-bg);color:var(--ok-text);border-color:var(--ok-border)}.tst-pal-mark{box-shadow:inset 0 0 0 2px #f59e0b}'+
  '.tst-pal-cur{background:#6d28d9;color:#fff;border-color:var(--muted)}'+
  '.tst-q{background:var(--surface);border-radius:16px;padding:20px;font-size:1.12rem;line-height:1.9;margin:12px 0;box-shadow:0 6px 18px rgba(30,27,75,.08)}'+
  '.tst-opt{display:block;width:100%;text-align:left;background:var(--surface);color:var(--text);border:2px solid var(--border-soft);border-radius:14px;padding:14px 16px;margin:9px 0;font-size:1rem;line-height:1.7;cursor:pointer;font-family:inherit}'+
  '.tst-opt:hover{border-color:#a78bfa}.tst-opt-sel{border-color:var(--muted);background:var(--chip-bg);font-weight:700}'+
  '.tst-opt-right{border-color:var(--ok-border);background:var(--ok-bg);color:var(--ok-text);font-weight:700}.tst-opt-wrong{border-color:var(--err-border);background:var(--err-bg);color:var(--err-text)}'+
  '.tst-opt-letter{display:inline-block;background:var(--chip-bg);border-radius:50%;width:28px;height:28px;line-height:28px;text-align:center;font-weight:800;color:var(--heading);margin-right:6px}'+
  '.tst-textarea{width:100%;box-sizing:border-box;padding:14px;border:2px solid var(--border);border-radius:14px;font-size:1rem;line-height:1.8;font-family:inherit;background:var(--surface-solid);color:var(--text)}'+
  '.tst-result{text-align:center}.tst-score{font-size:2.2rem;font-weight:800;color:var(--heading);margin:8px 0}'+
  '.tst-review{background:var(--surface);border-radius:16px;padding:16px 20px;margin:12px 0;line-height:1.8;border-left:6px solid var(--border)}'+
  '.tst-review.tst-ok{border-left-color:#059669}.tst-review.tst-bad{border-left-color:#dc2626}'+
  '.tst-feedback-ok{color:var(--ok-text);font-weight:800;font-size:1.05rem}.tst-feedback-bad{color:var(--err-text);font-weight:800;font-size:1.05rem;line-height:1.8}'+
  '.tst-flash{background:linear-gradient(150deg,#1e3a8a,#6d28d9,#9d174d);color:#fff;border-radius:24px;padding:44px 28px;min-height:200px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:1.2rem;line-height:1.9;box-shadow:0 20px 44px rgba(30,27,75,.3)}'+
  '.tst-grade-again{background:linear-gradient(90deg,#dc2626,#f97316)}.tst-grade-easy{background:linear-gradient(90deg,#059669,#0ea5e9)}'+
  '.tst-hist{border-bottom:1px solid #ede9fe;padding:10px 0;line-height:1.7}.tst-hist:last-of-type{border-bottom:none}'+
  /* v13: centered/balanced setup, styled selects, primary gradient actions, empty states */
  '.tst-wrap{max-width:980px;margin:0 auto}.tst-title{text-align:center;color:var(--heading,#4c1d95);margin:6px 0 10px}'+
  '.tst-lead{max-width:760px;margin:0 auto 16px;text-align:center}.tst-center{text-align:center}'+
  '.tst-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:stretch}.tst-grid>.tst-panel{margin:0}'+
  '.tst-span2{grid-column:1/-1}.tst-card-col{display:flex;flex-direction:column}.tst-nav-bottom{margin-top:auto;padding-top:14px}'+
  '.tst-statrow{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0}'+
  '.tst-stat{background:var(--surface,rgba(255,255,255,.9));border:1px solid var(--border-soft,#ddd6fe);border-radius:16px;padding:14px 8px;text-align:center;box-shadow:0 6px 18px rgba(30,27,75,.08)}'+
  '.tst-stat b{display:block;font-size:1.45rem;color:var(--heading,#4c1d95)}.tst-stat span{font-size:.88rem;font-weight:700;color:var(--muted,#6d28d9)}'+
  '.tst-setup{display:grid;grid-template-columns:1.15fr .85fr;gap:20px;align-items:start}'+
  '.tst-setup-info{background:var(--grad-soft,linear-gradient(92deg,rgba(37,99,235,.12),rgba(124,58,237,.12),rgba(219,39,119,.12)));border:1px solid var(--border-soft,#ddd6fe);border-radius:16px;padding:14px 18px}'+
  '.tst-setup-info ul{margin:8px 0;padding-left:20px}.tst-setup-info li{margin:6px 0}'+
  '.tst-label-txt{display:block;font-weight:800;color:var(--heading,#4c1d95);margin-bottom:6px}'+
  '.tst-select{width:100%;appearance:none;-webkit-appearance:none;padding:13px 42px 13px 14px;border:2px solid var(--border,#c4b5fd);border-radius:14px;background-color:var(--input-bg,#fff);color:var(--text,#172554);font-weight:600;cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'9\' viewBox=\'0 0 14 9\'%3E%3Cpath d=\'M1 1l6 6 6-6\' fill=\'none\' stroke=\'%237c3aed\' stroke-width=\'2.4\' stroke-linecap=\'round\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center}'+
  '.tst-select:focus,.tst-num:focus{outline:3px solid rgba(124,58,237,.35);border-color:var(--accent-text)}'+
  '.tst-num{width:100%;box-sizing:border-box;padding:12px;border:2px solid var(--border,#c4b5fd);border-radius:14px;background:var(--input-bg,#fff);color:var(--text,#172554);font-weight:700;text-align:center}'+
  '.tst-check{background:var(--grad-soft,rgba(124,58,237,.08));border:1px solid var(--border-soft,#ddd6fe);border-radius:14px;padding:12px 14px}'+
  '.tst-check input{width:20px;height:20px;accent-color:var(--accent-text)}'+
  '.tst-btn{background:var(--grad,linear-gradient(90deg,#2563eb,#7c3aed,#db2777));box-shadow:0 8px 20px rgba(124,58,237,.32);transition:transform .15s,box-shadow .15s}'+
  '.tst-btn:hover{transform:translateY(-1px);box-shadow:0 12px 26px rgba(124,58,237,.4)}'+
  '.tst-presets{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:16px 0}'+
  '.tst-preset{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:16px 12px;border-radius:18px;min-height:86px}'+
  '.tst-preset b{font-size:1.08rem}.tst-preset span{font-weight:600;font-size:.9rem;opacity:.94;line-height:1.5}'+
  '.tst-custom{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;align-items:end;background:var(--grad-soft,rgba(124,58,237,.07));border:1px dashed var(--border,#c4b5fd);border-radius:16px;padding:14px 16px}'+
  '.tst-custom-title{grid-column:1/-1;font-weight:800;color:var(--heading,#4c1d95)}.tst-custom .tst-label{margin:0}'+
  '.tst-custom-btn{grid-column:1/-1;width:100%}'+
  '.tst-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.tst-chip{display:inline-block;background:var(--chip-bg);color:var(--accent-text);border-radius:999px;padding:3px 12px;font-size:.87rem;font-weight:800}'+
  'html[data-theme=dark] .tst-chip{background:var(--chip-bg);color:var(--chip-text)}'+
  '.tst-block{width:100%}.tst-nav-center{justify-content:center}'+
  '.tst-empty{text-align:center;border:2px dashed var(--border,#c4b5fd);border-radius:18px;padding:24px 18px;margin:10px 0;background:var(--grad-soft,rgba(124,58,237,.06))}'+
  '.tst-empty-ic{font-size:2.1rem;line-height:1.2}.tst-empty b{display:block;font-size:1.08rem;color:var(--heading,#4c1d95);margin:6px 0}'+
  '.tst-empty p{margin:0 auto 14px;max-width:520px;color:var(--muted,#6d28d9);font-weight:600}'+
  '.tst-hist-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 22px}.tst-hist .tst-chip{float:right}'+
  '.tst-bar{display:block;height:8px;border-radius:999px;background:var(--border-soft,#ddd6fe);overflow:hidden;margin-top:6px}'+
  '.tst-bar>span{display:block;height:100%;background:var(--grad,linear-gradient(90deg,#2563eb,#7c3aed,#db2777));border-radius:999px}'+
  '.tst-draft{border:2px solid #f59e0b}'+
  '.tst-panel,.tst-q,.tst-review{background:var(--surface,rgba(255,255,255,.9));color:var(--text,#172554)}'+
  '.tst-panel h3{color:var(--heading,#4c1d95)}.tst-note,.tst-meta{color:var(--muted,#6d28d9)}'+
  '.tst-opt{background:var(--surface,rgba(255,255,255,.9));color:var(--text,#172554)}'+
  '.tst-btn2{background:var(--surface,rgba(255,255,255,.85));color:var(--heading,#3730a3);border-color:var(--border,#c4b5fd)}'+
  'sub,sup{font-size:.72em}'+
  '@media(max-width:760px){.tst-grid{grid-template-columns:1fr}.tst-setup{grid-template-columns:1fr}.tst-presets{grid-template-columns:1fr}.tst-hist-grid{grid-template-columns:1fr}.tst-statrow{grid-template-columns:1fr 1fr}.tst-custom{grid-template-columns:1fr 1fr}}'+
  '@media(max-width:560px){.tst-panel{padding:16px}.tst-btn,.tst-btn2{width:100%}.tst-pal{width:36px;height:36px}}';
  document.head.appendChild(st);
}
/* Inline-handler globals (all tst-prefixed). */
window.tstHome=tstHome;
window.tstStartExam=tstStartExam;
window.tstStartQuiz=tstStartQuiz;
window.tstStartSrs=tstStartSrs;
window.tstStartViva=tstStartViva;
window.tstGoto=function(i){if(!tstExam||tstExam.submitted)return;
  tstExam.idx=Math.max(0,Math.min(tstTotalItems()-1,i));tstSaveDraft();tstRenderExam();};
window.tstAnswer=function(k){
  if(!tstExam||tstExam.submitted||tstExam.paused)return;
  tstExam.answers[tstExam.idx]=k;
  /* Update in place: a full re-render jumps the scroll on mobile. */
  for(var j=0;j<4;j++){
    var b=document.getElementById('tst-opt-'+j);
    if(b)b.classList.toggle('tst-opt-sel',j===k);
  }
  var pal=document.getElementById('tst-pal-'+tstExam.idx);
  if(pal)pal.classList.add('tst-pal-done');
  tstSaveDraft();
};
window.tstWrittenInput=function(v){if(!tstExam||tstExam.paused)return;
  tstExam.writtenAns[tstExam.idx-tstExam.qs.length]=v;
  var pal=document.getElementById('tst-pal-'+tstExam.idx);
  if(pal)pal.classList.toggle('tst-pal-done',!!String(v).trim());
  tstSaveDraft();};
window.tstMark=function(){if(!tstExam||tstExam.submitted)return;
  tstExam.marked[tstExam.idx]=!tstExam.marked[tstExam.idx];
  var pal=document.getElementById('tst-pal-'+tstExam.idx);
  if(pal)pal.classList.toggle('tst-pal-mark',!!tstExam.marked[tstExam.idx]);
  var btn=document.getElementById('tst-mark-btn');
  if(btn)btn.textContent=tstExam.marked[tstExam.idx]?'★ চিহ্ন তুলুন':'☆ পরে দেখার জন্য চিহ্নিত করুন';
  tstSaveDraft();};
window.tstPauseToggle=function(){
  if(!tstExam||tstExam.submitted)return;
  if(tstExam.paused){
    tstExam.paused=false;
    tstExam.deadline=Date.now()+tstExam.remainingMs;
  }else{
    tstExam.remainingMs=Math.max(0,tstExam.deadline-Date.now());
    tstExam.paused=true;
  }
  tstSaveDraft();tstRenderExam();
};
window.tstResumeDraft=tstResumeDraft;
window.tstDiscardDraft=function(){
  if(!window.confirm('অসমাপ্ত পরীক্ষার খসড়া মুছে ফেলবেন?'))return;
  try{localStorage.removeItem('nucs_examdraft');}catch(e){}
  tstHome('খসড়া মুছে ফেলা হয়েছে।');};
window.tstSelfMark=function(i,val,max){
  if(!tstExam)return;
  var v=parseFloat(val);
  if(isNaN(v))v=0;
  v=Math.min(max,Math.max(0,v));
  tstExam.selfMarks[i]=v;
  var short=0,essay=0;
  tstExam.written.forEach(function(w,k){
    if(w.type==='short')short+=tstExam.selfMarks[k]||0;
    else essay+=tstExam.selfMarks[k]||0;
  });
  var total=(tstExam.score||0)+short+essay;
  var el;
  if((el=document.getElementById('tst-total-score')))el.textContent=tstBn(total);
  if((el=document.getElementById('tst-short-score')))el.textContent=tstBn(short);
  if((el=document.getElementById('tst-essay-score')))el.textContent=tstBn(essay);
  var history=tstLSGet('nucs_testhistory',[]);
  if(Array.isArray(history)){
    history.forEach(function(h){if(h.id===tstExam.historyId)h.marksObtained=total;});
    tstLSSet('nucs_testhistory',history);
  }
};
window.tstConfirmSubmit=function(){
  if(!tstExam||tstExam.submitted)return;
  var unanswered=tstExam.qs.filter(function(_,i){return tstExam.answers[i]==null;}).length;
  var blankWritten=tstExam.written.filter(function(_,i){
    return !(tstExam.writtenAns[i]||'').trim();}).length;
  var marked=Object.keys(tstExam.marked).filter(function(k){return tstExam.marked[k];}).length;
  var warn=[];
  if(unanswered)warn.push(tstBn(unanswered)+'টি MCQ-র উত্তর দেওয়া হয়নি');
  if(blankWritten)warn.push(tstBn(blankWritten)+'টি লিখিত প্রশ্ন ফাঁকা');
  if(marked)warn.push(tstBn(marked)+'টি প্রশ্ন পরে দেখার চিহ্ন দেওয়া আছে');
  if(warn.length&&!window.confirm(warn.join(' · ')+'। তবু জমা দেবেন?'))return;
  tstSubmitExam(false);};
window.tstQuitExam=function(){
  tstSaveDraft();tstClearTimer();tstExam=null;
  tstHome('পরীক্ষা থেকে বেরিয়ে এসেছেন। খসড়া সংরক্ষিত আছে — চাইলে পরে চালিয়ে যেতে পারবেন।');};
window.tstQuizAnswer=function(k){if(!tstQuiz||tstQuiz.chosen!=null)return;
  tstQuiz.chosen=k;tstQuiz.answers[tstQuiz.idx]=k;
  if(k===tstQuiz.qs[tstQuiz.idx].answer)tstQuiz.score++;tstRenderQuiz();};
window.tstQuizNext=function(){if(!tstQuiz)return;
  tstQuiz.idx++;tstQuiz.chosen=null;tstRenderQuiz();};
window.tstRevealSrs=function(){if(!tstSrsSession)return;
  tstSrsSession.revealed=true;tstRenderSrs();};
window.tstGrade=tstGradeSrs;
window.tstVivaReveal=function(){
  if(!tstVivaState||tstVivaState.pos>=tstViva.length)return;tstClearVivaTimer();
  tstVivaState.revealed=true;
  var item=tstViva[tstVivaState.order[tstVivaState.pos]];
  var el=document.getElementById('tst-viva-answer');
  if(el)el.innerHTML='<div class="tst-panel"><b>মডেল উত্তর:</b> '+tstChem(item[2])+
    '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstVivaRate(\'known\')">✓ জানতাম</button>'+
    '<button type="button" class="tst-btn2" onclick="tstVivaRate(\'unknown\')">✗ জানতাম না / আংশিক</button></div></div>';};
window.tstVivaRate=function(r){if(!tstVivaState)return;
  if(r==='unknown'){var vi=tstViva[tstVivaState.order[tstVivaState.pos]];
    tstRecordMistakes([{q:vi[1],options:['জানতাম না / আংশিক',vi[2]],answer:1,
      course:'ভাইভা',chapter:vi[0]}],[0],'ভাইভা অনুশীলন');}
  tstVivaState.ratings[tstVivaState.order[tstVivaState.pos]]=r;
  tstVivaState.pos++;tstRenderViva();};
window.tstVivaNext=function(){if(!tstVivaState)return;
  tstVivaState.pos++;tstRenderViva();};
window.tstVivaRandom=function(){if(!tstVivaState)return;
  var next=tstVivaState.pos;
  while(tstViva.length>1&&next===tstVivaState.pos)next=Math.floor(Math.random()*tstViva.length);
  tstVivaState.pos=next;tstRenderViva();};
window.tstClearHistory=function(){
  if(!window.confirm('আগের সব ফলাফলের ইতিহাস মুছে ফেলবেন?'))return;
  tstLSSet('nucs_testhistory',[]);tstHome('আগের ফলাফলের ইতিহাস মুছে ফেলা হয়েছে।');};
window.showTests=function(){
  if(typeof setTab==='function')setTab('tests');
  tstInjectCSS();
  app.innerHTML='<div id="tst-root"></div>';
  /* Returning to the tab mid-exam resumes the same exam (the clock
     kept running while away, unless paused) instead of discarding it. */
  if(tstExam&&!tstExam.submitted){
    if(!tstExam.paused&&(tstExam.deadline-Date.now())<=0){tstSubmitExam(true);return;}
    tstRenderExam();tstStartTimer();return;
  }
  tstHome();
};
/* Exposed for verification / reuse. */
window.tstViva=tstViva;window.tstGenMCQ=tstGenMCQ;window.tstChem=tstChem;window.tstRecordMistakes=tstRecordMistakes;
})();
