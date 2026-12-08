(function () {
  'use strict';

  var CATEGORIES = ['全部', '校招公告', '笔试考情', '面试干货', '政策解读'];
  var PUBLISH_CATEGORIES = ['校招公告', '笔试考情', '面试干货', '政策解读'];

  var state = {
    items: [],
    activeCategory: '全部',
    activeDetailId: '',
    adminConfigured: false,
    adminViaEnv: false,
    adminAuthenticated: false,
    adminToken: '', // kept strictly in JS memory
    modalOpen: false,
    loading: false,
    highlightedId: '',
  };

  var toastTimer = null;

  function showToast(message) {
    var el = document.getElementById('qy-news-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'qy-news-toast';
      el.className = 'qy-news-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function formatRelativeTime(iso) {
    if (!iso) return '刚刚';
    var ts = new Date(iso).getTime();
    if (!ts || isNaN(ts)) return '刚刚';
    var diff = Math.max(0, Date.now() - ts);
    var min = Math.floor(diff / 60000);
    if (min < 1) return '刚刚';
    if (min < 60) return min + ' 分钟前';
    var hr = Math.floor(min / 60);
    if (hr < 24) return hr + ' 小时前';
    var days = Math.floor(hr / 24);
    if (days < 7) return days + ' 天前';
    var d = new Date(ts);
    var mm = String(d.getMonth() + 1).padStart(2, '0');
    var dd = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + mm + '-' + dd;
  }

  function categoryClass(cat) {
    if (cat === '笔试考情') return 'qy-news-cat qy-news-cat--exam';
    if (cat === '面试干货') return 'qy-news-cat qy-news-cat--interview';
    if (cat === '政策解读') return 'qy-news-cat qy-news-cat--policy';
    return 'qy-news-cat qy-news-cat--notice';
  }

  function createSvgIcon(kind, filled) {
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
    } else if (kind === 'comment') {
      p.setAttribute(
        'd',
        'M20 11.5c0 4.1-3.6 7.5-8 7.5a8.6 8.6 0 0 1-3.3-.65L4.5 19.5l1.15-3.4A7.1 7.1 0 0 1 4 11.5C4 7.4 7.6 4 12 4s8 3.4 8 7.5z'
      );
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
    } else if (kind === 'plus') {
      p.setAttribute('d', 'M12 5v14M5 12h14');
      svg.appendChild(p);
    }
    return svg;
  }

  function authHeaders() {
    var headers = { 'Content-Type': 'application/json' };
    if (state.adminToken) {
      headers.Authorization = 'Bearer ' + state.adminToken;
    }
    return headers;
  }

  function fetchNewsList() {
    state.loading = true;
    var headers = {};
    if (state.adminToken) {
      headers.Authorization = 'Bearer ' + state.adminToken;
    }
    return fetch('/api/news', { credentials: 'same-origin', headers: headers })
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        state.loading = false;
        if (data && data.ok) {
          state.items = Array.isArray(data.items) ? data.items : [];
          state.adminConfigured = Boolean(data.adminConfigured);
          state.adminViaEnv = Boolean(data.adminViaEnv);
          state.adminAuthenticated = Boolean(data.adminAuthenticated);
          if (!state.adminAuthenticated) {
            state.adminToken = '';
          }
          checkHashHighlight();
          renderNewsSection();
        }
      })
      .catch(function () {
        state.loading = false;
      });
  }

  function checkHashHighlight() {
    var hash = window.location.hash || '';
    if (hash.indexOf('#news-') === 0) {
      var targetId = hash.slice(1);
      var targetItem = null;
      for (var i = 0; i < state.items.length; i++) {
        if (state.items[i].id === targetId) {
          targetItem = state.items[i];
          break;
        }
      }
      if (targetItem) {
        state.highlightedId = targetId;
        openDetailModal(targetItem, { focusComment: false });
      }
    }
  }

  function syncViews() {
    renderNewsSection();
    if (state.activeDetailId) {
      var current = null;
      for (var i = 0; i < state.items.length; i++) {
        if (state.items[i].id === state.activeDetailId) {
          current = state.items[i];
          break;
        }
      }
      if (current) {
        renderDetailModalContent(current, false);
      } else {
        closeDetailModal();
      }
    }
  }

  function toggleLike(item) {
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
          syncViews();
          showToast(item.liked ? '已点赞该资讯' : '已取消点赞');
        }
      })
      .catch(function () {
        showToast('网络开小差了，请稍后重试');
      });
  }

  function toggleFavorite(item) {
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
          syncViews();
          showToast(item.favorited ? '已收藏到资讯清单' : '已取消收藏');
        }
      })
      .catch(function () {
        showToast('网络开小差了，请稍后重试');
      });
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

  function shareNews(item) {
    var shareUrl = window.location.origin + '/news/' + encodeURIComponent(item.id);
    var sharePayload = '【青云求职 · 最新资讯】' + item.title + ' ' + shareUrl;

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
          syncViews();
        }
      })
      .catch(function () {
        // Still allow local copy even if count request fails
      });

    copyTextSafe(sharePayload).then(function (copied) {
      if (copied) {
        showToast('转发链接已复制，可直接粘贴分享给好友');
      } else {
        showToast('已记录转发，链接：' + shareUrl);
      }
    });
  }

  function submitComment(item, content, btnEl, textareaEl) {
    var trimmed = (content || '').trim();
    if (!trimmed) {
      showToast('请输入评论内容后再发表');
      return;
    }
    btnEl.disabled = true;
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
        btnEl.disabled = false;
        if (res && res.ok && res.comment) {
          if (!Array.isArray(item.comments)) item.comments = [];
          item.comments.unshift(res.comment);
          item.commentsCount = Number(res.commentsCount || item.comments.length);
          if (textareaEl) textareaEl.value = '';
          syncViews();
          showToast('评论发表成功');
        } else {
          showToast((res && res.error) || '评论发表失败');
        }
      })
      .catch(function () {
        btnEl.disabled = false;
        showToast('网络异常，请稍后重试');
      });
  }

  function deleteComment(item, commentId) {
    fetch(
      '/api/news/' + encodeURIComponent(item.id) + '/comments/' + encodeURIComponent(commentId),
      {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: authHeaders(),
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
          syncViews();
          showToast('评论已删除');
        } else {
          showToast((res && res.error) || '删除失败');
        }
      })
      .catch(function () {
        showToast('删除失败，请稍后重试');
      });
  }

  function deleteNews(item) {
    fetch('/api/news/' + encodeURIComponent(item.id), {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: authHeaders(),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (res && res.ok) {
          state.items = state.items.filter(function (x) {
            return x.id !== item.id;
          });
          if (state.activeDetailId === item.id) {
            closeDetailModal();
          }
          renderNewsSection();
          showToast('资讯已删除');
        } else {
          showToast((res && res.error) || '需要管理员权限');
        }
      })
      .catch(function () {
        showToast('删除失败，请稍后重试');
      });
  }

  function adminLogout() {
    fetch('/api/news/admin/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: authHeaders(),
    }).finally(function () {
      state.adminToken = '';
      state.adminAuthenticated = false;
      syncViews();
      showToast('已退出管理员模式');
    });
  }

  function closeModal() {
    state.modalOpen = false;
    var existing = document.getElementById('qy-news-modal-backdrop');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    if (!state.activeDetailId) {
      document.body.style.overflow = '';
    }
  }

  function closeDetailModal() {
    state.activeDetailId = '';
    var existing = document.getElementById('qy-news-detail-backdrop');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    if (!state.modalOpen) {
      document.body.style.overflow = '';
    }
  }

  function renderDetailModalContent(item, focusComment) {
    var modal = document.getElementById('qy-news-detail-modal');
    if (!modal) return;

    var prevScroll = 0;
    var prevScrollEl = modal.querySelector('.qy-news-detail-scroll');
    if (prevScrollEl) prevScroll = prevScrollEl.scrollTop;

    var prevDraft = '';
    var prevTa = modal.querySelector('.qy-news-cmt-textarea');
    if (prevTa) prevDraft = prevTa.value || '';

    while (modal.firstChild) {
      modal.removeChild(modal.firstChild);
    }

    // Sticky top header
    var head = document.createElement('div');
    head.className = 'qy-news-detail-head';

    var headLeft = document.createElement('div');
    headLeft.className = 'qy-news-card-meta-left';

    var catBadge = document.createElement('span');
    catBadge.className = categoryClass(item.category);
    catBadge.textContent = item.category;
    headLeft.appendChild(catBadge);

    if (item.pinned) {
      var pin = document.createElement('span');
      pin.className = 'qy-news-pin';
      pin.textContent = '置顶';
      headLeft.appendChild(pin);
    }

    var metaInfo = document.createElement('span');
    metaInfo.className = 'qy-news-date';
    metaInfo.textContent = (item.author || '青云教研组') + ' · ' + formatRelativeTime(item.createdAt);
    headLeft.appendChild(metaInfo);

    var headRight = document.createElement('div');
    headRight.className = 'qy-news-detail-head-right';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'qy-news-modal-close';
    closeBtn.setAttribute('aria-label', '关闭详情弹窗');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeDetailModal);
    headRight.appendChild(closeBtn);

    head.appendChild(headLeft);
    head.appendChild(headRight);
    modal.appendChild(head);

    // Scrollable reading body + engagement + comments
    var scrollBody = document.createElement('div');
    scrollBody.className = 'qy-news-detail-scroll';

    var titleEl = document.createElement('h2');
    titleEl.className = 'qy-news-detail-title';
    titleEl.textContent = item.title;
    scrollBody.appendChild(titleEl);

    if (item.summary) {
      var lead = document.createElement('div');
      lead.className = 'qy-news-detail-lead';
      lead.textContent = item.summary;
      scrollBody.appendChild(lead);
    }

    var contentWrap = document.createElement('div');
    contentWrap.className = 'qy-news-detail-content';
    var paragraphs = String(item.content || '').split(/\n{2,}/);
    for (var pIdx = 0; pIdx < paragraphs.length; pIdx++) {
      var paraTxt = paragraphs[pIdx].trim();
      if (!paraTxt) continue;
      var pEl = document.createElement('p');
      pEl.textContent = paraTxt;
      contentWrap.appendChild(pEl);
    }
    scrollBody.appendChild(contentWrap);

    // Engagement toolbar inside detail modal
    var engageBar = document.createElement('div');
    engageBar.className = 'qy-news-detail-engage';

    var engageBtns = document.createElement('div');
    engageBtns.className = 'qy-news-action-group';

    var likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = 'qy-news-act-btn qy-news-act-btn--lg' + (item.liked ? ' is-liked' : '');
    likeBtn.appendChild(createSvgIcon('like', item.liked));
    var likeSpan = document.createElement('span');
    likeSpan.textContent = (item.liked ? '已点赞 ' : '点赞 ') + item.likesCount;
    likeBtn.appendChild(likeSpan);
    likeBtn.addEventListener('click', function () {
      toggleLike(item);
    });
    engageBtns.appendChild(likeBtn);

    var favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'qy-news-act-btn qy-news-act-btn--lg' + (item.favorited ? ' is-favorited' : '');
    favBtn.appendChild(createSvgIcon('favorite', item.favorited));
    var favSpan = document.createElement('span');
    favSpan.textContent = (item.favorited ? '已收藏 ' : '收藏 ') + item.favoritesCount;
    favBtn.appendChild(favSpan);
    favBtn.addEventListener('click', function () {
      toggleFavorite(item);
    });
    engageBtns.appendChild(favBtn);

    var shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'qy-news-act-btn qy-news-act-btn--lg';
    shareBtn.appendChild(createSvgIcon('share', false));
    var shareSpan = document.createElement('span');
    shareSpan.textContent = '转发分享 ' + item.sharesCount;
    shareBtn.appendChild(shareSpan);
    shareBtn.addEventListener('click', function () {
      shareNews(item);
    });
    engageBtns.appendChild(shareBtn);

    engageBar.appendChild(engageBtns);

    var cmtStat = document.createElement('span');
    cmtStat.className = 'qy-news-detail-cmt-count';
    cmtStat.textContent = '共 ' + item.commentsCount + ' 条评论';
    engageBar.appendChild(cmtStat);

    scrollBody.appendChild(engageBar);

    // Comments area inside detail modal
    var cmtSection = document.createElement('div');
    cmtSection.className = 'qy-news-detail-comments';

    var cmtTitle = document.createElement('h3');
    cmtTitle.className = 'qy-news-detail-comments-title';
    cmtTitle.textContent = '评论互动（' + item.commentsCount + '）';
    cmtSection.appendChild(cmtTitle);

    var cmtForm = document.createElement('form');
    cmtForm.className = 'qy-news-cmt-form';

    var inputRow = document.createElement('div');
    inputRow.className = 'qy-news-cmt-input-row';

    var textarea = document.createElement('textarea');
    textarea.className = 'qy-news-cmt-textarea';
    textarea.rows = 2;
    textarea.maxLength = 500;
    textarea.placeholder = '发表你的观点、备考疑问或考情补充...';
    if (prevDraft) textarea.value = prevDraft;

    var sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.className = 'qy-news-cmt-submit';
    sendBtn.textContent = '发表评论';

    inputRow.appendChild(textarea);
    inputRow.appendChild(sendBtn);
    cmtForm.appendChild(inputRow);

    cmtForm.addEventListener('submit', function (e) {
      e.preventDefault();
      submitComment(item, textarea.value, sendBtn, textarea);
    });

    cmtSection.appendChild(cmtForm);

    var listEl = document.createElement('div');
    listEl.className = 'qy-news-cmt-list';

    var comments = Array.isArray(item.comments) ? item.comments : [];
    if (!comments.length) {
      var emptyCmt = document.createElement('div');
      emptyCmt.className = 'qy-news-cmt-empty';
      emptyCmt.textContent = '暂无评论，来发表第一条备考讨论吧';
      listEl.appendChild(emptyCmt);
    } else {
      for (var j = 0; j < comments.length; j++) {
        (function (cmt) {
          var rowEl = document.createElement('div');
          rowEl.className = 'qy-news-cmt-item';

          var avatar = document.createElement('span');
          avatar.className = 'qy-news-cmt-avatar';
          avatar.textContent = (cmt.author || '青').slice(0, 1);

          var mainEl = document.createElement('div');
          mainEl.className = 'qy-news-cmt-main';

          var topEl = document.createElement('div');
          topEl.className = 'qy-news-cmt-top';

          var authorEl = document.createElement('span');
          authorEl.className = 'qy-news-cmt-author';
          authorEl.textContent = cmt.author || '青云学员';

          var rightMeta = document.createElement('span');
          rightMeta.style.display = 'inline-flex';
          rightMeta.style.alignItems = 'center';
          rightMeta.style.gap = '6px';

          var timeEl = document.createElement('span');
          timeEl.className = 'qy-news-cmt-time';
          timeEl.textContent = formatRelativeTime(cmt.createdAt);
          rightMeta.appendChild(timeEl);

          if (cmt.canDelete || state.adminAuthenticated) {
            var cDel = document.createElement('button');
            cDel.type = 'button';
            cDel.className = 'qy-news-cmt-del';
            cDel.textContent = '删除';
            cDel.addEventListener('click', function () {
              deleteComment(item, cmt.id);
            });
            rightMeta.appendChild(cDel);
          }

          topEl.appendChild(authorEl);
          topEl.appendChild(rightMeta);

          var textEl = document.createElement('p');
          textEl.className = 'qy-news-cmt-text';
          textEl.textContent = cmt.content;

          mainEl.appendChild(topEl);
          mainEl.appendChild(textEl);

          rowEl.appendChild(avatar);
          rowEl.appendChild(mainEl);
          listEl.appendChild(rowEl);
        })(comments[j]);
      }
    }

    cmtSection.appendChild(listEl);
    scrollBody.appendChild(cmtSection);
    modal.appendChild(scrollBody);

    if (focusComment) {
      setTimeout(function () {
        cmtSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        textarea.focus();
      }, 40);
    } else if (prevScroll > 0) {
      scrollBody.scrollTop = prevScroll;
    }
  }

  function openDetailModal(item, opts) {
    if (!item) return;
    closeModal();
    closeDetailModal();

    state.activeDetailId = item.id;
    document.body.style.overflow = 'hidden';

    var backdrop = document.createElement('div');
    backdrop.id = 'qy-news-detail-backdrop';
    backdrop.className = 'qy-news-modal-backdrop';
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeDetailModal();
    });

    var modal = document.createElement('div');
    modal.id = 'qy-news-detail-modal';
    modal.className = 'qy-news-detail-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', item.title || '资讯详情');

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    renderDetailModalContent(item, Boolean(opts && opts.focusComment));
  }

  function openAdminModal() {
    closeModal();
    state.modalOpen = true;

    var backdrop = document.createElement('div');
    backdrop.id = 'qy-news-modal-backdrop';
    backdrop.className = 'qy-news-modal-backdrop';
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });

    var modal = document.createElement('div');
    modal.className = 'qy-news-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    var head = document.createElement('div');
    head.className = 'qy-news-modal-head';

    var h3 = document.createElement('h3');
    h3.className = 'qy-news-modal-title';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'qy-news-modal-close';
    closeBtn.setAttribute('aria-label', '关闭弹窗');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', closeModal);

    head.appendChild(h3);
    head.appendChild(closeBtn);
    modal.appendChild(head);

    var errBox = document.createElement('p');
    errBox.className = 'qy-news-form-error';
    errBox.style.display = 'none';

    function setError(msg) {
      if (!msg) {
        errBox.style.display = 'none';
        errBox.textContent = '';
      } else {
        errBox.textContent = msg;
        errBox.style.display = 'block';
      }
    }

    if (!state.adminAuthenticated) {
      var isFirstRunSetup = !state.adminConfigured && !state.adminViaEnv;
      h3.textContent = isFirstRunSetup ? '首次启用管理员发布' : '管理员身份验证';

      var desc = document.createElement('p');
      desc.className = 'qy-news-modal-desc';
      desc.textContent = isFirstRunSetup
        ? '当前尚未设置管理员发布口令。请设置一个 6 位以上的专属口令，设置后即可发布和管理首页资讯。'
        : '请输入管理员发布口令以解锁资讯发布与管理权限。';
      modal.appendChild(desc);

      var form = document.createElement('form');
      form.style.display = 'flex';
      form.style.flexDirection = 'column';
      form.style.gap = '14px';

      var field = document.createElement('div');
      field.className = 'qy-news-field';
      var lbl = document.createElement('label');
      lbl.className = 'qy-news-label';
      lbl.textContent = isFirstRunSetup ? '设置管理员口令（6～64位）' : '管理员口令';
      var input = document.createElement('input');
      input.type = 'password';
      input.className = 'qy-news-input';
      input.placeholder = isFirstRunSetup ? '请输入新的管理员发布口令' : '请输入管理员口令';
      input.autocomplete = isFirstRunSetup ? 'new-password' : 'current-password';
      field.appendChild(lbl);
      field.appendChild(input);
      form.appendChild(field);

      var confirmInput = null;
      if (isFirstRunSetup) {
        var cField = document.createElement('div');
        cField.className = 'qy-news-field';
        var cLbl = document.createElement('label');
        cLbl.className = 'qy-news-label';
        cLbl.textContent = '确认管理员口令';
        confirmInput = document.createElement('input');
        confirmInput.type = 'password';
        confirmInput.className = 'qy-news-input';
        confirmInput.placeholder = '请再次输入以确认口令';
        confirmInput.autocomplete = 'new-password';
        cField.appendChild(cLbl);
        cField.appendChild(confirmInput);
        form.appendChild(cField);
      }

      form.appendChild(errBox);

      var foot = document.createElement('div');
      foot.className = 'qy-news-modal-foot';

      var cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'qy-news-btn-secondary';
      cancelBtn.textContent = '取消';
      cancelBtn.addEventListener('click', closeModal);

      var submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = 'qy-news-btn-primary';
      submitBtn.textContent = isFirstRunSetup ? '确认启用并进入发布' : '验证并进入发布';

      foot.appendChild(cancelBtn);
      foot.appendChild(submitBtn);
      form.appendChild(foot);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        setError('');
        var pass = (input.value || '').trim();
        if (isFirstRunSetup) {
          if (pass.length < 6) {
            setError('口令长度至少为 6 位。');
            return;
          }
          if (confirmInput && pass !== (confirmInput.value || '').trim()) {
            setError('两次输入的口令不一致，请检查。');
            return;
          }
        } else if (!pass) {
          setError('请输入管理员口令。');
          return;
        }

        submitBtn.disabled = true;
        var endpoint = isFirstRunSetup ? '/api/news/admin/setup' : '/api/news/admin/login';
        fetch(endpoint, {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ passcode: pass }),
        })
          .then(function (r) {
            return r.json();
          })
          .then(function (res) {
            submitBtn.disabled = false;
            if (res && res.ok && res.token) {
              state.adminToken = res.token;
              state.adminConfigured = true;
              state.adminAuthenticated = true;
              renderNewsSection();
              showToast(isFirstRunSetup ? '管理员口令已启用' : '管理员验证通过');
              openAdminModal();
            } else {
              setError((res && res.error) || '验证失败，请重试。');
            }
          })
          .catch(function () {
            submitBtn.disabled = false;
            setError('网络请求失败，请稍后重试。');
          });
      });

      modal.appendChild(form);
      setTimeout(function () {
        input.focus();
      }, 30);
    } else {
      h3.textContent = '发布最新资讯';

      var pubForm = document.createElement('form');
      pubForm.style.display = 'flex';
      pubForm.style.flexDirection = 'column';
      pubForm.style.gap = '13px';

      // Title
      var titleField = document.createElement('div');
      titleField.className = 'qy-news-field';
      var titleLbl = document.createElement('label');
      titleLbl.className = 'qy-news-label';
      titleLbl.textContent = '资讯标题';
      var titleInput = document.createElement('input');
      titleInput.type = 'text';
      titleInput.className = 'qy-news-input';
      titleInput.maxLength = 80;
      titleInput.placeholder = '例如：2026 中国移动春招网申启动，附笔试高频考点整理';
      titleField.appendChild(titleLbl);
      titleField.appendChild(titleInput);
      pubForm.appendChild(titleField);

      // Category + Author row
      var row = document.createElement('div');
      row.className = 'qy-news-field-row';

      var catField = document.createElement('div');
      catField.className = 'qy-news-field';
      var catLbl = document.createElement('label');
      catLbl.className = 'qy-news-label';
      catLbl.textContent = '资讯分类';
      var catSel = document.createElement('select');
      catSel.className = 'qy-news-select';
      for (var cIdx = 0; cIdx < PUBLISH_CATEGORIES.length; cIdx++) {
        var opt = document.createElement('option');
        opt.value = PUBLISH_CATEGORIES[cIdx];
        opt.textContent = PUBLISH_CATEGORIES[cIdx];
        catSel.appendChild(opt);
      }
      catField.appendChild(catLbl);
      catField.appendChild(catSel);

      var authorField = document.createElement('div');
      authorField.className = 'qy-news-field';
      var authorLbl = document.createElement('label');
      authorLbl.className = 'qy-news-label';
      authorLbl.textContent = '发布署名人';
      var authorInput = document.createElement('input');
      authorInput.type = 'text';
      authorInput.className = 'qy-news-input';
      authorInput.maxLength = 24;
      authorInput.value = '青云教研组';
      authorField.appendChild(authorLbl);
      authorField.appendChild(authorInput);

      row.appendChild(catField);
      row.appendChild(authorField);
      pubForm.appendChild(row);

      // Summary
      var sumField = document.createElement('div');
      sumField.className = 'qy-news-field';
      var sumLbl = document.createElement('label');
      sumLbl.className = 'qy-news-label';
      sumLbl.textContent = '核心摘要（选填，不填则自动截取正文）';
      var sumInput = document.createElement('input');
      sumInput.type = 'text';
      sumInput.className = 'qy-news-input';
      sumInput.maxLength = 160;
      sumInput.placeholder = '一句话概括核心看点，展示在首页卡片中';
      sumField.appendChild(sumLbl);
      sumField.appendChild(sumInput);
      pubForm.appendChild(sumField);

      // Content
      var bodyField = document.createElement('div');
      bodyField.className = 'qy-news-field';
      var bodyLbl = document.createElement('label');
      bodyLbl.className = 'qy-news-label';
      bodyLbl.textContent = '资讯正文';
      var bodyTextarea = document.createElement('textarea');
      bodyTextarea.className = 'qy-news-textarea';
      bodyTextarea.maxLength = 5000;
      bodyTextarea.placeholder = '输入完整的校招公告、笔面试考情分析或备考建议...';
      bodyField.appendChild(bodyLbl);
      bodyField.appendChild(bodyTextarea);
      pubForm.appendChild(bodyField);

      // Pinned checkbox
      var pinLabel = document.createElement('label');
      pinLabel.className = 'qy-news-check-row';
      var pinCheck = document.createElement('input');
      pinCheck.type = 'checkbox';
      var pinText = document.createElement('span');
      pinText.textContent = '将此资讯置顶显示在最前方';
      pinLabel.appendChild(pinCheck);
      pinLabel.appendChild(pinText);
      pubForm.appendChild(pinLabel);

      pubForm.appendChild(errBox);

      var pubFoot = document.createElement('div');
      pubFoot.className = 'qy-news-modal-foot';

      var pubCancel = document.createElement('button');
      pubCancel.type = 'button';
      pubCancel.className = 'qy-news-btn-secondary';
      pubCancel.textContent = '取消';
      pubCancel.addEventListener('click', closeModal);

      var pubSubmit = document.createElement('button');
      pubSubmit.type = 'submit';
      pubSubmit.className = 'qy-news-btn-primary';
      pubSubmit.textContent = '立即发布';

      pubFoot.appendChild(pubCancel);
      pubFoot.appendChild(pubSubmit);
      pubForm.appendChild(pubFoot);

      pubForm.addEventListener('submit', function (e) {
        e.preventDefault();
        setError('');
        var t = (titleInput.value || '').trim();
        var body = (bodyTextarea.value || '').trim();
        if (t.length < 3) {
          setError('请输入至少 3 个字的资讯标题。');
          return;
        }
        if (body.length < 10) {
          setError('请输入至少 10 个字的资讯正文内容。');
          return;
        }

        pubSubmit.disabled = true;
        fetch('/api/news', {
          method: 'POST',
          credentials: 'same-origin',
          headers: authHeaders(),
          body: JSON.stringify({
            title: t,
            category: catSel.value,
            summary: (sumInput.value || '').trim(),
            content: body,
            author: (authorInput.value || '').trim() || '青云教研组',
            pinned: Boolean(pinCheck.checked),
          }),
        })
          .then(function (r) {
            return r.json();
          })
          .then(function (res) {
            pubSubmit.disabled = false;
            if (res && res.ok && res.item) {
              state.items.unshift(res.item);
              state.activeCategory = '全部';
              closeModal();
              renderNewsSection();
              showToast('最新资讯发布成功');
            } else {
              if (res && res.error && res.error.indexOf('管理员权限') !== -1) {
                state.adminAuthenticated = false;
                state.adminToken = '';
              }
              setError((res && res.error) || '发布失败，请检查输入。');
            }
          })
          .catch(function () {
            pubSubmit.disabled = false;
            setError('网络请求失败，请稍后重试。');
          });
      });

      modal.appendChild(pubForm);
      setTimeout(function () {
        titleInput.focus();
      }, 30);
    }

    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (state.modalOpen) closeModal();
      else if (state.activeDetailId) closeDetailModal();
    }
  });

  function buildNewsCard(item) {
    var card = document.createElement('article');
    card.className = 'qy-news-card' + (state.highlightedId === item.id ? ' is-highlighted' : '');
    card.id = item.id;

    // Top meta row
    var meta = document.createElement('div');
    meta.className = 'qy-news-card-meta';

    var metaLeft = document.createElement('div');
    metaLeft.className = 'qy-news-card-meta-left';

    var catBadge = document.createElement('span');
    catBadge.className = categoryClass(item.category);
    catBadge.textContent = item.category;
    metaLeft.appendChild(catBadge);

    if (item.pinned) {
      var pin = document.createElement('span');
      pin.className = 'qy-news-pin';
      pin.textContent = '置顶';
      metaLeft.appendChild(pin);
    }

    var dateEl = document.createElement('span');
    dateEl.className = 'qy-news-date';
    dateEl.textContent = formatRelativeTime(item.createdAt);
    metaLeft.appendChild(dateEl);

    meta.appendChild(metaLeft);
    card.appendChild(meta);

    var detailHref = '/news/' + encodeURIComponent(item.id);

    // Clickable content preview (navigates to standalone /news/:id detail page)
    var titleEl = document.createElement('h3');
    titleEl.className = 'qy-news-card-title';
    titleEl.textContent = item.title;
    titleEl.addEventListener('click', function () {
      window.location.href = detailHref;
    });
    card.appendChild(titleEl);

    var summaryEl = document.createElement('p');
    summaryEl.className = 'qy-news-card-summary qy-news-card-summary--clickable';
    summaryEl.textContent = item.summary;
    summaryEl.addEventListener('click', function () {
      window.location.href = detailHref;
    });
    card.appendChild(summaryEl);

    var detailFooter = document.createElement('div');
    detailFooter.className = 'qy-news-card-mid';

    var authorTag = document.createElement('span');
    authorTag.className = 'qy-news-author-tag';
    authorTag.textContent = item.author || '青云教研组';
    detailFooter.appendChild(authorTag);

    var detailBtn = document.createElement('a');
    detailBtn.href = detailHref;
    detailBtn.className = 'qy-news-detail-btn';
    detailBtn.textContent = '查看详情 →';
    detailFooter.appendChild(detailBtn);

    card.appendChild(detailFooter);

    // Action Bar (Like, Favorite, Comment -> /news/:id#comments, Share)
    var actions = document.createElement('div');
    actions.className = 'qy-news-actions';

    var group = document.createElement('div');
    group.className = 'qy-news-action-group';

    var likeBtn = document.createElement('button');
    likeBtn.type = 'button';
    likeBtn.className = 'qy-news-act-btn' + (item.liked ? ' is-liked' : '');
    likeBtn.appendChild(createSvgIcon('like', item.liked));
    var likeTxt = document.createElement('span');
    likeTxt.textContent = '点赞 ' + item.likesCount;
    likeBtn.appendChild(likeTxt);
    likeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleLike(item);
    });
    group.appendChild(likeBtn);

    var favBtn = document.createElement('button');
    favBtn.type = 'button';
    favBtn.className = 'qy-news-act-btn' + (item.favorited ? ' is-favorited' : '');
    favBtn.appendChild(createSvgIcon('favorite', item.favorited));
    var favTxt = document.createElement('span');
    favTxt.textContent = '收藏 ' + item.favoritesCount;
    favBtn.appendChild(favTxt);
    favBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleFavorite(item);
    });
    group.appendChild(favBtn);

    var cmtBtn = document.createElement('button');
    cmtBtn.type = 'button';
    cmtBtn.className = 'qy-news-act-btn';
    cmtBtn.appendChild(createSvgIcon('comment', false));
    var cmtTxt = document.createElement('span');
    cmtTxt.textContent = '评论 ' + item.commentsCount;
    cmtBtn.appendChild(cmtTxt);
    cmtBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      window.location.href = detailHref + '#comments';
    });
    group.appendChild(cmtBtn);

    var shareBtn = document.createElement('button');
    shareBtn.type = 'button';
    shareBtn.className = 'qy-news-act-btn';
    shareBtn.appendChild(createSvgIcon('share', false));
    var shareTxt = document.createElement('span');
    shareTxt.textContent = '转发 ' + item.sharesCount;
    shareBtn.appendChild(shareTxt);
    shareBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      shareNews(item);
    });
    group.appendChild(shareBtn);

    actions.appendChild(group);
    card.appendChild(actions);

    return card;
  }

  function findCourseRecSection() {
    var isMobile = window.innerWidth < 640;
    var mobileHot = document.querySelector('main section[data-mobile-block="hot"]');
    if (isMobile && mobileHot && mobileHot.offsetParent !== null) {
      return mobileHot;
    }

    var tagged = document.querySelector('main section[data-qy-course-rec="1"]');
    if (tagged && tagged.offsetParent !== null) {
      return tagged;
    }

    var sections = document.querySelectorAll('main section');
    var fallbackMatch = null;
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      if (sec.id === 'qy-latest-news-section') continue;
      if (!isMobile && sec.getAttribute('data-mobile-block') === 'hot') continue;
      var h2 = sec.querySelector('h2');
      var txt = h2 ? (h2.textContent || '').trim() : '';
      if (txt.indexOf('课程推荐') !== -1 || txt.indexOf('今日热门') !== -1) {
        if (sec.offsetParent !== null) return sec;
        if (!fallbackMatch) fallbackMatch = sec;
      }
    }

    return tagged || fallbackMatch || mobileHot || null;
  }

  function placeSectionAfterCourseRec(section) {
    var main = document.querySelector('main');
    if (!main || !section) return;

    var anchor = findCourseRecSection();
    if (anchor && anchor.parentNode) {
      var parent = anchor.parentNode;
      var parentCls = typeof parent.className === 'string' ? parent.className : '';
      var insideCenteredContainer =
        parent !== main &&
        (parentCls.indexOf('max-w-') !== -1 || parentCls.indexOf('px-') !== -1);
      section.classList.toggle('qy-news-section--in-container', insideCenteredContainer);

      if (section.parentNode !== parent || anchor.nextSibling !== section) {
        parent.insertBefore(section, anchor.nextSibling);
      }
      return;
    }

    section.classList.remove('qy-news-section--in-container');
    if (section.parentNode !== main) {
      main.appendChild(section);
    }
  }

  function ensureSectionMount() {
    if (window.location.pathname !== '/') {
      var stale = document.getElementById('qy-latest-news-section');
      if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
      return null;
    }

    var main = document.querySelector('main');
    if (!main) return null;

    var section = document.getElementById('qy-latest-news-section');
    if (!section) {
      section = document.createElement('section');
      section.id = 'qy-latest-news-section';
      section.className = 'qy-news-section';
      section.setAttribute('data-qy-latest-news', '1');
      section.setAttribute('aria-label', '最新资讯');
    }

    placeSectionAfterCourseRec(section);
    return section;
  }

  function renderNewsSection() {
    var section = ensureSectionMount();
    if (!section) return;

    while (section.firstChild) {
      section.removeChild(section.firstChild);
    }

    // Header
    var header = document.createElement('div');
    header.className = 'qy-news-header';

    var titleWrap = document.createElement('div');
    titleWrap.className = 'qy-news-title-wrap';

    var titleRow = document.createElement('div');
    titleRow.className = 'qy-news-title-row';

    var h2 = document.createElement('h2');
    h2.className = 'qy-news-title';
    h2.textContent = '最新资讯';
    titleRow.appendChild(h2);

    titleWrap.appendChild(titleRow);
    header.appendChild(titleWrap);

    // Toolbar
    var toolbar = document.createElement('div');
    toolbar.className = 'qy-news-toolbar';

    var tabs = document.createElement('div');
    tabs.className = 'qy-news-tabs';
    tabs.setAttribute('role', 'tablist');

    for (var tIdx = 0; tIdx < CATEGORIES.length; tIdx++) {
      (function (cat) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'qy-news-tab' + (state.activeCategory === cat ? ' is-active' : '');
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', state.activeCategory === cat ? 'true' : 'false');
        btn.textContent = cat;
        btn.addEventListener('click', function () {
          state.activeCategory = cat;
          renderNewsSection();
        });
        tabs.appendChild(btn);
      })(CATEGORIES[tIdx]);
    }
    toolbar.appendChild(tabs);

    var allLink = document.createElement('a');
    allLink.href = '/news';
    allLink.className = 'qy-news-all-link';
    allLink.textContent = '全部资讯 →';
    toolbar.appendChild(allLink);

    header.appendChild(toolbar);
    section.appendChild(header);

    // Grid (Homepage displays only the latest 3 articles)
    var grid = document.createElement('div');
    grid.className = 'qy-news-grid';

    var filtered = state.items.filter(function (it) {
      return state.activeCategory === '全部' || it.category === state.activeCategory;
    });

    filtered.sort(function (a, b) {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    var latestThree = filtered.slice(0, 3);

    if (!latestThree.length) {
      var empty = document.createElement('div');
      empty.className = 'qy-news-empty';
      empty.textContent = state.loading ? '正在加载最新资讯...' : '该分类下暂无资讯';
      grid.appendChild(empty);
    } else {
      for (var i = 0; i < latestThree.length; i++) {
        grid.appendChild(buildNewsCard(latestThree[i]));
      }
    }

    section.appendChild(grid);
  }

  function isReactHydrated() {
    var targets = [document.body, document.querySelector('main'), document.querySelector('header')];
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

  var repositionTimer = null;
  function scheduleReposition() {
    clearTimeout(repositionTimer);
    repositionTimer = setTimeout(function () {
      if (window.location.pathname !== '/') return;
      var section = document.getElementById('qy-latest-news-section');
      if (section) placeSectionAfterCourseRec(section);
    }, 80);
  }

  function bootNewsHub() {
    var attempts = 0;
    function tryMount() {
      if (window.location.pathname !== '/') return;
      var main = document.querySelector('main');
      var hasCourseRec = Boolean(findCourseRecSection());
      if ((!isReactHydrated() || !main || (!hasCourseRec && attempts < 18)) && attempts < 25) {
        attempts += 1;
        setTimeout(tryMount, 100);
        return;
      }
      renderNewsSection();
      fetchNewsList();
      setTimeout(scheduleReposition, 250);
      setTimeout(scheduleReposition, 750);
    }
    tryMount();
  }

  window.addEventListener('resize', scheduleReposition);

  // Re-mount when navigating back to homepage via SPA history
  var origPush = history.pushState;
  history.pushState = function () {
    var res = origPush.apply(this, arguments);
    setTimeout(function () {
      if (window.location.pathname === '/') {
        if (!state.items.length) fetchNewsList();
        else renderNewsSection();
        setTimeout(scheduleReposition, 220);
      } else {
        ensureSectionMount();
      }
    }, 120);
    return res;
  };

  window.addEventListener('popstate', function () {
    setTimeout(function () {
      if (window.location.pathname === '/') {
        if (!state.items.length) fetchNewsList();
        else renderNewsSection();
        setTimeout(scheduleReposition, 220);
      } else {
        ensureSectionMount();
      }
    }, 120);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootNewsHub, { once: true });
  } else {
    bootNewsHub();
  }
})();
