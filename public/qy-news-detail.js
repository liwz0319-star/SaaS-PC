(function () {
  'use strict';

  var CATEGORIES = ['全部', '校招公告', '笔试考情', '面试干货', '政策解读'];
  var toastTimer = null;

  function showToast(msg) {
    var el = document.getElementById('qy-nd-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'qy-nd-toast';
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
    var ts = new Date(iso).getTime();
    if (!ts || isNaN(ts)) return String(iso).slice(0, 10);
    var diff = Math.max(0, Date.now() - ts);
    var min = Math.floor(diff / 60000);
    if (min < 1) return '刚刚';
    if (min < 60) return min + ' 分钟前';
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + ' 小时前';
    var d = new Date(ts);
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mm + '-' + dd;
  }

  function categoryClass(cat) {
    if (cat === '笔试考情') return 'qy-nd-cat qy-nd-cat--exam';
    if (cat === '面试干货') return 'qy-nd-cat qy-nd-cat--interview';
    if (cat === '政策解读') return 'qy-nd-cat qy-nd-cat--policy';
    return 'qy-nd-cat qy-nd-cat--notice';
  }

  function createIcon(kind, filled) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', filled ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    var p = document.createElementNS(ns, 'path');
    if (kind === 'like') {
      p.setAttribute(
        'd',
        'M12 20.5s-7.5-4.6-9.5-9A5.4 5.4 0 0 1 12 6.6a5.4 5.4 0 0 1 9.5 4.9c-2 4.4-9.5 9-9.5 9z'
      );
      svg.appendChild(p);
    } else if (kind === 'favorite') {
      p.setAttribute('d', 'M6.5 4.5h11a1.5 1.5 0 0 1 1.5 1.5v14l-7-4.2-7 4.2V6a1.5 1.5 0 0 1 1.5-1.5z');
      svg.appendChild(p);
    } else if (kind === 'share') {
      p.setAttribute('d', 'M4 12v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6');
      var p2 = document.createElementNS(ns, 'path');
      p2.setAttribute('d', 'M16 6l-4-4-4 4');
      var p3 = document.createElementNS(ns, 'path');
      p3.setAttribute('d', 'M12 2v13');
      svg.appendChild(p);
      svg.appendChild(p2);
      svg.appendChild(p3);
    }
    return svg;
  }

  function copyTextSafe(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackCopy(text);
        }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  // -------------------------------------------------------------------------
  // Mode A: Standalone News Detail Page (/news/:id)
  // -------------------------------------------------------------------------
  function bootDetailPage(root) {
    var newsId = root.getAttribute('data-news-id') || '';
    if (!newsId) {
      var m = (window.location.pathname || '').match(/^\/news\/([^/?#]+)/);
      if (m) newsId = decodeURIComponent(m[1]);
    }

    var state = {
      loaded: false,
      item: null,
      related: [],
      draft: '',
    };

    function fetchArticle() {
      return fetch('/api/news/' + encodeURIComponent(newsId), { credentials: 'same-origin' })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          state.loaded = true;
          if (res && res.ok && res.item) {
            state.item = res.item;
            state.related = Array.isArray(res.related) ? res.related : [];
            document.title = res.item.title + ' - 最新资讯 - 青云求职';
          } else {
            state.item = null;
          }
          renderDetail(true);
        })
        .catch(function () {
          state.loaded = true;
          renderDetail(false);
        });
    }

    function toggleLike() {
      var item = state.item;
      if (!item) return;
      fetch('/api/news/' + encodeURIComponent(item.id) + '/like', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          if (res && res.ok) {
            item.liked = Boolean(res.liked);
            item.likesCount = Number(res.likesCount || 0);
            renderDetail(false);
            showToast(item.liked ? '已点赞该资讯' : '已取消点赞');
          }
        });
    }

    function toggleFavorite() {
      var item = state.item;
      if (!item) return;
      fetch('/api/news/' + encodeURIComponent(item.id) + '/favorite', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          if (res && res.ok) {
            item.favorited = Boolean(res.favorited);
            item.favoritesCount = Number(res.favoritesCount || 0);
            renderDetail(false);
            showToast(item.favorited ? '已收藏到「我的收藏」' : '已取消收藏');
          }
        });
    }

    function shareArticle() {
      var item = state.item;
      if (!item) return;
      var url = window.location.origin + '/news/' + encodeURIComponent(item.id);
      var text = '【青云求职 · 最新资讯】' + item.title + ' ' + url;
      fetch('/api/news/' + encodeURIComponent(item.id) + '/share', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          if (res && res.ok) {
            item.sharesCount = Number(res.sharesCount || 0);
            renderDetail(false);
          }
        })
        .catch(function () {
          // ignore
        });

      copyTextSafe(text).then(function (ok) {
        showToast(ok ? '资讯链接已复制，可直接粘贴分享' : '已记录转发，链接：' + url);
      });
    }

    function submitComment(content, btn) {
      var item = state.item;
      if (!item) return;
      var trimmed = (content || '').trim();
      if (!trimmed) {
        showToast('请输入评论内容后再发表');
        return;
      }
      btn.disabled = true;
      fetch('/api/news/' + encodeURIComponent(item.id) + '/comments', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: trimmed }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          btn.disabled = false;
          if (res && res.ok && res.comment) {
            if (!Array.isArray(item.comments)) item.comments = [];
            item.comments.unshift(res.comment);
            item.commentsCount = Number(res.commentsCount || item.comments.length);
            state.draft = '';
            renderDetail(false);
            showToast('评论发表成功');
          } else {
            showToast((res && res.error) || '评论发表失败');
          }
        })
        .catch(function () {
          btn.disabled = false;
          showToast('网络异常，请稍后重试');
        });
    }

    function deleteComment(commentId) {
      var item = state.item;
      if (!item) return;
      fetch(
        '/api/news/' + encodeURIComponent(item.id) + '/comments/' + encodeURIComponent(commentId),
        {
          method: 'DELETE',
          credentials: 'same-origin',
        }
      )
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          if (res && res.ok) {
            item.comments = (item.comments || []).filter(function (c) {
              return c.id !== commentId;
            });
            item.commentsCount = Number(res.commentsCount || item.comments.length);
            renderDetail(false);
            showToast('评论已删除');
          }
        });
    }

    function renderDetail(checkCommentHash) {
      while (root.firstChild) root.removeChild(root.firstChild);

      if (!state.loaded) {
        var loading = document.createElement('div');
        loading.className = 'qy-nd-empty';
        var lp = document.createElement('p');
        lp.textContent = '正在加载资讯详情…';
        loading.appendChild(lp);
        root.appendChild(loading);
        return;
      }

      if (!state.item) {
        var nf = document.createElement('div');
        nf.className = 'qy-nd-empty';
        var nh = document.createElement('h2');
        nh.textContent = '未找到该条资讯';
        var np = document.createElement('p');
        np.textContent = '该资讯可能已被删除或链接无效，你可以返回查看最新发布的动态。';
        var backWrap = document.createElement('div');
        backWrap.className = 'qy-nd-nav-actions';
        backWrap.style.justifyContent = 'center';
        var b1 = document.createElement('a');
        b1.className = 'qy-nd-btn qy-nd-btn--primary';
        b1.href = '/news';
        b1.textContent = '查看全部资讯';
        var b2 = document.createElement('a');
        b2.className = 'qy-nd-btn';
        b2.href = '/';
        b2.textContent = '返回首页';
        backWrap.appendChild(b1);
        backWrap.appendChild(b2);
        nf.appendChild(nh);
        nf.appendChild(np);
        nf.appendChild(backWrap);
        root.appendChild(nf);
        return;
      }

      var item = state.item;
      var layout = document.createElement('div');
      layout.className = 'qy-nd-layout';

      // Left main article column
      var article = document.createElement('article');
      article.className = 'qy-nd-article';

      var metaRow = document.createElement('div');
      metaRow.className = 'qy-nd-meta-row';

      var cat = document.createElement('span');
      cat.className = categoryClass(item.category);
      cat.textContent = item.category || '校招公告';
      metaRow.appendChild(cat);

      if (item.pinned) {
        var pin = document.createElement('span');
        pin.className = 'qy-nd-pin';
        pin.textContent = '置顶';
        metaRow.appendChild(pin);
      }

      var metaTxt = document.createElement('span');
      metaTxt.className = 'qy-nd-meta-text';
      metaTxt.textContent = (item.author || '青云教研组') + ' · 发布于 ' + formatDate(item.createdAt);
      metaRow.appendChild(metaTxt);
      article.appendChild(metaRow);

      var h1 = document.createElement('h1');
      h1.className = 'qy-nd-title';
      h1.textContent = item.title;
      article.appendChild(h1);

      if (item.summary) {
        var lead = document.createElement('div');
        lead.className = 'qy-nd-lead';
        lead.textContent = item.summary;
        article.appendChild(lead);
      }

      var body = document.createElement('div');
      body.className = 'qy-nd-body';
      var paras = String(item.content || '').split(/\n{2,}/);
      for (var i = 0; i < paras.length; i++) {
        var txt = paras[i].trim();
        if (!txt) continue;
        var p = document.createElement('p');
        p.textContent = txt;
        body.appendChild(p);
      }
      article.appendChild(body);

      // Engagement Bar
      var engage = document.createElement('div');
      engage.className = 'qy-nd-engage';

      var actGroup = document.createElement('div');
      actGroup.className = 'qy-nd-act-group';

      var likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = 'qy-nd-act-btn' + (item.liked ? ' is-liked' : '');
      likeBtn.appendChild(createIcon('like', item.liked));
      var likeSpan = document.createElement('span');
      likeSpan.textContent = (item.liked ? '已点赞 ' : '点赞 ') + Number(item.likesCount || 0);
      likeBtn.appendChild(likeSpan);
      likeBtn.addEventListener('click', toggleLike);
      actGroup.appendChild(likeBtn);

      var favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'qy-nd-act-btn' + (item.favorited ? ' is-favorited' : '');
      favBtn.appendChild(createIcon('favorite', item.favorited));
      var favSpan = document.createElement('span');
      favSpan.textContent = (item.favorited ? '已收藏 ' : '收藏 ') + Number(item.favoritesCount || 0);
      favBtn.appendChild(favSpan);
      favBtn.addEventListener('click', toggleFavorite);
      actGroup.appendChild(favBtn);

      var shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'qy-nd-act-btn';
      shareBtn.appendChild(createIcon('share', false));
      var shareSpan = document.createElement('span');
      shareSpan.textContent = '转发分享 ' + Number(item.sharesCount || 0);
      shareBtn.appendChild(shareSpan);
      shareBtn.addEventListener('click', shareArticle);
      actGroup.appendChild(shareBtn);

      var cmtMeta = document.createElement('span');
      cmtMeta.className = 'qy-nd-meta-text';
      cmtMeta.textContent = '共 ' + Number(item.commentsCount || 0) + ' 条评论';

      engage.appendChild(actGroup);
      engage.appendChild(cmtMeta);
      article.appendChild(engage);

      // Comments Section
      var cmtSec = document.createElement('section');
      cmtSec.id = 'comments';
      cmtSec.className = 'qy-nd-comments';

      var cmtTitle = document.createElement('h2');
      cmtTitle.className = 'qy-nd-comments-title';
      cmtTitle.textContent = '评论互动（' + Number(item.commentsCount || 0) + '）';
      cmtSec.appendChild(cmtTitle);

      var form = document.createElement('form');
      form.className = 'qy-nd-cmt-form';

      var ta = document.createElement('textarea');
      ta.className = 'qy-nd-cmt-textarea';
      ta.maxLength = 500;
      ta.placeholder = '发表你的备考观点、考情补充或提问交流…';
      ta.value = state.draft;
      ta.addEventListener('input', function () {
        state.draft = this.value;
      });

      var submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'qy-nd-cmt-submit';
      submitBtn.textContent = '发表评论';

      form.appendChild(ta);
      form.appendChild(submitBtn);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        submitComment(ta.value, submitBtn);
      });
      cmtSec.appendChild(form);

      var cmtList = document.createElement('div');
      cmtList.className = 'qy-nd-cmt-list';
      var comments = Array.isArray(item.comments) ? item.comments : [];

      if (!comments.length) {
        var empCmt = document.createElement('div');
        empCmt.className = 'qy-nd-cmt-empty';
        empCmt.textContent = '暂无评论，快来抢沙发分享你的备考心得吧';
        cmtList.appendChild(empCmt);
      } else {
        for (var j = 0; j < comments.length; j++) {
          (function (c) {
            var row = document.createElement('div');
            row.className = 'qy-nd-cmt-item';

            var av = document.createElement('span');
            av.className = 'qy-nd-cmt-avatar';
            av.textContent = (c.author || '青').slice(0, 1);

            var main = document.createElement('div');
            main.className = 'qy-nd-cmt-main';

            var top = document.createElement('div');
            top.className = 'qy-nd-cmt-top';

            var auth = document.createElement('span');
            auth.className = 'qy-nd-cmt-author';
            auth.textContent = c.author || '青云学员';

            var right = document.createElement('span');
            right.style.display = 'inline-flex';
            right.style.alignItems = 'center';
            right.style.gap = '6px';

            var tm = document.createElement('span');
            tm.className = 'qy-nd-cmt-time';
            tm.textContent = formatDate(c.createdAt);
            right.appendChild(tm);

            if (c.canDelete) {
              var del = document.createElement('button');
              del.type = 'button';
              del.className = 'qy-nd-cmt-del';
              del.textContent = '删除';
              del.addEventListener('click', function () {
                deleteComment(c.id);
              });
              right.appendChild(del);
            }

            top.appendChild(auth);
            top.appendChild(right);

            var cText = document.createElement('p');
            cText.className = 'qy-nd-cmt-text';
            cText.textContent = c.content;

            main.appendChild(top);
            main.appendChild(cText);
            row.appendChild(av);
            row.appendChild(main);
            cmtList.appendChild(row);
          })(comments[j]);
        }
      }

      cmtSec.appendChild(cmtList);
      article.appendChild(cmtSec);
      layout.appendChild(article);

      // Right sidebar
      var side = document.createElement('aside');
      side.className = 'qy-nd-sidebar';

      var relCard = document.createElement('div');
      relCard.className = 'qy-nd-side-card';

      var relTitle = document.createElement('h3');
      relTitle.className = 'qy-nd-side-title';
      relTitle.textContent = '相关资讯推荐';
      relCard.appendChild(relTitle);

      var relList = document.createElement('div');
      relList.className = 'qy-nd-rel-list';

      if (!state.related.length) {
        var noRel = document.createElement('span');
        noRel.className = 'qy-nd-meta-text';
        noRel.textContent = '暂无更多相关资讯';
        relList.appendChild(noRel);
      } else {
        for (var rIdx = 0; rIdx < state.related.length; rIdx++) {
          var rel = state.related[rIdx];
          var relLink = document.createElement('a');
          relLink.className = 'qy-nd-rel-item';
          relLink.href = '/news/' + encodeURIComponent(rel.id);

          var rh = document.createElement('h4');
          rh.textContent = rel.title;
          var rm = document.createElement('span');
          rm.textContent = (rel.category || '资讯') + ' · ' + formatDate(rel.createdAt);

          relLink.appendChild(rh);
          relLink.appendChild(rm);
          relList.appendChild(relLink);
        }
      }

      relCard.appendChild(relList);
      side.appendChild(relCard);

      var quickCard = document.createElement('div');
      quickCard.className = 'qy-nd-side-card';
      var qTitle = document.createElement('h3');
      qTitle.className = 'qy-nd-side-title';
      qTitle.textContent = '备考快捷直达';
      var qDesc = document.createElement('p');
      qDesc.style.margin = '0';
      qDesc.style.fontSize = '13px';
      qDesc.style.lineHeight = '1.65';
      qDesc.style.color = '#5d7572';
      qDesc.textContent = '收藏的资讯、课程与真题都会同步保存在「我的收藏」，方便考前集中复盘。';
      var qBtns = document.createElement('div');
      qBtns.style.display = 'flex';
      qBtns.style.flexDirection = 'column';
      qBtns.style.gap = '8px';

      var favLink = document.createElement('a');
      favLink.className = 'qy-nd-btn';
      favLink.style.justifyContent = 'center';
      favLink.href = '/favorites?tab=news';
      favLink.textContent = '查看我收藏的资讯';

      var bankLink = document.createElement('a');
      bankLink.className = 'qy-nd-btn qy-nd-btn--primary';
      bankLink.style.justifyContent = 'center';
      bankLink.href = '/categories';
      bankLink.textContent = '前往真题题库刷题 →';

      qBtns.appendChild(favLink);
      qBtns.appendChild(bankLink);
      quickCard.appendChild(qTitle);
      quickCard.appendChild(qDesc);
      quickCard.appendChild(qBtns);
      side.appendChild(quickCard);

      layout.appendChild(side);
      root.appendChild(layout);

      if (checkCommentHash && window.location.hash === '#comments') {
        setTimeout(function () {
          cmtSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          ta.focus();
        }, 60);
      }
    }

    renderDetail(false);
    fetchArticle();
  }

  // -------------------------------------------------------------------------
  // Mode B: Full News Archive Page (/news)
  // -------------------------------------------------------------------------
  function bootListPage(root) {
    var state = {
      loaded: false,
      items: [],
      category: '全部',
      search: '',
    };

    function fetchAll() {
      return fetch('/api/news', { credentials: 'same-origin' })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          state.loaded = true;
          if (res && res.ok && Array.isArray(res.items)) {
            state.items = res.items;
          }
          renderList();
        })
        .catch(function () {
          state.loaded = true;
          renderList();
        });
    }

    function renderList() {
      var activeSearch = document.activeElement && document.activeElement.id === 'qy-nl-search';
      var selPos = activeSearch ? document.activeElement.selectionStart : null;

      while (root.firstChild) root.removeChild(root.firstChild);

      var head = document.createElement('div');
      head.className = 'qy-nl-head';
      var hLeft = document.createElement('div');
      var h1 = document.createElement('h1');
      h1.textContent = '最新资讯';
      hLeft.appendChild(h1);
      head.appendChild(hLeft);
      root.appendChild(head);

      var toolbar = document.createElement('div');
      toolbar.className = 'qy-nl-toolbar';

      var tabs = document.createElement('div');
      tabs.className = 'qy-nl-tabs';
      for (var i = 0; i < CATEGORIES.length; i++) {
        (function (cat) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'qy-nl-tab' + (state.category === cat ? ' is-active' : '');
          b.textContent = cat;
          b.addEventListener('click', function () {
            state.category = cat;
            renderList();
          });
          tabs.appendChild(b);
        })(CATEGORIES[i]);
      }

      var search = document.createElement('input');
      search.id = 'qy-nl-search';
      search.type = 'search';
      search.className = 'qy-nl-search';
      search.placeholder = '搜索资讯标题或关键词…';
      search.value = state.search;
      search.addEventListener('input', function () {
        state.search = this.value || '';
        renderList();
      });

      toolbar.appendChild(tabs);
      toolbar.appendChild(search);
      root.appendChild(toolbar);

      var kw = state.search.trim().toLowerCase();
      var filtered = state.items.filter(function (it) {
        if (state.category !== '全部' && it.category !== state.category) return false;
        if (kw) {
          var hay = [it.title, it.summary, it.content, it.category, it.author].join(' ').toLowerCase();
          if (hay.indexOf(kw) === -1) return false;
        }
        return true;
      });

      if (!state.loaded) {
        var loading = document.createElement('div');
        loading.className = 'qy-nd-empty';
        loading.textContent = '正在加载全部资讯…';
        root.appendChild(loading);
      } else if (!filtered.length) {
        var empty = document.createElement('div');
        empty.className = 'qy-nd-empty';
        empty.textContent = '暂无符合条件的资讯内容';
        root.appendChild(empty);
      } else {
        var grid = document.createElement('div');
        grid.className = 'qy-nl-grid';

        for (var j = 0; j < filtered.length; j++) {
          var it = filtered[j];
          var href = '/news/' + encodeURIComponent(it.id);

          var card = document.createElement('article');
          card.className = 'qy-nl-card';

          var meta = document.createElement('div');
          meta.className = 'qy-nd-meta-row';
          var catBadge = document.createElement('span');
          catBadge.className = categoryClass(it.category);
          catBadge.textContent = it.category || '校招公告';
          meta.appendChild(catBadge);
          if (it.pinned) {
            var pin = document.createElement('span');
            pin.className = 'qy-nd-pin';
            pin.textContent = '置顶';
            meta.appendChild(pin);
          }
          var dt = document.createElement('span');
          dt.className = 'qy-nd-meta-text';
          dt.textContent = formatDate(it.createdAt);
          meta.appendChild(dt);
          card.appendChild(meta);

          var titleLink = document.createElement('a');
          titleLink.className = 'qy-nl-card-title';
          titleLink.href = href;
          titleLink.textContent = it.title;
          card.appendChild(titleLink);

          var sum = document.createElement('p');
          sum.className = 'qy-nl-card-sum';
          sum.textContent = it.summary || '';
          card.appendChild(sum);

          var foot = document.createElement('div');
          foot.className = 'qy-nl-card-foot';

          var stat = document.createElement('span');
          stat.className = 'qy-nd-meta-text';
          stat.textContent = '点赞 ' + it.likesCount + ' · 评论 ' + it.commentsCount;

          var detailLink = document.createElement('a');
          detailLink.className = 'qy-nd-btn qy-nd-btn--primary';
          detailLink.style.padding = '6px 13px';
          detailLink.style.fontSize = '12.5px';
          detailLink.href = href;
          detailLink.textContent = '查看详情 →';

          foot.appendChild(stat);
          foot.appendChild(detailLink);
          card.appendChild(foot);
          grid.appendChild(card);
        }

        root.appendChild(grid);
      }

      if (activeSearch) {
        var ns = document.getElementById('qy-nl-search');
        if (ns) {
          ns.focus();
          if (typeof selPos === 'number') ns.setSelectionRange(selPos, selPos);
        }
      }
    }

    renderList();
    fetchAll();
  }

  function boot() {
    var detailRoot = document.getElementById('qy-news-detail-root');
    if (detailRoot) {
      bootDetailPage(detailRoot);
      return;
    }
    var listRoot = document.getElementById('qy-news-list-root');
    if (listRoot) {
      bootListPage(listRoot);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
