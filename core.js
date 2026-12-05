(function(){
var best=null;
var page=location.pathname.split('/').pop();
if(page===''){page='index.html';}
function pick(){
  var v=speechSynthesis.getVoices();
  var i,eg=null,ar=null;
  for(i=0;i<v.length;i++){
    var l=String(v[i].lang).replace('_','-').toLowerCase();
    if(l==='ar-eg'){if(!eg){eg=v[i];}}
    if(l.indexOf('ar')===0){if(!ar){ar=v[i];}}
  }
  best=eg?eg:ar;
}
function rate(){
  var r=parseFloat(localStorage.getItem('voice_rate'));
  if(!r){r=0.9;}
  return r;
}
try{pick();speechSynthesis.onvoiceschanged=pick;}catch(e){}
var orig=speechSynthesis.speak.bind(speechSynthesis);
speechSynthesis.speak=function(u){
  try{
    if(/[\u0600-\u06FF]/.test(u.text)){
      u.lang='ar-EG';
      if(best){u.voice=best;}
      u.rate=rate();
    }
    if(navigator.vibrate){navigator.vibrate(40);}
  }catch(e){}
  orig(u);
};
function say(t){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);speechSynthesis.speak(u);}catch(e){}}

/* theme per subject */
var themes={science:['#1e3a34','#7fc8a9','🔬'],m:['#1e3350','#8fb8e8','➗'],a:['#2e2748','#b8a6e0','📖'],e:['#47352a','#e8b88a','🔤'],s:['#1e4040','#86cfc9','🌍']};
function subjectKey(){
  var p=page;
  if(p.indexOf('m')===0){return 'm';}
  if(p.indexOf('a')===0){if(p.indexOf('atallam')<0){return 'a';}}
  if(p.indexOf('e')===0){return 'e';}
  if(p.indexOf('s')===0){if(p.indexOf('subjects')<0){return 's';}}
  if(p.indexOf('lesson')===0){return 'science';}
  if(p.indexOf('game')===0){return 'science';}
  if(p.indexOf('quiz')===0){return 'science';}
  return '';
}
var sk=subjectKey();
var bg=sk?themes[sk][0]:'#1b2a41';
var accent=sk?themes[sk][1]:'#f4e1a1';
var css=document.createElement('style');
css.textContent='@import url("https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700&display=swap");body{font-family:Tajawal,Arial,sans-serif !important}.btn{border-radius:26px !important;box-shadow:0 4px 0 rgba(0,0,0,.35)}.btn:active{transform:translateY(3px)}#sh_mascot{position:fixed;top:8px;right:8px;z-index:98;display:flex;align-items:center;gap:6px;max-width:75%}#sh_face{font-size:42px}#sh_bub{background:#fff;color:#000;border-radius:16px;padding:6px 10px;font-size:1rem;display:none}#sh_bar{position:fixed;top:0;left:0;height:8px;background:'+accent+';width:0;z-index:99;transition:width .4s}.sh_fab{position:fixed;bottom:12px;z-index:99;padding:12px 14px;font-size:1.1rem;font-weight:bold;border:3px solid #fff;border-radius:16px;background:#5b7a99;color:#fff}.sh_conf{position:fixed;top:-40px;font-size:30px;z-index:100;animation:shfall 2.5s linear forwards}@keyframes shfall{to{transform:translateY(110vh) rotate(360deg)}}body .act{background:#a8dcb8 !important}body .pur{background:#cbbdea !important}html.sh_night{filter:brightness(.8) sepia(.35)}';
document.head.appendChild(css);
function applyBg(){
  var b=document.body;
  if(b.style.background.indexOf('11, 31, 58')>-1){b.style.background=bg;}
  if(b.style.background==='')
  {b.style.background=bg;}
}
/* mascot */
var mascot,bub;
function speakBubble(t,sayit){
  if(!bub){return;}
  bub.textContent=t;bub.style.display='block';
  if(sayit){say(t);}
  setTimeout(function(){bub.style.display='none';},6000);
}
function confetti(){
  var e=['🎉','⭐','🌞','✨','🎊'];
  var i;
  for(i=0;i<24;i++){
    var d=document.createElement('div');
    d.className='sh_conf';
    d.textContent=e[i%5];
    d.style.left=(Math.random()*95)+'vw';
    d.style.animationDelay=(Math.random()*0.8)+'s';
    document.body.appendChild(d);
    setTimeout((function(x){return function(){x.remove();};})(d),3500);
  }
  if(navigator.vibrate){navigator.vibrate([100,50,100,50,200]);}
}
/* sounds */
var muted=localStorage.getItem('sh_mute')==='1';
var ac=null;
function beep(f,d){
  if(muted){return;}
  try{
    if(!ac){ac=new (window.AudioContext?window.AudioContext:window.webkitAudioContext)();}
    var o=ac.createOscillator();var g=ac.createGain();
    o.frequency.value=f;g.gain.value=0.15;
    o.connect(g);g.connect(ac.destination);
    o.start();o.stop(ac.currentTime+d);
  }catch(e){}
}
function today(){return new Date().toISOString().slice(0,10);}
function clickByWord(w){
  var els=document.querySelectorAll('button,a');
  var i;
  for(i=0;i<els.length;i++){
    if(els[i].className.indexOf('sh_fab')>-1){continue;}
    if(els[i].textContent.indexOf(w)>-1){els[i].click();return true;}
  }
  return false;
}
function listen(){
  var SR=(window.SpeechRecognition?window.SpeechRecognition:window.webkitSpeechRecognition);
  if(!SR){alert('المتصفح لا يدعم التحكم بالصوت');return;}
  var r=new SR();
  r.lang='ar-EG';
  r.onresult=function(e){
    var s=e.results[0][0].transcript;
    var words=['التالي','كرر','ابدأ','النشاط','طريقة','التلخيص','هل تعلم','التكليف','اللعبة','الاختبار','رجوع'];
    var i,done=false;
    for(i=0;i<words.length;i++){
      if(s.indexOf(words[i])>-1){done=clickByWord(words[i]);break;}
    }
    if(!done){clickByWord(s.trim());}
  };
  r.start();
}
function readAll(){
  var t=document.body.innerText;
  t=t.replace(/🎤|🐢|🐇|🔇|🔊|🌙|📢/g,'');
  say(t.slice(0,1500));
}
function fab(txt,fn,pos){
  var b=document.createElement('button');
  b.className='sh_fab';b.textContent=txt;b.style.left=pos+'px';b.onclick=fn;
  document.body.appendChild(b);
  return b;
}
function init(){
  mascot=document.createElement('div');mascot.id='sh_mascot';
  mascot.innerHTML='<div id="sh_face">🌟</div><div id="sh_bub"></div>';
  document.body.appendChild(mascot);
  bub=document.getElementById('sh_bub');
  mascot.onclick=function(){speakBubble('أنا نور! أنا معك، يلا نتعلم',true);};
  var bar=document.createElement('div');bar.id='sh_bar';document.body.appendChild(bar);
  fab('🎤',listen,10);
  fab('🐢',function(){var r=rate()-0.1;if(r<0.5){r=0.5;}localStorage.setItem('voice_rate',String(r));speakBubble('سرعة الصوت '+r.toFixed(1),false);},62);
  fab('🐇',function(){var r=rate()+0.1;if(r>1.5){r=1.5;}localStorage.setItem('voice_rate',String(r));speakBubble('سرعة الصوت '+r.toFixed(1),false);},114);
  fab('📢',readAll,166);
  var mb=fab(muted?'🔇':'🔊',function(){muted=!muted;localStorage.setItem('sh_mute',muted?'1':'0');mb.textContent=muted?'🔇':'🔊';},218);
  fab('🌙',function(){document.documentElement.classList.toggle('sh_night');},270);
  applyBg();
  new MutationObserver(applyBg).observe(document.body,{attributes:true,attributeFilter:['style']});
  /* feedback sounds and quiz end */
  var ic=document.getElementById('icon');
  if(ic){
    new MutationObserver(function(){
      var t=ic.textContent;
      if(t.indexOf('✅')>-1){beep(880,0.15);}
      if(t.indexOf('❌')>-1){beep(200,0.3);}
    }).observe(ic,{childList:true,characterData:true,subtree:true});
  }
  var q=document.getElementById('q');
  if(q){
    new MutationObserver(function(){
      if(q.textContent.indexOf('النتيجة')>-1){
        localStorage.setItem('last_study',today());
        if(q.textContent.indexOf('أحسنت')>-1){confetti();beep(1000,0.4);}
      }
    }).observe(q,{childList:true,characterData:true,subtree:true});
  }
  /* lesson progress bar */
  setInterval(function(){
    try{
      if(typeof lines!=='undefined'){
        if(typeof i!=='undefined'){
          document.getElementById('sh_bar').style.width=(((i+1)*100)/lines.length)+'%';
        }
      }
    }catch(e){}
  },500);
  /* welcome, once per session per page type */
  if(!sessionStorage.getItem('sh_hi')){
    sessionStorage.setItem('sh_hi','1');
    speakBubble('أهلا بك! أنا نور، يلا نتعلم',false);
  }
  reminder();
  if(page==='subjects.html'){dailyQuestion();}
}
/* daily reminder */
function reminder(){
  var t=localStorage.getItem('remind_time');
  if(!t){return;}
  if(localStorage.getItem('last_study')===today()){return;}
  var d=new Date();
  var parts=t.split(':');
  var mins=parseInt(parts[0],10)*60+parseInt(parts[1],10);
  if(d.getHours()*60+d.getMinutes()>=mins){
    speakBubble('حان وقت التعلم اليوم، يلا نبدأ درسا',false);
    try{if(window.Notification){if(Notification.permission==='granted'){new Notification('أتعلم وأسمع','حان وقت التعلم اليوم');}}}catch(e){}
  }
}
/* daily question */
var DQ=[
['ما عاصمة مصر؟',['القاهرة','الإسكندرية','أسوان'],0],
['كم عدد الاتجاهات الأصلية؟',['4','2','6'],0],
['الصفر أكبر من أي عدد:',['سالب','موجب','كبير'],0],
['ماذا تعني Hello؟',['مرحبا','شكرا','وداعا'],0],
['الاسم يدل على:',['إنسان أو مكان','عمل','حرف'],0],
['أين تشرق الشمس؟',['الشرق','الغرب','الجنوب'],0],
['الخلية هي وحدة بناء:',['الكائن الحي','الحجر','الماء'],0],
['2 زائد 3 يساوي:',['5','4','6'],0],
['ما لون السماء بالإنجليزية؟',['Blue','Red','Green'],0],
['النيل يصب في:',['البحر المتوسط','البحر الأحمر','الصحراء'],0]];
function dailyQuestion(){
  if(localStorage.getItem('dq_done')===today()){return;}
  var d=new Date();
  var k=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%DQ.length;
  var q=DQ[k];
  var box=document.createElement('div');
  box.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.85);z-index:200;color:#fff;text-align:center;padding-top:60px;font-size:1.5rem';
  var h='<div>⭐ سؤال اليوم</div><div style="margin:20px">'+q[0]+'</div>';
  var i;
  for(i=0;i<3;i++){h+='<button class="btn" data-i="'+i+'" style="font-size:1.4rem">'+q[1][i]+'</button>';}
  h+='<button class="btn" id="dq_skip" style="background:#888;color:#fff;font-size:1.1rem">لاحقا</button>';
  box.innerHTML=h;
  document.body.appendChild(box);
  say('سؤال اليوم. '+q[0]+'. '+q[1][0]+'. '+q[1][1]+'. '+q[1][2]);
  box.onclick=function(e){
    var t=e.target;
    if(t.id==='dq_skip'){box.remove();return;}
    var idx=t.getAttribute('data-i');
    if(idx===null){return;}
    if(parseInt(idx,10)===q[2]){
      localStorage.setItem('dq_done',today());
      localStorage.setItem('last_study',today());
      var st=parseInt(localStorage.getItem('bonus_stars')?localStorage.getItem('bonus_stars'):'0',10)+1;
      localStorage.setItem('bonus_stars',String(st));
      confetti();beep(1000,0.4);say('أحسنت! ربحت نجمة');
      setTimeout(function(){box.remove();},1500);
    }else{
      beep(200,0.3);say('حاول مرة أخرى');
      if(navigator.vibrate){navigator.vibrate([200,100,200]);}
    }
  };
}
if(document.body){init();}else{document.addEventListener('DOMContentLoaded',init);}
try{if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js');}}catch(e){}
})();

/* ===== إضافات: اسم الطالب + آخر درس + قائمة الأدوات ===== */
(function(){
  var NAME_KEY='sh_name';
  var VISIT_KEY='sh_visits';
  var LAST_KEY='sh_last';

  function tts(t){
    try{
      window.speechSynthesis.cancel();
      var u=new SpeechSynthesisUtterance(t);
      u.lang='ar-EG';
      u.rate=0.95;
      window.speechSynthesis.speak(u);
    }catch(e){}
  }

  function pageName(){
    var p=location.pathname.split('/').pop();
    if(p===''){p='index.html';}
    return p;
  }

  function getName(){
    var n='';
    try{n=localStorage.getItem(NAME_KEY)||'';}catch(e){n='';}
    return n;
  }

  function track(){
    var p=pageName();
    var arr=[];
    try{arr=JSON.parse(localStorage.getItem(VISIT_KEY)||'[]');}catch(e){arr=[];}
    if(arr.indexOf(p)<0){arr.push(p);}
    try{localStorage.setItem(VISIT_KEY,JSON.stringify(arr));}catch(e){}
    try{localStorage.setItem(LAST_KEY,JSON.stringify({p:p,t:document.title,at:new Date().toISOString()}));}catch(e){}
  }

  function lastLesson(){
    var o=null;
    try{o=JSON.parse(localStorage.getItem(LAST_KEY)||'null');}catch(e){o=null;}
    return o;
  }

  function askName(){
    if(getName()!==''){return;}
    var box=document.createElement('div');
    box.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(11,31,58,.97);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;color:#fff;text-align:center;font-family:Arial,sans-serif';
    box.innerHTML='<div style="font-size:1.35rem;margin-bottom:16px">اسمك إيه؟</div>'+
      '<input id="sh_name_in" style="font-size:1.2rem;padding:12px;border-radius:14px;border:3px solid #ffd400;width:80%;max-width:320px;text-align:center;font-family:inherit" />'+
      '<button id="sh_name_ok" style="margin-top:18px;padding:14px 30px;font-size:1.1rem;border-radius:14px;border:3px solid #fff;background:#ffd400;color:#000;font-weight:bold;font-family:inherit">يلا نبدأ</button>';
    document.body.appendChild(box);
    var inp=document.getElementById('sh_name_in');
    document.getElementById('sh_name_ok').onclick=function(){
      var v=inp.value.trim();
      if(v===''){v='يا بطل';}
      try{localStorage.setItem(NAME_KEY,v);}catch(e){}
      if(box.parentNode){box.parentNode.removeChild(box);}
      tts('أهلا '+v);
    };
  }

  function readPage(){
    var t='';
    var h=document.querySelector('h1');
    if(h){t=h.textContent;}
    var txt=document.querySelector('#txt');
    if(txt){t=t+'. '+txt.textContent;}
    var sum=document.querySelector('#sum');
    if(sum){t=t+'. '+sum.textContent;}
    if(t.replace(/\s/g,'')===''){t=document.title;}
    tts(t);
  }

  function panel(){
    var old=document.getElementById('sh_tools');
    if(old){
      if(old.parentNode){old.parentNode.removeChild(old);}
      return;
    }
    var d=document.createElement('div');
    d.id='sh_tools';
    d.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(11,31,58,.96);z-index:9998;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;font-family:Arial,sans-serif;color:#fff;text-align:center';
    var n=getName();
    var l=lastLesson();
    var visits=0;
    try{visits=(JSON.parse(localStorage.getItem(VISIT_KEY)||'[]')).length;}catch(e){visits=0;}
    var h='<div style="font-size:1.25rem;margin-bottom:6px">أهلا '+(n!==''?n:'يا بطل')+'</div>';
    h+='<div style="font-size:.95rem;opacity:.85;margin-bottom:18px">فتحت '+visits+' صفحة</div>';
    d.innerHTML=h+
      '<button class="sh_tool" data-go="ar">🧊 الواقع المعزز</button>'+
      '<button class="sh_tool" data-go="read">🔊 اسمع الصفحة</button>'+
      '<button class="sh_tool" data-go="last">↩️ كمّل آخر درس</button>'+
      '<button class="sh_tool" data-go="prog">📊 تقدمي</button>'+
      '<button class="sh_tool" data-go="par">👨‍👩‍👧 الأهل</button>'+
      '<button class="sh_tool" data-go="close" style="background:#888;color:#fff">✖ إغلاق</button>';
    document.body.appendChild(d);
    var bs=d.getElementsByTagName('button');
    var i;
    for(i=0;i<bs.length;i++){
      bs[i].style.cssText='display:block;width:86%;max-width:380px;margin:7px auto;padding:15px;border:3px solid #fff;border-radius:16px;background:#ffd400;color:#000;font-size:1.05rem;font-weight:bold;font-family:inherit';
      bs[i].onclick=function(ev){
        var g=ev.currentTarget.getAttribute('data-go');
        if(g==='ar'){window.location.href='armuseum.html';}
        else if(g==='read'){readPage();}
        else if(g==='prog'){window.location.href='progress.html';}
        else if(g==='par'){window.location.href='parent.html';}
        else if(g==='last'){
          var o=lastLesson();
          if(o!==null){window.location.href=o.p;}
        }
        else{if(d.parentNode){d.parentNode.removeChild(d);}}
      };
    }
  }

  function addFab(){
    var b=document.createElement('button');
    b.id='sh_tools_btn';
    b.textContent='🧰';
    b.style.cssText='position:fixed;left:10px;bottom:70px;z-index:900;width:52px;height:52px;border-radius:50%;border:3px solid #fff;background:#ffd400;color:#000;font-size:1.3rem;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)';
    b.onclick=panel;
    document.body.appendChild(b);
  }

  function start(){
    track();
    addFab();
    askName();
  }

  if(document.body){start();}else{document.addEventListener('DOMContentLoaded',start);}
})();

/* SIGNLANG_OFF: شيل زرار لغة الإشارة من كل الصفحات */
(function(){
  function strip(){
    var as=document.getElementsByTagName('a');
    var i;
    for(i=as.length-1;i>=0;i--){
      var a=as[i];
      var t=(a.textContent||'');
      if(t.indexOf('لغة الإشارة')>-1){a.parentNode.removeChild(a);}
    }
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',strip);}
  else{strip();}
})();

/* ONE_VOICE: صوت واحد مصري لكل الصفحات */
(function(){
  if(!window.speechSynthesis){return;}
  function pick(){
    var vs=speechSynthesis.getVoices()||[];
    var i,v,l,n,eg=null,ar=null;
    for(i=0;i<vs.length;i++){
      v=vs[i]; l=(v.lang||'').toLowerCase(); n=(v.name||'').toLowerCase();
      if(l.indexOf('ar-eg')===0||n.indexOf('egypt')>-1||n.indexOf('مصر')>-1){ if(!eg){eg=v;} }
      else if(l.indexOf('ar')===0){ if(!ar){ar=v;} }
    }
    return eg||ar||null;
  }
  var s=speechSynthesis;
  if(s.__oneVoice){return;}
  var orig=s.speak.bind(s);
  s.speak=function(u){
    try{
      var v=pick();
      if(v){u.voice=v;u.lang=v.lang;}
    }catch(e){}
    return orig(u);
  };
  s.__oneVoice=true;
  try{speechSynthesis.onvoiceschanged=function(){};}catch(e){}
})();
