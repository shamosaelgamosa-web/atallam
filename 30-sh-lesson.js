/* sh-lesson.js — إضافات دروس: نزّل الدرس صوت (بدون نت) + كمّل من حيث وقفت */
(function(){
  "use strict";
  var MAP={
    "lesson.html":["audio/6-science-1-cell.mp3","الخلية"],
    "lesson2.html":["audio/11-science-2-body-cells.mp3","خلايا جسم الإنسان"],
    "lesson3.html":["audio/8-science-3-digestive.mp3","الجهاز الهضمي"],
    "lesson4.html":["audio/9-science-4-respiratory.mp3","الجهاز التنفسي"],
    "m1.html":["audio/12-math-1-fractions.mp3","الكسور"],
    "m2.html":["audio/13-math-2-integers.mp3","الأعداد الصحيحة"],
    "m3.html":["audio/14-math-3-ratio.mp3","النسبة والتناسب"],
    "m4.html":["audio/15-math-4-shapes.mp3","الأشكال الهندسية"],
    "a1.html":["audio/28-arabic-1-word-types.mp3","أقسام الكلام"],
    "a2.html":["audio/17-arabic-2-sentences.mp3","الجملة الاسمية والفعلية"],
    "a3.html":["audio/18-arabic-3-verbs.mp3","الفعل الماضي والمضارع والأمر"],
    "a4.html":["audio/29-arabic-4-pronouns.mp3","الضمائر وأسماء الإشارة"],
    "e1.html":["audio/20-english-1-greetings.mp3","التحية والتعارف"],
    "e2.html":["audio/21-english-2-colors-numbers.mp3","الألوان والأرقام"],
    "e3.html":["audio/22-english-3-family.mp3","أفراد العائلة"],
    "e4.html":["audio/23-english-4-daily-routine.mp3","الروتين اليومي"],
    "s1.html":["audio/24-social-1-directions.mp3","الاتجاهات الجغرافية"],
    "s2.html":["audio/25-social-2-nile.mp3","نهر النيل"],
    "s3.html":["audio/26-social-3-latitudes.mp3","خطوط الطول ودوائر العرض"],
    "s4.html":["audio/27-social-4-climate.mp3","المناخ في مصر"]
  };
  var page=(location.pathname.split("/").pop()||"").toLowerCase();
  var info=MAP[page];
  if(!info){return;}
  function speak(t){
    try{
      window.speechSynthesis.cancel();
      var u=new SpeechSynthesisUtterance(t);
      u.lang="ar-EG";
      window.speechSynthesis.speak(u);
    }catch(e){}
  }
  function makeAudioButton(){
    if(!info||document.getElementById("sh_audio")){return;}
    var a=document.createElement("a");
    a.id="sh_audio";
    a.className="btn";
    a.href=info[0];
    a.setAttribute("download","درس "+info[1]+".mp3");
    a.setAttribute("aria-label","تنزيل الدرس صوت ملف واحد يعمل بدون إنترنت");
    a.style.background="#4dd0e1";
    a.textContent="⬇️ نزّل الدرس صوت";
    a.addEventListener("click",function(){
      speak("بنزّل الدرس صوت. بعد ما يخلص، هتلاقيه في ملفاتك وتقدر تسمعه من غير نت.");
    });
    var start=null,btns=document.querySelectorAll("button,a");
    for(var i=0;i<btns.length;i++){
      var oc=btns[i].getAttribute("onclick")||"";
      if(oc.indexOf("start()")>-1){start=btns[i];break;}
    }
    if(start&&start.parentNode){start.parentNode.insertBefore(a,start.nextSibling);}
    else{document.body.appendChild(a);}
  }
  function ready(){
    makeAudioButton();
  }
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",ready);}
  else{ready();}
})();
