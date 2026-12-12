/* NurseDose GH - service worker.
   Saves the app on the phone so it works without internet.
   Serves the saved copy straight away, then quietly updates it when online.
   Change VERSION with every push: a new VERSION is how open apps (including ones on a home screen)
   learn that an update is ready and refresh themselves (see js/pwa.js). */
var VERSION = 'nursedose-v34b';
var ASSETS = [
  './',
  'index.html',
  'manifest.json',
  'css/tokens.css', 'css/base.css', 'css/components.css', 'css/styles.css', 'css/layout.css',
  'js/mode.js',
  'js/config.js',
  'js/results.js', 'js/saved.js',
  'js/cloud.js',
  'js/units.js',
  'js/calculator.js',
  'js/iv.js', 'js/childdose.js', 'js/safedose.js', 'js/drip.js',
  'js/weight.js',
  'js/convert.js', 'js/reconstitute.js', 'js/dilute.js', 'js/syringe.js',
  'js/halflife.js', 'js/qkinds.js', 'js/drills.js',
  'js/grader.js',
  'js/examlogic.js',
  'js/share.js', 'js/reminder.js',
  'js/app.js',
  'js/mascot.js',
  'js/questions.js',
  'js/practice.js',
  'js/formulas.js',
  'js/ivscreen.js',
  'js/toolscreens.js', 'js/childscreen.js', 'js/finder.js', 'js/finderscreen.js', 'js/safescreen.js', 'js/reconstitutescreen.js', 'js/dilutescreen.js', 'js/labels.js', 'js/labelscreen.js',
  'js/exam.js',
  'js/lessons.js',
  'js/sources.js',
  'js/progress.js', 'js/home.js', 'js/savedscreen.js',
  'js/account.js',
  'js/me.js',
  'js/icons.js', 'js/menu.js', 'js/shell.js', 'js/discipline.js', 'js/search.js',
  'js/intro.js',
  'js/pwa.js',
  'data/formulas.json',
  'data/lessons.json',
  'data/sources.json',
  'data/questions/tablets.json',
  'data/questions/syrups.json',
  'data/questions/injections.json',
  'data/questions/weight.json',
  'data/questions/mgml.json',
  'data/questions/iv.json',
  'data/questions/child.json',
  'data/questions/recon.json',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png'
];

// Install: cache each file on its own, so one missing file cannot stop the update.
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return Promise.all(ASSETS.map(function (url) {
        return fetch(url, { cache: 'reload' }).then(function (res) {
          if (res && res.ok) return cache.put(url, res);
        }).catch(function () { /* skip this file; it is fetched again later */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// The page, scripts, styles and data: always try the internet first, so every file is
// the same version. The saved copy is used only when offline (or after 4 seconds).
// Icons and pictures: saved copy first.
function isAppFile(url, req) {
  return req.mode === 'navigate' || /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.slice(-1) === '/';
}
function fromNetwork(req) {
  return new Promise(function (resolve, reject) {
    var done = false;
    var timer = setTimeout(function () { if (!done) { done = true; reject(new Error('slow')); } }, 4000);
    fetch(req, { cache: 'no-cache' }).then(function (res) {
      if (done) return;
      done = true; clearTimeout(timer);
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(VERSION).then(function (cache) { cache.put(req, copy); });
      }
      resolve(res);
    }).catch(function (e) { if (!done) { done = true; clearTimeout(timer); reject(e); } });
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  var url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  if (isAppFile(url, req)) {
    event.respondWith(
      fromNetwork(req).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (cached) {
          if (cached) return cached;
          return req.mode === 'navigate' ? caches.match('index.html') : Response.error();
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (cached) {
      return cached || fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
        return res;
      });
    })
  );
});
