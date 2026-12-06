/* Approved fixed recordings for lesson3quiz.html: parts merged into one bank. */
(function(){
 if(window.shRecordedCoverage){return;}
 var parts=["voice-lesson3quiz-1.js", "voice-lesson3quiz-2.js", "voice-lesson3quiz-3.js"],got=0;
 parts.forEach(function(f){
  var s=document.createElement('script');s.src=f;
  s.onload=function(){if(++got===parts.length){start();}};
  document.head.appendChild(s);
 });
 function start(){
  if(window.shRecordedCoverage){return;}
  var bank={};
  (window.SH_BANK_PARTS||[]).forEach(function(o){for(var k in o){bank[k]=o[k];}});
var s=window.speechSynthesis;var nativeSpeak=s.speak.bind(s);var nativeCancel=s.cancel.bind(s);var token=0,active=null;
function normal(t){return String(t||'').replace(/\s+/g,' ').trim();}
var keys=Object.keys(bank).sort(function(a,b){return b.length-a.length;});
function parts(text){text=normal(text);if(bank[text])return [text];var out=[];while(text){var key=keys.find(function(k){return text.startsWith(k);});if(!key)return null;out.push(key);text=text.slice(key.length).trim();}return out;}
s.cancel=function(){token++;if(active){active.pause();active=null;}return nativeCancel();};
s.speak=function(u){var p=parts(u.text);if(!p)return nativeSpeak(u);var ctl;try{ctl=JSON.parse(localStorage.getItem('sh_control')||'null');}catch(e){}if(ctl&&ctl.voice===0&&!s.__shForce)return;var my=token;
 function play(i){if(my!==token)return;if(i>=p.length){active=null;if(typeof u.onend==='function')u.onend(new Event('end'));return;}var a=new Audio(bank[p[i]]);active=a;window.shRecordedAudio=a;a.playbackRate=window.shRate?window.shRate():.9;a.onended=function(){play(i+1);};a.onerror=function(){if(my===token&&typeof u.onerror==='function')u.onerror(new Event('error'));};a.play().catch(function(){if(my===token)nativeSpeak(u);});}
 play(0);
};
window.shRecordedCoverage={count:keys.length,has:function(t){return !!parts(t);}};
window.addEventListener('pagehide',function(){s.cancel();});

 }
})();
