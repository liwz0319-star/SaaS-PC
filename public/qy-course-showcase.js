/* ==========================================================================
   青云求职 · 课程推荐板块视觉与交互增强
   React-safe progressive enhancement: waits strictly until React hydration
   completes (preventing React error #418), parses live course links cleanly
   (accurate price extraction), renders custom vector emblems, course title +
   price header, filter tabs, and live course favorites.
   ========================================================================== */
(function () {
  if (typeof window === 'undefined' || window.__qyCourseShowcaseInit) return;
  window.__qyCourseShowcaseInit = true;

  var FAVORITE_STATE = {
    loaded: false,
    byHref: Object.create(null),
    byTitle: Object.create(null),
  };

  function safeText(el) {
    return el ? String(el.textContent || '').replace(/\s+/g, ' ').trim() : '';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function extractPriceFromCard(cardEl) {
    // Query leaf price nodes individually so "¥49" never concatenates with "2026..." in <p>
    var candidates = cardEl.querySelectorAll('b, strong, span');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.children.length > 1) continue;
      var txt = safeText(el);
      if (txt.indexOf('¥') === -1) continue;
      var m = txt.match(/¥\s*(\d+(?:\.\d{1,2})?)/);
      if (m) return '¥' + m[1];
    }
    var fallback = safeText(cardEl).match(/¥\s*(\d{1,4}(?:\.\d{1,2})?)/);
    return fallback ? '¥' + fallback[1] : '¥49';
  }

  function extractQuestionCountFromCard(cardEl) {
    var candidates = cardEl.querySelectorAll('span');
    for (var i = 0; i < candidates.length; i++) {
      var el = candidates[i];
      if (el.children.length > 2) continue;
      var txt = safeText(el);
      var m = txt.match(/(\d+)\s*道?题/);
      if (m) return parseInt(m[1], 10);
    }
    var fallback = safeText(cardEl).match(/(\d+)\s*道?题/);
    return fallback ? parseInt(fallback[1], 10) : 120;
  }

  function getCourseProfile(title, index) {
    var t = String(title || '');
    var isSoe = t.indexOf('供销') !== -1 || (t.indexOf('银行') === -1 && t.indexOf('金融') === -1);

    if (isSoe) {
      return { track: 'soe', trackLabel: '国央企专项', tone: 'amber', emblemKey: 'supply' };
    }
    if (t.indexOf('中原') !== -1) {
      return { track: 'bank', trackLabel: '银行专项', tone: 'teal', emblemKey: 'pillar' };
    }
    if (t.indexOf('潍坊') !== -1) {
      return { track: 'bank', trackLabel: '银行专项', tone: 'cyan', emblemKey: 'arch' };
    }
    if (t.indexOf('贵阳') !== -1) {
      return { track: 'bank', trackLabel: '银行专项', tone: 'emerald', emblemKey: 'peak' };
    }
    if (t.indexOf('三峡') !== -1 || t.indexOf('重庆') !== -1) {
      return { track: 'bank', trackLabel: '银行专项', tone: 'sky', emblemKey: 'bridge' };
    }
    if (t.indexOf('湖南') !== -1) {
      return { track: 'bank', trackLabel: '银行专项', tone: 'coral', emblemKey: 'compass' };
    }

    var tones = ['teal', 'cyan', 'emerald', 'sky', 'amber', 'coral'];
    return {
      track: 'bank',
      trackLabel: '名企专项',
      tone: tones[index % tones.length],
      emblemKey: 'pillar',
    };
  }

  function renderEmblemSvg(key) {
    if (key === 'supply') {
      return (
        '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M14 3.5L23 8.6V19.4L14 24.5L5 19.4V8.6L14 3.5Z" fill="#0F766E" fill-opacity="0.14" stroke="#0F766E" stroke-width="1.75" stroke-linejoin="round"/>' +
        '<path d="M14 3.5V14M14 14L23 8.6M14 14L5 8.6" stroke="#0F766E" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="14" cy="14" r="2.6" fill="#F59E0B" stroke="#FFFFFF" stroke-width="1.2"/>' +
        '</svg>'
      );
    }
    if (key === 'arch') {
      return (
        '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M4.5 11.2L14 5.2L23.5 11.2H4.5Z" fill="#0891B2" fill-opacity="0.18" stroke="#0891B2" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<path d="M7.5 11.2V19.5M11.8 11.2V19.5M16.2 11.2V19.5M20.5 11.2V19.5" stroke="#0E7490" stroke-width="1.75" stroke-linecap="round"/>' +
        '<path d="M4.5 22.2H23.5" stroke="#0891B2" stroke-width="1.8" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    if (key === 'peak') {
      return (
        '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<rect x="4.5" y="5" width="19" height="18" rx="4.5" fill="#059669" fill-opacity="0.14" stroke="#059669" stroke-width="1.7"/>' +
        '<path d="M8.5 18.2L12.2 12.6L15.4 15.8L19.5 10.2" stroke="#047857" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="19.5" cy="10.2" r="1.9" fill="#10B981"/>' +
        '</svg>'
      );
    }
    if (key === 'bridge') {
      return (
        '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M4.5 17.5C7 12 10.5 9.5 14 9.5C17.5 9.5 21 12 23.5 17.5" stroke="#0284C7" stroke-width="1.85" stroke-linecap="round"/>' +
        '<path d="M9.5 11.2V17.5M14 9.5V17.5M18.5 11.2V17.5" stroke="#0EA599" stroke-width="1.6" stroke-linecap="round"/>' +
        '<path d="M4.5 17.8H23.5" stroke="#0369A1" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M6.5 21.3C8.5 20 10.5 22.4 12.6 21.3C14.7 20.1 16.5 22.4 18.6 21.3C20.1 20.4 21 21 21.8 21.4" stroke="#0EA599" stroke-width="1.5" stroke-linecap="round"/>' +
        '</svg>'
      );
    }
    if (key === 'compass') {
      return (
        '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<circle cx="14" cy="14" r="9.5" fill="#F97316" fill-opacity="0.13" stroke="#EA580C" stroke-width="1.7"/>' +
        '<path d="M17.8 10.2L15.6 15.6L10.2 17.8L12.4 12.4L17.8 10.2Z" fill="#0D9488" fill-opacity="0.22" stroke="#0D9488" stroke-width="1.65" stroke-linejoin="round"/>' +
        '<circle cx="14" cy="14" r="1.5" fill="#EA580C"/>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M14 4.2L22.5 7.8V14.2C22.5 18.9 18.9 22.4 14 24C9.1 22.4 5.5 18.9 5.5 14.2V7.8L14 4.2Z" fill="#0EA599" fill-opacity="0.16" stroke="#0D9488" stroke-width="1.75" stroke-linejoin="round"/>' +
      '<path d="M10.5 14.2L12.9 16.6L17.8 11.4" stroke="#0F766E" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function iconBookSvg() {
    return (
      '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M2.5 3.75C2.5 3.06 3.06 2.5 3.75 2.5H7.25C8.08 2.5 8.75 3.17 8.75 4V13.25C8.75 12.56 8.19 12 7.5 12H3.75C3.06 12 2.5 11.44 2.5 10.75V3.75Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>' +
      '<path d="M13.5 3.75C13.5 3.06 12.94 2.5 12.25 2.5H10.25C9.42 2.5 8.75 3.17 8.75 4V13.25C8.75 12.56 9.31 12 10 12H12.25C12.94 12 13.5 11.44 13.5 10.75V3.75Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function iconClockSvg() {
    return (
      '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<circle cx="8" cy="8" r="5.75" stroke="currentColor" stroke-width="1.35"/>' +
      '<path d="M8 4.9V8.1L10.2 9.4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function iconArrowSvg() {
    return (
      '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M3.25 8H12.5M8.75 4.25L12.5 8L8.75 11.75" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function iconBookmarkSvg(filled) {
    if (filled) {
      return (
        '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<path d="M4.25 2.5H11.75C12.16 2.5 12.5 2.84 12.5 3.25V13.5L8 10.8L3.5 13.5V3.25C3.5 2.84 3.84 2.5 4.25 2.5Z" fill="currentColor" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M4.25 2.5H11.75C12.16 2.5 12.5 2.84 12.5 3.25V13.5L8 10.8L3.5 13.5V3.25C3.5 2.84 3.84 2.5 4.25 2.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function parseDesktopCourses(section) {
    var links = section.querySelectorAll(':scope > div.grid > a[href]');
    var items = [];
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('href') || '/categories';
      var titleEl = a.querySelector('h3');
      var title = safeText(titleEl);
      if (!title) continue;
      var questionCount = extractQuestionCountFromCard(a);
      var price = extractPriceFromCard(a);
      var descEl = a.querySelector('p');
      var desc = safeText(descEl);
      var footerLeft = a.querySelector('div.border-t > span:first-child');
      var updated = safeText(footerLeft).replace(/^[^\u4e00-\u9fa5\d]+/, '').trim() || '近期更新';
      var profile = getCourseProfile(title, i);

      items.push({
        id: 'cr-' + i + '-' + href.replace(/[^a-zA-Z0-9_-]/g, '_'),
        href: href,
        title: title,
        questionCount: questionCount,
        price: price,
        desc: desc || title + '，' + questionCount + ' 道精选题目，含官方题型与配套解析。',
        updated: updated,
        isFresh: updated.indexOf('今日') !== -1,
        track: profile.track,
        trackLabel: profile.trackLabel,
        tone: profile.tone,
        emblemKey: profile.emblemKey,
      });
    }
    return items;
  }

  function parseMobileCourses(section) {
    var links = section.querySelectorAll('a[href^="/categories/"]');
    var items = [];
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.closest('.qy-cr-mobile-root')) continue;
      var href = a.getAttribute('href') || '/categories';
      var titleSpan = a.querySelector('.line-clamp-2');
      var title = safeText(titleSpan);
      if (!title) continue;
      var questionCount = extractQuestionCountFromCard(a);
      var price = extractPriceFromCard(a);
      var profile = getCourseProfile(title, i);
      items.push({
        id: 'crm-' + i + '-' + href.replace(/[^a-zA-Z0-9_-]/g, '_'),
        href: href,
        title: title,
        questionCount: questionCount,
        price: price,
        track: profile.track,
        trackLabel: profile.trackLabel,
        tone: profile.tone,
        emblemKey: profile.emblemKey,
      });
    }
    return items;
  }

  function isCourseFavorited(course) {
    return Boolean(FAVORITE_STATE.byHref[course.href] || FAVORITE_STATE.byTitle[course.title]);
  }

  function syncFavoriteButtons() {
    var btns = document.querySelectorAll('[data-qy-cr-fav-href]');
    for (var i = 0; i < btns.length; i++) {
      var btn = btns[i];
      var href = btn.getAttribute('data-qy-cr-fav-href') || '';
      var title = btn.getAttribute('data-qy-cr-fav-title') || '';
      var fav = Boolean(FAVORITE_STATE.byHref[href] || FAVORITE_STATE.byTitle[title]);
      btn.classList.toggle('is-favorited', fav);
      btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
      btn.setAttribute('title', fav ? '已收藏课程（点击取消）' : '收藏该课程');
      btn.innerHTML = iconBookmarkSvg(fav);
    }
  }

  function loadCourseFavorites() {
    if (FAVORITE_STATE.loaded) return;
    FAVORITE_STATE.loaded = true;
    fetch('/api/user/favorites/courses', { credentials: 'same-origin' })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (res) {
        if (!res || !Array.isArray(res.items)) return;
        FAVORITE_STATE.byHref = Object.create(null);
        FAVORITE_STATE.byTitle = Object.create(null);
        for (var i = 0; i < res.items.length; i++) {
          var it = res.items[i];
          if (it.href) FAVORITE_STATE.byHref[it.href] = true;
          if (it.title) FAVORITE_STATE.byTitle[it.title] = true;
        }
        syncFavoriteButtons();
      })
      .catch(function () {});
  }

  function toggleCourseFavorite(course, btn) {
    var currentlyFav = isCourseFavorited(course);
    if (currentlyFav) {
      delete FAVORITE_STATE.byHref[course.href];
      delete FAVORITE_STATE.byTitle[course.title];
    } else {
      FAVORITE_STATE.byHref[course.href] = true;
      FAVORITE_STATE.byTitle[course.title] = true;
    }
    syncFavoriteButtons();

    if (btn) btn.disabled = true;
    fetch('/api/user/favorites/courses/toggle', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: 'crs-path-' + course.href.replace(/[^a-zA-Z0-9_-]/g, '_'),
        title: course.title,
        href: course.href,
        tag: course.trackLabel,
        summary: course.desc || course.title,
      }),
    })
      .then(function (r) {
        return r.ok ? r.json() : null;
      })
      .then(function (res) {
        if (res && typeof res.favorited === 'boolean') {
          if (res.favorited) {
            FAVORITE_STATE.byHref[course.href] = true;
            FAVORITE_STATE.byTitle[course.title] = true;
          } else {
            delete FAVORITE_STATE.byHref[course.href];
            delete FAVORITE_STATE.byTitle[course.title];
          }
          syncFavoriteButtons();
        }
      })
      .catch(function () {})
      .finally(function () {
        if (btn) btn.disabled = false;
      });
  }

  function buildDesktopShowcase(allCourses) {
    var root = document.createElement('div');
    root.className = 'qy-cr-root';

    var state = { filter: 'all' };

    var bankCount = 0;
    var soeCount = 0;
    for (var i = 0; i < allCourses.length; i++) {
      if (allCourses[i].track === 'soe') soeCount++;
      else bankCount++;
    }

    function getFilteredCourses() {
      if (state.filter === 'all') return allCourses;
      return allCourses.filter(function (c) {
        return c.track === state.filter;
      });
    }

    // Header (Title + Filter Tabs + View All — no summary subtitle)
    var header = document.createElement('div');
    header.className = 'qy-cr-header';

    var h2 = document.createElement('h2');
    h2.className = 'qy-cr-title';
    h2.textContent = '课程推荐';

    var toolbar = document.createElement('div');
    toolbar.className = 'qy-cr-toolbar';

    var tabs = document.createElement('div');
    tabs.className = 'qy-cr-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', '课程分类筛选');

    var tabDefs = [
      { id: 'all', label: '全部课程', count: allCourses.length },
      { id: 'bank', label: '银行专项', count: bankCount },
      { id: 'soe', label: '国央企', count: soeCount },
    ];

    var tabButtons = [];
    for (var tIdx = 0; tIdx < tabDefs.length; tIdx++) {
      (function (def) {
        if (def.id !== 'all' && def.count === 0) return;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qy-cr-tab' + (def.id === state.filter ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', def.id === state.filter ? 'true' : 'false');
        btn.innerHTML =
          '<span>' + escapeHtml(def.label) + '</span>' +
          '<span class="qy-cr-tab-count">' + def.count + '</span>';
        btn.addEventListener('click', function () {
          if (state.filter === def.id) return;
          state.filter = def.id;
          for (var j = 0; j < tabButtons.length; j++) {
            var active = tabButtons[j].id === state.filter;
            tabButtons[j].el.classList.toggle('is-active', active);
            tabButtons[j].el.setAttribute('aria-selected', active ? 'true' : 'false');
          }
          renderGrid();
        });
        tabButtons.push({ id: def.id, el: btn });
        tabs.appendChild(btn);
      })(tabDefs[tIdx]);
    }

    var allLink = document.createElement('a');
    allLink.className = 'qy-cr-all-link';
    allLink.href = '/categories';
    allLink.innerHTML = '<span>查看全部</span>' + iconArrowSvg();

    toolbar.appendChild(tabs);
    toolbar.appendChild(allLink);

    header.appendChild(h2);
    header.appendChild(toolbar);

    var grid = document.createElement('div');
    grid.className = 'qy-cr-grid';

    root.appendChild(header);
    root.appendChild(grid);

    function renderGrid() {
      var filtered = getFilteredCourses();
      grid.innerHTML = '';

      for (var i = 0; i < filtered.length; i++) {
        (function (course) {
          var card = document.createElement('article');
          card.className = 'qy-cr-card';
          card.setAttribute('data-course-id', course.id);

          // Card Top: Vector Emblem + Course Title & Price + Favorite Toggle
          var top = document.createElement('div');
          top.className = 'qy-cr-card-top';

          var identity = document.createElement('a');
          identity.className = 'qy-cr-card-identity';
          identity.href = course.href;

          var emblem = document.createElement('div');
          emblem.className = 'qy-cr-emblem qy-cr-emblem--' + course.tone;
          emblem.innerHTML = renderEmblemSvg(course.emblemKey);

          var headingStack = document.createElement('div');
          headingStack.className = 'qy-cr-heading-stack';

          var titleEl = document.createElement('h3');
          titleEl.className = 'qy-cr-card-title';
          titleEl.textContent = course.title;

          var priceEl = document.createElement('span');
          priceEl.className = 'qy-cr-price';
          priceEl.textContent = course.price;

          headingStack.appendChild(titleEl);
          headingStack.appendChild(priceEl);

          identity.appendChild(emblem);
          identity.appendChild(headingStack);

          var favBtn = document.createElement('button');
          favBtn.type = 'button';
          favBtn.className = 'qy-cr-fav-btn' + (isCourseFavorited(course) ? ' is-favorited' : '');
          favBtn.setAttribute('data-qy-cr-fav-href', course.href);
          favBtn.setAttribute('data-qy-cr-fav-title', course.title);
          favBtn.setAttribute('aria-label', '收藏课程：' + course.title);
          favBtn.setAttribute('aria-pressed', isCourseFavorited(course) ? 'true' : 'false');
          favBtn.setAttribute('title', isCourseFavorited(course) ? '已收藏课程（点击取消）' : '收藏该课程');
          favBtn.innerHTML = iconBookmarkSvg(isCourseFavorited(course));
          favBtn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            toggleCourseFavorite(course, favBtn);
          });

          top.appendChild(identity);
          top.appendChild(favBtn);

          // Description link
          var bodyLink = document.createElement('a');
          bodyLink.className = 'qy-cr-card-body-link';
          bodyLink.href = course.href;

          var descEl = document.createElement('p');
          descEl.className = 'qy-cr-card-desc';
          descEl.textContent = course.desc;
          bodyLink.appendChild(descEl);

          // Footer Bar
          var footer = document.createElement('div');
          footer.className = 'qy-cr-card-footer';
          footer.innerHTML =
            '<div class="qy-cr-stats">' +
            '<span class="qy-cr-stat">' +
            iconBookSvg() +
            '<span>' + course.questionCount + ' 道题</span>' +
            '</span>' +
            '<span class="qy-cr-stat' +
            (course.isFresh ? ' qy-cr-stat--fresh' : '') +
            '">' +
            iconClockSvg() +
            '<span>' + escapeHtml(course.updated) + '</span>' +
            '</span>' +
            '</div>' +
            '<a class="qy-cr-cta" href="' +
            escapeHtml(course.href) +
            '"><span>立即备考</span>' +
            iconArrowSvg() +
            '</a>';

          card.appendChild(top);
          card.appendChild(bodyLink);
          card.appendChild(footer);
          grid.appendChild(card);
        })(filtered[i]);
      }
    }

    renderGrid();
    return root;
  }

  function buildMobileShowcase(courses) {
    var root = document.createElement('div');
    root.className = 'qy-cr-mobile-root';

    var head = document.createElement('div');
    head.className = 'qy-cr-mobile-head';
    head.innerHTML =
      '<h2 class="qy-cr-mobile-title">课程推荐</h2>' +
      '<a class="qy-cr-mobile-all" href="/categories">查看全部 ›</a>';

    var list = document.createElement('div');
    list.className = 'qy-cr-mobile-list';

    for (var j = 0; j < courses.length; j++) {
      (function (course) {
        var card = document.createElement('article');
        card.className = 'qy-cr-mobile-card';
        card.innerHTML =
          '<a class="qy-cr-mobile-card-row" href="' +
          escapeHtml(course.href) +
          '">' +
          '<div class="qy-cr-emblem qy-cr-emblem--' +
          course.tone +
          '" style="width:42px;height:42px;border-radius:11px">' +
          renderEmblemSvg(course.emblemKey) +
          '</div>' +
          '<div class="qy-cr-mobile-card-body">' +
          '<h3 class="qy-cr-mobile-card-title">' + escapeHtml(course.title) + '</h3>' +
          '<div class="qy-cr-mobile-card-meta">' +
          '<span class="qy-cr-mobile-card-price">' + escapeHtml(course.price) + '</span>' +
          '<span>共 ' + course.questionCount + ' 题</span>' +
          '</div>' +
          '</div>' +
          '<span class="qy-cr-mobile-arrow" aria-hidden="true">' +
          iconArrowSvg() +
          '</span>' +
          '</a>';
        list.appendChild(card);
      })(courses[j]);
    }

    root.appendChild(head);
    root.appendChild(list);
    return root;
  }

  function findDesktopCourseSection() {
    var tagged = document.querySelector('main section[data-qy-course-rec="1"]');
    if (tagged) return tagged;
    var sections = document.querySelectorAll('main section');
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      if (sec.dataset.mobileBlock === 'hot' || sec.id === 'qy-latest-news-section') continue;
      var h2 = sec.querySelector('h2');
      var txt = safeText(h2);
      if (txt.indexOf('课程推荐') !== -1 || txt.indexOf('今日热门') !== -1) {
        return sec;
      }
    }
    return null;
  }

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

  function isReactHydrated() {
    var targets = [
      document.querySelector('main'),
      document.querySelector('header'),
      document.body,
    ];
    for (var i = 0; i < targets.length; i++) {
      if (hasReactFiber(targets[i])) return true;
    }
    return false;
  }

  function upgradeCourseSections() {
    if (window.location.pathname !== '/') return;
    if (!isReactHydrated()) return;

    var desktopSec = findDesktopCourseSection();
    if (desktopSec && !desktopSec.querySelector(':scope > .qy-cr-root')) {
      var courses = parseDesktopCourses(desktopSec);
      if (courses.length > 0) {
        desktopSec.dataset.qyCourseRec = '1';
        desktopSec.dataset.qyCourseUpgraded = '1';
        desktopSec.appendChild(buildDesktopShowcase(courses));
        loadCourseFavorites();
      }
    }

    var mobileSec = document.querySelector('main section[data-mobile-block="hot"]');
    if (mobileSec && !mobileSec.querySelector(':scope > .qy-cr-mobile-root')) {
      var mobCourses = parseMobileCourses(mobileSec);
      if (mobCourses.length > 0) {
        mobileSec.dataset.qyCourseUpgraded = '1';
        mobileSec.appendChild(buildMobileShowcase(mobCourses));
      }
    }
  }

  function waitForHydration(cb) {
    var done = false;
    var attempts = 0;
    var maxAttempts = 30;

    function finish() {
      if (done) return;
      done = true;
      requestAnimationFrame(function () {
        setTimeout(cb, 160);
      });
    }

    function poll() {
      if (done) return;
      var main = document.querySelector('main');
      var sec = findDesktopCourseSection();
      if ((isReactHydrated() && main && (!sec || hasReactFiber(sec))) || attempts >= maxAttempts) {
        finish();
        return;
      }
      attempts += 1;
      setTimeout(poll, 80);
    }

    if (document.readyState === 'complete') {
      poll();
    } else {
      window.addEventListener('load', poll, { once: true });
      setTimeout(poll, 260);
    }
  }

  function startAfterHydration() {
    upgradeCourseSections();
    setTimeout(upgradeCourseSections, 350);

    var timer = null;
    var obs = new MutationObserver(function () {
      if (window.location.pathname !== '/') return;
      if (timer) clearTimeout(timer);
      timer = setTimeout(upgradeCourseSections, 140);
    });
    if (document.body) {
      obs.observe(document.body, { childList: true, subtree: true });
    }

    var origPush = history.pushState;
    history.pushState = function () {
      var res = origPush.apply(this, arguments);
      setTimeout(upgradeCourseSections, 180);
      return res;
    };

    window.addEventListener('popstate', function () {
      setTimeout(upgradeCourseSections, 180);
    });
  }

  function init() {
    waitForHydration(startAfterHydration);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
