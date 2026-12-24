/* NU Chemistry Study — পরীক্ষা ও অনুশীলন (tests.js)
   Pure client-side, no external libraries. Globals prefixed with "tst",
   except the required entry point showTests().
   Questions are generated in the browser from the site's own notes/flashcards
   and are labelled as practice questions, not official NU questions. */
(function(){
'use strict';
function tstEsc(s){return (typeof esc==='function')?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function tstBn(n){return String(n).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[+d];});}
function tstShuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function tstLSGet(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch(e){return def;}}
function tstLSSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function tstData(){return (typeof DATA!=='undefined'&&Array.isArray(DATA))?DATA:[];}
function tstCards(){return (typeof allCards!=='undefined'&&Array.isArray(allCards))?allCards:[];}
function tstFmtTime(sec){sec=Math.max(0,Math.ceil(sec));var m=Math.floor(sec/60),s=sec%60;
  return tstBn(m)+':'+tstBn(s<10?'0'+s:s);}

/* ---------------- Viva questions (prepared, with model answers) ---------------- */
var tstViva=[
['ব্যবহারিক','প্রাইমারি স্ট্যান্ডার্ড পদার্থ কাকে বলে? দুটি উদাহরণ দিন।','যে পদার্থ বিশুদ্ধ অবস্থায় পাওয়া যায়, বাতাসে স্থিতিশীল, যার সঠিক ভর নিয়ে সরাসরি নির্দিষ্ট ঘনমাত্রার দ্রবণ বানানো যায়, তাকে প্রাইমারি স্ট্যান্ডার্ড বলে। উদাহরণ: অক্সালিক অম্ল (H₂C₂O₄·2H₂O), সোডিয়াম কার্বনেট (Na₂CO₃), পটাশিয়াম ডাইক্রোমেট।'],
['ব্যবহারিক','ব্যুরেট ও পিপেট কেন যে দ্রবণ দিয়ে ব্যবহার করা হবে, সেই দ্রবণ দিয়েই ধুতে হয়?','পানি দিয়ে ধোয়ার পর ভেতরে পানি লেগে থাকলে দ্রবণ লঘু হয়ে ঘনমাত্রা বদলে যেত। সংশ্লিষ্ট দ্রবণ দিয়ে ধুলে লেগে থাকা তরলের ঘনমাত্রা একই থাকে, ফলে টাইট্রেশনের ফল নির্ভুল হয়।'],
['ব্যবহারিক','কনিক্যাল ফ্লাস্ক কেন পানি দিয়ে ধোয়া যায়, দ্রবণ দিয়ে নয়?','কনিক্যাল ফ্লাস্কে নেওয়া দ্রবণের মোল সংখ্যাই গুরুত্বপূর্ণ, আয়তন নয়। পানি মিশলে ঘনমাত্রা কমলেও মোট মোল একই থাকে। কিন্তু দ্রবণ দিয়ে ধুলে অতিরিক্ত মোল যোগ হয়ে ফল ভুল হতো।'],
['ব্যবহারিক','মেনিসকাস পাঠ নেওয়ার সময় চোখ কোন অবস্থানে রাখতে হয় এবং কেন?','চোখ মেনিসকাসের সমতলে রাখতে হয়। ওপরে বা নিচে থেকে দেখলে প্যারালাক্স ত্রুটির কারণে পাঠ বেশি বা কম দেখায়। স্বচ্ছ দ্রবণে নিচের বক্রতল ও গাঢ় রঙিন দ্রবণে (KMnO₄) ওপরের তল পড়া হয়।'],
['ব্যবহারিক','ঘন সালফিউরিক অম্ল লঘু করার সময় অম্লে পানি না ঢেলে পানিতে অম্ল ঢালতে হয় কেন?','লঘুকরণে প্রচুর তাপ উৎপন্ন হয়। অম্লে পানি ঢাললে ওপরের স্তর ফুটে ছিটকে আসতে পারে। পানিতে ধীরে ধীরে অম্ল ঢেলে নাড়ালে তাপ পুরো আয়তনে ছড়িয়ে যায়।'],
['ব্যবহারিক','নির্দেশক (indicator) কীভাবে কাজ করে?','নির্দেশক নিজেই দুর্বল অম্ল বা ক্ষার, যার অম্লীয় ও ক্ষারীয় রূপের রঙ আলাদা। নির্দিষ্ট pH পরিসরে রঙ বদলায় বলে সমাপ্তি বিন্দু বোঝা যায়। যেমন ফেনলফথ্যালিন pH ৮.২–১০-এ বর্ণহীন থেকে গোলাপি হয়।'],
['ব্যবহারিক','শক্তিশালী অম্ল ও দুর্বল ক্ষারের টাইট্রেশনে কোন নির্দেশক উপযুক্ত এবং কেন?','মিথাইল অরেঞ্জ (pH পরিসর ৩.১–৪.৪)। কারণ সমতুল্য বিন্দুতে লবণের আর্দ্রবিশ্লেষণে দ্রবণ অম্লীয় থাকে (pH < ৭), তাই অম্লীয় পরিসরে রঙ বদলানো নির্দেশক লাগে।'],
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
['তত্ত্ব','pH কাকে বলে? pH ৩ ও pH ৫ দ্রবণের [H⁺]-এর অনুপাত কত?','pH = −log[H⁺]। pH ৩ দ্রবণে [H⁺]=10⁻³, pH ৫-এ 10⁻⁵ mol/L; অর্থাৎ প্রথমটির H⁺ ঘনমাত্রা দ্বিতীয়টির ১০০ গুণ।'],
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
['তত্ত্ব','VSEPR তত্ত্ব অনুযায়ী CH₄, NH₃ ও H₂O-এর আকৃতি ও বন্ধন কোণ বলুন।','CH₄ চতুস্তলকীয় ১০৯.৫°, NH₃ পিরামিডীয় প্রায় ১০৭°, H₂O বাঁকানো প্রায় ১০৪.৫°। মুক্ত জোড় বন্ধন জোড়ের চেয়ে বেশি বিকর্ষণ করে বলে কোণ কমে।'],
['তত্ত্ব','sp³, sp² ও sp সংকরায়ণে আকৃতি ও কোণ কেমন?','sp³ চতুস্তলকীয় ১০৯.৫° (CH₄), sp² সমতলীয় ত্রিভুজ ১২০° (C₂H₄), sp সরলরৈখিক ১৮০° (C₂H₂)।'],
['তত্ত্ব','SN1 ও SN2 বিক্রিয়ার মূল পার্থক্য বলুন।','SN1 দুই ধাপে, কার্বোক্যাটায়ন মধ্যবর্তী, হার শুধু সাবস্ট্রেটের ওপর নির্ভর করে, তৃতীয়ক হ্যালাইডে অনুকূল। SN2 এক ধাপে, হার সাবস্ট্রেট ও নিউক্লিওফাইল দুটোর ওপরই নির্ভর করে, প্রাথমিক হ্যালাইডে অনুকূল ও বিন্যাস উল্টে যায়।'],
['তত্ত্ব','মার্কভনিকভের সূত্র বলুন।','অপ্রতিসম অ্যালকিনে HX যুক্ত হলে H সেই কার্বনে যুক্ত হয় যেখানে আগে থেকেই বেশি H আছে; X যুক্ত হয় বেশি প্রতিস্থাপিত কার্বনে। কারণ বেশি স্থিতিশীল কার্বোক্যাটায়ন তৈরি হয়।'],
['তত্ত্ব','অ্যারোমেটিক যৌগের হুকেলের নিয়ম কী?','সমতলীয়, চক্রীয়, সম্পূর্ণ সংযুগ্ম ব্যবস্থায় (4n+2)টি π-ইলেকট্রন থাকলে যৌগ অ্যারোমেটিক। বেনজিনে ৬টি π-ইলেকট্রন (n=1)।'],
['তত্ত্ব','লিগ্যান্ড কাকে বলে? চিলেটিং লিগ্যান্ডের উদাহরণ দিন।','কেন্দ্রীয় ধাতব আয়নকে মুক্ত জোড় ইলেকট্রন দান করে সমন্বয় বন্ধন গঠনকারী অণু/আয়নই লিগ্যান্ড। EDTA ও ইথিলিনডাইঅ্যামিন (en) বহুদন্তী চিলেটিং লিগ্যান্ড।'],
['তত্ত্ব','কঠিন পানিতে সাবান ফেনা দেয় না কেন?','কঠিন পানির Ca²⁺ ও Mg²⁺ সাবানের সঙ্গে অদ্রাব্য লবণ (স্কাম) তৈরি করে, ফলে সাবান নষ্ট হয় ও ফেনা হয় না। ডিটারজেন্টের Ca/Mg লবণ দ্রাব্য বলে ডিটারজেন্ট কাজ করে।'],
['তত্ত্ব','কোলয়েড ও প্রকৃত দ্রবণের মধ্যে পার্থক্য কী? টিন্ডাল প্রভাব কী?','কোলয়েড কণা ১–১০০০ nm, প্রকৃত দ্রবণে <১ nm। কোলয়েড আলোর রশ্মিকে ছড়িয়ে দেয় (টিন্ডাল প্রভাব), প্রকৃত দ্রবণ দেয় না।'],
['তত্ত্ব','সমাবয়বতা (isomerism) কাকে বলে? দুই প্রকারের উদাহরণ দিন।','একই আণবিক সংকেত কিন্তু গঠন/বিন্যাস আলাদা হলে সমাবয়বতা বলে। গাঠনিক: n-বিউটেন ও আইসোবিউটেন। জ্যামিতিক: সিস ও ট্রান্স-বিউট-২-ইন।']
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
function tstClozePool(courseIdx){
  var data=tstData(),items=[],terms={};
  data.forEach(function(c,i){
    if(courseIdx>=0&&i!==courseIdx)return;
    (c.chapters||[]).forEach(function(ch){
      var notes=String(ch.notes||'');
      var sentences=notes.split(/[।\n]+/);
      sentences.forEach(function(s){
        s=s.trim().replace(/^[-•*#>\s]+/,'');
        var m=s.match(/\*\*([^*]{2,42})\*\*/);
        if(!m)return;
        var term=m[1].trim();
        if(term.length<2||/^[\d\s.,:%+\-/=()]+$/.test(term))return;
        var plain=s.replace(/\*\*/g,'');
        if(plain.length<35||plain.length>240)return;
        terms[term]=1;
        items.push({sentence:s,term:term,course:c.course.title,chapter:ch.title});
      });
    });
  });
  return {items:items,terms:Object.keys(terms)};
}
function tstMakeOptions(correct,distractorPool){
  var seen={},opts=[correct];seen[correct.toLowerCase()]=1;
  var pool=tstShuffle(distractorPool);
  for(var i=0;i<pool.length&&opts.length<4;i++){
    var d=String(pool[i]).trim();
    if(!d||seen[d.toLowerCase()])continue;
    seen[d.toLowerCase()]=1;opts.push(d);
  }
  if(opts.length<4)return null;
  opts=tstShuffle(opts);
  return {options:opts,answer:opts.indexOf(correct)};
}
function tstGenMCQ(count,courseIdx){
  var cards=tstScopeCards(courseIdx);
  var cloze=tstClozePool(courseIdx);
  var qs=[],used={};
  var clozeTarget=Math.min(cloze.items.length,Math.floor(count*0.3));
  /* Cloze questions from notes sentences. */
  tstShuffle(cloze.items).forEach(function(it){
    if(qs.length>=clozeTarget)return;
    var q='শূন্যস্থান পূরণ করুন: '+it.sentence.replace(/\*\*[^*]+\*\*/,'______').replace(/\*\*/g,'');
    if(used[q])return;
    var made=tstMakeOptions(it.term,cloze.terms.filter(function(t){return t!==it.term;}));
    if(!made)return;
    used[q]=1;
    qs.push({q:q,options:made.options,answer:made.answer,course:it.course,chapter:it.chapter,kind:'cloze'});
  });
  /* Flashcard questions: front = question, back = correct answer. */
  var usable=cards.filter(function(f){return f.back.length<=240;});
  var shortFirst=usable.slice().sort(function(a,b){return a.back.length-b.back.length;});
  var preferred=shortFirst.slice(0,Math.max(40,Math.floor(shortFirst.length*0.7)));
  tstShuffle(preferred.length?preferred:usable).forEach(function(f){
    if(qs.length>=count||used[f.front])return;
    var sameCourse=cards.filter(function(o){return o.course===f.course&&o.back!==f.back&&o.back.length<=240;});
    var others=cards.filter(function(o){return o.back!==f.back&&o.back.length<=240;});
    var pool=sameCourse.concat(others).map(function(o){return o.back;});
    var made=tstMakeOptions(f.back,pool);
    if(!made)return;
    used[f.front]=1;
    qs.push({q:f.front,options:made.options,answer:made.answer,course:f.course,chapter:f.chapter,kind:'flashcard'});
  });
  /* Top up with more cloze if flashcards ran out. */
  if(qs.length<count){
    tstShuffle(cloze.items).forEach(function(it){
      if(qs.length>=count)return;
      var q='শূন্যস্থান পূরণ করুন: '+it.sentence.replace(/\*\*[^*]+\*\*/,'______').replace(/\*\*/g,'');
      if(used[q])return;
      var made=tstMakeOptions(it.term,cloze.terms.filter(function(t){return t!==it.term;}));
      if(!made)return;
      used[q]=1;
      qs.push({q:q,options:made.options,answer:made.answer,course:it.course,chapter:it.chapter,kind:'cloze'});
    });
  }
  return tstShuffle(qs).slice(0,count);
}
function tstWrittenPrompts(shortCount,essayCount,courseIdx){
  var data=tstData(),heads=[],examLines=[];
  var generic=/এই অধ্যায়ে কী শিখবে|সারসংক্ষেপ|ভূমিকা|উপসংহার|অনুশীলনী|সূত্র/;
  data.forEach(function(c,i){
    if(courseIdx>=0&&i!==courseIdx)return;
    (c.chapters||[]).forEach(function(ch){
      String(ch.notes||'').split('\n').forEach(function(line){
        var t=line.trim();
        var h=t.match(/^#{2,3}\s+(.+)$/);
        if(h&&!generic.test(h[1])&&h[1].length>=4&&h[1].length<=90)
          heads.push({topic:h[1].replace(/\*\*/g,''),course:c.course.title,chapter:ch.title});
        else if(/(ব্যাখ্যা|আলোচনা|পার্থক্য|বর্ণনা|প্রমাণ|নির্ণয়|বিশ্লেষণ)/.test(t)&&t.length>=25&&t.length<=180&&!/^[-•|]/.test(t))
          examLines.push({topic:t.replace(/\*\*/g,''),course:c.course.title,chapter:ch.title});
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
function tstStartExam(kind){
  tstClearTimer();
  var courseIdx=parseInt((document.getElementById('tst-course')||{}).value,10);
  if(isNaN(courseIdx))courseIdx=-1;
  var negative=!!(document.getElementById('tst-negative')||{}).checked;
  var count,minutes,label,written=[];
  if(kind==='quick'){count=10;minutes=10;label='দ্রুত মডেল টেস্ট (১০ MCQ)';}
  else if(kind==='standard'){count=25;minutes=30;label='স্ট্যান্ডার্ড মডেল টেস্ট (২৫ MCQ)';}
  else if(kind==='nu'){count=10;minutes=60;label='NU-ধাঁচের মডেল টেস্ট (১০ MCQ + ৫ সংক্ষিপ্ত + ৩ রচনামূলক)';
    written=tstWrittenPrompts(5,3,courseIdx);}
  else{
    count=Math.min(50,Math.max(5,parseInt((document.getElementById('tst-custom-count')||{}).value,10)||15));
    minutes=Math.min(180,Math.max(1,parseInt((document.getElementById('tst-custom-min')||{}).value,10)||20));
    label='কাস্টম মডেল টেস্ট ('+tstBn(count)+' MCQ)';
  }
  var qs=tstGenMCQ(count,courseIdx);
  if(!qs.length){tstHome('এই কোর্সে প্রশ্ন তৈরির মতো নোট/ফ্ল্যাশকার্ড পাওয়া যায়নি।');return;}
  tstExam={label:label,qs:qs,written:written,answers:{},writtenAns:{},marked:{},idx:0,
    negative:negative,deadline:Date.now()+minutes*60*1000,submitted:false};
  tstRenderExam();
  tstTimer=setInterval(function(){
    if(!document.getElementById('tst-exam')){tstClearTimer();return;}
    var left=(tstExam.deadline-Date.now())/1000;
    var el=document.getElementById('tst-timer');
    if(el){el.textContent='⏱ বাকি সময়: '+tstFmtTime(left);
      el.classList.toggle('tst-time-low',left<=60);}
    if(left<=0)tstSubmitExam(true);
  },500);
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
    palette+='<button type="button" class="'+cls+'" onclick="tstGoto('+i+')">'+tstBn(i+1)+'</button>';
  }
  var body='';
  if(idx<ex.qs.length){
    var q=ex.qs[idx];
    body='<p class="tst-meta">'+tstEsc(q.course)+' · '+tstEsc(q.chapter)+'</p>'+
      '<div class="tst-q">'+tstEsc(q.q)+'</div>'+
      q.options.map(function(op,k){
        return '<button type="button" class="tst-opt'+(ex.answers[idx]===k?' tst-opt-sel':'')+'" onclick="tstAnswer('+k+')">'+
          '<span class="tst-opt-letter">'+'কখগঘ'[k]+'</span> '+tstEsc(op)+'</button>';
      }).join('');
  }else{
    var w=ex.written[idx-ex.qs.length];
    body='<p class="tst-meta">'+tstEsc(w.course)+' · '+tstEsc(w.chapter)+' · '+(w.type==='short'?'সংক্ষিপ্ত প্রশ্ন':'রচনামূলক প্রশ্ন')+' (নিজে লিখে পরে নোটের সঙ্গে মিলিয়ে দেখুন; স্বয়ংক্রিয় নম্বর দেওয়া হয় না)</p>'+
      '<div class="tst-q">'+tstEsc(w.prompt)+'</div>'+
      '<textarea class="tst-textarea" rows="'+(w.type==='short'?5:10)+'" placeholder="এখানে উত্তর লিখুন…" oninput="tstWrittenInput(this.value)">'+
      tstEsc(ex.writtenAns[idx-ex.qs.length]||'')+'</textarea>';
  }
  document.getElementById('tst-root').innerHTML=
    '<div id="tst-exam"><div class="tst-exam-head"><div><h2>'+tstEsc(ex.label)+'</h2>'+
    '<p class="tst-note">নোট থেকে তৈরি অনুশীলন প্রশ্ন — এগুলো অফিসিয়াল NU প্রশ্ন নয়।'+
    (ex.negative?' নেগেটিভ মার্কিং চালু: প্রতিটি ভুলে −০.২৫।':'')+'</p></div>'+
    '<div id="tst-timer" class="tst-timer">⏱ বাকি সময়: '+tstFmtTime((ex.deadline-Date.now())/1000)+'</div></div>'+
    '<div class="tst-palette">'+palette+'</div>'+
    '<p class="tst-meta">প্রশ্ন '+tstBn(idx+1)+' / '+tstBn(total)+'</p>'+body+
    '<div class="tst-nav">'+
    '<button type="button" class="tst-btn2" onclick="tstGoto('+(idx-1)+')" '+(idx===0?'disabled':'')+'>← আগের</button>'+
    '<button type="button" class="tst-btn2" onclick="tstMark()">'+(ex.marked[idx]?'★ চিহ্ন তুলুন':'☆ পরে দেখার জন্য চিহ্নিত করুন')+'</button>'+
    '<button type="button" class="tst-btn2" onclick="tstGoto('+(idx+1)+')" '+(idx>=total-1?'disabled':'')+'>পরের →</button>'+
    '<button type="button" class="tst-btn" onclick="tstConfirmSubmit()">জমা দিন</button>'+
    '<button type="button" class="tst-btn2" onclick="tstQuitExam()">পরীক্ষা ছেড়ে বেরিয়ে যান</button>'+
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
  var score=correct-(ex.negative?wrong*0.25:0);
  var weak=Object.keys(weakMap).sort(function(a,b){return weakMap[b]-weakMap[a];});
  var history=tstLSGet('nucs_testhistory',[]);
  history.unshift({date:new Date().toISOString(),label:ex.label,total:ex.qs.length,
    correct:correct,wrong:wrong,skipped:skipped,score:score,weak:weak});
  tstLSSet('nucs_testhistory',history.slice(0,50));
  if(typeof featAward==='function')featAward(20+correct*2);
  var pct=ex.qs.length?Math.round(correct/ex.qs.length*100):0;
  var review=ex.qs.map(function(q,i){
    var mine=ex.answers[i],ok=mine===q.answer;
    return '<div class="tst-review '+(ok?'tst-ok':'tst-bad')+'">'+
      '<p><b>'+tstBn(i+1)+'.</b> '+tstEsc(q.q)+'</p>'+
      '<p class="tst-meta">'+tstEsc(q.course)+' · '+tstEsc(q.chapter)+'</p>'+
      (mine==null?'<p>আপনি উত্তর দেননি।</p>':'<p>আপনার উত্তর: '+tstEsc(q.options[mine])+(ok?' ✓':' ✗')+'</p>')+
      (ok?'':'<p><b>সঠিক উত্তর:</b> '+tstEsc(q.options[q.answer])+'</p>')+'</div>';
  }).join('');
  var writtenReview=ex.written.map(function(w,i){
    return '<div class="tst-review"><p><b>'+(w.type==='short'?'সংক্ষিপ্ত':'রচনামূলক')+' '+
      tstBn(i+1)+'.</b> '+tstEsc(w.prompt)+'</p>'+
      '<p class="tst-meta">'+tstEsc(w.course)+' · '+tstEsc(w.chapter)+'</p>'+
      '<p><b>আপনার লেখা:</b> '+tstEsc((ex.writtenAns[i]||'').trim()||'(লেখা হয়নি)')+'</p>'+
      '<p class="tst-note">এই অংশে স্বয়ংক্রিয় নম্বর দেওয়া হয় না — অধ্যায়ের নোট খুলে নিজের উত্তর মিলিয়ে দেখুন।</p></div>';
  }).join('');
  document.getElementById('tst-root').innerHTML=
    '<h2>'+(auto?'সময় শেষ — স্বয়ংক্রিয়ভাবে জমা হয়েছে':'ফলাফল')+'</h2>'+
    '<div class="tst-panel tst-result"><p class="tst-score">'+tstBn(score)+' / '+tstBn(ex.qs.length)+
    ' <span class="tst-meta">('+tstBn(pct)+'%)</span></p>'+
    '<p>সঠিক: '+tstBn(correct)+' · ভুল: '+tstBn(wrong)+' · উত্তর দেওয়া হয়নি: '+tstBn(skipped)+
    (ex.negative?' · নেগেটিভ মার্কিং প্রয়োগ করা হয়েছে (−০.২৫/ভুল)':'')+'</p>'+
    (weak.length?'<p><b>দুর্বল বিষয় (ভুল হয়েছে যেসব অধ্যায়ে):</b> '+weak.map(tstEsc).join(' · ')+'</p>'
      :'<p>কোনো ভুল হয়নি — দুর্বল বিষয় নেই। 🎉</p>')+
    '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstHome()">পরীক্ষার হোমে ফিরুন</button></div></div>'+
    '<h3>প্রশ্নভিত্তিক পর্যালোচনা</h3>'+review+writtenReview;
  window.scrollTo(0,0);
}

/* ---------------- Untimed quiz (10 questions, chosen course) ---------------- */
var tstQuiz=null;
function tstStartQuiz(){
  tstClearTimer();
  var courseIdx=parseInt((document.getElementById('tst-quiz-course')||{}).value,10);
  if(isNaN(courseIdx)||courseIdx<0)courseIdx=0;
  var qs=tstGenMCQ(10,courseIdx);
  if(!qs.length){tstHome('এই কোর্সে কুইজের প্রশ্ন তৈরি করা যায়নি।');return;}
  tstQuiz={qs:qs,idx:0,score:0,chosen:null,courseIdx:courseIdx};
  tstRenderQuiz();
}
function tstRenderQuiz(){
  var qz=tstQuiz;
  if(qz.idx>=qz.qs.length){
    document.getElementById('tst-root').innerHTML=
      '<h2>কুইজ শেষ!</h2><div class="tst-panel tst-result"><p class="tst-score">'+
      tstBn(qz.score)+' / '+tstBn(qz.qs.length)+'</p>'+
      '<p>'+(qz.score===qz.qs.length?'সবগুলো সঠিক — দারুণ! 🎉':qz.score>=qz.qs.length*0.6?'ভালো হয়েছে, আরেকটু অনুশীলনেই পূর্ণ নম্বর।':'অধ্যায়ের নোট আবার পড়ে চেষ্টা করুন।')+'</p>'+
      '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstStartQuiz()">আবার কুইজ</button>'+
      '<button type="button" class="tst-btn2" onclick="tstHome()">পরীক্ষার হোমে ফিরুন</button></div></div>';
    return;
  }
  var q=qz.qs[qz.idx];
  document.getElementById('tst-root').innerHTML=
    '<h2>কুইজ</h2><p class="tst-note">নোট থেকে তৈরি অনুশীলন প্রশ্ন · সময়ের বাধ্যবাধকতা নেই · স্কোর: '+
    tstBn(qz.score)+' / '+tstBn(qz.idx)+'</p>'+
    '<p class="tst-meta">প্রশ্ন '+tstBn(qz.idx+1)+' / '+tstBn(qz.qs.length)+' · '+tstEsc(q.chapter)+'</p>'+
    '<div class="tst-q">'+tstEsc(q.q)+'</div>'+
    q.options.map(function(op,k){
      var cls='tst-opt';
      if(qz.chosen!=null){if(k===q.answer)cls+=' tst-opt-right';else if(k===qz.chosen)cls+=' tst-opt-wrong';}
      return '<button type="button" class="'+cls+'" '+(qz.chosen!=null?'disabled':'')+
        ' onclick="tstQuizAnswer('+k+')"><span class="tst-opt-letter">'+'কখগঘ'[k]+'</span> '+tstEsc(op)+'</button>';
    }).join('')+
    (qz.chosen!=null?'<p class="'+(qz.chosen===q.answer?'tst-feedback-ok':'tst-feedback-bad')+'">'+
      (qz.chosen===q.answer?'✓ সঠিক!':'✗ ভুল। সঠিক উত্তর: '+tstEsc(q.options[q.answer]))+'</p>'+
      '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstQuizNext()">'+
      (qz.idx+1>=qz.qs.length?'ফলাফল দেখুন':'পরের প্রশ্ন →')+'</button></div>':'')+
    '<div class="tst-nav"><button type="button" class="tst-btn2" onclick="tstHome()">কুইজ ছেড়ে বেরিয়ে যান</button></div>';
}

/* ---------------- Daily review: spaced repetition over allCards ---------------- */
function tstSrsKey(card){return (card.course||'')+'|'+(card.chapter||'')+'|'+String(card.front||'').slice(0,120);}
function tstSrsStats(){
  var srs=tstLSGet('nucs_srs',{}),now=Date.now(),due=0,fresh=0,weakMap={};
  tstCards().forEach(function(card){
    var rec=srs[tstSrsKey(card)];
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
  tstCards().forEach(function(card,i){
    var rec=srs[tstSrsKey(card)];
    if(!rec)fresh.push(i);else if(rec.due<=now)due.push(i);
  });
  var queue=tstShuffle(due).concat(tstShuffle(fresh).slice(0,10));
  if(!queue.length){tstHome('আজকের জন্য কোনো কার্ড বাকি নেই — সব রিভিশন শেষ! 🎉');return;}
  tstSrsSession={queue:queue,pos:0,revealed:false,done:0};
  tstRenderSrs();
}
function tstRenderSrs(){
  var s=tstSrsSession;
  if(s.pos>=s.queue.length){
    document.getElementById('tst-root').innerHTML=
      '<h2>দৈনিক রিভিশন শেষ!</h2><div class="tst-panel tst-result"><p class="tst-score">'+
      tstBn(s.done)+'টি কার্ড রিভিশন হয়েছে</p>'+
      '<p>কার্ডগুলো আপনার উত্তরের ভিত্তিতে আবার নির্ধারিত দিনে ফিরে আসবে।</p>'+
      '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstHome()">পরীক্ষার হোমে ফিরুন</button></div></div>';
    return;
  }
  var card=tstCards()[s.queue[s.pos]];
  document.getElementById('tst-root').innerHTML=
    '<h2>দৈনিক রিভিশন</h2><p class="tst-meta">কার্ড '+tstBn(s.pos+1)+' / '+tstBn(s.queue.length)+
    ' · '+tstEsc(card.course||'')+' · '+tstEsc(card.chapter||'')+'</p>'+
    '<div class="tst-flash">'+tstEsc(s.revealed?card.back:card.front)+'</div>'+
    (s.revealed
      ?'<p class="tst-note">কতটা মনে ছিল?</p><div class="tst-nav">'+
       '<button type="button" class="tst-btn tst-grade-again" onclick="tstGrade(\'again\')">আবার (মনে নেই)</button>'+
       '<button type="button" class="tst-btn" onclick="tstGrade(\'good\')">ভালো</button>'+
       '<button type="button" class="tst-btn tst-grade-easy" onclick="tstGrade(\'easy\')">সহজ</button></div>'
      :'<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstRevealSrs()">উত্তর দেখুন</button></div>')+
    '<div class="tst-nav"><button type="button" class="tst-btn2" onclick="tstHome()">রিভিশন ছেড়ে বেরিয়ে যান</button></div>';
}
function tstGradeSrs(grade){
  var s=tstSrsSession,card=tstCards()[s.queue[s.pos]];
  var srs=tstLSGet('nucs_srs',{}),key=tstSrsKey(card);
  var rec=srs[key]||{interval:0,reps:0,lapses:0,due:0};
  var day=24*60*60*1000;
  if(grade==='again'){rec.lapses++;rec.interval=0;rec.due=Date.now()+10*60*1000;
    s.queue.push(s.queue[s.pos]);}
  else if(grade==='good'){rec.interval=rec.interval?Math.max(1,Math.round(rec.interval*2.2)):1;
    rec.due=Date.now()+rec.interval*day;}
  else{rec.interval=rec.interval?Math.max(2,Math.round(rec.interval*3.2)):4;
    rec.due=Date.now()+rec.interval*day;}
  rec.reps++;rec.chapter=card.chapter;rec.course=card.course;
  srs[key]=rec;tstLSSet('nucs_srs',srs);
  s.done++;s.pos++;s.revealed=false;tstRenderSrs();
}

/* ---------------- Viva practice ---------------- */
var tstVivaState=null,tstVivaTimer=null;
function tstClearVivaTimer(){if(tstVivaTimer){clearInterval(tstVivaTimer);tstVivaTimer=null;}}
function tstStartViva(){
  tstClearTimer();tstClearVivaTimer();
  tstVivaState={order:tstShuffle(tstViva.map(function(_,i){return i;})),pos:0,revealed:false,left:60};
  tstRenderViva();
}
function tstRenderViva(){
  tstClearVivaTimer();
  var st=tstVivaState,item=tstViva[st.order[st.pos]];
  st.left=60;st.revealed=false;
  document.getElementById('tst-root').innerHTML=
    '<h2>ভাইভা অনুশীলন</h2><p class="tst-note">মোট '+tstBn(tstViva.length)+
    'টি প্রস্তুত প্রশ্ন। মুখে উত্তর বলার চেষ্টা করুন, তারপর মডেল উত্তর মিলিয়ে দেখুন।</p>'+
    '<p class="tst-meta">প্রশ্ন '+tstBn(st.pos+1)+' / '+tstBn(tstViva.length)+' · '+tstEsc(item[0])+'</p>'+
    '<div id="tst-viva-timer" class="tst-timer">⏱ '+tstFmtTime(st.left)+'</div>'+
    '<div class="tst-q">'+tstEsc(item[1])+'</div>'+
    '<div id="tst-viva-answer"></div>'+
    '<div class="tst-nav">'+
    '<button type="button" class="tst-btn" onclick="tstVivaReveal()">মডেল উত্তর দেখুন</button>'+
    '<button type="button" class="tst-btn2" onclick="tstVivaNext()">পরের প্রশ্ন →</button>'+
    '<button type="button" class="tst-btn2" onclick="tstVivaRandom()">🎲 এলোমেলো প্রশ্ন</button>'+
    '<button type="button" class="tst-btn2" onclick="tstHome()">ভাইভা ছেড়ে বেরিয়ে যান</button></div>';
  tstVivaTimer=setInterval(function(){
    if(!document.getElementById('tst-viva-timer')){tstClearVivaTimer();return;}
    st.left--;
    var el=document.getElementById('tst-viva-timer');
    if(el){el.textContent=st.left>0?('⏱ '+tstFmtTime(st.left)):'⏱ সময় শেষ — উত্তর দেখে মিলিয়ে নিন';
      el.classList.toggle('tst-time-low',st.left<=10);}
    if(st.left<=0)tstClearVivaTimer();
  },1000);
}

/* ---------------- Home ---------------- */
function tstHome(message){
  tstClearTimer();tstClearVivaTimer();
  var root=document.getElementById('tst-root');if(!root)return;
  if(!tstData().length){
    root.innerHTML='<h2>পরীক্ষা ও অনুশীলন</h2><p class="tst-panel">কোর্সের তথ্য এখনো লোড হয়নি। একটু পরে আবার চেষ্টা করুন।</p>';
    return;
  }
  var stats=tstSrsStats();
  var history=tstLSGet('nucs_testhistory',[]);
  var historyHTML=history.length
    ?history.slice(0,10).map(function(h){
        var d=new Date(h.date);
        return '<div class="tst-hist"><b>'+tstEsc(h.label)+'</b><br>'+
          '<span class="tst-meta">'+tstEsc(d.toLocaleDateString('bn-BD'))+' · স্কোর '+
          tstBn(h.score)+'/'+tstBn(h.total)+' · সঠিক '+tstBn(h.correct)+' · ভুল '+tstBn(h.wrong)+
          (h.weak&&h.weak.length?' · দুর্বল: '+h.weak.slice(0,3).map(tstEsc).join(', '):'')+'</span></div>';
      }).join('')+'<div class="tst-nav"><button type="button" class="tst-btn2" onclick="tstClearHistory()">ইতিহাস মুছুন</button></div>'
    :'<p class="tst-note">এখনো কোনো মডেল টেস্ট দেওয়া হয়নি।</p>';
  root.innerHTML=
    '<h2>পরীক্ষা ও অনুশীলন</h2>'+
    (message?'<p class="tst-panel tst-msg">'+tstEsc(message)+'</p>':'')+
    '<p class="tst-note">সব প্রশ্ন এই সাইটের নোট ও ফ্ল্যাশকার্ড থেকে ব্রাউজারেই তৈরি হয় — '+
    'এগুলো <b>নোট থেকে তৈরি অনুশীলন প্রশ্ন</b>, অফিসিয়াল NU প্রশ্ন নয়।</p>'+

    '<section class="tst-panel"><h3>⏱ সময়ভিত্তিক মডেল টেস্ট</h3>'+
    '<label class="tst-label">কোর্স বেছে নিন<br><select id="tst-course" class="tst-select">'+tstCourseOptions(-1,true)+'</select></label>'+
    '<label class="tst-check"><input type="checkbox" id="tst-negative"> নেগেটিভ মার্কিং (প্রতি ভুলে −০.২৫)</label>'+
    '<div class="tst-nav">'+
    '<button type="button" class="tst-btn" onclick="tstStartExam(\'quick\')">দ্রুত: ১০ MCQ · ১০ মিনিট</button>'+
    '<button type="button" class="tst-btn" onclick="tstStartExam(\'standard\')">স্ট্যান্ডার্ড: ২৫ MCQ · ৩০ মিনিট</button>'+
    '<button type="button" class="tst-btn" onclick="tstStartExam(\'nu\')">NU-ধাঁচের: ১০ MCQ + ৫ সংক্ষিপ্ত + ৩ রচনামূলক · ৬০ মিনিট</button></div>'+
    '<div class="tst-custom"><label>কাস্টম: প্রশ্ন <input id="tst-custom-count" type="number" min="5" max="50" value="15" class="tst-num"></label>'+
    '<label>সময় (মিনিট) <input id="tst-custom-min" type="number" min="1" max="180" value="20" class="tst-num"></label>'+
    '<button type="button" class="tst-btn2" onclick="tstStartExam(\'custom\')">কাস্টম টেস্ট শুরু করুন</button></div></section>'+

    '<section class="tst-panel"><h3>🎯 কুইজ (সময় ছাড়া, ১০ প্রশ্ন)</h3>'+
    '<label class="tst-label">কোর্স বেছে নিন<br><select id="tst-quiz-course" class="tst-select">'+tstCourseOptions(0,false)+'</select></label>'+
    '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstStartQuiz()">কুইজ শুরু করুন</button></div></section>'+

    '<section class="tst-panel"><h3>🔁 দৈনিক রিভিশন (স্পেসড রিপিটিশন)</h3>'+
    '<p>আজ বাকি কার্ড: <b>'+tstBn(stats.due)+'</b>টি · নতুন কার্ড: <b>'+tstBn(stats.fresh)+
    '</b>টি (প্রতিদিন সর্বোচ্চ ১০টি নতুন) · মোট ফ্ল্যাশকার্ড: '+tstBn(stats.total)+'টি</p>'+
    (stats.weak.length?'<p><b>দুর্বল বিষয়:</b> '+stats.weak.slice(0,8).map(function(w){
        return tstEsc(w.chapter)+' ('+tstBn(w.lapses)+' বার ভুল)';}).join(' · ')+'</p>'
      :'<p class="tst-note">এখনো কোনো দুর্বল বিষয় চিহ্নিত হয়নি।</p>')+
    '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstStartSrs()">আজকের রিভিশন শুরু করুন</button></div></section>'+

    '<section class="tst-panel"><h3>🎤 ভাইভা অনুশীলন</h3>'+
    '<p>'+tstBn(tstViva.length)+'টি প্রস্তুত প্রশ্ন মডেল উত্তরসহ; প্রতি প্রশ্নে ৬০ সেকেন্ড করে সময়।</p>'+
    '<div class="tst-nav"><button type="button" class="tst-btn" onclick="tstStartViva()">ভাইভা শুরু করুন</button></div></section>'+

    '<section class="tst-panel"><h3>🗂 আগের ফলাফল</h3>'+historyHTML+'</section>';
  window.scrollTo(0,0);
}
function tstInjectCSS(){
  if(document.getElementById('tst-css'))return;
  var st=document.createElement('style');st.id='tst-css';
  st.textContent=
  '.tst-panel{background:rgba(255,255,255,.9);border-radius:20px;padding:22px;margin:16px 0;box-shadow:0 10px 26px rgba(30,27,75,.1);line-height:1.8}'+
  '.tst-panel h3{margin-top:0;color:#4c1d95}.tst-msg{font-weight:700;color:#6d28d9}'+
  '.tst-note{color:#6d28d9;line-height:1.7}.tst-meta{color:#6d28d9;font-weight:600;font-size:.92rem}'+
  '.tst-btn{background:linear-gradient(90deg,#2563eb,#7c3aed,#db2777);color:#fff;border:none;border-radius:999px;padding:12px 22px;font-weight:700;font-size:1rem;cursor:pointer;font-family:inherit}'+
  '.tst-btn2{background:rgba(255,255,255,.85);color:#3730a3;border:2px solid #c4b5fd;border-radius:999px;padding:11px 20px;font-weight:700;font-size:1rem;cursor:pointer;font-family:inherit}'+
  '.tst-btn2:disabled{opacity:.4;cursor:default}.tst-nav{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}'+
  '.tst-select,.tst-num{padding:11px 14px;border:2px solid #c4b5fd;border-radius:12px;font-size:1rem;background:#fff;color:#172554;max-width:100%;font-family:inherit}'+
  '.tst-num{width:90px}.tst-label{display:block;margin:10px 0}.tst-check{display:flex;gap:8px;align-items:center;margin:10px 0;font-weight:600}'+
  '.tst-custom{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:8px}'+
  '.tst-exam-head{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start}'+
  '.tst-timer{font-size:1.25rem;font-weight:800;color:#4c1d95;background:#ede9fe;border:2px solid #c4b5fd;border-radius:14px;padding:10px 18px;display:inline-block;margin:8px 0}'+
  '.tst-time-low{color:#b91c1c;background:#fee2e2;border-color:#fca5a5}'+
  '.tst-palette{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}'+
  '.tst-pal{width:40px;height:40px;border-radius:10px;border:2px solid #c4b5fd;background:#fff;color:#3730a3;font-weight:700;cursor:pointer;font-family:inherit}'+
  '.tst-pal-done{background:#a7f3d0;border-color:#34d399}.tst-pal-mark{box-shadow:inset 0 0 0 2px #f59e0b}'+
  '.tst-pal-cur{background:#6d28d9;color:#fff;border-color:#6d28d9}'+
  '.tst-q{background:rgba(255,255,255,.92);border-radius:16px;padding:20px;font-size:1.12rem;line-height:1.9;margin:12px 0;box-shadow:0 6px 18px rgba(30,27,75,.08)}'+
  '.tst-opt{display:block;width:100%;text-align:left;background:rgba(255,255,255,.9);color:#172554;border:2px solid #ddd6fe;border-radius:14px;padding:14px 16px;margin:9px 0;font-size:1rem;line-height:1.7;cursor:pointer;font-family:inherit}'+
  '.tst-opt:hover{border-color:#a78bfa}.tst-opt-sel{border-color:#6d28d9;background:#ede9fe;font-weight:700}'+
  '.tst-opt-right{border-color:#059669;background:#d1fae5;font-weight:700}.tst-opt-wrong{border-color:#dc2626;background:#fee2e2}'+
  '.tst-opt-letter{display:inline-block;background:#ede9fe;border-radius:50%;width:28px;height:28px;line-height:28px;text-align:center;font-weight:800;color:#4c1d95;margin-right:6px}'+
  '.tst-textarea{width:100%;box-sizing:border-box;padding:14px;border:2px solid #c4b5fd;border-radius:14px;font-size:1rem;line-height:1.8;font-family:inherit;background:#fff;color:#172554}'+
  '.tst-result{text-align:center}.tst-score{font-size:2.2rem;font-weight:800;color:#4c1d95;margin:8px 0}'+
  '.tst-review{background:rgba(255,255,255,.9);border-radius:16px;padding:16px 20px;margin:12px 0;line-height:1.8;border-left:6px solid #c4b5fd}'+
  '.tst-review.tst-ok{border-left-color:#059669}.tst-review.tst-bad{border-left-color:#dc2626}'+
  '.tst-feedback-ok{color:#047857;font-weight:800;font-size:1.05rem}.tst-feedback-bad{color:#b91c1c;font-weight:800;font-size:1.05rem;line-height:1.8}'+
  '.tst-flash{background:linear-gradient(150deg,#1e3a8a,#6d28d9,#9d174d);color:#fff;border-radius:24px;padding:44px 28px;min-height:200px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:1.2rem;line-height:1.9;box-shadow:0 20px 44px rgba(30,27,75,.3)}'+
  '.tst-grade-again{background:linear-gradient(90deg,#dc2626,#f97316)}.tst-grade-easy{background:linear-gradient(90deg,#059669,#0ea5e9)}'+
  '.tst-hist{border-bottom:1px solid #ede9fe;padding:10px 0;line-height:1.7}.tst-hist:last-of-type{border-bottom:none}'+
  '@media(max-width:560px){.tst-panel{padding:16px}.tst-btn,.tst-btn2{width:100%}.tst-pal{width:36px;height:36px}}';
  document.head.appendChild(st);
}
/* Inline-handler globals (all tst-prefixed). */
window.tstHome=tstHome;
window.tstStartExam=tstStartExam;
window.tstStartQuiz=tstStartQuiz;
window.tstStartSrs=tstStartSrs;
window.tstStartViva=tstStartViva;
window.tstGoto=function(i){if(!tstExam)return;
  tstExam.idx=Math.max(0,Math.min(tstTotalItems()-1,i));tstRenderExam();};
window.tstAnswer=function(k){if(!tstExam)return;tstExam.answers[tstExam.idx]=k;tstRenderExam();};
window.tstWrittenInput=function(v){if(!tstExam)return;
  tstExam.writtenAns[tstExam.idx-tstExam.qs.length]=v;};
window.tstMark=function(){if(!tstExam)return;
  tstExam.marked[tstExam.idx]=!tstExam.marked[tstExam.idx];tstRenderExam();};
window.tstConfirmSubmit=function(){
  if(!tstExam)return;
  var unanswered=tstExam.qs.filter(function(_,i){return tstExam.answers[i]==null;}).length;
  if(unanswered&&!window.confirm(tstBn(unanswered)+'টি MCQ-র উত্তর দেওয়া হয়নি। তবু জমা দেবেন?'))return;
  tstSubmitExam(false);};
window.tstQuitExam=function(){tstClearTimer();tstExam=null;tstHome();};
window.tstQuizAnswer=function(k){if(!tstQuiz||tstQuiz.chosen!=null)return;
  tstQuiz.chosen=k;if(k===tstQuiz.qs[tstQuiz.idx].answer)tstQuiz.score++;tstRenderQuiz();};
window.tstQuizNext=function(){if(!tstQuiz)return;
  tstQuiz.idx++;tstQuiz.chosen=null;tstRenderQuiz();};
window.tstRevealSrs=function(){if(!tstSrsSession)return;
  tstSrsSession.revealed=true;tstRenderSrs();};
window.tstGrade=tstGradeSrs;
window.tstVivaReveal=function(){
  if(!tstVivaState)return;tstClearVivaTimer();
  var item=tstViva[tstVivaState.order[tstVivaState.pos]];
  var el=document.getElementById('tst-viva-answer');
  if(el)el.innerHTML='<div class="tst-panel"><b>মডেল উত্তর:</b> '+tstEsc(item[2])+'</div>';};
window.tstVivaNext=function(){if(!tstVivaState)return;
  tstVivaState.pos=(tstVivaState.pos+1)%tstViva.length;tstRenderViva();};
window.tstVivaRandom=function(){if(!tstVivaState)return;
  var next=tstVivaState.pos;
  while(tstViva.length>1&&next===tstVivaState.pos)next=Math.floor(Math.random()*tstViva.length);
  tstVivaState.pos=next;tstRenderViva();};
window.tstClearHistory=function(){tstLSSet('nucs_testhistory',[]);tstHome('আগের ফলাফলের ইতিহাস মুছে ফেলা হয়েছে।');};
window.showTests=function(){
  if(typeof setTab==='function')setTab('tests');
  tstInjectCSS();
  app.innerHTML='<div id="tst-root"></div>';
  tstHome();
};
/* Exposed for verification / reuse. */
window.tstViva=tstViva;window.tstGenMCQ=tstGenMCQ;
})();
