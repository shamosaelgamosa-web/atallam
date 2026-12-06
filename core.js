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
function bottomBars(){
  var maxH=0,i,els=document.querySelectorAll('body *'),r,s;
  for(i=0;i<els.length;i++){
    s=getComputedStyle(els[i]);
    if(s.position!=='fixed'||s.visibility==='hidden'||s.display==='none'){continue;}
    r=els[i].getBoundingClientRect();
    if(r.height<20){continue;}
    if(r.top>window.innerHeight*0.5&&r.bottom>=window.innerHeight-4&&r.height>maxH){maxH=r.height;}
  }
  return maxH;
}
function reflow(){
  var d=document.getElementById('sh_dock');
  var h=d?d.offsetHeight:0,bh=bottomBars();
  if(bh>h){h=bh;}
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
  window.addEventListener('load',function(){reflow();setTimeout(reflow,400);setTimeout(reflow,1500);});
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
  var x=window.Q[window.i],t=x.q+' ';
  (window.cur||[]).forEach(function(o,k){t+=['الاختيار الأول.','الاختيار الثاني.','الاختيار الثالث.'][k]+' '+o+' ';});t+='قل رقم الاختيار.';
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
 go.onclick=function(){enabled=true;go.textContent='🔊 إعادة سماع السؤال';setTimeout(window.speak,220);};
 stop.onclick=function(){enabled=false;abort();speechSynthesis.cancel();status('توقف الاستماع التلقائي. لا يزال بإمكانك اختيار الإجابة مباشرة.');};
 mic.onclick=function(){if(window.done)return;enabled=true;speechSynthesis.cancel();listen();};
 document.getElementById('again').onclick=function(){if(!window.done){enabled=true;setTimeout(window.speak,220);}};
 window.addEventListener('pagehide',function(){enabled=false;abort();speechSynthesis.cancel();});
 document.addEventListener('visibilitychange',function(){if(document.hidden){abort();speechSynthesis.cancel();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

/* SUHBA_RECORDED_WELCOME: approved fixed voice, including cached/offline entry. */
(function(){
var src='data:audio/mpeg;base64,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Gx8xBx+IoYykBs7ggEYOqzNbSq124u3r5q9wePT0ph2UXOWCdhcDxQHBUHUMQMY0WOC8THjZQGAOKuCSjYpHCgxILj8J6qbSqjrPK//7pNFztVUZX1VCgopI4GCK//NkxOgdcfI1kmGGna2KOWaGmzaXTFXwSbiKsGvhUAiolOtHSIFIg2LKeuWeDSodLAy4tqYxgK9pbW7//v2f/9Wo8v/7NuVVTEFNRVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NUxPUZyUY9tGpGGFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//M0xPgREHoxcDGQAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MUxO4AAAP8AAAAAFVVVVVVVVVVVVVV//MUxPQAAANIAAAAAFVVVVVVVVVVVVVV';
function init(){
 if(!/^(subjects\.html|index\.html)?$/.test(location.pathname.split('/').pop()||''))return;
 var a=new Audio(src);a.preload='auto';window.shWelcomeAudio=a;
 var b=document.createElement('button');b.id='sh_welcome_play';b.className='btn';b.textContent='🔊 استمع إلى الترحيب بالصوت الجديد';b.setAttribute('aria-label','استمع إلى الترحيب بالصوت الجديد');
 var h=document.querySelector('h1');if(h)h.after(b);else document.body.prepend(b);
 var once=false;
 function play(){try{speechSynthesis.cancel();}catch(e){}a.pause();a.currentTime=0;a.playbackRate=window.shRate?window.shRate():1;var p=a.play();if(p)p.then(function(){once=true;b.textContent='🔊 أعد سماع الترحيب';}).catch(function(){b.textContent='🔊 اضغط لسماع الترحيب بالصوت الجديد';});}
 b.onclick=play;
 a.onended=function(){b.textContent='🔊 أعد سماع الترحيب';};
 document.addEventListener('click',function(e){if(e.target.id==='sh_name_ok'){setTimeout(play,150);}},true);
 var st=document.createElement('button');st.className='btn';st.style.padding='12px';st.textContent='⏹ إيقاف الترحيب';st.onclick=function(){a.pause();};b.after(st);
 if(localStorage.getItem('sh_name'))play();
 window.addEventListener('pagehide',function(){a.pause();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape')a.pause();});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

(function(){if(location.pathname.endsWith('a1quiz.html')){var s=document.createElement('script');s.src='voice-a1.js';document.head.appendChild(s);}})();

/* Network-dependent accessibility features: show verified limits rather than promise offline speech. */
(function(){function init(){if(location.pathname.endsWith('readcam.html')){var note=document.createElement('p');note.id='sh_ocr_notice';note.setAttribute('role','note');note.style.cssText='font-size:1.1rem;line-height:1.8;padding:12px;border:2px solid #ffd400;margin:12px';note.textContent='قراءة الصور بالكاميرا تحتاج حاليًا إلى الإنترنت لتحميل محرك التعرف على الحروف. لا يُضمن عملها دون اتصال. تحويل النص المقروء إلى صوت يستخدم صوت الجهاز حاليًا، وليس الصوت الجديد المسجل.';document.querySelector('h1').after(note);window.addEventListener('offline',function(){document.getElementById('st').textContent='أنت دون اتصال. قراءة صورة جديدة غير مضمونة دون الإنترنت.';});} }
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();})();

/* OCR offline preparation: cache the exact pinned worker, WASM and language packs. */
(function(){
if(!location.pathname.endsWith('readcam.html'))return;
var urls=['https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js','https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js','https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/tesseract-core-lstm.wasm.js','https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/tesseract-core-lstm.wasm','https://cdn.jsdelivr.net/npm/@tesseract.js-data/ara/4.0.0_best_int/ara.traineddata.gz','https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'];
function init(){
var st=document.getElementById('st');var b=document.createElement('button');b.className='btn';b.id='sh_ocr_prepare';b.textContent='⬇ جهّز قراءة الصور دون إنترنت';document.querySelector('h1').after(b);
function patch(){if(!window.Tesseract||Tesseract.__shPinned)return;var orig=Tesseract.recognize;Tesseract.recognize=function(img,langs,opts){opts=Object.assign({},opts,{workerPath:urls[1],corePath:urls[2],cacheMethod:'write',workerBlobURL:true});return orig(img,langs,opts);};Tesseract.__shPinned=true;}
patch();
var note=document.getElementById('sh_ocr_notice');if(note&&localStorage.getItem('sh_ocr_ready')==='1')note.textContent='أدوات قراءة الصور محفوظة في هذا المتصفح. يتطلب التجهيز الأول الإنترنت، وقد تحتاج إلى إعادة التجهيز بعد مسح بيانات الموقع. نطق النص يستخدم صوت الجهاز حاليًا.';
b.onclick=async function(){b.disabled=true;st.textContent='يجري حفظ محرك القراءة واللغات. أبقِ الإنترنت متصلًا حتى تظهر رسالة النجاح.';
try{await navigator.serviceWorker.ready;var cache=await caches.open('suhba-extra-v2');for(var i=0;i<urls.length;i++){var r=await fetch(urls[i],{mode:'cors'});if(!r.ok)throw Error('download');await cache.put(urls[i],r);st.textContent='حفظ أدوات القراءة: '+(i+1)+' من '+urls.length;}
patch();var blank=document.createElement('canvas');blank.width=300;blank.height=120;var ctx=blank.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,300,120);await Tesseract.recognize(blank,'ara+eng');localStorage.setItem('sh_ocr_ready','1');st.textContent='تم تجهيز محرك قراءة الصور على هذا المتصفح. جرّب القراءة بعد فصل الإنترنت. نطق النص يستخدم صوت الجهاز.';var note=document.getElementById('sh_ocr_notice');if(note)note.textContent='تم تنزيل أدوات قراءة الصور على هذا المتصفح. يعمل التعرف محليًا بعد اكتمال الحفظ. قد يحذف المتصفح البيانات عند مسح التخزين. نطق النص يستخدم صوت الجهاز حاليًا.';
}catch(e){console.error('OCRPREP',e);st.textContent='لم يكتمل التجهيز. حافظ على اتصال الإنترنت وحاول مرة أخرى. لم نؤكد جاهزية القراءة دون اتصال.';}finally{b.disabled=false;}};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

;(function(){function q(){var m=0,i,els=document.querySelectorAll('body *');for(i=0;i<els.length;i++){var s=getComputedStyle(els[i]);if(s.position!=='fixed'||s.display==='none'||s.visibility==='hidden'){continue;}var b=els[i].getBoundingClientRect();if(b.height>=20&&b.top>window.innerHeight*0.5&&b.bottom>=window.innerHeight-4&&b.height>m){m=b.height;}}var d=document.getElementById('sh_dock');var h=Math.max(m,d?d.offsetHeight:0);document.body.style.paddingBottom=(h+16)+'px';}window.addEventListener('load',function(){q();setTimeout(q,400);setTimeout(q,1500);});window.addEventListener('resize',q);})();

;(function(){var p=location.pathname.split('/').pop();if(!/quiz2?\.html$/.test(p)){return;}var s=document.createElement('script');s.src='voice-'+p.replace('.html','')+'.js';document.head.appendChild(s);})();

;(function(){var p=location.pathname.split('/').pop();if(!/quiz2?\.html$/.test(p)){return;}var base='voice-'+p.replace('.html','')+'.js';var i=0;function next(){if(window.shRecordedCoverage||i>9){return;}var s=document.createElement('script');s.src=(i?i+'-':'')+base;i++;s.onerror=next;document.head.appendChild(s);}setTimeout(next,600);})();

/* SUHBA_WELCOME_SOLO: the recorded welcome is the only voice heard on entry.
   Device speech that would start on top of it is held back and played after it,
   so nothing is lost and nothing overlaps. */
(function(){
    if(!window.speechSynthesis){return;}
    var page=(location.pathname.split('/').pop()||'');
    var entry=(page===''||page==='index.html'||page==='subjects.html');
    var hasName=false;
    try{hasName=!!localStorage.getItem('sh_name');}catch(e){}

   var held=[];
    var origSpeak=speechSynthesis.speak.bind(speechSynthesis);

   function sayLater(text){
         try{
                 var u=new SpeechSynthesisUtterance(text);
                 u.lang='ar-EG';
                 origSpeak(u);
         }catch(e){}
   }
    function flush(){
          if(!held.length){return;}
          var q=held; held=[];
          q.forEach(function(t,i){ setTimeout(function(){ sayLater(t); }, i*50); });
    }
    function release(){ if(!window.shWelcomeSolo){return;} window.shWelcomeSolo=false; flush(); }

   /* Returning visitor: the recorded clip autoplays on this page, so hold device
       speech from parse time, before the daily question or any other automatic
       greeting can begin. */
   if(entry&&hasName){window.shWelcomeSolo=true;}

   speechSynthesis.speak=function(u){
         var t=(u&&typeof u.text==='string')?u.text:'';
         try{
                 if(window.shWelcomeSolo){ if(t){held.push(t);} return; }
                 /* First visit: the name greeting is replaced by the recorded welcome. */
           if(entry&&window.shWelcomeAudio&&/^\s*أهلا\s/.test(t)){return;}
         }catch(e){}
         return origSpeak(u);
   };

   /* If the clip never actually starts (autoplay blocked, or no saved name) the
       held speech is played within a couple of seconds, so nothing stays silent. */
   var deadline=setTimeout(function(){
         var a=window.shWelcomeAudio;
         if(!a||a.paused||a.ended||a.currentTime===0){release();}
   },2500);
    var watch=setInterval(function(){
          var a=window.shWelcomeAudio;
          if(!a){return;}
          if(!a.paused&&!a.ended&&a.currentTime>0){
                  window.shWelcomeSolo=true;
                  clearTimeout(deadline);
                  clearInterval(watch);
          }
    },200);
    setTimeout(function(){clearInterval(watch);},20000);

   ['ended','error','abort','pause'].forEach(function(ev){
         document.addEventListener(ev,function(e){
                 if(e.target&&e.target===window.shWelcomeAudio){release();}
         },true);
   });

   /* Her own touch takes over: the welcome stops so her speech plays alone. */
   document.addEventListener('pointerdown',function(){
         var a=window.shWelcomeAudio;
         if(a&&!a.paused&&!a.ended){try{a.pause();}catch(e){}}
         release();
   },true);
})();

/* SUHBA_BANK_MAP: the exact recorded-bank filename for each quiz page.
   No numeric probing: a page loads its own named file, or stays on device speech. */
;(function(){
    var MAP={
        a1quiz: 'voice-a1.js',
        a2quiz: 'voice-a2quiz.js',
        a3quiz: 'voice-a3quiz.js',
        a4quiz: 'voice-a4quiz.js',
        e1quiz: 'voice-e1quiz.js',
        e2quiz: 'voice-e2quiz.js',
        e3quiz: 'voice-e3quiz.js',
        e4quiz: 'voice-e4quiz.js',
        lesson3quiz: 'voice-lesson3quiz.js',
        lesson4quiz: 'voice-lesson4quiz.js',
        m1quiz: 'voice-m1quiz.js',
        m2quiz: 'voice-m2quiz.js',
        m3quiz: 'voice-m3quiz.js',
        m4quiz: 'voice-m4quiz.js',
        quiz: 'voice-quiz.js',
        quiz2: 'voice-quiz2.js',
        s1quiz: 'voice-s1quiz.js',
        s2quiz: 'voice-s2quiz.js',
        s3quiz: 'voice-s3quiz.js',
        s4quiz: 'voice-s4quiz.js'
    };
    var p=location.pathname.split('/').pop();
    if(!/quiz2?\.html$/.test(p)||window.shRecordedCoverage){return;}
    var file=MAP[p.replace('.html','')];
    if(!file){return;}
    var s=document.createElement('script');
    s.src=file;
    document.head.appendChild(s);
})();

/* SUHBA_WELCOME_SOLO_PLAY: the recorded welcome owns the voice whenever it starts,
   not only in the first seconds after the page loads. */
(function(){
    if(!window.speechSynthesis){return;}
    document.addEventListener('play',function(e){
          if(e.target&&e.target===window.shWelcomeAudio){
                  window.shWelcomeSolo=true;
                  try{speechSynthesis.cancel();}catch(x){}
          }
    },true);
    ['ended','error','abort','pause'].forEach(function(ev){
          document.addEventListener(ev,function(e){
                  if(e.target&&e.target===window.shWelcomeAudio){window.shWelcomeSolo=false;}
          },true);
    });
})();

  /* SUHBA_AUDIO_SAFE: the recorded welcome plays, and nothing can leave the page silent.
   1) the clip is served as a Blob URL, which plays more reliably than a large data URI;
   2) device speech is held only while the clip is actually playing, never longer;
   3) if the clip cannot start, the device voice says the welcome instead, so the
      button is never a dead click; the two never speak at the same time. */
(function(){
   var TXT='أهلا بيكي في منصة أتعلم وأسمع. اختاري الدرس اللي تحبي تسمعيه، واسمعي الشرح بصوتك المسجل.';
   var t0=Date.now(),started=false;
   function clip(){
       var a=window.shWelcomeAudio;
       return (a&&!a.paused&&!a.ended&&a.currentTime>0)?a:null;
   }
   function say(t){
       try{
            var u=new SpeechSynthesisUtterance(t);u.lang='ar-EG';
            var v=speechSynthesis.getVoices()||[];
            for(var i=0;i<v.length;i++){if((v[i].lang||'').toLowerCase().indexOf('ar')===0){u.voice=v[i];break;}}
            speechSynthesis.speak(u);
       }catch(e){}
   }
   window.shWelcomeFallback=function(){
       window.shWelcomeSolo=false;
       if(clip()){return;}
       say(TXT);
   };
   function toBlob(a){
       try{
            if(!a||a.__shStarted||!a.paused||a.currentTime>0||!/^data:/.test(a.src||'')){return;}
            var b64=a.src.split(',')[1],bin=atob(b64),u8=new Uint8Array(bin.length);
            for(var i=0;i<bin.length;i++){u8[i]=bin.charCodeAt(i);}
            a.src=URL.createObjectURL(new Blob([u8],{type:'audio/mpeg'}));
       }catch(e){}
   }
   var boot=setInterval(function(){
       var a=window.shWelcomeAudio;
       if(!a){return;}
       clearInterval(boot);toBlob(a);a.muted=false;
       try{a.volume=1;}catch(e){}
       ['playing','timeupdate'].forEach(function(ev){a.addEventListener(ev,function(){if(a.currentTime>0){started=true;}});});
   },200);
   /* selective suppression: only while the clip is really playing */
  var last=-1,still=0;
   setInterval(function(){
       var a=window.shWelcomeAudio,p=clip();
       if(p){window.shWelcomeSolo=true;started=true;}
       else if(window.shWelcomeSolo&&Date.now()-t0>3000){window.shWelcomeSolo=false;}
       if(!a||!p){last=-1;still=0;return;}
       if(Math.abs(a.currentTime-last)<0.01){still++;}else{still=0;}
       last=a.currentTime;
       if(still>=4){window.shWelcomeSolo=false;a.pause();}
   },300);
   function play(){
       var a=window.shWelcomeAudio,b=document.getElementById('sh_welcome_play');
       window.shWelcomeSolo=false;
       try{speechSynthesis.cancel();}catch(e){}
       if(!a){say(TXT);return;}
       toBlob(a);a.muted=false;
       try{a.volume=1;a.playbackRate=window.shRate?window.shRate():1;a.currentTime=0;}catch(e){}
       var guard=setTimeout(function(){
            var p=clip();
            if(!p&&!started){say(TXT);}
       },2600);
       function done(){started=true;clearTimeout(guard);window.shWelcomeSolo=true;if(b){b.textContent='🔊 أعد سماع الترحيب';}}
       function fail(){clearTimeout(guard);if(!clip()){say(TXT);}}
       try{var pr=a.play();if(pr&&pr.then){pr.then(done,fail);}else{done();}}catch(e){fail();}
   }
   var n=0,iv=setInterval(function(){
       var b=document.getElementById('sh_welcome_play');
       if(!b){if(++n>60){clearInterval(iv);}return;}
       clearInterval(iv);
       b.onclick=function(ev){if(ev){ev.preventDefault();}play();};
   },250);
})();

  /* SUHBA_BANK_FIX: the three banks whose real filenames carry a numeric prefix,
   so the map above cannot name them and the page would stay on device speech. */
(function(){
   var p=location.pathname.split("/").pop();
   var FIX={"a4quiz.html":"6-voice-a4quiz.js","e1quiz.html":"10-voice-e1quiz.js","e2quiz.html":"11-voice-e2quiz.js"};
   var f=FIX[p];
   if(!f){return;}
   var s=document.createElement("script");s.src=f;document.head.appendChild(s);
})();

/* SUHBA_A4_SUPP_LOAD: play the three recorded words the a4 bank is missing,
   using only the bank's own public has() and its existing handlers. */
(function(){
 var p=location.pathname.split('/').pop();
 if(p!=='a4quiz.html'){return;}
 var s=document.createElement('script');s.src='voice-a4-supp.js';document.head.appendChild(s);
 var iv=setInterval(function(){
  var supp=window.SH_A4_SUPP;
  if(!supp){return;}
  clearInterval(iv);
  var keys=Object.keys(supp).sort(function(a,b){return b.length-a.length;});
  var orig=speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak=function(u){
   var t=(u&&u.text)||'';
   var cov=window.shRecordedCoverage;
   if(!cov||!cov.has||cov.has(t)){return orig(u);}
   var segs=[],cur='',i=0;
   while(i<t.length){
    var hit=null;
    for(var k=0;k<keys.length;k++){if(t.slice(i).indexOf(keys[k])===0){hit=keys[k];break;}}
    if(hit){if(cur){segs.push({text:cur});cur='';}segs.push({clip:supp[hit]});i+=hit.length;}
    else{cur+=t[i];i++;}
   }
   if(cur){segs.push({text:cur});}
   var playable=segs.every(function(sg){return sg.clip||cov.has(sg.text);});
   if(!playable){return orig(u);}
   var n=0;
   function next(){
    if(n>=segs.length){if(typeof u.onend==='function'){try{u.onend(new Event('end'));}catch(e){}}return;}
    var sg=segs[n++];
    if(sg.clip){var a=new Audio(sg.clip);a.onended=next;a.onerror=next;a.play().catch(function(){next();});}
    else{var v=new SpeechSynthesisUtterance(sg.text);v.lang=u.lang||'ar-EG';v.rate=u.rate;v.onend=next;v.onerror=next;orig(v);}
   }
   next();
  };
 },150);
})();

/* SUHBA_WELCOME_AUTOSTART: the entry welcome greets every visit.
   No state is kept between loads, so a reload, a new tab or a return to this page
   all speak again, including a return from the back/forward cache. The only guard
   is this page instance's own flag, so two welcome clips can never play over each
   other. The clip's source is never swapped while it plays. If the browser refuses
   audio before a gesture, the first natural touch starts it. */
(function(){
 var p=location.pathname.split('/').pop()||'';
 if(!(p===''||p==='index.html'||p==='subjects.html')){return;}
 try{window.SH_WELCOME_VER='v4';}catch(e){}
 var started=false,cleaned=false;
 function speaking(){
  var a=window.shWelcomeAudio;
  return !!(a&&!a.paused&&a.currentTime>0);
 }
 var evs=['pointerdown','touchstart','click','keydown','scroll'];
 function off(){
  if(cleaned){return;}
  cleaned=true;
  evs.forEach(function(ev){document.removeEventListener(ev,on,true);});
 }
 function on(){attempt();}
 function attempt(force){
  var a=window.shWelcomeAudio;
  if(!a){return;}
  if(force){started=false;try{a.pause();a.currentTime=0;}catch(e){}}
  if(started||speaking()){started=true;off();return;}
  var pr=null;
  try{a.playbackRate=window.shRate?window.shRate():1;pr=a.play();}catch(e){return;}
  if(pr&&pr.then){
   pr.then(function(){started=true;off();},function(){});
  }
 }
 evs.forEach(function(ev){document.addEventListener(ev,on,true);});
 document.addEventListener('visibilitychange',function(){
  if(!document.hidden&&!started){attempt();}
 },false);
 window.addEventListener('pageshow',function(e){
  if(e.persisted){attempt(true);}
 },false);
 var tries=0,iv=setInterval(function(){
  if(window.shWelcomeAudio){clearInterval(iv);attempt();}
  else if(++tries>40){clearInterval(iv);}
 },150);
})();
/* SUHBA_QUIZ2_BANK: quiz2.html ends in "2.html", so the /quiz\.html$/ guard above never matches it. */
(function(){
   var p=location.pathname.split("/").pop();
   if(p!=="quiz2.html"||window.shRecordedCoverage){return;}
   var s=document.createElement("script");s.src="voice-quiz2.js";document.head.appendChild(s);
})();

  /* SUHBA_QUIZ2_BANK: quiz2.html ends in "2.html", so the /quiz\.html$/ guard above never matches it. */
(function(){
   var p=location.pathname.split("/").pop();
   if(p!=="quiz2.html"||window.shRecordedCoverage){return;}
   var s=document.createElement("script");s.src="voice-quiz2.js";document.head.appendChild(s);
})();

/* SUHBA_LESSON_CHAIN: a lesson reads itself to the end.
   Two paths to the next line, so a device voice that never reports an end
   cannot stall the lesson:
   1) the utterance's own end/error, and
   2) a watchdog per utterance, timed from the text length, that advances
      anyway if no end arrives, plus an idle check for a voice that speaks
      nothing at all. Whichever fires first wins; the other is cleared. */
(function(){
 var p=location.pathname.split('/').pop()||'';
 if(!/\.html$/.test(p)){return;}
 if(/quiz2?\.html$/.test(p)){return;}
 var gen=0;
 function L(){return window.lines;}
 function cur(){return (typeof window.i==='number')?window.i:0;}
 function expected(t){
  var n=String(t||'').length;
  var ms=n*130+1200;
  if(ms<2600){ms=2600;}
  if(ms>120000){ms=120000;}
  return ms;
 }
 window.shChainNext=function(myGen){
  var a=L();
  if(!a||!a.length){return;}
  if(cur()>=a.length-1){return;}
  if(typeof myGen==='number'&&myGen!==gen){return;}
  setTimeout(function(){
   if(typeof myGen==='number'&&myGen!==gen){return;}
   try{if(typeof window.next==='function'){window.next();}}catch(e){}
  },220);
 };
 var sp=window.speechSynthesis;
 if(sp&&sp.cancel&&!sp.__shCancel){
  var oc=sp.cancel.bind(sp);
  sp.__shCancel=true;
  sp.cancel=function(){gen++;try{return oc();}catch(e){}};
 }
 function arm(u){
  var a=L();
  if(!a||!a.length){return;}
  var isLine=(u.text===a[cur()]);
  var myGen=gen,settled=false,wd=null,idle=null;
  function settle(){
   if(settled){return false;}
   settled=true;
   if(wd){clearTimeout(wd);}
   if(idle){clearTimeout(idle);}
   return true;
  }
  function advance(){if(isLine){window.shChainNext(myGen);}}
  wd=setTimeout(function(){
   if(settled||myGen!==gen){return;}
   if(!settle()){return;}
   advance();
  },expected(u.text));
  idle=setTimeout(function(){
   if(settled||myGen!==gen){return;}
   var on=false;
   try{on=!!sp.speaking||!!sp.pending;}catch(e){on=false;}
   if(on){return;}
   if(!settle()){return;}
   advance();
  },1600);
  var pe=u.onend;
  u.onend=function(ev){
   settle();
   if(typeof pe==='function'){try{pe.call(this,ev);}catch(e){}}
   advance();
  };
  var pr=u.onerror;
  u.onerror=function(ev){
   settle();
   if(typeof pr==='function'){try{pr.call(this,ev);}catch(e){}}
   advance();
  };
 }
 if(sp&&sp.speak&&!sp.__shChain){
  var orig=sp.speak.bind(sp);
  sp.__shChain=true;
  sp.speak=function(u){
   try{arm(u);}catch(e){}
   return orig(u);
  };
 }
})();
