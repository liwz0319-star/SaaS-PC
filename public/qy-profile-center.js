(function () {
  'use strict';

  var root = document.getElementById('qy-profile-root');
  if (!root) return;

  var state = {
    loading: true,
    data: null,
    activeTab: 'overview', // overview | messages | settings | applications | attempts | redeem | activations
    activeModal: null, // referral | coins | wallet | orders | courses | notes | coupons | contact | feedback
    redeemInput: '',
    redeemMsg: '',
    redeemErr: '',
    savingProfile: false,
    noteFormOpen: false,
  };

  function getUrlParams() {
    try {
      var sp = new URLSearchParams(window.location.search || '');
      return {
        tab: sp.get('tab') || '',
        panel: sp.get('panel') || '',
      };
    } catch (e) {
      return { tab: '', panel: '' };
    }
  }

  var initialParams = getUrlParams();
  var VALID_TABS = ['overview', 'messages', 'settings', 'applications', 'attempts', 'redeem', 'activations'];
  if (VALID_TABS.indexOf(initialParams.tab) !== -1) {
    state.activeTab = initialParams.tab;
  }
  if (initialParams.panel) {
    state.activeModal = initialParams.panel;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return y + '-' + m + '-' + day + ' ' + hh + ':' + mm;
  }

  function fmtDateShort(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 10);
    return (
      d.getFullYear() +
      '-' +
      String(d.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(d.getDate()).padStart(2, '0')
    );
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

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          showToast(successMsg || '已复制到剪贴板');
        })
        .catch(function () {
          fallbackCopy(text, successMsg);
        });
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg || '已复制到剪贴板');
    } catch (e) {
      showToast('请手动复制：' + text);
    }
  }

  // SVG Icons
  var ICONS = {
    home: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    bell: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    settings: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    send: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4 20-7z"/></svg>',
    clipboard: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h4"/></svg>',
    key: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>',
    shield: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    resume: '<svg class="qy-pc-nav-item__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    coin: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="9.5" r="5.5"/><path d="M15.6 10.4A5.5 5.5 0 1 1 10.4 15.6"/><path d="M9.5 7.5v4"/></svg>',
    wallet: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2"/><path d="M21 12a2 2 0 0 0-2-2h-4a2 2 0 0 0 0 4h4a2 2 0 0 0 2-2z"/></svg>',
    order: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/></svg>',
    bookmark: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    coupon: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/></svg>',
    bellSm: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
    phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    feedback: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    quiz: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M9.5 10a2.5 2.5 0 0 1 4.5 1.5c0 1.5-2 2-2 3"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    sparkle: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/></svg>',
    chevron: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
  };

  var APP_STATUS_LABEL = {
    pending: '待投递',
    applied: '已投递',
    written: '笔试中',
    interview: '面试中',
    offer: '已拿 Offer',
    rejected: '已结束',
    withdrew: '已放弃',
  };

  function setTab(tabKey) {
    state.activeTab = tabKey;
    state.activeModal = null;
    try {
      var u = new URL(window.location.href);
      if (tabKey === 'overview') u.searchParams.delete('tab');
      else u.searchParams.set('tab', tabKey);
      u.searchParams.delete('panel');
      window.history.replaceState({}, '', u.pathname + u.search);
    } catch (e) {}
    render();
  }

  function fetchHub() {
    fetch('/api/user/profile-hub', { credentials: 'same-origin' })
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        state.data = (json && json.data) || null;
        state.loading = false;
        render();
      })
      .catch(function () {
        state.loading = false;
        render();
      });
  }

  function renderSidebar(d) {
    var p = d.profile || {};
    var st = d.stats || {};
    var badge = (p.nickname || p.name || '青').slice(0, 1);

    var navItems = [
      { key: 'overview', label: '个人中心总览', icon: ICONS.home, meta: '' },
      { divider: true },
      {
        key: 'messages',
        label: '我的消息',
        icon: ICONS.bell,
        meta: st.unreadMessages > 0 ? st.unreadMessages + ' 未读' : '',
        unread: st.unreadMessages > 0,
      },
      { key: 'settings', label: '账户设置', icon: ICONS.settings, meta: '' },
      { key: 'applications', label: '投递记录', icon: ICONS.send, meta: String(st.applicationsCount || 0) },
      { key: 'attempts', label: '做题记录', icon: ICONS.clipboard, meta: String(st.attemptsCount || 0) },
      { key: 'redeem', label: '卡密兑换', icon: ICONS.key, meta: '' },
      { key: 'activations', label: '开通记录', icon: ICONS.shield, meta: String(st.activationsCount || 0) },
    ];

    var navHtml = navItems
      .map(function (it) {
        if (it.divider) return '<div class="qy-pc-nav-divider"></div>';
        var isCurrent = state.activeTab === it.key;
        return (
          '<button type="button" class="qy-pc-nav-item" data-pc-tab="' +
          it.key +
          '"' +
          (isCurrent ? ' aria-current="page"' : '') +
          '>' +
          '  <span class="qy-pc-nav-item__left">' +
          it.icon +
          '<span>' +
          esc(it.label) +
          '</span></span>' +
          (it.meta
            ? '<span class="qy-pc-nav-item__meta ' +
              (it.unread ? 'qy-pc-nav-item__meta--unread' : '') +
              '">' +
              esc(it.meta) +
              '</span>'
            : '') +
          '</button>'
        );
      })
      .join('');

    return (
      '<aside class="qy-pc-sidebar" aria-label="个人中心导航">' +
      '  <div class="qy-pc-user-card">' +
      '    <div class="qy-pc-user-head">' +
      '      <div class="qy-pc-avatar">' +
      esc(badge) +
      '</div>' +
      '      <div>' +
      '        <h2 class="qy-pc-user-name">' +
      esc(p.nickname || p.name || '青云学员') +
      '</h2>' +
      '        <div class="qy-pc-user-meta">' +
      esc(p.vipLabel || '全站真题 VIP 会员') +
      '</div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="qy-pc-user-sub">' +
      esc(p.graduationYear || '2026届') +
      ' · ' +
      esc(p.email || 'student@qingyunedu.com') +
      '</div>' +
      '  </div>' +
      '  <nav class="qy-pc-side-nav">' +
      navHtml +
      '    <div class="qy-pc-nav-divider"></div>' +
      '    <a href="/resume-optimization" class="qy-pc-nav-item" style="text-decoration:none;">' +
      '      <span class="qy-pc-nav-item__left">' +
      ICONS.resume +
      '<span>我的个人简历</span></span>' +
      '      <span class="qy-pc-nav-item__meta">填写 →</span>' +
      '    </a>' +
      '    <a href="/" class="qy-pc-nav-item" style="text-decoration:none;color:#6c7a77;">' +
      '      <span class="qy-pc-nav-item__left"><span>← 返回首页</span></span>' +
      '    </a>' +
      '  </nav>' +
      '</aside>'
    );
  }

  // View 0: 个人中心总览 (Image 2 Complete Hub)
  function renderOverview(d) {
    var p = d.profile || {};
    var st = d.stats || {};

    return (
      '  <section class="qy-pc-promo-banner" aria-label="推荐官计划">' +
      '    <div class="qy-pc-promo-left">' +
      '      <span class="qy-pc-promo-title">推荐官</span>' +
      '      <span class="qy-pc-promo-sep" aria-hidden="true"></span>' +
      '      <span class="qy-pc-promo-desc">推荐给好友，获取佣金奖励</span>' +
      '    </div>' +
      '    <button type="button" class="qy-pc-promo-btn" data-pc-modal="referral">去看看</button>' +
      '  </section>' +
      '  <section class="qy-pc-quick-card" aria-label="资产与学习服务">' +
      '    <button type="button" class="qy-pc-quick-item" data-pc-modal="coins">' +
      '      <span class="qy-pc-quick-icon qy-pc-quick-icon--amber">' +
      ICONS.coin +
      '</span>' +
      '      <span class="qy-pc-quick-label">我的金币</span>' +
      '      <span class="qy-pc-quick-val">' +
      Number(p.coins || 0).toLocaleString('zh-CN') +
      ' 枚</span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-quick-item" data-pc-modal="wallet">' +
      '      <span class="qy-pc-quick-icon qy-pc-quick-icon--teal">' +
      ICONS.wallet +
      '</span>' +
      '      <span class="qy-pc-quick-label">我的钱包</span>' +
      '      <span class="qy-pc-quick-val">¥' +
      Number(p.walletBalance || 0).toFixed(2) +
      '</span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-quick-item" data-pc-modal="orders">' +
      '      <span class="qy-pc-quick-icon qy-pc-quick-icon--teal">' +
      ICONS.order +
      '</span>' +
      '      <span class="qy-pc-quick-label">我的订单</span>' +
      '      <span class="qy-pc-quick-val">' +
      (st.ordersCount || 0) +
      ' 笔订单</span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-quick-item" data-pc-modal="courses">' +
      '      <span class="qy-pc-quick-icon qy-pc-quick-icon--teal">' +
      ICONS.book +
      '</span>' +
      '      <span class="qy-pc-quick-label">我的课程</span>' +
      '      <span class="qy-pc-quick-val">' +
      (st.coursesCount || 0) +
      ' 门在学</span>' +
      '    </button>' +
      '  </section>' +
      '  <section class="qy-pc-list-card" aria-label="常用功能">' +
      '    <button type="button" class="qy-pc-list-row" data-pc-modal="notes">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--teal">' +
      ICONS.book +
      '</span>' +
      '        <span class="qy-pc-row-title">我的笔记</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      '        <span class="qy-pc-row-tag qy-pc-row-tag--teal">' +
      (st.notesCount || 0) +
      '篇核心考点速记</span>' +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-list-row" data-pc-go="/favorites">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--teal">' +
      ICONS.bookmark +
      '</span>' +
      '        <span class="qy-pc-row-title">我的收藏</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      '        <span class="qy-pc-row-hint">题目 ' +
      (st.favoriteQuestionsCount || 0) +
      ' · 课程 ' +
      (st.favoriteCoursesCount || 0) +
      ' · 资讯 ' +
      (st.favoriteNewsCount || 0) +
      '</span>' +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-list-row" data-pc-modal="coupons">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--amber">' +
      ICONS.coupon +
      '</span>' +
      '        <span class="qy-pc-row-title">优惠券</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      '        <span class="qy-pc-row-tag qy-pc-row-tag--amber">' +
      (st.couponsCount || 0) +
      '张可用</span>' +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-list-row" data-pc-tab="messages">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--teal">' +
      ICONS.bellSm +
      '</span>' +
      '        <span class="qy-pc-row-title">动态消息</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      (st.unreadMessages > 0
        ? '<span class="qy-pc-unread-dot" aria-label="有未读消息"></span>'
        : '<span class="qy-pc-row-hint">全部已读</span>') +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-list-row" data-pc-modal="contact">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--teal">' +
      ICONS.phone +
      '</span>' +
      '        <span class="qy-pc-row-title">联系我们</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      '        <span class="qy-pc-row-hint">在线客服 09:00-21:00</span>' +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-list-row" data-pc-modal="feedback">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--teal">' +
      ICONS.feedback +
      '</span>' +
      '        <span class="qy-pc-row-title">意见反馈</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '  </section>' +
      '  <section class="qy-pc-list-card" aria-label="备考与卡密快捷入口">' +
      '    <button type="button" class="qy-pc-list-row" data-pc-tab="attempts">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--teal">' +
      ICONS.quiz +
      '</span>' +
      '        <span class="qy-pc-row-title">刷题记录与错题本</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      '        <span class="qy-pc-row-tag qy-pc-row-tag--teal">累计刷题 ' +
      (st.totalSolved || 328) +
      ' 道</span>' +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '    <button type="button" class="qy-pc-list-row" data-pc-tab="redeem">' +
      '      <span class="qy-pc-list-row__left">' +
      '        <span class="qy-pc-row-icon qy-pc-row-icon--teal">' +
      ICONS.sparkle +
      '</span>' +
      '        <span class="qy-pc-row-title">激活码 / VIP兑换</span>' +
      '      </span>' +
      '      <span class="qy-pc-list-row__right">' +
      '        <span class="qy-pc-row-tag qy-pc-row-tag--teal">输入卡密即刻解锁</span>' +
      '        <span class="qy-pc-chevron">' +
      ICONS.chevron +
      '</span>' +
      '      </span>' +
      '    </button>' +
      '  </section>'
    );
  }

  // View 1: 我的消息
  function renderMessagesView(d) {
    var msgs = d.messages || [];
    var unread = msgs.filter(function (m) {
      return !m.read;
    }).length;
    var rows = msgs
      .map(function (m) {
        return (
          '<div class="qy-pc-msg-row ' +
          (m.read ? '' : 'is-unread') +
          '">' +
          '  <div style="flex:1;min-width:0;">' +
          '    <div class="qy-pc-msg-meta">' +
          '      <span class="qy-pc-msg-type">' +
          esc(m.typeLabel || '通知') +
          '</span>' +
          '      <span>·</span>' +
          '      <span>' +
          esc(fmtDate(m.createdAt)) +
          '</span>' +
          (!m.read ? '<span>·</span><span class="qy-pc-msg-unread-txt">未读</span>' : '') +
          '    </div>' +
          '    <h3 class="qy-pc-msg-title">' +
          esc(m.title) +
          '</h3>' +
          '    <p class="qy-pc-msg-desc">' +
          esc(m.content) +
          '</p>' +
          '  </div>' +
          '  <div class="qy-pc-msg-actions">' +
          (!m.read
            ? '<button type="button" class="qy-pc-btn-ghost" data-pc-read-msg="' +
              esc(m.id) +
              '" style="height:32px;font-size:12px;">标为已读</button>'
            : '<span style="font-size:12px;color:#8b9a97;">已读</span>') +
          (m.actionHref
            ? '<a href="' +
              esc(m.actionHref) +
              '" class="qy-apply-link">' +
              esc(m.actionLabel || '查看详情') +
              ' →</a>'
            : '') +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<section class="qy-pc-panel">' +
      '  <div class="qy-pc-panel__head">' +
      '    <div>' +
      '      <h1 class="qy-pc-panel__title">我的消息</h1>' +
      '      <p class="qy-pc-panel__sub">共 ' +
      msgs.length +
      ' 条动态通知，当前 ' +
      unread +
      ' 条未读</p>' +
      '    </div>' +
      '    <button type="button" class="qy-pc-btn-ghost" data-pc-read-all="1"' +
      (unread === 0 ? ' disabled' : '') +
      '>全部标为已读</button>' +
      '  </div>' +
      '  <div class="qy-pc-msg-list">' +
      rows +
      '</div>' +
      '</section>'
    );
  }

  // View 2: 账户设置
  function renderSettingsView(d) {
    var p = d.profile || {};
    return (
      '<section class="qy-pc-panel">' +
      '  <div class="qy-pc-panel__head">' +
      '    <div>' +
      '      <h1 class="qy-pc-panel__title">账户设置</h1>' +
      '      <p class="qy-pc-panel__sub">管理您的个人资料、求职届别偏好、账号安全与消息提醒</p>' +
      '    </div>' +
      '    <a href="/resume-optimization" class="qy-pc-btn-ghost">去完善《个人简历》 →</a>' +
      '  </div>' +
      '  <div class="qy-pc-panel__body">' +
      '    <form id="qy-pc-settings-form">' +
      '      <div class="qy-pc-form-grid">' +
      '        <div class="qy-pc-field">' +
      '          <label for="pc-nickname">学员昵称</label>' +
      '          <input id="pc-nickname" name="nickname" type="text" value="' +
      esc(p.nickname || p.name || '') +
      '" required />' +
      '        </div>' +
      '        <div class="qy-pc-field">' +
      '          <label for="pc-grad">毕业届别</label>' +
      '          <select id="pc-grad" name="graduationYear">' +
      ['2025届', '2026届', '2027届', '2028届', '往届']
        .map(function (y) {
          return '<option value="' + y + '"' + (p.graduationYear === y ? ' selected' : '') + '>' + y + '</option>';
        })
        .join('') +
      '          </select>' +
      '        </div>' +
      '        <div class="qy-pc-field">' +
      '          <label for="pc-phone">绑定手机号</label>' +
      '          <input id="pc-phone" name="phone" type="tel" value="' +
      esc(p.phone || '') +
      '" />' +
      '        </div>' +
      '        <div class="qy-pc-field">' +
      '          <label for="pc-email">绑定邮箱</label>' +
      '          <input id="pc-email" name="email" type="email" value="' +
      esc(p.email || '') +
      '" />' +
      '        </div>' +
      '        <div class="qy-pc-field qy-pc-field--full">' +
      '          <label for="pc-target">目标求职方向</label>' +
      '          <input id="pc-target" name="targetDirection" type="text" value="' +
      esc(p.targetDirection || '') +
      '" placeholder="例如：央国企 / 政策性银行 / 国家电网" />' +
      '        </div>' +
      '        <div class="qy-pc-field qy-pc-field--full">' +
      '          <label for="pc-bio">个人备考签名</label>' +
      '          <textarea id="pc-bio" name="bio" rows="3">' +
      esc(p.bio || '') +
      '</textarea>' +
      '        </div>' +
      '      </div>' +
      '      <div class="qy-pc-switches">' +
      '        <label class="qy-pc-switch-row"><span>接收新真题上线与模考更新提醒</span><input type="checkbox" name="notifyExam"' +
      (p.notifyExam !== false ? ' checked' : '') +
      ' /></label>' +
      '        <label class="qy-pc-switch-row"><span>接收投递截止日与笔面试节点提醒</span><input type="checkbox" name="notifyJob"' +
      (p.notifyJob !== false ? ' checked' : '') +
      ' /></label>' +
      '        <label class="qy-pc-switch-row"><span>接收优惠券与推荐官返佣结算通知</span><input type="checkbox" name="notifySystem"' +
      (p.notifySystem !== false ? ' checked' : '') +
      ' /></label>' +
      '      </div>' +
      '      <div style="margin-top:22px;display:flex;justify-content:flex-end;gap:10px;">' +
      '        <button type="submit" class="qy-pc-btn-primary">' +
      (state.savingProfile ? '保存中...' : '保存账户设置') +
      '</button>' +
      '      </div>' +
      '    </form>' +
      '  </div>' +
      '</section>'
    );
  }

  // View 3: 投递记录
  function renderApplicationsView(d) {
    var apps = d.applications || [];
    var rows = apps
      .map(function (a) {
        var stLabel = APP_STATUS_LABEL[a.status] || a.status || '已投递';
        return (
          '<tr>' +
          '  <td><strong>' +
          esc(a.companyName || a.customCompanyName) +
          '</strong><div style="font-size:12px;color:#6c7a77;margin-top:2px;">' +
          esc([a.companyType, a.city].filter(Boolean).join(' · ')) +
          '</div></td>' +
          '  <td>' +
          esc(a.jobName || a.customJobName) +
          '</td>' +
          '  <td><span class="qy-pc-status-ok">' +
          esc(stLabel) +
          '</span></td>' +
          '  <td class="qy-pc-mono">' +
          esc(a.customDeadline || fmtDateShort(a.appliedAt)) +
          '</td>' +
          '  <td style="font-size:12.5px;color:#526360;max-width:240px;">' +
          esc(a.remark || '—') +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<section class="qy-pc-panel">' +
      '  <div class="qy-pc-panel__head">' +
      '    <div>' +
      '      <h1 class="qy-pc-panel__title">投递记录</h1>' +
      '      <p class="qy-pc-panel__sub">与投递中心实时同步，共追踪 ' +
      apps.length +
      ' 家目标单位网申与笔面试进展</p>' +
      '    </div>' +
      '    <div style="display:flex;gap:10px;">' +
      '      <a href="/jobs" class="qy-pc-btn-ghost">去选岗中心</a>' +
      '      <a href="/v2/apply" class="qy-pc-btn-primary">打开完整投递看板 →</a>' +
      '    </div>' +
      '  </div>' +
      '  <div class="qy-pc-table-wrap">' +
      '    <table class="qy-pc-table">' +
      '      <thead><tr><th>目标单位</th><th>投递岗位</th><th>当前状态</th><th>截止日期</th><th>备注</th></tr></thead>' +
      '      <tbody>' +
      (rows || '<tr><td colspan="5" style="text-align:center;color:#6c7a77;padding:36px;">暂无投递记录</td></tr>') +
      '</tbody>' +
      '    </table>' +
      '  </div>' +
      '</section>'
    );
  }

  // View 4: 做题记录
  function renderAttemptsView(d) {
    var attempts = d.attempts || [];
    var st = d.stats || {};
    var rows = attempts
      .map(function (a) {
        var total = Math.max(1, Number(a.totalCount) || 1);
        var answered = Number(a.answeredCount) || 0;
        var correct = Number(a.correctCount) || 0;
        var pct = Math.min(100, Math.round((answered / total) * 100));
        var acc = answered > 0 ? Math.round((correct / answered) * 100) : 0;
        return (
          '<div class="qy-attempt-row">' +
          '  <div class="qy-attempt-info">' +
          '    <h3 class="qy-attempt-title">' +
          esc(a.bankTitle) +
          '</h3>' +
          '    <div class="qy-attempt-meta">' +
          '      <span>' +
          esc(a.categoryName || '历年真题') +
          '</span><span>·</span>' +
          '      <span>正确率 ' +
          acc +
          '%</span><span>·</span>' +
          '      <span>最近练习 ' +
          esc(fmtDateShort(a.updatedAt)) +
          '</span>' +
          '    </div>' +
          '  </div>' +
          '  <div class="qy-attempt-prog">' +
          '    <div class="qy-attempt-prog__top"><span>进度 ' +
          answered +
          ' / ' +
          total +
          '</span><span>' +
          pct +
          '%</span></div>' +
          '    <div class="qy-attempt-prog__bar"><div class="qy-attempt-prog__fill" style="width:' +
          pct +
          '%"></div></div>' +
          '  </div>' +
          '  <div class="qy-attempt-cta">' +
          '    <a href="' +
          esc(a.bankUrl || '/categories') +
          '" class="qy-pc-btn-primary" style="height:34px;font-size:12.5px;">继续刷题</a>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    return (
      '<section class="qy-pc-panel">' +
      '  <div class="qy-pc-panel__head">' +
      '    <div>' +
      '      <h1 class="qy-pc-panel__title">做题记录</h1>' +
      '      <p class="qy-pc-panel__sub">累计刷题 ' +
      (st.totalSolved || 328) +
      ' 道 · 错题本待攻克 ' +
      (st.mistakesCount || 0) +
      ' 题</p>' +
      '    </div>' +
      '    <div style="display:flex;gap:10px;">' +
      '      <a href="/mistakes" class="qy-pc-btn-ghost">进入错题本</a>' +
      '      <a href="/history/attempts" class="qy-pc-btn-primary">完整做题记录 →</a>' +
      '    </div>' +
      '  </div>' +
      '  <div class="qy-attempt-list">' +
      (rows || '<div style="padding:36px;text-align:center;color:#6c7a77;">暂无做题记录，快去题库中心开始刷题吧</div>') +
      '</div>' +
      '</section>'
    );
  }

  // View 5: 卡密兑换
  function renderRedeemView(d) {
    var recentActs = (d.activations || []).slice(0, 3);
    return (
      '<section class="qy-pc-panel">' +
      '  <div class="qy-pc-panel__head">' +
      '    <div>' +
      '      <h1 class="qy-pc-panel__title">卡密兑换</h1>' +
      '      <p class="qy-pc-panel__sub">输入购买或活动获赠的 VIP 激活码 / 题库卡密，立即开通对应全站或专项题库权益</p>' +
      '    </div>' +
      '    <button type="button" class="qy-pc-btn-ghost" data-pc-tab="activations">查看开通记录</button>' +
      '  </div>' +
      '  <div class="qy-pc-panel__body">' +
      '    <div class="qy-pc-redeem-box">' +
      '      <div style="font-size:14px;font-weight:700;color:#0f766e;">请输入激活码 / 卡密</div>' +
      '      <form id="qy-pc-redeem-form" class="qy-pc-redeem-row">' +
      '        <input id="qy-pc-redeem-input" type="text" class="qy-pc-redeem-input" value="' +
      esc(state.redeemInput) +
      '" placeholder="例如：QY-VIP-2026 或 QY-BANK-8888" autocomplete="off" />' +
      '        <button type="submit" class="qy-pc-btn-primary" style="height:44px;padding:0 24px;">立即兑换激活</button>' +
      '      </form>' +
      (state.redeemErr
        ? '<p style="margin:10px 0 0;font-size:13px;color:#dc2626;font-weight:600;">' + esc(state.redeemErr) + '</p>'
        : '') +
      (state.redeemMsg
        ? '<p style="margin:10px 0 0;font-size:13px;color:#0f766e;font-weight:600;">✓ ' + esc(state.redeemMsg) + '</p>'
        : '') +
      '      <div class="qy-pc-sample-codes">' +
      '        <span>体验测试卡密（点击自动填入）：</span>' +
      '        <button type="button" class="qy-pc-sample-btn" data-pc-sample="QY-VIP-2026">QY-VIP-2026</button>' +
      '        <button type="button" class="qy-pc-sample-btn" data-pc-sample="QY-BANK-8888">QY-BANK-8888</button>' +
      '        <button type="button" class="qy-pc-sample-btn" data-pc-sample="QY-SGCC-2026">QY-SGCC-2026</button>' +
      '      </div>' +
      '    </div>' +
      '    <div style="margin-top:22px;">' +
      '      <div style="font-size:14px;font-weight:700;color:#191c1e;margin-bottom:10px;">最近开通与兑换记录</div>' +
      '      <div class="qy-pc-table-wrap">' +
      '        <table class="qy-pc-table">' +
      '          <thead><tr><th>权益名称</th><th>来源方式</th><th>凭证/卡密</th><th>有效期至</th></tr></thead>' +
      '          <tbody>' +
      recentActs
        .map(function (a) {
          return (
            '<tr><td><strong>' +
            esc(a.title) +
            '</strong></td><td>' +
            esc(a.source) +
            '</td><td class="qy-pc-mono">' +
            esc(a.code) +
            '</td><td>' +
            esc(a.expireAt) +
            '</td></tr>'
          );
        })
        .join('') +
      '          </tbody>' +
      '        </table>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</section>'
    );
  }

  // View 6: 开通记录
  function renderActivationsView(d) {
    var acts = d.activations || [];
    return (
      '<section class="qy-pc-panel">' +
      '  <div class="qy-pc-panel__head">' +
      '    <div>' +
      '      <h1 class="qy-pc-panel__title">开通记录</h1>' +
      '      <p class="qy-pc-panel__sub">完整记录您的会员开通、题库解锁、卡密兑换与金币兑换凭证</p>' +
      '    </div>' +
      '    <button type="button" class="qy-pc-btn-primary" data-pc-tab="redeem">去兑换新卡密</button>' +
      '  </div>' +
      '  <div class="qy-pc-table-wrap">' +
      '    <table class="qy-pc-table">' +
      '      <thead><tr><th>开通权益</th><th>类型</th><th>开通方式</th><th>凭证编号 / 卡密</th><th>开通时间</th><th>有效期</th><th>状态</th></tr></thead>' +
      '      <tbody>' +
      acts
        .map(function (a) {
          return (
            '<tr>' +
            '  <td><strong>' +
            esc(a.title) +
            '</strong></td>' +
            '  <td>' +
            esc(a.category) +
            '</td>' +
            '  <td>' +
            esc(a.source) +
            '</td>' +
            '  <td class="qy-pc-mono">' +
            esc(a.code) +
            '</td>' +
            '  <td class="qy-pc-mono">' +
            esc(fmtDateShort(a.activatedAt)) +
            '</td>' +
            '  <td>' +
            esc(a.expireAt) +
            '</td>' +
            '  <td><span class="qy-pc-status-ok">生效中</span></td>' +
            '</tr>'
          );
        })
        .join('') +
      '      </tbody>' +
      '    </table>' +
      '  </div>' +
      '</section>'
    );
  }

  // Modals for Image 2 Quick Items & Rows
  function renderModal(d) {
    if (!state.activeModal) return '';
    var p = d.profile || {};
    var title = '';
    var body = '';

    if (state.activeModal === 'referral') {
      var refUrl = window.location.origin + '/?ref=' + (p.referralCode || 'QY2026VIP');
      title = '青云推荐官 · 邀请好友赚佣金';
      body =
        '<div style="background:#f5fcfb;border:1px solid #d5eee8;border-radius:14px;padding:18px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;text-align:center;">' +
        '  <div><div style="font-size:12px;color:#6c7a77;">已成功邀请</div><div style="font-size:22px;font-weight:800;color:#0f766e;margin-top:4px;">' +
        (p.referralCount || 4) +
        ' 人</div></div>' +
        '  <div><div style="font-size:12px;color:#6c7a77;">返佣比例</div><div style="font-size:22px;font-weight:800;color:#0f766e;margin-top:4px;">20%</div></div>' +
        '  <div><div style="font-size:12px;color:#6c7a77;">累计可提现佣金</div><div style="font-size:22px;font-weight:800;color:#ea580c;margin-top:4px;">¥' +
        Number(p.walletBalance || 0).toFixed(2) +
        '</div></div>' +
        '</div>' +
        '<div class="qy-pc-field">' +
        '  <label>您的专属推荐链接</label>' +
        '  <div style="display:flex;gap:10px;">' +
        '    <input type="text" readonly value="' +
        esc(refUrl) +
        '" style="flex:1;" />' +
        '    <button type="button" class="qy-pc-btn-primary" data-pc-copy="' +
        esc(refUrl) +
        '">复制链接</button>' +
        '  </div>' +
        '</div>' +
        '<p style="margin:0;font-size:13px;color:#526360;line-height:1.6;">好友通过您的专属链接注册并开通全站 VIP 或真题课程后，订单实付金额的 20% 将自动结算至「我的钱包」，随时可申请提现。</p>';
    } else if (state.activeModal === 'coins') {
      title = '我的金币';
      body =
        '<div style="display:flex;align-items:center;justify-content:space-between;background:#fffbf0;border:1px solid #f7e3b5;border-radius:14px;padding:18px 20px;">' +
        '  <div><div style="font-size:12.5px;color:#92400e;">当前可用青云金币</div><div style="font-size:28px;font-weight:800;color:#d97706;margin-top:2px;">' +
        Number(p.coins || 0).toLocaleString('zh-CN') +
        '</div></div>' +
        '  <button type="button" class="qy-pc-btn-primary" data-pc-checkin="1"' +
        (p.signedInToday ? ' disabled' : '') +
        '>' +
        (p.signedInToday ? '今日已签到 ✓' : '每日签到 +20 金币') +
        '</button>' +
        '</div>' +
        '<div class="qy-pc-table-wrap"><table class="qy-pc-table"><thead><tr><th>金币明细</th><th>时间</th><th style="text-align:right;">变动</th></tr></thead><tbody>' +
        (d.coinLogs || [])
          .map(function (c) {
            var pos = Number(c.delta) >= 0;
            return (
              '<tr><td>' +
              esc(c.title) +
              '</td><td class="qy-pc-mono">' +
              esc(fmtDateShort(c.createdAt)) +
              '</td><td style="text-align:right;font-weight:700;color:' +
              (pos ? '#0f766e' : '#ea580c') +
              ';">' +
              (pos ? '+' : '') +
              c.delta +
              '</td></tr>'
            );
          })
          .join('') +
        '</tbody></table></div>';
    } else if (state.activeModal === 'wallet') {
      title = '我的钱包';
      body =
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px;background:#f5fcfb;border:1px solid #d5eee8;border-radius:14px;padding:18px 20px;">' +
        '  <div><div style="font-size:12.5px;color:#526360;">可提现余额（元）</div><div style="font-size:28px;font-weight:800;color:#0f766e;margin-top:2px;">¥' +
        Number(p.walletBalance || 0).toFixed(2) +
        '</div></div>' +
        '  <form id="qy-pc-withdraw-form" style="display:flex;gap:8px;align-items:center;">' +
        '    <input name="amount" type="number" step="0.01" min="1" max="' +
        Number(p.walletBalance || 0) +
        '" placeholder="输入提现金额" style="width:130px;height:36px;padding:0 10px;border-radius:9px;border:1px solid #cde5df;" />' +
        '    <button type="submit" class="qy-pc-btn-primary">申请提现</button>' +
        '  </form>' +
        '</div>' +
        '<div class="qy-pc-table-wrap"><table class="qy-pc-table"><thead><tr><th>收支说明</th><th>日期</th><th style="text-align:right;">金额</th></tr></thead><tbody>' +
        (d.walletLogs || [])
          .map(function (w) {
            var pos = Number(w.delta) >= 0;
            return (
              '<tr><td>' +
              esc(w.title) +
              '</td><td class="qy-pc-mono">' +
              esc(fmtDateShort(w.createdAt)) +
              '</td><td style="text-align:right;font-weight:700;color:' +
              (pos ? '#0f766e' : '#dc2626') +
              ';">' +
              (pos ? '+¥' : '-¥') +
              Math.abs(Number(w.delta)).toFixed(2) +
              '</td></tr>'
            );
          })
          .join('') +
        '</tbody></table></div>';
    } else if (state.activeModal === 'orders') {
      title = '我的订单';
      body =
        '<div class="qy-pc-table-wrap"><table class="qy-pc-table"><thead><tr><th>订单号 / 商品</th><th>支付方式</th><th>实付</th><th>状态</th></tr></thead><tbody>' +
        (d.orders || [])
          .map(function (o) {
            return (
              '<tr><td><strong>' +
              esc(o.title) +
              '</strong><div class="qy-pc-mono" style="margin-top:3px;">' +
              esc(o.orderNo) +
              ' · ' +
              esc(fmtDateShort(o.createdAt)) +
              '</div></td><td>' +
              esc(o.payMethod) +
              '</td><td style="font-weight:700;">¥' +
              Number(o.amount).toFixed(2) +
              '</td><td><span class="qy-pc-status-ok">已支付</span></td></tr>'
            );
          })
          .join('') +
        '</tbody></table></div>';
    } else if (state.activeModal === 'courses') {
      title = '我的课程与题库';
      var favCourses = Array.isArray(d.favoriteCourses) ? d.favoriteCourses : [];
      body =
        '<div class="qy-pc-card-grid">' +
        (d.courses || [])
          .map(function (c) {
            var isFavCourse = favCourses.some(function (fc) {
              return fc.id === c.id || fc.title === c.title;
            });
            return (
              '<div class="qy-pc-subcard">' +
              '  <div>' +
              '    <div style="font-size:12px;color:#0ea599;font-weight:700;margin-bottom:4px;">' +
              esc(c.tag) +
              '</div>' +
              '    <h4>' +
              esc(c.title) +
              '</h4>' +
              '  </div>' +
              '  <div>' +
              '    <div style="display:flex;justify-content:space-between;font-size:12px;color:#6c7a77;margin-bottom:6px;"><span>已完成 ' +
              c.completedLessons +
              '/' +
              c.totalLessons +
              ' 讲</span><span>' +
              c.progress +
              '%</span></div>' +
              '    <div class="qy-attempt-prog__bar"><div class="qy-attempt-prog__fill" style="width:' +
              c.progress +
              '%"></div></div>' +
              '    <div style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
              '      <button type="button" class="qy-ws-btn" style="padding:5px 11px;font-size:12.5px;' +
              (isFavCourse
                ? 'border-color:#f59e0b;background:#fffbeb;color:#b45309;'
                : '') +
              '" data-pc-fav-course="' +
              esc(c.id) +
              '">' +
              (isFavCourse ? '★ 已收藏' : '☆ 收藏课程') +
              '</button>' +
              '      <a href="' +
              esc(c.href || '/categories') +
              '" class="qy-apply-link">继续学习 →</a>' +
              '    </div>' +
              '  </div>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    } else if (state.activeModal === 'notes') {
      var notes = d.studyNotes || [];
      title = '我的笔记（' + notes.length + ' 篇核心考点速记）';
      body =
        '<div style="display:flex;justify-content:flex-end;">' +
        '  <button type="button" class="qy-pc-btn-primary" data-pc-toggle-note-form="1">' +
        (state.noteFormOpen ? '收起新建表单' : '+ 新建速记笔记') +
        '</button>' +
        '</div>' +
        (state.noteFormOpen
          ? '<form id="qy-pc-note-form" style="background:#f5fcfb;border:1px solid #d5eee8;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:10px;">' +
            '  <div class="qy-pc-form-grid">' +
            '    <div class="qy-pc-field"><label>笔记标题</label><input name="title" type="text" required placeholder="输入核心考点标题" /></div>' +
            '    <div class="qy-pc-field"><label>所属专题</label><input name="category" type="text" placeholder="如：国家电网 / 银行金融" value="核心考点速记" /></div>' +
            '  </div>' +
            '  <div class="qy-pc-field"><label>速记内容</label><textarea name="content" rows="3" required placeholder="记录公式、口诀或易错辨析..."></textarea></div>' +
            '  <div style="text-align:right;"><button type="submit" class="qy-pc-btn-primary">保存笔记</button></div>' +
            '</form>'
          : '') +
        '<div style="display:flex;flex-direction:column;gap:12px;">' +
        notes
          .map(function (n) {
            return (
              '<div class="qy-pc-subcard">' +
              '  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">' +
              '    <div><div style="font-size:12px;color:#0ea599;font-weight:700;margin-bottom:3px;">' +
              esc(n.category) +
              ' · ' +
              esc(fmtDateShort(n.updatedAt)) +
              '</div><h4>' +
              esc(n.title) +
              '</h4></div>' +
              '    <button type="button" class="qy-apply-del" data-pc-del-note="' +
              esc(n.id) +
              '">删除</button>' +
              '  </div>' +
              '  <p>' +
              esc(n.content) +
              '</p>' +
              '</div>'
            );
          })
          .join('') +
        '</div>';
    } else if (state.activeModal === 'coupons') {
      title = '我的优惠券';
      body = (d.coupons || [])
        .map(function (c) {
          return (
            '<div class="qy-pc-coupon-row">' +
            '  <div style="display:flex;align-items:center;gap:16px;">' +
            '    <div class="qy-pc-coupon-val">' +
            esc(c.valueLabel) +
            '</div>' +
            '    <div>' +
            '      <div style="font-size:15px;font-weight:700;color:#191c1e;">' +
            esc(c.title) +
            '</div>' +
            '      <div style="font-size:12.5px;color:#6c7a77;margin-top:3px;">' +
            esc(c.condition) +
            ' · ' +
            esc(c.scope) +
            ' · 有效期至 ' +
            esc(c.expireAt) +
            '</div>' +
            '    </div>' +
            '  </div>' +
            '  <a href="/categories" class="qy-pc-btn-primary" style="height:32px;font-size:12.5px;">立即使用</a>' +
            '</div>'
          );
        })
        .join('');
    } else if (state.activeModal === 'contact') {
      title = '联系我们 · 在线客服';
      body =
        '<div style="background:#f5fcfb;border:1px solid #d5eee8;border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:12px;">' +
        '  <div style="font-size:15px;font-weight:700;color:#191c1e;">人工客服服务时间：每日 09:00 - 21:00</div>' +
        '  <div style="font-size:13.5px;color:#526360;display:flex;align-items:center;justify-content:space-between;gap:12px;"><span>官方专属助教微信号：<strong>QingYunEdu_VIP</strong></span><button type="button" class="qy-pc-btn-ghost" data-pc-copy="QingYunEdu_VIP">复制微信号</button></div>' +
        '  <div style="font-size:13.5px;color:#526360;display:flex;align-items:center;justify-content:space-between;gap:12px;"><span>官方支持邮箱：<strong>support@qingyunedu.com</strong></span><button type="button" class="qy-pc-btn-ghost" data-pc-copy="support@qingyunedu.com">复制邮箱</button></div>' +
        '</div>' +
        '<p style="margin:0;font-size:13px;color:#6c7a77;line-height:1.6;">关于题库卡密激活、会员续费、发票开具或央国企备考选岗规划问题，添加助教微信即可 1 对 1 快速响应。</p>';
    } else if (state.activeModal === 'feedback') {
      title = '意见反馈';
      body =
        '<form id="qy-pc-feedback-form" style="display:flex;flex-direction:column;gap:14px;">' +
        '  <div class="qy-pc-field">' +
        '    <label>反馈类型</label>' +
        '    <select name="category"><option value="功能建议">功能建议</option><option value="题目纠错">题目纠错</option><option value="选岗数据补充">选岗数据补充</option><option value="权益与订单问题">权益与订单问题</option></select>' +
        '  </div>' +
        '  <div class="qy-pc-field">' +
        '    <label>详细描述</label>' +
        '    <textarea name="content" rows="4" required placeholder="请描述您遇到的问题或希望优化的功能，我们会第一时间处理..."></textarea>' +
        '  </div>' +
        '  <div class="qy-pc-field">' +
        '    <label>联系方式（选填）</label>' +
        '    <input name="contact" type="text" placeholder="微信号 / 手机号 / 邮箱，方便回访进展" />' +
        '  </div>' +
        '  <div style="display:flex;justify-content:flex-end;gap:10px;">' +
        '    <button type="button" class="qy-pc-btn-ghost" data-pc-close-modal="1">取消</button>' +
        '    <button type="submit" class="qy-pc-btn-primary">提交反馈</button>' +
        '  </div>' +
        '</form>';
    }

    return (
      '<div class="qy-pc-modal-bg" data-pc-modal-bg="1">' +
      '  <div class="qy-pc-modal" role="dialog" aria-modal="true" aria-label="' +
      esc(title) +
      '">' +
      '    <div class="qy-pc-modal__head">' +
      '      <h3>' +
      esc(title) +
      '</h3>' +
      '      <button type="button" class="qy-pc-modal__close" data-pc-close-modal="1" aria-label="关闭">×</button>' +
      '    </div>' +
      '    <div class="qy-pc-modal__body">' +
      body +
      '</div>' +
      '  </div>' +
      '</div>'
    );
  }

  function render() {
    if (state.loading) {
      root.innerHTML =
        '<div style="padding:72px 24px;text-align:center;color:#6c7a77;font-size:14px;">正在加载个人中心...</div>';
      return;
    }
    var d = state.data || { profile: {}, stats: {} };
    var mainHtml = '';
    if (state.activeTab === 'messages') mainHtml = renderMessagesView(d);
    else if (state.activeTab === 'settings') mainHtml = renderSettingsView(d);
    else if (state.activeTab === 'applications') mainHtml = renderApplicationsView(d);
    else if (state.activeTab === 'attempts') mainHtml = renderAttemptsView(d);
    else if (state.activeTab === 'redeem') mainHtml = renderRedeemView(d);
    else if (state.activeTab === 'activations') mainHtml = renderActivationsView(d);
    else mainHtml = renderOverview(d);

    root.innerHTML =
      '<div class="qy-pc-layout">' +
      renderSidebar(d) +
      '  <div class="qy-pc-content">' +
      mainHtml +
      '  </div>' +
      '</div>' +
      renderModal(d);

    bindEvents();
  }

  function bindEvents() {
    var tabBtns = root.querySelectorAll('[data-pc-tab]');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function () {
        setTab(this.getAttribute('data-pc-tab'));
      });
    }

    var goBtns = root.querySelectorAll('[data-pc-go]');
    for (var g = 0; g < goBtns.length; g++) {
      goBtns[g].addEventListener('click', function () {
        window.location.href = this.getAttribute('data-pc-go');
      });
    }

    var modalBtns = root.querySelectorAll('[data-pc-modal]');
    for (var m = 0; m < modalBtns.length; m++) {
      modalBtns[m].addEventListener('click', function () {
        state.activeModal = this.getAttribute('data-pc-modal');
        state.noteFormOpen = false;
        render();
      });
    }

    var closeBtns = root.querySelectorAll('[data-pc-close-modal="1"]');
    for (var c = 0; c < closeBtns.length; c++) {
      closeBtns[c].addEventListener('click', function () {
        state.activeModal = null;
        render();
      });
    }

    var modalBg = root.querySelector('[data-pc-modal-bg="1"]');
    if (modalBg) {
      modalBg.addEventListener('click', function (ev) {
        if (ev.target === modalBg) {
          state.activeModal = null;
          render();
        }
      });
    }

    var copyBtns = root.querySelectorAll('[data-pc-copy]');
    for (var cp = 0; cp < copyBtns.length; cp++) {
      copyBtns[cp].addEventListener('click', function () {
        copyText(this.getAttribute('data-pc-copy'), '已复制到剪贴板');
      });
    }

    // Mark single message read
    var readBtns = root.querySelectorAll('[data-pc-read-msg]');
    for (var r = 0; r < readBtns.length; r++) {
      readBtns[r].addEventListener('click', function () {
        var id = this.getAttribute('data-pc-read-msg');
        fetch('/api/user/messages/read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: id }),
        }).then(function () {
          fetchHub();
        });
      });
    }

    var readAllBtn = root.querySelector('[data-pc-read-all="1"]');
    if (readAllBtn) {
      readAllBtn.addEventListener('click', function () {
        fetch('/api/user/messages/read', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ all: true }),
        }).then(function () {
          showToast('全部消息已标为已读');
          fetchHub();
        });
      });
    }

    // Save account settings
    var settingsForm = root.querySelector('#qy-pc-settings-form');
    if (settingsForm) {
      settingsForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(settingsForm);
        state.savingProfile = true;
        render();
        fetch('/api/user/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nickname: fd.get('nickname'),
            graduationYear: fd.get('graduationYear'),
            phone: fd.get('phone'),
            email: fd.get('email'),
            targetDirection: fd.get('targetDirection'),
            bio: fd.get('bio'),
            notifyExam: settingsForm.querySelector('[name="notifyExam"]').checked,
            notifyJob: settingsForm.querySelector('[name="notifyJob"]').checked,
            notifySystem: settingsForm.querySelector('[name="notifySystem"]').checked,
          }),
        })
          .then(function (res) {
            return res.json();
          })
          .then(function () {
            state.savingProfile = false;
            showToast('账户设置已保存');
            fetchHub();
          })
          .catch(function () {
            state.savingProfile = false;
            showToast('保存失败，请稍后重试');
            render();
          });
      });
    }

    // Redeem card-key form & sample codes
    var sampleBtns = root.querySelectorAll('[data-pc-sample]');
    for (var s = 0; s < sampleBtns.length; s++) {
      sampleBtns[s].addEventListener('click', function () {
        state.redeemInput = this.getAttribute('data-pc-sample');
        state.redeemErr = '';
        var inp = root.querySelector('#qy-pc-redeem-input');
        if (inp) inp.value = state.redeemInput;
      });
    }

    var redeemForm = root.querySelector('#qy-pc-redeem-form');
    if (redeemForm) {
      redeemForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var inp = root.querySelector('#qy-pc-redeem-input');
        var code = inp ? inp.value.trim() : '';
        state.redeemInput = code;
        state.redeemErr = '';
        state.redeemMsg = '';
        fetch('/api/user/redeem-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: code }),
        })
          .then(function (res) {
            return res.json().then(function (json) {
              return { ok: res.ok, json: json };
            });
          })
          .then(function (out) {
            if (!out.ok || !out.json.ok) {
              state.redeemErr = (out.json && out.json.error && out.json.error.message) || '兑换失败';
              render();
              return;
            }
            state.redeemInput = '';
            state.redeemMsg = '兑换成功！已开通「' + out.json.data.title + '」';
            showToast('卡密激活成功，权益已实时生效');
            fetchHub();
          })
          .catch(function () {
            state.redeemErr = '网络异常，请稍后重试';
            render();
          });
      });
    }

    // Daily check-in
    var checkinBtn = root.querySelector('[data-pc-checkin="1"]');
    if (checkinBtn) {
      checkinBtn.addEventListener('click', function () {
        fetch('/api/user/checkin', { method: 'POST' })
          .then(function (r) {
            return r.json();
          })
          .then(function (json) {
            showToast(json.already ? '今日已签到过啦' : '签到成功！获得 +20 青云金币');
            fetchHub();
          });
      });
    }

    // Wallet withdraw
    var withdrawForm = root.querySelector('#qy-pc-withdraw-form');
    if (withdrawForm) {
      withdrawForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var amount = Number(new FormData(withdrawForm).get('amount'));
        fetch('/api/user/wallet/withdraw', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount: amount }),
        })
          .then(function (r) {
            return r.json().then(function (j) {
              return { ok: r.ok, json: j };
            });
          })
          .then(function (out) {
            if (!out.ok || !out.json.ok) {
              showToast((out.json && out.json.error && out.json.error.message) || '提现失败');
              return;
            }
            showToast('提现申请已提交，预计 1-2 个工作日到账');
            fetchHub();
          });
      });
    }

    // Course favorite toggle inside My Courses modal
    var favCourseBtns = root.querySelectorAll('[data-pc-fav-course]');
    for (var fcIdx = 0; fcIdx < favCourseBtns.length; fcIdx++) {
      favCourseBtns[fcIdx].addEventListener('click', function () {
        var cid = this.getAttribute('data-pc-fav-course');
        var list = (state.hub && state.hub.courses) || [];
        var target = null;
        for (var k = 0; k < list.length; k++) {
          if (list[k].id === cid) {
            target = list[k];
            break;
          }
        }
        if (!target) return;
        fetch('/api/user/favorites/courses/toggle', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseId: target.id,
            title: target.title,
            tag: target.tag,
            href: target.href,
            totalLessons: target.totalLessons,
            completedLessons: target.completedLessons,
            progress: target.progress,
          }),
        })
          .then(function (r) {
            return r.json();
          })
          .then(function (res) {
            if (res && res.ok) {
              showToast(res.favorited ? '已收藏该课程到「我的收藏」' : '已取消收藏该课程');
              fetchHub();
            }
          });
      });
    }

    // Notes create & delete
    var toggleNoteBtn = root.querySelector('[data-pc-toggle-note-form="1"]');
    if (toggleNoteBtn) {
      toggleNoteBtn.addEventListener('click', function () {
        state.noteFormOpen = !state.noteFormOpen;
        render();
      });
    }

    var noteForm = root.querySelector('#qy-pc-note-form');
    if (noteForm) {
      noteForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(noteForm);
        fetch('/api/user/study-notes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: fd.get('title'),
            category: fd.get('category'),
            content: fd.get('content'),
          }),
        })
          .then(function (r) {
            return r.json();
          })
          .then(function () {
            state.noteFormOpen = false;
            showToast('速记笔记已保存');
            fetchHub();
          });
      });
    }

    var delNoteBtns = root.querySelectorAll('[data-pc-del-note]');
    for (var dn = 0; dn < delNoteBtns.length; dn++) {
      delNoteBtns[dn].addEventListener('click', function () {
        var id = this.getAttribute('data-pc-del-note');
        fetch('/api/user/study-notes/' + encodeURIComponent(id), { method: 'DELETE' }).then(function () {
          showToast('已删除该条笔记');
          fetchHub();
        });
      });
    }

    // Feedback form
    var fbForm = root.querySelector('#qy-pc-feedback-form');
    if (fbForm) {
      fbForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var fd = new FormData(fbForm);
        fetch('/api/user/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category: fd.get('category'),
            content: fd.get('content'),
            contact: fd.get('contact'),
          }),
        })
          .then(function (r) {
            return r.json();
          })
          .then(function () {
            state.activeModal = null;
            showToast('感谢您的反馈！我们已收到并将尽快跟进');
            render();
          });
      });
    }
  }

  render();
  fetchHub();
})();
