/* ==========================================================================
   青云求职 · 性格测评中心 (/assessment) 图标优化脚本
   Replaces raw emojis (🧩 🎯 🔬 🦁 💼) with bespoke layered SVG icons for
   MBTI, DISC, 大五人格 (Big Five), PDP, and 情景测试 (SJT) across both top
   summary cards and test bank rows. Strictly React-safe.
   ========================================================================== */
(function () {
  if (typeof window === 'undefined' || window.__qyAssessmentIconsInit) return;
  window.__qyAssessmentIconsInit = true;

  var ICON_SPECS = {
    mbti: {
      tone: 'mbti',
      label: 'MBTI 人格测评图标',
      svg:
        '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-as-mbti-a" x1="5" y1="5" x2="18" y2="18" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#2DD4BF"/><stop offset="100%" stop-color="#0D9488"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-as-mbti-b" x1="18" y1="18" x2="31" y2="31" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#0EA5E9"/><stop offset="100%" stop-color="#0284C7"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<rect x="5" y="5" width="11.5" height="11.5" rx="3.5" fill="url(#qy-as-mbti-a)"/>' +
        '<rect x="19.5" y="5" width="11.5" height="11.5" rx="3.5" fill="#0EA599" fill-opacity="0.18" stroke="#0D9488" stroke-width="1.6"/>' +
        '<rect x="5" y="19.5" width="11.5" height="11.5" rx="3.5" fill="#0EA5E9" fill-opacity="0.18" stroke="#0284C7" stroke-width="1.6"/>' +
        '<rect x="19.5" y="19.5" width="11.5" height="11.5" rx="3.5" fill="url(#qy-as-mbti-b)"/>' +
        '<circle cx="10.75" cy="10.75" r="2.2" fill="#FFFFFF"/>' +
        '<path d="M23.1 25.25L24.8 26.95L27.9 23.65" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="18" cy="18" r="3.4" fill="#FFFFFF" stroke="#0D9488" stroke-width="1.4"/>' +
        '<circle cx="18" cy="18" r="1.35" fill="#F59E0B"/>' +
        '</svg>',
    },
    disc: {
      tone: 'disc',
      label: 'DISC 行为风格图标',
      svg:
        '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-as-disc-a" x1="6" y1="6" x2="30" y2="30" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#38BDF8"/><stop offset="100%" stop-color="#2563EB"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<circle cx="18" cy="18" r="12.5" fill="#3B82F6" fill-opacity="0.1" stroke="url(#qy-as-disc-a)" stroke-width="1.8"/>' +
        '<path d="M18 5.5V30.5M5.5 18H30.5" stroke="#3B82F6" stroke-opacity="0.28" stroke-width="1.3" stroke-dasharray="2.2 2.2"/>' +
        '<path d="M18 8.2A9.8 9.8 0 0 1 27.8 18" stroke="#0EA599" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M27.8 18A9.8 9.8 0 0 1 18 27.8" stroke="#2563EB" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M18 27.8A9.8 9.8 0 0 1 8.2 18" stroke="#F59E0B" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M8.2 18A9.8 9.8 0 0 1 18 8.2" stroke="#F43F5E" stroke-width="2.6" stroke-linecap="round"/>' +
        '<circle cx="18" cy="18" r="4.5" fill="#FFFFFF" stroke="#2563EB" stroke-width="1.7"/>' +
        '<circle cx="18" cy="18" r="1.9" fill="#2563EB"/>' +
        '</svg>',
    },
    big5: {
      tone: 'big5',
      label: '大五人格五维雷达图标',
      svg:
        '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-as-b5-a" x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#6366F1"/><stop offset="100%" stop-color="#0EA599"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<polygon points="18,4.8 30.2,13.7 25.5,28.1 10.5,28.1 5.8,13.7" fill="#6366F1" fill-opacity="0.08" stroke="#6366F1" stroke-opacity="0.38" stroke-width="1.4" stroke-linejoin="round"/>' +
        '<polygon points="18,10.2 25.1,15.3 22.4,23.7 13.6,23.7 10.9,15.3" fill="none" stroke="#6366F1" stroke-opacity="0.24" stroke-width="1.1" stroke-dasharray="2 2"/>' +
        '<polygon points="18,7.4 27.6,14.9 23.4,26.1 12.1,24.4 9.5,14.8" fill="url(#qy-as-b5-a)" fill-opacity="0.28" stroke="url(#qy-as-b5-a)" stroke-width="1.9" stroke-linejoin="round"/>' +
        '<circle cx="18" cy="7.4" r="2.1" fill="#4F46E5" stroke="#FFFFFF" stroke-width="1.1"/>' +
        '<circle cx="27.6" cy="14.9" r="2.1" fill="#0EA599" stroke="#FFFFFF" stroke-width="1.1"/>' +
        '<circle cx="23.4" cy="26.1" r="2.1" fill="#0D9488" stroke="#FFFFFF" stroke-width="1.1"/>' +
        '<circle cx="12.1" cy="24.4" r="2.1" fill="#6366F1" stroke="#FFFFFF" stroke-width="1.1"/>' +
        '<circle cx="9.5" cy="14.8" r="2.1" fill="#0EA5E9" stroke="#FFFFFF" stroke-width="1.1"/>' +
        '</svg>',
    },
    pdp: {
      tone: 'pdp',
      label: 'PDP 动物性格原型图标',
      svg:
        '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-as-pdp-a" x1="7" y1="6" x2="29" y2="30" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FBBF24"/><stop offset="55%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#EA580C"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<path d="M18 4.8L29.2 10.6V19.2C29.2 25.1 24.4 29.4 18 31.4C11.6 29.4 6.8 25.1 6.8 19.2V10.6L18 4.8Z" fill="#F59E0B" fill-opacity="0.14" stroke="url(#qy-as-pdp-a)" stroke-width="1.75" stroke-linejoin="round"/>' +
        '<path d="M11.6 22.2L10.6 13.8L14.9 17.2L18 11.4L21.1 17.2L25.4 13.8L24.4 22.2H11.6Z" fill="url(#qy-as-pdp-a)" stroke="#B45309" stroke-width="1.2" stroke-linejoin="round"/>' +
        '<rect x="12.2" y="23.8" width="11.6" height="2.4" rx="1.2" fill="#D97706"/>' +
        '<circle cx="18" cy="11.4" r="1.5" fill="#FEF3C7"/>' +
        '</svg>',
    },
    sjt: {
      tone: 'sjt',
      label: '情景判断测评图标',
      svg:
        '<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-as-sjt-a" x1="5" y1="10" x2="31" y2="29" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#10B981"/><stop offset="100%" stop-color="#0D9488"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<path d="M13.5 11V8.6C13.5 7.44 14.44 6.5 15.6 6.5H20.4C21.56 6.5 22.5 7.44 22.5 8.6V11" stroke="#0F766E" stroke-width="1.8" stroke-linecap="round"/>' +
        '<rect x="5.5" y="11" width="25" height="18.2" rx="4.5" fill="url(#qy-as-sjt-a)" fill-opacity="0.16" stroke="url(#qy-as-sjt-a)" stroke-width="1.8"/>' +
        '<path d="M5.8 18.2C9.8 20.1 14 21 18 21C22 21 26.2 20.1 30.2 18.2" stroke="#0D9488" stroke-width="1.5" stroke-linecap="round"/>' +
        '<circle cx="18" cy="20.4" r="4.6" fill="#0D9488"/>' +
        '<path d="M15.9 20.4L17.35 21.85L20.35 18.75" stroke="#FFFFFF" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>' +
        '</svg>',
    },
  };

  function resolveIconKey(text, emojiText) {
    var combined = String(text || '') + ' ' + String(emojiText || '');
    if (combined.indexOf('MBTI') !== -1 || combined.indexOf('🧩') !== -1) return 'mbti';
    if (combined.indexOf('DISC') !== -1 || combined.indexOf('🎯') !== -1) return 'disc';
    if (combined.indexOf('大五') !== -1 || combined.indexOf('🔬') !== -1) return 'big5';
    if (combined.indexOf('PDP') !== -1 || combined.indexOf('🦁') !== -1) return 'pdp';
    if (combined.indexOf('情景') !== -1 || combined.indexOf('💼') !== -1) return 'sjt';
    return null;
  }

  function createIconEl(key, size) {
    var spec = ICON_SPECS[key];
    if (!spec) return null;
    var span = document.createElement('span');
    span.className = 'qy-assess-icon qy-assess-icon--' + size + ' qy-assess-icon--' + spec.tone;
    span.setAttribute('role', 'img');
    span.setAttribute('aria-label', spec.label);
    span.setAttribute('data-qy-assess-icon', key);
    span.innerHTML = spec.svg;
    return span;
  }

  function findMatchingBankCard(main, key) {
    var keywordMap = {
      mbti: 'MBTI',
      disc: 'DISC',
      big5: '大五',
      pdp: 'PDP',
      sjt: '情景',
    };
    var kw = keywordMap[key];
    if (!kw) return null;
    var headings = main.querySelectorAll('h2');
    for (var i = 0; i < headings.length; i++) {
      if ((headings[i].textContent || '').indexOf(kw) !== -1) {
        return headings[i].closest('.content-card') || headings[i];
      }
    }
    return null;
  }

  function upgradeAssessmentPage() {
    if (window.location.pathname.indexOf('/assessment') !== 0) return;
    var main = document.querySelector('main');
    if (!main) return;

    // 1. Top 5 Category Summary Cards (<span class="text-3xl">emoji</span>)
    var bigEmojis = main.querySelectorAll('span.text-3xl');
    for (var i = 0; i < bigEmojis.length; i++) {
      var emojiSpan = bigEmojis[i];
      var card = emojiSpan.closest('.content-card') || emojiSpan.parentElement;
      if (!card) continue;
      if (card.querySelector(':scope > .qy-assess-icon')) continue;

      var h3 = card.querySelector('h3');
      var key = resolveIconKey(h3 ? h3.textContent : card.textContent, emojiSpan.textContent);
      if (!key) continue;

      var iconEl = createIconEl(key, 'lg');
      if (!iconEl) continue;

      emojiSpan.setAttribute('data-qy-assess-emoji-hidden', '1');
      emojiSpan.setAttribute('aria-hidden', 'true');
      emojiSpan.parentNode.insertBefore(iconEl, emojiSpan);
      card.classList.add('qy-assess-top-card');

      // Allow clicking top card to scroll smoothly to matching assessment bank card below
      var targetBank = findMatchingBankCard(main, key);
      if (targetBank && !card.dataset.qyAssessClickBound) {
        card.dataset.qyAssessClickBound = '1';
        card.dataset.qyAssessClickable = '1';
        (function (cardEl, bankKey) {
          cardEl.addEventListener('click', function () {
            var target = findMatchingBankCard(main, bankKey);
            if (!target) return;
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
            target.classList.add('qy-assess-bank-highlight');
            setTimeout(function () {
              target.classList.remove('qy-assess-bank-highlight');
            }, 1400);
          });
        })(card, key);
      }
    }

    // 2. Lower Assessment Bank List Rows (<span class="text-2xl">emoji</span>)
    var rowEmojis = main.querySelectorAll('span.text-2xl');
    for (var j = 0; j < rowEmojis.length; j++) {
      var rEmoji = rowEmojis[j];
      var rowLeft = rEmoji.parentElement;
      if (!rowLeft || rowLeft.querySelector(':scope > .qy-assess-icon')) continue;

      var rKey = resolveIconKey(rowLeft.textContent, rEmoji.textContent);
      if (!rKey) continue;

      var smIcon = createIconEl(rKey, 'sm');
      if (!smIcon) continue;

      rEmoji.setAttribute('data-qy-assess-emoji-hidden', '1');
      rEmoji.setAttribute('aria-hidden', 'true');
      rowLeft.insertBefore(smIcon, rEmoji);

      var outerRow = rowLeft.parentElement;
      if (outerRow) outerRow.classList.add('qy-assess-row');
    }
  }

  function boot() {
    upgradeAssessmentPage();
    setTimeout(upgradeAssessmentPage, 250);
    setTimeout(upgradeAssessmentPage, 700);

    var timer = null;
    if (document.body && typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function () {
        if (window.location.pathname.indexOf('/assessment') !== 0) return;
        clearTimeout(timer);
        timer = setTimeout(upgradeAssessmentPage, 90);
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }

    var origPush = history.pushState;
    history.pushState = function () {
      var res = origPush.apply(this, arguments);
      setTimeout(upgradeAssessmentPage, 160);
      setTimeout(upgradeAssessmentPage, 450);
      return res;
    };
    window.addEventListener('popstate', function () {
      setTimeout(upgradeAssessmentPage, 160);
      setTimeout(upgradeAssessmentPage, 450);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
