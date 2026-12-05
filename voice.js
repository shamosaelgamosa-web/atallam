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
try{pick();speechSynthesis.onvoiceschanged=pick;}catch(e){}
var orig=speechSynthesis.speak.bind(speechSynthesis);
speechSynthesis.speak=function(u){
  try{
    if(/[\u0600-\u06FF]/.test(u.text)){
      u.lang='ar-EG';
      if(best){u.voice=best;}
      u.rate=0.9;
      u.pitch=1;
    }
  }catch(e){}
  orig(u);
};
})();
