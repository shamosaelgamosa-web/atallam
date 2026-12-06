/* منصة أتعلم وأسمع — تسجيل عامل الخدمة وزر التثبيت على الشاشة الرئيسية */
(function () {
  if (window.__shPwaLoaded) return;
  window.__shPwaLoaded = 1;

  var standalone = false;
  try {
    standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  } catch (e) {}

  /* ١) تسجيل عامل الخدمة */
  try {
    if ('serviceWorker' in navigator) {
      var reg = function () {
        navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(function () {});
      };
      if (document.readyState === 'complete') reg();
      else window.addEventListener('load', reg);
    }
  } catch (e) {}

  /* ٢) وسوم المانيفست — لو الصفحة مش متحقونة من عامل الخدمة */
  try {
    var head = document.head || document.getElementsByTagName('head')[0];
    if (head) {
      if (!document.querySelector('link[rel="manifest"]')) {
        var l = document.createElement('link');
        l.rel = 'manifest'; l.href = 'manifest.json';
        head.appendChild(l);
      }
      if (!document.querySelector('meta[name="theme-color"]')) {
        var m = document.createElement('meta');
        m.name = 'theme-color'; m.content = '#1b2a41';
        head.appendChild(m);
      }
      if (!document.querySelector('link[rel="apple-touch-icon"]')) {
        var a = document.createElement('link');
        a.rel = 'apple-touch-icon'; a.href = 'apple-touch-icon.png';
        head.appendChild(a);
      }
      if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
        var c = document.createElement('meta');
        c.name = 'apple-mobile-web-app-capable'; c.content = 'yes';
        head.appendChild(c);
        var s = document.createElement('meta');
        s.name = 'apple-mobile-web-app-status-bar-style'; s.content = 'black-translucent';
        head.appendChild(s);
        var t = document.createElement('meta');
        t.name = 'apple-mobile-web-app-title'; t.content = 'أتعلم وأسمع';
        head.appendChild(t);
      }
    }
  } catch (e) {}

  /* ٣) زر التثبيت */
  var deferred = null;
  var btn = null;

  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  function makeBtn() {
    if (btn || !document.body) return;
    btn = document.createElement('button');
    btn.id = 'sh_install_btn';
    btn.type = 'button';
    btn.textContent = '📲';
    btn.title = 'تثبيت المنصة على الشاشة الرئيسية';
    btn.setAttribute('aria-label', 'تثبيت المنصة على الشاشة الرئيسية');
    btn.style.cssText = 'position:fixed;right:10px;bottom:70px;z-index:901;width:52px;height:52px;' +
      'border-radius:50%;border:3px solid #fff;background:#00c853;color:#000;font-size:1.3rem;' +
      'cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)';
    btn.onclick = function () { window.shInstallApp(); };
    document.body.appendChild(btn);
  }

  function hideBtn() {
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    btn = null;
  }

  function panel(html) {
    var old = document.getElementById('sh_install_panel');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var d = document.createElement('div');
    d.id = 'sh_install_panel';
    d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:10001;background:#081220;color:#fff;' +
      'padding:22px 18px 26px;text-align:right;direction:rtl;font-family:Arial,sans-serif;' +
      'font-size:1.15rem;line-height:1.9;border-top:4px solid #ffd400;border-radius:18px 18px 0 0';
    d.innerHTML = html +
      '<button id="sh_install_close" style="display:block;width:100%;margin-top:18px;padding:16px;' +
      'font-size:1.15rem;font-weight:bold;border:0;border-radius:16px;background:#ffd400;color:#000">تمام</button>';
    document.body.appendChild(d);
    var c = document.getElementById('sh_install_close');
    if (c) c.onclick = function () { if (d.parentNode) d.parentNode.removeChild(d); };
  }

  window.shInstallApp = function () {
    if (deferred) {
      deferred.prompt();
      var p = deferred;
      deferred = null;
      p.userChoice.then(function (res) {
        if (res && res.outcome === 'accepted') { hideBtn(); }
      }).catch(function () {});
      return;
    }
    if (standalone) {
      panel('<div style="font-size:1.25rem;font-weight:bold;margin-bottom:8px">المنصة مثبتة بالفعل ✅</div>' +
        '<div>افتحيها من أيقونة «أتعلم وأسمع» على شاشتك، وهي شغالة بدون إنترنت.</div>');
      return;
    }
    if (isIOS()) {
      panel('<div style="font-size:1.25rem;font-weight:bold;margin-bottom:8px">تثبيت المنصة على الآيفون</div>' +
        '<div>١. اضغطي زر المشاركة <span style="font-size:1.4rem">⬆️</span> أسفل شاشة سافاري.<br>' +
        '٢. اختاري «إضافة إلى الشاشة الرئيسية».<br>' +
        '٣. اضغطي «إضافة».</div>' +
        '<div style="margin-top:10px;opacity:.85">بعد كده هتلاقي أيقونة «أتعلم وأسمع» على شاشتك، وتفتح بدون إنترنت.</div>');
      return;
    }
    panel('<div style="font-size:1.25rem;font-weight:bold;margin-bottom:8px">تثبيت المنصة</div>' +
      '<div>من قائمة المتصفح (⋮) اختاري «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</div>' +
      '<div style="margin-top:10px;opacity:.85">لو مش لاقية الخيار، افتحي المنصة من كروم وجربي تاني.</div>');
  };

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    if (!standalone) makeBtn();
  });

  window.addEventListener('appinstalled', function () {
    deferred = null;
    hideBtn();
  });

  /* زر التثبيت بيظهر بعد تحميل الصفحة؛ على الآيفون من غير الحدث بنعرضه لو مش مثبتة */
  function init() {
    if (standalone) return;
    if (deferred) { makeBtn(); return; }
    if (isIOS()) makeBtn();
  }
  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);

  /* بعد أول زيارة بنسأل المتصفح لو التطبيق متثبت */
  try {
    if (window.matchMedia('(display-mode: standalone)').matches) hideBtn();
  } catch (e) {}
})();

/* SUHBA_NAME_FIELD: the name is asked with a small inline field on the entry page,
   never with a blocking question card. Saving it greets the student by name. */
(function(){
 var p=location.pathname.split('/').pop()||'';
 if(!(p===''||p==='index.html'||p==='subjects.html')){return;}
 function name(){var n='';try{n=localStorage.getItem('sh_name')||'';}catch(e){n='';}return n;}
 function greet(n){
  var old=document.getElementById('sh_entry_name');
  if(old&&old.parentNode){old.parentNode.removeChild(old);}
  var h=document.querySelector('h1');
  if(!h||n===''){return;}
  var d=document.createElement('div');
  d.id='sh_entry_name';d.setAttribute('role','status');
  d.style.cssText='font-size:1.3rem;margin:10px 0;font-weight:bold';
  d.textContent='أهلا '+n;
  h.after(d);
 }
 function dropQuestion(){
  var inp=document.getElementById('sh_name_in');
  if(!inp){return;}
  var box=inp.parentNode;
  if(box&&box.parentNode){box.parentNode.removeChild(box);}
 }
 function field(){
  if(name()!==''||document.getElementById('sh_name_field')){return;}
  var h=document.querySelector('h1');
  if(!h){return;}
  var c=document.createElement('div');
  c.id='sh_name_field';
  c.setAttribute('dir','rtl');
  c.style.cssText='margin:14px 0;padding:16px;border:3px solid #ffd400;border-radius:16px;background:#fffbe6;text-align:center;font-family:inherit';
  var title=document.createElement('div');
  title.style.cssText='font-size:1.15rem;margin-bottom:10px;color:#1b2a41';
  title.textContent='اكتب اسمك هنا';
  var inp=document.createElement('input');
  inp.id='sh_name_field_in';inp.type='text';inp.setAttribute('autocomplete','name');
  inp.style.cssText='font-size:1.2rem;padding:12px;border-radius:14px;border:3px solid #1b2a41;width:80%;max-width:320px;text-align:center;font-family:inherit';
  var b=document.createElement('button');
  b.id='sh_name_field_ok';b.className='btn';
  b.textContent='احفظ الاسم';
  b.style.cssText='margin-top:12px;padding:12px 26px;font-size:1.05rem;border-radius:14px;border:3px solid #fff;background:#ffd400;color:#000;font-weight:bold;font-family:inherit';
  c.appendChild(title);c.appendChild(inp);c.appendChild(b);
  h.after(c);
  function save(){
   var v=(inp.value||'').trim();
   if(v===''){return;}
   try{localStorage.setItem('sh_name',v);}catch(e){}
   if(c.parentNode){c.parentNode.removeChild(c);}
   greet(v);
  }
  b.onclick=save;
  inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();save();}});
 }
 function start(){
  dropQuestion();
  if(name()!==''){greet(name());}
  else{field();}
 }
 var tries=0,iv=setInterval(function(){
  if(document.body){start();}
  if(document.getElementById('sh_name_field')||name()!==''){clearInterval(iv);}
  else if(++tries>40){clearInterval(iv);}
 },200);
 setTimeout(dropQuestion,1200);
 setTimeout(dropQuestion,3000);
})();

/* SUHBA_NAME_FIELD: the name is asked with a small inline field on the entry page,
   never with a blocking question card. Saving it greets the student by name. */
(function(){
   var p=location.pathname.split('/').pop()||'';
   if(!(p===''||p==='index.html'||p==='subjects.html')){return;}
   function name(){var n='';try{n=localStorage.getItem('sh_name')||'';}catch(e){n='';}return n;}
   function greet(n){
       var old=document.getElementById('sh_entry_name');
       if(old&&old.parentNode){old.parentNode.removeChild(old);}
       var h=document.querySelector('h1');
       if(!h||n===''){return;}
       var d=document.createElement('div');
       d.id='sh_entry_name';d.setAttribute('role','status');
       d.style.cssText='font-size:1.3rem;margin:10px 0;font-weight:bold';
       d.textContent='أهلا '+n;
       h.after(d);
   }
   function dropQuestion(){
       var inp=document.getElementById('sh_name_in');
       if(!inp){return;}
       var box=inp.parentNode;
       if(box&&box.parentNode)
