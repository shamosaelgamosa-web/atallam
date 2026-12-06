/* منصة أتعلم وأسمع — عامل الخدمة (Service Worker)
   يخزّن كل صفحات الموقع وملفاته، فتشتغل المنصة بالكامل بدون إنترنت بعد أول زيارة. */
var VERSION = 'v4';
var CACHE  = 'suhba-site-' + VERSION;
var RUNTIME = 'suhba-extra-' + VERSION;
var FRESH_MS = 180000; /* لو النسخة المخزّنة أحدث من ٣ دقائق نعرضها فورًا ونجددها في الخلفية */
var FALLBACK = 'subjects.html';

/* الصفحات والسكربتات والصور: تتخزن وقت التثبيت (حجمها صغير) */
var PRECACHE = [
  '41-e1.html',
  '42-e2.html',
  '43-e3.html',
  '44-e4.html',
  'a1.html',
  'a11y.js',
  'a1game.html',
  'a1quiz.html',
  'a2.html',
  'a2game.html',
  'a2quiz.html',
  'a3.html',
  'a3game.html',
  'a3quiz.html',
  'a4.html',
  'a4game.html',
  'a4quiz.html',
  'apple-touch-icon.png',
  'armuseum.html',
  'bookqr.html',
  'core.js',
  'e1.html',
  'e1game.html',
  'e1quiz.html',
  'e2.html',
  'e2game.html',
  'e2quiz.html',
  'e3.html',
  'e3game.html',
  'e3quiz.html',
  'e4.html',
  'e4game.html',
  'e4quiz.html',
  'game.html',
  'game2.html',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'index.html',
  'lesson.html',
  'lesson2.html',
  'lesson3.html',
  'lesson3game.html',
  'lesson3quiz.html',
  'lesson4.html',
  'lesson4game.html',
  'lesson4quiz.html',
  'm1.html',
  'm1game.html',
  'm1quiz.html',
  'm2.html',
  'm2game.html',
  'm2quiz.html',
  'm3.html',
  'm3game.html',
  'm3quiz.html',
  'm4.html',
  'm4game.html',
  'm4quiz.html',
  'manifest.json',
  'parent.html',
  'progress.html',
  'pwa.js',
  'quiz.html',
  'quiz2.html',
  'readcam.html',
  's1.html',
  's1game.html',
  's1quiz.html',
  's2.html',
  's2game.html',
  's2quiz.html',
  's3.html',
  's3game.html',
  's3quiz.html',
  's4.html',
  's4game.html',
  's4quiz.html',
  'sh-lesson.js',
  'start.html',
  'subjects.html',
  'sw.js',
  'voice.js'
];

/* ملفات الصوت: كبيرة، فتتخزن في الخلفية بعد ما الصفحة تفتح، وكل ملف يتخزن أول ما يتشغل */
var AUDIO = [
  'audio/11-science-2-body-cells.mp3',
  'audio/12-math-1-fractions.mp3',
  'audio/13-math-2-integers.mp3',
  'audio/14-math-3-ratio.mp3',
  'audio/15-math-4-shapes.mp3',
  'audio/17-arabic-2-sentences.mp3',
  'audio/18-arabic-3-verbs.mp3',
  'audio/20-english-1-greetings.mp3',
  'audio/21-english-2-colors-numbers.mp3',
  'audio/22-english-3-family.mp3',
  'audio/23-english-4-daily-routine.mp3',
  'audio/24-social-1-directions.mp3',
  'audio/25-social-2-nile.mp3',
  'audio/26-social-3-latitudes.mp3',
  'audio/27-social-4-climate.mp3',
  'audio/28-arabic-1-word-types.mp3',
  'audio/29-arabic-4-pronouns.mp3',
  'audio/6-science-1-cell.mp3',
  'audio/8-science-3-digestive.mp3',
  'audio/9-science-4-respiratory.mp3'
];

var OFFLINE_HTML = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1"><title>بدون إنترنت</title>' +
  '<style>body{margin:0;font-family:Arial,sans-serif;background:#1b2a41;color:#fff;text-align:center;padding:60px 20px}' +
  'h1{font-size:1.6rem}p{font-size:1.2rem;line-height:1.9}a{display:inline-block;margin-top:24px;padding:16px 28px;background:#ffd400;color:#000;' +
  'border-radius:20px;text-decoration:none;font-weight:bold;font-size:1.2rem}</style></head><body>' +
  '<h1>الصفحة مش محفوظة على الجهاز</h1><p>افتحي المنصة مرة واحدة والإنترنت شغال، وبعد كده كل الدروس هتشتغل من غيره.</p>' +
  '<a href="subjects.html">الرجوع للصفحة الرئيسية</a></body></html>';

/* ---------- التثبيت: تنزيل الصفحات والسكربتات والصور ---------- */
self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    var cache = await caches.open(CACHE);
    await Promise.all(PRECACHE.map(function (u) {
      return cache.add(new Request(u, {cache: 'reload'})).catch(function () {});
    }));
    /* اكتشاف إضافي: أي ملف بيستخدمه أي درس (صور، سكربتات) ولسه مش في القائمة */
    try {
      var pages = PRECACHE.filter(function (u) { return /\.html$/.test(u); });
      var scripts = PRECACHE.filter(function (u) { return /\.js$/.test(u); });
      var found = {};
      var i, m;
      for (i = 0; i < pages.length; i++) {
        var r = await cache.match(pages[i]);
        if (!r) continue;
        var t = await r.text();
        var re = /(?:src|href|data-src)\s*=\s*["']([^"'#?]+)["']/g;
        while ((m = re.exec(t)) !== null) found[m[1]] = 1;
      }
      for (i = 0; i < scripts.length; i++) {
        var r2 = await cache.match(scripts[i]);
        if (!r2) continue;
        var t2 = await r2.text();
        var re2 = /["']([A-Za-z0-9_\/.\-]+\.(?:png|jpe?g|webp|gif|svg|css|json))["']/g;
        while ((m = re2.exec(t2)) !== null) found[m[1]] = 1;
      }
      var list = Object.keys(found).filter(function (u) {
        if (/^(https?:|\/\/|data:|mailto:|tel:|javascript:)/i.test(u)) return false;
        if (/\.(html|mp3|m4a|wav|ogg)$/i.test(u)) return false;
        return true;
      });
      await Promise.all(list.map(function (u) {
        return cache.match(u).then(function (hit) {
          if (hit) return null;
          return cache.add(new Request(u, {cache: 'reload'})).catch(function () {});
        });
      }));
    } catch (err) {}
    await self.skipWaiting();
  })());
});

/* ---------- تخزين الصوت في الخلفية (ملف ملف، مايوقفش التثبيت) ---------- */
var warming = false;
async function warmAudio() {
  if (warming) return;
  warming = true;
  try {
    var cache = await caches.open(CACHE);
    for (var i = 0; i < AUDIO.length; i++) {
      var hit = await cache.match(AUDIO[i]);
      if (hit) continue;
      try { await cache.add(new Request(AUDIO[i], {cache: 'reload'})); } catch (err) {}
    }
  } catch (err) {}
  warming = false;
}

/* ---------- التفعيل: مسح النسخ القديمة ---------- */
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    var keys = await caches.keys();
    await Promise.all(keys.map(function (k) {
      if (k !== CACHE && k !== RUNTIME) return caches.delete(k);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'warm') {
    e.waitUntil(warmAudio());
  }
});

/* ---------- إضافة المانيفست وزر التثبيت لكل صفحة ---------- */
function inject(res) {
  return res.text().then(function (t) {
    if (t.indexOf('</head>') < 0) {
      var h0 = new Headers(res.headers); h0.delete('content-length');
      return new Response(t, {status: res.status, statusText: res.statusText, headers: h0});
    }
    var add = '';
    if (t.indexOf('rel="manifest"') < 0) add += '<link rel="manifest" href="manifest.json">';
    if (t.indexOf('name="theme-color"') < 0) add += '<meta name="theme-color" content="#1b2a41">';
    if (t.indexOf('apple-touch-icon') < 0) add += '<link rel="apple-touch-icon" href="apple-touch-icon.png">';
    if (t.indexOf('pwa.js') < 0) add += '<script src="pwa.js" defer></script>';
    if (!add) {
      var h1 = new Headers(res.headers); h1.delete('content-length');
      return new Response(t, {status: res.status, statusText: res.statusText, headers: h1});
    }
    var out = t.replace(/<\/head>/i, add + '</head>');
    var h = new Headers(res.headers); h.delete('content-length');
    return new Response(out, {status: res.status, statusText: res.statusText, headers: h});
  });
}

function store(cacheName, req, res) {
  if (!res) return;
  if (!(res.ok || res.type === 'opaque')) return;
  var copy = res.clone();
  caches.open(cacheName).then(function (c) { c.put(req, copy); }).catch(function () {});
}

/* ---------- جلب الصفحات ---------- */
async function page(req) {
  var cache = await caches.open(CACHE);
  var hit = await cache.match(req, {ignoreSearch: true});
  var age = 0;
  if (hit) {
    var d = Date.parse(hit.headers.get('date') || '');
    age = d ? (Date.now() - d) : FRESH_MS;
  }
  if (hit && age < FRESH_MS) {
    var bg = fetch(req).then(function (r) { store(CACHE, req, r); return r; }).catch(function () { return null; });
    return {res: await inject(hit), bg: bg};
  }
  try {
    var r = await fetch(req);
    if (r && r.ok) {
      store(CACHE, req, r.clone());
      return {res: await inject(r)};
    }
    if (hit) return {res: await inject(hit)};
    if (r) return {res: r};
  } catch (err) {}
  if (hit) return {res: await inject(hit)};
  var fb = await cache.match(FALLBACK, {ignoreSearch: true});
  if (fb) return {res: await inject(fb)};
  return {res: new Response(OFFLINE_HTML, {headers: {'Content-Type': 'text/html; charset=utf-8'}})};
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  /* ملفات خارجية (خطوط، مكتبات CDN): من الكاش أولًا وبعدين الشبكة */
  if (url.origin !== self.location.origin) {
    e.respondWith((async function () {
      var cache = await caches.open(RUNTIME);
      var hit = await cache.match(req);
      var net = fetch(req).then(function (r) { store(RUNTIME, req, r); return r; }).catch(function () { return null; });
      if (hit) return hit;
      var r = await net;
      return r || Response.error();
    })());
    return;
  }

  /* الصفحات */
  if (req.mode === 'navigate') {
    e.respondWith((async function () {
      var out = await page(req);
      if (out.bg) e.waitUntil(out.bg);
      e.waitUntil(warmAudio());
      return out.res;
    })());
    return;
  }

  /* core.js دائمًا من الشبكة أولًا حتى يوصل أحدث إصلاح فورًا، والباقي من الكاش فورًا */
  if (/\/core\.js$/.test(url.pathname)) {
    e.respondWith((async function () {
      var cache = await caches.open(CACHE);
      try {
        var r = await fetch(req, {cache: 'reload'});
        if (r && r.ok) { store(CACHE, req, r.clone()); return r; }
      } catch (err) {}
      var hit = await cache.match(req, {ignoreSearch: true});
      return hit || Response.error();
    })());
    return;
  }

  /* بقية الملفات (js/css/صور/صوت): من الكاش فورًا مع تحديث في الخلفية */
  e.respondWith((async function () {
    var cache = await caches.open(CACHE);
    var hit = await cache.match(req);
    var net = fetch(req).then(function (r) { store(CACHE, req, r); return r; }).catch(function () { return null; });
    if (hit) {
      e.waitUntil(net);
      return hit;
    }
    var r = await net;
    if (r) return r;
    var loose = await cache.match(req, {ignoreSearch: true});
    if (loose) return loose;
    var rc = await caches.open(RUNTIME);
    var extra = await rc.match(req);
    return extra || Response.error();
  })());
});
