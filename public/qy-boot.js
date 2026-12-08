/* ==========================================================================
   青云求职 · Post-Hydration Enhancement Loader
   Loaded with <script src="/qy-boot.js" async> so React 19 hydrateRoot skips
   this tag cleanly (zero React #418 mismatch) and all DOM enhancements wait
   until React hydration + Suspense streaming finish completely.
   ========================================================================== */
(function () {
  if (typeof window === 'undefined' || window.__qyBootStarted) return;
  window.__qyBootStarted = true;

  var SCRIPTS = [
    '/qy-theme-runtime.js',
    '/qy-motion.js',
    '/qy-bank-questions.js',
    '/qy-exam-center.js',
    '/qy-bank-exam.js',
    '/qy-course-workspace.js',
    '/qy-user-workspace.js',
    '/qy-course-showcase.js',
    '/qy-assessment-icons.js',
    '/qy-news-hub.js',
    '/qy-support-widget.js',
  ];

  function hasReactFiber(node) {
    if (!node) return false;
    var keys = Object.keys(node);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].indexOf('__reactFiber$') === 0 || keys[i].indexOf('__reactContainer$') === 0) {
        return true;
      }
    }
    return false;
  }

  function hasPendingSuspense() {
    var main = document.querySelector('main');
    if (!main) return false;
    if (main.querySelector('template[id^="B:"]')) return true;
    if (main.querySelector('[aria-busy="true"]')) return true;
    return false;
  }

  function isAppHydrationComplete() {
    if (document.readyState !== 'complete') return false;
    if (hasPendingSuspense()) return false;

    var main = document.querySelector('main');
    var header = document.querySelector('header');
    var footer = document.querySelector('footer');

    // Verify fiber is attached inside actual hydrated subtrees (not just document root)
    var mainReady = false;
    if (main) {
      if (hasReactFiber(main)) {
        mainReady = true;
      } else {
        for (var i = 0; i < main.children.length; i++) {
          if (hasReactFiber(main.children[i])) {
            mainReady = true;
            break;
          }
        }
      }
    }
    var chromeReady = hasReactFiber(header) || hasReactFiber(footer) || hasReactFiber(document.body);
    return mainReady && chromeReady;
  }

  function loadScriptsSequentially(index) {
    if (index >= SCRIPTS.length) return;
    var src = SCRIPTS[index];
    if (document.querySelector('script[src="' + src + '"]')) {
      loadScriptsSequentially(index + 1);
      return;
    }
    var s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = function () {
      loadScriptsSequentially(index + 1);
    };
    s.onerror = function () {
      loadScriptsSequentially(index + 1);
    };
    (document.head || document.documentElement).appendChild(s);
  }

  var launched = false;
  function launch() {
    if (launched) return;
    launched = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        setTimeout(function () {
          loadScriptsSequentially(0);
        }, 120);
      });
    });
  }

  var pollCount = 0;
  var loadTimestamp = 0;
  function poll() {
    if (launched) return;
    if (isAppHydrationComplete()) {
      launch();
      return;
    }
    if (document.readyState === 'complete') {
      if (!loadTimestamp) loadTimestamp = Date.now();
      // Fallback: if page is static/non-React or Suspense never resolves, launch safely after 3.8s
      if (Date.now() - loadTimestamp >= 3800) {
        launch();
        return;
      }
    }
    pollCount += 1;
    if (pollCount >= 120) {
      launch();
      return;
    }
    setTimeout(poll, 75);
  }

  if (document.readyState === 'complete') {
    loadTimestamp = Date.now();
    setTimeout(poll, 140);
  } else {
    window.addEventListener(
      'load',
      function () {
        loadTimestamp = Date.now();
        setTimeout(poll, 140);
      },
      { once: true }
    );
    setTimeout(poll, 600);
  }
})();
