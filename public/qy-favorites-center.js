(function () {
  'use strict';

  var state = {
    loaded: false,
    activeTab: 'all', // all | questions | courses | news
    search: '',
    questions: [],
    courses: [],
    news: [],
    revealedQIds: {},
    activeNewsModalId: '',
  };

  var toastTimer = null;

  function showToast(msg) {
    var el = document.getElementById('qy-fav-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'qy-fav-toast';
      el.className = 'qy-ws-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-open');
    }, 2400);
  }

  function formatDate(iso) {
    if (!iso) return '刚刚';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mm + '-' + dd;
  }

  function formatQuestionType(raw) {
    var t = String(raw || '').toLowerCase();
    if (t.indexOf('multi') !== -1) return '多选题';
    if (t.indexOf('judge') !== -1 || t.indexOf('true') !== -1) return '判断题';
    return '单选题';
  }

  function initTabFromQuery() {
    try {
      var qs = new URLSearchParams(window.location.search || '');
      var tab = qs.get('tab');
      if (tab === 'questions' || tab === 'courses' || tab === 'news' || tab === 'all') {
        state.activeTab = tab;
      }
    } catch (e) {
      // ignore
    }
  }

  function fetchAllFavorites() {
    return fetch('/api/user/favorites/all', { credentials: 'same-origin' })
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        state.loaded = true;
        if (res && res.ok) {
          state.questions = Array.isArray(res.questions) ? res.questions : [];
          state.courses = Array.isArray(res.courses) ? res.courses : [];
          state.news = Array.isArray(res.news) ? res.news : [];
        }
        render();
      })
      .catch(function () {
        state.loaded = true;
        render();
      });
  }

  function unfavoriteQuestion(item) {
    var qid = item && item.question ? item.question.id : '';
    if (!qid) return;
    fetch('/api/user/favorites/toggle', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId: qid }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (res && res.ok) {
          state.questions = state.questions.filter(function (f) {
            return !(f.question && f.question.id === qid);
          });
          render();
          showToast('已取消收藏该题目');
        }
      })
      .catch(function () {
        showToast('操作失败，请稍后重试');
      });
  }

  function unfavoriteCourse(course) {
    if (!course) return;
    fetch('/api/user/favorites/courses/toggle', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId: course.id, title: course.title, href: course.href }),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (res && res.ok) {
          state.courses = state.courses.filter(function (c) {
            return c.id !== course.id;
          });
          render();
          showToast('已取消收藏该课程');
        }
      })
      .catch(function () {
        showToast('操作失败，请稍后重试');
      });
  }

  function unfavoriteNews(newsItem) {
    if (!newsItem || !newsItem.id) return;
    fetch('/api/news/' + encodeURIComponent(newsItem.id) + '/favorite', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (res && res.ok) {
          state.news = state.news.filter(function (n) {
            return n.id !== newsItem.id;
          });
          if (state.activeNewsModalId === newsItem.id) {
            closeNewsModal();
          }
          render();
          showToast('已取消收藏该资讯');
        }
      })
      .catch(function () {
        showToast('操作失败，请稍后重试');
      });
  }

  function closeNewsModal() {
    state.activeNewsModalId = '';
    var bg = document.getElementById('qy-fav-news-modal-bg');
    if (bg && bg.parentNode) bg.parentNode.removeChild(bg);
    document.body.style.overflow = '';
  }

  function openNewsModal(item) {
    if (!item) return;
    closeNewsModal();
    state.activeNewsModalId = item.id;
    document.body.style.overflow = 'hidden';

    var bg = document.createElement('div');
    bg.id = 'qy-fav-news-modal-bg';
    bg.className = 'qy-fav-modal-bg';
    bg.addEventListener('click', function (e) {
      if (e.target === bg) closeNewsModal();
    });

    var modal = document.createElement('div');
    modal.className = 'qy-fav-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', item.title || '资讯详情');

    var head = document.createElement('div');
    head.className = 'qy-fav-modal-head';

    var badges = document.createElement('div');
    badges.className = 'qy-fav-badges';
    var typeTag = document.createElement('span');
    typeTag.className = 'qy-fav-type qy-fav-type--news';
    typeTag.textContent = '资讯';
    var catTag = document.createElement('span');
    catTag.className = 'qy-fav-subbadge';
    catTag.textContent = item.category || '校招公告';
    var metaDate = document.createElement('span');
    metaDate.className = 'qy-fav-date';
    metaDate.textContent = (item.author || '青云教研组') + ' · ' + formatDate(item.createdAt);
    badges.appendChild(typeTag);
    badges.appendChild(catTag);
    badges.appendChild(metaDate);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'qy-fav-modal-close';
    closeBtn.setAttribute('aria-label', '关闭弹窗');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeNewsModal);

    head.appendChild(badges);
    head.appendChild(closeBtn);
    modal.appendChild(head);

    var body = document.createElement('div');
    body.className = 'qy-fav-modal-body';

    var h2 = document.createElement('h2');
    h2.className = 'qy-fav-modal-title';
    h2.textContent = item.title || '';
    body.appendChild(h2);

    if (item.summary) {
      var lead = document.createElement('div');
      lead.className = 'qy-fav-modal-lead';
      lead.textContent = item.summary;
      body.appendChild(lead);
    }

    var contentWrap = document.createElement('div');
    contentWrap.className = 'qy-fav-modal-content';
    var paras = String(item.content || '').split(/\n{2,}/);
    for (var i = 0; i < paras.length; i++) {
      var txt = paras[i].trim();
      if (!txt) continue;
      var p = document.createElement('p');
      p.textContent = txt;
      contentWrap.appendChild(p);
    }
    body.appendChild(contentWrap);
    modal.appendChild(body);

    var foot = document.createElement('div');
    foot.className = 'qy-fav-modal-foot';

    var stat = document.createElement('span');
    stat.className = 'qy-fav-foot-meta';
    stat.textContent =
      '点赞 ' +
      Number(item.likesCount || 0) +
      ' · 收藏 ' +
      Number(item.favoritesCount || 0) +
      ' · 评论 ' +
      Number(item.commentsCount || 0) +
      ' · 转发 ' +
      Number(item.sharesCount || 0);

    var footBtns = document.createElement('div');
    footBtns.className = 'qy-fav-foot-actions';

    var unfavBtn = document.createElement('button');
    unfavBtn.type = 'button';
    unfavBtn.className = 'qy-fav-btn qy-fav-btn--remove';
    unfavBtn.textContent = '取消收藏';
    unfavBtn.addEventListener('click', function () {
      unfavoriteNews(item);
    });

    var goHome = document.createElement('a');
    goHome.className = 'qy-fav-btn qy-fav-btn--primary';
    goHome.href = '/#' + encodeURIComponent(item.id);
    goHome.textContent = '前往首页参与评论 →';

    footBtns.appendChild(unfavBtn);
    footBtns.appendChild(goHome);
    foot.appendChild(stat);
    foot.appendChild(footBtns);
    modal.appendChild(foot);

    bg.appendChild(modal);
    document.body.appendChild(bg);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && state.activeNewsModalId) {
      closeNewsModal();
    }
  });

  function buildQuestionCard(entry) {
    var q = entry.question || {};
    var qid = q.id || entry.id;
    var revealed = Boolean(state.revealedQIds[qid]);
    var correctStr = Array.isArray(q.answer) ? q.answer.join(',') : String(q.answer || '');

    var card = document.createElement('article');
    card.className = 'qy-fav-card';

    var top = document.createElement('div');
    top.className = 'qy-fav-card-top';

    var badges = document.createElement('div');
    badges.className = 'qy-fav-badges';

    var tBadge = document.createElement('span');
    tBadge.className = 'qy-fav-type qy-fav-type--question';
    tBadge.textContent = '题目';
    badges.appendChild(tBadge);

    var qTypeBadge = document.createElement('span');
    qTypeBadge.className = 'qy-fav-subbadge';
    qTypeBadge.textContent = formatQuestionType(q.type);
    badges.appendChild(qTypeBadge);

    if (q.bank && q.bank.title) {
      var bankBadge = document.createElement('span');
      bankBadge.className = 'qy-fav-subbadge';
      bankBadge.textContent = q.bank.title;
      badges.appendChild(bankBadge);
    }

    var dateEl = document.createElement('span');
    dateEl.className = 'qy-fav-date';
    dateEl.textContent = '收藏于 ' + formatDate(entry.createdAt);

    top.appendChild(badges);
    top.appendChild(dateEl);
    card.appendChild(top);

    var title = document.createElement('h3');
    title.className = 'qy-fav-title';
    title.textContent = q.content || '精选真题';
    card.appendChild(title);

    var options = Array.isArray(q.options) ? q.options : [];
    if (options.length) {
      var optGrid = document.createElement('div');
      optGrid.className = 'qy-fav-options';
      for (var i = 0; i < options.length; i++) {
        var opt = options[i];
        var label = typeof opt === 'string' ? String.fromCharCode(65 + i) : opt.label || String.fromCharCode(65 + i);
        var text = typeof opt === 'string' ? opt : opt.text || '';
        var isRight = revealed && correctStr.indexOf(label) !== -1;

        var optEl = document.createElement('div');
        optEl.className = 'qy-fav-opt' + (isRight ? ' is-correct' : '');

        var keySpan = document.createElement('span');
        keySpan.className = 'qy-fav-opt__key';
        keySpan.textContent = label + '.';

        var txtSpan = document.createElement('span');
        txtSpan.textContent = text;

        optEl.appendChild(keySpan);
        optEl.appendChild(txtSpan);
        optGrid.appendChild(optEl);
      }
      card.appendChild(optGrid);
    }

    if (revealed) {
      var ansBox = document.createElement('div');
      ansBox.className = 'qy-fav-answer-box';

      var ansHead = document.createElement('div');
      ansHead.className = 'qy-fav-answer-head';
      ansHead.textContent = '正确答案：' + (correctStr || '详见解析');

      var ansExp = document.createElement('div');
      ansExp.textContent = q.explanation || '建议结合题干关键词与对应专项考点进行巩固复习。';

      ansBox.appendChild(ansHead);
      ansBox.appendChild(ansExp);
      card.appendChild(ansBox);
    }

    var foot = document.createElement('div');
    foot.className = 'qy-fav-card-foot';

    var footMeta = document.createElement('span');
    footMeta.className = 'qy-fav-foot-meta';
    footMeta.textContent =
      (q.bank && q.bank.category && q.bank.category.name) || '历年真题精选';

    var actions = document.createElement('div');
    actions.className = 'qy-fav-foot-actions';

    var toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'qy-fav-btn';
    toggleBtn.textContent = revealed ? '收起解析' : '查看答案与解析';
    toggleBtn.addEventListener('click', function () {
      state.revealedQIds[qid] = !state.revealedQIds[qid];
      render();
    });

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'qy-fav-btn qy-fav-btn--remove';
    removeBtn.textContent = '取消收藏';
    removeBtn.addEventListener('click', function () {
      unfavoriteQuestion(entry);
    });

    var practiceLink = document.createElement('a');
    practiceLink.className = 'qy-fav-btn qy-fav-btn--primary';
    practiceLink.href = '/categories';
    practiceLink.textContent = '刷同类真题 →';

    actions.appendChild(toggleBtn);
    actions.appendChild(removeBtn);
    actions.appendChild(practiceLink);

    foot.appendChild(footMeta);
    foot.appendChild(actions);
    card.appendChild(foot);

    return card;
  }

  function buildCourseCard(course) {
    var card = document.createElement('article');
    card.className = 'qy-fav-card';

    var top = document.createElement('div');
    top.className = 'qy-fav-card-top';

    var badges = document.createElement('div');
    badges.className = 'qy-fav-badges';

    var tBadge = document.createElement('span');
    tBadge.className = 'qy-fav-type qy-fav-type--course';
    tBadge.textContent = '课程';
    badges.appendChild(tBadge);

    if (course.tag) {
      var subBadge = document.createElement('span');
      subBadge.className = 'qy-fav-subbadge';
      subBadge.textContent = course.tag;
      badges.appendChild(subBadge);
    }

    var dateEl = document.createElement('span');
    dateEl.className = 'qy-fav-date';
    dateEl.textContent = '收藏于 ' + formatDate(course.createdAt);

    top.appendChild(badges);
    top.appendChild(dateEl);
    card.appendChild(top);

    var title = document.createElement('h3');
    title.className = 'qy-fav-title';
    title.textContent = course.title || '精品备考课程';
    card.appendChild(title);

    if (course.summary) {
      var desc = document.createElement('p');
      desc.className = 'qy-fav-desc';
      desc.textContent = course.summary;
      card.appendChild(desc);
    }

    var totalLessons = Number(course.totalLessons || 0);
    var completedLessons = Number(course.completedLessons || 0);
    var progress = Math.max(0, Math.min(100, Number(course.progress || 0)));

    if (totalLessons > 0) {
      var progWrap = document.createElement('div');
      progWrap.className = 'qy-fav-course-prog';

      var progRow = document.createElement('div');
      progRow.className = 'qy-fav-course-prog-row';
      var s1 = document.createElement('span');
      s1.textContent = '学习进度：已完成 ' + completedLessons + ' / ' + totalLessons + ' 讲';
      var s2 = document.createElement('span');
      s2.textContent = progress + '%';
      progRow.appendChild(s1);
      progRow.appendChild(s2);

      var bar = document.createElement('div');
      bar.className = 'qy-fav-course-bar';
      var fill = document.createElement('div');
      fill.className = 'qy-fav-course-fill';
      fill.style.width = progress + '%';
      bar.appendChild(fill);

      progWrap.appendChild(progRow);
      progWrap.appendChild(bar);
      card.appendChild(progWrap);
    }

    var foot = document.createElement('div');
    foot.className = 'qy-fav-card-foot';

    var footMeta = document.createElement('span');
    footMeta.className = 'qy-fav-foot-meta';
    footMeta.textContent = totalLessons > 0 ? '共 ' + totalLessons + ' 节精品课时' : '专项备考课程与真题配套';

    var actions = document.createElement('div');
    actions.className = 'qy-fav-foot-actions';

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'qy-fav-btn qy-fav-btn--remove';
    removeBtn.textContent = '取消收藏';
    removeBtn.addEventListener('click', function () {
      unfavoriteCourse(course);
    });

    var goLink = document.createElement('a');
    goLink.className = 'qy-fav-btn qy-fav-btn--primary';
    goLink.href = course.href && course.href.charAt(0) === '/' ? course.href : '/categories';
    goLink.textContent = '进入学习 →';

    actions.appendChild(removeBtn);
    actions.appendChild(goLink);
    foot.appendChild(footMeta);
    foot.appendChild(actions);
    card.appendChild(foot);

    return card;
  }

  function buildNewsCard(item) {
    var card = document.createElement('article');
    card.className = 'qy-fav-card';

    var top = document.createElement('div');
    top.className = 'qy-fav-card-top';

    var badges = document.createElement('div');
    badges.className = 'qy-fav-badges';

    var tBadge = document.createElement('span');
    tBadge.className = 'qy-fav-type qy-fav-type--news';
    tBadge.textContent = '资讯';
    badges.appendChild(tBadge);

    if (item.category) {
      var catBadge = document.createElement('span');
      catBadge.className = 'qy-fav-subbadge';
      catBadge.textContent = item.category;
      badges.appendChild(catBadge);
    }

    var dateEl = document.createElement('span');
    dateEl.className = 'qy-fav-date';
    dateEl.textContent = (item.author || '青云教研组') + ' · ' + formatDate(item.createdAt);

    top.appendChild(badges);
    top.appendChild(dateEl);
    card.appendChild(top);

    var detailHref = '/news/' + encodeURIComponent(item.id);

    var title = document.createElement('h3');
    title.className = 'qy-fav-title qy-fav-title--clickable';
    title.textContent = item.title || '最新资讯';
    title.addEventListener('click', function () {
      window.location.href = detailHref;
    });
    card.appendChild(title);

    if (item.summary) {
      var desc = document.createElement('p');
      desc.className = 'qy-fav-desc';
      desc.textContent = item.summary;
      card.appendChild(desc);
    }

    var foot = document.createElement('div');
    foot.className = 'qy-fav-card-foot';

    var footMeta = document.createElement('span');
    footMeta.className = 'qy-fav-foot-meta';
    footMeta.textContent =
      '点赞 ' +
      Number(item.likesCount || 0) +
      ' · 收藏 ' +
      Number(item.favoritesCount || 0) +
      ' · 评论 ' +
      Number(item.commentsCount || 0) +
      ' · 转发 ' +
      Number(item.sharesCount || 0);

    var actions = document.createElement('div');
    actions.className = 'qy-fav-foot-actions';

    var readBtn = document.createElement('a');
    readBtn.href = detailHref;
    readBtn.className = 'qy-fav-btn qy-fav-btn--primary';
    readBtn.textContent = '查看详情 →';

    var removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'qy-fav-btn qy-fav-btn--remove';
    removeBtn.textContent = '取消收藏';
    removeBtn.addEventListener('click', function () {
      unfavoriteNews(item);
    });

    actions.appendChild(removeBtn);
    actions.appendChild(readBtn);
    foot.appendChild(footMeta);
    foot.appendChild(actions);
    card.appendChild(foot);

    return card;
  }

  function getFilteredItems() {
    var kw = state.search.trim().toLowerCase();
    var combined = [];

    if (state.activeTab === 'all' || state.activeTab === 'questions') {
      for (var i = 0; i < state.questions.length; i++) {
        var f = state.questions[i];
        var q = f.question || {};
        if (kw) {
          var qHay = [q.content, q.explanation, q.bank && q.bank.title].join(' ').toLowerCase();
          if (qHay.indexOf(kw) === -1) continue;
        }
        combined.push({ kind: 'question', createdAt: f.createdAt || '', data: f });
      }
    }

    if (state.activeTab === 'all' || state.activeTab === 'courses') {
      for (var j = 0; j < state.courses.length; j++) {
        var c = state.courses[j];
        if (kw) {
          var cHay = [c.title, c.tag, c.summary].join(' ').toLowerCase();
          if (cHay.indexOf(kw) === -1) continue;
        }
        combined.push({ kind: 'course', createdAt: c.createdAt || '', data: c });
      }
    }

    if (state.activeTab === 'all' || state.activeTab === 'news') {
      for (var k = 0; k < state.news.length; k++) {
        var n = state.news[k];
        if (kw) {
          var nHay = [n.title, n.category, n.summary, n.content, n.author].join(' ').toLowerCase();
          if (nHay.indexOf(kw) === -1) continue;
        }
        combined.push({ kind: 'news', createdAt: n.createdAt || '', data: n });
      }
    }

    combined.sort(function (a, b) {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    return combined;
  }

  function setTab(tabId) {
    state.activeTab = tabId;
    render();
  }

  function render() {
    var root = document.getElementById('qy-favorites-root');
    if (!root) return;

    var qCount = state.questions.length;
    var cCount = state.courses.length;
    var nCount = state.news.length;
    var allCount = qCount + cCount + nCount;

    var activeSearchFocused = document.activeElement && document.activeElement.id === 'qy-fav-search-input';
    var selStart = activeSearchFocused ? document.activeElement.selectionStart : null;

    while (root.firstChild) root.removeChild(root.firstChild);

    // 1. KPI Strip
    var kpis = document.createElement('section');
    kpis.className = 'qy-fav-kpis';
    kpis.setAttribute('aria-label', '收藏分类概览');

    var kpiDefs = [
      { id: 'all', label: '全部收藏', val: allCount, sub: '题目 · 课程 · 资讯统一管理' },
      { id: 'questions', label: '收藏题目', val: qCount, sub: '高频真题随时展开解析复盘' },
      { id: 'courses', label: '收藏课程', val: cCount, sub: '专项备考课程一键继续学习' },
      { id: 'news', label: '收藏资讯', val: nCount, sub: '校招公告与考情速递弹窗速读' },
    ];

    for (var i = 0; i < kpiDefs.length; i++) {
      (function (k) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qy-fav-kpi' + (state.activeTab === k.id ? ' is-active' : '');
        btn.addEventListener('click', function () {
          setTab(k.id);
        });

        var lbl = document.createElement('span');
        lbl.className = 'qy-fav-kpi__label';
        lbl.textContent = k.label;
        var val = document.createElement('span');
        val.className = 'qy-fav-kpi__val';
        val.textContent = String(k.val);
        var sub = document.createElement('span');
        sub.className = 'qy-fav-kpi__sub';
        sub.textContent = k.sub;

        btn.appendChild(lbl);
        btn.appendChild(val);
        btn.appendChild(sub);
        kpis.appendChild(btn);
      })(kpiDefs[i]);
    }
    root.appendChild(kpis);

    // 2. Main Panel
    var panel = document.createElement('section');
    panel.className = 'qy-fav-panel';

    var toolbar = document.createElement('div');
    toolbar.className = 'qy-fav-toolbar';

    var listHeading = document.createElement('h2');
    listHeading.className = 'qy-fav-list-heading';
    var headingMap = {
      all: '全部收藏（' + allCount + '）',
      questions: '收藏题目（' + qCount + '）',
      courses: '收藏课程（' + cCount + '）',
      news: '收藏资讯（' + nCount + '）',
    };
    listHeading.textContent = headingMap[state.activeTab] || headingMap.all;

    var search = document.createElement('input');
    search.id = 'qy-fav-search-input';
    search.type = 'search';
    search.className = 'qy-fav-search';
    search.placeholder = '搜索收藏的题目、课程或资讯…';
    search.value = state.search;
    search.addEventListener('input', function () {
      state.search = this.value || '';
      render();
    });

    toolbar.appendChild(listHeading);
    toolbar.appendChild(search);
    panel.appendChild(toolbar);

    var listWrap = document.createElement('div');
    listWrap.className = 'qy-fav-list';

    var items = getFilteredItems();

    if (!state.loaded) {
      var loading = document.createElement('div');
      loading.className = 'qy-fav-empty';
      var lp = document.createElement('p');
      lp.textContent = '正在加载我的收藏…';
      loading.appendChild(lp);
      listWrap.appendChild(loading);
    } else if (!items.length) {
      var empty = document.createElement('div');
      empty.className = 'qy-fav-empty';

      var eh = document.createElement('h3');
      eh.textContent = state.search.trim()
        ? '未找到匹配的收藏内容'
        : state.activeTab === 'questions'
          ? '暂无收藏的题目'
          : state.activeTab === 'courses'
            ? '暂无收藏的课程'
            : state.activeTab === 'news'
              ? '暂无收藏的资讯'
              : '你的收藏夹还是空的';

      var ep = document.createElement('p');
      ep.textContent = '在刷题页面点击「收藏题目」、在课程详情点击「收藏课程」，或在首页最新资讯点击「收藏」，内容都会自动同步到这里。';

      var links = document.createElement('div');
      links.className = 'qy-fav-empty-links';

      var l1 = document.createElement('a');
      l1.className = 'qy-fav-btn qy-fav-btn--primary';
      l1.href = '/categories';
      l1.textContent = '去题库与课程中心 →';

      var l2 = document.createElement('a');
      l2.className = 'qy-fav-btn';
      l2.href = '/#qy-latest-news-section';
      l2.textContent = '浏览最新资讯';

      links.appendChild(l1);
      links.appendChild(l2);

      empty.appendChild(eh);
      empty.appendChild(ep);
      empty.appendChild(links);
      listWrap.appendChild(empty);
    } else {
      for (var idx = 0; idx < items.length; idx++) {
        var entry = items[idx];
        if (entry.kind === 'question') {
          listWrap.appendChild(buildQuestionCard(entry.data));
        } else if (entry.kind === 'course') {
          listWrap.appendChild(buildCourseCard(entry.data));
        } else if (entry.kind === 'news') {
          listWrap.appendChild(buildNewsCard(entry.data));
        }
      }
    }

    panel.appendChild(listWrap);
    root.appendChild(panel);

    if (activeSearchFocused) {
      var nextSearch = document.getElementById('qy-fav-search-input');
      if (nextSearch) {
        nextSearch.focus();
        if (typeof selStart === 'number') {
          nextSearch.setSelectionRange(selStart, selStart);
        }
      }
    }
  }

  function boot() {
    if (!document.getElementById('qy-favorites-root')) return;
    initTabFromQuery();
    render();
    fetchAllFavorites();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
