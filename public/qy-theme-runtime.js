(function () {
  'use strict';

  if (typeof window === 'undefined' || window.__qyThemeRuntimeInitialized) return;
  window.__qyThemeRuntimeInitialized = true;

  var BLUE_HUE_MIN = 190;
  var BLUE_HUE_MAX = 256;

  // Artwork URL fragments whose raster graphics carry original blue tones and should shift cleanly to fresh Teal
  var TEAL_ART_PATTERNS = [
    'home-desktop',
    'home-mobile',
    'mp-home',
    'mp-banks',
    'categories.webp',
    'service-radar',
    'service-written',
    'svc-mianshi',
    'svc-jianli',
    'svc-zhiye',
    'qy-quiz',
    'banks-active',
    'jobs-active',
    'guide-active',
    'me-active',
  ];

  // Explicit brand exact overrides for key known blue hexes
  var EXACT_HEX_MAP = {
    '#1479f5': '#0ea599',
    '#1687ff': '#0ea599',
    '#2a7cf0': '#0ea599',
    '#2a5cd7': '#0ea599',
    '#3b82f6': '#14b8a6',
    '#4f7df3': '#14b8a6',
    '#5a78e8': '#14b8a6',
    '#2789e9': '#14b8a6',
    '#176fe5': '#0ea599',
    '#0868e6': '#0d9488',
    '#078eea': '#0ea599',
    '#16b9dc': '#2dd4bf',
    '#0d5ed1': '#0d9488',
    '#0755c7': '#0d9488',
    '#0959b4': '#0f766e',
    '#0f74e0': '#0d9488',
    '#0d63d8': '#0d9488',
    '#1069e0': '#0d9488',
    '#1669e0': '#0d9488',
    '#1f49b8': '#0f766e',
    '#2397ed': '#14b8a6',
    '#37b2ed': '#2dd4bf',
    '#3d9bff': '#2dd4bf',
    '#4ba8f4': '#2dd4bf',
    '#62b5f5': '#5eead4',
    '#c3dcf8': '#99f6e4',
    '#aad1fe': '#5eead4',
    '#dceeff': '#ccfbf1',
    '#d8ecff': '#ccfbf1',
    '#e0eeff': '#ccfbf1',
    '#e8f1ff': '#e6faf6',
    '#e8f3ff': '#e6faf6',
    '#e9f5ff': '#e6faf6',
    '#eaf3ff': '#e6faf6',
    '#edf3ff': '#f0fdfa',
    '#edf5ff': '#f0fdfa',
    '#edf6ff': '#f0fdfa',
    '#eff2ff': '#f0fdfa',
    '#eff6ff': '#f0fdfa',
    '#f2f8ff': '#f0fdfa',
    '#f7fbff': '#f4f9f8',
    '#f8fbff': '#f7faf9',
    '#f4f8fd': '#f4f9f8',
    '#192a3d': '#191c1e',
    '#14243a': '#191c1e',
    '#1b2536': '#191c1e',
  };

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function rgbToHsl(r, g, b) {
    var rn = r / 255;
    var gn = g / 255;
    var bn = b / 255;
    var max = Math.max(rn, gn, bn);
    var min = Math.min(rn, gn, bn);
    var d = max - min;
    var l = (max + min) / 2;
    var s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    var h = 0;
    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d) % 6;
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return [h, s, l];
  }

  function hslToRgb(h, s, l) {
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var r1 = 0;
    var g1 = 0;
    var b1 = 0;
    if (h < 60) {
      r1 = c; g1 = x; b1 = 0;
    } else if (h < 120) {
      r1 = x; g1 = c; b1 = 0;
    } else if (h < 180) {
      r1 = 0; g1 = c; b1 = x;
    } else if (h < 240) {
      r1 = 0; g1 = x; b1 = c;
    } else if (h < 300) {
      r1 = x; g1 = 0; b1 = c;
    } else {
      r1 = c; g1 = 0; b1 = x;
    }
    return [
      Math.round(clamp((r1 + m) * 255, 0, 255)),
      Math.round(clamp((g1 + m) * 255, 0, 255)),
      Math.round(clamp((b1 + m) * 255, 0, 255)),
    ];
  }

  function toHex2(n) {
    var s = clamp(Math.round(n), 0, 255).toString(16);
    return s.length === 1 ? '0' + s : s;
  }

  function remapRgbToTeal(r, g, b) {
    var hsl = rgbToHsl(r, g, b);
    var h = hsl[0];
    var s = hsl[1];
    var l = hsl[2];

    // Only remap cool blue/indigo-blue hues (leave warm orange/amber, green, red, pure neutral grays intact)
    if (h < BLUE_HUE_MIN || h > BLUE_HUE_MAX || s < 0.08) {
      return null;
    }

    var targetH;
    var targetS;
    var targetL;

    if (s >= 0.35) {
      // Vibrant brand blues -> cohesive Lake Teal spectrum (#f0fdfa / #ccfbf1 / #2dd4bf / #14b8a6 / #0ea599 / #0d9488)
      if (l >= 0.90) {
        targetH = 169;
        targetS = clamp(s * 0.72, 0.45, 0.78);
        targetL = clamp(l, 0.94, 0.985);
      } else if (l >= 0.70) {
        targetH = 171;
        targetS = clamp(s * 0.80, 0.55, 0.80);
        targetL = clamp(l * 0.99, 0.68, 0.90);
      } else if (l >= 0.40) {
        targetH = 173;
        targetS = clamp(s * 0.88, 0.72, 0.86);
        targetL = clamp(l * 0.78, 0.34, 0.48);
      } else {
        targetH = 175;
        targetS = clamp(s * 0.88, 0.65, 0.85);
        targetL = clamp(l * 0.96, 0.16, 0.36);
      }
    } else {
      // Low-saturation blue-grays -> crisp mint-tinted minimalist neutrals (#f4f9f8 / #eceef0 / #bbcac6 / #6c7a77 / #3c4947 / #191c1e)
      targetH = 168;
      if (l >= 0.92) {
        targetS = clamp(s * 0.48, 0.08, 0.20);
        targetL = clamp(l, 0.95, 0.99);
      } else if (l >= 0.76) {
        targetS = clamp(s * 0.42, 0.08, 0.18);
        targetL = l;
      } else if (l >= 0.35) {
        targetS = clamp(s * 0.45, 0.06, 0.14);
        targetL = l;
      } else {
        targetH = 172;
        targetS = clamp(s * 0.32, 0.05, 0.12);
        targetL = clamp(l * 0.88, 0.09, 0.24);
      }
    }

    return hslToRgb(targetH, targetS, targetL);
  }

  function remapHexColor(hexStr) {
    var lower = hexStr.toLowerCase();
    if (EXACT_HEX_MAP[lower]) return EXACT_HEX_MAP[lower];

    var raw = lower.slice(1);
    var r, g, b, alphaHex = '';
    if (raw.length === 3) {
      r = parseInt(raw[0] + raw[0], 16);
      g = parseInt(raw[1] + raw[1], 16);
      b = parseInt(raw[2] + raw[2], 16);
    } else if (raw.length === 6) {
      r = parseInt(raw.slice(0, 2), 16);
      g = parseInt(raw.slice(2, 4), 16);
      b = parseInt(raw.slice(4, 6), 16);
    } else if (raw.length === 8) {
      r = parseInt(raw.slice(0, 2), 16);
      g = parseInt(raw.slice(2, 4), 16);
      b = parseInt(raw.slice(4, 6), 16);
      alphaHex = raw.slice(6, 8);
    } else {
      return hexStr;
    }

    var mapped = remapRgbToTeal(r, g, b);
    if (!mapped) return hexStr;
    return '#' + toHex2(mapped[0]) + toHex2(mapped[1]) + toHex2(mapped[2]) + alphaHex;
  }

  function remapStyleString(styleText) {
    if (!styleText) return styleText;
    // Fast-path skip if no hex or rgb color present
    if (styleText.indexOf('#') === -1 && styleText.indexOf('rgb') === -1) return styleText;

    var out = styleText.replace(/#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, function (match) {
      return remapHexColor(match);
    });

    out = out.replace(
      /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([0-9.]+%?))?\s*\)/gi,
      function (match, rs, gs, bs, alpha) {
        var r = parseInt(rs, 10);
        var g = parseInt(gs, 10);
        var b = parseInt(bs, 10);
        // Special luminous mint glow replacement for the CTA cyan radial highlight rgba(102,242,255,...)
        if (r >= 90 && r <= 120 && g >= 225 && b >= 245) {
          return alpha !== undefined
            ? 'rgba(153, 246, 228, ' + alpha + ')'
            : 'rgb(153, 246, 228)';
        }
        var mapped = remapRgbToTeal(r, g, b);
        if (!mapped) return match;
        if (alpha !== undefined) {
          return 'rgba(' + mapped[0] + ', ' + mapped[1] + ', ' + mapped[2] + ', ' + alpha + ')';
        }
        return 'rgb(' + mapped[0] + ', ' + mapped[1] + ', ' + mapped[2] + ')';
      }
    );

    return out;
  }

  function isInsideProtectedCbt(el) {
    if (!el || !el.closest) return false;
    return Boolean(el.closest('#qy-cbt-overlay, #qy-exam-center'));
  }

  function normalizeInlineStyles(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var styledEls = scope.querySelectorAll('[style]');
    for (var i = 0; i < styledEls.length; i++) {
      var el = styledEls[i];
      if (isInsideProtectedCbt(el)) continue;
      var cur = el.getAttribute('style');
      if (!cur) continue;
      if (el.dataset.qyStyleSource === cur) continue;

      var next = remapStyleString(cur);
      if (next !== cur) {
        el.setAttribute('style', next);
        el.dataset.qyStyleSource = next;
      } else {
        el.dataset.qyStyleSource = cur;
      }
    }
  }

  function isQrImage(img) {
    var src = (img.getAttribute('src') || '') + ' ' + (img.getAttribute('srcset') || '');
    var alt = img.getAttribute('alt') || '';
    return /qr/i.test(src) || /二维码|搜一搜/.test(alt);
  }

  function shouldHueShiftArtwork(srcStr) {
    if (!srcStr) return false;
    var lower = srcStr.toLowerCase();
    if (lower.indexOf('qr') !== -1 || lower.indexOf('home-practice-hero') !== -1) return false;
    for (var i = 0; i < TEAL_ART_PATTERNS.length; i++) {
      if (lower.indexOf(TEAL_ART_PATTERNS[i]) !== -1) return true;
    }
    return false;
  }

  function tagTealArtwork(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var imgs = scope.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (isInsideProtectedCbt(img) || isQrImage(img)) continue;
      var src = (img.getAttribute('src') || '') + ' ' + (img.getAttribute('srcset') || '');
      if (shouldHueShiftArtwork(src)) {
        img.classList.add('qy-art-teal');
      }
    }

    // Background image containers such as the quiz preview screenshot ('/home/qy-quiz.png')
    var bgNodes = scope.querySelectorAll('[style*="qy-quiz"]');
    for (var j = 0; j < bgNodes.length; j++) {
      if (!isInsideProtectedCbt(bgNodes[j])) {
        bgNodes[j].classList.add('qy-art-teal');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Homepage: Swap "刷题" and "网申" inside "四步走完一次校招"
  // Order becomes: 01 选岗 -> 02 网申 -> 03 刷题 -> 04 面试
  // ---------------------------------------------------------------------------
  function reorderFourCampusSteps() {
    var headings = document.querySelectorAll('h2');
    for (var i = 0; i < headings.length; i++) {
      var h2 = headings[i];
      if ((h2.textContent || '').trim() !== '四步走完一次校招') continue;

      var section = h2.closest('section');
      if (!section) continue;
      var ol = section.querySelector('ol');
      if (!ol) continue;

      var items = ol.children;
      if (items.length < 4) continue;

      var quizIdx = -1;
      var applyIdx = -1;

      for (var k = 0; k < items.length; k++) {
        var titleEl = items[k].querySelector('strong');
        var titleText = titleEl ? (titleEl.textContent || '').trim() : '';
        if (titleText === '刷题') quizIdx = k;
        if (titleText === '网申') applyIdx = k;
      }

      if (quizIdx !== -1 && applyIdx !== -1) {
        // React-safe visual reorder via CSS Grid/Flex order (never move React-managed <li> nodes in the DOM)
        for (var m = 0; m < items.length; m++) {
          var visualPos = m;
          if (m === quizIdx) visualPos = applyIdx;
          else if (m === applyIdx) visualPos = quizIdx;

          items[m].style.order = String(visualPos + 1);
          var numSpan = items[m].querySelector('div > span');
          if (
            numSpan &&
            numSpan.childNodes.length === 1 &&
            numSpan.firstChild.nodeType === 3 &&
            /^0\d$/.test((numSpan.firstChild.nodeValue || '').trim())
          ) {
            var targetLabel = '0' + String(visualPos + 1);
            if (numSpan.firstChild.nodeValue.trim() !== targetLabel) {
              numSpan.firstChild.nodeValue = targetLabel;
            }
          }
        }
      }
      ol.dataset.qyStepsOrder = 'select-apply-quiz-interview';
    }
  }

  // ---------------------------------------------------------------------------
  // Homepage: Refocus Primary Hero Banner onto Core Practice / Question Bank (刷题)
  // 100% React-safe (post-hydration text-node & attribute updates only)
  // ---------------------------------------------------------------------------
  function replaceSingleTextNode(el, nextText) {
    if (!el) return;
    if (el.childNodes.length === 1 && el.firstChild.nodeType === 3) {
      if (el.firstChild.nodeValue !== nextText) {
        el.firstChild.nodeValue = nextText;
      }
      return;
    }
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) {
        if (n.nodeValue !== nextText) n.nodeValue = nextText;
        return;
      }
    }
  }

  function upgradeHomepagePracticeHero() {
    if (window.location.pathname !== '/') return;
    var hero = document.querySelector('[data-mobile-block="hero"]');
    if (!hero) return;

    var HERO_ART_URL = '/hero/home-practice-hero.jpg';
    hero.classList.add('qy-practice-hero');

    // 1. Swap background <picture> artwork to native Lake Teal quiz/practice illustration
    var pic = hero.querySelector('picture');
    if (pic) {
      var sources = pic.querySelectorAll('source');
      for (var s = 0; s < sources.length; s++) {
        if (sources[s].getAttribute('srcset') !== HERO_ART_URL) {
          sources[s].setAttribute('srcset', HERO_ART_URL);
        }
      }
      var heroImg = pic.querySelector('img');
      if (heroImg) {
        if (heroImg.getAttribute('src') !== HERO_ART_URL) {
          heroImg.setAttribute('src', HERO_ART_URL);
        }
        if (heroImg.getAttribute('srcset') !== HERO_ART_URL) {
          heroImg.setAttribute('srcset', HERO_ART_URL);
        }
        heroImg.classList.remove('qy-art-teal');
        heroImg.classList.add('qy-hero-native-teal');
      }
    }

    // 2. Desktop foreground copy (max-w-xl)
    var deskWrap = hero.querySelector('.max-w-xl');
    if (deskWrap) {
      // Kicker ("智能岗位匹配引擎" -> "真题题库 · 智能刷题引擎")
      var kicker = deskWrap.querySelector('div.inline-flex');
      if (kicker) {
        for (var k = 0; k < kicker.childNodes.length; k++) {
          var kn = kicker.childNodes[k];
          if (kn.nodeType === 3 && kn.nodeValue && kn.nodeValue.indexOf('智能岗位') !== -1) {
            kn.nodeValue = '真题题库 · 智能刷题引擎';
          }
        }
      }

      // Headline ("央国企 智能选岗" -> "央国企 真题刷题")
      var h1 = deskWrap.querySelector('h1');
      if (h1) {
        for (var h = 0; h < h1.childNodes.length; h++) {
          var hn = h1.childNodes[h];
          if (hn.nodeType === 3 && hn.nodeValue && hn.nodeValue.indexOf('智能选岗') !== -1) {
            hn.nodeValue = hn.nodeValue.replace('智能选岗', '真题刷题');
          }
        }
      }

      // Subtitle
      var subP = deskWrap.querySelector('p');
      if (subP && (subP.textContent || '').indexOf('匹配岗位') !== -1) {
        replaceSingleTextNode(subP, '历年真题精讲，全真模拟机考');
      }

      // 4 Feature tags
      var tagMap = {
        '专业匹配': '历年真题',
        '地点筛选': '全真模考',
        '学历适配': '名师解析',
        '届别筛选': '错题巩固',
      };
      var tagSpans = deskWrap.querySelectorAll('div.flex-wrap > span');
      for (var t = 0; t < tagSpans.length; t++) {
        var curTag = (tagSpans[t].textContent || '').trim();
        if (tagMap[curTag]) {
          replaceSingleTextNode(tagSpans[t], tagMap[curTag]);
        }
      }
    }

    // 3. Desktop bottom white CTA bar ("累计 158,026 个校招岗位信息" + "智能选岗 →")
    var ctaBar = hero.querySelector('.rounded-full.bg-white');
    if (ctaBar) {
      var statSpan = ctaBar.querySelector('span.flex-1');
      if (statSpan) {
        var boldNum = statSpan.querySelector('b');
        if (boldNum && (boldNum.textContent || '').trim() === '158,026') {
          replaceSingleTextNode(boldNum, '300,000+');
        }
        for (var c = 0; c < statSpan.childNodes.length; c++) {
          var cn = statSpan.childNodes[c];
          if (cn.nodeType === 3 && cn.nodeValue && cn.nodeValue.indexOf('校招岗位') !== -1) {
            cn.nodeValue = ' 道央国企笔试真题与名师解析';
          }
        }
      }

      var ctaLink = ctaBar.querySelector('a');
      if (ctaLink) {
        if (ctaLink.getAttribute('href') === '/jobs') {
          ctaLink.setAttribute('href', '/categories');
        }
        if ((ctaLink.textContent || '').indexOf('智能选岗') !== -1) {
          replaceSingleTextNode(ctaLink, '开始刷题 →');
        }
        if (!ctaLink.dataset.qyHeroPracticeWired) {
          ctaLink.dataset.qyHeroPracticeWired = '1';
          ctaLink.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            window.location.href = '/categories';
          });
        }
      }
    }

    // 4. Mobile compact hero copy
    var mobWrap = hero.querySelector('div.sm\\:hidden');
    if (mobWrap) {
      var mobH1 = mobWrap.querySelector('h1');
      if (mobH1 && (mobH1.textContent || '').indexOf('智能选岗') !== -1) {
        replaceSingleTextNode(mobH1, '央国企真题刷题');
      }
      var mobPs = mobWrap.querySelectorAll('p');
      if (mobPs[0] && (mobPs[0].textContent || '').indexOf('岗位') !== -1) {
        replaceSingleTextNode(mobPs[0], '历年真题、全真模拟与错题本一站备考');
      }
      if (mobPs[1]) {
        var mobB = mobPs[1].querySelector('b');
        var mobS = mobPs[1].querySelector('span');
        if (mobB && (mobB.textContent || '').trim() === '158,026') {
          replaceSingleTextNode(mobB, '300,000+');
        }
        if (mobS && (mobS.textContent || '').indexOf('岗位') !== -1) {
          replaceSingleTextNode(mobS, '道笔试真题');
        }
      }
    }

    // 5. Mobile quick search form right below hero
    var mobSearch = document.querySelector('form[data-mobile-block="search"]');
    if (mobSearch) {
      if (mobSearch.getAttribute('action') === '/jobs') {
        mobSearch.setAttribute('action', '/categories');
      }
      var mobInput = mobSearch.querySelector('input[type="search"]');
      if (mobInput && (mobInput.getAttribute('placeholder') || '').indexOf('岗位') !== -1) {
        mobInput.setAttribute('placeholder', '搜企业、真题或题库名称');
        mobInput.setAttribute('aria-label', '搜索题库');
      }
      var mobBtn = mobSearch.querySelector('button[type="submit"]');
      if (mobBtn && (mobBtn.textContent || '').indexOf('选岗') !== -1) {
        replaceSingleTextNode(mobBtn, '开始刷题');
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Homepage:
  // 1. Replace 核心服务入口 6-card strip with 8-item (2x4) quick-entry card grid
  // 2. Remove subtitle ("从选岗、刷题到求职陪跑，按求职流程组织入口。")
  // 3. Remove Bento Showcase ("核心业务 · 企业真题") section
  // 4. Rename "今日热门 · 名企直击" -> "课程推荐" (desktop + mobile)
  // Strictly React-safe: never remove/replace React-owned DOM nodes.
  // ---------------------------------------------------------------------------
  var SERVICE_GRID_8_ITEMS = [
    {
      label: '职业测评',
      href: '/assessment',
      tone: 'mint',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-assess-a" x1="8" y1="8" x2="39" y2="40" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#14E2AC"/><stop offset="52%" stop-color="#0EA5A4"/><stop offset="100%" stop-color="#0284C7"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-assess-b" x1="18" y1="14" x2="31" y2="33" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FEF08A"/><stop offset="55%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#EA580C"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-assess-c" x1="33" y1="5" x2="43" y2="16" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#F97316"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<circle cx="23.5" cy="24.8" r="17.2" fill="#14B8A6" fill-opacity="0.14"/>' +
        '<circle cx="23.5" cy="24.8" r="14.2" fill="url(#qy-ic-assess-a)"/>' +
        '<path d="M13.2 16.4C15.8 12.8 20.1 10.9 24.8 11.2C27.5 11.4 30 12.4 32 14" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.6" stroke-linecap="round"/>' +
        '<circle cx="23.5" cy="24.8" r="10.2" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="1.35" stroke-dasharray="2.4 2.6"/>' +
        '<g class="qy-ic-spin" style="transform-origin:23.5px 24.8px">' +
        '<path d="M30.4 17.9L26.2 27.5L16.6 31.7L20.8 22.1L30.4 17.9Z" fill="#FFFFFF" fill-opacity="0.96"/>' +
        '<path d="M30.4 17.9L26.2 27.5L20.8 22.1L30.4 17.9Z" fill="url(#qy-ic-assess-b)"/>' +
        '<circle cx="23.5" cy="24.8" r="2.2" fill="#0F766E" stroke="#FFFFFF" stroke-width="1.2"/>' +
        '</g>' +
        '<g class="qy-ic-float">' +
        '<path d="M38 6.2L39.1 9.5L42.4 10.6L39.1 11.7L38 15L36.9 11.7L33.6 10.6L36.9 9.5L38 6.2Z" fill="url(#qy-ic-assess-c)"/>' +
        '<circle cx="9.2" cy="11.5" r="2" fill="#38BDF8" fill-opacity="0.8"/>' +
        '</g>' +
        '</svg>',
    },
    {
      label: '简历优化',
      href: '/resume-optimization',
      tone: 'teal',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-resume-a" x1="8" y1="8" x2="34" y2="40" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#2DD4BF"/><stop offset="52%" stop-color="#0D9488"/><stop offset="100%" stop-color="#0F766E"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-resume-b" x1="15" y1="6" x2="38" y2="34" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#7DD3FC"/><stop offset="100%" stop-color="#38BDF8"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-resume-c" x1="27" y1="26" x2="42" y2="42" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FBBF24"/><stop offset="52%" stop-color="#FB7185"/><stop offset="100%" stop-color="#E11D48"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<rect x="15" y="6.8" width="22.8" height="29.2" rx="5.5" transform="rotate(6 15 6.8)" fill="url(#qy-ic-resume-b)" fill-opacity="0.34"/>' +
        '<rect x="9.2" y="9.5" width="24.8" height="30.5" rx="5.5" fill="url(#qy-ic-resume-a)"/>' +
        '<path d="M13 11.4H30.2" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="1.3" stroke-linecap="round"/>' +
        '<rect x="13.2" y="14.2" width="8.4" height="9.4" rx="2.8" fill="#FFFFFF" fill-opacity="0.24"/>' +
        '<circle cx="17.4" cy="17.6" r="2.1" fill="#FFFFFF"/>' +
        '<path d="M14.7 22.2C14.9 20.9 16 20.2 17.4 20.2C18.8 20.2 19.9 20.9 20.1 22.2" stroke="#FFFFFF" stroke-width="1.55" stroke-linecap="round"/>' +
        '<rect x="23.8" y="15.4" width="6.8" height="2.2" rx="1.1" fill="#FFFFFF" fill-opacity="0.94"/>' +
        '<rect x="23.8" y="19.6" width="5.2" height="2.1" rx="1.05" fill="#CCFBF1" fill-opacity="0.82"/>' +
        '<rect x="13.2" y="27" width="14.6" height="2.2" rx="1.1" fill="#FFFFFF" fill-opacity="0.9"/>' +
        '<rect x="13.2" y="31.5" width="10.2" height="2.2" rx="1.1" fill="#FFFFFF" fill-opacity="0.65"/>' +
        '<g class="qy-ic-float">' +
        '<circle cx="34.2" cy="34" r="8.2" fill="#FFFFFF"/>' +
        '<circle cx="34.2" cy="34" r="6.7" fill="url(#qy-ic-resume-c)"/>' +
        '<path d="M31.1 34L33.2 36.1L37.4 31.8" stroke="#FFFFFF" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M39.5 9L40.3 11.2L42.5 12L40.3 12.8L39.5 15L38.7 12.8L36.5 12L38.7 11.2L39.5 9Z" fill="#F59E0B"/>' +
        '</g>' +
        '</svg>',
    },
    {
      label: '岗位筛选',
      href: '/jobs',
      tone: 'sky',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-jobs-a" x1="7" y1="9" x2="35" y2="37" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#38BDF8"/><stop offset="55%" stop-color="#3B82F6"/><stop offset="100%" stop-color="#4F46E5"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-jobs-b" x1="25" y1="22" x2="42" y2="41" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#2DD4BF"/><stop offset="100%" stop-color="#0D9488"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-jobs-c" x1="12" y1="6" x2="36" y2="26" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#818CF8"/><stop offset="100%" stop-color="#38BDF8"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<rect x="12.5" y="7.5" width="24.5" height="22" rx="5.5" fill="url(#qy-ic-jobs-c)" fill-opacity="0.28"/>' +
        '<rect x="7.5" y="11.5" width="27.5" height="25.2" rx="5.8" fill="url(#qy-ic-jobs-a)"/>' +
        '<rect x="12" y="16.2" width="11.5" height="2.6" rx="1.3" fill="#FFFFFF" fill-opacity="0.96"/>' +
        '<rect x="12" y="21.4" width="16.2" height="2.3" rx="1.15" fill="#E0F2FE" fill-opacity="0.82"/>' +
        '<rect x="12" y="26.8" width="9.2" height="4.2" rx="2.1" fill="#FDE047" fill-opacity="0.92"/>' +
        '<g class="qy-ic-float">' +
        '<circle cx="32.4" cy="31.5" r="8.6" fill="#FFFFFF"/>' +
        '<circle cx="32.4" cy="31.5" r="6" fill="#CCFBF1" stroke="url(#qy-ic-jobs-b)" stroke-width="2.6"/>' +
        '<path d="M37.4 36.5L41.2 40.3" stroke="url(#qy-ic-jobs-b)" stroke-width="3.1" stroke-linecap="round"/>' +
        '<circle cx="32.4" cy="31.5" r="2.1" fill="#0D9488"/>' +
        '</g>' +
        '</svg>',
    },
    {
      label: '激活兑换',
      href: '/redeem',
      tone: 'amber',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-redeem-a" x1="6" y1="12" x2="42" y2="37" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FDE047"/><stop offset="48%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#EA580C"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-redeem-b" x1="12" y1="7" x2="40" y2="28" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FDA4AF"/><stop offset="100%" stop-color="#FB923C"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-redeem-c" x1="13" y1="17" x2="25" y2="31" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#FEF3C7"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<rect x="11.5" y="8.5" width="28.5" height="20" rx="5" transform="rotate(8 11.5 8.5)" fill="url(#qy-ic-redeem-b)" fill-opacity="0.4"/>' +
        '<path d="M6.8 17.4C6.8 15 8.7 13.1 11.1 13.1H36.9C39.3 13.1 41.2 15 41.2 17.4V20.9C39.3 20.9 37.8 22.4 37.8 24.3C37.8 26.2 39.3 27.7 41.2 27.7V31.2C41.2 33.6 39.3 35.5 36.9 35.5H11.1C8.7 35.5 6.8 33.6 6.8 31.2V27.7C8.7 27.7 10.2 26.2 10.2 24.3C10.2 22.4 8.7 20.9 6.8 20.9V17.4Z" fill="url(#qy-ic-redeem-a)"/>' +
        '<line x1="28.4" y1="16" x2="28.4" y2="32.6" stroke="#FFFFFF" stroke-opacity="0.52" stroke-width="1.6" stroke-dasharray="2.4 2.4" stroke-linecap="round"/>' +
        '<g class="qy-ic-float">' +
        '<path d="M18.6 18.2L20.3 21.8L24.2 22.3L21.3 25L22.1 28.9L18.6 27L15.1 28.9L15.9 25L13 22.3L16.9 21.8L18.6 18.2Z" fill="url(#qy-ic-redeem-c)"/>' +
        '<path d="M10.5 7.4L11.2 9.4L13.2 10.1L11.2 10.8L10.5 12.8L9.8 10.8L7.8 10.1L9.8 9.4L10.5 7.4Z" fill="#FB7185"/>' +
        '</g>' +
        '<rect x="31.3" y="20.6" width="4.4" height="2.4" rx="1.2" fill="#FFFFFF" fill-opacity="0.92"/>' +
        '<rect x="31.3" y="25.3" width="3.4" height="2.4" rx="1.2" fill="#FEF3C7" fill-opacity="0.78"/>' +
        '</svg>',
    },
    {
      label: '笔试刷题',
      href: '/categories',
      tone: 'lake',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-written-a" x1="7" y1="8" x2="34" y2="41" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#2DD4BF"/><stop offset="55%" stop-color="#0EA5A4"/><stop offset="100%" stop-color="#0284C7"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-written-b" x1="25" y1="16" x2="42" y2="34" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FDBA74"/><stop offset="50%" stop-color="#F97316"/><stop offset="100%" stop-color="#E11D48"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<rect x="13.5" y="6.8" width="13.5" height="5.2" rx="2.6" fill="#0EA5E9" fill-opacity="0.34"/>' +
        '<rect x="8.2" y="9.5" width="25.8" height="30.8" rx="5.8" fill="url(#qy-ic-written-a)"/>' +
        '<rect x="15.5" y="7.5" width="11.2" height="4.2" rx="2.1" fill="#FFFFFF" fill-opacity="0.92"/>' +
        '<path d="M13 18.6L14.7 20.3L18.1 16.8" stroke="#FEF08A" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="20.6" y="17.5" width="8.6" height="2.4" rx="1.2" fill="#FFFFFF" fill-opacity="0.94"/>' +
        '<path d="M13 26L14.7 27.7L18.1 24.2" stroke="#FEF08A" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="20.6" y="24.9" width="7" height="2.4" rx="1.2" fill="#E0F2FE" fill-opacity="0.82"/>' +
        '<rect x="13" y="32.4" width="10.2" height="2.4" rx="1.2" fill="#FFFFFF" fill-opacity="0.68"/>' +
        '<g class="qy-ic-float">' +
        '<path d="M37.9 16.4L41.2 19.7C42.1 20.6 42.1 22.1 41.2 23L30 34.2L24.1 35.8L25.7 29.9L36.9 18.7C37.2 18.4 37.5 16.8 37.9 16.4Z" fill="#FFFFFF"/>' +
        '<path d="M37.5 17.6L39.9 20C40.5 20.6 40.5 21.6 39.9 22.2L29.6 32.5L25.6 33.6L26.7 29.6L37 19.3C37.2 19.1 37.3 17.8 37.5 17.6Z" fill="url(#qy-ic-written-b)"/>' +
        '<path d="M34.6 20.4L37.6 23.4" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/>' +
        '</g>' +
        '</svg>',
    },
    {
      label: '面试刷题',
      href: '/categories?tab=interview',
      tone: 'coral',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-interview-a" x1="7" y1="8" x2="35" y2="33" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FB7185"/><stop offset="52%" stop-color="#F43F5E"/><stop offset="100%" stop-color="#DB2777"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-interview-b" x1="18" y1="19" x2="42" y2="41" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#C084FC"/><stop offset="100%" stop-color="#EC4899"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-interview-c" x1="17" y1="13" x2="23" y2="27" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FFFFFF"/><stop offset="100%" stop-color="#FEF08A"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<path d="M20.5 19.8H35.6C38.4 19.8 40.8 22.1 40.8 24.9V31.6C40.8 34.4 38.4 36.7 35.6 36.7H33.9L35.4 40.6L30.2 36.7H20.5C17.7 36.7 15.4 34.4 15.4 31.6V24.9C15.4 22.1 17.7 19.8 20.5 19.8Z" fill="url(#qy-ic-interview-b)" fill-opacity="0.46"/>' +
        '<path d="M12.2 9.6H29.4C32.6 9.6 35.2 12.2 35.2 15.4V23.8C35.2 27 32.6 29.6 29.4 29.6H17.2L11.4 34.1L13.1 29.6H12.2C9 29.6 6.4 27 6.4 23.8V15.4C6.4 12.2 9 9.6 12.2 9.6Z" fill="url(#qy-ic-interview-a)"/>' +
        '<g class="qy-ic-float">' +
        '<rect x="13.4" y="16.8" width="2.9" height="6.2" rx="1.45" fill="#FFFFFF" fill-opacity="0.86"/>' +
        '<rect x="19.3" y="14.2" width="3" height="11.4" rx="1.5" fill="url(#qy-ic-interview-c)"/>' +
        '<rect x="25.3" y="16.8" width="2.9" height="6.2" rx="1.45" fill="#FFFFFF" fill-opacity="0.86"/>' +
        '<circle cx="38.2" cy="11.6" r="2.3" fill="#FBBF24"/>' +
        '</g>' +
        '</svg>',
    },
    {
      label: '笔试视频',
      href: '/written-guidance',
      tone: 'orange',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-wvideo-a" x1="7" y1="10" x2="41" y2="38" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FDBA74"/><stop offset="48%" stop-color="#F97316"/><stop offset="100%" stop-color="#E11D48"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-wvideo-b" x1="12" y1="6" x2="36" y2="25" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#FB923C"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<rect x="11.2" y="7.4" width="25.6" height="22" rx="5.5" fill="url(#qy-ic-wvideo-b)" fill-opacity="0.4"/>' +
        '<rect x="6.5" y="11.5" width="35" height="26" rx="6.8" fill="url(#qy-ic-wvideo-a)"/>' +
        '<g class="qy-ic-float">' +
        '<path d="M20.6 18.6C20.6 17.5 21.8 16.8 22.8 17.4L30.4 22C31.3 22.5 31.3 23.9 30.4 24.4L22.8 29C21.8 29.6 20.6 28.9 20.6 27.8V18.6Z" fill="#FFFFFF"/>' +
        '</g>' +
        '<rect x="11.8" y="32.2" width="24.4" height="2.5" rx="1.25" fill="#FFFFFF" fill-opacity="0.34"/>' +
        '<rect x="11.8" y="32.2" width="13.5" height="2.5" rx="1.25" fill="#FEF08A"/>' +
        '<circle cx="25.3" cy="33.4" r="2.3" fill="#FFFFFF" stroke="#F97316" stroke-width="1"/>' +
        '</svg>',
    },
    {
      label: '面试视频',
      href: '/peipei-preview?focus=interview',
      tone: 'jade',
      svg:
        '<svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="qy-ic-ivideo-a" x1="6" y1="10" x2="36" y2="38" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#818CF8"/><stop offset="52%" stop-color="#6366F1"/><stop offset="100%" stop-color="#4338CA"/>' +
        '</linearGradient>' +
        '<linearGradient id="qy-ic-ivideo-b" x1="31" y1="14" x2="43" y2="33" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0%" stop-color="#34D399"/><stop offset="100%" stop-color="#0D9488"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<path d="M32.4 20.4L39.6 16.1C40.9 15.3 42.5 16.2 42.5 17.7V30.3C42.5 31.8 40.9 32.7 39.6 31.9L32.4 27.6V20.4Z" fill="url(#qy-ic-ivideo-b)"/>' +
        '<rect x="6" y="11.5" width="28" height="25" rx="6.6" fill="url(#qy-ic-ivideo-a)"/>' +
        '<circle cx="20" cy="20.4" r="4" fill="#FFFFFF"/>' +
        '<path d="M13.4 30.6C13.8 27.5 16.5 25.8 20 25.8C23.5 25.8 26.2 27.5 26.6 30.6" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>' +
        '<g class="qy-ic-float">' +
        '<circle cx="11.2" cy="16.2" r="2.2" fill="#FB7185" stroke="#FFFFFF" stroke-width="1.2"/>' +
        '</g>' +
        '</svg>',
    },
  ];

  function bindServiceCard3DTilt(cardEl, iconBoxEl) {
    if (!cardEl || !iconBoxEl) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    if (window.matchMedia && !window.matchMedia('(hover: hover)').matches) {
      return;
    }

    cardEl.addEventListener('mousemove', function (e) {
      var rect = cardEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var rotY = (px - 0.5) * 24;
      var rotX = (0.5 - py) * 24;
      iconBoxEl.style.setProperty('--rx', rotX.toFixed(2) + 'deg');
      iconBoxEl.style.setProperty('--ry', rotY.toFixed(2) + 'deg');
      iconBoxEl.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      iconBoxEl.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });

    cardEl.addEventListener('mouseleave', function () {
      iconBoxEl.style.setProperty('--rx', '0deg');
      iconBoxEl.style.setProperty('--ry', '0deg');
      iconBoxEl.style.setProperty('--gx', '30%');
      iconBoxEl.style.setProperty('--gy', '20%');
    });
  }

  function upgradeHomepageSections() {
    if (window.location.pathname !== '/') return;

    // 1 & 4: Core Services section — hide subtitle, hide legacy 6-card strip, append 8-item 2x4 grid
    var servicesSection = document.querySelector('section[data-mobile-block="services"]');
    if (servicesSection) {
      var subtitlePs = servicesSection.querySelectorAll('p');
      for (var pIdx = 0; pIdx < subtitlePs.length; pIdx++) {
        var pTxt = (subtitlePs[pIdx].textContent || '').trim();
        if (pTxt.indexOf('从选岗、刷题到求职陪跑') !== -1) {
          subtitlePs[pIdx].style.display = 'none';
        }
      }

      // Hide React-owned legacy 6-card container safely
      var directDivs = servicesSection.children;
      for (var dIdx = 0; dIdx < directDivs.length; dIdx++) {
        var childDiv = directDivs[dIdx];
        if (
          childDiv.tagName === 'DIV' &&
          !childDiv.dataset.qyServicesV2 &&
          !childDiv.querySelector('h2')
        ) {
          childDiv.style.display = 'none';
        }
      }

      if (!servicesSection.querySelector('[data-qy-services-v2="1"]')) {
        var grid = document.createElement('div');
        grid.className = 'qy-services-grid-8';
        grid.setAttribute('data-qy-services-v2', '1');
        grid.setAttribute('role', 'navigation');
        grid.setAttribute('aria-label', '核心服务入口');

        for (var sIdx = 0; sIdx < SERVICE_GRID_8_ITEMS.length; sIdx++) {
          var item = SERVICE_GRID_8_ITEMS[sIdx];
          var a = document.createElement('a');
          a.className = 'qy-svc8-item';
          a.setAttribute('href', item.href);

          var iconBox = document.createElement('span');
          iconBox.className = 'qy-svc8-icon qy-svc8-icon--' + item.tone;
          iconBox.innerHTML =
            '<span class="qy-svc8-glare" aria-hidden="true"></span>' +
            '<span class="qy-svc8-svg">' +
            item.svg +
            '</span>';

          var labelEl = document.createElement('span');
          labelEl.className = 'qy-svc8-label';
          labelEl.textContent = item.label;

          a.appendChild(iconBox);
          a.appendChild(labelEl);
          bindServiceCard3DTilt(a, iconBox);
          grid.appendChild(a);
        }

        servicesSection.appendChild(grid);
      }
    }

    // 2: Hide Bento Showcase section ("核心业务 · 企业真题" / "笔试助攻：按目标企业 1v1 考前辅导")
    var allSections = document.querySelectorAll('main section');
    for (var i = 0; i < allSections.length; i++) {
      var sec = allSections[i];
      if (sec.dataset.mobileBlock) continue;
      var secText = sec.textContent || '';
      if (
        secText.indexOf('核心业务 · 企业真题') !== -1 ||
        (secText.indexOf('笔试真题') !== -1 &&
          secText.indexOf('面试辅导') !== -1 &&
          secText.indexOf('职业规划') !== -1)
      ) {
        sec.style.display = 'none';
        sec.dataset.qyHiddenBento = '1';
      }
    }

    // 3: Rename "今日热门 · 名企直击" -> "课程推荐" (both mobile & desktop)
    var headings = document.querySelectorAll('main section h2');
    for (var hIdx = 0; hIdx < headings.length; hIdx++) {
      var h2 = headings[hIdx];
      var h2Text = (h2.textContent || '').trim();
      if (h2Text.indexOf('今日热门') !== -1) {
        var replaced = false;
        for (var cIdx = 0; cIdx < h2.childNodes.length; cIdx++) {
          var cn = h2.childNodes[cIdx];
          if (cn.nodeType === 3) {
            if (!replaced) {
              cn.nodeValue = '课程推荐';
              replaced = true;
            } else {
              cn.nodeValue = '';
            }
          } else if (cn.nodeType === 1) {
            cn.style.display = 'none';
          }
        }
        var parentSec = h2.closest('section');
        if (parentSec) {
          if (parentSec.dataset.mobileBlock !== 'hot') {
            parentSec.dataset.qyCourseRec = '1';
          }
          hideCourseCardTagRows(parentSec);
        }
      } else if (h2Text === '课程推荐') {
        var recSec = h2.closest('section');
        if (recSec) {
          if (recSec.dataset.mobileBlock !== 'hot') {
            recSec.dataset.qyCourseRec = '1';
          }
          hideCourseCardTagRows(recSec);
        }
      }
    }
  }

  function hideCourseCardTagRows(section) {
    if (!section) return;
    // Desktop grid cards: <a> > first child <div> containing pill <span> tags before <h3>
    var deskCards = section.querySelectorAll('div.grid > a');
    for (var i = 0; i < deskCards.length; i++) {
      var firstChild = deskCards[i].firstElementChild;
      if (firstChild && firstChild.tagName === 'DIV' && firstChild.querySelector('span.rounded-full')) {
        firstChild.style.display = 'none';
        firstChild.dataset.qyHiddenCardTags = '1';
      }
    }
    // Mobile hot list cards: <a> > <span> > first child <span> containing pill <span> tags
    if (section.dataset.mobileBlock === 'hot') {
      var mobCards = section.querySelectorAll('a > span');
      for (var j = 0; j < mobCards.length; j++) {
        var tagSpan = mobCards[j].firstElementChild;
        if (tagSpan && tagSpan.tagName === 'SPAN' && tagSpan.querySelector('span.rounded-full')) {
          tagSpan.style.display = 'none';
          tagSpan.dataset.qyHiddenCardTags = '1';
        }
      }
    }
  }

  // Keep local theme copy consistent with the unified fresh Teal visual identity
  function harmonizeThemeCopy() {
    var paras = document.querySelectorAll('main p');
    for (var i = 0; i < paras.length; i++) {
      var p = paras[i];
      var fullTxt = (p.textContent || '').trim();
      if (fullTxt.indexOf('从锁定岗位到拿下面试') !== -1) {
        p.style.display = 'none';
        p.setAttribute('aria-hidden', 'true');
        continue;
      }
      if (p.childNodes.length === 1 && p.firstChild.nodeType === 3) {
        var txt = p.firstChild.nodeValue;
        if (txt && txt.indexOf('蓝色信息海报') !== -1) {
          p.firstChild.nodeValue = txt.replace('蓝色信息海报', '青绿信息海报');
        }
      }
    }
    var spans = document.querySelectorAll('main a > span');
    for (var j = 0; j < spans.length; j++) {
      if ((spans[j].textContent || '').trim() === '按企业1v1辅导') {
        spans[j].style.display = 'none';
      }
    }
  }

  var FOOTER_CAREER_SERVICE_ITEMS = [
    { label: '选岗中心', href: '/jobs' },
    { label: '简历与网申', href: '/resume-optimization' },
    { label: '投递记录', href: '/jobs/applications' },
    { label: '职业测评', href: '/assessment' },
  ];

  function consolidateSiteFooter() {
    var footer = document.querySelector('footer.site-footer');
    if (!footer) return;

    var jobNav = footer.querySelector('nav[aria-label="求职"]');
    var svcNav = footer.querySelector('nav[aria-label="服务"]');
    if (!jobNav || !svcNav || !jobNav.parentElement) return;

    jobNav.style.display = 'none';
    jobNav.setAttribute('aria-hidden', 'true');
    svcNav.style.display = 'none';
    svcNav.setAttribute('aria-hidden', 'true');

    var navWrap = jobNav.parentElement;
    if (!navWrap.querySelector('nav[data-qy-footer-merged-col="1"]')) {
      var mergedNav = document.createElement('nav');
      mergedNav.setAttribute('aria-label', '求职服务');
      mergedNav.setAttribute('data-qy-footer-merged-col', '1');

      var heading = document.createElement('h2');
      heading.className =
        'footer-group-title relative pl-2.5 mb-3.5 text-[13px] font-bold tracking-wide text-foreground';
      heading.textContent = '求职服务';

      var list = document.createElement('ul');
      list.className = 'flex flex-col gap-2.5';

      for (var i = 0; i < FOOTER_CAREER_SERVICE_ITEMS.length; i++) {
        var entry = FOOTER_CAREER_SERVICE_ITEMS[i];
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.className =
          'inline-block text-[13px] text-muted transition-all duration-200 hover:translate-x-0.5 hover:text-primary';
        a.setAttribute('href', entry.href);
        a.textContent = entry.label;
        li.appendChild(a);
        list.appendChild(li);
      }

      mergedNav.appendChild(heading);
      mergedNav.appendChild(list);
      navWrap.insertBefore(mergedNav, jobNav);
    }

    navWrap.setAttribute('data-qy-footer-navs', '3');
    if (navWrap.parentElement) {
      navWrap.parentElement.setAttribute('data-qy-footer-grid', '3');
    }
    footer.setAttribute('data-qy-footer-merged', '1');
  }

  var syncTimer = null;
  function runFullSync() {
    normalizeInlineStyles(document);
    tagTealArtwork(document);
    upgradeHomepagePracticeHero();
    upgradeHomepageSections();
    reorderFourCampusSteps();
    consolidateSiteFooter();
    harmonizeThemeCopy();
  }

  function scheduleSync(delayMs) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(runFullSync, delayMs || 40);
  }

  function setupObservers() {
    if (!document.body || typeof MutationObserver === 'undefined') return;

    var observer = new MutationObserver(function (mutations) {
      var needsSync = false;
      for (var i = 0; i < mutations.length; i++) {
        var mut = mutations[i];
        if (mut.target && isInsideProtectedCbt(mut.target)) continue;
        if (mut.type === 'childList' && mut.addedNodes && mut.addedNodes.length) {
          needsSync = true;
          break;
        }
        if (mut.type === 'attributes' && mut.attributeName === 'style') {
          var el = mut.target;
          if (el && el.nodeType === 1 && el.getAttribute('style') !== el.dataset.qyStyleSource) {
            needsSync = true;
            break;
          }
        }
      }
      if (needsSync) {
        scheduleSync(32);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style'],
    });

    // Re-sync cleanly on SPA route changes
    var origPush = history.pushState;
    var origReplace = history.replaceState;
    history.pushState = function () {
      var res = origPush.apply(this, arguments);
      scheduleSync(60);
      setTimeout(runFullSync, 280);
      return res;
    };
    history.replaceState = function () {
      var res = origReplace.apply(this, arguments);
      scheduleSync(60);
      return res;
    };
    window.addEventListener('popstate', function () {
      scheduleSync(60);
      setTimeout(runFullSync, 280);
    });
  }

  function isReactHydrated() {
    var targets = [
      document.body,
      document.querySelector('.site-shell'),
      document.querySelector('main'),
      document.querySelector('header'),
    ];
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

  function waitForHydration(cb) {
    var done = false;
    var attempts = 0;
    var maxAttempts = 20;

    function finish() {
      if (done) return;
      done = true;
      requestAnimationFrame(function () {
        setTimeout(cb, 90);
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

  function init() {
    waitForHydration(function () {
      runFullSync();
      setTimeout(runFullSync, 320);
      setupObservers();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
