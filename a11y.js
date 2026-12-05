/* a11y.js - طبقة إتاحة للمكفوفين وضعاف البصر
   تُحمَّل من كل صفحات الموقع. لا تغيّر النص ولا الشكل الأصلي.
   المزايا: رابط تخطٍّ للمحتوى، عناوين وأسماء واضحة لكل زر ورابط،
   قراءة كل عنصر عند وصول التركيز إليه، تنقّل بلوحة المفاتيح وبالصوت،
   وصف بالكلام لكل صورة ولكل مشهد واقع معزز، وصوت يفرّق بين الصح والخطأ. */
(function () {
  'use strict';
  if (window.__a11yLoaded) { return; }
  window.__a11yLoaded = true;

  var LANG = 'ar-EG';
  var RATE = 0.95;

  /* ---------- أدوات ---------- */
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    if (attrs) { for (var k in attrs) { if (Object.prototype.hasOwnProperty.call(attrs, k)) { n.setAttribute(k, attrs[k]); } } }
    if (text) { n.textContent = text; }
    return n;
  }
  function store(key, val) {
    try {
      if (val === undefined) { return localStorage.getItem(key); }
      localStorage.setItem(key, val);
    } catch (e) {}
    return null;
  }
  function stripEmoji(s) {
    return (s || '').replace(/[\u2190-\u2BFF\uFE0F\u200D\u20E3\uE000-\uF8FF\uD800-\uDFFF]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function cleanName(s) {
    var t = stripEmoji(s);
    t = t.replace(/[+＋]/g, ' زائد ').replace(/\s+/g, ' ').trim();
    return t;
  }

  /* ---------- الأصوات: تمييز الصح من الخطأ ---------- */
  var actx = null;
  function audio() {
    try {
      if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); }
      if (actx.state === 'suspended') { actx.resume(); }
    } catch (e) { actx = null; }
    return actx;
  }
  function tone(freq, start, dur, type, gain) {
    var c = audio();
    if (!c) { return; }
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime + start);
    g.gain.exponentialRampToValueAtTime(gain || 0.22, c.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + start);
    o.stop(c.currentTime + start + dur + 0.02);
  }
  /* ok = نغمتان صاعدتان، no = نغمة منخفضة ممتدة */
  window.a11ySound = function (kind) {
    if (kind === 'no') {
      tone(196, 0, 0.28, 'square', 0.16);
      tone(147, 0.16, 0.34, 'square', 0.16);
    } else if (kind === 'tap') {
      tone(880, 0, 0.05, 'sine', 0.10);
    } else if (kind === 'done') {
      tone(523, 0, 0.12); tone(659, 0.12, 0.12); tone(784, 0.24, 0.20);
    } else {
      tone(659, 0, 0.12, 'sine', 0.20);
      tone(988, 0.11, 0.20, 'sine', 0.20);
    }
  };

  /* ---------- الكلام ---------- */
  var speakOn = store('a11y_speak') !== '0';
  function speak(text, opts) {
    if (!text) { return; }
    try {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(String(text));
        u.lang = LANG;
        u.rate = (opts && opts.rate) || RATE;
        if (opts && opts.interrupt === false) { u.rate = RATE; }
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }
  window.a11ySay = speak;

  /* ---------- الستايل ---------- */
  function style() {
    var s = el('style');
    s.textContent = [
      '.a11y-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}',
      '.a11y-skip{position:fixed;top:6px;right:6px;z-index:99999;background:#000;color:#ff0;border:3px solid #ff0;border-radius:12px;padding:10px 16px;font:bold 18px Arial,sans-serif;text-decoration:none;transform:translateY(-200%)}',
      '.a11y-skip:focus{transform:none}',
      '.a11y-bar{position:fixed;bottom:0;right:0;left:0;z-index:9998;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:8px;background:rgba(0,0,0,.82)}',
      '.a11y-bar button{font:bold 15px Arial,sans-serif;background:#000;color:#ff0;border:3px solid #ff0;border-radius:12px;padding:9px 13px;cursor:pointer}',
      '.a11y-bar button[aria-pressed="true"]{background:#ff0;color:#000}',
      ':focus{outline:4px solid #00e5ff!important;outline-offset:3px!important}',
      '.a11y-ar h2,.a11y-ar h3{margin:8px 0 4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------- أسماء واضحة للأزرار والروابط ---------- */
  var LABELS = {
    'أ+': 'تكبير الخط', 'أ-': 'تصغير الخط', 'أ+': 'تكبير الخط',
    '🌓 تباين': 'تبديل التباين العالي', 'تباين': 'تبديل التباين العالي',
    '🏠 الرئيسية': 'الرئيسية', '🏠 رجوع': 'رجوع', '🏠 رجوع للمواد': 'رجوع إلى صفحة المواد',
    '▶️ ابدأ': 'ابدأ الدرس', '🔁 كرر': 'أعد قراءة الجملة', '⏭️ التالي': 'الجملة التالية',
    '🧪 النشاط': 'النشاط العملي', '🛠️ طريقة العمل': 'طريقة العمل',
    '📋 التلخيص': 'تلخيص الدرس', '💡 هل تعلم؟': 'هل تعلم',
    '📝 التكليف': 'التكليف المنزلي', '🎮 العب': 'العب', '✅ الاختبار': 'اختبار الدرس',
    '📊 تقدمي': 'تقدمي', '📷 اقرأ لي': 'اقرأ لي', '🧊 الواقع المعزز': 'الواقع المعزز',
    '🔳 أكواد الكتاب': 'أكواد الكتاب', '📖 الكتاب المسموع': 'الكتاب المسموع',
    '🎤 الأوامر الصوتية': 'الأوامر الصوتية', '🔬 العلوم': 'مادة العلوم',
    '➗ الرياضيات': 'مادة الرياضيات', '📖 اللغة العربية': 'مادة اللغة العربية',
    '🔤 اللغة الإنجليزية': 'مادة اللغة الإنجليزية', '🌍 الدراسات الاجتماعية': 'مادة الدراسات الاجتماعية',
    '🔊 اسمع مرة أخرى': 'اسمع الشرح مرة أخرى', '↩ رجوع': 'رجوع',
    '🎯 نشاط': 'نشاط الدرس', '🔊 صوتي': 'الوضع الصوتي', '📖 الكتاب': 'الكتاب المسموع',
    '📷 كود الدرس': 'اقرأ كود الدرس', '🎤 أوامر': 'الأوامر الصوتية',
    '⭐ قيّم': 'قيّم التجربة', '📚 الدروس': 'قائمة الدروس', '✖ إغلاق': 'إغلاق',
    '▶️ تشغيل': 'تشغيل القراءة', '⏸️ إيقاف': 'إيقاف القراءة', '🐇 السرعة': 'تغيير سرعة القراءة',
    '📸 التقاط صورة': 'التقاط صورة بالكاميرا', '🔁 أعد القراءة': 'أعد قراءة النص',
    '👨‍👩‍👧 ولي الأمر والمعلم': 'ولي الأمر والمعلم', '✖': 'إغلاق',
    '🔊 الوضع الصوتي (للمكفوفين)': 'الوضع الصوتي للمكفوفين',
    '📷 اقرأ كود الدرس (من الكتاب)': 'اقرأ كود الدرس من الكتاب'
  };

  function labelFor(node) {
    var txt = (node.getAttribute('aria-label') || '').trim();
    if (txt) { return txt; }
    var raw = (node.textContent || '').replace(/\s+/g, ' ').trim();
    if (LABELS[raw]) { return LABELS[raw]; }
    var clean = cleanName(raw);
    if (!clean) { return ''; }
    if (clean.length <= 2 && node.tagName === 'BUTTON') { return 'زر ' + clean; }
    return clean;
  }

  function decorate(root) {
    var nodes = (root || document).querySelectorAll('button,a[href],input,select,textarea,[role="button"]');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.getAttribute('aria-hidden') === 'true') { continue; }
      if (n.tagName === 'INPUT' && n.type === 'file') {
        if (!n.getAttribute('aria-label')) { n.setAttribute('aria-label', 'اختيار صورة من الجهاز'); }
        continue;
      }
      var name = labelFor(n);
      if (name && !n.getAttribute('aria-label')) {
        n.setAttribute('aria-label', name);
      }
      if (n.tagName === 'BUTTON' && !n.getAttribute('type')) { n.setAttribute('type', 'button'); }
    }
    /* قوائم المواد: زر يفتح قسمًا */
    var tg = document.querySelectorAll('button[onclick*="tog("]');
    for (var j = 0; j < tg.length; j++) {
      var b = tg[j];
      var m = /tog\('([^']+)'/.exec(b.getAttribute('onclick') || '');
      if (m) {
        b.setAttribute('aria-controls', m[1]);
        var box = document.getElementById(m[1]);
        b.setAttribute('aria-expanded', box && box.style.display === 'block' ? 'true' : 'false');
      }
    }
  }

  /* ---------- العناصر الحيّة (تُقرأ عند تغيّرها) ---------- */
  function liveRegions() {
    var ids = ['say', 'st', 'msg', 'qrmsg', 'last', 'prog', 'out', 'btext', 'cp', 'ct', 'res'];
    for (var i = 0; i < ids.length; i++) {
      var n = document.getElementById(ids[i]);
      if (n && !n.getAttribute('aria-live')) {
        n.setAttribute('aria-live', 'polite');
        n.setAttribute('aria-atomic', 'true');
      }
    }
    var sum = document.getElementById('sum');
    if (sum) { sum.setAttribute('role', 'region'); sum.setAttribute('aria-label', 'تلخيص الدرس'); }
  }

  /* ---------- وصف الصور (الرموز الكبيرة) ---------- */
  var EMOJI = {
    '📖': 'صورة رمزية لكتاب مفتوح', '👋': 'صورة رمزية ليد تلوّح بالتحية',
    '🔬': 'صورة رمزية لمجهر', '🧫': 'صورة رمزية لطبق معمل',
    '🛡️': 'صورة رمزية لدرع الحماية', '💧': 'صورة رمزية لقطرة ماء',
    '🧠': 'صورة رمزية للمخ', '🌿': 'صورة رمزية لنبات أخضر',
    '❓': 'صورة رمزية لعلامة سؤال', '🏆': 'صورة رمزية لكأس الفوز',
    '🧪': 'صورة رمزية لأنبوبة اختبار', '🛠️': 'صورة رمزية لأدوات العمل',
    '📋': 'صورة رمزية للوحة تلخيص', '💡': 'صورة رمزية لمصباح فكرة',
    '📝': 'صورة رمزية لورقة تكليف', '🧭': 'صورة رمزية لبوصلة',
    '📚': 'صورة رمزية لكتب', '📊': 'صورة رمزية لمخطط تقدم', '📷': 'صورة رمزية لكاميرا',
    '➗': 'صورة رمزية لقسمة', '🔢': 'صورة رمزية لأرقام', '✍️': 'صورة رمزية ليد تكتب',
    '🎨': 'صورة رمزية لفرشاة ألوان', '🌊': 'صورة رمزية لموج ماء', '🌍': 'صورة رمزية للكرة الأرضية',
    '🧊': 'صورة رمزية لمكعب واقع معزز', '🔳': 'صورة رمزية لكود مربع', '🔤': 'صورة رمزية لحروف',
    '🧍': 'صورة رمزية لجسم إنسان'
  };
  function describePics() {
    var pics = document.querySelectorAll('#pic,#icon,.bigicon');
    for (var i = 0; i < pics.length; i++) {
      var p = pics[i];
      var t = (p.textContent || '').trim();
      var key = t.charAt(0);
      var d = EMOJI[t] || EMOJI[key];
      if (d) {
        p.setAttribute('role', 'img');
        p.setAttribute('aria-label', d);
      }
    }
  }

  /* ---------- قراءة عند التركيز ---------- */
  var lastSpokenNode = null, speakTimer = null;
  function onFocusIn(e) {
    if (!speakOn) { return; }
    var n = e.target;
    if (!n || !n.tagName) { return; }
    var role = (n.getAttribute('role') || '').toLowerCase();
    var tag = n.tagName.toLowerCase();
    if (tag !== 'button' && tag !== 'a' && tag !== 'input' && tag !== 'select' && tag !== 'textarea' && role !== 'button') { return; }
    var name = n.getAttribute('aria-label') || cleanName(n.textContent);
    if (!name) { return; }
    var kind = tag === 'a' ? 'رابط' : 'زر';
    if (n.getAttribute('aria-pressed') === 'true') { name += '، مفعّل'; }
    if (n.getAttribute('aria-expanded') === 'true') { name += '، مفتوح'; }
    if (n.getAttribute('aria-expanded') === 'false') { name += '، مغلق'; }
    var out = kind + ': ' + name;
    if (lastSpokenNode === n) { return; }
    lastSpokenNode = n;
    clearTimeout(speakTimer);
    speakTimer = setTimeout(function () { speak(out); }, 120);
  }

  /* ---------- تنقّل بلوحة المفاتيح ---------- */
  function focusables() {
    var all = document.querySelectorAll('button,a[href],input:not([type="hidden"]),select,textarea,[tabindex="0"]');
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var n = all[i];
      if (n.disabled) { continue; }
      if (n.getAttribute('aria-hidden') === 'true') { continue; }
      var st = window.getComputedStyle(n);
      if (st.display === 'none' || st.visibility === 'hidden') { continue; }
      if (n.closest('.a11y-sr')) { continue; }
      out.push(n);
    }
    return out;
  }
  function moveFocus(dir) {
    var list = focusables();
    if (!list.length) { return; }
    var i = list.indexOf(document.activeElement);
    var j = i < 0 ? 0 : i + dir;
    if (j < 0) { j = list.length - 1; }
    if (j >= list.length) { j = 0; }
    list[j].focus();
  }
  function onKey(e) {
    var t = e.target;
    var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (e.key === 'Escape') {
      try { window.speechSynthesis.cancel(); } catch (x) {}
      return;
    }
    if (typing) { return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); moveFocus(1); return; }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); moveFocus(-1); return; }
    if (e.key === 'Home') { e.preventDefault(); var f = focusables(); if (f[0]) { f[0].focus(); } return; }
    if (e.key === 'End') { e.preventDefault(); var g = focusables(); if (g.length) { g[g.length - 1].focus(); } return; }
  }

  /* ---------- صوت صح/خطأ من أي تغيّر في النصوص ---------- */
  var OKW = ['صحيح', 'أحسنت', 'احسنت', 'ممتاز', 'إجابة صحيحة', 'برافو', 'صح'];
  var NOW = ['خطأ', 'خطا', 'غلط', 'للأسف', 'حاول مرة أخرى', 'حاول تاني', 'غير صحيح'];
  function watchFeedback() {
    var mo = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var n = muts[i].target;
        if (!n || n.nodeType !== 1) { continue; }
        var t = (n.textContent || '').slice(0, 200);
        if (!t) { continue; }
        if (n.__a11yLast === t) { continue; }
        n.__a11yLast = t;
        var ok = false, no = false, k;
        for (k = 0; k < OKW.length; k++) { if (t.indexOf(OKW[k]) >= 0) { ok = true; } }
        for (k = 0; k < NOW.length; k++) { if (t.indexOf(NOW[k]) >= 0) { no = true; } }
        if (ok && !no) { window.a11ySound('ok'); }
        else if (no && !ok) { window.a11ySound('no'); }
      }
    });
    var targets = ['say', 'last', 'msg', 'qrmsg', 'st', 'prog', 'out'];
    for (var i = 0; i < targets.length; i++) {
      var n = document.getElementById(targets[i]);
      if (n) { mo.observe(n, { childList: true, characterData: true, subtree: true }); }
    }
    /* أزرار الاختيارات في الاختبارات */
    var ch = document.getElementById('ch');
    if (ch) {
      mo.observe(ch, { attributes: true, attributeFilter: ['class'], subtree: true });
      ch.addEventListener('click', function (ev) {
        var b = ev.target.closest('.choice');
        if (!b) { return; }
        setTimeout(function () {
          if (b.classList.contains('ok')) { window.a11ySound('ok'); }
          else if (b.classList.contains('no')) { window.a11ySound('no'); }
        }, 60);
      }, true);
    }
  }

  /* ---------- شريط أدوات الإتاحة ---------- */
  function toolbar() {
    var bar = el('div', { 'class': 'a11y-bar', role: 'toolbar', 'aria-label': 'أدوات الإتاحة' });
    var bRead = el('button', { type: 'button', 'aria-label': 'اقرأ محتوى الصفحة' }, '🔊 اقرأ الصفحة');
    bRead.onclick = function () { readPage(); };
    var bSpeak = el('button', { type: 'button', 'aria-pressed': speakOn ? 'true' : 'false', 'aria-label': 'القراءة عند التنقل بالتركيز' }, '🗣️ قراءة عند التنقل');
    bSpeak.onclick = function () {
      speakOn = !speakOn;
      store('a11y_speak', speakOn ? '1' : '0');
      bSpeak.setAttribute('aria-pressed', speakOn ? 'true' : 'false');
      speak(speakOn ? 'القراءة عند التنقل مُفعّلة' : 'القراءة عند التنقل مُتوقفة');
    };
    var bVoice = el('button', { type: 'button', 'aria-label': 'التنقل بالصوت' }, '🎤 التنقل بالصوت');
    bVoice.onclick = function () { voiceToggle(bVoice); };
    var bHelp = el('button', { type: 'button', 'aria-label': 'اختصارات لوحة المفاتيح' }, '⌨️ الاختصارات');
    bHelp.onclick = function () {
      speak('اختصارات لوحة المفاتيح: سهم أسفل أو يمين للعنصر التالي، سهم أعلى أو يسار للعنصر السابق، مفتاح المسافة أو الإدخال للتفعيل، مفتاح الهروب لإيقاف الصوت، ومفتاح التاب للتنقل العادي.');
    };
    bar.appendChild(bRead);
    bar.appendChild(bSpeak);
    bar.appendChild(bVoice);
    bar.appendChild(bHelp);
    document.body.appendChild(bar);
    document.body.style.paddingBottom = '72px';
  }

  function readPage() {
    var h = document.querySelector('h1');
    var parts = [];
    if (h) { parts.push(cleanName(h.textContent)); }
    else if (document.title) { parts.push(document.title); }
    var main = document.getElementById('txt') || document.getElementById('out') || document.getElementById('st') || document.getElementById('say');
    if (main && cleanName(main.textContent)) { parts.push(cleanName(main.textContent)); }
    var btns = document.querySelectorAll('button,a[href]');
    var names = [];
    for (var i = 0; i < btns.length && names.length < 12; i++) {
      if (btns[i].closest('.a11y-bar') || btns[i].closest('.a11y-sr')) { continue; }
      var nm = btns[i].getAttribute('aria-label');
      if (nm && names.indexOf(nm) < 0) { names.push(nm); }
    }
    if (names.length) { parts.push('الأزرار المتاحة: ' + names.join('، ')); }
    speak(parts.join('. '));
  }

  /* ---------- التنقل بالصوت ---------- */
  var recog = null;
  var CMDS = [
    { words: ['التالي', 'كمان', 'بعد'], act: function () { clickText(['التالي', 'التالى']); } },
    { words: ['السابق', 'رجوع', 'قبل'], act: function () { clickText(['رجوع', 'السابق']); } },
    { words: ['ابدأ', 'ابدا', 'تشغيل'], act: function () { clickText(['ابدأ', 'تشغيل']); } },
    { words: ['كرر', 'تاني', 'أعد'], act: function () { clickText(['كرر', 'أعد']); } },
    { words: ['اختبار', 'امتحان'], act: function () { clickText(['الاختبار', 'اختبار']); } },
    { words: ['تلخيص', 'ملخص'], act: function () { clickText(['التلخيص', 'ملخص']); } },
    { words: ['نشاط'], act: function () { clickText(['النشاط']); } },
    { words: ['تكليف', 'واجب'], act: function () { clickText(['التكليف']); } },
    { words: ['الرئيسية', 'المواد'], act: function () { clickText(['الرئيسية', 'رجوع للمواد']); } },
    { words: ['اقرأ', 'قراءة'], act: function () { readPage(); } },
    { words: ['توقف', 'اسكت', 'إيقاف'], act: function () { try { window.speechSynthesis.cancel(); } catch (e) {} } }
  ];
  function clickText(list) {
    var nodes = document.querySelectorAll('button,a[href]');
    for (var i = 0; i < nodes.length; i++) {
      var t = (nodes[i].textContent || '');
      for (var j = 0; j < list.length; j++) {
        if (t.indexOf(list[j]) >= 0) { nodes[i].click(); return true; }
      }
    }
    speak('لم أجد هذا الزر في الصفحة');
    return false;
  }
  function voiceToggle(btn) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      speak('التنقل بالصوت يحتاج متصفح كروم. يمكنك التنقل بلوحة المفاتيح أو باللمس.');
      return;
    }
    if (recog) {
      try { recog.stop(); } catch (e) {}
      recog = null;
      btn.setAttribute('aria-pressed', 'false');
      speak('التنقل بالصوت مُتوقف');
      return;
    }
    try {
      recog = new SR();
      recog.lang = 'ar-EG';
      recog.continuous = true;
      recog.interimResults = false;
      recog.onresult = function (ev) {
        var t = ev.results[ev.results.length - 1][0].transcript || '';
        window.a11ySound('tap');
        for (var i = 0; i < CMDS.length; i++) {
          for (var j = 0; j < CMDS[i].words.length; j++) {
            if (t.indexOf(CMDS[i].words[j]) >= 0) { CMDS[i].act(); return; }
          }
        }
      };
      recog.onerror = function () {
        speak('لم أسمع الأمر. جرّب مرة أخرى.');
      };
      recog.onend = function () {
        if (recog) { try { recog.start(); } catch (e) {} }
      };
      recog.start();
      btn.setAttribute('aria-pressed', 'true');
      speak('التنقل بالصوت مُفعّل. قل: التالي، السابق، ابدأ، كرر، اختبار، تلخيص، أو اقرأ.');
    } catch (e) {
      speak('تعذّر تشغيل الميكروفون.');
    }
  }

  /* ---------- صفحة الواقع المعزز: وصف كل مشهد ---------- */
  function arPanel() {
    if (!/armuseum/i.test(location.pathname)) { return; }
    var sec = el('section', { 'class': 'a11y-sr a11y-ar', id: 'a11y-ar', 'aria-label': 'وصف مشاهد الواقع المعزز' });
    document.body.appendChild(sec);
    var lastKey = '';
    function rebuild() {
      var LS = window.LESSONS;
      if (!LS || !LS.length) { return; }
      var cur = typeof window.curLesson === 'number' ? window.curLesson : 0;
      var key = cur + '|' + LS.length;
      if (key === lastKey) { return; }
      lastKey = key;
      var L = LS[cur];
      if (!L) { return; }
      var html = '';
      sec.innerHTML = '';
      sec.appendChild(el('h2', null, 'الدرس: ' + cleanName(L.t)));
      sec.appendChild(el('p', null, cleanName(L.hint || '')));
      var items = L.e || [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        var b = el('button', { type: 'button', 'aria-label': 'اسمع عن ' + cleanName(it[0]) }, '🔊 ' + cleanName(it[0]));
        (function (idx, line, name) {
          b.onclick = function () {
            try { if (typeof window.focus === 'function' && window.focus.length === 1) { window.focus(idx); } } catch (e) {}
            speak(name + '. ' + line);
          };
        })(i, cleanName(it[1]), cleanName(it[0]));
        sec.appendChild(b);
      }
      var sel = el('div', null, '');
      sel.appendChild(el('h3', null, 'كل دروس الواقع المعزز'));
      for (var k = 0; k < LS.length; k++) {
        (function (idx, name) {
          var lb = el('button', { type: 'button', 'aria-label': 'افتح درس ' + name }, '▶ ' + name);
          lb.onclick = function () {
            try { if (typeof window.begin === 'function') { window.begin(idx); } } catch (e) {}
            setTimeout(rebuild, 900);
            speak('فتحت درس ' + name);
          };
          sel.appendChild(lb);
        })(k, cleanName(LS[k].t));
      }
      sec.appendChild(sel);
    }
    rebuild();
    setInterval(rebuild, 1500);
  }

  /* ---------- التهيئة ---------- */
  function init() {
    style();
    var body = document.body;
    if (!body) { return; }

    /* رابط التخطي */
    var target = document.querySelector('h1') || document.querySelector('#txt') || body.firstElementChild;
    if (target && !target.id) { target.id = 'a11y-main'; }
    var skip = el('a', { 'class': 'a11y-skip', href: '#' + (target && target.id ? target.id : 'a11y-main') }, 'تخطَّ إلى المحتوى');
    body.insertBefore(skip, body.firstChild);
    if (target) { target.setAttribute('tabindex', '-1'); }

    /* عنوان رئيسي دائمًا */
    if (!document.querySelector('h1')) {
      var h1 = el('h1', { 'class': 'a11y-sr' }, document.title || 'صفحة');
      body.insertBefore(h1, body.firstChild);
    }
    /* منطقة المحتوى الرئيسية */
    if (!document.querySelector('[role="main"],main')) {
      var hh = document.querySelector('h1');
      var wrap = hh ? hh.parentNode : body;
      wrap.setAttribute('role', 'main');
      wrap.setAttribute('aria-label', 'المحتوى الرئيسي');
    }

    decorate(document);
    liveRegions();
    describePics();
    toolbar();
    arPanel();
    watchFeedback();

    document.addEventListener('focusin', onFocusIn, true);
    document.addEventListener('keydown', onKey, true);
    /* أي نقرة تُفعّل الصوت (سياسة المتصفح) */
    document.addEventListener('click', function () { audio(); }, { once: true });
    document.addEventListener('touchstart', function () { audio(); }, { once: true });

    /* تحديث الوصف والأسماء بعد أي تغيير في الصفحة */
    var mo = new MutationObserver(function () {
      decorate(document);
      describePics();
      liveRegions();
    });
    mo.observe(body, { childList: true, subtree: true });

    /* رسالة ترحيب قصيرة للقارئ */
    window.a11yAnnounce = function (t) { speak(t); };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
