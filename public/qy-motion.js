(function () {
  'use strict';

  if (typeof window === 'undefined' || window.__qyMotionInitialized) return;
  window.__qyMotionInitialized = true;

  var docEl = document.documentElement;
  var reducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var CAPTIONS = [
    '正在为您准备页面内容',
    '同步校招题库与岗位信息',
    '即将呈现完整内容',
  ];

  var CLOUD_LOGO_PATH =
    'M45.53 12.56L42.85 13.45L40.05 14.91L38.04 16.36L35.25 19.15L33.91 20.94L32.23 24.18L31.34 27.20L31.22 29.10L30.89 29.66L26.75 29.99L24.18 30.78L23.29 31.34L22.51 31.56L20.05 33.24L17.36 36.03L15.46 39.16L14.68 41.06L14.57 42.06L14.01 43.85L13.90 48.21L14.68 51.90L15.24 52.91L15.69 54.25L17.14 56.48L18.93 58.27L21.50 59.72L23.51 60.17L25.41 60.28L27.87 59.95L30.89 58.94L34.91 56.71L39.49 53.24L43.74 49.22L45.86 46.87L48.44 43.63L49.44 41.95L50.22 41.06L50.34 40.39L48.55 39.61L46.09 38.94L45.64 38.38L45.64 38.15L46.09 37.71L47.21 37.48L48.10 36.92L48.99 36.70L49.89 36.14L52.46 35.14L53.35 34.58L54.25 34.35L55.14 33.79L56.26 33.46L58.94 32.12L59.84 31.89L61.29 31.11L61.96 31.11L62.29 31.56L62.52 34.13L62.96 36.14L63.08 38.04L63.75 41.73L64.19 45.98L63.97 46.20L63.41 46.20L60.62 44.30L59.72 44.19L57.04 47.43L52.24 53.80L49.11 58.49L48.66 59.50L48.21 59.95L47.76 60.95L46.54 62.85L45.42 65.31L44.97 65.87L44.75 66.76L44.19 67.66L43.96 68.66L43.41 69.67L43.18 70.79L42.51 72.46L42.29 73.92L41.84 75.04L40.95 80.62L40.84 87.44L41.17 87.89L66.21 87.78L67.77 88.00L68.11 87.78L67.99 87.33L65.98 86.10L60.84 81.63L58.16 78.84L55.92 76.04L55.70 75.48L55.03 74.70L54.69 73.81L54.36 73.47L54.14 72.69L53.46 71.46L52.91 68.89L53.13 67.32L53.35 66.76L54.47 65.65L56.59 64.86L67.77 64.86L71.35 64.42L75.71 62.96L76.26 62.52L77.38 62.07L79.28 60.73L81.85 58.27L83.42 56.15L84.98 53.02L85.76 50.45L86.10 48.21L86.10 44.64L85.88 42.85L85.21 40.95L85.21 40.50L84.20 38.15L82.52 35.58L80.96 33.91L79.17 32.45L76.04 30.78L73.92 30.11L71.35 29.77L70.01 29.88L69.34 29.55L68.33 24.74L66.65 21.16L64.98 18.82L62.63 16.47L61.62 15.69L59.16 14.12L58.38 13.90L57.49 13.34L54.14 12.34L51.34 12.00L49.22 12.00Z';

  // State
  var stageEl = null;
  var orbitBtnEl = null;
  var rippleEl = null;
  var captionEl = null;
  var progressEl = null;
  var progressBarEl = null;
  var stageVisible = false;
  var stageHideTimer = null;
  var captionIndex = 0;

  var progressTimer = null;
  var progressFailSafeTimer = null;
  var progressValue = 0;

  var parallaxTargetX = 0;
  var parallaxTargetY = 0;
  var parallaxCurrentX = 0;
  var parallaxCurrentY = 0;
  var parallaxRaf = null;

  var bootCompleted = false;
  var bootTimer = null;
  var hadMainSkeleton = false;
  var hadJobsSkeleton = false;
  var revealObserver = null;

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------
  function hasPageSkeleton() {
    return Boolean(
      document.querySelector('.content-page[aria-busy="true"][aria-label="页面加载中"]')
    );
  }

  function hasJobsSkeleton() {
    return Boolean(
      document.querySelector('.v2-cards[aria-busy="true"], .v2-jcard--skeleton')
    );
  }

  function isReactHydrated() {
    var targets = [document.body, document.querySelector('.site-shell'), document.querySelector('main')];
    for (var i = 0; i < targets.length; i++) {
      var node = targets[i];
      if (!node) continue;
      var keys = Object.keys(node);
      for (var j = 0; j < keys.length; j++) {
        if (keys[j].indexOf('__reactFiber$') === 0 || keys[j].indexOf('__reactContainer$') === 0) {
          return true;
        }
      }
    }
    return false;
  }

  function applySwapIn(elements, stepMs, maxDelayMs) {
    if (reducedMotion || !elements || !elements.length) return;
    var step = stepMs || 42;
    var cap = maxDelayMs || 240;

    for (var i = 0; i < elements.length; i++) {
      var el = elements[i];
      if (!el || el.nodeType !== 1) continue;
      if (el.dataset.qySwapped === '1') continue;
      el.dataset.qySwapped = '1';
      el.style.setProperty('--qy-delay', Math.min(i * step, cap) + 'ms');
      el.classList.add('qy-swap-in');

      (function (node) {
        var cleanup = function () {
          node.classList.remove('qy-swap-in');
          node.style.removeProperty('--qy-delay');
          delete node.dataset.qySwapped;
        };
        node.addEventListener('animationend', cleanup, { once: true });
        setTimeout(cleanup, 780);
      })(el);
    }
  }

  // ---------------------------------------------------------------------------
  // 1. Top Precision Route Progress Beam
  // ---------------------------------------------------------------------------
  function setProgressScale(val) {
    progressValue = Math.max(0, Math.min(1, val));
    if (progressBarEl) {
      progressBarEl.style.transform = 'scaleX(' + progressValue + ')';
    }
  }

  function startRouteProgress() {
    if (!progressEl || !progressBarEl) return;
    clearInterval(progressTimer);
    clearTimeout(progressFailSafeTimer);

    progressEl.classList.add('qy-progress--active');
    setProgressScale(0.16);

    progressTimer = setInterval(function () {
      if (progressValue < 0.84) {
        var step = (0.88 - progressValue) * 0.16;
        setProgressScale(progressValue + Math.max(0.015, step));
      }
    }, 180);

    // Never leave the progress bar stuck indefinitely
    progressFailSafeTimer = setTimeout(function () {
      finishRouteProgress();
    }, 3500);
  }

  function finishRouteProgress() {
    clearInterval(progressTimer);
    clearTimeout(progressFailSafeTimer);
    if (!progressEl || !progressBarEl) return;
    if (!progressEl.classList.contains('qy-progress--active')) return;

    setProgressScale(1);
    setTimeout(function () {
      if (!progressEl) return;
      progressEl.classList.remove('qy-progress--active');
      setTimeout(function () {
        if (progressEl && !progressEl.classList.contains('qy-progress--active')) {
          setProgressScale(0);
        }
      }, 240);
    }, 180);
  }

  // ---------------------------------------------------------------------------
  // 2. Interactive Orbital Micro-Interaction Stage (Post-Hydration Portal)
  // ---------------------------------------------------------------------------
  function stepParallax() {
    if (!stageVisible || !orbitBtnEl || reducedMotion) {
      parallaxRaf = null;
      return;
    }
    parallaxCurrentX += (parallaxTargetX - parallaxCurrentX) * 0.14;
    parallaxCurrentY += (parallaxTargetY - parallaxCurrentY) * 0.14;

    orbitBtnEl.style.transform =
      'translate3d(' + parallaxCurrentX.toFixed(2) + 'px, ' + parallaxCurrentY.toFixed(2) + 'px, 0)';

    if (
      Math.abs(parallaxTargetX - parallaxCurrentX) > 0.05 ||
      Math.abs(parallaxTargetY - parallaxCurrentY) > 0.05
    ) {
      parallaxRaf = requestAnimationFrame(stepParallax);
    } else {
      parallaxRaf = null;
    }
  }

  function handleStagePointerMove(e) {
    if (!stageVisible || reducedMotion) return;
    var nx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
    var ny = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    parallaxTargetX = Math.max(-1, Math.min(1, nx)) * 6;
    parallaxTargetY = Math.max(-1, Math.min(1, ny)) * 6;
    if (!parallaxRaf) {
      parallaxRaf = requestAnimationFrame(stepParallax);
    }
  }

  function resetParallax() {
    parallaxTargetX = 0;
    parallaxTargetY = 0;
    parallaxCurrentX = 0;
    parallaxCurrentY = 0;
    if (parallaxRaf) {
      cancelAnimationFrame(parallaxRaf);
      parallaxRaf = null;
    }
    if (orbitBtnEl) {
      orbitBtnEl.style.transform = '';
    }
  }

  function triggerOrbitTap() {
    if (rippleEl && !reducedMotion) {
      rippleEl.classList.remove('qy-rippling');
      // Force reflow to restart tap ripple cleanly
      void rippleEl.offsetWidth;
      rippleEl.classList.add('qy-rippling');
    }
    if (captionEl) {
      captionIndex = (captionIndex + 1) % CAPTIONS.length;
      captionEl.style.opacity = '0';
      setTimeout(function () {
        if (!captionEl) return;
        captionEl.textContent = CAPTIONS[captionIndex];
        captionEl.style.opacity = '1';
      }, 140);
    }
  }

  function showStageLoader(customCaption) {
    if (!stageEl) return;
    clearTimeout(stageHideTimer);
    if (customCaption && captionEl) {
      captionEl.textContent = customCaption;
    }
    stageVisible = true;
    docEl.dataset.qyStageOpen = 'true';
    stageEl.classList.remove('qy-stage--exiting');
    stageEl.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(function () {
      if (stageEl && stageVisible) {
        stageEl.classList.add('qy-stage--visible');
      }
    });
  }

  function hideStageLoader() {
    if (!stageEl || !stageVisible) {
      delete docEl.dataset.qyStageOpen;
      return;
    }
    stageVisible = false;
    resetParallax();
    stageEl.classList.remove('qy-stage--visible');
    stageEl.classList.add('qy-stage--exiting');
    stageEl.setAttribute('aria-hidden', 'true');

    clearTimeout(stageHideTimer);
    stageHideTimer = setTimeout(function () {
      if (stageEl && !stageVisible) {
        stageEl.classList.remove('qy-stage--exiting');
      }
      delete docEl.dataset.qyStageOpen;
    }, 310);
  }

  function mountPortals() {
    if (!document.body || document.getElementById('qy-stage-loader')) return;

    // Top progress bar
    progressEl = document.createElement('div');
    progressEl.id = 'qy-route-progress';
    progressEl.setAttribute('aria-hidden', 'true');
    progressBarEl = document.createElement('div');
    progressBarEl.className = 'qy-progress-bar';
    progressEl.appendChild(progressBarEl);
    document.body.appendChild(progressEl);

    // Interactive micro-interaction stage loader
    stageEl = document.createElement('div');
    stageEl.id = 'qy-stage-loader';
    stageEl.setAttribute('role', 'status');
    stageEl.setAttribute('aria-live', 'polite');
    stageEl.setAttribute('aria-hidden', 'true');
    stageEl.innerHTML =
      '<div class="qy-loader-core">' +
      '  <button type="button" class="qy-orbit-btn" aria-label="青云求职加载徽标">' +
      '    <span class="qy-orbit-ring-outer" aria-hidden="true"></span>' +
      '    <span class="qy-orbit-ring-inner" aria-hidden="true"></span>' +
      '    <span class="qy-orbit-halo" aria-hidden="true"></span>' +
      '    <span class="qy-orbit-ripple" aria-hidden="true"></span>' +
      '    <span class="qy-emblem-card" aria-hidden="true">' +
      '      <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '        <path d="' + CLOUD_LOGO_PATH + '" fill="currentColor" />' +
      '      </svg>' +
      '    </span>' +
      '  </button>' +
      '  <div class="qy-wave-bars" aria-hidden="true">' +
      '    <span></span><span></span><span></span><span></span>' +
      '  </div>' +
      '  <div class="qy-loader-copy">' +
      '    <div class="qy-loader-label">' +
      '      <strong>青云求职</strong>' +
      '      <span class="qy-loader-sep" aria-hidden="true">·</span>' +
      '      <span class="qy-loader-msg">' + CAPTIONS[0] + '</span>' +
      '    </div>' +
      '    <div class="qy-loader-track" aria-hidden="true">' +
      '      <div class="qy-loader-beam"></div>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(stageEl);

    orbitBtnEl = stageEl.querySelector('.qy-orbit-btn');
    rippleEl = stageEl.querySelector('.qy-orbit-ripple');
    captionEl = stageEl.querySelector('.qy-loader-msg');

    if (orbitBtnEl) {
      orbitBtnEl.addEventListener('click', triggerOrbitTap);
    }
    stageEl.addEventListener('pointermove', handleStagePointerMove, { passive: true });
    stageEl.addEventListener('pointerleave', resetParallax, { passive: true });

    // If a Suspense skeleton or initial boot is still active at mount time, hand over seamlessly
    if (hasPageSkeleton() || docEl.dataset.qyBoot === 'loading') {
      showStageLoader(CAPTIONS[0]);
    }
  }

  function schedulePortalMount() {
    var attempts = 0;
    var maxAttempts = 12;

    function tryMount() {
      if (isReactHydrated() || attempts >= maxAttempts) {
        // Yield one frame so React completes any trailing commit work cleanly
        requestAnimationFrame(mountPortals);
        return;
      }
      attempts += 1;
      setTimeout(tryMount, 75);
    }

    if (document.readyState === 'complete') {
      tryMount();
    } else {
      window.addEventListener('load', tryMount, { once: true });
      setTimeout(tryMount, 240);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Initial Boot Choreography
  // ---------------------------------------------------------------------------
  function finishBoot(immediate) {
    if (bootCompleted) return;
    bootCompleted = true;

    clearTimeout(bootTimer);
    if (window.__qyBootFallbackTimer) {
      clearTimeout(window.__qyBootFallbackTimer);
      window.__qyBootFallbackTimer = null;
    }

    // If a real Suspense skeleton is still active, keep stage open until it swaps out
    if (!hasPageSkeleton()) {
      hideStageLoader();
    }

    if (reducedMotion || immediate) {
      docEl.dataset.qyBoot = 'ready';
      enhanceImages(document);
      initScrollReveals();
      return;
    }

    if (docEl.dataset.qyBoot === 'loading') {
      docEl.dataset.qyBoot = 'revealing';
      setTimeout(function () {
        docEl.dataset.qyBoot = 'ready';
        initScrollReveals();
      }, 460);
    } else {
      docEl.dataset.qyBoot = 'ready';
      initScrollReveals();
    }

    enhanceImages(document);
  }

  function initBootChoreography() {
    if (window.__qyBootFallbackTimer) {
      clearTimeout(window.__qyBootFallbackTimer);
      window.__qyBootFallbackTimer = null;
    }

    if (reducedMotion || docEl.dataset.qyBoot !== 'loading') {
      docEl.dataset.qyBoot = 'ready';
      bootCompleted = true;
      return;
    }

    // Never trap the user: immediate interaction dismisses the boot veil cleanly
    var userInterruptEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    var onUserInterrupt = function () {
      for (var i = 0; i < userInterruptEvents.length; i++) {
        window.removeEventListener(userInterruptEvents[i], onUserInterrupt, true);
      }
      finishBoot(false);
    };
    for (var i = 0; i < userInterruptEvents.length; i++) {
      window.addEventListener(userInterruptEvents[i], onUserInterrupt, {
        capture: true,
        passive: true,
        once: true,
      });
    }

    // Brief, crisp initial polish (~340ms) or wait up to 780ms if Suspense skeleton is swapping
    var startTs = Date.now();
    function checkReady() {
      var elapsed = Date.now() - startTs;
      if (!hasPageSkeleton() && elapsed >= 320) {
        finishBoot(false);
        return;
      }
      if (elapsed >= 780) {
        finishBoot(false);
        return;
      }
      bootTimer = setTimeout(checkReady, 60);
    }

    bootTimer = setTimeout(checkReady, 220);
  }

  // ---------------------------------------------------------------------------
  // 4. Deferred / Lazy-Loaded Image Smooth Blur-Up & Dissolve Transitions
  // ---------------------------------------------------------------------------
  function shouldEnhanceImage(img) {
    if (!img || img.tagName !== 'IMG') return false;
    if (img.dataset.qyImg) return false;
    var src = img.getAttribute('src') || '';
    if (!src || src.indexOf('data:') === 0 || src.indexOf('blob:') === 0) return false;
    if (img.closest('header, nav, .tabbar, #qy-stage-loader')) return false;

    var attrW = parseInt(img.getAttribute('width') || '0', 10);
    var attrH = parseInt(img.getAttribute('height') || '0', 10);
    if (attrW > 0 && attrW <= 28 && attrH > 0 && attrH <= 28) return false;
    return true;
  }

  function enhanceSingleImage(img) {
    if (!shouldEnhanceImage(img)) return;

    if (img.complete && img.naturalWidth > 0) {
      img.dataset.qyImg = 'done';
      return;
    }

    if (reducedMotion) {
      img.dataset.qyImg = 'done';
      return;
    }

    img.dataset.qyImg = 'pending';
    img.classList.add('qy-img-pending');

    var settled = false;
    var reveal = function () {
      if (settled) return;
      settled = true;
      img.dataset.qyImg = 'done';
      img.classList.remove('qy-img-pending');
      img.classList.add('qy-img-loaded');
      setTimeout(function () {
        img.classList.remove('qy-img-loaded');
      }, 480);
    };

    var onLoad = function () {
      if (typeof img.decode === 'function') {
        img.decode().then(reveal, reveal);
      } else {
        requestAnimationFrame(reveal);
      }
    };

    img.addEventListener('load', onLoad, { once: true });
    img.addEventListener('error', reveal, { once: true });

    // Safety fallback so no lazy image ever stays blurred
    setTimeout(function () {
      if (!settled && (img.complete || img.getBoundingClientRect().top < window.innerHeight * 1.25)) {
        reveal();
      }
    }, 2200);
  }

  function enhanceImages(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var imgs = scope.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      enhanceSingleImage(imgs[i]);
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Below-the-Fold Smooth Scroll Reveals (Never Hides Above-the-Fold Content)
  // ---------------------------------------------------------------------------
  function settleRevealNode(node) {
    if (!node) return;
    node.classList.remove('qy-reveal-pending', 'qy-reveal-visible');
    node.classList.add('qy-reveal-settled');
    node.style.removeProperty('--qy-delay');
    node.dataset.qyReveal = 'done';
  }

  function revealNode(node, delayMs) {
    if (!node || node.dataset.qyReveal === 'done') return;
    if (reducedMotion) {
      settleRevealNode(node);
      return;
    }
    node.dataset.qyReveal = 'shown';
    if (delayMs) {
      node.style.setProperty('--qy-delay', delayMs + 'ms');
    }
    node.classList.remove('qy-reveal-pending');
    node.classList.add('qy-reveal-visible');
    setTimeout(function () {
      settleRevealNode(node);
    }, 540 + (delayMs || 0));
  }

  function ensureRevealObserver() {
    if (revealObserver || typeof IntersectionObserver !== 'function') return revealObserver;

    revealObserver = new IntersectionObserver(
      function (entries) {
        var batchIndex = 0;
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (!entry.isIntersecting) continue;
          var target = entry.target;
          revealObserver.unobserve(target);
          revealNode(target, Math.min(batchIndex * 48, 220));
          batchIndex += 1;
        }
      },
      {
        rootMargin: '0px 0px -3% 0px',
        threshold: 0.04,
      }
    );

    return revealObserver;
  }

  function hasStickyInside(el) {
    if (!el || !el.querySelector) return false;
    try {
      if (window.getComputedStyle(el).position === 'sticky') return true;
    } catch (e) {
      // ignore
    }
    return Boolean(el.querySelector('[class*="sticky"]'));
  }

  function initScrollReveals(root) {
    if (reducedMotion || typeof IntersectionObserver !== 'function') return;
    var main = (root && root.querySelector ? root : document).querySelector('main');
    if (!main) return;

    var observer = ensureRevealObserver();
    if (!observer) return;

    var viewportCutoff = (window.innerHeight || 800) * 0.96;
    var selector =
      'section, .home-section, .v2-jcard:not(.v2-jcard--skeleton), .content-page .card';
    var candidates = main.querySelectorAll(selector);

    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (!el || el.dataset.qyReveal) continue;
      if (el.closest('[aria-busy="true"]')) continue;
      if (hasStickyInside(el)) continue;

      var rect = el.getBoundingClientRect();
      // Strictly below the initial viewport fold
      if (rect.height < 24 || rect.top <= viewportCutoff) {
        el.dataset.qyReveal = 'done';
        continue;
      }

      el.dataset.qyReveal = 'pending';
      el.classList.add('qy-reveal-pending');
      observer.observe(el);
    }
  }

  // Failsafe scroll check so no pending element can remain hidden on fast scrolls
  var scrollCheckRaf = null;
  function checkPendingRevealsOnScroll() {
    if (scrollCheckRaf) return;
    scrollCheckRaf = requestAnimationFrame(function () {
      scrollCheckRaf = null;
      var pending = document.querySelectorAll('.qy-reveal-pending');
      if (!pending.length) return;
      var vh = window.innerHeight || 800;
      for (var i = 0; i < pending.length; i++) {
        var el = pending[i];
        var rect = el.getBoundingClientRect();
        if (rect.top < vh * 1.04) {
          if (revealObserver) revealObserver.unobserve(el);
          revealNode(el, Math.min(i * 35, 160));
        }
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 6. SPA Navigation & Dynamic Skeleton-to-Content Swap Observer
  // ---------------------------------------------------------------------------
  function observeSkeletonSwaps() {
    if (typeof MutationObserver !== 'function' || !document.body) return;

    hadMainSkeleton = hasPageSkeleton();
    hadJobsSkeleton = hasJobsSkeleton();

    var checkScheduled = false;
    var runCheck = function () {
      checkScheduled = false;

      var nowMainSkeleton = hasPageSkeleton();
      var nowJobsSkeleton = hasJobsSkeleton();

      // Main page Suspense skeleton appeared
      if (nowMainSkeleton && !hadMainSkeleton) {
        hadMainSkeleton = true;
        showStageLoader(CAPTIONS[0]);
      } else if (!nowMainSkeleton && hadMainSkeleton) {
        // Suspense skeleton resolved into real content
        hadMainSkeleton = false;
        hideStageLoader();
        finishRouteProgress();

        var main = document.querySelector('main');
        if (main) {
          var enteringCards = main.querySelectorAll('.content-page .card, .content-page > div > *');
          if (enteringCards.length) {
            applySwapIn(Array.prototype.slice.call(enteringCards, 0, 8), 38, 220);
          } else {
            applySwapIn(main.children, 45, 180);
          }
        }
        enhanceImages(document);
        initScrollReveals();
      }

      // Jobs list skeleton resolved into real job cards
      if (nowJobsSkeleton && !hadJobsSkeleton) {
        hadJobsSkeleton = true;
      } else if (!nowJobsSkeleton && hadJobsSkeleton) {
        hadJobsSkeleton = false;
        finishRouteProgress();
        var realJobCards = document.querySelectorAll('.v2-jcard:not(.v2-jcard--skeleton)');
        if (realJobCards.length) {
          applySwapIn(Array.prototype.slice.call(realJobCards, 0, 8), 44, 260);
        }
        enhanceImages(document);
        initScrollReveals();
      }
    };

    var observer = new MutationObserver(function (mutations) {
      var sawNewImages = false;
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        if (!added || !added.length) continue;
        for (var j = 0; j < added.length; j++) {
          var node = added[j];
          if (node.nodeType !== 1) continue;
          if (node.id === 'qy-stage-loader' || node.id === 'qy-route-progress') continue;
          if (node.tagName === 'IMG' || (node.querySelector && node.querySelector('img'))) {
            sawNewImages = true;
          }
        }
      }

      if (sawNewImages) {
        enhanceImages(document);
      }

      if (!checkScheduled) {
        checkScheduled = true;
        requestAnimationFrame(runCheck);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-busy'],
    });
  }

  function initRouteHooks() {
    // Detect internal link clicks to immediately trigger the top precision progress beam
    document.addEventListener(
      'click',
      function (e) {
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
          return;
        }
        var anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!anchor) return;
        if (anchor.target && anchor.target !== '_self') return;
        if (anchor.hasAttribute('download')) return;

        var href = anchor.getAttribute('href') || '';
        if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) {
          return;
        }
        if (
          anchor.dataset.qyRowEnhanced === '1' &&
          (href.indexOf('/interview/') === 0 ||
            href.indexOf('/practice/') === 0 ||
            (window.QYCourseAccess && window.QYCourseAccess.isUnlocked(document.title + ' ' + (anchor.textContent || ''), window.location.pathname)))
        ) {
          return;
        }

        try {
          var dest = new URL(anchor.href, window.location.href);
          if (dest.origin !== window.location.origin) return;
          if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
            return;
          }
          startRouteProgress();
        } catch (err) {
          // ignore invalid URLs
        }
      },
      true
    );

    // Track SPA history transitions
    var lastUrl = window.location.pathname + window.location.search;
    var onRouteSettled = function () {
      var nextUrl = window.location.pathname + window.location.search;
      if (nextUrl === lastUrl) return;
      lastUrl = nextUrl;

      // Delay completion slightly so Suspense skeletons can register first
      setTimeout(function () {
        if (!hasPageSkeleton() && !hasJobsSkeleton()) {
          finishRouteProgress();
          enhanceImages(document);
          initScrollReveals();
          ensureHeaderAuthButtons();
        }
      }, 140);
    };

    var origPushState = window.history.pushState;
    if (typeof origPushState === 'function') {
      window.history.pushState = function () {
        var res = origPushState.apply(this, arguments);
        onRouteSettled();
        return res;
      };
    }

    var origReplaceState = window.history.replaceState;
    if (typeof origReplaceState === 'function') {
      window.history.replaceState = function () {
        var res = origReplaceState.apply(this, arguments);
        onRouteSettled();
        return res;
      };
    }

    window.addEventListener('popstate', function () {
      startRouteProgress();
      onRouteSettled();
    });
  }

  // ---------------------------------------------------------------------------
  // 7. Header Auth Action Fallback (Post-Hydration Only — Zero React #418)
  // ---------------------------------------------------------------------------
  function ensureHeaderAuthButtons() {
    var stale = document.querySelectorAll('[data-qy-auth-actions="true"], .qy-header-auth');
    for (var i = 0; i < stale.length; i++) {
      if (stale[i].parentNode) {
        stale[i].parentNode.removeChild(stale[i]);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Bootstrap (Strictly Post-Hydration to Prevent React Error #418)
  // ---------------------------------------------------------------------------
  function whenHydrated(cb) {
    var done = false;
    var attempts = 0;
    var maxAttempts = 20;

    function finish() {
      if (done) return;
      done = true;
      requestAnimationFrame(function () {
        setTimeout(cb, 100);
      });
    }

    function poll() {
      if (done) return;
      if (isReactHydrated() || attempts >= maxAttempts) {
        finish();
        return;
      }
      attempts += 1;
      setTimeout(poll, 75);
    }

    if (document.readyState === 'complete') {
      poll();
    } else {
      window.addEventListener('load', poll, { once: true });
      setTimeout(poll, 220);
    }
  }

  function start() {
    whenHydrated(function () {
      initBootChoreography();
      mountPortals();
      enhanceImages(document);
      observeSkeletonSwaps();
      initRouteHooks();
      ensureHeaderAuthButtons();
      setTimeout(ensureHeaderAuthButtons, 450);
      window.addEventListener('scroll', checkPendingRevealsOnScroll, { passive: true });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
