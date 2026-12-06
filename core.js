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
css.textContent='@import url("https://fonts.googleapis.com/css2?family=Tajawal:wght@500;700&display=swap");body{font-family:Tajawal,Arial,sans-serif !important}.btn{border-radius:26px !important;box-shadow:0 4px 0 rgba(0,0,0,.35)}.btn:active{transform:translateY(3px)}#sh_mascot{position:fixed;top:8px;right:8px;z-index:98;display:flex;align-items:center;gap:6px;max-width:75%}#sh_face{font-size:42px}#sh_bub{background:#fff;color:#000;border-radius:16px;padding:6px 10px;font-size:1rem;display:none}#sh_bar{position:fixed;top:0;left:0;height:8px;background:'+accent+';width:0;z-index:99;transition:width .4s}#sh_dock{position:fixed;left:0;right:0;bottom:0;z-index:99;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:7px;background:rgba(11,31,58,.94);border-top:2px solid rgba(255,255,255,.3);box-sizing:border-box}.sh_fab{position:static;padding:8px 9px;font-size:1rem;font-weight:bold;border:3px solid #fff;border-radius:16px;background:#5b7a99;color:#fff}.sh_conf{position:fixed;top:-40px;font-size:30px;z-index:100;animation:shfall 2.5s linear forwards}@keyframes shfall{to{transform:translateY(110vh) rotate(360deg)}}body .act{background:#a8dcb8 !important}body .pur{background:#cbbdea !important}html.sh_night{filter:brightness(.8) sepia(.35)}';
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
function dock(){
  var d=document.getElementById('sh_dock');
  if(!d){d=document.createElement('div');d.id='sh_dock';document.body.appendChild(d);}
  return d;
}
function reflow(){
  var d=document.getElementById('sh_dock');
  var h=d?d.offsetHeight:0;
  document.body.style.paddingBottom=(h+16)+'px';
  var best=null,i,els=document.querySelectorAll('div,main,section'),e,oy;
  for(i=0;i<els.length;i++){
    e=els[i];
    if(e.scrollHeight>e.clientHeight+40&&e.clientHeight>window.innerHeight*0.5){
      oy=getComputedStyle(e).overflowY;
      if(oy==='auto'||oy==='scroll'){if(!best||e.clientHeight>best.clientHeight){best=e;}}
    }
  }
  if(best){best.style.paddingBottom=(h+16)+'px';}
}
function fab(txt,fn,pos,key){
  var b=document.createElement('button');
  b.className='sh_fab';b.textContent=txt;b.onclick=fn;
  if(key){b.setAttribute('data-k',key);}
  dock().appendChild(b);
  reflow();
  return b;
}
function init(){
  window.shDock=dock;window.shReflow=reflow;
  dock();
  window.addEventListener('resize',reflow);
  mascot=document.createElement('div');mascot.id='sh_mascot';
  mascot.innerHTML='<div id="sh_face">🌟</div><div id="sh_bub"></div>';
  document.body.appendChild(mascot);
  bub=document.getElementById('sh_bub');
  mascot.onclick=function(){speakBubble('أنا نور! أنا معك، يلا نتعلم',true);};
  var bar=document.createElement('div');bar.id='sh_bar';document.body.appendChild(bar);
  fab('🎤',listen,10,'mic');
  fab('🐢',function(){window.shRateStep(-0.1);speakBubble('سرعة الصوت '+window.shRate().toFixed(1),false);},62,'slow');
  fab('🐇',function(){window.shRateStep(0.1);speakBubble('سرعة الصوت '+window.shRate().toFixed(1),false);},114,'fast');
  fab('📢',readAll,166,'read');
  var mb=fab(muted?'🔇':'🔊',function(){muted=!muted;localStorage.setItem('sh_mute',muted?'1':'0');mb.textContent=muted?'🔇':'🔊';},218,'mute');
  fab('🌙',function(){document.documentElement.classList.toggle('sh_night');},270,'night');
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
    b.style.cssText='width:44px;height:44px;border-radius:50%;border:3px solid #fff;background:#ffd400;color:#000;font-size:1.3rem;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)';
    b.onclick=panel;
    (window.shDock?window.shDock():document.body).appendChild(b);
    if(window.shReflow){window.shReflow();}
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

/* ===== لوحة التحكم: إعدادات الطالب على كل صفحات المنصة ===== */
(function(){
  var KEY='sh_control';
  var HIDE=[['mic','الأوامر الصوتية'],['slow','زر إبطاء الصوت'],['fast','زر تسريع الصوت'],['read','قراءة الصفحة'],['mute','صوت التنبيهات'],['night','الوضع الليلي'],['mascot','المساعد نور'],['tools','قائمة الأدوات']];
  var THEMES=[['normal','عادي'],['contrast','تباين عالٍ'],['light','فاتح'],['dark','داكن هادئ']];
  var S={font:100,theme:'normal',voice:1,rate:0.9,hide:{}};
  function load(){
    var raw=null,k;
    try{raw=JSON.parse(localStorage.getItem(KEY)||'null');}catch(e){raw=null;}
    if(raw&&typeof raw==='object'){
      if(typeof raw.font==='number'&&raw.font>=80&&raw.font<=150){S.font=raw.font;}
      if(typeof raw.theme==='string'){S.theme=raw.theme;}
      if(raw.voice===0||raw.voice===1){S.voice=raw.voice;}
      if(typeof raw.rate==='number'&&raw.rate>=0.5&&raw.rate<=1.5){S.rate=raw.rate;}
      if(raw.hide&&typeof raw.hide==='object'){for(k in raw.hide){if(raw.hide[k]){S.hide[k]=1;}}}
    }else{
      var vr=parseFloat(localStorage.getItem('voice_rate'));
      if(vr&&vr>=0.5&&vr<=1.5){S.rate=vr;}
    }
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
  var de=document.documentElement;
  function strip(c,re){return c.replace(re,'').replace(/\s+/g,' ').replace(/^\s+|\s+$/g,'');}
  function applyTheme(){
    var c=strip(' '+de.className+' ',/\s?sh_t_[a-z]+/g);
    if(S.theme!=='normal'){c=c+' sh_t_'+S.theme;}
    de.className=strip(c,/$^/);
  }
  function applyHide(){
    var c=strip(' '+de.className+' ',/\s?sh_h_[a-z]+/g),k;
    for(k in S.hide){if(S.hide[k]){c=c+' sh_h_'+k;}}
    de.className=strip(c,/$^/);
  }
  function applyFont(){de.style.fontSize=S.font+'%';}
  function applyAll(){applyTheme();applyHide();applyFont();}
  var sp=window.speechSynthesis;
  function patchVoice(){
    if(!sp||sp.__shCtl){return;}
    var orig=sp.speak.bind(sp);
    sp.speak=function(u){
      try{
        if(!S.voice&&!sp.__shForce){sp.cancel();return;}
        u.rate=S.rate;
      }catch(e){}
      return orig(u);
    };
    sp.__shCtl=true;
  }
  window.shRate=function(){return S.rate;};
  window.shRateStep=function(d){
    var r=Math.round((S.rate+d)*10)/10;
    if(r<0.5){r=0.5;}
    if(r>1.5){r=1.5;}
    S.rate=r;save();
    try{localStorage.setItem('voice_rate',String(r));}catch(e){}
    refresh();
  };
  var css='@keyframes shnone{to{opacity:1}}'+
  'html.sh_h_mic .sh_fab[data-k="mic"],html.sh_h_slow .sh_fab[data-k="slow"],html.sh_h_fast .sh_fab[data-k="fast"],html.sh_h_read .sh_fab[data-k="read"],html.sh_h_mute .sh_fab[data-k="mute"],html.sh_h_night .sh_fab[data-k="night"]{display:none !important}'+
  'html.sh_h_mascot #sh_mascot{display:none !important}'+
  'html.sh_h_tools #sh_tools_btn{display:none !important}'+
  'html.sh_t_contrast body{background:#000 !important;color:#ffff00 !important}'+
  'html.sh_t_contrast h1,html.sh_t_contrast #txt,html.sh_t_contrast #say,html.sh_t_contrast .row,html.sh_t_contrast #sum,html.sh_t_contrast .sub{color:#ffff00 !important}'+
  'html.sh_t_contrast .row,html.sh_t_contrast .sub,html.sh_t_contrast #sum{background:#000 !important;border:3px solid #ffff00 !important}'+
  'html.sh_t_contrast .btn{background:#ffff00 !important;color:#000 !important;border-color:#fff !important}'+
  'html.sh_t_light body{background:#f7f7f7 !important;color:#111 !important}'+
  'html.sh_t_light h1,html.sh_t_light #txt,html.sh_t_light #say{color:#111 !important}'+
  'html.sh_t_light .row,html.sh_t_light .sub,html.sh_t_light #sum{background:#fff !important;color:#111 !important;border:2px solid #cfcfcf !important}'+
  'html.sh_t_light .btn{background:#ffd400 !important;color:#000 !important}'+
  'html.sh_t_dark body{background:#1c2733 !important;color:#e3ebf3 !important}'+
  'html.sh_t_dark h1,html.sh_t_dark #txt,html.sh_t_dark #say{color:#e3ebf3 !important}'+
  'html.sh_t_dark .row,html.sh_t_dark .sub,html.sh_t_dark #sum{background:#243546 !important;color:#e3ebf3 !important}'+
  '.sh_panel{position:fixed;top:0;right:0;bottom:0;left:0;background:#081220;z-index:10000;color:#fff;padding:16px 12px 30px;overflow-y:auto;text-align:right;direction:rtl;font-family:inherit}'+
  '.sh_panel .sh_in{max-width:480px;margin:0 auto}'+
  '.sh_sec{font-size:1.15rem;font-weight:bold;margin:18px 0 6px;color:#ffd400}'+
  '.sh_row{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:8px 0;justify-content:center}'+
  '.sh_b{padding:12px 18px;font-size:1.05rem;font-weight:bold;border:3px solid #fff;border-radius:14px;background:#ffd400;color:#000;cursor:pointer;font-family:inherit}'+
  '.sh_val{font-size:1.1rem;min-width:64px;text-align:center;display:inline-block}'+
  '.sh_lbl{font-size:1.05rem}'+
  '.sh_theme{padding:10px 14px;font-size:1rem;border:3px solid #fff;border-radius:14px;background:#33475e;color:#fff;cursor:pointer;font-family:inherit}'+
  '.sh_theme.on{background:#00c853;color:#fff}'+
  '.sh_hide{display:flex;align-items:center;gap:10px;font-size:1.05rem;margin:6px 0;padding:8px 6px;border-bottom:1px solid #2b3c50}'+
  '.sh_hide input{width:24px;height:24px}'+
  '#sh_set_btn{position:static;width:44px;height:44px;border-radius:50%;border:3px solid #fff;background:#e8e8e8;color:#000;font-size:1.4rem;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)}';
  function injectCss(){
    var st=document.createElement('style');
    st.id='sh_ctl_css';st.textContent=css;
    (document.head||document.documentElement).appendChild(st);
  }
  var panel=null;
  function el(id){return document.getElementById(id);}
  function refresh(){
    if(!panel){return;}
    var v=el('sh_f_val'),r=el('sh_rate'),rv=el('sh_rate_val'),vb=el('sh_v_tog'),i,t;
    if(v){v.textContent=S.font+'%';}
    if(r){r.value=String(Math.round(S.rate*10));}
    if(rv){rv.textContent=S.rate.toFixed(1);}
    if(vb){vb.textContent=S.voice?'الصوت: يعمل':'الصوت: متوقف';vb.style.background=S.voice?'#00c853':'#ff8a80';}
    for(i=0;i<THEMES.length;i++){
      t=el('sh_th_'+THEMES[i][0]);
      if(t){t.className='sh_theme'+(S.theme===THEMES[i][0]?' on':'');}
    }
  }
  function build(){
    var h='<div class="sh_in"><div style="font-size:1.45rem;font-weight:bold;text-align:center">⚙️ التحكم في المنصة</div>';
    h+='<div class="sh_sec">حجم الخط</div><div class="sh_row"><button class="sh_b" id="sh_f_minus">أ-</button><span class="sh_val" id="sh_f_val">100%</span><button class="sh_b" id="sh_f_plus">أ+</button></div>';
    h+='<div class="sh_sec">الألوان</div><div class="sh_row" id="sh_themes"></div>';
    h+='<div class="sh_sec">الصوت</div><div class="sh_row"><button class="sh_b" id="sh_v_tog">الصوت: يعمل</button><button class="sh_b" id="sh_v_test">تجربة الصوت</button></div>';
    h+='<div class="sh_row"><span class="sh_lbl">سرعة الكلام</span><input id="sh_rate" type="range" min="5" max="15" step="1" style="width:55%"><span class="sh_val" id="sh_rate_val">0.9</span></div>';
    h+='<div class="sh_sec">إخفاء ما لا تحتاجه</div><div id="sh_hides"></div>';
    h+='<div class="sh_row" style="margin-top:22px"><button class="sh_b" id="sh_reset" style="background:#ff8a80">استعادة الإعدادات الأصلية</button><button class="sh_b" id="sh_close">إغلاق</button></div>';
    h+='</div>';
    return h;
  }
  function wire(){
    var i;
    var th=el('sh_themes');
    if(th){
      for(i=0;i<THEMES.length;i++){
        var b=document.createElement('button');
        b.className='sh_theme';b.id='sh_th_'+THEMES[i][0];b.textContent=THEMES[i][1];
        b.setAttribute('data-th',THEMES[i][0]);
        b.onclick=function(ev){S.theme=ev.currentTarget.getAttribute('data-th');save();applyTheme();refresh();};
        th.appendChild(b);
      }
    }
    var hd=el('sh_hides');
    if(hd){
      for(i=0;i<HIDE.length;i++){
        var lab=document.createElement('label');
        lab.className='sh_hide';
        lab.innerHTML='<input type="checkbox" data-h="'+HIDE[i][0]+'"><span>'+HIDE[i][1]+'</span>';
        hd.appendChild(lab);
      }
      var cbs=hd.getElementsByTagName('input');
      for(i=0;i<cbs.length;i++){
        cbs[i].checked=!!S.hide[cbs[i].getAttribute('data-h')];
        cbs[i].onchange=function(ev){
          var k=ev.currentTarget.getAttribute('data-h');
          if(ev.currentTarget.checked){S.hide[k]=1;}else{delete S.hide[k];}
          save();applyHide();
        };
      }
    }
    el('sh_f_minus').onclick=function(){S.font=Math.max(80,S.font-10);save();applyFont();refresh();};
    el('sh_f_plus').onclick=function(){S.font=Math.min(150,S.font+10);save();applyFont();refresh();};
    el('sh_v_tog').onclick=function(){S.voice=S.voice?0:1;save();refresh();};
    el('sh_v_test').onclick=function(){
      try{
        sp.__shForce=true;
        sp.cancel();
        var u=new SpeechSynthesisUtterance('هذا اختبار للصوت. سرعة الكلام الآن مناسبة.');
        u.lang='ar-EG';
        u.onend=function(){sp.__shForce=false;};
        sp.speak(u);
        setTimeout(function(){sp.__shForce=false;},4000);
      }catch(e){}
    };
    el('sh_rate').oninput=function(ev){S.rate=parseInt(ev.currentTarget.value,10)/10;save();try{localStorage.setItem('voice_rate',String(S.rate));}catch(e){}refresh();};
    el('sh_reset').onclick=function(){
      S={font:100,theme:'normal',voice:1,rate:0.9,hide:{}};
      try{localStorage.removeItem('voice_rate');}catch(e){}
      save();applyAll();refresh();
      var cbs=document.querySelectorAll('#sh_hides input');
      var j;for(j=0;j<cbs.length;j++){cbs[j].checked=false;}
    };
    el('sh_close').onclick=function(){closePanel();};
  }
  function closePanel(){
    if(panel&&panel.parentNode){panel.parentNode.removeChild(panel);}
    panel=null;
  }
  window.shOpenSettings=function(){
    if(panel){refresh();return;}
    panel=document.createElement('div');
    panel.className='sh_panel';panel.id='sh_panel';
    panel.innerHTML=build();
    document.body.appendChild(panel);
    wire();refresh();
  };
  function addBtn(){
    if(document.getElementById('sh_set_btn')){return;}
    var b=document.createElement('button');
    b.id='sh_set_btn';b.textContent='⚙️';b.title='التحكم في المنصة';
    b.onclick=window.shOpenSettings;
    (window.shDock?window.shDock():document.body).appendChild(b);
    if(window.shReflow){window.shReflow();}
  }
  function init(){
    load();applyAll();patchVoice();injectCss();addBtn();
  }
  if(document.body){init();}else{document.addEventListener('DOMContentLoaded',init);}
})();

/* A11Y: تحميل طبقة الإتاحة إن لم تكن محمّلة في الصفحة */
(function(){
  if(window.__shA11yLoader){return;}
  window.__shA11yLoader=true;
  var ss=document.getElementsByTagName('script');
  var i;
  for(i=0;i<ss.length;i++){
    if(ss[i].src&&ss[i].src.indexOf('a11y.js')>-1){return;}
  }
  try{
    var t=document.createElement('script');
    t.src='a11y.js';
    t.async=true;
    t.defer=true;
    t.onerror=function(){};
    (document.head||document.documentElement).appendChild(t);
  }catch(e){}
})();

/* SUHBA_SPOKEN_QUIZ_V3: same accessible voice-answer flow on every lesson quiz. */
(function(){
'use strict';
function init(){
 if(!Array.isArray(window.Q)||!document.getElementById('opts')||typeof window.pick!=='function')return;
 var enabled=false,rec=null,timer=null,epoch=0,locked=false;
 var msg=document.getElementById('msg'),mic=document.getElementById('mic');
 var info=document.createElement('p');info.id='sh_quiz_support';info.style.cssText='font-size:1.05rem;line-height:1.7';
 info.textContent='ابدأ الاختبار المنطوق لسماع السؤال والاختيارات ثم الإجابة بصوتك. قد تحتاج الإجابة بالصوت إلى الإنترنت وإذن الميكروفون. يمكنك دائمًا اختيار الإجابة باللمس أو لوحة المفاتيح. القراءة دون إنترنت تحتاج صوتًا عربيًا مثبتًا على جهازك.';
 document.getElementById('q').before(info);
 var go=document.createElement('button');go.className='btn mic';go.id='sh_spoken_start';go.textContent='▶ ابدأ الاختبار المنطوق';info.after(go);
 var stop=document.createElement('button');stop.className='btn';stop.id='sh_spoken_stop';stop.textContent='⏹ إيقاف الاستماع التلقائي';go.after(stop);
 function abort(){epoch++;clearTimeout(timer);if(rec){rec.onend=null;try{rec.abort();}catch(e){}rec=null;}try{if(typeof window.stopListen==='function')window.stopListen();}catch(e){}}
 function status(t){msg.textContent=t;}
 function norm(t){return String(t).toLowerCase().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[أإآ]/g,'ا').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();}
 function match(t){var s=norm(t),arr=window.cur||[];var aliases=[['1','واحد','واحدة','الاول','الاولى'],['2','اتنين','اثنين','اثنان','الثاني','الثانية','التاني'],['3','تلاتة','ثلاثة','الثالث','الثالثة','التالت']];
 if(/^[123]$/.test(s))return Number(s)-1;
 for(var k=0;k<arr.length;k++)if(s===norm(arr[k]))return k;
 var tokens=s.split(' '),hits=[];for(var n=0;n<Math.min(arr.length,3);n++)if(aliases[n].some(w=>tokens.includes(norm(w))))hits.push(n);
 if(hits.length===1)return hits[0];return -1;}
 window.match=match;
 function listen(){
  if(!enabled||window.done||locked)return;
  abort();
  if(!navigator.onLine){status('أنت دون اتصال. اختر الإجابة باللمس أو لوحة المفاتيح. الإجابة بالصوت قد تحتاج الإنترنت.');return;}
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){status('الإجابة بالصوت غير متاحة في هذا المتصفح. اختر الإجابة باللمس أو لوحة المفاتيح.');return;}
  var my=epoch,r=new SR();rec=r;r.lang='ar-EG';r.interimResults=false;r.maxAlternatives=3;
  status('🎤 أستمع إليك. قل رقم الاختيار: واحد، اثنان، أو ثلاثة.');
  r.onresult=function(e){if(my!==epoch)return;var found=-1;for(var j=0;j<e.results[0].length;j++){found=match(e.results[0][j].transcript);if(found>=0)break;}abort();if(found>=0)window.pick(found);else status('لم أفهم الإجابة. اضغط جاوب بصوتك للمحاولة، أو اختر الإجابة مباشرة.');};
  r.onerror=function(e){if(my!==epoch)return;abort();status(e.error==='not-allowed'?'لم يسمح المتصفح بالميكروفون. اسمح به من إعدادات الموقع، أو اختر الإجابة مباشرة.':'تعذر سماع الإجابة. قد تحتاج إلى الإنترنت. اضغط جاوب بصوتك للمحاولة أو اختر الإجابة مباشرة.');};
  r.onend=function(){if(my===epoch){rec=null;status('انتهى الاستماع. اضغط جاوب بصوتك للمحاولة أو اختر الإجابة مباشرة.');}};
  try{r.start();timer=setTimeout(function(){if(my===epoch){abort();status('لم تصل إجابة. اضغط جاوب بصوتك أو اختر الإجابة مباشرة.');}},15000);}catch(e){abort();status('تعذر بدء الميكروفون. اختر الإجابة مباشرة.');}
 }
 window.speak=function(){
  abort();locked=false;
  if(window.done)return;
  if(!enabled){status('اضغط ابدأ الاختبار المنطوق، أو اختر الإجابة مباشرة.');return;}
  var x=window.Q[window.i],t='السؤال '+(window.i+1)+'. '+x.q+'. ';
  (window.cur||[]).forEach(function(o,k){t+='الاختيار '+(k+1)+': '+o+'. ';});t+='قل رقم الاختيار.';
  status(t);var my=epoch,finished=false;
  function finish(){if(finished||my!==epoch)return;finished=true;clearTimeout(timer);timer=setTimeout(listen,450);}
  try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='ar-EG';u.onend=finish;u.onerror=function(){if(my===epoch){clearTimeout(timer);status('تعذرت القراءة الصوتية. اختر الإجابة مباشرة أو اضغط كرر السؤال.');}};speechSynthesis.speak(u);timer=setTimeout(function(){if(my===epoch&&!finished){speechSynthesis.cancel();status('لم يكتمل نطق السؤال. اضغط كرر السؤال أو اختر الإجابة مباشرة.');}},Math.max(20000,t.length*160));}catch(e){status('تعذرت القراءة الصوتية. اختر الإجابة مباشرة.');}
 };
 var oldPick=window.pick;
 window.pick=function(k){if(window.done||locked||!Number.isInteger(k)||k<0||k>=(window.cur||[]).length)return;locked=true;abort();document.querySelectorAll('#opts button').forEach(b=>b.disabled=true);
  // Keep the original scoring and saved progress. Its next-question callback must also run if TTS is muted or fails.
  var origSay=window.say;
  window.say=function(t,cb){var called=false;function once(){if(called)return;called=true;if(cb)cb();}if(!cb)return origSay(t);try{origSay(t,once);}catch(e){once();}setTimeout(once,Math.max(4000,t.length*110));};
  try{oldPick(k);}finally{window.say=origSay;}
 };
 go.onclick=function(){enabled=true;go.textContent='🔊 إعادة سماع السؤال';window.speak();};
 stop.onclick=function(){enabled=false;abort();speechSynthesis.cancel();status('توقف الاستماع التلقائي. لا يزال بإمكانك اختيار الإجابة مباشرة.');};
 mic.onclick=function(){if(window.done)return;enabled=true;speechSynthesis.cancel();listen();};
 document.getElementById('again').onclick=function(){if(!window.done){enabled=true;window.speak();}};
 window.addEventListener('pagehide',function(){enabled=false;abort();speechSynthesis.cancel();});
 document.addEventListener('visibilitychange',function(){if(document.hidden){abort();speechSynthesis.cancel();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
