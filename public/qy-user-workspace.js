(function () {
  'use strict';

  if (typeof window === 'undefined' || window.__qyUserWorkspaceInitialized) return;
  window.__qyUserWorkspaceInitialized = true;

  var DEFAULT_USER = {
    name: '青云学员',
    badge: '青',
    tierLabel: '已登录 · 全站权益生效中',
  };

  var STATUS_META = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待投递' },
    { key: 'applied', label: '已投递' },
    { key: 'written', label: '笔试中' },
    { key: 'interview', label: '面试中' },
    { key: 'offer', label: '已拿 Offer' },
    { key: 'rejected', label: '已结束' },
  ];

  var STATUS_OPTIONS = [
    { value: 'pending', label: '待投递' },
    { value: 'applied', label: '已投递' },
    { value: 'written', label: '笔试中' },
    { value: 'interview', label: '面试中' },
    { value: 'offer', label: '已拿 Offer' },
    { value: 'rejected', label: '已结束' },
    { value: 'withdrew', label: '已放弃' },
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    var old = document.querySelector('.qy-ws-toast');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var el = document.createElement('div');
    el.className = 'qy-ws-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    requestAnimationFrame(function () {
      el.classList.add('is-open');
    });
    setTimeout(function () {
      el.classList.remove('is-open');
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 220);
    }, 2400);
  }

  function formatDateShort(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function formatDurationMin(sec) {
    var s = Math.max(0, Number(sec) || 0);
    if (s < 60) return s + ' 秒';
    var m = Math.floor(s / 60);
    if (m < 60) return m + ' 分钟';
    var h = Math.floor(m / 60);
    var rem = m % 60;
    return h + ' 小时 ' + rem + ' 分钟';
  }

  // -------------------------------------------------------------------------
  // 1. Site-Wide Referral Code (内推码) & Guest Banner Cleanup (React-Safe)
  // -------------------------------------------------------------------------
  function hideReferralAndGuestNodes() {
    // Hide any element specifically representing Referral Codes (内推码)
    var refSelectors = '.v2-refentry, .v2-ref, [id="v2-ref-title"], a[href*="referral"], a[href*="neitui"]';
    var refEls = document.querySelectorAll(refSelectors);
    for (var i = 0; i < refEls.length; i++) {
      var target = refEls[i].id === 'v2-ref-title' ? refEls[i].closest('section') || refEls[i] : refEls[i];
      if (target) {
        target.style.display = 'none';
        target.setAttribute('data-qy-hidden-referral', '1');
      }
    }

    // Also scan cards/sections/buttons/links mentioning "内推码"
    var candidates = document.querySelectorAll('section, aside a, nav a, footer a, main button, main a, main li');
    for (var c = 0; c < candidates.length; c++) {
      var el = candidates[c];
      if (el.closest('#qy-apply-workspace, #qy-attempts-root')) continue;
      var txt = (el.textContent || '').trim();
      if (!txt || txt.length > 140) continue;
      if (txt.indexOf('内推码') !== -1) {
        // Hide the card/row/section cleanly without hiding the entire main container
        var box =
          el.tagName === 'SECTION'
            ? el
            : el.closest('.v2-refentry, .v2-ref, li, [class*="ref"]') || el;
        if (box && box.tagName !== 'MAIN' && box.tagName !== 'BODY') {
          box.style.display = 'none';
          box.setAttribute('data-qy-hidden-referral', '1');
        }
      }
    }

    // Hide guest prompts & login gates cleanly
    var guestEls = document.querySelectorAll('.v2-guestbar, .v2-apply__gate, [data-testid="apply-mpempty-login"]');
    for (var g = 0; g < guestEls.length; g++) {
      guestEls[g].style.display = 'none';
      guestEls[g].setAttribute('data-qy-hidden-guest', '1');
    }
  }

  // -------------------------------------------------------------------------
  // 2. Sync Authenticated Account State in Header & v2 Career Desk Sidebar
  // -------------------------------------------------------------------------
  function syncAuthenticatedChrome() {
    // A. v2 Sidebar Account Box (.v2-acct) — clicking opens 个人中心
    var acctBoxes = document.querySelectorAll('.v2-acct');
    for (var i = 0; i < acctBoxes.length; i++) {
      var box = acctBoxes[i];
      box.setAttribute('data-qy-authed', '1');
      box.setAttribute('data-tier', 'member');
      var av = box.querySelector('.v2-acct__avatar');
      if (av && av.textContent !== DEFAULT_USER.badge) {
        av.textContent = DEFAULT_USER.badge;
      }
      var bold = box.querySelector('.v2-acct__status b');
      if (bold && bold.textContent !== DEFAULT_USER.name) {
        bold.textContent = DEFAULT_USER.name;
      }
      var sub = box.querySelector('.v2-acct__status span');
      if (sub && sub.textContent !== DEFAULT_USER.tierLabel) {
        sub.textContent = DEFAULT_USER.tierLabel;
      }
      var loginBtn = box.querySelector('button');
      if (loginBtn && /登录|开通/.test(loginBtn.textContent || '')) {
        loginBtn.style.display = 'none';
      }
      if (!box.dataset.qyProfileBound) {
        box.dataset.qyProfileBound = '1';
        box.style.cursor = 'pointer';
        box.setAttribute('title', '进入个人中心');
        box.addEventListener('click', function () {
          window.location.href = '/profile';
        });
      }
    }

    // B. v2 Topbar member pill (.v2-topbar__member) -> link to /profile
    var topMembers = document.querySelectorAll('.v2-topbar__member');
    for (var m = 0; m < topMembers.length; m++) {
      var pill = topMembers[m];
      pill.setAttribute('data-tier', 'member');
      var btn = pill.querySelector('button, a');
      if (btn && /登录|开通/.test(btn.textContent || '')) {
        btn.style.display = 'none';
      }
      for (var n = 0; n < pill.childNodes.length; n++) {
        var cn = pill.childNodes[n];
        if (cn.nodeType === 3 && /游客|未登录/.test(cn.nodeValue || '')) {
          cn.nodeValue = ' ' + DEFAULT_USER.name + ' · 个人中心 ';
        }
      }
      if (!pill.dataset.qyProfileBound) {
        pill.dataset.qyProfileBound = '1';
        pill.style.cursor = 'pointer';
        pill.addEventListener('click', function () {
          window.location.href = '/profile';
        });
      }
    }

    // C. Main site header "登录 / 注册" link -> hide and show authenticated user pill linking to /profile
    var headerLoginLinks = document.querySelectorAll('header a[href="/login"], header a[href^="/login?"]');
    for (var h = 0; h < headerLoginLinks.length; h++) {
      var link = headerLoginLinks[h];
      var linkText = (link.textContent || '').trim();
      if (/登录/.test(linkText)) {
        link.style.display = 'none';
        var parent = link.parentNode;
        if (parent && !parent.querySelector('[data-qy-header-user="1"]')) {
          var userPill = document.createElement('a');
          userPill.className = 'qy-user-pill';
          userPill.setAttribute('href', '/profile');
          userPill.setAttribute('data-qy-header-user', '1');
          userPill.setAttribute('title', '进入个人中心');
          userPill.innerHTML =
            '<span class="qy-user-pill__avatar">' +
            DEFAULT_USER.badge +
            '</span><span>' +
            DEFAULT_USER.name +
            '</span><span class="qy-user-pill__meta">· 个人中心</span>';
          parent.insertBefore(userPill, link.nextSibling);
        }
      }
    }

    // C2. Simplify top-right authenticated user dropdown (Image 6) to ONLY: 个人中心 + 退出登录
    var logoutCandidates = document.querySelectorAll('button, a');
    for (var lo = 0; lo < logoutCandidates.length; lo++) {
      var loEl = logoutCandidates[lo];
      if ((loEl.textContent || '').trim() !== '退出登录') continue;
      if (loEl.closest('#qy-profile-root, #qy-resume-root')) continue;

      // Walk up to find the dropdown popover container that holds the legacy menu items
      var menuRoot = loEl.parentNode;
      var walk = loEl.parentNode;
      for (var depth = 0; depth < 5 && walk && walk !== document.body && walk.tagName !== 'HEADER'; depth++) {
        var walkTxt = walk.textContent || '';
        if (walkTxt.indexOf('账户设置') !== -1 || walkTxt.indexOf('卡密兑换') !== -1 || walkTxt.indexOf('开通记录') !== -1) {
          menuRoot = walk;
          break;
        }
        walk = walk.parentNode;
      }
      if (!menuRoot || menuRoot.tagName === 'HEADER' || menuRoot.tagName === 'BODY') continue;

      var items = menuRoot.querySelectorAll('a, button');
      var legacyLabels = ['我的消息', '账户设置', '投递记录', '做题记录', '卡密兑换', '开通记录'];
      var firstLegacyEl = null;
      for (var mi = 0; mi < items.length; mi++) {
        var it = items[mi];
        if (it === loEl || it.getAttribute('data-qy-pc-menu-item') === '1') continue;
        var itText = (it.textContent || '').trim();
        for (var li = 0; li < legacyLabels.length; li++) {
          if (itText.indexOf(legacyLabels[li]) === 0) {
            if (!firstLegacyEl) firstLegacyEl = it;
            it.style.display = 'none';
            it.setAttribute('data-qy-hidden-dropdown-item', '1');
            break;
          }
        }
      }

      if (!menuRoot.querySelector('[data-qy-pc-menu-item="1"]')) {
        var pcLink = document.createElement('a');
        pcLink.setAttribute('href', '/profile');
        pcLink.setAttribute('data-qy-pc-menu-item', '1');
        pcLink.textContent = '个人中心';
        pcLink.style.display = 'flex';
        pcLink.style.alignItems = 'center';
        pcLink.style.width = '100%';
        pcLink.style.boxSizing = 'border-box';
        pcLink.style.padding = '10px 16px';
        pcLink.style.fontSize = '14px';
        pcLink.style.fontWeight = '600';
        pcLink.style.color = '#191c1e';
        pcLink.style.textDecoration = 'none';
        pcLink.style.borderRadius = '8px';
        pcLink.style.transition = 'background-color 140ms ease, color 140ms ease';
        pcLink.addEventListener('mouseenter', function () {
          this.style.background = '#f0fdfa';
          this.style.color = '#0ea599';
        });
        pcLink.addEventListener('mouseleave', function () {
          this.style.background = 'transparent';
          this.style.color = '#191c1e';
        });
        var anchorEl = firstLegacyEl || loEl;
        if (anchorEl && anchorEl.parentNode) {
          anchorEl.parentNode.insertBefore(pcLink, anchorEl);
        }
      }
    }

    // D. Ensure our new native Lake Teal 3D hero banners never inherit hue-rotate
    var heroImgs = document.querySelectorAll('img[src*="/hero/jobs"], img[src*="/hero/apply"], img[src*="/hero/info"], img[src*="/hero/mp-jobs"], img[src*="/hero/mp-apply"], img[src*="/hero/mp-info"]');
    for (var r = 0; r < heroImgs.length; r++) {
      heroImgs[r].classList.remove('qy-art-teal');
    }
  }

  // -------------------------------------------------------------------------
  // 3. Interactive Application Tracker Workspace (/v2/apply & /jobs/applications)
  // -------------------------------------------------------------------------
  var applyState = {
    loaded: false,
    items: [],
    statusFilter: 'all',
    search: '',
    modalOpen: false,
  };

  function isApplyRoute() {
    var p = window.location.pathname;
    return p === '/v2/apply' || p === '/jobs/applications' || p.indexOf('/v2/apply/') === 0;
  }

  function fetchApplications() {
    return fetch('/api/applications', { credentials: 'same-origin' })
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        applyState.items = Array.isArray(json.data) ? json.data : [];
        applyState.loaded = true;
        renderApplyWorkspace();
      })
      .catch(function () {
        applyState.loaded = true;
        renderApplyWorkspace();
      });
  }

  function updateApplicationApi(id, patch) {
    return fetch('/api/applications/' + encodeURIComponent(id), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        if (json && json.data) {
          applyState.items = applyState.items.map(function (it) {
            return it.id === id ? json.data : it;
          });
          renderApplyWorkspace();
          showToast('投递进度已同步更新');
        }
      });
  }

  function deleteApplicationApi(id) {
    return fetch('/api/applications/' + encodeURIComponent(id), {
      method: 'DELETE',
    })
      .then(function (r) {
        return r.json();
      })
      .then(function () {
        applyState.items = applyState.items.filter(function (it) {
          return it.id !== id;
        });
        renderApplyWorkspace();
        showToast('已移除该条投递记录');
      });
  }

  function createApplicationApi(payload) {
    return fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        if (json && json.data) {
          applyState.items.unshift(json.data);
          applyState.modalOpen = false;
          renderApplyWorkspace();
          showToast('已添加新的投递记录');
        }
      });
  }

  function exportApplicationsCsv() {
    var ids = applyState.items.map(function (it) {
      return it.id;
    });
    if (!ids.length) {
      showToast('当前暂无可导出的投递记录');
      return;
    }
    fetch('/api/applications/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: ids }),
    })
      .then(function (r) {
        return r.blob();
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = '青云求职-投递记录.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('投递记录 CSV 已导出');
      })
      .catch(function () {
        showToast('导出失败，请稍后重试');
      });
  }

  function renderApplyWorkspace() {
    var root = document.getElementById('qy-apply-workspace');
    if (!root) return;

    var items = applyState.items || [];
    var counts = { all: items.length, pending: 0, applied: 0, written: 0, interview: 0, offer: 0, rejected: 0 };
    for (var i = 0; i < items.length; i++) {
      var st = items[i].status || 'applied';
      if (st === 'withdrew') counts.rejected += 1;
      else if (counts[st] !== undefined) counts[st] += 1;
    }

    var submittedCount = items.filter(function (it) {
      return it.status !== 'pending';
    }).length;
    var writtenCount = counts.written;
    var interviewCount = counts.interview;
    var offerCount = counts.offer;

    var q = applyState.search.trim().toLowerCase();
    var filtered = items.filter(function (it) {
      if (applyState.statusFilter !== 'all') {
        if (applyState.statusFilter === 'rejected') {
          if (it.status !== 'rejected' && it.status !== 'withdrew') return false;
        } else if (it.status !== applyState.statusFilter) {
          return false;
        }
      }
      if (q) {
        var hay = [it.companyName, it.customCompanyName, it.jobName, it.customJobName, it.city, it.remark]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var tabsHtml = STATUS_META.map(function (tab) {
      var active = applyState.statusFilter === tab.key;
      return (
        '<button type="button" class="qy-ws-tab" data-filter="' +
        tab.key +
        '" aria-pressed="' +
        (active ? 'true' : 'false') +
        '">' +
        esc(tab.label) +
        '<span class="qy-ws-tab__n">' +
        (counts[tab.key] || 0) +
        '</span></button>'
      );
    }).join('');

    var rowsHtml = '';
    if (!applyState.loaded) {
      rowsHtml = '<div class="qy-ws-empty"><p>正在加载投递记录…</p></div>';
    } else if (!filtered.length) {
      rowsHtml =
        '<div class="qy-ws-empty">' +
        '<h3>当前筛选下暂无投递记录</h3>' +
        '<p>点击右上角“添加投递记录”手动录入，或在选岗中心一键加入投递追踪。</p>' +
        '<button type="button" class="qy-ws-btn qy-ws-btn--primary" data-qy-open-add="1">+ 添加投递记录</button>' +
        '</div>';
    } else {
      rowsHtml =
        '<div class="qy-apply-table-wrap"><table class="qy-apply-table">' +
        '<thead><tr>' +
        '<th>目标单位</th><th>投递岗位</th><th>当前进度</th><th>截止 / 更新</th><th>备考与面试备注</th><th>操作</th>' +
        '</tr></thead><tbody>' +
        filtered
          .map(function (it) {
            var company = it.companyName || it.customCompanyName || '未命名单位';
            var job = it.jobName || it.customJobName || '校招岗位';
            var metaParts = [];
            if (it.companyType) metaParts.push(it.companyType);
            if (it.city) metaParts.push(it.city);
            var opts = STATUS_OPTIONS.map(function (o) {
              return (
                '<option value="' +
                o.value +
                '"' +
                (it.status === o.value ? ' selected' : '') +
                '>' +
                o.label +
                '</option>'
              );
            }).join('');

            return (
              '<tr data-app-id="' +
              esc(it.id) +
              '">' +
              '<td><div class="qy-apply-company">' +
              esc(company) +
              '</div>' +
              (metaParts.length ? '<div class="qy-apply-meta">' + esc(metaParts.join(' · ')) + '</div>' : '') +
              '</td>' +
              '<td><div class="qy-apply-job">' +
              esc(job) +
              '</div></td>' +
              '<td><select class="qy-apply-select" data-qy-status-id="' +
              esc(it.id) +
              '" data-status="' +
              esc(it.status || 'applied') +
              '" aria-label="更新投递进度">' +
              opts +
              '</select></td>' +
              '<td><div>' +
              esc(formatDateShort(it.statusUpdatedAt || it.appliedAt)) +
              '</div>' +
              (it.customDeadline ? '<div class="qy-apply-meta">截止 ' + esc(it.customDeadline) + '</div>' : '') +
              '</td>' +
              '<td><input type="text" class="qy-apply-remark" data-qy-remark-id="' +
              esc(it.id) +
              '" value="' +
              esc(it.remark || '') +
              '" placeholder="添加笔试/面试时间或进度备注…"/></td>' +
              '<td><div class="qy-apply-row-actions">' +
              '<a class="qy-apply-link" href="/categories">刷真题</a>' +
              '<button type="button" class="qy-apply-del" data-qy-del-id="' +
              esc(it.id) +
              '">移除</button>' +
              '</div></td>' +
              '</tr>'
            );
          })
          .join('') +
        '</tbody></table></div>';
    }

    var modalHtml = '';
    if (applyState.modalOpen) {
      modalHtml =
        '<div class="qy-ws-modal-backdrop" data-qy-modal-bg="1">' +
        '<div class="qy-ws-modal" role="dialog" aria-modal="true" aria-label="添加投递记录">' +
        '<div class="qy-ws-modal__head">' +
        '<h3 class="qy-ws-modal__title">添加投递记录</h3>' +
        '<button type="button" class="qy-ws-modal__close" data-qy-close-add="1" aria-label="关闭">×</button>' +
        '</div>' +
        '<form class="qy-ws-form" id="qy-apply-add-form">' +
        '<div class="qy-ws-field"><label>目标单位 *</label><input name="companyName" required placeholder="例如：国家电网、中国工商银行"/></div>' +
        '<div class="qy-ws-field"><label>投递岗位 *</label><input name="jobName" required placeholder="例如：总行金融科技岗 / 综合柜员岗"/></div>' +
        '<div class="qy-ws-form-row">' +
        '<div class="qy-ws-field"><label>工作城市</label><input name="city" placeholder="例如：北京 / 上海"/></div>' +
        '<div class="qy-ws-field"><label>当前状态</label><select name="status">' +
        STATUS_OPTIONS.map(function (o) {
          return '<option value="' + o.value + '"' + (o.value === 'applied' ? ' selected' : '') + '>' + o.label + '</option>';
        }).join('') +
        '</select></div>' +
        '</div>' +
        '<div class="qy-ws-form-row">' +
        '<div class="qy-ws-field"><label>单位性质</label><select name="companyType"><option value="央企">央企</option><option value="国企">国企</option><option value="国有银行">国有银行</option><option value="政策性银行">政策性银行</option><option value="事业单位">事业单位</option></select></div>' +
        '<div class="qy-ws-field"><label>网申截止日期</label><input name="customDeadline" type="date"/></div>' +
        '</div>' +
        '<div class="qy-ws-field"><label>备注信息</label><input name="remark" placeholder="例如：已收到线上笔试通知，周六上午 9:00"/></div>' +
        '<div class="qy-ws-modal__foot">' +
        '<button type="button" class="qy-ws-btn" data-qy-close-add="1">取消</button>' +
        '<button type="submit" class="qy-ws-btn qy-ws-btn--primary">保存投递记录</button>' +
        '</div>' +
        '</form>' +
        '</div>' +
        '</div>';
    }

    root.innerHTML =
      '<div class="qy-ws-kpis">' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">已投递单位</span><span class="qy-ws-kpi__val qy-ws-kpi__val--primary">' +
      submittedCount +
      '</span><span class="qy-ws-kpi__sub">累计跟踪 ' +
      items.length +
      ' 条投递</span></div>' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">笔试进行中</span><span class="qy-ws-kpi__val qy-ws-kpi__val--amber">' +
      writtenCount +
      '</span><span class="qy-ws-kpi__sub">建议优先刷对应历年真题</span></div>' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">已进面单位</span><span class="qy-ws-kpi__val qy-ws-kpi__val--primary">' +
      interviewCount +
      '</span><span class="qy-ws-kpi__sub">准备结构化与无领导面经</span></div>' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">已获 Offer</span><span class="qy-ws-kpi__val qy-ws-kpi__val--green">' +
      offerCount +
      '</span><span class="qy-ws-kpi__sub">已登录账号实时云端保存</span></div>' +
      '</div>' +
      '<div class="qy-ws-panel">' +
      '<div class="qy-ws-toolbar">' +
      '<div class="qy-ws-tabs" role="group" aria-label="按投递进度筛选">' +
      tabsHtml +
      '</div>' +
      '<div class="qy-ws-actions">' +
      '<input type="search" class="qy-ws-search" id="qy-apply-search" value="' +
      esc(applyState.search) +
      '" placeholder="搜索单位、岗位或备注…"/>' +
      '<button type="button" class="qy-ws-btn" data-qy-export-csv="1">导出 CSV</button>' +
      '<button type="button" class="qy-ws-btn qy-ws-btn--primary" data-qy-open-add="1">+ 添加投递</button>' +
      '</div>' +
      '</div>' +
      rowsHtml +
      '</div>' +
      modalHtml;

    bindApplyEvents(root);
  }

  function bindApplyEvents(root) {
    var tabs = root.querySelectorAll('.qy-ws-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        applyState.statusFilter = this.getAttribute('data-filter') || 'all';
        renderApplyWorkspace();
      });
    }

    var searchEl = root.querySelector('#qy-apply-search');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        applyState.search = this.value || '';
        renderApplyWorkspace();
        var nextInput = document.getElementById('qy-apply-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
        }
      });
    }

    var openBtns = root.querySelectorAll('[data-qy-open-add="1"]');
    for (var o = 0; o < openBtns.length; o++) {
      openBtns[o].addEventListener('click', function () {
        applyState.modalOpen = true;
        renderApplyWorkspace();
      });
    }

    var closeBtns = root.querySelectorAll('[data-qy-close-add="1"]');
    for (var c = 0; c < closeBtns.length; c++) {
      closeBtns[c].addEventListener('click', function () {
        applyState.modalOpen = false;
        renderApplyWorkspace();
      });
    }

    var modalBg = root.querySelector('[data-qy-modal-bg="1"]');
    if (modalBg) {
      modalBg.addEventListener('click', function (ev) {
        if (ev.target === modalBg) {
          applyState.modalOpen = false;
          renderApplyWorkspace();
        }
      });
    }

    var exportBtn = root.querySelector('[data-qy-export-csv="1"]');
    if (exportBtn) {
      exportBtn.addEventListener('click', exportApplicationsCsv);
    }

    var selects = root.querySelectorAll('[data-qy-status-id]');
    for (var s = 0; s < selects.length; s++) {
      selects[s].addEventListener('change', function () {
        var id = this.getAttribute('data-qy-status-id');
        var val = this.value;
        this.setAttribute('data-status', val);
        updateApplicationApi(id, { status: val });
      });
    }

    var remarks = root.querySelectorAll('[data-qy-remark-id]');
    for (var r = 0; r < remarks.length; r++) {
      remarks[r].addEventListener('blur', function () {
        var id = this.getAttribute('data-qy-remark-id');
        var val = this.value.trim();
        var cur = applyState.items.find(function (x) {
          return x.id === id;
        });
        if (cur && (cur.remark || '') !== val) {
          updateApplicationApi(id, { remark: val });
        }
      });
      remarks[r].addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') this.blur();
      });
    }

    var delBtns = root.querySelectorAll('[data-qy-del-id]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function () {
        var id = this.getAttribute('data-qy-del-id');
        deleteApplicationApi(id);
      });
    }

    var addForm = root.querySelector('#qy-apply-add-form');
    if (addForm) {
      addForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(addForm);
        var companyName = String(fd.get('companyName') || '').trim();
        var jobName = String(fd.get('jobName') || '').trim();
        if (!companyName || !jobName) {
          showToast('请填写目标单位与岗位名称');
          return;
        }
        createApplicationApi({
          customCompanyName: companyName,
          customJobName: jobName,
          city: String(fd.get('city') || '').trim() || '全国',
          companyType: String(fd.get('companyType') || '央企'),
          status: String(fd.get('status') || 'applied'),
          customDeadline: String(fd.get('customDeadline') || '').trim() || null,
          remark: String(fd.get('remark') || '').trim() || '',
        });
      });
    }
  }

  function mountApplyWorkspaceIfNeeded() {
    if (!isApplyRoute()) return;
    var main = document.querySelector('main');
    if (!main) return;
    if (document.getElementById('qy-apply-workspace')) return;

    var container = main.querySelector('.v2-apply__gate')
      ? main.querySelector('.v2-apply__gate').parentNode
      : main;
    var mount = document.createElement('section');
    mount.id = 'qy-apply-workspace';
    mount.className = 'qy-ws-shell';
    mount.setAttribute('aria-label', '我的投递记录');
    container.appendChild(mount);

    renderApplyWorkspace();
    fetchApplications();
  }

  // -------------------------------------------------------------------------
  // 4. Dedicated Practice History Page Controller (/history/attempts)
  // -------------------------------------------------------------------------
  var attemptsState = {
    loaded: false,
    items: [],
    filter: 'all',
    search: '',
  };

  function collectLocalPracticeSessions() {
    var out = [];
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var key = window.localStorage.key(i);
        if (!key || key.indexOf('qy_course_practice_v2:') !== 0) continue;
        var raw = window.localStorage.getItem(key);
        if (!raw) continue;
        var parsed = JSON.parse(raw);
        if (!parsed || !parsed.answers) continue;
        var answeredKeys = Object.keys(parsed.answers);
        if (!answeredKeys.length) continue;
        var bankSlug = key.replace('qy_course_practice_v2:', '');
        var correct = 0;
        for (var j = 0; j < answeredKeys.length; j++) {
          var ans = parsed.answers[answeredKeys[j]];
          if (ans && ans.isCorrect) correct += 1;
        }
        var total = Math.max(answeredKeys.length, Number(parsed.totalQuestions) || 20);
        out.push({
          id: 'local-' + bankSlug,
          bankTitle: parsed.bankTitle || decodeURIComponent(bankSlug),
          categoryName: parsed.categoryName || '在线刷题练习',
          bankUrl: bankSlug.charAt(0) === '/' ? bankSlug : '/categories',
          answeredCount: answeredKeys.length,
          correctCount: correct,
          totalCount: total,
          durationSec: Number(parsed.elapsedSec) || answeredKeys.length * 42,
          status: answeredKeys.length >= total ? 'completed' : 'in_progress',
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        });
      }
    } catch (e) {
      // ignore
    }
    return out;
  }

  function renderAttemptsPage() {
    var root = document.getElementById('qy-attempts-root');
    if (!root) return;

    var items = attemptsState.items || [];
    var totalSessions = items.length;
    var totalAnswered = 0;
    var totalCorrect = 0;
    var totalSec = 0;
    for (var i = 0; i < items.length; i++) {
      totalAnswered += Number(items[i].answeredCount) || 0;
      totalCorrect += Number(items[i].correctCount) || 0;
      totalSec += Number(items[i].durationSec) || 0;
    }
    var avgAcc = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    var q = attemptsState.search.trim().toLowerCase();
    var filtered = items.filter(function (it) {
      if (attemptsState.filter === 'completed' && it.status !== 'completed') return false;
      if (attemptsState.filter === 'in_progress' && it.status === 'completed') return false;
      if (q) {
        var hay = (it.bankTitle + ' ' + it.categoryName).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var rowsHtml = '';
    if (!attemptsState.loaded) {
      rowsHtml = '<div class="qy-ws-empty"><p>正在读取做题记录…</p></div>';
    } else if (!filtered.length) {
      rowsHtml =
        '<div class="qy-ws-empty">' +
        '<h3>暂无匹配的做题记录</h3>' +
        '<p>前往题库中心开始刷题后，系统会自动同步你的每一次答题进度与正确率。</p>' +
        '<a class="qy-ws-btn qy-ws-btn--primary" href="/categories">前往题库刷题 →</a>' +
        '</div>';
    } else {
      rowsHtml =
        '<div class="qy-attempt-list">' +
        filtered
          .map(function (it) {
            var total = Math.max(1, Number(it.totalCount) || 20);
            var answered = Math.min(total, Number(it.answeredCount) || 0);
            var pct = Math.round((answered / total) * 100);
            var acc = answered > 0 ? Math.round(((Number(it.correctCount) || 0) / answered) * 100) : 0;
            var statusLabel = it.status === 'completed' ? '已完成' : '练习中';
            return (
              '<div class="qy-attempt-row">' +
              '<div class="qy-attempt-info">' +
              '<h3 class="qy-attempt-title">' +
              esc(it.bankTitle) +
              '</h3>' +
              '<div class="qy-attempt-meta">' +
              '<span>' +
              esc(it.categoryName || '央国企真题') +
              '</span><span>·</span>' +
              '<span>' +
              statusLabel +
              '</span><span>·</span>' +
              '<span>正确率 <strong style="color:#0ea599">' +
              acc +
              '%</strong></span><span>·</span>' +
              '<span>用时 ' +
              esc(formatDurationMin(it.durationSec)) +
              '</span><span>·</span>' +
              '<span>' +
              esc(formatDateShort(it.updatedAt)) +
              '</span>' +
              '</div>' +
              '</div>' +
              '<div class="qy-attempt-prog">' +
              '<div class="qy-attempt-prog__top"><span>作答进度</span><span>' +
              answered +
              ' / ' +
              total +
              ' 题 (' +
              pct +
              '%)</span></div>' +
              '<div class="qy-attempt-prog__bar"><div class="qy-attempt-prog__fill" style="width:' +
              pct +
              '%"></div></div>' +
              '</div>' +
              '<div class="qy-attempt-cta">' +
              '<a class="qy-ws-btn" href="/mistakes">看错题</a>' +
              '<a class="qy-ws-btn qy-ws-btn--primary" href="' +
              esc(it.bankUrl || '/categories') +
              '">' +
              (it.status === 'completed' ? '再刷一遍' : '继续刷题') +
              '</a>' +
              '</div>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    }

    var compCount = items.filter(function (x) {
      return x.status === 'completed';
    }).length;
    var progCount = items.length - compCount;

    root.innerHTML =
      '<div class="qy-ws-kpis">' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">练习套卷数</span><span class="qy-ws-kpi__val qy-ws-kpi__val--primary">' +
      totalSessions +
      '</span><span class="qy-ws-kpi__sub">已完成 ' +
      compCount +
      ' 套 · 进行中 ' +
      progCount +
      ' 套</span></div>' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">累计作答题数</span><span class="qy-ws-kpi__val">' +
      totalAnswered +
      '</span><span class="qy-ws-kpi__sub">答对 ' +
      totalCorrect +
      ' 题</span></div>' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">综合正确率</span><span class="qy-ws-kpi__val qy-ws-kpi__val--green">' +
      avgAcc +
      '%</span><span class="qy-ws-kpi__sub">实时随刷题动态更新</span></div>' +
      '<div class="qy-ws-kpi"><span class="qy-ws-kpi__label">累计专注时长</span><span class="qy-ws-kpi__val">' +
      esc(formatDurationMin(totalSec)) +
      '</span><span class="qy-ws-kpi__sub">支持断点续刷与云端同步</span></div>' +
      '</div>' +
      '<div class="qy-ws-panel">' +
      '<div class="qy-ws-toolbar">' +
      '<div class="qy-ws-tabs" role="group" aria-label="做题状态筛选">' +
      '<button type="button" class="qy-ws-tab" data-att-filter="all" aria-pressed="' +
      (attemptsState.filter === 'all' ? 'true' : 'false') +
      '">全部记录<span class="qy-ws-tab__n">' +
      items.length +
      '</span></button>' +
      '<button type="button" class="qy-ws-tab" data-att-filter="in_progress" aria-pressed="' +
      (attemptsState.filter === 'in_progress' ? 'true' : 'false') +
      '">练习中<span class="qy-ws-tab__n">' +
      progCount +
      '</span></button>' +
      '<button type="button" class="qy-ws-tab" data-att-filter="completed" aria-pressed="' +
      (attemptsState.filter === 'completed' ? 'true' : 'false') +
      '">已完成<span class="qy-ws-tab__n">' +
      compCount +
      '</span></button>' +
      '</div>' +
      '<div class="qy-ws-actions">' +
      '<input type="search" class="qy-ws-search" id="qy-att-search" value="' +
      esc(attemptsState.search) +
      '" placeholder="搜索套卷或企业名称…"/>' +
      '<a class="qy-ws-btn" href="/mistakes">错题本</a>' +
      '<a class="qy-ws-btn" href="/favorites">我的收藏</a>' +
      '<a class="qy-ws-btn qy-ws-btn--primary" href="/categories">去刷题 →</a>' +
      '</div>' +
      '</div>' +
      rowsHtml +
      '</div>';

    var fTabs = root.querySelectorAll('[data-att-filter]');
    for (var t = 0; t < fTabs.length; t++) {
      fTabs[t].addEventListener('click', function () {
        attemptsState.filter = this.getAttribute('data-att-filter') || 'all';
        renderAttemptsPage();
      });
    }

    var searchInput = root.querySelector('#qy-att-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        attemptsState.search = this.value || '';
        renderAttemptsPage();
        var next = document.getElementById('qy-att-search');
        if (next) {
          next.focus();
          next.setSelectionRange(next.value.length, next.value.length);
        }
      });
    }
  }

  function initAttemptsPageIfNeeded() {
    var root = document.getElementById('qy-attempts-root');
    if (!root || root.dataset.qyBound === '1') return;
    root.dataset.qyBound = '1';
    renderAttemptsPage();

    fetch('/api/user/attempts', { credentials: 'same-origin' })
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        var serverItems = Array.isArray(json.data) ? json.data : [];
        var localItems = collectLocalPracticeSessions();
        var seen = {};
        var merged = [];
        for (var i = 0; i < localItems.length; i++) {
          seen[localItems[i].bankTitle] = true;
          merged.push(localItems[i]);
        }
        for (var j = 0; j < serverItems.length; j++) {
          if (!seen[serverItems[j].bankTitle]) {
            merged.push(serverItems[j]);
          }
        }
        merged.sort(function (a, b) {
          return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
        });
        attemptsState.items = merged;
        attemptsState.loaded = true;
        renderAttemptsPage();
      })
      .catch(function () {
        attemptsState.items = collectLocalPracticeSessions();
        attemptsState.loaded = true;
        renderAttemptsPage();
      });
  }

  // -------------------------------------------------------------------------
  // 5. 选岗中心 4-Column Recommendation Job Cards Grid (/jobs & /v2/jobs)
  // -------------------------------------------------------------------------
  var JOB_FAV_KEY = 'qy_job_favs_v1';

  var CURATED_JOB_CARDS = [
    {
      id: 'job-bosch',
      companyName: '博世中国',
      companyType: '外企',
      industry: '汽车/智能制造',
      matchScore: 100,
      locations: ['上海', '无锡', '苏州'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-25',
      positions: [
        { jobName: '智能驾驶系统工程师', jobType: '校招', locations: ['上海', '苏州'], majors: ['自动化', '计算机', '车辆工程'] },
        { jobName: '供应链管理管培生', jobType: '校招', locations: ['上海', '无锡'], majors: ['供应链管理', '工业工程', '工商管理'] },
        { jobName: '嵌入式软件开发工程师', jobType: '校招', locations: ['苏州', '无锡'], majors: ['电子信息', '软件工程'] },
        { jobName: '财务与商业分析专员', jobType: '校招', locations: ['上海'], majors: ['财务管理', '会计学', '金融学'] },
      ],
    },
    {
      id: 'job-taikang',
      companyName: '泰康之家',
      companyType: '民营',
      industry: '大健康/保险金融',
      matchScore: 100,
      locations: [
        '成都', '合肥', '昆明', '苏州', '广州', '深圳', '南京', '青岛', '无锡',
        '南昌', '沈阳', '厦门', '宁波', '郑州', '佛山', '西安', '杭州', '长沙',
        '南宁', '温州', '福州', '天津', '长春', '石家庄', '武汉', '重庆', '贵阳',
        '北京', '济南', '上海', '哈尔滨', '大连', '呼和浩特', '太原',
      ],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-30',
      positions: [
        { jobName: '社区运营管理管培生', jobType: '校招', locations: ['北京', '上海', '成都', '杭州'], majors: ['工商管理', '公共事业管理'] },
        { jobName: '健康照护与康复专员', jobType: '校招', locations: ['广州', '深圳', '武汉', '南京'], majors: ['护理学', '康复治疗学'] },
        { jobName: '财务核算与预算专员', jobType: '校招', locations: ['北京', '成都', '西安'], majors: ['会计学', '财务管理'] },
        { jobName: '市场营销与客户顾问', jobType: '校招', locations: ['全国重点城市'], majors: ['市场营销', '经济学'] },
      ],
    },
    {
      id: 'job-jabil',
      companyName: '捷普',
      companyType: '外企',
      industry: '电子制造/硬件科技',
      matchScore: 100,
      locations: ['广州', '无锡', '上海'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-20',
      positions: [
        { jobName: '结构研发与工艺工程师', jobType: '校招', locations: ['广州', '无锡'], majors: ['机械工程', '材料成型'] },
        { jobName: '质量体系工程师（SQE）', jobType: '校招', locations: ['无锡', '上海'], majors: ['工业工程', '质量管理'] },
        { jobName: '全球采购与计划专员', jobType: '校招', locations: ['上海', '广州'], majors: ['国际贸易', '物流管理'] },
      ],
    },
    {
      id: 'job-parker',
      companyName: '派克汉尼芬',
      companyType: '外企',
      industry: '精密制造/运动控制',
      matchScore: 100,
      locations: ['上海', '无锡', '深圳', '潍坊', '青岛', '厦门'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-22',
      positions: [
        { jobName: '流体传动研发工程师', jobType: '校招', locations: ['上海', '无锡'], majors: ['机械设计', '能源与动力'] },
        { jobName: '精益生产管理管培生', jobType: '校招', locations: ['青岛', '潍坊', '厦门'], majors: ['工业工程', '自动化'] },
        { jobName: '技术销售工程师', jobType: '校招', locations: ['上海', '深圳'], majors: ['机电一体化', '市场营销'] },
      ],
    },
    {
      id: 'job-jingpai',
      companyName: '劲牌有限公司',
      companyType: '民营',
      industry: '快消/生物医药',
      matchScore: 100,
      locations: ['黄石市/武汉/大冶市/全国各地'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-28',
      positions: [
        { jobName: '食品与生物发酵研发岗', jobType: '校招', locations: ['武汉', '黄石市'], majors: ['食品科学与工程', '生物工程'] },
        { jobName: '品牌策划与新媒体运营', jobType: '校招', locations: ['武汉'], majors: ['新闻传播', '广告学', '市场营销'] },
        { jobName: '营销管培生（全国方向）', jobType: '校招', locations: ['全国各地'], majors: ['专业不限'] },
      ],
    },
    {
      id: 'job-sgcc',
      companyName: '国家电网有限公司',
      companyType: '国企',
      industry: '能源/电力央企',
      matchScore: 100,
      locations: ['全国'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-15',
      positions: [
        { jobName: '电气工程及电网调控岗', jobType: '校招', locations: ['全国各省市公司'], majors: ['电气工程及其自动化', '电力系统'] },
        { jobName: '金融财务与电力交易岗', jobType: '校招', locations: ['北京', '上海', '江苏', '浙江'], majors: ['会计学', '财务管理', '金融学'] },
        { jobName: '信息通信与网络安全岗', jobType: '校招', locations: ['全国各省市公司'], majors: ['计算机科学与技术', '通信工程'] },
        { jobName: '综合管理与法务专员', jobType: '校招', locations: ['全国'], majors: ['法学', '人力资源管理', '经济学'] },
      ],
    },
    {
      id: 'job-sinosig',
      companyName: '阳光保险集团',
      companyType: '民营',
      industry: '银行/金融保险',
      matchScore: 100,
      locations: ['北京', '香港及全国各重点城市'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-26',
      positions: [
        { jobName: '精算与风险管理管培生', jobType: '校招', locations: ['北京', '香港'], majors: ['精算学', '统计学', '应用数学'] },
        { jobName: '金融科技数据挖掘工程师', jobType: '校招', locations: ['北京'], majors: ['计算机', '数据科学'] },
        { jobName: '投资研究与资产配置岗', jobType: '校招', locations: ['北京', '上海'], majors: ['金融工程', '经济学'] },
      ],
    },
    {
      id: 'job-zhonghui',
      companyName: '中汇',
      companyType: '民营',
      industry: '专业服务/审计财税',
      matchScore: 100,
      locations: ['杭州', '上海', '北京', '广州', '深圳', '宁波', '南京', '无锡', '成都', '济南', '西安', '武汉', '重庆', '长春', '合肥'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-29',
      positions: [
        { jobName: 'IPO 审计项目助理', jobType: '校招', locations: ['杭州', '上海', '北京', '深圳'], majors: ['会计学', '审计学', '财务管理'] },
        { jobName: '税务合规与筹划顾问', jobType: '校招', locations: ['杭州', '广州', '南京', '成都'], majors: ['税收学', '财政学', '法学'] },
        { jobName: '企业内部控制咨询助理', jobType: '校招', locations: ['北京', '上海', '武汉'], majors: ['财务管理', '信息管理'] },
      ],
    },
    {
      id: 'job-haitian',
      companyName: '海天集团',
      companyType: '民营',
      industry: '消费品/智能制造',
      matchScore: 100,
      locations: ['广东佛山', '江苏宿迁', '广西南宁', '浙江嘉兴', '湖北武汉', '全国'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-24',
      positions: [
        { jobName: '智能制造生产管培生', jobType: '校招', locations: ['广东佛山', '江苏宿迁'], majors: ['自动化', '机械工程', '食品工程'] },
        { jobName: '大客户销售与渠道拓展', jobType: '校招', locations: ['全国'], majors: ['市场营销', '国际贸易', '工商管理'] },
        { jobName: '产品研发与感官分析岗', jobType: '校招', locations: ['广东佛山'], majors: ['食品科学', '生物化学'] },
      ],
    },
    {
      id: 'job-fanruan',
      companyName: '帆软',
      companyType: '民营',
      industry: '互联网/企业服务BI',
      matchScore: 100,
      locations: ['无锡', '南京', '宁波', '成都', '武汉', '北京', '长沙', '上海', '杭州', '南昌', '济南', '青岛'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-31',
      positions: [
        { jobName: '商业智能（BI）解决方案顾问', jobType: '校招', locations: ['南京', '上海', '北京', '成都'], majors: ['信息管理', '统计学', '计算机'] },
        { jobName: 'Java 后端研发工程师', jobType: '校招', locations: ['无锡', '南京'], majors: ['计算机科学与技术', '软件工程'] },
        { jobName: '产品经理（数据可视化方向）', jobType: '校招', locations: ['无锡', '南京'], majors: ['专业不限'] },
      ],
    },
    {
      id: 'job-dashenlin',
      companyName: '大参林医药集团',
      companyType: '民营',
      industry: '生物/医药零售',
      matchScore: 100,
      locations: ['广东省广州市', '广东', '广西', '江西', '河南', '河北', '福建', '浙江', '江苏', '陕西', '黑龙江'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-27',
      positions: [
        { jobName: '医药零售运营管培生', jobType: '校招', locations: ['广州', '广东', '广西'], majors: ['药学', '中药学', '市场营销'] },
        { jobName: '临床药学与质量管理专员', jobType: '校招', locations: ['广州', '河南', '浙江'], majors: ['药学', '制药工程'] },
        { jobName: '供应链数据分析师', jobType: '校招', locations: ['广州'], majors: ['统计学', '物流管理'] },
      ],
    },
    {
      id: 'job-jiechuang',
      companyName: '杰创智能',
      companyType: '民营',
      industry: '互联网/人工智能',
      matchScore: 100,
      locations: ['广州', '全国'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-21',
      positions: [
        { jobName: 'AI 算法与视觉识别工程师', jobType: '校招', locations: ['广州'], majors: ['人工智能', '计算机科学'] },
        { jobName: '智慧城市售前解决方案经理', jobType: '校招', locations: ['广州', '全国'], majors: ['通信工程', '信息安全'] },
        { jobName: '前端开发工程师（React/TS）', jobType: '校招', locations: ['广州'], majors: ['软件工程', '数字媒体技术'] },
      ],
    },
    {
      id: 'job-exim',
      companyName: '中国进出口银行',
      companyType: '央企',
      industry: '银行/金融',
      matchScore: 100,
      locations: ['北京', '上海', '深圳', '广州', '杭州', '成都', '武汉', '南京'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-18',
      positions: [
        { jobName: '总行信贷与国际业务管培生', jobType: '校招', locations: ['北京'], majors: ['金融学', '国际经济与贸易', '经济学'] },
        { jobName: '主权融资与“一带一路”项目专员', jobType: '校招', locations: ['北京', '上海'], majors: ['世界经济', '英语', '法学'] },
        { jobName: '信息科技与金融数据开发岗', jobType: '校招', locations: ['北京', '深圳'], majors: ['计算机', '软件工程'] },
      ],
    },
    {
      id: 'job-icbc',
      companyName: '中国工商银行',
      companyType: '央企',
      industry: '银行/金融',
      matchScore: 100,
      locations: ['北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '西安', '全国各省分行'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-16',
      positions: [
        { jobName: '总行星辰管培生', jobType: '校招', locations: ['北京'], majors: ['经济金融', '管理学', '法学'] },
        { jobName: '科技菁英（数据分析/研发方向）', jobType: '校招', locations: ['北京', '上海', '广州', '杭州'], majors: ['计算机', '统计学', '数学'] },
        { jobName: '分行客户经理与综合业务岗', jobType: '校招', locations: ['全国各省分行'], majors: ['专业不限'] },
      ],
    },
    {
      id: 'job-tobacco',
      companyName: '中国烟草总公司',
      companyType: '央企',
      industry: '央国企/烟草专卖',
      matchScore: 100,
      locations: ['北京', '上海', '广州', '昆明', '长沙', '成都', '杭州', '全国各省局'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-28',
      positions: [
        { jobName: '经济管理与专卖稽查综合岗', jobType: '校招', locations: ['全国各省局'], majors: ['经济学', '工商管理', '法学'] },
        { jobName: '财务审计与会计核算岗', jobType: '校招', locations: ['广州', '杭州', '昆明'], majors: ['会计学', '审计学', '财务管理'] },
        { jobName: '信息系统运维与数字化专员', jobType: '校招', locations: ['上海', '成都', '长沙'], majors: ['计算机', '信息安全'] },
      ],
    },
    {
      id: 'job-cmcc',
      companyName: '中国移动通信集团',
      companyType: '央企',
      industry: '运营商/互联网通信',
      matchScore: 99,
      locations: ['北京', '上海', '广州', '杭州', '苏州', '成都', '全国'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-20',
      positions: [
        { jobName: '政企解决方案与算力网络经理', jobType: '校招', locations: ['北京', '上海', '广州'], majors: ['通信工程', '计算机', '市场营销'] },
        { jobName: '九天大模型算法研发工程师', jobType: '校招', locations: ['北京', '杭州'], majors: ['人工智能', '计算机科学'] },
        { jobName: '产品运营与数字业务专员', jobType: '校招', locations: ['苏州', '成都', '全国'], majors: ['工商管理', '经济学'] },
      ],
    },
    {
      id: 'job-csg',
      companyName: '中国南方电网',
      companyType: '央企',
      industry: '能源/电力央企',
      matchScore: 99,
      locations: ['广州', '深圳', '南宁', '昆明', '贵阳', '海口'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-19',
      positions: [
        { jobName: '新型电力系统规划与运行岗', jobType: '校招', locations: ['广州', '深圳', '昆明'], majors: ['电气工程', '能源动力'] },
        { jobName: '数字电网软件研发工程师', jobType: '校招', locations: ['广州', '深圳'], majors: ['软件工程', '人工智能'] },
        { jobName: '企业财务与投融资管理岗', jobType: '校招', locations: ['广州', '贵阳', '海口'], majors: ['财务管理', '金融学'] },
      ],
    },
    {
      id: 'job-cnpc',
      companyName: '中国石油天然气集团',
      companyType: '央企',
      industry: '能源/石油化工',
      matchScore: 99,
      locations: ['北京', '成都', '西安', '大庆', '乌鲁木齐', '全国'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-23',
      positions: [
        { jobName: '油气勘探与新能源开发工程师', jobType: '校招', locations: ['北京', '成都', '西安'], majors: ['石油工程', '地质资源', '新能源'] },
        { jobName: '国际能源贸易与法务专员', jobType: '校招', locations: ['北京'], majors: ['国际贸易', '法学', '金融学'] },
        { jobName: '安全环保（HSE）管理专员', jobType: '校招', locations: ['全国'], majors: ['安全工程', '环境工程'] },
      ],
    },
    {
      id: 'job-chinapost',
      companyName: '中国邮政集团',
      companyType: '央企',
      industry: '物流/银行金融',
      matchScore: 99,
      locations: ['北京', '上海', '南京', '武汉', '郑州', '全国各省市'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-25',
      positions: [
        { jobName: '邮储银行金融科技开发岗', jobType: '校招', locations: ['北京', '合肥', '成都'], majors: ['计算机', '软件工程'] },
        { jobName: '智慧物流供应链规划师', jobType: '校招', locations: ['南京', '武汉', '上海'], majors: ['物流工程', '工业工程'] },
        { jobName: '综合金融理财与运营管培生', jobType: '校招', locations: ['全国各省市'], majors: ['经济学', '金融学', '工商管理'] },
      ],
    },
    {
      id: 'job-ccb',
      companyName: '中国建设银行',
      companyType: '央企',
      industry: '银行/金融',
      matchScore: 99,
      locations: ['北京', '上海', '厦门', '武汉', '成都', '广州', '全国'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-22',
      positions: [
        { jobName: '建行科技菁英（金融科技方向）', jobType: '校招', locations: ['北京', '上海', '厦门', '武汉'], majors: ['计算机', '数据科学', '数学'] },
        { jobName: '总行及一级分行管理培训生', jobType: '校招', locations: ['北京', '广州', '成都'], majors: ['金融学', '会计学', '法学'] },
        { jobName: '普惠金融与对公客户经理', jobType: '校招', locations: ['全国'], majors: ['经济管理类'] },
      ],
    },
    {
      id: 'job-huawei',
      companyName: '华为技术有限公司',
      companyType: '民营',
      industry: '互联网/ICT科技',
      matchScore: 98,
      locations: ['深圳', '东莞', '上海', '北京', '南京', '西安', '成都', '杭州'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-30',
      positions: [
        { jobName: '通用软件开发工程师（C++/Java）', jobType: '校招', locations: ['深圳', '上海', '西安', '南京'], majors: ['计算机', '软件工程', '电子信息'] },
        { jobName: '财经专员（全球资金/核算）', jobType: '校招', locations: ['深圳', '东莞'], majors: ['会计学', '财务管理', '金融学'] },
        { jobName: '客户经理与解决方案专家', jobType: '校招', locations: ['北京', '上海', '成都', '海外'], majors: ['通信工程', '工商管理'] },
      ],
    },
    {
      id: 'job-byd',
      companyName: '比亚迪集团',
      companyType: '民营',
      industry: '汽车/新能源',
      matchScore: 98,
      locations: ['深圳', '西安', '合肥', '长沙', '郑州', '济南', '常州'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-29',
      positions: [
        { jobName: '新能源汽车三电研发工程师', jobType: '校招', locations: ['深圳', '西安'], majors: ['电气工程', '车辆工程', '电化学'] },
        { jobName: '智能座舱软件开发工程师', jobType: '校招', locations: ['深圳', '上海', '长沙'], majors: ['计算机', '自动化'] },
        { jobName: '海外品牌营销与渠道管理岗', jobType: '校招', locations: ['深圳', '合肥'], majors: ['国际贸易', '外语类', '市场营销'] },
      ],
    },
    {
      id: 'job-catl',
      companyName: '宁德时代',
      companyType: '民营',
      industry: '新能源/动力电池',
      matchScore: 98,
      locations: ['宁德', '上海', '厦门', '溧阳', '宜宾', '成都'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-26',
      positions: [
        { jobName: '电芯材料研发与电化学工程师', jobType: '校招', locations: ['宁德', '上海'], majors: ['化学', '材料科学与工程'] },
        { jobName: '智能制造工艺与设备工程师', jobType: '校招', locations: ['宁德', '宜宾', '溧阳'], majors: ['机械工程', '自动化'] },
        { jobName: '全球供应链与项目管理专员', jobType: '校招', locations: ['厦门', '上海'], majors: ['供应链管理', '项目管理'] },
      ],
    },
    {
      id: 'job-boc',
      companyName: '中国银行',
      companyType: '央企',
      industry: '银行/金融',
      matchScore: 98,
      locations: ['北京', '上海', '深圳', '广州', '天津', '苏州', '全国各省分行'],
      graduationYears: ['26届', '27届'],
      applyEndDate: '2026-12-24',
      positions: [
        { jobName: '全球化综合管理培训生', jobType: '校招', locations: ['北京', '上海', '深圳'], majors: ['金融学', '国际贸易', '外语类'] },
        { jobName: '信息科技运营与架构研发岗', jobType: '校招', locations: ['北京', '合肥', '西安'], majors: ['计算机', '信息安全'] },
        { jobName: '跨境金融与外汇业务专员', jobType: '校招', locations: ['上海', '广州', '苏州'], majors: ['经济金融类'] },
      ],
    },
  ];

  var PAGE_SIZE_CARDS = 12;

  var jobsState = {
    loaded: true,
    loading: false,
    allCards: CURATED_JOB_CARDS.slice(),
    items: CURATED_JOB_CARDS.slice(0, PAGE_SIZE_CARDS),
    totalPositions: 348,
    page: 1,
    totalPages: Math.ceil(CURATED_JOB_CARDS.length / PAGE_SIZE_CARDS),
    keyword: '',
    companyTypeFilter: '',
    industryFilter: '',
    cityFilter: '',
    onlyFavs: false,
    favMap: {},
    appliedSet: {},
    detailCard: null,
  };

  function isJobsRoute() {
    var p = (window.location.pathname || '').replace(/\/+$/, '') || '/';
    return p === '/jobs' || p === '/v2/jobs';
  }

  function loadJobFavs() {
    try {
      var raw = window.localStorage.getItem(JOB_FAV_KEY);
      if (raw === null) {
        // Default 1 favorited company (派克汉尼芬) to demonstrate live favorite heart & counter
        var defaultFav = CURATED_JOB_CARDS[3];
        if (defaultFav) {
          jobsState.favMap = {};
          jobsState.favMap[defaultFav.companyName] = defaultFav;
        }
        return;
      }
      var parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        jobsState.favMap = parsed;
      }
    } catch (e) {
      // ignore
    }
  }

  function saveJobFavs() {
    try {
      window.localStorage.setItem(JOB_FAV_KEY, JSON.stringify(jobsState.favMap));
    } catch (e) {
      // ignore
    }
  }

  function loadAppliedCompaniesForJobs() {
    fetch('/api/applications', { credentials: 'same-origin' })
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        var arr = Array.isArray(json.data) ? json.data : [];
        var map = {};
        for (var i = 0; i < arr.length; i++) {
          var cn = String(arr[i].companyName || arr[i].customCompanyName || '').trim();
          if (cn) map[cn] = true;
        }
        jobsState.appliedSet = map;
        renderJobsShowcase();
      })
      .catch(function () {});
  }

  function applyLocalJobFilters(pageNum) {
    var kw = String(jobsState.keyword || '').trim().toLowerCase();
    var ct = String(jobsState.companyTypeFilter || '').trim();
    var ind = String(jobsState.industryFilter || '').trim();
    var city = String(jobsState.cityFilter || '').trim();

    var filtered = jobsState.allCards.filter(function (card) {
      if (ct && ct !== '不限') {
        if (ct === '一键体制内') {
          if (!/国企|央企|事业单位|银行/.test(card.companyType + card.industry)) return false;
        } else if (ct === '民企' || ct === '民营') {
          if (!/民企|民营/.test(card.companyType)) return false;
        } else if (ct.indexOf('外资') === 0 || ct === '外企') {
          if (!/外企|外资/.test(card.companyType)) return false;
        } else if (card.companyType.indexOf(ct) === -1) {
          return false;
        }
      }
      if (ind && ind !== '不限') {
        var indTokens = ind.split('/');
        var indHay = (card.industry + ' ' + card.companyName).toLowerCase();
        var indMatch = false;
        for (var k = 0; k < indTokens.length; k++) {
          if (indTokens[k] && indHay.indexOf(indTokens[k].toLowerCase()) !== -1) {
            indMatch = true;
            break;
          }
        }
        if (!indMatch) return false;
      }
      if (city && city !== '不限') {
        var locStr = (card.locations || []).join(' ');
        if (locStr.indexOf(city) === -1 && locStr.indexOf('全国') === -1) return false;
      }
      if (kw) {
        var posStr = (card.positions || [])
          .map(function (p) {
            return p.jobName + ' ' + (p.majors || []).join(' ');
          })
          .join(' ');
        var hay = [
          card.companyName,
          card.companyType,
          card.industry,
          (card.locations || []).join(' '),
          posStr,
        ]
          .join(' ')
          .toLowerCase();
        if (hay.indexOf(kw) === -1) return false;
      }
      return true;
    });

    var totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE_CARDS));
    var targetPage = Math.min(totalPages, Math.max(1, Number(pageNum) || 1));
    var startIdx = (targetPage - 1) * PAGE_SIZE_CARDS;

    jobsState.page = targetPage;
    jobsState.totalPages = totalPages;
    jobsState.items = filtered.slice(startIdx, startIdx + PAGE_SIZE_CARDS);
    jobsState.totalPositions =
      !kw && !ct && !ind && !city
        ? 348
        : filtered.reduce(function (acc, c) {
            return acc + Math.max(3, (c.positions || []).length * 4);
          }, 0);
    jobsState.loaded = true;
    jobsState.loading = false;
    renderJobsShowcase();
  }

  function fetchJobCards(pageNum) {
    applyLocalJobFilters(pageNum);
  }

  function bindNativeJobsFilterControls(jobsPage) {
    if (!jobsPage || jobsPage.dataset.qyFiltersBound === '1') return;
    jobsPage.dataset.qyFiltersBound = '1';

    var searchInput = jobsPage.querySelector('.v2-searchbar__input');
    var searchBtn = jobsPage.querySelector('.v2-searchbar__submit');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        jobsState.keyword = this.value || '';
        applyLocalJobFilters(1);
      });
      searchInput.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') {
          jobsState.keyword = this.value || '';
          applyLocalJobFilters(1);
        }
      });
    }
    if (searchBtn) {
      searchBtn.addEventListener('click', function () {
        if (searchInput) jobsState.keyword = searchInput.value || '';
        applyLocalJobFilters(1);
      });
    }

    // Listen to clicks on filter rows & quick-follow chips cleanly (read-only delegation)
    jobsPage.addEventListener('click', function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('button') : null;
      if (!target || target.closest('#qy-jobs-showcase')) return;
      var txt = (target.textContent || '').replace(/[⚡+]/g, '').trim();
      if (!txt) return;

      if (target.closest('.v2-followbar__chips')) {
        jobsState.keyword = txt;
        if (searchInput) searchInput.value = txt;
        applyLocalJobFilters(1);
        return;
      }

      if (target.classList.contains('v2-clear-btn') || txt.indexOf('清空') !== -1) {
        jobsState.keyword = '';
        jobsState.companyTypeFilter = '';
        jobsState.industryFilter = '';
        jobsState.cityFilter = '';
        if (searchInput) searchInput.value = '';
        applyLocalJobFilters(1);
        return;
      }

      var row = target.closest('.v2-frow');
      if (row) {
        var labelEl = row.querySelector('.v2-frow__label');
        var labelTxt = labelEl ? (labelEl.textContent || '').trim() : '';
        if (labelTxt.indexOf('性质') !== -1) {
          jobsState.companyTypeFilter = txt === '不限' ? '' : txt;
          applyLocalJobFilters(1);
        } else if (labelTxt.indexOf('行业') !== -1) {
          jobsState.industryFilter = txt === '不限' || txt.indexOf('更多') !== -1 ? '' : txt;
          applyLocalJobFilters(1);
        } else if (labelTxt.indexOf('地点') !== -1 || labelTxt.indexOf('城市') !== -1) {
          jobsState.cityFilter = txt === '不限' || txt.indexOf('更多') !== -1 ? '' : txt;
          applyLocalJobFilters(1);
        }
      }
    });
  }

  function installJobsFetchBridge() {
    // No window.fetch mutation needed — curated showcase filters instantaneously via DOM delegation
  }

  var BUILDING_SVG =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>';
  var PIN_SVG =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';
  var HEART_OUTLINE_SVG =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';
  var HEART_FILLED_SVG =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';

  function applyJobCard(card, specificJobName) {
    if (!card) return;
    var jobTitle =
      specificJobName ||
      (card.positions && card.positions[0] && card.positions[0].jobName) ||
      '2026/2027 校招综合岗';
    var cityStr = (card.locations && card.locations.slice(0, 4).join('、')) || '全国';
    var payload = {
      customCompanyName: card.companyName,
      customJobName: jobTitle,
      companyType: card.companyType || '央国企',
      city: cityStr,
      status: 'applied',
      customDeadline: card.applyEndDate ? String(card.applyEndDate).slice(0, 10) : null,
      remark: card.industry ? '行业：' + card.industry + '（来自选岗中心一键投递）' : '来自选岗中心一键投递',
    };
    fetch('/api/applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(function (r) {
        return r.json();
      })
      .then(function () {
        jobsState.appliedSet[card.companyName] = true;
        renderJobsShowcase();
        showToast('已投递「' + card.companyName + ' · ' + jobTitle + '」，同步至投递中心');
      })
      .catch(function () {
        showToast('投递记录保存失败，请稍后重试');
      });
  }

  function renderJobsShowcase() {
    var root = document.getElementById('qy-jobs-showcase');
    if (!root) return;

    var favKeys = Object.keys(jobsState.favMap || {});
    var favCount = favKeys.length;

    var displayList = jobsState.onlyFavs
      ? favKeys.map(function (k) {
          return jobsState.favMap[k];
        })
      : jobsState.items;

    var countDisplay = jobsState.onlyFavs
      ? favCount
      : Number(jobsState.totalPositions || displayList.length).toLocaleString('zh-CN');

    var gridHtml = '';
    if (jobsState.loading && !jobsState.onlyFavs) {
      var skels = [];
      for (var s = 0; s < 8; s++) {
        skels.push('<div class="qy-job-card qy-job-card--skel"></div>');
      }
      gridHtml = '<div class="qy-jobs-grid">' + skels.join('') + '</div>';
    } else if (!displayList.length) {
      gridHtml =
        '<div class="qy-ws-panel"><div class="qy-ws-empty">' +
        '<h3>' +
        (jobsState.onlyFavs ? '暂未收藏任何心仪岗位' : '当前筛选条件下暂无匹配岗位') +
        '</h3>' +
        '<p>' +
        (jobsState.onlyFavs
          ? '点击岗位卡片右上角爱心即可收藏，方便集中对比与一键投递。'
          : '建议放宽城市或企业性质筛选条件，查看更多高匹配度在招岗位。') +
        '</p>' +
        (jobsState.onlyFavs
          ? '<button type="button" class="qy-ws-btn qy-ws-btn--primary" data-qy-jobs-show-all="1">返回全部推荐岗位</button>'
          : '') +
        '</div></div>';
    } else {
      gridHtml =
        '<div class="qy-jobs-grid">' +
        displayList
          .map(function (card, idx) {
            var isFaved = Boolean(jobsState.favMap[card.companyName]);
            var isApplied = Boolean(jobsState.appliedSet[card.companyName]);
            var locs = Array.isArray(card.locations) ? card.locations : [];
            var hasManyCities = locs.length > 3 || locs.join('、').length > 16;
            var shortLoc = locs.length ? locs.join('、') : '全国';
            var posArr = Array.isArray(card.positions) ? card.positions : [];
            var roleNames = posArr
              .slice(0, 3)
              .map(function (p) {
                return p.jobName;
              })
              .join('、');
            var roleLine = posArr.length
              ? '在招：' + roleNames + (posArr.length > 3 ? ' 等 ' + posArr.length + ' 个岗位' : '')
              : card.industry
                ? '行业：' + card.industry
                : '2026/2027 校园招聘';

            return (
              '<article class="qy-job-card" data-job-idx="' +
              idx +
              '">' +
              '  <div>' +
              '    <div class="qy-job-card__top">' +
              '      <span class="qy-job-match">' +
              (card.matchScore || 100) +
              '%</span>' +
              '      <button type="button" class="qy-job-heart ' +
              (isFaved ? 'is-faved' : '') +
              '" data-qy-job-fav="' +
              idx +
              '" aria-label="' +
              (isFaved ? '取消收藏' : '收藏岗位') +
              '" title="' +
              (isFaved ? '取消收藏' : '收藏岗位') +
              '">' +
              (isFaved ? HEART_FILLED_SVG : HEART_OUTLINE_SVG) +
              '</button>' +
              '    </div>' +
              '    <h3 class="qy-job-card__company" title="' +
              esc(card.companyName) +
              '">' +
              esc(card.companyName) +
              '</h3>' +
              '    <div class="qy-job-tags">' +
              '      <span class="qy-job-tag">' +
              BUILDING_SVG +
              '<span class="qy-job-tag__txt">' +
              esc(card.companyType || '央国企') +
              '</span></span>' +
              (!hasManyCities
                ? '      <span class="qy-job-tag">' +
                  PIN_SVG +
                  '<span class="qy-job-tag__txt">' +
                  esc(shortLoc) +
                  '</span></span>'
                : '') +
              '    </div>' +
              (hasManyCities
                ? '    <div class="qy-job-citybox">' + esc(locs.join('；')) + '</div>'
                : '') +
              '    <div class="qy-job-roles" title="' +
              esc(roleLine) +
              '">' +
              esc(roleLine) +
              '</div>' +
              '  </div>' +
              '  <div class="qy-job-card__actions">' +
              '    <button type="button" class="qy-job-btn-detail" data-qy-job-detail="' +
              idx +
              '">详情 ↗</button>' +
              '    <button type="button" class="qy-job-btn-apply ' +
              (isApplied ? 'is-applied' : '') +
              '" data-qy-job-apply="' +
              idx +
              '">' +
              (isApplied ? '已投递 ✓' : '立即投递 →') +
              '</button>' +
              '  </div>' +
              '</article>'
            );
          })
          .join('') +
        '</div>';
    }

    var pagerHtml = '';
    if (!jobsState.onlyFavs && jobsState.totalPages > 1 && displayList.length > 0) {
      pagerHtml =
        '<div class="qy-jobs-pager">' +
        '  <button type="button" class="qy-ws-btn" data-qy-jobs-prev="1"' +
        (jobsState.page <= 1 ? ' disabled' : '') +
        '>上一页</button>' +
        '  <span class="qy-jobs-pager__info">第 ' +
        jobsState.page +
        ' / ' +
        Math.min(jobsState.totalPages, 999) +
        ' 页</span>' +
        '  <button type="button" class="qy-ws-btn" data-qy-jobs-next="1"' +
        (jobsState.page >= jobsState.totalPages ? ' disabled' : '') +
        '>下一页</button>' +
        '</div>';
    }

    var detailModalHtml = '';
    if (jobsState.detailCard) {
      var dc = jobsState.detailCard;
      var dcPos = Array.isArray(dc.positions) ? dc.positions : [];
      var dcLocs = Array.isArray(dc.locations) && dc.locations.length ? dc.locations.join('、') : '全国';
      var dcGrad =
        Array.isArray(dc.graduationYears) && dc.graduationYears.length ? dc.graduationYears.join(' / ') : '26届 / 27届';
      detailModalHtml =
        '<div class="qy-ws-modal-backdrop" data-qy-job-modal-bg="1">' +
        '  <div class="qy-job-modal" role="dialog" aria-modal="true" aria-label="岗位详情">' +
        '    <div class="qy-job-modal__head">' +
        '      <div>' +
        '        <h3 class="qy-job-modal__title">' +
        esc(dc.companyName) +
        '</h3>' +
        '        <div class="qy-job-modal__sub">' +
        esc([dc.companyType || '企业', dc.industry || '校园招聘', dcGrad].filter(Boolean).join(' · ')) +
        '</div>' +
        '      </div>' +
        '      <button type="button" class="qy-ws-modal__close" data-qy-job-modal-close="1" aria-label="关闭">×</button>' +
        '    </div>' +
        '    <div class="qy-job-modal__body">' +
        '      <div>' +
        '        <div class="qy-job-modal__sec-title">工作地点</div>' +
        '        <div style="font-size:13px;color:#3c4947;line-height:1.6;">' +
        esc(dcLocs) +
        '</div>' +
        '      </div>' +
        '      <div>' +
        '        <div class="qy-job-modal__sec-title">在招岗位列表（共 ' +
        dcPos.length +
        ' 个）</div>' +
        '        <div class="qy-job-pos-list">' +
        (dcPos.length
          ? dcPos
              .slice(0, 15)
              .map(function (pos, pIdx) {
                var pMeta = [];
                if (pos.jobType) pMeta.push(pos.jobType);
                if (pos.locations && pos.locations.length) pMeta.push(pos.locations.slice(0, 3).join('、'));
                if (pos.majors && pos.majors.length) pMeta.push('专业：' + pos.majors.slice(0, 2).join('、'));
                return (
                  '<div class="qy-job-pos-row">' +
                  '  <div>' +
                  '    <div class="qy-job-pos-name">' +
                  esc(pos.jobName) +
                  '</div>' +
                  (pMeta.length ? '<div class="qy-job-pos-meta">' + esc(pMeta.join(' · ')) + '</div>' : '') +
                  '  </div>' +
                  '  <button type="button" class="qy-ws-btn qy-ws-btn--primary" style="height:32px;padding:0 12px;font-size:12.5px;" data-qy-pos-apply="' +
                  pIdx +
                  '">投递此岗</button>' +
                  '</div>'
                );
              })
              .join('')
          : '<div style="font-size:13px;color:#6c7a77;">2026/2027 校园招聘火热进行中，可直接一键加入投递追踪。</div>') +
        '        </div>' +
        '      </div>' +
        '    </div>' +
        '    <div class="qy-job-modal__foot">' +
        '      <a href="/v2/apply" class="qy-apply-link">前往投递中心查看进度 →</a>' +
        '      <div style="display:flex;gap:10px;">' +
        '        <button type="button" class="qy-ws-btn" data-qy-job-modal-close="1">关闭</button>' +
        '        <button type="button" class="qy-ws-btn qy-ws-btn--primary" data-qy-modal-apply-all="1">立即投递 →</button>' +
        '      </div>' +
        '    </div>' +
        '  </div>' +
        '</div>';
    }

    root.innerHTML =
      '<div class="qy-jobs-head">' +
      '  <div class="qy-jobs-head__left">' +
      '    <span class="qy-jobs-num">01</span>' +
      '    <h2 class="qy-jobs-title">推荐岗位</h2>' +
      '    <span class="qy-jobs-count">共为您筛选出 ' +
      esc(countDisplay) +
      ' 个高匹配度职位</span>' +
      '  </div>' +
      '  <div class="qy-jobs-head__right">' +
      '    <button type="button" class="qy-jobs-fav-filter" data-qy-jobs-fav-toggle="1" aria-pressed="' +
      (jobsState.onlyFavs ? 'true' : 'false') +
      '"><span class="qy-jobs-fav-heart">♥</span>已收藏 (' +
      favCount +
      ')</button>' +
      '    <a href="/resume-optimization" class="qy-jobs-resume-link">按我的《个人简历》定制推荐 →</a>' +
      '  </div>' +
      '</div>' +
      gridHtml +
      pagerHtml +
      detailModalHtml;

    bindJobsShowcaseEvents(root, displayList);
  }

  function bindJobsShowcaseEvents(root, displayList) {
    var favToggle = root.querySelector('[data-qy-jobs-fav-toggle="1"]');
    if (favToggle) {
      favToggle.addEventListener('click', function () {
        jobsState.onlyFavs = !jobsState.onlyFavs;
        renderJobsShowcase();
      });
    }

    var showAllBtn = root.querySelector('[data-qy-jobs-show-all="1"]');
    if (showAllBtn) {
      showAllBtn.addEventListener('click', function () {
        jobsState.onlyFavs = false;
        renderJobsShowcase();
      });
    }

    var favBtns = root.querySelectorAll('[data-qy-job-fav]');
    for (var f = 0; f < favBtns.length; f++) {
      favBtns[f].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-qy-job-fav'));
        var card = displayList[idx];
        if (!card) return;
        if (jobsState.favMap[card.companyName]) {
          delete jobsState.favMap[card.companyName];
          showToast('已取消收藏「' + card.companyName + '」');
        } else {
          jobsState.favMap[card.companyName] = card;
          showToast('已收藏「' + card.companyName + '」');
        }
        saveJobFavs();
        renderJobsShowcase();
      });
    }

    var detailBtns = root.querySelectorAll('[data-qy-job-detail]');
    for (var d = 0; d < detailBtns.length; d++) {
      detailBtns[d].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-qy-job-detail'));
        var card = displayList[idx];
        if (!card) return;
        jobsState.detailCard = card;
        renderJobsShowcase();
      });
    }

    var applyBtns = root.querySelectorAll('[data-qy-job-apply]');
    for (var a = 0; a < applyBtns.length; a++) {
      applyBtns[a].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-qy-job-apply'));
        var card = displayList[idx];
        if (!card) return;
        applyJobCard(card);
      });
    }

    var prevBtn = root.querySelector('[data-qy-jobs-prev="1"]');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (jobsState.page > 1) {
          fetchJobCards(jobsState.page - 1);
          root.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    var nextBtn = root.querySelector('[data-qy-jobs-next="1"]');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (jobsState.page < jobsState.totalPages) {
          fetchJobCards(jobsState.page + 1);
          root.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    var closeModalBtns = root.querySelectorAll('[data-qy-job-modal-close="1"]');
    for (var cm = 0; cm < closeModalBtns.length; cm++) {
      closeModalBtns[cm].addEventListener('click', function () {
        jobsState.detailCard = null;
        renderJobsShowcase();
      });
    }

    var modalBg = root.querySelector('[data-qy-job-modal-bg="1"]');
    if (modalBg) {
      modalBg.addEventListener('click', function (ev) {
        if (ev.target === modalBg) {
          jobsState.detailCard = null;
          renderJobsShowcase();
        }
      });
    }

    var modalApplyAll = root.querySelector('[data-qy-modal-apply-all="1"]');
    if (modalApplyAll && jobsState.detailCard) {
      modalApplyAll.addEventListener('click', function () {
        var card = jobsState.detailCard;
        jobsState.detailCard = null;
        applyJobCard(card);
      });
    }

    var posApplyBtns = root.querySelectorAll('[data-qy-pos-apply]');
    for (var pa = 0; pa < posApplyBtns.length; pa++) {
      posApplyBtns[pa].addEventListener('click', function () {
        if (!jobsState.detailCard) return;
        var pIdx = Number(this.getAttribute('data-qy-pos-apply'));
        var pos = jobsState.detailCard.positions && jobsState.detailCard.positions[pIdx];
        var card = jobsState.detailCard;
        jobsState.detailCard = null;
        applyJobCard(card, pos && pos.jobName);
      });
    }
  }

  function mountJobsShowcaseIfNeeded() {
    if (!isJobsRoute()) return;
    var jobsPage = document.querySelector('.v2-jobs-page') || document.querySelector('main');
    if (!jobsPage) return;

    bindNativeJobsFilterControls(jobsPage);

    if (document.getElementById('qy-jobs-showcase')) return;

    var mount = document.createElement('section');
    mount.id = 'qy-jobs-showcase';
    mount.className = 'qy-jobs-showcase';
    mount.setAttribute('aria-label', '推荐岗位');

    var legacyCards = jobsPage.querySelector('.v2-cards');
    if (legacyCards && legacyCards.parentNode) {
      legacyCards.parentNode.insertBefore(mount, legacyCards.nextSibling);
    } else {
      jobsPage.appendChild(mount);
    }

    loadJobFavs();
    loadAppliedCompaniesForJobs();
    applyLocalJobFilters(jobsState.page || 1);
  }

  // -------------------------------------------------------------------------
  // 6. Public Bridge for Brush-Question Studio Real-Time Sync
  // -------------------------------------------------------------------------
  window.QYUserWorkspace = {
    syncAttempt: function (payload) {
      if (!payload || !payload.bankTitle) return;
      fetch('/api/user/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(function () {});
    },
    syncMistake: function (payload) {
      if (!payload || !payload.question) return;
      fetch('/api/user/mistakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(function () {});
    },
    syncFavoriteToggle: function (payload) {
      if (!payload || !payload.questionId) return;
      fetch('/api/user/favorites/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(function () {});
    },
    addApplication: createApplicationApi,
  };

  function runSync() {
    hideReferralAndGuestNodes();
    syncAuthenticatedChrome();
    mountApplyWorkspaceIfNeeded();
    mountJobsShowcaseIfNeeded();
    initAttemptsPageIfNeeded();
  }

  function isReactHydrated() {
    var targets = [document.querySelector('main'), document.querySelector('header'), document.body];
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
    function finish() {
      if (done) return;
      done = true;
      requestAnimationFrame(function () {
        setTimeout(cb, 120);
      });
    }
    function poll() {
      if (done) return;
      if (isReactHydrated() || attempts >= 28) {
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
      setTimeout(poll, 240);
    }
  }

  function start() {
    installJobsFetchBridge();
    waitForHydration(function () {
      runSync();
      setTimeout(runSync, 280);
      setTimeout(runSync, 750);

      if (document.body && typeof MutationObserver !== 'undefined') {
        var timer = null;
        var obs = new MutationObserver(function () {
          clearTimeout(timer);
          timer = setTimeout(runSync, 60);
        });
        obs.observe(document.body, { childList: true, subtree: true });
      }

      var origPush = history.pushState;
      var origReplace = history.replaceState;
      history.pushState = function () {
        var res = origPush.apply(this, arguments);
        setTimeout(runSync, 80);
        setTimeout(runSync, 360);
        return res;
      };
      history.replaceState = function () {
        var res = origReplace.apply(this, arguments);
        setTimeout(runSync, 80);
        return res;
      };
      window.addEventListener('popstate', function () {
        setTimeout(runSync, 80);
        setTimeout(runSync, 360);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
