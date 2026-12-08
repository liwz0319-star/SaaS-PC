(function () {
  if (typeof window === 'undefined' || window.__QY_EXAM_CENTER_LOADED__) return;
  window.__QY_EXAM_CENTER_LOADED__ = true;

  var HISTORY_KEY = 'qy_exam_history_v1';
  var PROCTOR_CAM_SRC = '/assets/proctor-cam.jpg';

  var DEFAULT_CONFIG = {
    candidateName: '青云考生',
    ticketNo: 'EXAM2026',
    password: '••••••••',
    single: { count: 60, score: 1 },
    multi: { count: 10, score: 2 },
    judge: { count: 10, score: 1 },
    essay: { count: 1, score: 10 },
    fill: { count: 0, score: 1 },
    durationMinutes: 45,
    passScore: 60,
    showAnswerAfter: false,
  };

  var PRESETS = {
    standard: {
      label: '标准卷(100分)',
      single: { count: 60, score: 1 },
      multi: { count: 10, score: 2 },
      judge: { count: 10, score: 1 },
      essay: { count: 1, score: 10 },
      fill: { count: 0, score: 1 },
      durationMinutes: 45,
      passScore: 60,
    },
    quick: {
      label: '极速卷(30题)',
      single: { count: 18, score: 3 },
      multi: { count: 5, score: 4 },
      judge: { count: 6, score: 2 },
      essay: { count: 1, score: 14 },
      fill: { count: 0, score: 2 },
      durationMinutes: 20,
      passScore: 60,
    },
  };

  var TYPE_DEFS = [
    { key: 'single', label: '单选题', baseStock: 13117, max: 100 },
    { key: 'multi', label: '多选题', baseStock: 3040, max: 50 },
    { key: 'judge', label: '判断题', baseStock: 2564, max: 50 },
    { key: 'essay', label: '问答题', baseStock: 527, max: 10 },
    { key: 'fill', label: '填空题', baseStock: 1064, max: 30 },
  ];

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  // Icons (inline SVG with explicit dimensions)
  var ICON_BOOK =
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
  var ICON_USER =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  var ICON_EYE =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
  var ICON_EYE_OFF =
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
  var ICON_CAM =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>';
  var ICON_SHIELD =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>';
  var ICON_CALC =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="8" y2="10.01"/><line x1="12" y1="10" x2="12" y2="10.01"/><line x1="16" y1="10" x2="16" y2="10.01"/><line x1="8" y1="14" x2="8" y2="14.01"/><line x1="12" y1="14" x2="12" y2="14.01"/><line x1="16" y1="14" x2="16" y2="14.01"/><line x1="8" y1="18" x2="8" y2="18.01"/><line x1="12" y1="18" x2="16" y2="18"/></svg>';
  var ICON_FLAG =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>';

  var rootEl = null;
  var prevBodyOverflow = '';
  var tickTimer = null;
  var keyHandler = null;
  var ctx = null;

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatHms(totalSeconds) {
    var s = Math.max(0, Math.floor(totalSeconds));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    return pad2(h) + ':' + pad2(m) + ':' + pad2(sec);
  }

  function formatNowClock() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function formatTimestamp(ts) {
    var d = new Date(ts);
    return (
      d.getFullYear() +
      '-' +
      pad2(d.getMonth() + 1) +
      '-' +
      pad2(d.getDate()) +
      ' ' +
      pad2(d.getHours()) +
      ':' +
      pad2(d.getMinutes())
    );
  }

  function formatDurationText(seconds) {
    var s = Math.max(1, Math.floor(seconds || 0));
    var m = Math.floor(s / 60);
    var rem = s % 60;
    if (m <= 0) return rem + ' 秒';
    return m + ' 分 ' + rem + ' 秒';
  }

  function buildScopesForEnterprise(name) {
    var ent = name || '青云求职';
    return [
      { id: 'sc-1', name: ent + '-企业文化与专业知识刷题（2026版）', count: 90 },
      { id: 'sc-2', name: ent + '专属时政与行业热点', count: 100 },
      { id: 'sc-3', name: '行测-言语理解与病句解析', count: 90 },
      { id: 'sc-4', name: '行测-逻辑判断与思维策略', count: 90 },
      { id: 'sc-5', name: ent + '-核心理念与企业发展史', count: 84 },
      { id: 'sc-6', name: '综合行测（EPI数量关系与资料分析）', count: 2818 },
      { id: 'sc-7', name: '经济金融与财会专业知识精编', count: 1102 },
      { id: 'sc-8', name: ent + '历年校招笔试真题汇编', count: 640 },
    ];
  }

  function loadHistory() {
    try {
      var raw = window.localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHistoryRecord(record) {
    try {
      var list = loadHistory();
      list.unshift(record);
      if (list.length > 20) list = list.slice(0, 20);
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    } catch (e) {
      // ignore storage quota issues
    }
  }

  function clearTimer() {
    if (tickTimer) {
      window.clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  function isAnswered(val) {
    if (Array.isArray(val)) return val.length > 0;
    if (typeof val === 'string') return val.trim().length > 0;
    return false;
  }

  function normalizeText(str) {
    return String(str || '')
      .trim()
      .toLowerCase()
      .replace(/[%％\s，,。\.]/g, '');
  }

  function evaluateQuestion(q, userVal) {
    if (!isAnswered(userVal)) {
      return { status: 'empty', earned: 0, gradable: q.type !== 'essay' };
    }
    if (q.type === 'essay') {
      return { status: 'pending', earned: 0, gradable: false };
    }
    if (q.type === 'single' || q.type === 'judge' || q.type === 'shared') {
      var ok = String(userVal) === String(q.answer);
      return { status: ok ? 'ok' : 'wrong', earned: ok ? q.score : 0, gradable: true };
    }
    if (q.type === 'multi') {
      var ansArr = Array.isArray(q.answer) ? q.answer.slice().sort() : [String(q.answer)];
      var usrArr = Array.isArray(userVal) ? userVal.slice().sort() : [];
      var same =
        ansArr.length === usrArr.length &&
        ansArr.every(function (v, idx) {
          return v === usrArr[idx];
        });
      return { status: same ? 'ok' : 'wrong', earned: same ? q.score : 0, gradable: true };
    }
    if (q.type === 'fill') {
      var normUser = normalizeText(userVal);
      var kws = Array.isArray(q.keywords) && q.keywords.length ? q.keywords : [q.answer];
      var matched = kws.some(function (kw) {
        var n = normalizeText(kw);
        return n && (normUser === n || normUser.indexOf(n) !== -1);
      });
      return { status: matched ? 'ok' : 'wrong', earned: matched ? q.score : 0, gradable: true };
    }
    return { status: 'empty', earned: 0, gradable: true };
  }

  function formatAnswerDisplay(q, val) {
    if (!isAnswered(val)) return '未作答';
    if (q.type === 'judge') {
      if (val === 'A') return 'A. 正确';
      if (val === 'B') return 'B. 错误';
    }
    if (Array.isArray(val)) return val.join('、');
    return String(val);
  }

  function formatStandardAnswer(q) {
    if (q.type === 'judge') {
      return q.answer === 'A' ? 'A（正确）' : 'B（错误）';
    }
    if (Array.isArray(q.answer)) return q.answer.join('、');
    return String(q.answer || '');
  }

  function computeTotals(cfg) {
    var totalQ = 0;
    var totalScore = 0;
    for (var i = 0; i < TYPE_DEFS.length; i++) {
      var k = TYPE_DEFS[i].key;
      var c = Math.max(0, parseInt(cfg[k].count, 10) || 0);
      var s = Math.max(0, Number(cfg[k].score) || 0);
      totalQ += c;
      totalScore += c * s;
    }
    totalScore = Math.round(totalScore * 100) / 100;
    return { totalQ: totalQ, totalScore: totalScore };
  }

  function evaluatePaper(paper, answers) {
    var earnedScore = 0;
    var gradableScore = 0;
    var gradableCount = 0;
    var correctCount = 0;
    var pendingCount = 0;
    var emptyCount = 0;
    var answeredCount = 0;
    var results = [];

    for (var i = 0; i < paper.questions.length; i++) {
      var q = paper.questions[i];
      var u = answers[i];
      if (isAnswered(u)) answeredCount++;
      else emptyCount++;

      var ev = evaluateQuestion(q, u);
      results.push(ev);

      if (ev.gradable) {
        gradableScore += Number(q.score) || 0;
        gradableCount++;
        if (ev.status === 'ok') {
          correctCount++;
          earnedScore += Number(ev.earned) || 0;
        }
      } else {
        pendingCount++;
      }
    }

    earnedScore = Math.round(earnedScore * 100) / 100;
    gradableScore = Math.round(gradableScore * 100) / 100;
    var accuracy = gradableCount > 0 ? Math.round((correctCount / gradableCount) * 100) : 0;

    return {
      earnedScore: earnedScore,
      gradableScore: gradableScore,
      gradableCount: gradableCount,
      correctCount: correctCount,
      pendingCount: pendingCount,
      emptyCount: emptyCount,
      answeredCount: answeredCount,
      totalQuestions: paper.questions.length,
      totalScore: paper.totalScore,
      accuracy: accuracy,
      passed: earnedScore >= paper.passScore,
      results: results,
    };
  }

  function renderCandidateTopLeft(cfg) {
    return (
      '<div class="qy-ec-cand-badge">' +
      '  <div class="qy-ec-cand-avatar">' +
      ICON_USER +
      '</div>' +
      '  <div class="qy-ec-cand-meta">' +
      '    <span class="qy-ec-cand-role">考生</span>' +
      '    <span class="qy-ec-cand-name">' +
      escHtml(cfg.candidateName || '青云考生') +
      '</span>' +
      '    <span class="qy-ec-cand-ticket">准考证号 ' +
      escHtml(cfg.ticketNo || 'EXAM2026') +
      '</span>' +
      '  </div>' +
      '</div>'
    );
  }

  function getSelectedScopeRatio() {
    if (!ctx || !ctx.scopes.length) return 1;
    return Math.max(0.12, ctx.selectedScopeIds.length / ctx.scopes.length);
  }

  /* ==========================================================================
     STAGE 1: Setup & Candidate Login
     ========================================================================== */
  function renderSetup() {
    clearTimer();
    var cfg = ctx.config;
    var totals = computeTotals(cfg);
    var ratio = getSelectedScopeRatio();
    var allSelected = ctx.selectedScopeIds.length === ctx.scopes.length;
    var historyCount = loadHistory().length;

    var scopeRowsHtml =
      '<label class="qy-ec-scope-row qy-ec-scope-row--all">' +
      '  <span class="qy-ec-scope-left">' +
      '    <input type="checkbox" data-ec-scope-all ' +
      (allSelected ? 'checked' : '') +
      ' />' +
      '    <span class="qy-ec-scope-name">全选范围</span>' +
      '  </span>' +
      '  <span class="qy-ec-scope-count">' +
      ctx.selectedScopeIds.length +
      ' / ' +
      ctx.scopes.length +
      ' 项</span>' +
      '</label>';

    for (var s = 0; s < ctx.scopes.length; s++) {
      var sc = ctx.scopes[s];
      var checked = ctx.selectedScopeIds.indexOf(sc.id) !== -1;
      scopeRowsHtml +=
        '<label class="qy-ec-scope-row">' +
        '  <span class="qy-ec-scope-left">' +
        '    <input type="checkbox" data-ec-scope-id="' +
        escHtml(sc.id) +
        '" ' +
        (checked ? 'checked' : '') +
        ' />' +
        '    <span class="qy-ec-scope-name">' +
        escHtml(sc.name) +
        '</span>' +
        '  </span>' +
        '  <span class="qy-ec-scope-count">' +
        sc.count +
        ' 道题</span>' +
        '</label>';
    }

    var typeItemsHtml = '';
    for (var i = 0; i < TYPE_DEFS.length; i++) {
      var td = TYPE_DEFS[i];
      var stock = Math.max(10, Math.round(td.baseStock * ratio));
      typeItemsHtml +=
        '<div class="qy-ec-type-item">' +
        '  <div class="qy-ec-type-meta">' +
        '    <div class="qy-ec-type-name">' +
        td.label +
        '</div>' +
        '    <div class="qy-ec-type-stock">库存 ' +
        stock +
        ' 题</div>' +
        '  </div>' +
        '  <div class="qy-ec-type-controls">' +
        '    <label class="qy-ec-inline-num">题数' +
        '      <input type="number" min="0" max="' +
        td.max +
        '" step="1" class="qy-ec-num-box" data-ec-type-count="' +
        td.key +
        '" value="' +
        cfg[td.key].count +
        '" />' +
        '    </label>' +
        '    <label class="qy-ec-inline-num">分值' +
        '      <input type="number" min="0.5" max="50" step="0.5" class="qy-ec-num-box" data-ec-type-score="' +
        td.key +
        '" value="' +
        Number(cfg[td.key].score).toFixed(2) +
        '" />' +
        '    </label>' +
        '  </div>' +
        '</div>';
    }

    rootEl.innerHTML =
      '<div class="qy-ec-topbar">' +
      '  <div class="qy-ec-topbar__left">' +
      '    <span class="qy-ec-brand">' +
      ICON_BOOK +
      ' 模拟考场</span>' +
      '  </div>' +
      '  <div class="qy-ec-topbar__right">' +
      '    <button type="button" class="qy-ec-top-back" data-ec-close>← 返回题库</button>' +
      '  </div>' +
      '</div>' +
      '<div class="qy-ec-scroll">' +
      '  <div class="qy-ec-setup-shell">' +
      '    <aside class="qy-ec-login-col">' +
      '      <h2 class="qy-ec-login-title">考生登录</h2>' +
      '      <p class="qy-ec-login-sub">当前账号：<span data-ec-cand-echo>' +
      escHtml(cfg.candidateName) +
      '</span></p>' +
      '      <div class="qy-ec-field">' +
      '        <label for="qy-ec-name">考生姓名</label>' +
      '        <input id="qy-ec-name" type="text" class="qy-ec-input" data-ec-field="candidateName" value="' +
      escHtml(cfg.candidateName) +
      '" placeholder="请输入考生姓名" />' +
      '      </div>' +
      '      <div class="qy-ec-field">' +
      '        <label for="qy-ec-ticket">准考证号</label>' +
      '        <input id="qy-ec-ticket" type="text" class="qy-ec-input" data-ec-field="ticketNo" value="' +
      escHtml(cfg.ticketNo) +
      '" placeholder="例如 EXAM2026" />' +
      '      </div>' +
      '      <div class="qy-ec-field">' +
      '        <label for="qy-ec-pass">考试密码</label>' +
      '        <div class="qy-ec-input-wrap">' +
      '          <input id="qy-ec-pass" type="' +
      (ctx.showPassword ? 'text' : 'password') +
      '" class="qy-ec-input" style="padding-right:38px;" data-ec-field="password" value="' +
      escHtml(cfg.password) +
      '" />' +
      '          <button type="button" class="qy-ec-eye-btn" data-ec-toggle-pw aria-label="切换密码显示">' +
      (ctx.showPassword ? ICON_EYE_OFF : ICON_EYE) +
      '</button>' +
      '        </div>' +
      '      </div>' +
      '      <p class="qy-ec-login-hint">准考证号和考试密码仅用于模拟体验，可任意填写，无需输入真实证件信息。</p>' +
      '      <p class="qy-ec-plan-line" data-ec-plan-line>计划 ' +
      totals.totalQ +
      ' 题 · ' +
      totals.totalScore +
      ' 分 · ' +
      cfg.durationMinutes +
      ' 分钟，及格线 ' +
      cfg.passScore +
      ' 分。</p>' +
      '      <div class="qy-ec-login-actions">' +
      '        <button type="button" class="qy-ec-btn-primary" data-ec-go-confirm ' +
      (totals.totalQ <= 0 ? 'disabled' : '') +
      '>进入模拟考场</button>' +
      '        <button type="button" class="qy-ec-btn-outline" data-ec-reset>恢复默认值</button>' +
      '      </div>' +
      '      <div>' +
      '        <button type="button" class="qy-ec-link-btn" data-ec-open-history>历史考试记录' +
      (historyCount > 0 ? '（' + historyCount + '）' : '') +
      '</button>' +
      '      </div>' +
      '    </aside>' +
      '    <section class="qy-ec-config-col">' +
      '      <div class="qy-ec-kicker">考试信息</div>' +
      '      <h1 class="qy-ec-exam-title">' +
      escHtml(ctx.examTitle) +
      '</h1>' +
      '      <p class="qy-ec-exam-sub">请核对考试安排，并阅读考前须知。</p>' +
      '      <div class="qy-ec-config-grid">' +
      '        <div>' +
      '          <h3 class="qy-ec-sec-label">选择考试范围</h3>' +
      '          <p class="qy-ec-sec-desc">可多选章节分类或历年真题，系统将从已选范围中随机抽题。</p>' +
      '          <div class="qy-ec-scope-box">' +
      '            <div class="qy-ec-scope-head">' +
      '              <span>已选 ' +
      ctx.selectedScopeIds.length +
      ' 个范围</span>' +
      '              <button type="button" class="qy-ec-link-btn" data-ec-toggle-scope>' +
      (ctx.scopeCollapsed ? '展开' : '收起') +
      '</button>' +
      '            </div>' +
      '            <div class="qy-ec-scope-list ' +
      (ctx.scopeCollapsed ? 'qy-collapsed' : '') +
      '">' +
      scopeRowsHtml +
      '            </div>' +
      '          </div>' +
      '          <div class="qy-ec-notice-block">' +
      '            <h3 class="qy-ec-sec-label">考前须知</h3>' +
      '            <ul class="qy-ec-notice-list">' +
      '              <li>进入考场后，请以页面显示的实际题量与题型为准。</li>' +
      '              <li>答题进度保存在当前账号与题库的独立空间，交卷后自动同步掌握度。</li>' +
      '              <li>交卷前可通过右侧答题卡检查未答题并标记需要回看的题目。</li>' +
      '            </ul>' +
      '          </div>' +
      '        </div>' +
      '        <div>' +
      '          <div class="qy-ec-totals-bar">' +
      '            <div class="qy-ec-totals-metrics" data-ec-totals>' +
      '              <span>总题数 <strong>' +
      totals.totalQ +
      '</strong> 题</span>' +
      '              <span>总分 <strong>' +
      totals.totalScore +
      '</strong> 分</span>' +
      '            </div>' +
      '            <div class="qy-ec-preset-pills">' +
      '              <button type="button" class="qy-ec-preset-chip ' +
      (ctx.activePreset === 'standard' ? 'qy-active' : '') +
      '" data-ec-preset="standard">标准卷</button>' +
      '              <button type="button" class="qy-ec-preset-chip ' +
      (ctx.activePreset === 'quick' ? 'qy-active' : '') +
      '" data-ec-preset="quick">极速卷</button>' +
      '            </div>' +
      '          </div>' +
      '          <h3 class="qy-ec-sec-label">题型设置</h3>' +
      '          <p class="qy-ec-sec-desc">可为每类题型设置题数和每题分值，题数以所选范围的库存为准。</p>' +
      '          <div class="qy-ec-type-list">' +
      typeItemsHtml +
      '          </div>' +
      '          <div style="margin-top:18px;">' +
      '            <h3 class="qy-ec-sec-label">考试设置</h3>' +
      '            <div class="qy-ec-settings-row">' +
      '              <div class="qy-ec-stepper-group">' +
      '                <span class="qy-ec-stepper-label">考试时间（分钟）</span>' +
      '                <div class="qy-ec-stepper">' +
      '                  <button type="button" data-ec-step="durationMinutes:-5">−</button>' +
      '                  <input type="number" min="5" max="180" data-ec-setting="durationMinutes" value="' +
      cfg.durationMinutes +
      '" />' +
      '                  <button type="button" data-ec-step="durationMinutes:5">+</button>' +
      '                </div>' +
      '              </div>' +
      '              <div class="qy-ec-stepper-group">' +
      '                <span class="qy-ec-stepper-label">及格分数</span>' +
      '                <div class="qy-ec-stepper">' +
      '                  <button type="button" data-ec-step="passScore:-5">−</button>' +
      '                  <input type="number" min="1" max="500" data-ec-setting="passScore" value="' +
      Number(cfg.passScore).toFixed(2) +
      '" />' +
      '                  <button type="button" data-ec-step="passScore:5">+</button>' +
      '                </div>' +
      '              </div>' +
      '              <div class="qy-ec-stepper-group">' +
      '                <span class="qy-ec-stepper-label">答题后显示答案</span>' +
      '                <button type="button" role="switch" class="qy-ec-switch" aria-checked="' +
      (cfg.showAnswerAfter ? 'true' : 'false') +
      '" data-ec-toggle-instant aria-label="答题后显示答案"></button>' +
      '              </div>' +
      '            </div>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '    </section>' +
      '  </div>' +
      '</div>';

    bindSetupEvents();
  }

  function updateSetupLiveNumbers() {
    if (!rootEl) return;
    var cfg = ctx.config;
    var totals = computeTotals(cfg);
    var totalsEl = rootEl.querySelector('[data-ec-totals]');
    if (totalsEl) {
      totalsEl.innerHTML =
        '<span>总题数 <strong>' +
        totals.totalQ +
        '</strong> 题</span>' +
        '<span>总分 <strong>' +
        totals.totalScore +
        '</strong> 分</span>';
    }
    var planEl = rootEl.querySelector('[data-ec-plan-line]');
    if (planEl) {
      planEl.textContent =
        '计划 ' +
        totals.totalQ +
        ' 题 · ' +
        totals.totalScore +
        ' 分 · ' +
        cfg.durationMinutes +
        ' 分钟，及格线 ' +
        cfg.passScore +
        ' 分。';
    }
    var enterBtn = rootEl.querySelector('[data-ec-go-confirm]');
    if (enterBtn) {
      enterBtn.disabled = totals.totalQ <= 0;
    }
    var echoEl = rootEl.querySelector('[data-ec-cand-echo]');
    if (echoEl) {
      echoEl.textContent = cfg.candidateName || '青云考生';
    }
  }

  function bindSetupEvents() {
    var closeBtn = rootEl.querySelector('[data-ec-close]');
    if (closeBtn) closeBtn.addEventListener('click', closeExamCenter);

    var pwBtn = rootEl.querySelector('[data-ec-toggle-pw]');
    if (pwBtn) {
      pwBtn.addEventListener('click', function () {
        ctx.showPassword = !ctx.showPassword;
        renderSetup();
      });
    }

    var textInputs = rootEl.querySelectorAll('[data-ec-field]');
    for (var i = 0; i < textInputs.length; i++) {
      textInputs[i].addEventListener('input', function (e) {
        var key = e.target.getAttribute('data-ec-field');
        ctx.config[key] = e.target.value;
        updateSetupLiveNumbers();
      });
    }

    var scopeToggle = rootEl.querySelector('[data-ec-toggle-scope]');
    if (scopeToggle) {
      scopeToggle.addEventListener('click', function () {
        ctx.scopeCollapsed = !ctx.scopeCollapsed;
        renderSetup();
      });
    }

    var scopeAll = rootEl.querySelector('[data-ec-scope-all]');
    if (scopeAll) {
      scopeAll.addEventListener('change', function (e) {
        if (e.target.checked) {
          ctx.selectedScopeIds = ctx.scopes.map(function (s) {
            return s.id;
          });
        } else {
          ctx.selectedScopeIds = [ctx.scopes[0].id];
        }
        renderSetup();
      });
    }

    var scopeChecks = rootEl.querySelectorAll('[data-ec-scope-id]');
    for (var s = 0; s < scopeChecks.length; s++) {
      scopeChecks[s].addEventListener('change', function (e) {
        var id = e.target.getAttribute('data-ec-scope-id');
        if (e.target.checked) {
          if (ctx.selectedScopeIds.indexOf(id) === -1) ctx.selectedScopeIds.push(id);
        } else {
          if (ctx.selectedScopeIds.length > 1) {
            ctx.selectedScopeIds = ctx.selectedScopeIds.filter(function (x) {
              return x !== id;
            });
          }
        }
        renderSetup();
      });
    }

    var presetBtns = rootEl.querySelectorAll('[data-ec-preset]');
    for (var p = 0; p < presetBtns.length; p++) {
      presetBtns[p].addEventListener('click', function (e) {
        var key = e.currentTarget.getAttribute('data-ec-preset');
        var pr = PRESETS[key];
        if (!pr) return;
        ctx.activePreset = key;
        for (var k = 0; k < TYPE_DEFS.length; k++) {
          var tk = TYPE_DEFS[k].key;
          ctx.config[tk] = { count: pr[tk].count, score: pr[tk].score };
        }
        ctx.config.durationMinutes = pr.durationMinutes;
        ctx.config.passScore = pr.passScore;
        renderSetup();
      });
    }

    var countInputs = rootEl.querySelectorAll('[data-ec-type-count]');
    for (var c = 0; c < countInputs.length; c++) {
      countInputs[c].addEventListener('input', function (e) {
        var key = e.target.getAttribute('data-ec-type-count');
        var max = Number(e.target.getAttribute('max')) || 100;
        var val = Math.max(0, Math.min(max, parseInt(e.target.value, 10) || 0));
        ctx.config[key].count = val;
        ctx.activePreset = 'custom';
        updateSetupLiveNumbers();
      });
    }

    var scoreInputs = rootEl.querySelectorAll('[data-ec-type-score]');
    for (var sc = 0; sc < scoreInputs.length; sc++) {
      scoreInputs[sc].addEventListener('input', function (e) {
        var key = e.target.getAttribute('data-ec-type-score');
        var val = Math.max(0.5, Math.min(50, Number(e.target.value) || 0.5));
        ctx.config[key].score = val;
        ctx.activePreset = 'custom';
        updateSetupLiveNumbers();
      });
    }

    var stepBtns = rootEl.querySelectorAll('[data-ec-step]');
    for (var st = 0; st < stepBtns.length; st++) {
      stepBtns[st].addEventListener('click', function (e) {
        var parts = e.currentTarget.getAttribute('data-ec-step').split(':');
        var field = parts[0];
        var delta = Number(parts[1]) || 0;
        var cur = Number(ctx.config[field]) || 0;
        if (field === 'durationMinutes') {
          ctx.config[field] = Math.max(5, Math.min(180, cur + delta));
        } else {
          ctx.config[field] = Math.max(1, Math.min(500, cur + delta));
        }
        renderSetup();
      });
    }

    var settingInputs = rootEl.querySelectorAll('[data-ec-setting]');
    for (var si = 0; si < settingInputs.length; si++) {
      settingInputs[si].addEventListener('change', function (e) {
        var field = e.target.getAttribute('data-ec-setting');
        var val = Number(e.target.value) || 1;
        ctx.config[field] =
          field === 'durationMinutes' ? Math.max(5, Math.min(180, Math.round(val))) : Math.max(1, Math.min(500, val));
        updateSetupLiveNumbers();
      });
    }

    var instantToggle = rootEl.querySelector('[data-ec-toggle-instant]');
    if (instantToggle) {
      instantToggle.addEventListener('click', function () {
        ctx.config.showAnswerAfter = !ctx.config.showAnswerAfter;
        instantToggle.setAttribute('aria-checked', ctx.config.showAnswerAfter ? 'true' : 'false');
      });
    }

    var resetBtn = rootEl.querySelector('[data-ec-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        ctx.config = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
        ctx.activePreset = 'standard';
        ctx.selectedScopeIds = ctx.scopes.map(function (x) {
          return x.id;
        });
        renderSetup();
      });
    }

    var historyBtn = rootEl.querySelector('[data-ec-open-history]');
    if (historyBtn) {
      historyBtn.addEventListener('click', function () {
        ctx.stage = 'history';
        renderHistory();
      });
    }

    var goConfirmBtn = rootEl.querySelector('[data-ec-go-confirm]');
    if (goConfirmBtn) {
      goConfirmBtn.addEventListener('click', function () {
        var totals = computeTotals(ctx.config);
        if (totals.totalQ <= 0) return;
        ctx.paper = window.QYQuestionBank.generateMockExamPaper(
          {
            single: ctx.config.single,
            multi: ctx.config.multi,
            judge: ctx.config.judge,
            fill: ctx.config.fill,
            essay: ctx.config.essay,
            shared: { count: 0, score: 2 },
            durationMinutes: ctx.config.durationMinutes,
            passScore: ctx.config.passScore,
            candidateName: ctx.config.candidateName || '青云考生',
            ticketNo: ctx.config.ticketNo || 'EXAM2026',
          },
          ctx.enterpriseName
        );
        ctx.stage = 'confirm';
        renderConfirm();
      });
    }
  }

  /* ==========================================================================
     STAGE 2: Pre-Exam Confirmation
     ========================================================================== */
  function renderConfirm() {
    clearTimer();
    var cfg = ctx.config;
    var paper = ctx.paper;
    var totals = computeTotals(cfg);

    var chipsHtml = '';
    for (var i = 0; i < paper.sections.length; i++) {
      var sec = paper.sections[i];
      chipsHtml +=
        '<span class="qy-ec-type-chip">' +
        escHtml(sec.title) +
        '<strong>' +
        sec.questions.length +
        ' 题 · 每题 ' +
        sec.scoreEach +
        ' 分</strong></span>';
    }

    rootEl.innerHTML =
      '<div class="qy-ec-topbar">' +
      '  <div class="qy-ec-topbar__left">' +
      renderCandidateTopLeft(cfg) +
      '  </div>' +
      '  <div class="qy-ec-topbar__center">' +
      '    <div class="qy-ec-topbar__title">' +
      escHtml(ctx.examTitle) +
      '</div>' +
      '  </div>' +
      '  <div class="qy-ec-topbar__right">' +
      '    <button type="button" class="qy-ec-top-back" data-ec-back-setup>← 返回配置</button>' +
      '  </div>' +
      '</div>' +
      '<div class="qy-ec-scroll">' +
      '  <div class="qy-ec-confirm-card">' +
      '    <div class="qy-ec-kicker">考前确认</div>' +
      '    <h1 class="qy-ec-confirm-title">请核对考生信息与考试安排</h1>' +
      '    <div class="qy-ec-info-grid-3">' +
      '      <div class="qy-ec-info-cell">' +
      '        <div class="qy-ec-info-cell__label">考生</div>' +
      '        <div class="qy-ec-info-cell__val">' +
      escHtml(cfg.candidateName || '青云考生') +
      '</div>' +
      '      </div>' +
      '      <div class="qy-ec-info-cell">' +
      '        <div class="qy-ec-info-cell__label">准考证号</div>' +
      '        <div class="qy-ec-info-cell__val">' +
      escHtml(cfg.ticketNo || 'EXAM2026') +
      '</div>' +
      '      </div>' +
      '      <div class="qy-ec-info-cell">' +
      '        <div class="qy-ec-info-cell__label">考试时长</div>' +
      '        <div class="qy-ec-info-cell__val">' +
      paper.durationMinutes +
      ' 分钟</div>' +
      '      </div>' +
      '    </div>' +
      '    <p class="qy-ec-sec-desc" style="margin-bottom:10px;">开始考试后倒计时与模拟监控将立即启动。请确认本次试卷题量与题型，并在提交前检查答题情况。</p>' +
      '    <div class="qy-ec-confirm-metrics">' +
      '      <div class="qy-ec-confirm-metric">' +
      '        <div class="qy-ec-info-cell__label">实际总分</div>' +
      '        <div class="qy-ec-confirm-metric__num">' +
      paper.totalScore +
      ' 分</div>' +
      '      </div>' +
      '      <div class="qy-ec-confirm-metric">' +
      '        <div class="qy-ec-info-cell__label">计划题量</div>' +
      '        <div class="qy-ec-confirm-metric__num">' +
      totals.totalQ +
      ' 题</div>' +
      '      </div>' +
      '      <div class="qy-ec-confirm-metric">' +
      '        <div class="qy-ec-info-cell__label">实际题量</div>' +
      '        <div class="qy-ec-confirm-metric__num">' +
      paper.totalQuestions +
      ' 题</div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="qy-ec-type-chips">' +
      chipsHtml +
      '    </div>' +
      '    <div class="qy-ec-confirm-notice">' +
      '      <h4>考试须知</h4>' +
      '      <ul>' +
      '        <li>答题进度保存在当前账号与题库的独立空间，交卷后自动计入题库掌握度。</li>' +
      '        <li>交卷前可使用右侧答题卡自由切题、标记疑难题并查看未答数量。</li>' +
      '        <li>有标准答案的客观题与填空题将自动核对评分；问答题支持对照参考要点复盘。</li>' +
      '      </ul>' +
      '    </div>' +
      '    <p class="qy-ec-sec-desc" style="margin-bottom:0;">交卷后成绩将同步到历史考试记录，方便随时回看解析。</p>' +
      '    <div class="qy-ec-confirm-actions">' +
      '      <button type="button" class="qy-ec-btn-primary" data-ec-start-exam>开始考试</button>' +
      '      <button type="button" class="qy-ec-btn-outline" data-ec-back-setup>返回修改</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    var backBtns = rootEl.querySelectorAll('[data-ec-back-setup]');
    for (var b = 0; b < backBtns.length; b++) {
      backBtns[b].addEventListener('click', function () {
        ctx.stage = 'setup';
        renderSetup();
      });
    }

    var startBtn = rootEl.querySelector('[data-ec-start-exam]');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        ctx.answers = {};
        ctx.marked = {};
        ctx.currentIdx = 0;
        ctx.remainingSeconds = ctx.paper.durationMinutes * 60;
        ctx.examStartedAt = Date.now();
        ctx.calcOpen = false;
        ctx.calcExpr = '0';
        ctx.stage = 'exam';
        renderExam();
        startExamTimer();
      });
    }
  }

  /* ==========================================================================
     STAGE 3: Active Exam (Question LEFT, Simulated Proctor Camera + Sheet RIGHT)
     ========================================================================== */
  function startExamTimer() {
    clearTimer();
    tickTimer = window.setInterval(function () {
      if (!ctx || ctx.stage !== 'exam') {
        clearTimer();
        return;
      }
      ctx.remainingSeconds = Math.max(0, ctx.remainingSeconds - 1);
      var timerEl = rootEl && rootEl.querySelector('[data-ec-timer]');
      if (timerEl) {
        timerEl.textContent = formatHms(ctx.remainingSeconds);
        timerEl.classList.toggle('qy-warn', ctx.remainingSeconds <= 300 && ctx.remainingSeconds > 60);
        timerEl.classList.toggle('qy-danger', ctx.remainingSeconds <= 60);
      }
      var camClock = rootEl && rootEl.querySelector('[data-ec-cam-clock]');
      if (camClock) {
        camClock.textContent = formatNowClock();
      }
      if (ctx.remainingSeconds <= 0) {
        clearTimer();
        submitExamNow();
      }
    }, 1000);
  }

  function renderQuestionBody(q, userVal, isReview, evalItem) {
    var html = '';
    if (q.passage) {
      html +=
        '<div class="qy-ec-passage">' +
        '  <div class="qy-ec-passage__title">' +
        escHtml(q.passageTitle || '【背景材料】') +
        '</div>' +
        '  <div>' +
        escHtml(q.passage) +
        '</div>' +
        '</div>';
    }

    html += '<p class="qy-ec-stem">' + escHtml(q.stem) + '</p>';

    if (q.type === 'single' || q.type === 'judge' || q.type === 'shared') {
      html += '<div class="qy-ec-options">';
      var opts = q.options || [];
      for (var i = 0; i < opts.length; i++) {
        var letter = LETTERS[i];
        var selected = userVal === letter;
        var cls = 'qy-ec-opt';
        if (isReview) {
          if (letter === q.answer) cls += ' qy-opt-right';
          else if (selected && letter !== q.answer) cls += ' qy-opt-wrong';
        } else if (selected) {
          cls += ' qy-selected';
        }
        html +=
          '<button type="button" class="' +
          cls +
          '" ' +
          (isReview ? 'disabled' : 'data-ec-opt="' + letter + '"') +
          '>' +
          '  <span class="qy-ec-opt__badge">' +
          letter +
          '</span>' +
          '  <span>' +
          escHtml(opts[i]) +
          '</span>' +
          '</button>';
      }
      html += '</div>';
    } else if (q.type === 'multi') {
      var selectedArr = Array.isArray(userVal) ? userVal : [];
      var ansArr = Array.isArray(q.answer) ? q.answer : [];
      html += '<div class="qy-ec-options">';
      var mOpts = q.options || [];
      for (var m = 0; m < mOpts.length; m++) {
        var ml = LETTERS[m];
        var mSel = selectedArr.indexOf(ml) !== -1;
        var mAns = ansArr.indexOf(ml) !== -1;
        var mCls = 'qy-ec-opt';
        if (isReview) {
          if (mAns) mCls += ' qy-opt-right';
          else if (mSel && !mAns) mCls += ' qy-opt-wrong';
        } else if (mSel) {
          mCls += ' qy-selected';
        }
        html +=
          '<button type="button" class="' +
          mCls +
          '" ' +
          (isReview ? 'disabled' : 'data-ec-multi-opt="' + ml + '"') +
          '>' +
          '  <span class="qy-ec-opt__badge qy-ec-opt__badge--square">' +
          ml +
          '</span>' +
          '  <span>' +
          escHtml(mOpts[m]) +
          '</span>' +
          '</button>';
      }
      html += '</div>';
    } else if (q.type === 'fill') {
      html +=
        '<div>' +
        '  <input type="text" class="qy-ec-text-input" ' +
        (isReview ? 'disabled' : 'data-ec-fill-input') +
        ' placeholder="请在此输入答案..." value="' +
        escHtml(typeof userVal === 'string' ? userVal : '') +
        '" />' +
        '</div>';
    } else if (q.type === 'essay') {
      var essayVal = typeof userVal === 'string' ? userVal : '';
      html +=
        '<div>' +
        '  <textarea class="qy-ec-textarea" ' +
        (isReview ? 'disabled' : 'data-ec-essay-input') +
        ' placeholder="请结合专业知识与实务要点分点作答...">' +
        escHtml(essayVal) +
        '</textarea>' +
        '</div>';
    }

    var showAnalysis = isReview || (ctx.config.showAnswerAfter && isAnswered(userVal));
    if (showAnalysis) {
      html +=
        '<div class="qy-ec-analysis">' +
        '  <div class="qy-ec-analysis__head">答案与解析</div>' +
        (q.type === 'essay'
          ? '  <div class="qy-ec-analysis__warn">问答题需参考评阅，暂不计入客观题已评得分，请对照参考要点进行复盘。</div>'
          : '') +
        '  <div class="qy-ec-analysis__body">' +
        '    <p><strong>我的答案：</strong>' +
        escHtml(formatAnswerDisplay(q, userVal)) +
        '</p>' +
        '    <p><strong>参考答案：</strong>' +
        escHtml(formatStandardAnswer(q)) +
        '</p>' +
        '    <p><strong>试题解析：</strong>' +
        escHtml(q.explanation || '请结合核心知识点巩固复盘。') +
        '</p>' +
        '  </div>' +
        '</div>';
    }

    return html;
  }

  function buildAnswerSheetGroupsHtml(paper, answers, marked, currentIdx, reviewSummary) {
    var html = '';
    for (var s = 0; s < paper.sections.length; s++) {
      var sec = paper.sections[s];
      var secDone = 0;
      for (var k = 0; k < sec.questions.length; k++) {
        var qIdx = sec.questions[k].globalIndex - 1;
        if (isAnswered(answers[qIdx])) secDone++;
      }

      html +=
        '<div class="qy-ec-sheet-group">' +
        '  <div class="qy-ec-sheet-group-head">' +
        escHtml(sec.title) +
        '<span>' +
        secDone +
        ' / ' +
        sec.questions.length +
        '</span>' +
        '  </div>' +
        '  <div class="qy-ec-sheet-grid">';

      for (var j = 0; j < sec.questions.length; j++) {
        var idx = sec.questions[j].globalIndex - 1;
        var cls = 'qy-ec-cell';
        if (reviewSummary) {
          var st = reviewSummary.results[idx].status;
          if (st === 'ok') cls += ' qy-ok';
          else if (st === 'wrong') cls += ' qy-wrong';
          else if (st === 'pending') cls += ' qy-pending';
        } else {
          if (marked[idx]) cls += ' qy-marked';
          else if (isAnswered(answers[idx])) cls += ' qy-done';
        }
        if (idx === currentIdx) cls += ' qy-current';

        html +=
          '<button type="button" class="' +
          cls +
          '" data-ec-jump="' +
          idx +
          '" aria-label="第' +
          (idx + 1) +
          '题">' +
          (idx + 1) +
          '</button>';
      }
      html += '  </div></div>';
    }
    return html;
  }

  function renderCalcWidgetHtml() {
    if (!ctx.calcOpen) return '';
    var keys = [
      ['C', 'op'], ['⌫', 'op'], ['%', 'op'], ['÷', 'op'],
      ['7', ''], ['8', ''], ['9', ''], ['×', 'op'],
      ['4', ''], ['5', ''], ['6', ''], ['-', 'op'],
      ['1', ''], ['2', ''], ['3', ''], ['+', 'op'],
      ['0', ''], ['00', ''], ['.', ''], ['=', 'eq'],
    ];
    var grid = '';
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i][0];
      var kind = keys[i][1];
      var cls = 'qy-ec-calc__btn' + (kind ? ' qy-ec-calc__btn--' + kind : '');
      grid += '<button type="button" class="' + cls + '" data-ec-calc-key="' + k + '">' + k + '</button>';
    }
    return (
      '<div class="qy-ec-calc" role="dialog" aria-label="考场计算器">' +
      '  <div class="qy-ec-calc__head">' +
      '    <span>考场计算器</span>' +
      '    <button type="button" class="qy-ec-calc__close" data-ec-calc-close aria-label="关闭计算器">×</button>' +
      '  </div>' +
      '  <div class="qy-ec-calc__display" data-ec-calc-display>' +
      escHtml(ctx.calcExpr || '0') +
      '</div>' +
      '  <div class="qy-ec-calc__grid">' +
      grid +
      '  </div>' +
      '</div>'
    );
  }

  function handleCalcInput(key) {
    var expr = ctx.calcExpr || '0';
    if (key === 'C') {
      ctx.calcExpr = '0';
    } else if (key === '⌫') {
      ctx.calcExpr = expr.length > 1 ? expr.slice(0, -1) : '0';
    } else if (key === '=') {
      try {
        var sanitized = expr
          .replace(/×/g, '*')
          .replace(/÷/g, '/')
          .replace(/%/g, '/100')
          .replace(/[^0-9+\-*/.()]/g, '');
        if (sanitized) {
          var val = Function('"use strict";return (' + sanitized + ')')();
          if (typeof val === 'number' && isFinite(val)) {
            ctx.calcExpr = String(Math.round(val * 1000000) / 1000000);
          } else {
            ctx.calcExpr = '错误';
          }
        }
      } catch (e) {
        ctx.calcExpr = '错误';
      }
    } else {
      if (expr === '0' || expr === '错误') {
        if (/^[+\-×÷%]$/.test(key)) ctx.calcExpr = '0' + key;
        else if (key === '00') ctx.calcExpr = '0';
        else ctx.calcExpr = key === '.' ? '0.' : key;
      } else {
        ctx.calcExpr = expr + key;
      }
    }
    var disp = rootEl && rootEl.querySelector('[data-ec-calc-display]');
    if (disp) disp.textContent = ctx.calcExpr;
  }

  function renderExam() {
    var cfg = ctx.config;
    var paper = ctx.paper;
    var idx = ctx.currentIdx;
    var q = paper.questions[idx];
    var userVal = ctx.answers[idx];
    var isMarked = Boolean(ctx.marked[idx]);

    var answeredTotal = 0;
    for (var i = 0; i < paper.questions.length; i++) {
      if (isAnswered(ctx.answers[i])) answeredTotal++;
    }
    var unansweredTotal = paper.questions.length - answeredTotal;
    var timerCls =
      ctx.remainingSeconds <= 60 ? ' qy-danger' : ctx.remainingSeconds <= 300 ? ' qy-warn' : '';

    var sheetHtml = buildAnswerSheetGroupsHtml(paper, ctx.answers, ctx.marked, idx, null);

    rootEl.innerHTML =
      '<div class="qy-ec-topbar">' +
      '  <div class="qy-ec-topbar__left">' +
      renderCandidateTopLeft(cfg) +
      '  </div>' +
      '  <div class="qy-ec-topbar__center">' +
      '    <div class="qy-ec-topbar__title">' +
      escHtml(ctx.examTitle) +
      '</div>' +
      '    <div class="qy-ec-proctor-pills">' +
      '      <span class="qy-ec-proctor-pill">' +
      ICON_CAM +
      ' 摄像头监控中</span>' +
      '      <span class="qy-ec-proctor-pill">' +
      ICON_SHIELD +
      ' 防切屏监测已开启</span>' +
      '    </div>' +
      '  </div>' +
      '  <div class="qy-ec-topbar__right">' +
      '    <div class="qy-ec-timer">' +
      '      <span class="qy-ec-timer__label">距离考试结束</span>' +
      '      <span class="qy-ec-timer__val' +
      timerCls +
      '" data-ec-timer>' +
      formatHms(ctx.remainingSeconds) +
      '</span>' +
      '    </div>' +
      '    <button type="button" class="qy-ec-submit-btn" data-ec-open-submit>交卷</button>' +
      '  </div>' +
      '</div>' +
      '<div class="qy-ec-workspace">' +
      '  <main class="qy-ec-main">' +
      '    <div class="qy-ec-q-scroll">' +
      '      <div class="qy-ec-q-header">' +
      '        <div>' +
      '          <div class="qy-ec-q-status">当前题目</div>' +
      '          <div class="qy-ec-q-index">第 ' +
      (idx + 1) +
      ' 题<span>/ 共 ' +
      paper.totalQuestions +
      ' 题</span></div>' +
      '        </div>' +
      '        <div class="qy-ec-q-badges">' +
      (isMarked ? '<span class="qy-ec-status-tag qy-ec-status-tag--pending">已标记回看</span>' : '') +
      '          <span class="qy-ec-type-tag">' +
      escHtml(q.typeLabel) +
      ' · ' +
      q.score +
      ' 分</span>' +
      '        </div>' +
      '      </div>' +
      renderQuestionBody(q, userVal, false, null) +
      '    </div>' +
      renderCalcWidgetHtml() +
      '    <div class="qy-ec-bottombar">' +
      '      <button type="button" class="qy-ec-btn-outline" data-ec-prev ' +
      (idx <= 0 ? 'disabled' : '') +
      '>上一题</button>' +
      '      <div class="qy-ec-bottombar__center">' +
      '        <button type="button" class="qy-ec-btn-outline qy-ec-mark-btn ' +
      (isMarked ? 'qy-marked' : '') +
      '" data-ec-mark>' +
      ICON_FLAG +
      (isMarked ? ' 取消标记' : ' 标记本题') +
      '</button>' +
      '        <button type="button" class="qy-ec-btn-outline ' +
      (ctx.calcOpen ? 'qy-ec-btn-teal-outline' : '') +
      '" data-ec-toggle-calc>' +
      ICON_CALC +
      ' 计算器</button>' +
      '        <span class="qy-ec-progress-stat" data-ec-progress-stat>' +
      answeredTotal +
      ' 已答 · ' +
      unansweredTotal +
      ' 未答</span>' +
      '      </div>' +
      (idx < paper.totalQuestions - 1
        ? '<button type="button" class="qy-ec-btn-primary" data-ec-next>下一题</button>'
        : '<button type="button" class="qy-ec-submit-btn" style="height:40px;padding:0 22px;" data-ec-open-submit>提交交卷</button>') +
      '    </div>' +
      '  </main>' +
      '  <aside class="qy-ec-sidebar" aria-label="监考画面与答题卡">' +
      '    <div class="qy-ec-cam-card">' +
      '      <div class="qy-ec-cam-frame">' +
      '        <img class="qy-ec-cam-img" src="' +
      PROCTOR_CAM_SRC +
      '" alt="模拟摄像头监考画面" />' +
      '        <div class="qy-ec-cam-hud">' +
      '          <div class="qy-ec-cam-hud-top">' +
      '            <span class="qy-ec-cam-rec">正在监控</span>' +
      '            <span class="qy-ec-cam-clock" data-ec-cam-clock>' +
      formatNowClock() +
      '</span>' +
      '          </div>' +
      '        </div>' +
      '      </div>' +
      '      <div class="qy-ec-cam-caption">' +
      '        <span class="qy-ec-cam-name">' +
      escHtml(cfg.candidateName || '青云考生') +
      '</span>' +
      '        <span class="qy-ec-cam-status">● 人脸监测正常</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="qy-ec-sheet-head">' +
      '      <div class="qy-ec-sheet-title-row">' +
      '        <span class="qy-ec-sheet-title">答题卡</span>' +
      '        <span class="qy-ec-sheet-count" data-ec-sheet-count><strong>' +
      answeredTotal +
      '</strong> / ' +
      paper.totalQuestions +
      '</span>' +
      '      </div>' +
      '      <div class="qy-ec-legend">' +
      '        <span class="qy-ec-legend-item"><i class="qy-ec-dot qy-ec-dot--done"></i>已答</span>' +
      '        <span class="qy-ec-legend-item"><i class="qy-ec-dot qy-ec-dot--mark"></i>标记</span>' +
      '        <span class="qy-ec-legend-item"><i class="qy-ec-dot qy-ec-dot--empty"></i>未答</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="qy-ec-sheet-scroll">' +
      sheetHtml +
      '    </div>' +
      '  </aside>' +
      '</div>';

    bindExamEvents();
  }

  function updateExamProgressCounters() {
    if (!rootEl || !ctx || !ctx.paper) return;
    var paper = ctx.paper;
    var answeredTotal = 0;
    for (var i = 0; i < paper.questions.length; i++) {
      if (isAnswered(ctx.answers[i])) answeredTotal++;
    }
    var statEl = rootEl.querySelector('[data-ec-progress-stat]');
    if (statEl) {
      statEl.textContent = answeredTotal + ' 已答 · ' + (paper.questions.length - answeredTotal) + ' 未答';
    }
    var sheetCount = rootEl.querySelector('[data-ec-sheet-count]');
    if (sheetCount) {
      sheetCount.innerHTML = '<strong>' + answeredTotal + '</strong> / ' + paper.questions.length;
    }
    var cell = rootEl.querySelector('[data-ec-jump="' + ctx.currentIdx + '"]');
    if (cell) {
      cell.classList.toggle('qy-done', isAnswered(ctx.answers[ctx.currentIdx]) && !ctx.marked[ctx.currentIdx]);
    }
  }

  function bindExamEvents() {
    var singleOpts = rootEl.querySelectorAll('[data-ec-opt]');
    for (var i = 0; i < singleOpts.length; i++) {
      singleOpts[i].addEventListener('click', function (e) {
        var letter = e.currentTarget.getAttribute('data-ec-opt');
        ctx.answers[ctx.currentIdx] = letter;
        renderExam();
      });
    }

    var multiOpts = rootEl.querySelectorAll('[data-ec-multi-opt]');
    for (var m = 0; m < multiOpts.length; m++) {
      multiOpts[m].addEventListener('click', function (e) {
        var letter = e.currentTarget.getAttribute('data-ec-multi-opt');
        var cur = Array.isArray(ctx.answers[ctx.currentIdx]) ? ctx.answers[ctx.currentIdx].slice() : [];
        var pos = cur.indexOf(letter);
        if (pos === -1) cur.push(letter);
        else cur.splice(pos, 1);
        cur.sort();
        ctx.answers[ctx.currentIdx] = cur;
        renderExam();
      });
    }

    var fillInput = rootEl.querySelector('[data-ec-fill-input]');
    if (fillInput) {
      fillInput.addEventListener('input', function (e) {
        ctx.answers[ctx.currentIdx] = e.target.value;
        updateExamProgressCounters();
      });
    }

    var essayInput = rootEl.querySelector('[data-ec-essay-input]');
    if (essayInput) {
      essayInput.addEventListener('input', function (e) {
        ctx.answers[ctx.currentIdx] = e.target.value;
        updateExamProgressCounters();
      });
    }

    var prevBtn = rootEl.querySelector('[data-ec-prev]');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (ctx.currentIdx > 0) {
          ctx.currentIdx--;
          renderExam();
        }
      });
    }

    var nextBtn = rootEl.querySelector('[data-ec-next]');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (ctx.currentIdx < ctx.paper.totalQuestions - 1) {
          ctx.currentIdx++;
          renderExam();
        }
      });
    }

    var markBtn = rootEl.querySelector('[data-ec-mark]');
    if (markBtn) {
      markBtn.addEventListener('click', function () {
        ctx.marked[ctx.currentIdx] = !ctx.marked[ctx.currentIdx];
        renderExam();
      });
    }

    var calcToggle = rootEl.querySelector('[data-ec-toggle-calc]');
    if (calcToggle) {
      calcToggle.addEventListener('click', function () {
        ctx.calcOpen = !ctx.calcOpen;
        renderExam();
      });
    }

    var calcClose = rootEl.querySelector('[data-ec-calc-close]');
    if (calcClose) {
      calcClose.addEventListener('click', function () {
        ctx.calcOpen = false;
        renderExam();
      });
    }

    var calcKeys = rootEl.querySelectorAll('[data-ec-calc-key]');
    for (var ck = 0; ck < calcKeys.length; ck++) {
      calcKeys[ck].addEventListener('click', function (e) {
        handleCalcInput(e.currentTarget.getAttribute('data-ec-calc-key'));
      });
    }

    var jumpBtns = rootEl.querySelectorAll('[data-ec-jump]');
    for (var j = 0; j < jumpBtns.length; j++) {
      jumpBtns[j].addEventListener('click', function (e) {
        ctx.currentIdx = parseInt(e.currentTarget.getAttribute('data-ec-jump'), 10) || 0;
        renderExam();
      });
    }

    var submitBtns = rootEl.querySelectorAll('[data-ec-open-submit]');
    for (var sb = 0; sb < submitBtns.length; sb++) {
      submitBtns[sb].addEventListener('click', openSubmitConfirmModal);
    }
  }

  function openSubmitConfirmModal() {
    var existing = rootEl.querySelector('.qy-ec-modal-mask');
    if (existing) existing.remove();

    var answered = 0;
    var markedCount = 0;
    for (var i = 0; i < ctx.paper.questions.length; i++) {
      if (isAnswered(ctx.answers[i])) answered++;
      if (ctx.marked[i]) markedCount++;
    }
    var unanswered = ctx.paper.questions.length - answered;

    var mask = document.createElement('div');
    mask.className = 'qy-ec-modal-mask';
    mask.innerHTML =
      '<div class="qy-ec-modal-box" role="dialog" aria-modal="true">' +
      '  <h3>确认提交试卷？</h3>' +
      '  <p>当前已完成 <strong>' +
      answered +
      '</strong> 题，还有 <strong>' +
      unanswered +
      '</strong> 题未作答' +
      (markedCount > 0 ? '，<strong>' + markedCount + '</strong> 题已标记待回看' : '') +
      '。交卷后系统将立即批阅并生成答题报告。</p>' +
      '  <div class="qy-ec-modal-actions">' +
      '    <button type="button" class="qy-ec-btn-outline" data-ec-modal-cancel>继续答题</button>' +
      '    <button type="button" class="qy-ec-submit-btn" style="height:38px;" data-ec-modal-ok>确认交卷</button>' +
      '  </div>' +
      '</div>';

    rootEl.appendChild(mask);
    mask.addEventListener('click', function (e) {
      if (e.target === mask) mask.remove();
    });
    mask.querySelector('[data-ec-modal-cancel]').addEventListener('click', function () {
      mask.remove();
    });
    mask.querySelector('[data-ec-modal-ok]').addEventListener('click', function () {
      mask.remove();
      submitExamNow();
    });
  }

  function submitExamNow() {
    clearTimer();
    var usedSeconds = Math.max(1, Math.round((Date.now() - (ctx.examStartedAt || Date.now())) / 1000));
    var summary = evaluatePaper(ctx.paper, ctx.answers);

    var record = {
      id: 'att-' + Date.now(),
      submittedAt: Date.now(),
      examTitle: ctx.examTitle,
      enterpriseName: ctx.enterpriseName,
      candidateName: ctx.config.candidateName || '青云考生',
      ticketNo: ctx.config.ticketNo || 'EXAM2026',
      usedSeconds: usedSeconds,
      paper: ctx.paper,
      answers: JSON.parse(JSON.stringify(ctx.answers)),
      summary: summary,
    };

    saveHistoryRecord(record);

    if (typeof ctx.onRecordProgress === 'function' && summary.answeredCount > 0) {
      try {
        ctx.onRecordProgress(ctx.progressKey, summary.answeredCount, summary.correctCount);
      } catch (e) {
        // ignore callback errors
      }
    }

    ctx.activeReview = record;
    ctx.reviewIdx = 0;
    ctx.stage = 'review';
    renderReview();
  }

  /* ==========================================================================
     STAGE 4: Submit Result Banner & Question Review
     ========================================================================== */
  function renderReview() {
    clearTimer();
    var rec = ctx.activeReview;
    var paper = rec.paper;
    var summary = rec.summary;
    var idx = ctx.reviewIdx || 0;
    var q = paper.questions[idx];
    var userVal = rec.answers[idx];
    var evalItem = summary.results[idx];

    var statusTagHtml = '';
    if (evalItem.status === 'ok') {
      statusTagHtml = '<span class="qy-ec-status-tag qy-ec-status-tag--ok">回答正确 +' + q.score + '分</span>';
    } else if (evalItem.status === 'wrong') {
      statusTagHtml = '<span class="qy-ec-status-tag qy-ec-status-tag--wrong">回答错误</span>';
    } else if (evalItem.status === 'pending') {
      statusTagHtml = '<span class="qy-ec-status-tag qy-ec-status-tag--pending">待参考评阅</span>';
    } else {
      statusTagHtml = '<span class="qy-ec-status-tag qy-ec-status-tag--empty">未作答</span>';
    }

    var sheetHtml = buildAnswerSheetGroupsHtml(paper, rec.answers, {}, idx, summary);

    rootEl.innerHTML =
      '<div class="qy-ec-topbar">' +
      '  <div class="qy-ec-topbar__left">' +
      renderCandidateTopLeft({ candidateName: rec.candidateName, ticketNo: rec.ticketNo }) +
      '  </div>' +
      '  <div class="qy-ec-topbar__center">' +
      '    <div class="qy-ec-topbar__title">' +
      escHtml(rec.examTitle) +
      ' · 答题报告</div>' +
      '  </div>' +
      '  <div class="qy-ec-topbar__right">' +
      '    <button type="button" class="qy-ec-top-back" data-ec-reconfig>重新组卷</button>' +
      '    <button type="button" class="qy-ec-top-white" data-ec-close>返回题库</button>' +
      '  </div>' +
      '</div>' +
      '<div class="qy-ec-review-wrap">' +
      '  <div class="qy-ec-result-banner">' +
      '    <div class="qy-ec-result-left">' +
      '      <div class="qy-ec-kicker">交卷成功 · ' +
      (summary.passed ? '已达及格线' : '建议针对错题复盘') +
      '</div>' +
      '      <h2>' +
      escHtml(rec.examTitle) +
      '</h2>' +
      '      <p>考生：' +
      escHtml(rec.candidateName) +
      ' · 准考证号：' +
      escHtml(rec.ticketNo) +
      ' · 交卷时间：' +
      formatTimestamp(rec.submittedAt) +
      ' · 用时 ' +
      formatDurationText(rec.usedSeconds) +
      '</p>' +
      '      <div style="margin-top:8px;">' +
      '        <button type="button" class="qy-ec-link-btn" data-ec-open-history>查看全部历史考试记录 →</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="qy-ec-result-stats">' +
      '      <div class="qy-ec-result-kpi">' +
      '        <div class="qy-ec-result-kpi__val"><strong>' +
      summary.earnedScore +
      '</strong> / ' +
      summary.gradableScore +
      '</div>' +
      '        <div class="qy-ec-result-kpi__label">已评得分 / 可评总分</div>' +
      '      </div>' +
      '      <div class="qy-ec-result-kpi">' +
      '        <div class="qy-ec-result-kpi__val">' +
      summary.correctCount +
      ' / ' +
      summary.gradableCount +
      '</div>' +
      '        <div class="qy-ec-result-kpi__label">已评题答对</div>' +
      '      </div>' +
      '      <div class="qy-ec-result-kpi">' +
      '        <div class="qy-ec-result-kpi__val">' +
      summary.pendingCount +
      '</div>' +
      '        <div class="qy-ec-result-kpi__label">待评阅题</div>' +
      '      </div>' +
      '      <div class="qy-ec-result-kpi">' +
      '        <div class="qy-ec-result-kpi__val">' +
      summary.emptyCount +
      '</div>' +
      '        <div class="qy-ec-result-kpi__label">未答题数</div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '  <div class="qy-ec-workspace">' +
      '    <main class="qy-ec-main">' +
      '      <div class="qy-ec-q-scroll">' +
      '        <div class="qy-ec-q-header">' +
      '          <div>' +
      '            <div class="qy-ec-q-status">答题回顾</div>' +
      '            <div class="qy-ec-q-index">第 ' +
      (idx + 1) +
      ' 题<span>/ 共 ' +
      paper.totalQuestions +
      ' 题</span></div>' +
      '          </div>' +
      '          <div class="qy-ec-q-badges">' +
      statusTagHtml +
      '            <span class="qy-ec-type-tag">' +
      escHtml(q.typeLabel) +
      ' · ' +
      q.score +
      ' 分</span>' +
      '          </div>' +
      '        </div>' +
      renderQuestionBody(q, userVal, true, evalItem) +
      '      </div>' +
      '      <div class="qy-ec-bottombar">' +
      '        <button type="button" class="qy-ec-btn-outline" data-ec-rev-prev ' +
      (idx <= 0 ? 'disabled' : '') +
      '>上一题</button>' +
      '        <div class="qy-ec-bottombar__center">' +
      '          <span class="qy-ec-progress-stat">第 ' +
      (idx + 1) +
      ' / ' +
      paper.totalQuestions +
      ' 题 · 客观正确率 ' +
      summary.accuracy +
      '%</span>' +
      '        </div>' +
      '        <div style="display:flex;gap:8px;">' +
      '          <button type="button" class="qy-ec-btn-outline" data-ec-reconfig>再考一次</button>' +
      '          <button type="button" class="qy-ec-btn-primary" data-ec-rev-next ' +
      (idx >= paper.totalQuestions - 1 ? 'disabled' : '') +
      '>下一题</button>' +
      '        </div>' +
      '      </div>' +
      '    </main>' +
      '    <aside class="qy-ec-sidebar">' +
      '      <div class="qy-ec-sheet-head">' +
      '        <div class="qy-ec-sheet-title-row">' +
      '          <span class="qy-ec-sheet-title">答题回顾</span>' +
      '          <span class="qy-ec-sheet-count"><strong>' +
      summary.correctCount +
      '</strong> / ' +
      paper.totalQuestions +
      '</span>' +
      '        </div>' +
      '        <div class="qy-ec-legend">' +
      '          <span class="qy-ec-legend-item"><i class="qy-ec-dot qy-ec-dot--ok"></i>正确</span>' +
      '          <span class="qy-ec-legend-item"><i class="qy-ec-dot qy-ec-dot--wrong"></i>错误</span>' +
      '          <span class="qy-ec-legend-item"><i class="qy-ec-dot qy-ec-dot--pending"></i>待评</span>' +
      '          <span class="qy-ec-legend-item"><i class="qy-ec-dot qy-ec-dot--empty"></i>未答</span>' +
      '        </div>' +
      '      </div>' +
      '      <div class="qy-ec-sheet-scroll">' +
      sheetHtml +
      '      </div>' +
      '    </aside>' +
      '  </div>' +
      '</div>';

    var closeBtn = rootEl.querySelector('[data-ec-close]');
    if (closeBtn) closeBtn.addEventListener('click', closeExamCenter);

    var reconfigBtns = rootEl.querySelectorAll('[data-ec-reconfig]');
    for (var r = 0; r < reconfigBtns.length; r++) {
      reconfigBtns[r].addEventListener('click', function () {
        ctx.stage = 'setup';
        renderSetup();
      });
    }

    var historyBtn = rootEl.querySelector('[data-ec-open-history]');
    if (historyBtn) {
      historyBtn.addEventListener('click', function () {
        ctx.stage = 'history';
        renderHistory();
      });
    }

    var prevBtn = rootEl.querySelector('[data-ec-rev-prev]');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (ctx.reviewIdx > 0) {
          ctx.reviewIdx--;
          renderReview();
        }
      });
    }

    var nextBtn = rootEl.querySelector('[data-ec-rev-next]');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (ctx.reviewIdx < paper.totalQuestions - 1) {
          ctx.reviewIdx++;
          renderReview();
        }
      });
    }

    var jumpBtns = rootEl.querySelectorAll('[data-ec-jump]');
    for (var j = 0; j < jumpBtns.length; j++) {
      jumpBtns[j].addEventListener('click', function (e) {
        ctx.reviewIdx = parseInt(e.currentTarget.getAttribute('data-ec-jump'), 10) || 0;
        renderReview();
      });
    }
  }

  /* ==========================================================================
     STAGE 5: Exam History Records
     ========================================================================== */
  function renderHistory() {
    clearTimer();
    var records = loadHistory();
    var cardsHtml = '';

    if (!records.length) {
      cardsHtml =
        '<div class="qy-ec-empty-box">' +
        '  <p style="margin:0 0 14px;font-size:14.5px;color:#3c4947;font-weight:600;">暂无历史模拟考试记录</p>' +
        '  <p style="margin:0 0 18px;font-size:13px;">完成一次模拟考试交卷后，系统将自动保存成绩与逐题解析记录。</p>' +
        '  <button type="button" class="qy-ec-btn-primary" data-ec-back-setup>开始首次模拟考</button>' +
        '</div>';
    } else {
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        var sum = r.summary || {};
        cardsHtml +=
          '<button type="button" class="qy-ec-history-card" data-ec-open-record="' +
          i +
          '">' +
          '  <div class="qy-ec-history-top">' +
          '    <span>' +
          escHtml(r.examTitle || ctx.examTitle) +
          ' · ' +
          formatTimestamp(r.submittedAt) +
          '</span>' +
          '    <span class="qy-ec-status-tag ' +
          (sum.passed ? 'qy-ec-status-tag--ok' : 'qy-ec-status-tag--pending') +
          '">' +
          (sum.passed ? '已交卷 · 及格' : '已交卷 · 待提升') +
          '</span>' +
          '  </div>' +
          '  <div class="qy-ec-history-body">' +
          '    <div class="qy-ec-history-score">' +
          '      <div class="qy-ec-history-score__num">' +
          (sum.earnedScore != null ? sum.earnedScore : 0) +
          '</div>' +
          '      <div class="qy-ec-history-score__label">已评得分</div>' +
          '    </div>' +
          '    <div class="qy-ec-history-rows">' +
          '      <div>总题数 / 已作答</div>' +
          '      <div>客观题正确率</div>' +
          '      <div>考试用时（点击查看逐题解析）</div>' +
          '    </div>' +
          '    <div class="qy-ec-history-vals">' +
          '      <div>' +
          (sum.totalQuestions || 0) +
          ' 题 / ' +
          (sum.answeredCount || 0) +
          ' 题</div>' +
          '      <div>' +
          (sum.accuracy || 0) +
          '%</div>' +
          '      <div>' +
          formatDurationText(r.usedSeconds) +
          '</div>' +
          '    </div>' +
          '  </div>' +
          '</button>';
      }
    }

    rootEl.innerHTML =
      '<div class="qy-ec-topbar">' +
      '  <div class="qy-ec-topbar__left">' +
      renderCandidateTopLeft(ctx.config) +
      '  </div>' +
      '  <div class="qy-ec-topbar__center">' +
      '    <div class="qy-ec-topbar__title">历史考试记录</div>' +
      '  </div>' +
      '  <div class="qy-ec-topbar__right">' +
      '    <button type="button" class="qy-ec-top-back" data-ec-close>← 返回题库</button>' +
      '  </div>' +
      '</div>' +
      '<div class="qy-ec-scroll">' +
      '  <div class="qy-ec-history-wrap">' +
      '    <div class="qy-ec-history-head">' +
      '      <div>' +
      '        <div class="qy-ec-kicker">历史记录</div>' +
      '        <h2>' +
      escHtml(ctx.examTitle) +
      '</h2>' +
      '        <p>共保存 ' +
      records.length +
      ' 次模考成绩记录，点击任意记录即可回顾逐题解析。</p>' +
      '      </div>' +
      '      <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
      '        <button type="button" class="qy-ec-btn-outline" data-ec-refresh-history>刷新记录</button>' +
      '        <button type="button" class="qy-ec-btn-primary" data-ec-back-setup>返回考试配置</button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="qy-ec-history-list">' +
      cardsHtml +
      '    </div>' +
      '  </div>' +
      '</div>';

    var closeBtn = rootEl.querySelector('[data-ec-close]');
    if (closeBtn) closeBtn.addEventListener('click', closeExamCenter);

    var backBtns = rootEl.querySelectorAll('[data-ec-back-setup]');
    for (var b = 0; b < backBtns.length; b++) {
      backBtns[b].addEventListener('click', function () {
        ctx.stage = 'setup';
        renderSetup();
      });
    }

    var refreshBtn = rootEl.querySelector('[data-ec-refresh-history]');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', renderHistory);
    }

    var recBtns = rootEl.querySelectorAll('[data-ec-open-record]');
    for (var i = 0; i < recBtns.length; i++) {
      recBtns[i].addEventListener('click', function (e) {
        var idx = parseInt(e.currentTarget.getAttribute('data-ec-open-record'), 10);
        var list = loadHistory();
        if (list[idx]) {
          ctx.activeReview = list[idx];
          ctx.reviewIdx = 0;
          ctx.stage = 'review';
          renderReview();
        }
      });
    }
  }

  /* ==========================================================================
     Lifecycle: Open / Close / Keyboard Navigation
     ========================================================================== */
  function onKeyDown(e) {
    if (!ctx || !rootEl) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    var typing = tag === 'input' || tag === 'textarea';

    if (e.key === 'Escape') {
      var modal = rootEl.querySelector('.qy-ec-modal-mask');
      if (modal) {
        modal.remove();
        return;
      }
      if (ctx.stage === 'setup' || ctx.stage === 'history' || ctx.stage === 'review') {
        closeExamCenter();
      }
      return;
    }

    if (typing) return;

    if (ctx.stage === 'exam' && ctx.paper) {
      if (e.key === 'ArrowLeft' && ctx.currentIdx > 0) {
        ctx.currentIdx--;
        renderExam();
      } else if (e.key === 'ArrowRight' && ctx.currentIdx < ctx.paper.totalQuestions - 1) {
        ctx.currentIdx++;
        renderExam();
      }
    } else if (ctx.stage === 'review' && ctx.activeReview) {
      var total = ctx.activeReview.paper.totalQuestions;
      if (e.key === 'ArrowLeft' && ctx.reviewIdx > 0) {
        ctx.reviewIdx--;
        renderReview();
      } else if (e.key === 'ArrowRight' && ctx.reviewIdx < total - 1) {
        ctx.reviewIdx++;
        renderReview();
      }
    }
  }

  function closeExamCenter() {
    clearTimer();
    if (keyHandler) {
      window.removeEventListener('keydown', keyHandler);
      keyHandler = null;
    }
    if (rootEl) {
      rootEl.classList.remove('qy-open');
      var el = rootEl;
      rootEl = null;
      window.setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 180);
    }
    document.body.style.overflow = prevBodyOverflow;
    ctx = null;
  }

  function openExamCenter(opts) {
    if (!window.QYQuestionBank) return;
    if (rootEl) closeExamCenter();

    var enterpriseName = (opts && opts.enterpriseName) || '青云求职';
    var examTitle = /题库$/.test(enterpriseName) ? enterpriseName : enterpriseName + '笔试题库';
    var scopes = buildScopesForEnterprise(enterpriseName);

    ctx = {
      stage: 'setup',
      enterpriseName: enterpriseName,
      examTitle: examTitle,
      progressKey: (opts && opts.progressKey) || 'cat:' + window.location.pathname,
      onRecordProgress: opts && typeof opts.onRecordProgress === 'function' ? opts.onRecordProgress : null,
      config: JSON.parse(JSON.stringify(DEFAULT_CONFIG)),
      activePreset: 'standard',
      showPassword: false,
      scopeCollapsed: false,
      scopes: scopes,
      selectedScopeIds: scopes.map(function (s) {
        return s.id;
      }),
      paper: null,
      answers: {},
      marked: {},
      currentIdx: 0,
      remainingSeconds: 45 * 60,
      examStartedAt: 0,
      calcOpen: false,
      calcExpr: '0',
      activeReview: null,
      reviewIdx: 0,
    };

    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    rootEl = document.createElement('div');
    rootEl.id = 'qy-exam-center';
    rootEl.setAttribute('role', 'dialog');
    rootEl.setAttribute('aria-modal', 'true');
    rootEl.setAttribute('aria-label', '模拟考场');
    document.body.appendChild(rootEl);

    renderSetup();

    window.requestAnimationFrame(function () {
      if (rootEl) rootEl.classList.add('qy-open');
    });

    keyHandler = onKeyDown;
    window.addEventListener('keydown', keyHandler);
  }

  window.QYExamCenter = {
    open: openExamCenter,
    close: closeExamCenter,
  };
})();
