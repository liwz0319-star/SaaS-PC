(function () {
  'use strict';

  if (typeof window === 'undefined' || window.__qyBankExamInitialized) return;
  window.__qyBankExamInitialized = true;

  var STORAGE_KEY = 'qy_bank_progress_v1';

  var LOCK_SVG =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="5" y="11" width="14" height="10" rx="2"></rect>' +
    '<path d="M8 11V7a4 4 0 0 1 8 0v4"></path>' +
    '</svg>';

  var CANDIDATE_AVATAR_SVG =
    '<svg viewBox="0 0 80 88" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M40 12C29.5 12 22 19.6 22 29.8C22 40.5 29.2 49 40 49C50.8 49 58 40.5 58 29.8C58 19.6 50.5 12 40 12Z" fill="#DCEBFB"/>' +
    '<path d="M23 27C24.5 18.5 31 14 40 14C49 14 55.5 18.5 57 27C54 22.5 48.5 21 40 21C31.5 21 26 22.5 23 27Z" fill="#0F4E9E"/>' +
    '<path d="M12 86C13.5 67 24.5 56 40 56C55.5 56 66.5 67 68 86H12Z" fill="#DCEBFB"/>' +
    '<path d="M32 57L40 73L48 57L44.5 56L40 64L35.5 56L32 57Z" fill="#1767C2"/>' +
    '<path d="M38.2 64L40 82L41.8 64H38.2Z" fill="#1767C2"/>' +
    '</svg>';

  // ---------------------------------------------------------------------------
  // 1. Persistence Helpers (Mastery & Answered Progress)
  // ---------------------------------------------------------------------------
  function loadProgressMap() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveProgressMap(map) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function getBankProgress(key) {
    var map = loadProgressMap();
    var entry = map[key];
    if (!entry) return { done: 0, correct: 0, mastery: 0 };
    var done = Math.max(0, Number(entry.done) || 0);
    var correct = Math.max(0, Math.min(done, Number(entry.correct) || 0));
    var mastery = done > 0 ? Math.round((correct / done) * 100) : 0;
    return { done: done, correct: correct, mastery: mastery };
  }

  function recordBankProgress(key, answeredCount, correctCount) {
    if (!key) return;
    var map = loadProgressMap();
    var prev = map[key] || { done: 0, correct: 0 };
    var nextDone = Math.max(prev.done || 0, answeredCount);
    var nextCorrect = Math.max(prev.correct || 0, correctCount);
    if (nextCorrect > nextDone) nextCorrect = nextDone;
    map[key] = {
      done: nextDone,
      correct: nextCorrect,
      updatedAt: Date.now(),
    };
    saveProgressMap(map);
    refreshAllProgressDisplays();
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hashNum(str, min, max) {
    var h = 5381;
    var s = String(str || 'qy');
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    }
    return min + (h % Math.max(1, max - min + 1));
  }

  // Extract real question counts from embedded Next.js flight payload in <script> tags
  var embeddedCountMap = null;
  function getEmbeddedCountMap() {
    if (embeddedCountMap) return embeddedCountMap;
    embeddedCountMap = {};
    try {
      var scripts = document.querySelectorAll('script');
      var re = /\\?"href\\?":\\?"(\/banks\/[^"\\]+)\\?"[^}]{0,120}\\?"count\\?":(\d+)/g;
      for (var i = 0; i < scripts.length; i++) {
        var text = scripts[i].textContent || '';
        if (text.indexOf('"/banks/') === -1 && text.indexOf('\\"href\\"') === -1) continue;
        var m;
        while ((m = re.exec(text)) !== null) {
          embeddedCountMap[m[1]] = parseInt(m[2], 10);
        }
      }
    } catch (e) {
      // ignore parse issues
    }
    return embeddedCountMap;
  }

  function getCurrentEnterpriseName() {
    var h1 = document.querySelector('main h1');
    if (h1) {
      var text = (h1.textContent || '').trim();
      var bracketMatch = text.match(/【([^】]+)】/);
      if (bracketMatch) return bracketMatch[1];
      if (text && text !== '题库' && text !== '随机刷题') return text;
    }
    var crumbs = document.querySelectorAll('main nav a, main nav span');
    for (var i = crumbs.length - 1; i >= 0; i--) {
      var txt = (crumbs[i].textContent || '').trim();
      if (txt && txt !== '/' && txt !== '›' && txt !== '题库' && txt !== '首页') {
        return txt;
      }
    }
    return '青云求职';
  }

  function isCourseUnlocked(text, path) {
    if (window.QYCourseAccess && typeof window.QYCourseAccess.isUnlocked === 'function') {
      return window.QYCourseAccess.isUnlocked(text, path);
    }
    return false;
  }

  function refreshAllProgressDisplays() {
    var nodes = document.querySelectorAll('[data-qy-progress-key]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-qy-progress-key');
      var total = parseInt(el.getAttribute('data-qy-total') || '100', 10);
      var prog = getBankProgress(key);
      var doneDisplay = Math.min(prog.done, total);

      var countEl = el.querySelector('[data-qy-count-display]');
      if (countEl) {
        countEl.innerHTML = '<strong>' + doneDisplay + '</strong>/' + total;
      }
      var masteryTextEl = el.querySelector('[data-qy-mastery-text]');
      if (masteryTextEl) {
        masteryTextEl.textContent = '掌握度: ' + prog.mastery + '%';
      }
      var masteryFillEl = el.querySelector('[data-qy-mastery-fill]');
      if (masteryFillEl) {
        masteryFillEl.style.width = prog.mastery + '%';
      }
      var btnEl = el.querySelector('[data-qy-trial-trigger]');
      if (btnEl && prog.done > 0) {
        btnEl.innerHTML = LOCK_SVG + '<span>继续试做 (' + Math.min(prog.done, 5) + '/5)</span>';
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Enhance Question Bank Pages (/categories, /categories/:slug, /banks/:slug)
  // ---------------------------------------------------------------------------
  function enhanceEnterpriseCatalogPage() {
    var catalog = document.getElementById('category-catalog');
    var enterpriseName = getCurrentEnterpriseName();
    var enterpriseKey = 'cat:' + window.location.pathname;

    // A. Upgrade "模拟机考" card with custom paper builder entry (100% React-safe: never remove/replace React nodes)
    var examCard = document.querySelector('[data-testid="enterprise-exam-card"]');
    if (examCard && !examCard.dataset.qyEnhanced) {
      examCard.dataset.qyEnhanced = '1';
      var heading = examCard.querySelector('h2');
      if (heading && heading.childNodes.length === 1 && heading.firstChild.nodeType === 3) {
        heading.firstChild.nodeValue = '模拟机考 · 自由组卷';
      }
      var desc = examCard.querySelector('p');
      if (desc && desc.parentNode && !examCard.querySelector('.qy-exam-custom-desc')) {
        desc.style.display = 'none';
        var customDesc = document.createElement('p');
        customDesc.className = 'text-sm text-muted mt-1 qy-exam-custom-desc';
        customDesc.textContent =
          '支持按单选 / 多选 / 判断 / 填空 / 问答自由配置题数与分值，一键进入全真模拟考场';
        desc.parentNode.appendChild(customDesc);
      }
      var existingBtn = examCard.querySelector('button[data-testid="category-purchase-external-open"]');
      var actionsWrap = document.createElement('div');
      actionsWrap.className = 'qy-exam-card-actions';

      var mockBtn = document.createElement('button');
      mockBtn.type = 'button';
      mockBtn.className = 'qy-mock-launch-btn';
      mockBtn.textContent = '模拟考试 · 自定义组卷';
      mockBtn.addEventListener('click', function () {
        openPaperBuilder({
          enterpriseName: enterpriseName,
          progressKey: enterpriseKey,
        });
      });
      actionsWrap.appendChild(mockBtn);

      if (existingBtn) {
        existingBtn.style.display = 'none';
      }
      examCard.appendChild(actionsWrap);
    }

    if (!catalog) return;

    var countMap = getEmbeddedCountMap();
    var cards = catalog.querySelectorAll('.content-card');

    for (var c = 0; c < cards.length; c++) {
      var card = cards[c];
      var headerBtn = card.querySelector(':scope > button');
      var bodyWrap = card.querySelector(':scope > div');
      var links = bodyWrap ? bodyWrap.querySelectorAll('a[href]') : [];

      if (!card.dataset.qyCatalogEnhanced) {
        card.dataset.qyCatalogEnhanced = '1';

        if (headerBtn && bodyWrap) {
          if (links.length > 0 && !headerBtn.querySelector('.qy-catalog-header-count')) {
            var countLabel = document.createElement('span');
            countLabel.className = 'qy-catalog-header-count';
            countLabel.textContent = '共 ' + links.length + ' 套试卷';
            headerBtn.appendChild(countLabel);
          }

          // Only attach a fallback accordion toggle if React is not managing this button
          var hasReactProps = Object.keys(headerBtn).some(function (k) {
            return k.indexOf('__reactProps$') === 0;
          });
          if (!hasReactProps) {
            (function (btn, panel) {
              btn.addEventListener('click', function () {
                var isHidden = panel.style.display === 'none';
                panel.style.display = isHidden ? '' : 'none';
                var chev = btn.querySelector('svg:last-child');
                if (chev) {
                  chev.style.transform = isHidden ? 'rotate(180deg)' : 'rotate(0deg)';
                }
              });
            })(headerBtn, bodyWrap);
          }
        }
      }

      // Enhance each bank paper link WITHOUT overwriting React children (append .qy-bank-row, CSS hides original children)
      for (var i = 0; i < links.length; i++) {
        var link = links[i];
        if (link.dataset.qyRowEnhanced) continue;
        link.dataset.qyRowEnhanced = '1';

        var href = link.getAttribute('href') || '';
        var titleSpan =
          link.querySelector('span.flex-1') || link.querySelector('span:nth-of-type(2)');
        var titleText = titleSpan ? titleSpan.textContent.trim() : link.textContent.trim();
        if (!titleText) continue;

        var isFileDoc = /\.(pdf|docx?|pptx?|xlsx?|zip)$/i.test(titleText);
        var isQuizTitle = /刷题|题库|真题|模拟|行测|专练|练习|冲刺|面试题|背题/.test(titleText);
        var isQuiz =
          !isFileDoc &&
          (href.indexOf('/banks/') === 0 ||
            href.indexOf('/interview/') === 0 ||
            href.indexOf('/practice/') === 0 ||
            isQuizTitle);

        var totalQuestions = countMap[href] || (isQuiz ? hashNum(href + titleText, 60, 120) : 0);
        var progKey = 'bank:' + href;
        var prog = getBankProgress(progKey);
        var doneDisplay = totalQuestions > 0 ? Math.min(prog.done, totalQuestions) : 0;
        var rowUnlocked =
          isCourseUnlocked(enterpriseName + ' ' + titleText, href) ||
          isCourseUnlocked(enterpriseName, window.location.pathname);

        var rowEl = document.createElement('div');
        rowEl.className = 'qy-bank-row';
        rowEl.setAttribute('data-qy-progress-key', progKey);
        rowEl.setAttribute('data-qy-total', String(totalQuestions));
        rowEl.innerHTML =
          '  <div class="qy-bank-row__left">' +
          '    <span class="qy-bank-row__marker ' +
          (isQuiz ? '' : 'qy-bank-row__marker--doc') +
          '" aria-hidden="true"></span>' +
          '    <div class="qy-bank-row__info">' +
          '      <div class="qy-bank-row__title">' +
          escapeHtml(titleText) +
          '</div>' +
          (isQuiz
            ? '      <div class="qy-bank-row__mastery">' +
              '        <span data-qy-mastery-text>掌握度: ' +
              prog.mastery +
              '%</span>' +
              '        <span class="qy-bank-row__mastery-bar" aria-hidden="true">' +
              '          <span class="qy-bank-row__mastery-fill" data-qy-mastery-fill style="width:' +
              prog.mastery +
              '%"></span>' +
              '        </span>' +
              '      </div>'
            : '      <div class="qy-bank-row__mastery">备考文档</div>') +
          '    </div>' +
          '  </div>' +
          '  <div class="qy-bank-row__right">' +
          (isQuiz
            ? '    <span class="qy-bank-row__count" data-qy-count-display><strong>' +
              doneDisplay +
              '</strong>/' +
              totalQuestions +
              '</span>' +
              (rowUnlocked
                ? ''
                : '    <button type="button" class="qy-trial-btn" data-qy-trial-trigger="1">' +
                  LOCK_SVG +
                  '<span>' +
                  (prog.done > 0 ? '继续试做 (' + Math.min(prog.done, 5) + '/5)' : '试做5题') +
                  '</span></button>')
            : '    <span class="qy-bank-row__count">备考资料</span>') +
          '  </div>';

        link.appendChild(rowEl);

        if (isQuiz) {
          var trialBtn = rowEl.querySelector('[data-qy-trial-trigger]');
          if (trialBtn) {
            (function (bSlug, bTitle, pKey, bTotal) {
              trialBtn.addEventListener('click', function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                openTrialModal({
                  bankSlug: bSlug,
                  bankTitle: bTitle,
                  progressKey: pKey,
                  totalCount: bTotal,
                  enterpriseName: enterpriseName,
                });
              });
            })(href, titleText, progKey, totalQuestions);
          }

          // When unlocked (or when link points to /interview/ref- which upstream leaves blank anonymously),
          // launch the full-screen Image 3 Brush-Question Studio directly on click!
          (function (anchorEl, bSlug, bTitle, pKey, bTotal) {
            anchorEl.addEventListener('click', function (ev) {
              var target = ev.target;
              if (target && target.closest && target.closest('[data-qy-trial-trigger]')) return;
              var unlockedNow =
                isCourseUnlocked(enterpriseName + ' ' + bTitle, bSlug) ||
                isCourseUnlocked(enterpriseName, window.location.pathname);
              var isRefRoute = bSlug.indexOf('/interview/') === 0 || bSlug.indexOf('/practice/') === 0;
              if ((unlockedNow || isRefRoute) && window.QYPracticeStudio && typeof window.QYPracticeStudio.open === 'function') {
                ev.preventDefault();
                ev.stopPropagation();
                window.QYPracticeStudio.open({
                  bankKey: bSlug,
                  progressKey: pKey,
                  bankTitle: bTitle,
                  enterpriseName: enterpriseName,
                  totalCount: bTotal,
                });
              }
            }, true);
          })(link, href, titleText, progKey, totalQuestions);
        } else if (rowUnlocked) {
          (function (anchorEl, docTitle) {
            anchorEl.addEventListener('click', function (ev) {
              if (window.QYPracticeStudio && typeof window.QYPracticeStudio.openDocPreview === 'function') {
                ev.preventDefault();
                ev.stopPropagation();
                window.QYPracticeStudio.openDocPreview(docTitle, enterpriseName, docTitle);
              }
            });
          })(link, titleText);
        }
      }
    }
  }

  function enhanceCategoriesDirectoryPage() {
    var onDirPage = window.location.pathname === '/categories' || window.location.pathname === '/banks';
    var existingBanner = document.getElementById('qy-dir-mock-banner');
    if (!onDirPage) {
      if (existingBanner && existingBanner.parentNode) {
        existingBanner.parentNode.removeChild(existingBanner);
      }
      return;
    }

    // 1. Add prominent Custom Mock Exam banner visible on both desktop and mobile
    var deskGate = document.querySelector('.cat-desk-gate');
    if (deskGate && deskGate.parentNode && !existingBanner) {
      var banner = document.createElement('section');
      banner.id = 'qy-dir-mock-banner';
      banner.className = 'qy-dir-mock-banner';
      banner.innerHTML =
        '<div>' +
        '  <h2 class="qy-dir-mock-banner__title">全真模拟机考 · 自由组卷系统</h2>' +
        '  <p class="qy-dir-mock-banner__sub">自由配置单选、多选、判断、填空与问答题数及分值，一键进入全真模拟考场</p>' +
        '</div>' +
        '<div class="qy-dir-mock-banner__actions">' +
        '  <button type="button" class="qy-mock-launch-btn" id="qy-dir-open-builder">模拟考试 · 自定义组卷</button>' +
        '</div>';
      deskGate.parentNode.appendChild(banner);

      var openBtn = document.getElementById('qy-dir-open-builder');
      if (openBtn) {
        openBtn.addEventListener('click', function () {
          openPaperBuilder({
            enterpriseName: '银行校招综合',
            progressKey: 'cat:/categories',
          });
        });
      }
    }

    // 2. Enhance desktop enterprise cards with 题目数量 + 掌握度 + 试做5题 button
    var cards = document.querySelectorAll('main a.card.content-card[href^="/categories/"]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.dataset.qyDirCardEnhanced) continue;
      card.dataset.qyDirCardEnhanced = '1';

      var href = card.getAttribute('href') || '';
      var h3 = card.querySelector('h3');
      var name = h3 ? h3.textContent.trim() : card.textContent.trim();
      var total = hashNum(href + name, 420, 2680);
      var progKey = 'cat:' + href;
      var prog = getBankProgress(progKey);

      card.setAttribute('data-qy-progress-key', progKey);
      card.setAttribute('data-qy-total', String(total));

      var meta = document.createElement('div');
      meta.className = 'qy-card-meta-strip';
      meta.innerHTML =
        '<span data-qy-count-display><strong>' +
        Math.min(prog.done, total) +
        '</strong>/' +
        total +
        '题</span>' +
        '<span aria-hidden="true">·</span>' +
        '<span data-qy-mastery-text>掌握度: ' +
        prog.mastery +
        '%</span>';
      card.appendChild(meta);

      if (!isCourseUnlocked(name, href)) {
        var trialBtn = document.createElement('button');
        trialBtn.type = 'button';
        trialBtn.className = 'qy-card-trial-link';
        trialBtn.setAttribute('data-qy-trial-trigger', '1');
        trialBtn.innerHTML = LOCK_SVG + '<span>试做5题</span>';
        (function (bHref, bName, pKey, bTotal) {
          trialBtn.addEventListener('click', function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            openTrialModal({
              bankSlug: bHref,
              bankTitle: bName + ' 精选真题试做',
              progressKey: pKey,
              totalCount: bTotal,
              enterpriseName: bName,
            });
          });
        })(href, name, progKey, total);
        card.appendChild(trialBtn);
      }
    }
  }

  function enhanceSingleBankDetailPage() {
    if (window.location.pathname.indexOf('/banks/') !== 0) return;

    var header = document.querySelector('main .content-page-header');
    if (!header || header.dataset.qyBankDetailEnhanced) return;
    header.dataset.qyBankDetailEnhanced = '1';

    var bankPath = window.location.pathname;
    var progKey = 'bank:' + bankPath;
    var h1 = header.querySelector('h1');
    var bankTitle = h1 ? h1.textContent.trim() : '专项刷题题库';
    var enterpriseName = getCurrentEnterpriseName();

    var totalMatch = (header.textContent || '').match(/共\s*(\d+)\s*题/);
    var totalCount = totalMatch ? parseInt(totalMatch[1], 10) : 100;
    var prog = getBankProgress(progKey);

    // Inject mastery & progress readout into header meta row
    var metaRow = header.querySelector('.flex.items-center.gap-6.text-sm');
    if (metaRow) {
      metaRow.setAttribute('data-qy-progress-key', progKey);
      metaRow.setAttribute('data-qy-total', String(totalCount));
      var progSpan = document.createElement('span');
      progSpan.className = 'text-muted';
      progSpan.innerHTML =
        '进度 <span data-qy-count-display><strong>' +
        Math.min(prog.done, totalCount) +
        '</strong>/' +
        totalCount +
        '</span> · <span data-qy-mastery-text>掌握度: ' +
        prog.mastery +
        '%</span>';
      metaRow.appendChild(progSpan);
    }

    // Add interactive "试做5题" + "模拟考试组卷" CTA buttons right below title meta
    var leftCol = header.querySelector('.flex-1');
    if (leftCol) {
      var bar = document.createElement('div');
      bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:16px;';

      var detailUnlocked = isCourseUnlocked(
        (header.textContent || '') + ' ' + enterpriseName + ' ' + bankTitle,
        bankPath
      );

      if (!detailUnlocked) {
        var trialBtn = document.createElement('button');
        trialBtn.type = 'button';
        trialBtn.className = 'qy-trial-btn';
        trialBtn.setAttribute('data-qy-trial-trigger', '1');
        trialBtn.style.height = '38px';
        trialBtn.style.padding = '0 16px';
        trialBtn.style.fontSize = '13.5px';
        trialBtn.innerHTML = LOCK_SVG + '<span>免费试做5题</span>';
        trialBtn.addEventListener('click', function () {
          openTrialModal({
            bankSlug: bankPath,
            bankTitle: bankTitle,
            progressKey: progKey,
            totalCount: totalCount,
            enterpriseName: enterpriseName,
          });
        });
        bar.appendChild(trialBtn);
      }

      var mockBtn = document.createElement('button');
      mockBtn.type = 'button';
      mockBtn.className = 'qy-mock-launch-btn';
      mockBtn.style.height = '38px';
      mockBtn.style.fontSize = '13.5px';
      mockBtn.textContent = '模拟考试 · 自定义组卷';
      mockBtn.addEventListener('click', function () {
        openPaperBuilder({
          enterpriseName: enterpriseName !== bankTitle ? enterpriseName : bankTitle,
          progressKey: progKey,
        });
      });

      bar.appendChild(mockBtn);
      leftCol.appendChild(bar);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. 5-Question Trial Practice — Opens Real Full-Page Practice Studio (/practice/trial)
  // ---------------------------------------------------------------------------
  function openTrialModal(opts) {
    var safeOpts = opts || {};
    var bankSlug = String(safeOpts.bankSlug || window.location.pathname || '/categories');
    var bankTitle = String(safeOpts.bankTitle || '真题试做');
    var enterpriseName = String(safeOpts.enterpriseName || getCurrentEnterpriseName() || '央国企真题');
    var progressKey = String(safeOpts.progressKey || ('bank:' + bankSlug));
    var fullTotal = Math.max(5, Number(safeOpts.totalCount) || 90);
    var returnUrl = window.location.pathname + window.location.search;

    try {
      window.sessionStorage.setItem(
        'qy_active_practice_meta_v1',
        JSON.stringify({
          isTrial: true,
          trialLimit: 5,
          bankKey: bankSlug,
          bankTitle: bankTitle,
          enterpriseName: enterpriseName,
          progressKey: progressKey,
          totalCount: 5,
          fullTotalCount: fullTotal,
          returnUrl: returnUrl,
        })
      );
    } catch (e) {
      // ignore storage errors
    }

    var params = new URLSearchParams();
    params.set('bank', bankSlug);
    params.set('title', bankTitle);
    params.set('enterprise', enterpriseName);
    params.set('progressKey', progressKey);
    params.set('fullTotal', String(fullTotal));
    params.set('returnUrl', returnUrl);

    window.location.href = '/practice/trial?' + params.toString();
  }

  // ---------------------------------------------------------------------------
  // 4. Custom Mock Exam Paper Builder Modal (#qy-builder-modal — Image 2)
  // ---------------------------------------------------------------------------
  var builderBackdrop = null;

  var PRESETS = {
    standard: {
      label: '标准卷(100分)',
      single: { count: 60, score: 1 },
      multi: { count: 10, score: 2 },
      judge: { count: 10, score: 1 },
      fill: { count: 0, score: 1 },
      essay: { count: 1, score: 10 },
      shared: { count: 0, score: 2 },
      durationMinutes: 45,
      passScore: 60,
    },
    cbt: {
      label: '银行机考卷(含共享题干)',
      single: { count: 20, score: 2 },
      multi: { count: 5, score: 4 },
      judge: { count: 5, score: 2 },
      fill: { count: 0, score: 2 },
      essay: { count: 1, score: 10 },
      shared: { count: 4, score: 5 },
      durationMinutes: 45,
      passScore: 60,
    },
    quick: {
      label: '极速卷(30题)',
      single: { count: 16, score: 3 },
      multi: { count: 4, score: 4 },
      judge: { count: 6, score: 2 },
      fill: { count: 0, score: 2 },
      essay: { count: 0, score: 10 },
      shared: { count: 4, score: 6 },
      durationMinutes: 20,
      passScore: 60,
    },
  };

  var TYPE_ROWS = [
    { key: 'single', label: '单选题', pool: '19,152道', max: 100 },
    { key: 'multi', label: '多选题', pool: '4,909道', max: 50 },
    { key: 'judge', label: '判断题', pool: '4,559道', max: 50 },
    { key: 'fill', label: '填空题', pool: '2,187道', max: 30 },
    { key: 'essay', label: '问答题', pool: '527道', max: 10 },
    { key: 'shared', label: '共享题干题', pool: '640道', max: 20 },
  ];

  function openPaperBuilder(opts) {
    if (!window.QYQuestionBank) return;
    var enterpriseName = (opts && opts.enterpriseName) || getCurrentEnterpriseName();
    var progressKey = (opts && opts.progressKey) || 'cat:' + window.location.pathname;
    if (window.QYExamCenter && typeof window.QYExamCenter.open === 'function') {
      window.QYExamCenter.open({
        enterpriseName: enterpriseName,
        progressKey: progressKey,
        onRecordProgress: recordBankProgress,
      });
      return;
    }
    var activePreset = 'standard';

    var state = JSON.parse(JSON.stringify(PRESETS.standard));
    state.candidateName = '青云考生';
    state.ticketNo = '20260118001';

    if (builderBackdrop) {
      builderBackdrop.remove();
      builderBackdrop = null;
    }

    var rowsHtml = '';
    for (var i = 0; i < TYPE_ROWS.length; i++) {
      var r = TYPE_ROWS[i];
      rowsHtml +=
        '<div class="qy-type-row">' +
        '  <div>' +
        '    <div class="qy-type-name">' +
        r.label +
        '</div>' +
        '    <div class="qy-type-pool">(' +
        r.pool +
        ')</div>' +
        '  </div>' +
        '  <input type="number" min="0" max="' +
        r.max +
        '" class="qy-num-input" data-qy-field="' +
        r.key +
        '.count" aria-label="' +
        r.label +
        '题数" />' +
        '  <input type="number" min="1" max="50" class="qy-num-input" data-qy-field="' +
        r.key +
        '.score" aria-label="' +
        r.label +
        '分值" />' +
        '</div>';
    }

    builderBackdrop = document.createElement('div');
    builderBackdrop.id = 'qy-builder-modal';
    builderBackdrop.className = 'qy-modal-backdrop';
    builderBackdrop.innerHTML =
      '<div class="qy-builder-dialog" role="dialog" aria-modal="true" aria-label="模拟考试自由组卷">' +
      '  <div class="qy-builder-header">' +
      '    <div class="qy-builder-header__title-wrap">' +
      '      <h3 class="qy-builder-header__title">模拟考试</h3>' +
      '      <span class="qy-builder-header__sub">' +
      escapeHtml(enterpriseName) +
      ' · 自定义题型与分值组卷</span>' +
      '    </div>' +
      '    <button type="button" class="qy-builder-close" id="qy-builder-close" aria-label="关闭组卷弹窗">×</button>' +
      '  </div>' +
      '  <div class="qy-builder-body">' +
      '    <div class="qy-presets-bar">' +
      '      <span class="qy-presets-label">快速套卷预设:</span>' +
      '      <button type="button" class="qy-preset-btn qy-active" data-preset="standard">标准卷(100分)</button>' +
      '      <button type="button" class="qy-preset-btn" data-preset="quick">极速卷(30题)</button>' +
      '      <button type="button" class="qy-preset-btn" data-preset="cbt">银行机考卷</button>' +
      '      <button type="button" class="qy-preset-btn qy-preset-btn--reset" data-preset="reset">重置</button>' +
      '    </div>' +
      '    <div class="qy-builder-card">' +
      '      <div class="qy-type-table-head">' +
      '        <span>题型（题数）</span><span>题数</span><span>分值</span>' +
      '      </div>' +
      rowsHtml +
      '      <div class="qy-builder-summary">' +
      '        <span>总题: <strong id="qy-sum-count">81</strong> 道</span>' +
      '        <span>总分: <strong id="qy-sum-score">100</strong> 分</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="qy-builder-card">' +
      '      <div class="qy-param-row">' +
      '        <label class="qy-param-label" for="qy-param-duration">考试时间</label>' +
      '        <div class="qy-param-control">' +
      '          <input id="qy-param-duration" type="number" min="5" max="180" class="qy-num-input" />' +
      '          <span>分钟</span>' +
      '        </div>' +
      '      </div>' +
      '      <div class="qy-param-row">' +
      '        <label class="qy-param-label" for="qy-param-pass">及格分数</label>' +
      '        <div class="qy-param-control">' +
      '          <input id="qy-param-pass" type="number" min="1" max="500" class="qy-num-input" />' +
      '          <span>分</span>' +
      '        </div>' +
      '      </div>' +
      '      <div class="qy-param-row">' +
      '        <label class="qy-param-label" for="qy-param-name">考生姓名（机考展示）</label>' +
      '        <div class="qy-param-control">' +
      '          <input id="qy-param-name" type="text" maxlength="16" class="qy-text-input" placeholder="青云考生" />' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="qy-builder-footer">' +
      '    <div class="qy-builder-footer__meta">' +
      '      <div class="qy-builder-footer__main">总题 <b id="qy-foot-count">81</b> 道 · <b id="qy-foot-score">100</b> 分</div>' +
      '      <div class="qy-builder-footer__sub" id="qy-foot-sub">45分钟限时模拟考</div>' +
      '    </div>' +
      '    <button type="button" class="qy-builder-start-btn" id="qy-builder-start">开始考试</button>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(builderBackdrop);
    requestAnimationFrame(function () {
      if (builderBackdrop) builderBackdrop.classList.add('qy-open');
    });

    function closeBuilder() {
      if (!builderBackdrop) return;
      builderBackdrop.classList.remove('qy-open');
      setTimeout(function () {
        if (builderBackdrop) {
          builderBackdrop.remove();
          builderBackdrop = null;
        }
      }, 220);
    }

    function syncInputsFromState() {
      for (var i = 0; i < TYPE_ROWS.length; i++) {
        var key = TYPE_ROWS[i].key;
        var countInput = builderBackdrop.querySelector('[data-qy-field="' + key + '.count"]');
        var scoreInput = builderBackdrop.querySelector('[data-qy-field="' + key + '.score"]');
        if (countInput) countInput.value = String(state[key].count);
        if (scoreInput) scoreInput.value = String(state[key].score);
      }
      var durInput = document.getElementById('qy-param-duration');
      var passInput = document.getElementById('qy-param-pass');
      var nameInput = document.getElementById('qy-param-name');
      if (durInput) durInput.value = String(state.durationMinutes);
      if (passInput) passInput.value = String(state.passScore);
      if (nameInput) nameInput.value = state.candidateName;

      var presetBtns = builderBackdrop.querySelectorAll('.qy-preset-btn[data-preset]');
      for (var p = 0; p < presetBtns.length; p++) {
        var k = presetBtns[p].getAttribute('data-preset');
        presetBtns[p].classList.toggle('qy-active', k === activePreset);
      }

      updateTotals();
    }

    function updateTotals() {
      var totalCount = 0;
      var totalScore = 0;
      for (var i = 0; i < TYPE_ROWS.length; i++) {
        var key = TYPE_ROWS[i].key;
        var c = Math.max(0, parseInt(state[key].count, 10) || 0);
        var s = Math.max(0, parseInt(state[key].score, 10) || 0);
        totalCount += c;
        totalScore += c * s;
      }

      var sumC = document.getElementById('qy-sum-count');
      var sumS = document.getElementById('qy-sum-score');
      var footC = document.getElementById('qy-foot-count');
      var footS = document.getElementById('qy-foot-score');
      var footSub = document.getElementById('qy-foot-sub');
      var startBtn = document.getElementById('qy-builder-start');

      if (sumC) sumC.textContent = String(totalCount);
      if (sumS) sumS.textContent = String(totalScore);
      if (footC) footC.textContent = String(totalCount);
      if (footS) footS.textContent = String(totalScore);
      if (footSub) {
        footSub.textContent =
          totalCount > 0
            ? state.durationMinutes + '分钟限时模拟考 · 机考全真界面'
            : '请至少选择 1 道题目开始模拟考';
      }
      if (startBtn) startBtn.disabled = totalCount <= 0;
    }

    // Bind preset clicks
    var presetBtns = builderBackdrop.querySelectorAll('.qy-preset-btn[data-preset]');
    for (var b = 0; b < presetBtns.length; b++) {
      presetBtns[b].addEventListener('click', function () {
        var presetKey = this.getAttribute('data-preset');
        var targetKey = presetKey === 'reset' ? 'standard' : presetKey;
        if (!PRESETS[targetKey]) return;
        activePreset = targetKey;
        var keepName = state.candidateName;
        state = JSON.parse(JSON.stringify(PRESETS[targetKey]));
        state.candidateName = keepName;
        state.ticketNo = '20260118001';
        syncInputsFromState();
      });
    }

    // Bind numeric field inputs
    var fieldInputs = builderBackdrop.querySelectorAll('[data-qy-field]');
    for (var f = 0; f < fieldInputs.length; f++) {
      fieldInputs[f].addEventListener('input', function () {
        var parts = this.getAttribute('data-qy-field').split('.');
        var val = parseInt(this.value, 10);
        if (isNaN(val) || val < 0) val = 0;
        var maxAttr = parseInt(this.getAttribute('max') || '100', 10);
        if (val > maxAttr) {
          val = maxAttr;
          this.value = String(val);
        }
        state[parts[0]][parts[1]] = val;
        activePreset = '';
        var pBtns = builderBackdrop.querySelectorAll('.qy-preset-btn[data-preset]');
        for (var j = 0; j < pBtns.length; j++) pBtns[j].classList.remove('qy-active');
        updateTotals();
      });
    }

    document.getElementById('qy-param-duration').addEventListener('input', function () {
      var v = parseInt(this.value, 10);
      state.durationMinutes = isNaN(v) ? 45 : Math.max(5, Math.min(180, v));
      updateTotals();
    });

    document.getElementById('qy-param-pass').addEventListener('input', function () {
      var v = parseInt(this.value, 10);
      state.passScore = isNaN(v) ? 60 : Math.max(1, Math.min(500, v));
    });

    document.getElementById('qy-param-name').addEventListener('input', function () {
      state.candidateName = (this.value || '').trim() || '青云考生';
    });

    builderBackdrop.addEventListener('click', function (e) {
      if (e.target === builderBackdrop) closeBuilder();
    });
    document.getElementById('qy-builder-close').addEventListener('click', closeBuilder);

    document.getElementById('qy-builder-start').addEventListener('click', function () {
      var paper = window.QYQuestionBank.generateMockExamPaper(state, enterpriseName);
      if (!paper.totalQuestions) return;
      closeBuilder();
      launchCbtSimulator(paper, {
        enterpriseName: enterpriseName,
        progressKey: progressKey,
      });
    });

    syncInputsFromState();
  }

  // ---------------------------------------------------------------------------
  // 5. Classic Full-Screen CBT Mock Exam Simulator (#qy-cbt-overlay — Image 3)
  // ---------------------------------------------------------------------------
  var cbtOverlay = null;
  var cbtTimerInterval = null;
  var cbtKeyHandler = null;

  function formatCountdown(totalSec) {
    var sec = Math.max(0, totalSec);
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  function isQuestionAnswered(q, ans) {
    if (ans == null) return false;
    if (q.type === 'multi') return Array.isArray(ans) && ans.length > 0;
    return String(ans).trim().length > 0;
  }

  function gradeQuestion(q, ans) {
    if (!isQuestionAnswered(q, ans)) {
      return { earned: 0, correct: false, userDisplay: '未作答' };
    }
    if (q.type === 'single' || q.type === 'judge' || q.type === 'shared') {
      var ok = String(ans) === String(q.answer);
      return { earned: ok ? q.score : 0, correct: ok, userDisplay: String(ans) };
    }
    if (q.type === 'multi') {
      var sortedUser = ans.slice().sort().join('');
      var sortedStd = (Array.isArray(q.answer) ? q.answer : []).slice().sort().join('');
      var okMulti = sortedUser === sortedStd;
      return { earned: okMulti ? q.score : 0, correct: okMulti, userDisplay: sortedUser };
    }
    if (q.type === 'fill') {
      var clean = String(ans).trim().toLowerCase().replace(/\s+/g, '');
      var kws = q.keywords || [String(q.answer)];
      var matched = false;
      for (var i = 0; i < kws.length; i++) {
        if (clean === String(kws[i]).toLowerCase().replace(/\s+/g, '') || clean.indexOf(String(kws[i]).toLowerCase()) !== -1) {
          matched = true;
          break;
        }
      }
      return { earned: matched ? q.score : 0, correct: matched, userDisplay: String(ans).trim() };
    }
    if (q.type === 'essay') {
      var text = String(ans).trim();
      var essayKws = q.keywords || [];
      var hit = 0;
      for (var k = 0; k < essayKws.length; k++) {
        if (text.indexOf(essayKws[k]) !== -1) hit += 1;
      }
      var ratio = essayKws.length > 0 ? Math.min(1, hit / Math.min(4, essayKws.length)) : 0.6;
      if (text.length >= 20 && ratio < 0.4) ratio = 0.4;
      var earnedEssay = Math.round(q.score * ratio);
      return {
        earned: earnedEssay,
        correct: earnedEssay >= Math.ceil(q.score * 0.6),
        userDisplay: text,
      };
    }
    return { earned: 0, correct: false, userDisplay: String(ans) };
  }

  function launchCbtSimulator(paper, context) {
    cleanupCbt();

    var answers = {};
    var marked = {};
    var collapsedSections = {};
    var currentIndex = 0;
    var remainingSec = paper.durationMinutes * 60;
    var startedAt = Date.now();
    var submitted = false;
    var prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    cbtOverlay = document.createElement('div');
    cbtOverlay.id = 'qy-cbt-overlay';
    cbtOverlay.setAttribute('role', 'dialog');
    cbtOverlay.setAttribute('aria-modal', 'true');
    cbtOverlay.setAttribute('aria-label', paper.enterpriseName + ' 模拟考试系统');

    cbtOverlay.innerHTML =
      '<header class="qy-cbt-topbar">' +
      '  <div class="qy-cbt-candidate">' +
      '    <div class="qy-cbt-avatar">' +
      CANDIDATE_AVATAR_SVG +
      '</div>' +
      '    <div class="qy-cbt-info-grid">' +
      '      <div>姓名：' +
      escapeHtml(paper.candidateName) +
      '</div>' +
      '      <div>科目：' +
      escapeHtml(paper.enterpriseName) +
      '笔试模拟</div>' +
      '      <div>准考证号：' +
      escapeHtml(paper.ticketNo) +
      '</div>' +
      '      <div>证件号码：' +
      escapeHtml(paper.idCardNo) +
      '</div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="qy-cbt-topbar-right">' +
      '    <div class="qy-cbt-exam-title">' +
      escapeHtml(paper.enterpriseName) +
      'VIP模拟考试系统</div>' +
      '    <div class="qy-cbt-top-controls">' +
      '      <span class="qy-cbt-progress-text" id="qy-cbt-progress">已答 0 / ' +
      paper.totalQuestions +
      '</span>' +
      '      <span class="qy-cbt-timer" id="qy-cbt-timer">剩余时间：' +
      formatCountdown(remainingSec) +
      '</span>' +
      '      <button type="button" class="qy-cbt-top-btn qy-cbt-top-btn--submit" id="qy-cbt-submit-top">交卷</button>' +
      '      <button type="button" class="qy-cbt-top-btn" id="qy-cbt-exit-top">退出考场</button>' +
      '    </div>' +
      '  </div>' +
      '</header>' +
      '<div class="qy-cbt-workspace" id="qy-cbt-workspace">' +
      '  <aside class="qy-cbt-sidebar" id="qy-cbt-sidebar" aria-label="答题卡导航"></aside>' +
      '  <div class="qy-cbt-splitter" aria-hidden="true"></div>' +
      '  <section class="qy-cbt-main" aria-label="试题作答区">' +
      '    <div class="qy-cbt-instruction" id="qy-cbt-instruction"></div>' +
      '    <div class="qy-cbt-question-scroll" id="qy-cbt-question-scroll"></div>' +
      '    <footer class="qy-cbt-bottombar">' +
      '      <div class="qy-cbt-nav-group">' +
      '        <label class="qy-cbt-mark-label">' +
      '          <input type="checkbox" id="qy-cbt-mark-checkbox" />' +
      '          <span>标记</span>' +
      '        </label>' +
      '        <button type="button" class="qy-cbt-nav-btn" id="qy-cbt-prev">' +
      '          <span class="qy-cbt-arrow" aria-hidden="true">◀</span>' +
      '          <span>上一题</span>' +
      '        </button>' +
      '        <button type="button" class="qy-cbt-nav-btn" id="qy-cbt-next">' +
      '          <span>下一题</span>' +
      '          <span class="qy-cbt-arrow" aria-hidden="true">▶</span>' +
      '        </button>' +
      '      </div>' +
      '      <button type="button" class="qy-cbt-top-btn qy-cbt-top-btn--submit" id="qy-cbt-submit-bottom" style="height:38px;padding:0 20px;">交卷评分</button>' +
      '    </footer>' +
      '  </section>' +
      '</div>';

    document.body.appendChild(cbtOverlay);

    function countAnswered() {
      var n = 0;
      for (var i = 0; i < paper.questions.length; i++) {
        var q = paper.questions[i];
        if (isQuestionAnswered(q, answers[q.id])) n += 1;
      }
      return n;
    }

    function countMarked() {
      var n = 0;
      for (var i = 0; i < paper.questions.length; i++) {
        if (marked[paper.questions[i].id]) n += 1;
      }
      return n;
    }

    function updateHeaderProgress() {
      var el = document.getElementById('qy-cbt-progress');
      if (el) {
        el.textContent = '已答 ' + countAnswered() + ' / ' + paper.totalQuestions;
      }
    }

    function renderSidebar() {
      var sidebar = document.getElementById('qy-cbt-sidebar');
      if (!sidebar) return;

      var activeQ = paper.questions[currentIndex];
      var html = '';

      for (var s = 0; s < paper.sections.length; s++) {
        var sec = paper.sections[s];
        var isCollapsed = Boolean(collapsedSections[sec.key]);
        html +=
          '<div class="qy-cbt-sec ' +
          (isCollapsed ? 'qy-collapsed' : '') +
          '" data-sec-key="' +
          sec.key +
          '">' +
          '  <button type="button" class="qy-cbt-sec-head" data-toggle-sec="' +
          sec.key +
          '">' +
          '    <span class="qy-cbt-sec-title">' +
          escapeHtml(sec.title) +
          '</span>' +
          '    <span class="qy-cbt-sec-toggle">' +
          (isCollapsed ? '⊞ 展开' : '⊟ 收起') +
          '</span>' +
          '  </button>' +
          '  <div class="qy-cbt-grid">';

        for (var i = 0; i < sec.questions.length; i++) {
          var q = sec.questions[i];
          var answered = isQuestionAnswered(q, answers[q.id]);
          var isCur = activeQ && activeQ.id === q.id;
          var isMark = Boolean(marked[q.id]);
          var cls = 'qy-cbt-cell';
          if (answered) cls += ' qy-answered';
          if (isCur) cls += ' qy-current';

          html +=
            '<button type="button" class="' +
            cls +
            '" data-jump-idx="' +
            (q.globalIndex - 1) +
            '" title="' +
            escapeHtml(sec.title) +
            ' 第' +
            q.sectionIndex +
            '题">' +
            '<span>' +
            q.sectionIndex +
            '</span>' +
            (!answered ? '<span class="qy-cbt-cell__star" aria-label="未作答">*</span>' : '') +
            (isMark ? '<span class="qy-cbt-cell__flag" aria-label="已标记"></span>' : '') +
            '</button>';
        }
        html += '  </div></div>';
      }

      html +=
        '<div class="qy-cbt-legend">' +
        '  <div><strong>说明：</strong></div>' +
        '  <div>题号右方的“*”符号代表该小题尚未选择答案。</div>' +
        '  <div class="qy-cbt-legend__extra">' +
        '    <span><i class="qy-cbt-legend__dot" style="background:#d7ecff;border:1px solid #93c5fd;"></i>已作答</span>' +
        '    <span><i class="qy-cbt-legend__dot" style="background:#ffffff;border:1.5px solid #2563eb;"></i>当前题</span>' +
        '    <span><i class="qy-cbt-legend__dot" style="background:#f59e0b;border-radius:99px;"></i>已标记</span>' +
        '  </div>' +
        '</div>';

      sidebar.innerHTML = html;

      var toggles = sidebar.querySelectorAll('[data-toggle-sec]');
      for (var t = 0; t < toggles.length; t++) {
        toggles[t].addEventListener('click', function () {
          var k = this.getAttribute('data-toggle-sec');
          collapsedSections[k] = !collapsedSections[k];
          renderSidebar();
        });
      }

      var cells = sidebar.querySelectorAll('[data-jump-idx]');
      for (var c = 0; c < cells.length; c++) {
        cells[c].addEventListener('click', function () {
          var idx = parseInt(this.getAttribute('data-jump-idx'), 10);
          if (!isNaN(idx) && idx >= 0 && idx < paper.questions.length) {
            currentIndex = idx;
            renderQuestionPane();
            renderSidebar();
          }
        });
      }
    }

    function renderQuestionPane() {
      var q = paper.questions[currentIndex];
      if (!q) return;

      var instrEl = document.getElementById('qy-cbt-instruction');
      var scrollEl = document.getElementById('qy-cbt-question-scroll');
      var markCb = document.getElementById('qy-cbt-mark-checkbox');
      var prevBtn = document.getElementById('qy-cbt-prev');
      var nextBtn = document.getElementById('qy-cbt-next');

      if (instrEl) instrEl.textContent = q.instruction;
      if (markCb) markCb.checked = Boolean(marked[q.id]);
      if (prevBtn) prevBtn.disabled = currentIndex === 0;
      if (nextBtn) nextBtn.disabled = currentIndex === paper.questions.length - 1;

      var passageHtml = '';
      if (q.passage) {
        passageHtml =
          '<div class="qy-cbt-passage">' +
          '  <div class="qy-cbt-passage__title">' +
          escapeHtml(q.passageTitle || '背景材料') +
          '</div>' +
          '  <div class="qy-cbt-passage__body">' +
          escapeHtml(q.passage) +
          '</div>' +
          '</div>';
      }

      var bodyHtml =
        passageHtml +
        '<h3 class="qy-cbt-q-title">第' +
        q.sectionIndex +
        '题 <span class="qy-cbt-q-meta">（' +
        escapeHtml(q.typeLabel) +
        ' · ' +
        q.score +
        '分 · 总第 ' +
        q.globalIndex +
        '/' +
        paper.totalQuestions +
        ' 题）</span></h3>' +
        '<p class="qy-cbt-q-stem">' +
        q.sectionIndex +
        '. ' +
        escapeHtml(q.stem) +
        '</p>';

      var letters = ['A', 'B', 'C', 'D', 'E'];
      var currentAns = answers[q.id];

      if (q.type === 'single' || q.type === 'judge' || q.type === 'shared') {
        bodyHtml += '<div class="qy-cbt-options">';
        for (var i = 0; i < q.options.length; i++) {
          var l = letters[i];
          var checked = currentAns === l;
          bodyHtml +=
            '<label class="qy-cbt-opt-label ' +
            (checked ? 'qy-selected' : '') +
            '">' +
            '  <input type="radio" name="qy-cbt-opt" value="' +
            l +
            '" ' +
            (checked ? 'checked' : '') +
            ' />' +
            '  <span>' +
            l +
            '. ' +
            escapeHtml(q.options[i]) +
            '</span>' +
            '</label>';
        }
        bodyHtml += '</div>';
      } else if (q.type === 'multi') {
        var selectedArr = Array.isArray(currentAns) ? currentAns : [];
        bodyHtml += '<div class="qy-cbt-options">';
        for (var m = 0; m < q.options.length; m++) {
          var ml = letters[m];
          var isSel = selectedArr.indexOf(ml) !== -1;
          bodyHtml +=
            '<label class="qy-cbt-opt-label ' +
            (isSel ? 'qy-selected' : '') +
            '">' +
            '  <input type="checkbox" name="qy-cbt-multi" value="' +
            ml +
            '" ' +
            (isSel ? 'checked' : '') +
            ' />' +
            '  <span>' +
            ml +
            '. ' +
            escapeHtml(q.options[m]) +
            '</span>' +
            '</label>';
        }
        bodyHtml += '</div>';
      } else if (q.type === 'fill') {
        bodyHtml +=
          '<div>' +
          '  <input type="text" id="qy-cbt-fill-input" class="qy-cbt-text-answer" placeholder="请输入填空答案" value="' +
          escapeHtml(currentAns || '') +
          '" />' +
          '</div>';
      } else if (q.type === 'essay') {
        bodyHtml +=
          '<div>' +
          '  <textarea id="qy-cbt-essay-input" rows="7" class="qy-cbt-text-answer" placeholder="请分点清晰阐述你的作答要点...">' +
          escapeHtml(currentAns || '') +
          '</textarea>' +
          '  <div style="margin-top:6px;font-size:12.5px;color:#64748b;" id="qy-cbt-word-count">已输入 ' +
          String(currentAns || '').length +
          ' 字</div>' +
          '</div>';
      }

      scrollEl.innerHTML = bodyHtml;
      scrollEl.scrollTop = 0;

      // Wire up interactive inputs
      if (q.type === 'single' || q.type === 'judge' || q.type === 'shared') {
        var radios = scrollEl.querySelectorAll('input[name="qy-cbt-opt"]');
        for (var r = 0; r < radios.length; r++) {
          radios[r].addEventListener('change', function () {
            answers[q.id] = this.value;
            updateHeaderProgress();
            renderQuestionPane();
            renderSidebar();
          });
        }
      } else if (q.type === 'multi') {
        var checks = scrollEl.querySelectorAll('input[name="qy-cbt-multi"]');
        for (var ch = 0; ch < checks.length; ch++) {
          checks[ch].addEventListener('change', function () {
            var next = [];
            var allChecks = scrollEl.querySelectorAll('input[name="qy-cbt-multi"]:checked');
            for (var k = 0; k < allChecks.length; k++) next.push(allChecks[k].value);
            answers[q.id] = next;
            updateHeaderProgress();
            renderQuestionPane();
            renderSidebar();
          });
        }
      } else if (q.type === 'fill') {
        var fillInput = document.getElementById('qy-cbt-fill-input');
        if (fillInput) {
          fillInput.addEventListener('input', function () {
            answers[q.id] = this.value;
            updateHeaderProgress();
            renderSidebar();
          });
        }
      } else if (q.type === 'essay') {
        var essayInput = document.getElementById('qy-cbt-essay-input');
        var wc = document.getElementById('qy-cbt-word-count');
        if (essayInput) {
          essayInput.addEventListener('input', function () {
            answers[q.id] = this.value;
            if (wc) wc.textContent = '已输入 ' + this.value.length + ' 字';
            updateHeaderProgress();
            renderSidebar();
          });
        }
      }
    }

    function openConfirmModal(title, message, confirmLabel, onConfirm) {
      var confirmWrap = document.createElement('div');
      confirmWrap.className = 'qy-modal-backdrop qy-open';
      confirmWrap.style.zIndex = '10040';
      confirmWrap.innerHTML =
        '<div style="width:100%;max-width:420px;background:#fff;border-radius:14px;padding:22px 24px;box-shadow:0 20px 50px rgba(15,23,42,0.3);">' +
        '  <h3 style="margin:0 0 10px;font-size:17px;font-weight:700;color:#0f172a;">' +
        escapeHtml(title) +
        '</h3>' +
        '  <p style="margin:0 0 20px;font-size:14px;line-height:1.65;color:#475569;">' +
        message +
        '</p>' +
        '  <div style="display:flex;justify-content:flex-end;gap:10px;">' +
        '    <button type="button" class="qy-btn-outline" data-c="cancel">继续答题</button>' +
        '    <button type="button" class="qy-btn-primary-sm" data-c="ok">' +
        escapeHtml(confirmLabel) +
        '</button>' +
        '  </div>' +
        '</div>';
      document.body.appendChild(confirmWrap);
      confirmWrap.querySelector('[data-c="cancel"]').addEventListener('click', function () {
        confirmWrap.remove();
      });
      confirmWrap.querySelector('[data-c="ok"]').addEventListener('click', function () {
        confirmWrap.remove();
        onConfirm();
      });
    }

    function submitExam(autoTriggered) {
      if (submitted) return;
      submitted = true;
      clearInterval(cbtTimerInterval);
      cbtTimerInterval = null;

      var elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      var totalEarned = 0;
      var correctCount = 0;
      var answeredCount = 0;
      var results = [];

      for (var i = 0; i < paper.questions.length; i++) {
        var q = paper.questions[i];
        var ans = answers[q.id];
        if (isQuestionAnswered(q, ans)) answeredCount += 1;
        var g = gradeQuestion(q, ans);
        totalEarned += g.earned;
        if (g.correct) correctCount += 1;
        results.push({
          q: q,
          earned: g.earned,
          correct: g.correct,
          userDisplay: g.userDisplay,
          isMarked: Boolean(marked[q.id]),
        });
      }

      if (context && context.progressKey && answeredCount > 0) {
        recordBankProgress(context.progressKey, answeredCount, correctCount);
      }

      var passed = totalEarned >= paper.passScore;
      var accuracy = paper.totalQuestions > 0 ? Math.round((correctCount / paper.totalQuestions) * 100) : 0;

      // Hide top submit button & update timer text
      var submitTop = document.getElementById('qy-cbt-submit-top');
      if (submitTop) submitTop.style.display = 'none';
      var timerEl = document.getElementById('qy-cbt-timer');
      if (timerEl) {
        timerEl.classList.remove('qy-timer-warn');
        timerEl.textContent = autoTriggered ? '考试时间到 · 已自动交卷' : '已交卷 · 用时 ' + formatCountdown(elapsedSec);
      }

      var workspace = document.getElementById('qy-cbt-workspace');
      if (!workspace) return;

      var activeFilter = 'all';

      function renderReport() {
        var filtered = results.filter(function (item) {
          if (activeFilter === 'wrong') return !item.correct;
          if (activeFilter === 'marked') return item.isMarked;
          return true;
        });

        var listHtml = '';
        if (!filtered.length) {
          listHtml =
            '<div class="qy-review-card" style="text-align:center;color:#64748b;padding:36px;">当前筛选条件下暂无题目</div>';
        } else {
          for (var r = 0; r < filtered.length; r++) {
            var item = filtered[r];
            var stdAnswer = Array.isArray(item.q.answer)
              ? item.q.answer.join('')
              : String(item.q.answer);
            listHtml +=
              '<div class="qy-review-card">' +
              '  <div class="qy-review-head">' +
              '    <span><strong>第 ' +
              item.q.globalIndex +
              ' 题</strong> · ' +
              escapeHtml(item.q.typeLabel) +
              '（' +
              item.q.score +
              '分）' +
              (item.isMarked ? ' · 已标记' : '') +
              '</span>' +
              '    <span class="' +
              (item.correct ? 'qy-review-status-ok' : 'qy-review-status-err') +
              '">' +
              (item.correct ? '回答正确 +' : '本题得分 +') +
              item.earned +
              ' 分</span>' +
              '  </div>' +
              '  <div style="font-size:15px;line-height:1.7;color:#0f172a;font-weight:500;">' +
              escapeHtml(item.q.stem) +
              '</div>' +
              '  <div class="qy-review-answer-bar">' +
              '    <div><strong>你的作答：</strong>' +
              escapeHtml(item.userDisplay) +
              '</div>' +
              '    <div style="margin-top:4px;"><strong>参考答案：</strong>' +
              escapeHtml(stdAnswer) +
              '</div>' +
              '    <div style="margin-top:6px;color:#475569;"><strong>答案解析：</strong>' +
              escapeHtml(item.q.explanation) +
              '</div>' +
              '  </div>' +
              '</div>';
          }
        }

        workspace.innerHTML =
          '<div class="qy-cbt-report">' +
          '  <div class="qy-cbt-report-inner">' +
          '    <div class="qy-report-hero">' +
          '      <div>' +
          '        <div style="font-size:13px;color:#64748b;margin-bottom:4px;">' +
          escapeHtml(paper.enterpriseName) +
          ' · 模拟考试成绩报告（及格线 ' +
          paper.passScore +
          ' 分）</div>' +
          '        <div class="qy-report-score-big ' +
          (passed ? 'qy-pass' : 'qy-fail') +
          '">' +
          totalEarned +
          ' <span style="font-size:18px;font-weight:600;color:#64748b;">/ ' +
          paper.totalScore +
          ' 分 · ' +
          (passed ? '已及格' : '未及格') +
          '</span></div>' +
          '      </div>' +
          '      <div class="qy-report-stats">' +
          '        <div class="qy-report-stat-item"><span class="qy-report-stat-label">作答进度</span><span class="qy-report-stat-val">' +
          answeredCount +
          ' / ' +
          paper.totalQuestions +
          '</span></div>' +
          '        <div class="qy-report-stat-item"><span class="qy-report-stat-label">正确率</span><span class="qy-report-stat-val">' +
          accuracy +
          '%</span></div>' +
          '        <div class="qy-report-stat-item"><span class="qy-report-stat-label">考试用时</span><span class="qy-report-stat-val">' +
          formatCountdown(elapsedSec) +
          '</span></div>' +
          '      </div>' +
          '    </div>' +
          '    <div class="qy-report-filters">' +
          '      <div class="qy-report-filter-tabs">' +
          '        <button type="button" class="qy-report-tab ' +
          (activeFilter === 'all' ? 'qy-active' : '') +
          '" data-rfilter="all">全部解析 (' +
          results.length +
          ')</button>' +
          '        <button type="button" class="qy-report-tab ' +
          (activeFilter === 'wrong' ? 'qy-active' : '') +
          '" data-rfilter="wrong">仅看错题/未答 (' +
          results.filter(function (x) {
            return !x.correct;
          }).length +
          ')</button>' +
          '        <button type="button" class="qy-report-tab ' +
          (activeFilter === 'marked' ? 'qy-active' : '') +
          '" data-rfilter="marked">已标记 (' +
          results.filter(function (x) {
            return x.isMarked;
          }).length +
          ')</button>' +
          '      </div>' +
          '      <div style="display:flex;gap:10px;">' +
          '        <button type="button" class="qy-btn-outline" id="qy-report-rebuild">重新组卷</button>' +
          '        <button type="button" class="qy-btn-primary-sm" id="qy-report-exit">返回题库</button>' +
          '      </div>' +
          '    </div>' +
          listHtml +
          '  </div>' +
          '</div>';

        var tabs = workspace.querySelectorAll('[data-rfilter]');
        for (var i = 0; i < tabs.length; i++) {
          tabs[i].addEventListener('click', function () {
            activeFilter = this.getAttribute('data-rfilter');
            renderReport();
          });
        }
        document.getElementById('qy-report-rebuild').addEventListener('click', function () {
          cleanupCbt(prevBodyOverflow);
          openPaperBuilder(context);
        });
        document.getElementById('qy-report-exit').addEventListener('click', function () {
          cleanupCbt(prevBodyOverflow);
        });
      }

      renderReport();
    }

    function requestSubmit() {
      var ansCount = countAnswered();
      var unansCount = paper.totalQuestions - ansCount;
      var markCount = countMarked();
      var msg =
        '本次共 <b>' +
        paper.totalQuestions +
        '</b> 题，已作答 <b>' +
        ansCount +
        '</b> 题，未作答 <b style="color:#dc2626;">' +
        unansCount +
        '</b> 题' +
        (markCount > 0 ? '，已标记 <b style="color:#d97706;">' + markCount + '</b> 题' : '') +
        '。确认现在交卷并生成成绩解析吗？';
      openConfirmModal('确认交卷', msg, '确认交卷', function () {
        submitExam(false);
      });
    }

    function requestExit() {
      if (submitted) {
        cleanupCbt(prevBodyOverflow);
        return;
      }
      openConfirmModal(
        '退出模拟考场',
        '当前考试尚未交卷，退出后本次作答进度将不会计分。是否确认退出？',
        '确认退出',
        function () {
          cleanupCbt(prevBodyOverflow);
        }
      );
    }

    document.getElementById('qy-cbt-mark-checkbox').addEventListener('change', function () {
      var q = paper.questions[currentIndex];
      if (!q) return;
      marked[q.id] = this.checked;
      renderSidebar();
    });

    document.getElementById('qy-cbt-prev').addEventListener('click', function () {
      if (currentIndex > 0) {
        currentIndex -= 1;
        renderQuestionPane();
        renderSidebar();
      }
    });

    document.getElementById('qy-cbt-next').addEventListener('click', function () {
      if (currentIndex < paper.questions.length - 1) {
        currentIndex += 1;
        renderQuestionPane();
        renderSidebar();
      }
    });

    document.getElementById('qy-cbt-submit-top').addEventListener('click', requestSubmit);
    document.getElementById('qy-cbt-submit-bottom').addEventListener('click', requestSubmit);
    document.getElementById('qy-cbt-exit-top').addEventListener('click', requestExit);

    // Keyboard shortcuts (ArrowLeft / ArrowRight / A-D)
    cbtKeyHandler = function (e) {
      if (submitted) return;
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' && e.target.type === 'text') return;
      if (tag === 'TEXTAREA') return;

      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        currentIndex -= 1;
        renderQuestionPane();
        renderSidebar();
      } else if (e.key === 'ArrowRight' && currentIndex < paper.questions.length - 1) {
        currentIndex += 1;
        renderQuestionPane();
        renderSidebar();
      } else {
        var upper = String(e.key || '').toUpperCase();
        var q = paper.questions[currentIndex];
        if (q && (q.type === 'single' || q.type === 'judge' || q.type === 'shared')) {
          var idx = ['A', 'B', 'C', 'D'].indexOf(upper);
          if (idx !== -1 && q.options && idx < q.options.length) {
            answers[q.id] = upper;
            updateHeaderProgress();
            renderQuestionPane();
            renderSidebar();
          }
        }
      }
    };
    window.addEventListener('keydown', cbtKeyHandler);

    // Live countdown timer
    cbtTimerInterval = setInterval(function () {
      if (submitted) return;
      remainingSec -= 1;
      var timerEl = document.getElementById('qy-cbt-timer');
      if (timerEl) {
        timerEl.textContent = '剩余时间：' + formatCountdown(remainingSec);
        timerEl.classList.toggle('qy-timer-warn', remainingSec <= 300);
      }
      if (remainingSec <= 0) {
        submitExam(true);
      }
    }, 1000);

    renderSidebar();
    renderQuestionPane();
    updateHeaderProgress();
  }

  function cleanupCbt(restoreOverflow) {
    if (cbtTimerInterval) {
      clearInterval(cbtTimerInterval);
      cbtTimerInterval = null;
    }
    if (cbtKeyHandler) {
      window.removeEventListener('keydown', cbtKeyHandler);
      cbtKeyHandler = null;
    }
    if (cbtOverlay) {
      cbtOverlay.remove();
      cbtOverlay = null;
    }
    document.body.style.overflow = restoreOverflow != null ? restoreOverflow : '';
  }

  // ---------------------------------------------------------------------------
  // 6. Boot & Re-run on Dynamic DOM Updates
  // ---------------------------------------------------------------------------
  function runAllEnhancers() {
    enhanceCategoriesDirectoryPage();
    enhanceEnterpriseCatalogPage();
    enhanceSingleBankDetailPage();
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
        setTimeout(cb, 110);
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
      runAllEnhancers();
      // Next.js streamed $RC templates may swap content shortly after hydration
      setTimeout(runAllEnhancers, 320);
      setTimeout(runAllEnhancers, 850);

      if (typeof MutationObserver === 'function' && document.body) {
        var scheduled = false;
        var observer = new MutationObserver(function () {
          if (scheduled) return;
          scheduled = true;
          requestAnimationFrame(function () {
            scheduled = false;
            runAllEnhancers();
          });
        });
        observer.observe(document.body, { childList: true, subtree: true });
      }
    });
  }

  window.QYBankExam = {
    openPaperBuilder: openPaperBuilder,
    openTrialModal: openTrialModal,
    refresh: refreshAllProgressDisplays,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
