/* NU Chemistry Study — extra features: planner, weak chapters, revision sheet,
   streak/points, audio notes, friend challenge. Client-side only. */
(function(){
'use strict';
var LS=function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}};
var LSS=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
var bn=function(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d];});};
var today=function(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};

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
};
window.featHomeBanner=function(){
  var s=streakData();
  return '<div class="panel" style="text-align:center"><b>🔥 পড়ার স্ট্রিক: '+bn(liveStreak(s))+' দিন</b> &nbsp;·&nbsp; <b>⭐ পয়েন্ট: '+bn(s.points)+'</b>'+
    '<div class="meta">অধ্যায় পড়লে, ফ্ল্যাশকার্ড উল্টালে আর মডেল টেস্ট দিলে পয়েন্ট বাড়বে। প্রতিদিন পড়লে স্ট্রিক বাড়তে থাকবে।</div></div>';
};

/* ---------- Planner tab (1,2,5,7) ---------- */
window.showPlanner=function(){
  setTab('planner');
  var s=streakData();
  var savedCourse=LS('nucs_routinecourse',-1);
  app.innerHTML='<h2>📅 আমার পড়া</h2>'+
    '<div class="panel" style="text-align:center"><b>🔥 স্ট্রিক: '+bn(liveStreak(s))+' দিন</b> · <b>⭐ পয়েন্ট: '+bn(s.points)+'</b></div>'+
    '<div class="panel"><h3>⏳ পরীক্ষার কাউন্টডাউন ও পড়ার রুটিন</h3>'+
    '<p>পরীক্ষার তারিখ বেছে নিন, বাকি দিন অনুযায়ী অধ্যায় ভাগ করে রুটিন বানিয়ে দেওয়া হবে।</p>'+
    '<input type="date" id="examDate" style="max-width:100%;box-sizing:border-box" value="'+esc(LS('nucs_examdate',''))+'"> '+
    '<select id="routineCourse" style="max-width:100%;box-sizing:border-box"><option value="-1"'+(savedCourse<0?' selected':'')+'>সব কোর্স</option>'+
    DATA.map(function(c,i){return '<option value="'+i+'"'+(savedCourse===i?' selected':'')+'>'+esc(c.course.title)+'</option>';}).join('')+'</select> '+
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
  var html='<p class="result">⏳ পরীক্ষার বাকি: '+bn(days)+' দিন ('+bn(hoursLeft)+' ঘণ্টা) · মোট অধ্যায়: '+bn(chapters.length)+
    ' · প্রতিদিন প্রায় '+bn(perDay)+'টি অধ্যায়'+(days>1?' (শেষ দিনটা রিভিশনের জন্য রাখা হয়েছে)':'')+
    '<br>রুটিনের অগ্রগতি: '+bn(doneCount)+' / '+bn(chapters.length)+' অধ্যায় শেষ ('+
    bn(chapters.length?Math.round(doneCount/chapters.length*100):0)+'%)</p>';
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
  if(!srs||typeof srs!=='object')srs={};
  Object.keys(srs).forEach(function(k){
    var rec=srs[k];if(rec&&rec.lapses>0){
      /* SRS key is course|chapter|front… — chapter is field 2, and
         newer records also store it directly. Field 1 is the course,
         which previously made this list show course names that
         never matched a chapter. */
      var chapter=rec.chapter||k.split('|')[1]||'';
      if(chapter)map[chapter]=(map[chapter]||0)+rec.lapses;}});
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
var audioState={chunks:[],idx:0,playing:false,gen:0};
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
  var v=bnVoice();if(v)u.voice=v;u.lang=v?v.lang:'bn-BD';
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
    out.innerHTML='<p class="result">চ্যালেঞ্জের প্রশ্ন তৈরি করা যায়নি — ফ্ল্যাশকার্ড লোড হয়নি। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।</p>';
    return;
  }
  var html='<h4>🏆 চ্যালেঞ্জ টেস্ট ('+bn(chal.qs.length)+'টি প্রশ্ন)</h4>';
  if(chal.challenger!=null)html+='<p class="result">বন্ধুর স্কোর: '+bn(chal.challenger)+' / '+bn(chal.qs.length)+' — দেখুন আপনি বেশি পান কি না!</p>';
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
  if(!chal||chal.submitted)return;
  chal.submitted=true;
  var score=0,review='';
  chal.qs.forEach(function(q,qi){
    var sel=document.querySelector('input[name=chal'+qi+']:checked');
    var mine=sel?parseInt(sel.value,10):-1;
    var ok=mine===q.answer;
    if(ok)score++;
    review+='<div class="chapter"><b>'+bn(qi+1)+'.</b> '+esc(q.q)+
      '<div class="meta">'+(mine<0?'উত্তর দেননি':(ok?'✓ সঠিক':'✗ আপনার উত্তর: '+esc(q.options[mine])))+
      (ok?'':' · সঠিক উত্তর: '+esc(q.options[q.answer]))+'</div></div>';
  });
  document.querySelectorAll('input[name^=chal]').forEach(function(r){r.disabled=true;});
  featAward(10+score*2);
  var link=location.href.split('#')[0]+'#challenge='+chal.seed+'.'+score;
  var verdict=chal.challenger==null?'এবার লিংকটা বন্ধুকে পাঠান, সে একই প্রশ্নে পরীক্ষা দিতে পারবে।':
    (score>chal.challenger?'🎉 আপনি জিতেছেন!':score===chal.challenger?'🤝 ড্র হয়েছে!':'বন্ধু জিতেছে, আবার চেষ্টা করুন!');
  document.getElementById('chalResult').innerHTML=
    '<p class="result">আপনার স্কোর: '+bn(score)+' / '+bn(chal.qs.length)+'। '+verdict+'</p>'+
    '<p>বন্ধুকে পাঠানোর লিংক:</p><input id="chalLink" style="width:100%;box-sizing:border-box" readonly value="'+esc(link)+'"> '+
    '<button onclick="featCopyChallenge(this)">লিংক কপি করুন</button>'+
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
var loadTimer=setInterval(function(){
  if(typeof DATA!=='undefined'&&DATA.length){clearInterval(loadTimer);checkChallengeHash();}
},400);
setTimeout(function(){clearInterval(loadTimer);},30000);
window.addEventListener('hashchange',checkChallengeHash);
})();
