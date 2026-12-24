/* NU Chemistry Study — extra features: planner, weak chapters, revision sheet,
   streak/points, audio notes, friend challenge. Client-side only. */
(function(){
'use strict';
var LS=function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
var LSS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
var bn=function(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
var today=function(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};

/* ---------- 5. Streak & points ---------- */
function streakData(){return LS('nucs_streak',{last:'',count:0,points:0,seen:{}});}
window.featAward=function(points,key){
  var s=streakData(),t=today();
  if(key){if(s.seen[key]===t)return;s.seen[key]=t;}
  if(s.last!==t){
    var y=new Date();y.setDate(y.getDate()-1);
    var ys=y.getFullYear()+'-'+(y.getMonth()+1)+'-'+y.getDate();
    s.count=(s.last===ys)?s.count+1:1;s.last=t;
  }
  s.points+=points;LSS('nucs_streak',s);
};
window.featHomeBanner=function(){
  var s=streakData();
  return '<div class="panel" style="text-align:center"><b>🔥 পড়ার স্ট্রিক: '+bn(s.count)+' দিন</b> &nbsp;·&nbsp; <b>⭐ পয়েন্ট: '+bn(s.points)+'</b>'+
    '<div class="meta">অধ্যায় পড়লে, ফ্ল্যাশকার্ড উল্টালে আর মডেল টেস্ট দিলে পয়েন্ট বাড়বে। প্রতিদিন পড়লে স্ট্রিক বাড়তে থাকবে।</div></div>';
};

/* ---------- Planner tab (1,2,5,7) ---------- */
window.showPlanner=function(){
  setTab('planner');
  var s=streakData();
  app.innerHTML='<h2>📅 আমার পড়া</h2>'+
    '<div class="panel" style="text-align:center"><b>🔥 স্ট্রিক: '+bn(s.count)+' দিন</b> · <b>⭐ পয়েন্ট: '+bn(s.points)+'</b></div>'+
    '<div class="panel"><h3>⏳ পরীক্ষার কাউন্টডাউন ও পড়ার রুটিন</h3>'+
    '<p>পরীক্ষার তারিখ বেছে নিন, বাকি দিন অনুযায়ী অধ্যায় ভাগ করে রুটিন বানিয়ে দেওয়া হবে।</p>'+
    '<input type="date" id="examDate" value="'+esc(LS('nucs_examdate',''))+'"> '+
    '<select id="routineCourse"><option value="-1">সব কোর্স</option>'+
    DATA.map(function(c,i){return '<option value="'+i+'">'+esc(c.course.title)+'</option>';}).join('')+'</select> '+
    '<button onclick="featRoutine()">রুটিন বানান</button><div id="routineOut"></div></div>'+
    '<div class="panel"><h3>🎯 দুর্বল অধ্যায়</h3><div id="weakOut">'+weakHtml()+'</div></div>'+
    '<div class="panel"><h3>🏆 বন্ধুদের চ্যালেঞ্জ</h3>'+
    '<p>১০টি প্রশ্নের একটি চ্যালেঞ্জ টেস্ট দিন, তারপর লিংকটা বন্ধুকে পাঠান। বন্ধু একই প্রশ্নের উত্তর দিয়ে আপনার স্কোরের সঙ্গে তুলনা করতে পারবে।</p>'+
    '<button onclick="featChallengeStart()">নতুন চ্যালেঞ্জ শুরু করুন</button><div id="challengeOut"></div></div>';
  if(LS('nucs_examdate',''))featRoutine(true);
  window.scrollTo(0,0);
};

/* 1. Countdown + routine */
window.featRoutine=function(silent){
  var inp=document.getElementById('examDate');if(!inp)return;
  var val=inp.value;var out=document.getElementById('routineOut');
  if(!val){if(!silent)out.innerHTML='<p class="result">আগে পরীক্ষার তারিখ বেছে নিন।</p>';return;}
  LSS('nucs_examdate',val);
  var exam=new Date(val+'T00:00:00'),now=new Date();now.setHours(0,0,0,0);
  var days=Math.round((exam-now)/86400000);
  if(days<0){out.innerHTML='<p class="result">এই তারিখটা পেরিয়ে গেছে। সামনের কোনো তারিখ বেছে নিন।</p>';return;}
  var ci=parseInt(document.getElementById('routineCourse').value,10);
  var chapters=[];
  DATA.forEach(function(c,i){if(ci>=0&&i!==ci)return;
    c.chapters.forEach(function(ch,j){chapters.push({i:i,j:j,course:c.course.title,title:ch.title});});});
  var studyDays=Math.max(1,days-1); /* last day kept for revision */
  var perDay=Math.ceil(chapters.length/studyDays);
  var done=LS('nucs_routinedone',{});
  var html='<p class="result">পরীক্ষার বাকি: '+bn(days)+' দিন · মোট অধ্যায়: '+bn(chapters.length)+
    ' · প্রতিদিন প্রায় '+bn(perDay)+'টি অধ্যায়'+(days>1?' (শেষ দিনটা রিভিশনের জন্য রাখা হয়েছে)':'')+'</p>';
  for(var d=0;d<studyDays&&d*perDay<chapters.length;d++){
    var date=new Date(now);date.setDate(date.getDate()+d);
    var label=date.toLocaleDateString('bn-BD',{day:'numeric',month:'long',weekday:'long'});
    html+='<h4>দিন '+bn(d+1)+' — '+esc(label)+'</h4>';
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
  if(on)featAward(5,'routine-'+key);
};

/* 2. Weak chapters */
function weakHtml(){
  var map={};
  LS('nucs_testhistory',[]).forEach(function(h){
    (h.weak||[]).forEach(function(w){map[w]=(map[w]||0)+1;});});
  var srs=LS('nucs_srs',{});
  Object.keys(srs).forEach(function(k){
    var rec=srs[k];if(rec&&rec.lapses>0){
      var chapter=k.split('|')[0];map[chapter]=(map[chapter]||0)+rec.lapses;}});
  var list=Object.keys(map).sort(function(a,b){return map[b]-map[a];});
  if(!list.length)return '<p>এখনো কোনো দুর্বল অধ্যায় ধরা পড়েনি। মডেল টেস্ট বা দৈনিক রিভিশন দিলে ভুল হওয়া অধ্যায়গুলো এখানে দেখা যাবে।</p>';
  return list.slice(0,15).map(function(title){
    var loc=null;
    DATA.forEach(function(c,i){c.chapters.forEach(function(ch,j){if(ch.title===title)loc={i:i,j:j,course:c.course.title};});});
    var inner='<b>'+esc(title)+'</b> <span class="meta">· '+bn(map[title])+' বার ভুল'+(loc?' · '+esc(loc.course):'')+'</span>';
    return '<div class="chapter" '+(loc?'onclick="showChapter('+loc.i+','+loc.j+')"':'')+'>'+inner+'</div>';
  }).join('')+'<p class="meta">অধ্যায়ে চাপ দিলে নোট খুলবে। আগে এগুলো আবার পড়ে নিন।</p>';
}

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
    if(line.indexOf('=')>0&&line.length<160&&/[A-Za-z]/.test(line)&&formulas.indexOf(line)<0)formulas.push(line);
  });
  var mistakes=pick(['সাধারণ ভুল','ভুল ধারণা'],6);
  var recall=pick(['দ্রুত মনে','রিভিশন','সারসংক্ষেপ'],8);
  var keyPoints=(ch.summary||'').split(/(?<=[।.])\s+/).filter(function(x){return x.length>20;}).slice(0,5);
  function listHtml(items){return items.length?'<ul>'+items.map(function(x){
    return '<li>'+esc(x.replace(/\*\*/g,'').replace(/^[-•*]\s/,''))+'</li>';}).join('')+'</ul>':'<p>—</p>';}
  app.innerHTML='<button class="back" onclick="showChapter('+i+','+j+')">← অধ্যায়ে ফিরুন</button>'+
    '<article class="article"><h2>📄 এক পৃষ্ঠার রিভিশন: '+esc(ch.title)+'</h2>'+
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
var audioState={chunks:[],idx:0,playing:false};
window.featAudioBar=function(i,j){
  return '<div class="panel"><h3>🎧 অডিও নোট</h3>'+
    '<button onclick="featAudioPlay('+i+','+j+')">▶ শুনুন</button> '+
    '<button onclick="featAudioPause()">⏸ থামান/চালান</button> '+
    '<button onclick="featAudioStop()">⏹ বন্ধ করুন</button> '+
    '<label>গতি <select id="audioRate"><option value="0.8">ধীরে</option>'+
    '<option value="1" selected>স্বাভাবিক</option><option value="1.25">দ্রুত</option>'+
    '<option value="1.5">আরও দ্রুত</option></select></label>'+
    '<div class="meta" id="audioMsg"></div></div>';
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
  audioState.chunks=text.match(/[^।.!?]+[।.!?]+/g)||[text];
  audioState.idx=0;audioState.playing=true;
  speechSynthesis.cancel();
  if(msg)msg.textContent=bnVoice()?'বাংলা কণ্ঠে পড়া হচ্ছে…':'বাংলা কণ্ঠ পাওয়া যায়নি, ডিফল্ট কণ্ঠে পড়া হচ্ছে।';
  speakNext();
  featAward(3,'audio-'+i+'-'+j);
};
function speakNext(){
  if(!audioState.playing||audioState.idx>=audioState.chunks.length){
    audioState.playing=false;
    var msg=document.getElementById('audioMsg');
    if(msg&&audioState.idx>=audioState.chunks.length)msg.textContent='শোনা শেষ।';
    return;
  }
  var u=new SpeechSynthesisUtterance(audioState.chunks[audioState.idx].trim());
  var v=bnVoice();if(v)u.voice=v;u.lang=v?v.lang:'bn-BD';
  var rate=document.getElementById('audioRate');
  u.rate=rate?parseFloat(rate.value):1;
  u.onend=function(){audioState.idx++;speakNext();};
  u.onerror=function(){audioState.idx++;speakNext();};
  speechSynthesis.speak(u);
}
window.featAudioPause=function(){
  if(!window.speechSynthesis)return;
  if(speechSynthesis.paused)speechSynthesis.resume();else speechSynthesis.pause();
};
window.featAudioStop=function(){
  audioState.playing=false;
  if(window.speechSynthesis)speechSynthesis.cancel();
};

/* 7. Friend challenge (seeded test, score in URL hash) */
function seededRand(seed){
  var s=seed>>>0||1;
  return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};
}
function challengeQuestions(seed){
  var rnd=seededRand(seed);
  var pool=allCards.filter(function(f){return f.front&&f.back;});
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
  chal={seed:seed,qs:challengeQuestions(seed),answers:{},challenger:challengerScore};
  renderChallenge();
};
function renderChallenge(){
  var out=document.getElementById('challengeOut')||app;
  var html='<h4>🏆 চ্যালেঞ্জ টেস্ট (১০টি প্রশ্ন)</h4>';
  if(chal.challenger!=null)html+='<p class="result">বন্ধুর স্কোর: '+bn(chal.challenger)+' / ১০ — দেখুন আপনি বেশি পান কি না!</p>';
  html+=chal.qs.map(function(q,qi){
    return '<div class="chapter"><b>'+bn(qi+1)+'.</b> '+esc(q.q)+
      q.options.map(function(o,oi){
        return '<label style="display:block;margin:6px 0"><input type="radio" name="chal'+qi+'" value="'+oi+'"> '+esc(o)+'</label>';
      }).join('')+'</div>';
  }).join('');
  html+='<button onclick="featChallengeSubmit()">জমা দিন</button><div id="chalResult"></div>';
  if(out===app){setTab('planner');app.innerHTML='<div class="panel">'+html+'</div>';}
  else out.innerHTML=html;
  window.scrollTo(0,0);
}
window.featChallengeSubmit=function(){
  var score=0;
  chal.qs.forEach(function(q,qi){
    var sel=document.querySelector('input[name=chal'+qi+']:checked');
    if(sel&&parseInt(sel.value,10)===q.answer)score++;
  });
  featAward(10+score*2);
  var link=location.origin+location.pathname+'#challenge='+chal.seed+'.'+score;
  var verdict=chal.challenger==null?'এবার লিংকটা বন্ধুকে পাঠান, সে একই প্রশ্নে পরীক্ষা দিতে পারবে।':
    (score>chal.challenger?'🎉 আপনি জিতেছেন!':score===chal.challenger?'🤝 ড্র হয়েছে!':'বন্ধু জিতেছে, আবার চেষ্টা করুন!');
  document.getElementById('chalResult').innerHTML=
    '<p class="result">আপনার স্কোর: '+bn(score)+' / ১০। '+verdict+'</p>'+
    '<p>বন্ধুকে পাঠানোর লিংক:</p><input id="chalLink" style="width:100%" readonly value="'+esc(link)+'"> '+
    '<button onclick="featCopyChallenge()">লিংক কপি করুন</button>';
};
window.featCopyChallenge=function(){
  var inp=document.getElementById('chalLink');if(!inp)return;
  inp.select();
  if(navigator.clipboard)navigator.clipboard.writeText(inp.value);
  else document.execCommand('copy');
};
/* Open a shared challenge link */
function checkChallengeHash(){
  var m=location.hash.match(/#challenge=(\d+)\.(\d+)/);
  if(m&&DATA.length)featChallengeStart(parseInt(m[1],10),parseInt(m[2],10));
}
var loadTimer=setInterval(function(){
  if(typeof DATA!=='undefined'&&DATA.length){clearInterval(loadTimer);checkChallengeHash();}
},400);
setTimeout(function(){clearInterval(loadTimer);},15000);
window.addEventListener('hashchange',checkChallengeHash);
})();
