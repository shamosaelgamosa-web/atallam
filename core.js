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
