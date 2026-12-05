(function(){
var best=null;
function pick(){
  var v=speechSynthesis.getVoices();
  var i,eg=null,ar=null;
  for(i=0;i<v.length;i++){
    var l=(v[i].lang||'').replace('_','-').toLowerCase();
    if(l==='ar-eg'&&!eg){eg=v[i];}
    if(l.indexOf('ar')===0&&!ar){ar=v[i];}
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
function mk(txt,fn,pos){
  var b=document.createElement('button');
  b.textContent=txt;
  b.style.cssText='position:fixed;bottom:12px;'+pos+';z-index:99;padding:12px 16px;font-size:1.1rem;font-weight:bold;border:3px solid #fff;border-radius:16px;background:#ff6d00;color:#fff';
  b.onclick=fn;
  document.body.appendChild(b);
}
function clickByWord(w){
  var els=document.querySelectorAll('button,a');
  var i;
  for(i=0;i<els.length;i++){
    var t=els[i].textContent;
    if(t.indexOf(w)>-1){els[i].click();return true;}
  }
  return false;
}
function listen(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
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
function slower(){var r=rate()-0.1;if(r<0.5){r=0.5;}localStorage.setItem('voice_rate',String(r));alert('السرعة '+r.toFixed(1));}
function faster(){var r=rate()+0.1;if(r>1.5){r=1.5;}localStorage.setItem('voice_rate',String(r));alert('السرعة '+r.toFixed(1));}
function init(){
  mk('🎤',listen,'left:12px');
  mk('🐢',slower,'left:70px');
  mk('🐇',faster,'left:128px');
}
if(document.body){init();}else{document.addEventListener('DOMContentLoaded',init);}
try{if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js');}}catch(e){}
})();
