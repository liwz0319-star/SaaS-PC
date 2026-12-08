(function () {
  'use strict';

  if (typeof window === 'undefined' || window.__qyCourseWorkspaceInitialized) return;
  window.__qyCourseWorkspaceInitialized = true;

  var UNLOCK_KEY = 'qy_unlocked_courses_v1';
  var COURSE_STATE_PREFIX = 'qy_course_practice_v2:';
  var BANK_PROGRESS_KEY = 'qy_bank_progress_v1';
  var ACTIVE_META_KEY = 'qy_active_practice_meta_v1';

  // Default pre-unlocked courses so the user can immediately inspect and practice inside
  var DEFAULT_UNLOCKED_NAMES = ['国家进出口银行', '中国进出口银行', '中国工商银行'];

  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  // Curated 行情行史 / 政策性银行专属真题（在点击「行情行史刷题题库」等专项题库时置顶呈现）
  var BANK_HISTORY_QUESTIONS = [
    {
      type: 'single',
      typeLabel: '单选题',
      stem: '中国进出口银行成立的时间是（ ）。',
      options: ['1993年4月', '1994年4月', '1994年7月', '1995年1月'],
      answer: 'B',
      explanation: '中国进出口银行成立于1994年4月（1994年4月26日获批成立，7月1日正式开业），是由国家出资设立、直属国务院领导、支持中国对外经济贸易投资发展与国际经济合作的国有政策性银行。',
    },
    {
      type: 'single',
      typeLabel: '单选题',
      stem: '中国进出口银行的企业使命（核心定位）聚焦于支持我国（ ）。',
      options: [
        '国内个人住房按揭与消费信贷业务',
        '对外经济贸易投资发展与国际经济合作',
        '农村农业基础设施建设与粮食收储',
        '证券承销与二级市场资产管理业务',
      ],
      answer: 'B',
      explanation: '中国进出口银行作为国有政策性银行，依托国家信用支持，致力于推动对外经济贸易投资发展与国际经济合作，重点服务“一带一路”建设、外贸高质量发展及先进制造业“走出去”。',
    },
    {
      type: 'single',
      typeLabel: '单选题',
      stem: '中国进出口银行的“两优”贷款业务是指（ ）。',
      options: [
        '优质企业贷款和优先发展贷款',
        '对外优惠贷款和优惠出口买方信贷',
        '优势产业贷款和优惠流动资金贷款',
        '优抚助学贷款和优惠绿色信贷',
      ],
      answer: 'B',
      explanation: '中国进出口银行是中国政府对外优惠贷款的唯一承贷行，“两优”业务特指“对外优惠贷款”和“优惠出口买方信贷”，是支持发展中国家基础设施建设和国际产能合作的重要政策性金融工具。',
    },
    {
      type: 'single',
      typeLabel: '单选题',
      stem: '1994年我国金融体制改革中，按照“政策性金融与商业性金融分离”原则设立的三大政策性银行分别是国家开发银行、中国农业发展银行和（ ）。',
      options: ['中国银行', '中国进出口银行', '交通银行', '中国邮政储蓄银行'],
      answer: 'B',
      explanation: '1994年国务院决定组建国家开发银行、中国进出口银行和中国农业发展银行三家政策性银行，承担国家政策性融资任务。',
    },
    {
      type: 'single',
      typeLabel: '单选题',
      stem: '中国进出口银行的资金来源主要依托国家信用发行（ ），不以吸收社会公众零售储蓄存款为主要筹资渠道。',
      options: ['金融债券', '大额可转让存单', '开放式公募基金', '信托受益权凭证'],
      answer: 'A',
      explanation: '中国进出口银行主要通过在境内外债券市场发行政策性金融债券筹集长期稳定资金，信用评级与中国主权信用评级保持一致。',
    },
    {
      type: 'single',
      typeLabel: '单选题',
      stem: '中央金融工作会议强调做好金融“五篇大文章”，以下哪一项不属于“五篇大文章”的内容？（ ）',
      options: ['科技金融', '绿色金融', '普惠金融', '地产金融'],
      answer: 'D',
      explanation: '中央金融工作会议明确提出做好科技金融、绿色金融、普惠金融、养老金融、数字金融“五篇大文章”，不包含“地产金融”。',
    },
    {
      type: 'single',
      typeLabel: '单选题',
      stem: '中国进出口银行总行注册地位于（ ）。',
      options: ['上海市浦东新区', '北京市西城区', '深圳市福田区', '天津市滨海新区'],
      answer: 'B',
      explanation: '中国进出口银行总行设在北京（北京市西城区复兴门内大街30号），在全国设有32家营业性分支机构，并在海外设有巴黎分行及多家代表处。',
    },
    {
      type: 'multi',
      typeLabel: '多选题',
      stem: '下列属于中国进出口银行核心主责主业和重点支持领域的有（ ）。',
      options: [
        '机电产品、成套设备和高新技术产品进出口融资',
        '共建“一带一路”重大基础设施与国际产能合作项目',
        '外贸产业链供应链稳定与跨境贸易金融服务',
        '向个人客户大规模推广信用卡分期业务',
      ],
      answer: ['A', 'B', 'C'],
      explanation: '作为政策性银行，中国进出口银行聚焦外贸进出口、跨境投资、先进制造、“一带一路”建设等国家战略领域，不开展大规模个人信用卡零售业务。',
    },
    {
      type: 'judge',
      typeLabel: '判断题',
      stem: '中国进出口银行是中国政府对外优惠贷款的唯一承贷行。（ ）',
      options: ['正确', '错误'],
      answer: 'A',
      explanation: '正确。中国进出口银行受中国政府委托，是唯一承办中国政府对外优惠贷款业务的金融机构。',
    },
    {
      type: 'judge',
      typeLabel: '判断题',
      stem: '政策性银行以追求商业利润最大化作为首要经营目标。（ ）',
      options: ['正确', '错误'],
      answer: 'B',
      explanation: '错误。政策性银行不以盈利最大化为首要目标，而是在坚持保本微利、可持续经营的前提下，优先服务国家宏观经济战略和政策目标。',
    },
  ];

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatHms(totalSeconds) {
    var s = Math.max(0, Math.floor(totalSeconds || 0));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var sec = s % 60;
    return (
      (h < 10 ? '0' : '') + h + ':' +
      (m < 10 ? '0' : '') + m + ':' +
      (sec < 10 ? '0' : '') + sec
    );
  }

  function loadUnlockData() {
    try {
      var raw = window.localStorage.getItem(UNLOCK_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.names) && Array.isArray(parsed.paths)) {
          return parsed;
        }
      }
    } catch (e) {
      // ignore
    }
    var initial = { names: DEFAULT_UNLOCKED_NAMES.slice(), paths: [] };
    try {
      window.localStorage.setItem(UNLOCK_KEY, JSON.stringify(initial));
    } catch (e) {
      // ignore
    }
    return initial;
  }

  function saveUnlockData(data) {
    try {
      window.localStorage.setItem(UNLOCK_KEY, JSON.stringify(data));
    } catch (e) {
      // ignore
    }
  }

  function isNameOrPathUnlocked(name, pathname) {
    var data = loadUnlockData();
    var p = String(pathname || '');
    if (p && data.paths.indexOf(p) !== -1) return true;
    var text = String(name || '');
    for (var i = 0; i < data.names.length; i++) {
      var kw = data.names[i];
      if (kw && text.indexOf(kw) !== -1) return true;
    }
    return false;
  }

  function unlockCourse(name, pathname) {
    var data = loadUnlockData();
    if (name && data.names.indexOf(name) === -1) {
      data.names.push(name);
    }
    if (pathname && data.paths.indexOf(pathname) === -1) {
      data.paths.push(pathname);
    }
    saveUnlockData(data);
  }

  function saveActivePracticeMeta(meta) {
    try {
      window.sessionStorage.setItem(ACTIVE_META_KEY, JSON.stringify(meta || {}));
    } catch (e) {
      // ignore
    }
  }

  function loadActivePracticeMeta() {
    try {
      var raw = window.sessionStorage.getItem(ACTIVE_META_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function showToast(msg) {
    var old = document.querySelector('.qy-cw-toast');
    if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'qy-cw-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    window.requestAnimationFrame(function () {
      t.classList.add('qy-show');
    });
    window.setTimeout(function () {
      t.classList.remove('qy-show');
      window.setTimeout(function () {
        if (t.parentNode) t.parentNode.removeChild(t);
      }, 220);
    }, 2400);
  }

  function loadCourseState(bankKey) {
    try {
      var raw = window.localStorage.getItem(COURSE_STATE_PREFIX + bankKey);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            answers: parsed.answers || {},
            favorites: parsed.favorites || {},
            mastered: parsed.mastered || {},
            notes: parsed.notes || {},
            currentIdx: Number(parsed.currentIdx) || 0,
            mode: parsed.mode || 'practice', // practice | recite | paper
            paperSubmitted: Boolean(parsed.paperSubmitted),
            filter: parsed.filter || 'all',
            fontSize: parsed.fontSize || 'md',
            elapsedSec: Number(parsed.elapsedSec) || 0,
          };
        }
      }
    } catch (e) {
      // ignore
    }
    return {
      answers: {},
      favorites: {},
      mastered: {},
      notes: {},
      currentIdx: 0,
      mode: 'practice',
      paperSubmitted: false,
      filter: 'all',
      fontSize: 'md',
      elapsedSec: 0,
    };
  }

  function saveCourseState(bankKey, st) {
    try {
      window.localStorage.setItem(COURSE_STATE_PREFIX + bankKey, JSON.stringify(st));
    } catch (e) {
      // ignore
    }
  }

  function syncBankProgressStorage(progressKey, done, correct) {
    try {
      var raw = window.localStorage.getItem(BANK_PROGRESS_KEY);
      var map = raw ? JSON.parse(raw) : {};
      map[progressKey] = {
        done: done,
        correct: Math.min(done, correct),
        updatedAt: Date.now(),
      };
      window.localStorage.setItem(BANK_PROGRESS_KEY, JSON.stringify(map));
    } catch (e) {
      // ignore
    }
  }

  function isAnsweredVal(ans) {
    if (ans == null) return false;
    if (Array.isArray(ans)) return ans.length > 0;
    return String(ans).trim().length > 0;
  }

  function isCorrectAnswer(q, ans) {
    if (!isAnsweredVal(ans)) return false;
    if (q.type === 'single' || q.type === 'judge' || q.type === 'shared') {
      return String(ans) === String(q.answer);
    }
    if (q.type === 'multi') {
      var a = Array.isArray(q.answer) ? q.answer.slice().sort() : [];
      var u = Array.isArray(ans) ? ans.slice().sort() : [];
      return a.length === u.length && a.every(function (v, idx) { return v === u[idx]; });
    }
    if (q.type === 'essay') {
      return typeof ans === 'string' && ans.trim().length >= 8;
    }
    return false;
  }

  function formatStandardAns(q) {
    if (q.type === 'judge') return q.answer === 'A' ? 'A（正确）' : 'B（错误）';
    if (Array.isArray(q.answer)) return q.answer.join('、');
    return String(q.answer || '');
  }

  function buildPracticePaper(bankTitle, enterpriseName, desiredCount) {
    if (!window.QYQuestionBank) return null;
    var targetTotal = Math.max(45, Math.min(90, Number(desiredCount) || 90));
    var includeHistory = /行情|行史|企业文化|进出口银行|政策性银行/.test(
      String(bankTitle || '') + ' ' + String(enterpriseName || '')
    );

    var prefixQuestions = [];
    if (includeHistory) {
      for (var i = 0; i < BANK_HISTORY_QUESTIONS.length; i++) {
        var hq = BANK_HISTORY_QUESTIONS[i];
        prefixQuestions.push({
          id: 'hq-' + (i + 1),
          globalIndex: i + 1,
          type: hq.type,
          typeLabel: hq.typeLabel,
          stem: hq.stem,
          options: hq.options.slice(),
          answer: Array.isArray(hq.answer) ? hq.answer.slice() : hq.answer,
          explanation: hq.explanation,
          score: hq.type === 'multi' ? 2 : 1,
        });
      }
    }

    var remain = Math.max(20, targetTotal - prefixQuestions.length);
    var singleC = Math.round(remain * 0.56);
    var multiC = Math.round(remain * 0.16);
    var judgeC = Math.round(remain * 0.16);
    var sharedC = Math.min(8, Math.max(4, remain - singleC - multiC - judgeC - 2));
    var essayC = Math.max(0, remain - singleC - multiC - judgeC - sharedC);

    var generated = window.QYQuestionBank.generateMockExamPaper(
      {
        single: { count: singleC, score: 1 },
        multi: { count: multiC, score: 2 },
        judge: { count: judgeC, score: 1 },
        shared: { count: sharedC, score: 2 },
        essay: { count: Math.min(3, essayC), score: 10 },
        fill: { count: 0, score: 1 },
        durationMinutes: 60,
        passScore: 60,
      },
      (enterpriseName || '') + '|' + (bankTitle || '')
    );

    var combined = prefixQuestions.slice();
    var genList = (generated && generated.questions) || [];
    for (var g = 0; g < genList.length; g++) {
      var item = genList[g];
      combined.push({
        id: 'q-' + (combined.length + 1),
        globalIndex: combined.length + 1,
        type: item.type,
        typeLabel: item.typeLabel || (item.type === 'shared' ? '资料分析' : '单选题'),
        passageTitle: item.passageTitle || '',
        passage: item.passage || '',
        stem: item.stem,
        options: item.options ? item.options.slice() : null,
        answer: Array.isArray(item.answer) ? item.answer.slice() : item.answer,
        explanation: item.explanation,
        score: item.score || 1,
      });
    }

    return {
      title: bankTitle || '专项刷题题库',
      enterpriseName: enterpriseName || '国家进出口银行',
      questions: combined,
    };
  }

  function openDocPreviewModal(docTitle, enterpriseName, bankTitle) {
    var existing = document.querySelector('.qy-cw-doc-modal-mask');
    if (existing) existing.remove();

    var mask = document.createElement('div');
    mask.className = 'qy-cw-doc-modal-mask';
    mask.innerHTML =
      '<div class="qy-cw-doc-modal" role="dialog" aria-modal="true">' +
      '  <div class="qy-cw-doc-modal__head">' +
      '    <h3>' + escHtml(docTitle) + '</h3>' +
      '    <button type="button" class="qy-cw-btn-outline" style="height:32px;" data-cw-doc-close>关闭预览</button>' +
      '  </div>' +
      '  <div class="qy-cw-doc-modal__body">' +
      '    <p style="color:#0f766e;font-weight:700;">配套备考资料阅读</p>' +
      '    <h4>一、' + escHtml(enterpriseName) + '行情行史与核心定位</h4>' +
      '    <p>1. <strong>机构定位</strong>：直属国务院领导的国有政策性银行，依托国家信用支持，服务我国对外经济贸易投资发展与国际经济合作。</p>' +
      '    <p>2. <strong>主责主业</strong>：重点支持外贸高质量发展、先进制造业“走出去”、共建“一带一路”基础设施联通与国际产能合作，独家承办中国政府“两优”贷款业务。</p>' +
      '    <p>3. <strong>资金与治理</strong>：以在境内外发行政策性金融债券为主要筹资来源，统筹做好科技金融、绿色金融、普惠金融、养老金融、数字金融“五篇大文章”。</p>' +
      '    <h4>二、高频专业知识与核心公式速记</h4>' +
      '    <p>• <strong>不良贷款率</strong> = （次级 + 可疑 + 损失类贷款）÷ 各项贷款总余额 × 100%</p>' +
      '    <p>• <strong>拨备覆盖率</strong> = 贷款损失准备 ÷ 不良贷款余额 × 100%（监管红线通常 ≥ 120%~150%）</p>' +
      '    <p>• <strong>流动性覆盖率（LCR）</strong> = 合格优质流动性资产 ÷ 未来30天现金净流出量 ≥ 100%</p>' +
      '    <p>• <strong>巴塞尔协议Ⅲ底线</strong>：核心一级资本 ≥ 4.5%，一级资本 ≥ 6.0%，总资本 ≥ 8.0%。</p>' +
      '    <h4>三、刷题配合建议</h4>' +
      '    <p>建议先浏览本讲义核心框架，再点击下方<strong>「' + escHtml(bankTitle || '行情行史刷题题库') + '」</strong>进入刷题工作台，先用“练题模式”查漏补缺，再用“背题模式”与“斩题”功能考前速记。</p>' +
      '    <div style="margin-top:16px;display:flex;gap:10px;">' +
      '      <button type="button" class="qy-cw-btn-primary" data-cw-doc-dl-now>导出讲义笔记 (.txt)</button>' +
      '    </div>' +
      '  </div>' +
      '</div>';

    document.body.appendChild(mask);
    mask.addEventListener('click', function (e) {
      if (e.target === mask) mask.remove();
    });
    mask.querySelector('[data-cw-doc-close]').addEventListener('click', function () {
      mask.remove();
    });
    var dlBtn = mask.querySelector('[data-cw-doc-dl-now]');
    if (dlBtn) {
      dlBtn.addEventListener('click', function () {
        downloadStudyNotes(docTitle, bankTitle, enterpriseName);
      });
    }
  }

  function downloadStudyNotes(docTitle, bankTitle, enterpriseName) {
    var content = [
      docTitle,
      '========================================',
      '所属企业：' + enterpriseName,
      '配套题库：' + bankTitle,
      '',
      '【高频核心考点速记】',
      '1. 中国进出口银行成立于1994年4月，为国有政策性银行，“两优”贷款指对外优惠贷款和优惠出口买方信贷。',
      '2. 商业银行资本监管（巴塞尔协议III）：核心一级 >= 4.5%，一级 >= 6%，总资本 >= 8%。',
      '3. 存款保险最高偿付限额：人民币 50 万元。',
      '4. 流动性覆盖率 LCR = 合格优质流动性资产 / 未来30天现金净流出量 >= 100%。',
      '5. 中央金融工作会议五篇大文章：科技金融、绿色金融、普惠金融、养老金融、数字金融。',
    ].join('\n');

    var blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = docTitle.replace(/\.pdf$/i, '') + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 800);
    showToast('已导出配套精编讲义');
  }

  // ---------------------------------------------------------------------------
  // Built-in Floating Calculator for Tools Menu
  // ---------------------------------------------------------------------------
  function toggleCalculator() {
    var existing = document.getElementById('qy-ps-calc');
    if (existing) {
      existing.remove();
      return;
    }
    var expr = '';
    var box = document.createElement('div');
    box.id = 'qy-ps-calc';
    box.className = 'qy-ps-calc';
    var keys = ['C', '⌫', '/', '*', '7', '8', '9', '-', '4', '5', '6', '+', '1', '2', '3', '=', '0', '.', '%', '±'];
    var keysHtml = keys
      .map(function (k) {
        return '<button type="button" class="qy-ps-calc-key ' + (k === '=' ? 'qy-ps-calc-key--eq' : '') + '" data-ck="' + k + '">' + k + '</button>';
      })
      .join('');
    box.innerHTML =
      '<div class="qy-ps-calc-head"><span>科学草稿计算器</span><button type="button" class="qy-ps-calc-close" data-ck-close>×</button></div>' +
      '<div class="qy-ps-calc-disp" data-ck-disp>0</div>' +
      '<div class="qy-ps-calc-keys">' + keysHtml + '</div>';
    document.body.appendChild(box);

    var disp = box.querySelector('[data-ck-disp]');
    box.querySelector('[data-ck-close]').addEventListener('click', function () {
      box.remove();
    });

    function safeEval(input) {
      if (!/^[0-9+\-*/.%()\s]+$/.test(input)) return '0';
      try {
        var norm = input.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
        var res = Function('"use strict";return (' + norm + ')')();
        if (!isFinite(res)) return '错误';
        return String(Math.round(res * 1000000) / 1000000);
      } catch (e) {
        return '错误';
      }
    }

    var btns = box.querySelectorAll('[data-ck]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function (e) {
        var k = e.currentTarget.getAttribute('data-ck');
        if (k === 'C') {
          expr = '';
        } else if (k === '⌫') {
          expr = expr.slice(0, -1);
        } else if (k === '±') {
          expr = expr.indexOf('-') === 0 ? expr.slice(1) : '-' + expr;
        } else if (k === '=') {
          expr = expr ? safeEval(expr) : '';
        } else {
          if (expr === '错误') expr = '';
          expr += k;
        }
        disp.textContent = expr || '0';
      });
    }
  }

  // ---------------------------------------------------------------------------
  // Unlock Checkout & Card-Key Redemption Modal (在线支付 / 卡密兑换)
  // ---------------------------------------------------------------------------
  function buildQrSvg(seedStr, accentColor) {
    var cells = [];
    var size = 21;
    var hash = 2166136261;
    var s = String(seedStr || 'QY-PAY');
    for (var i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = (hash * 16777619) >>> 0;
    }
    function isFinder(r, c) {
      var inTL = r < 7 && c < 7;
      var inTR = r < 7 && c >= size - 7;
      var inBL = r >= size - 7 && c < 7;
      if (!inTL && !inTR && !inBL) return null;
      var lr = inBL ? r - (size - 7) : r;
      var lc = inTR ? c - (size - 7) : c;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    }
    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        if (r >= 8 && r <= 12 && c >= 8 && c <= 12) continue;
        var f = isFinder(r, c);
        var filled = false;
        if (f !== null) {
          filled = f;
        } else {
          hash = (hash * 1664525 + 1013904223 + r * 31 + c * 17) >>> 0;
          filled = (hash & 1) === 1;
        }
        if (filled) {
          cells.push('<rect x="' + (c * 6 + 6) + '" y="' + (r * 6 + 6) + '" width="5.4" height="5.4" rx="1" fill="#191c1e"/>');
        }
      }
    }
    var badgeColor = accentColor || '#0ea599';
    return (
      '<svg width="138" height="138" viewBox="0 0 138 138" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="支付二维码">' +
      '<rect width="138" height="138" rx="10" fill="#ffffff"/>' +
      cells.join('') +
      '<rect x="52" y="52" width="34" height="34" rx="8" fill="#ffffff"/>' +
      '<rect x="55" y="55" width="28" height="28" rx="6" fill="' + badgeColor + '"/>' +
      '<text x="69" y="73" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800" font-family="-apple-system,sans-serif">青</text>' +
      '</svg>'
    );
  }

  function openUnlockCheckoutModal(opts) {
    var safeOpts = opts || {};
    var bankKey = String(safeOpts.bankKey || window.location.pathname || '/categories');
    var bankTitle = String(safeOpts.bankTitle || '专项真题题库');
    var enterpriseName = String(safeOpts.enterpriseName || '央国企真题');
    var fullTotalCount = Math.max(5, Number(safeOpts.fullTotalCount) || 90);
    var onUnlocked = typeof safeOpts.onUnlocked === 'function' ? safeOpts.onUnlocked : null;

    var old = document.getElementById('qy-unlock-checkout-modal');
    if (old) old.remove();

    var plans = [
      {
        id: 'single',
        name: '本套题库单买',
        price: 29,
        unit: '永久有效',
        desc: '解锁本套全部 ' + fullTotalCount + ' 题及解析',
        tag: '',
      },
      {
        id: 'quarter',
        name: '全站笔试季卡',
        price: 59,
        unit: '3 个月畅刷',
        desc: '银行/电网/烟草/央国企全站真题',
        tag: '推荐',
      },
      {
        id: 'year',
        name: '校招全站年卡',
        price: 129,
        unit: '12 个月',
        desc: '笔试真题 + 面试库 + 选岗全权限',
        tag: '超值',
      },
    ];

    var state = {
      tab: safeOpts.initialTab === 'redeem' ? 'redeem' : 'pay',
      planId: 'quarter',
      payMethod: 'wechat',
      redeemCode: '',
      redeemError: '',
      orderNo: 'QY' + String(Date.now()).slice(-10),
    };

    var mask = document.createElement('div');
    mask.id = 'qy-unlock-checkout-modal';
    mask.className = 'qy-cw-doc-modal-mask';
    document.body.appendChild(mask);

    function closeModal() {
      mask.remove();
    }

    function completeUnlock(viaLabel) {
      unlockCourse(enterpriseName, bankKey);
      closeModal();
      showToast(viaLabel + '成功！已为您解锁「' + bankTitle + '」全部 ' + fullTotalCount + ' 道真题');
      if (onUnlocked) onUnlocked();
    }

    function renderModal() {
      var activePlan = plans.find(function (p) { return p.id === state.planId; }) || plans[1];
      var isWechat = state.payMethod === 'wechat';
      var payColor = isWechat ? '#07c160' : '#1677ff';
      var payLabel = isWechat ? '微信支付' : '支付宝';

      var bodyHtml = '';
      if (state.tab === 'pay') {
        var plansHtml = plans
          .map(function (p) {
            var active = p.id === state.planId;
            return (
              '<button type="button" class="qy-uc-plan ' + (active ? 'is-active' : '') + '" data-uc-plan="' + p.id + '">' +
              '  <div class="qy-uc-plan__top">' +
              '    <span class="qy-uc-plan__name">' + escHtml(p.name) + '</span>' +
              (p.tag ? '    <span class="qy-uc-plan__tag">' + escHtml(p.tag) + '</span>' : '') +
              '  </div>' +
              '  <div class="qy-uc-plan__price"><em>¥</em>' + p.price + '<span>/ ' + escHtml(p.unit) + '</span></div>' +
              '  <div class="qy-uc-plan__desc">' + escHtml(p.desc) + '</div>' +
              '</button>'
            );
          })
          .join('');

        bodyHtml =
          '<div class="qy-uc-section-label">1. 选择开通方案</div>' +
          '<div class="qy-uc-plans">' + plansHtml + '</div>' +
          '<div class="qy-uc-section-label" style="margin-top:16px;">2. 选择支付方式并扫码</div>' +
          '<div class="qy-uc-methods">' +
          '  <button type="button" class="qy-uc-method ' + (isWechat ? 'is-active' : '') + '" data-uc-method="wechat">' +
          '    <span class="qy-uc-method__dot" style="background:#07c160"></span>微信支付' +
          '  </button>' +
          '  <button type="button" class="qy-uc-method ' + (!isWechat ? 'is-active' : '') + '" data-uc-method="alipay">' +
          '    <span class="qy-uc-method__dot" style="background:#1677ff"></span>支付宝' +
          '  </button>' +
          '</div>' +
          '<div class="qy-uc-qrbox">' +
          '  <div class="qy-uc-qrbox__code">' + buildQrSvg(state.orderNo + '|' + activePlan.id + '|' + state.payMethod, payColor) + '</div>' +
          '  <div class="qy-uc-qrbox__info">' +
          '    <div class="qy-uc-qrbox__amount">实付金额：<strong>¥ ' + activePlan.price + '.00</strong></div>' +
          '    <p class="qy-uc-qrbox__tip">请打开 <strong>' + payLabel + '</strong> 扫一扫完成付款，支付成功后当前页面立即自动解锁全部 ' + fullTotalCount + ' 道真题与名师解析。</p>' +
          '    <div class="qy-uc-qrbox__meta">订单号：' + escHtml(state.orderNo) + ' · 账号：青云学员</div>' +
          '    <div class="qy-uc-qrbox__actions">' +
          '      <button type="button" class="qy-cw-btn-primary" data-uc-confirm-pay>已完成支付，立即解锁</button>' +
          '      <a href="/pricing" class="qy-uc-link">查看全部会员方案 →</a>' +
          '    </div>' +
          '  </div>' +
          '</div>';
      } else {
        bodyHtml =
          '<div class="qy-uc-redeem">' +
          '  <div class="qy-uc-section-label">输入激活卡密 / 兑换码</div>' +
          '  <p class="qy-uc-redeem__hint">如果您已通过官方店铺、助教老师或活动获取了题库激活卡密，在此输入即可即时兑换并解锁「' + escHtml(bankTitle) + '」全部真题。</p>' +
          '  <div class="qy-uc-redeem__row">' +
          '    <input type="text" class="qy-uc-redeem__input" id="qy-uc-code-input" value="' + escHtml(state.redeemCode) + '" placeholder="请输入卡密，例如：QY-2026-VIP888" autocomplete="off" />' +
          '    <button type="button" class="qy-cw-btn-primary" data-uc-submit-code>立即兑换解锁</button>' +
          '  </div>' +
          (state.redeemError ? '  <div class="qy-uc-redeem__err">' + escHtml(state.redeemError) + '</div>' : '') +
          '  <div class="qy-uc-redeem__sample">' +
          '    <span>还没有卡密？</span>' +
          '    <button type="button" class="qy-uc-link-btn" data-uc-fill-demo>填入演示卡密 QY-2026-VIP888</button>' +
          '    <span>·</span>' +
          '    <button type="button" class="qy-uc-link-btn" data-uc-switch-tab="pay">切换在线支付</button>' +
          '    <span>·</span>' +
          '    <a href="/redeem" class="qy-uc-link">前往独立兑换页 →</a>' +
          '  </div>' +
          '</div>';
      }

      mask.innerHTML =
        '<div class="qy-cw-doc-modal qy-uc-modal" role="dialog" aria-modal="true" aria-label="解锁完整题库">' +
        '  <div class="qy-cw-doc-modal__head">' +
        '    <div>' +
        '      <h3>解锁完整题库 · ' + escHtml(bankTitle) + '</h3>' +
        '      <div class="qy-uc-sub">共 ' + fullTotalCount + ' 道历年真题 · 开通后永久同步做题记录、错题本与名师解析</div>' +
        '    </div>' +
        '    <button type="button" class="qy-cw-btn-outline" style="height:32px;" data-uc-close>关闭</button>' +
        '  </div>' +
        '  <div class="qy-uc-tabs" role="tablist">' +
        '    <button type="button" class="qy-uc-tab ' + (state.tab === 'pay' ? 'is-active' : '') + '" data-uc-tab="pay" role="tab" aria-selected="' + (state.tab === 'pay' ? 'true' : 'false') + '">在线支付开通</button>' +
        '    <button type="button" class="qy-uc-tab ' + (state.tab === 'redeem' ? 'is-active' : '') + '" data-uc-tab="redeem" role="tab" aria-selected="' + (state.tab === 'redeem' ? 'true' : 'false') + '">卡密兑换激活</button>' +
        '  </div>' +
        '  <div class="qy-cw-doc-modal__body qy-uc-body">' + bodyHtml + '</div>' +
        '</div>';

      // Bind modal interactions
      var closeBtn = mask.querySelector('[data-uc-close]');
      if (closeBtn) closeBtn.addEventListener('click', closeModal);

      var tabBtns = mask.querySelectorAll('[data-uc-tab], [data-uc-switch-tab]');
      for (var t = 0; t < tabBtns.length; t++) {
        tabBtns[t].addEventListener('click', function () {
          state.tab = this.getAttribute('data-uc-tab') || this.getAttribute('data-uc-switch-tab') || 'pay';
          state.redeemError = '';
          renderModal();
        });
      }

      var planBtns = mask.querySelectorAll('[data-uc-plan]');
      for (var p = 0; p < planBtns.length; p++) {
        planBtns[p].addEventListener('click', function () {
          state.planId = this.getAttribute('data-uc-plan') || 'quarter';
          renderModal();
        });
      }

      var methodBtns = mask.querySelectorAll('[data-uc-method]');
      for (var m = 0; m < methodBtns.length; m++) {
        methodBtns[m].addEventListener('click', function () {
          state.payMethod = this.getAttribute('data-uc-method') || 'wechat';
          renderModal();
        });
      }

      var confirmPayBtn = mask.querySelector('[data-uc-confirm-pay]');
      if (confirmPayBtn) {
        confirmPayBtn.addEventListener('click', function () {
          completeUnlock(payLabel + '开通');
        });
      }

      var codeInput = mask.querySelector('#qy-uc-code-input');
      if (codeInput) {
        codeInput.addEventListener('input', function () {
          state.redeemCode = this.value;
          state.redeemError = '';
        });
        codeInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            var submitBtn = mask.querySelector('[data-uc-submit-code]');
            if (submitBtn) submitBtn.click();
          }
        });
      }

      var fillDemoBtn = mask.querySelector('[data-uc-fill-demo]');
      if (fillDemoBtn) {
        fillDemoBtn.addEventListener('click', function () {
          state.redeemCode = 'QY-2026-VIP888';
          state.redeemError = '';
          renderModal();
          var inp = mask.querySelector('#qy-uc-code-input');
          if (inp) inp.focus();
        });
      }

      var submitCodeBtn = mask.querySelector('[data-uc-submit-code]');
      if (submitCodeBtn) {
        submitCodeBtn.addEventListener('click', function () {
          var clean = String(state.redeemCode || '').trim().toUpperCase();
          if (clean.length < 6) {
            state.redeemError = '请输入完整的激活卡密（不少于 6 位字符），例如 QY-2026-VIP888';
            renderModal();
            return;
          }
          completeUnlock('卡密兑换');
        });
      }
    }

    mask.addEventListener('click', function (e) {
      if (e.target === mask) closeModal();
    });

    renderModal();
  }

  // ---------------------------------------------------------------------------
  // Core Practice Studio Renderer (Matches Reference Image 3!)
  // Used in BOTH Full-Screen Overlay (#qy-practice-overlay) & Inline Workspace
  // ---------------------------------------------------------------------------
  var activeControllerCleanup = null;

  function renderPracticeStudioInto(container, opts) {
    if (typeof activeControllerCleanup === 'function') {
      activeControllerCleanup();
      activeControllerCleanup = null;
    }

    var bankKey = opts.bankKey || window.location.pathname;
    var progressKey = opts.progressKey || 'bank:' + bankKey;
    var bankTitle = opts.bankTitle || '专项刷题题库';
    var enterpriseName = opts.enterpriseName || '国家进出口银行';
    var trialMode = Boolean(opts.trialMode);
    var trialLimit = trialMode ? Math.max(1, Number(opts.trialLimit) || 5) : 0;
    var fullTotalCount = Math.max(5, Number(opts.fullTotalCount) || Number(opts.totalCount) || 90);
    var totalCount = trialMode ? trialLimit : (Number(opts.totalCount) || 90);
    var onBack = typeof opts.onBack === 'function' ? opts.onBack : null;
    var onStatsChange = typeof opts.onStatsChange === 'function' ? opts.onStatsChange : null;

    var paper = buildPracticePaper(bankTitle, enterpriseName, fullTotalCount);
    if (!paper) return null;
    if (trialMode && paper.questions.length > trialLimit) {
      paper.questions = paper.questions.slice(0, trialLimit);
    }

    var state = loadCourseState(bankKey);
    var pendingMulti = {};
    var paperPeek = {};
    var showToolsPop = false;
    var openNoteEditor = false;
    var openErrorReport = false;
    var timerInterval = null;
    var destroyed = false;

    function computeStats() {
      var correct = 0;
      var wrong = 0;
      var answered = 0;
      var favCount = 0;
      var masteredCount = 0;
      var total = paper.questions.length;
      for (var i = 0; i < total; i++) {
        var q = paper.questions[i];
        var ans = state.answers[q.id];
        if (isAnsweredVal(ans)) {
          answered++;
          if (state.mode !== 'paper' || state.paperSubmitted) {
            if (isCorrectAnswer(q, ans)) correct++;
            else wrong++;
          }
        }
        if (state.favorites[q.id]) favCount++;
        if (state.mastered[q.id]) masteredCount++;
      }
      var unanswered = Math.max(0, total - answered);
      var gradedTotal = correct + wrong;
      var accuracy = gradedTotal > 0 ? Math.round((correct / gradedTotal) * 100) : 0;
      return {
        total: total,
        correct: correct,
        wrong: wrong,
        answered: answered,
        unanswered: unanswered,
        favCount: favCount,
        masteredCount: masteredCount,
        accuracy: accuracy,
      };
    }

    function getFilteredList() {
      var list = paper.questions.slice();
      if (state.filter === 'wrong') {
        list = list.filter(function (q) {
          var ans = state.answers[q.id];
          return isAnsweredVal(ans) && !isCorrectAnswer(q, ans);
        });
      } else if (state.filter === 'favorites') {
        list = list.filter(function (q) { return Boolean(state.favorites[q.id]); });
      } else if (state.filter === 'unmastered') {
        list = list.filter(function (q) { return !state.mastered[q.id]; });
      } else if (state.filter && state.filter !== 'all') {
        list = list.filter(function (q) { return q.type === state.filter; });
      }
      return list;
    }

    function openStatsModal() {
      var stats = computeStats();
      var old = document.querySelector('.qy-cw-doc-modal-mask');
      if (old) old.remove();

      var mask = document.createElement('div');
      mask.className = 'qy-cw-doc-modal-mask';
      mask.innerHTML =
        '<div class="qy-cw-doc-modal" role="dialog" aria-modal="true" style="max-width:560px;">' +
        '  <div class="qy-cw-doc-modal__head">' +
        '    <h3>答题结果统计 · ' + escHtml(bankTitle) + '</h3>' +
        '    <button type="button" class="qy-cw-btn-outline" style="height:32px;" data-ps-stats-close>关闭</button>' +
        '  </div>' +
        '  <div class="qy-cw-doc-modal__body">' +
        '    <div class="qy-ps-stats-grid">' +
        '      <div class="qy-ps-stats-box"><strong style="color:#059669">' + stats.correct + '</strong><span>答对题数</span></div>' +
        '      <div class="qy-ps-stats-box"><strong style="color:#dc2626">' + stats.wrong + '</strong><span>答错题数</span></div>' +
        '      <div class="qy-ps-stats-box"><strong>' + stats.accuracy + '%</strong><span>当前正确率</span></div>' +
        '      <div class="qy-ps-stats-box"><strong style="color:#0f766e">' + stats.masteredCount + '</strong><span>已斩题数</span></div>' +
        '    </div>' +
        '    <p style="font-size:13.5px;color:#556663;">本次刷题累计用时 <strong>' + formatHms(state.elapsedSec) + '</strong>，已答 <strong>' + stats.answered + '</strong> / ' + stats.total + ' 题，未答 ' + stats.unanswered + ' 题，收藏 ' + stats.favCount + ' 题。</p>' +
        '    <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;">' +
        (stats.wrong > 0 ? '<button type="button" class="qy-cw-btn-primary" data-ps-only-wrong>只练错题 (' + stats.wrong + '题)</button>' : '') +
        '      <button type="button" class="qy-cw-btn-outline" data-ps-stats-close-btn>继续练题</button>' +
        '    </div>' +
        '  </div>' +
        '</div>';

      document.body.appendChild(mask);
      mask.addEventListener('click', function (e) {
        if (e.target === mask) mask.remove();
      });
      var closes = mask.querySelectorAll('[data-ps-stats-close], [data-ps-stats-close-btn]');
      for (var c = 0; c < closes.length; c++) {
        closes[c].addEventListener('click', function () { mask.remove(); });
      }
      var onlyWrong = mask.querySelector('[data-ps-only-wrong]');
      if (onlyWrong) {
        onlyWrong.addEventListener('click', function () {
          state.filter = 'wrong';
          state.currentIdx = 0;
          saveCourseState(bankKey, state);
          mask.remove();
          render();
        });
      }
    }

    function updateTimerDom() {
      var el = container.querySelector('[data-ps-timer]');
      if (el) el.textContent = formatHms(state.elapsedSec);
    }

    timerInterval = window.setInterval(function () {
      if (destroyed) return;
      state.elapsedSec = (state.elapsedSec || 0) + 1;
      updateTimerDom();
      if (state.elapsedSec % 5 === 0) {
        saveCourseState(bankKey, state);
      }
    }, 1000);

    function onKeyDown(e) {
      if (destroyed) return;
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable)) return;
      if (e.key === 'ArrowLeft') {
        if (state.currentIdx > 0) {
          e.preventDefault();
          state.currentIdx--;
          openNoteEditor = false;
          openErrorReport = false;
          saveCourseState(bankKey, state);
          render();
        }
      } else if (e.key === 'ArrowRight') {
        var list = getFilteredList();
        if (state.currentIdx < list.length - 1) {
          e.preventDefault();
          state.currentIdx++;
          openNoteEditor = false;
          openErrorReport = false;
          saveCourseState(bankKey, state);
          render();
        }
      } else if (e.key === 'Escape' && onBack && document.getElementById('qy-practice-overlay')) {
        onBack();
      }
    }
    window.addEventListener('keydown', onKeyDown);

    function filterLabelText(f) {
      var map = {
        wrong: '仅看错题',
        favorites: '仅看收藏',
        unmastered: '未斩题目',
        single: '仅看单选题',
        multi: '仅看多选题',
        judge: '仅看判断题',
        shared: '仅看资料分析',
        essay: '仅看问答题',
      };
      return map[f] || '';
    }

    function render() {
      if (destroyed) return;
      var stats = computeStats();
      syncBankProgressStorage(progressKey, stats.answered, stats.correct);
      if (onStatsChange) onStatsChange(stats, paper.questions.length);

      var list = getFilteredList();
      if (state.currentIdx >= list.length) state.currentIdx = Math.max(0, list.length - 1);
      var q = list[state.currentIdx] || null;

      var modes = [
        { id: 'practice', label: '练题模式' },
        { id: 'recite', label: '背题模式' },
        { id: 'paper', label: '整卷作答' },
      ];

      var modeTabsHtml = modes
        .map(function (m) {
          return (
            '<button type="button" class="qy-ps-mode-tab ' +
            (state.mode === m.id ? 'qy-active' : '') +
            '" data-ps-mode="' + m.id + '">' +
            m.label +
            '</button>'
          );
        })
        .join('');

      var toolsPopoverHtml = '';
      if (showToolsPop) {
        var filterChips = [
          { id: 'all', label: '全部题目' },
          { id: 'wrong', label: '错题(' + stats.wrong + ')' },
          { id: 'favorites', label: '收藏(' + stats.favCount + ')' },
          { id: 'unmastered', label: '未斩题' },
          { id: 'single', label: '单选题' },
          { id: 'multi', label: '多选题' },
          { id: 'judge', label: '判断题' },
          { id: 'shared', label: '资料分析' },
        ];
        toolsPopoverHtml =
          '<div class="qy-ps-tools-pop" data-ps-tools-pop>' +
          '  <div class="qy-ps-pop-sec">' +
          '    <div class="qy-ps-pop-label">刷题工具</div>' +
          '    <div class="qy-ps-pop-row">' +
          '      <button type="button" class="qy-ps-chip" data-ps-tool-calc>草稿计算器</button>' +
          '      <button type="button" class="qy-ps-chip" data-ps-tool-reset>重置本卷进度</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="qy-ps-pop-sec">' +
          '    <div class="qy-ps-pop-label">字号调节</div>' +
          '    <div class="qy-ps-pop-row">' +
          '      <button type="button" class="qy-ps-chip ' + (state.fontSize === 'sm' ? 'qy-active' : '') + '" data-ps-font="sm">小号</button>' +
          '      <button type="button" class="qy-ps-chip ' + (state.fontSize === 'md' ? 'qy-active' : '') + '" data-ps-font="md">标准</button>' +
          '      <button type="button" class="qy-ps-chip ' + (state.fontSize === 'lg' ? 'qy-active' : '') + '" data-ps-font="lg">大号</button>' +
          '    </div>' +
          '  </div>' +
          '  <div class="qy-ps-pop-sec">' +
          '    <div class="qy-ps-pop-label">题目筛选</div>' +
          '    <div class="qy-ps-pop-row">' +
          filterChips
            .map(function (fc) {
              return (
                '<button type="button" class="qy-ps-chip ' +
                (state.filter === fc.id ? 'qy-active' : '') +
                '" data-ps-filter="' + fc.id + '">' +
                fc.label +
                '</button>'
              );
            })
            .join('') +
          '    </div>' +
          '  </div>' +
          '</div>';
      }

      // Left Question Card HTML
      var questionCardHtml = '';
      if (!q) {
        questionCardHtml =
          '<div class="qy-cw-empty">' +
          '  <p style="font-weight:700;color:#191c1e;font-size:15px;margin-bottom:8px;">当前筛选条件下暂无题目</p>' +
          '  <p style="margin-bottom:18px;">答错、收藏或未斩题目会自动同步到这里，你可以先返回全部题目继续刷题。</p>' +
          '  <button type="button" class="qy-cw-btn-primary" data-ps-clear-filter>查看全部题目</button>' +
          '</div>';
      } else {
        var userAns = state.answers[q.id];
        var isAnswered = isAnsweredVal(userAns);
        var isFaved = Boolean(state.favorites[q.id]);
        var isMastered = Boolean(state.mastered[q.id]);
        var hasNote = Boolean(state.notes[q.id] && String(state.notes[q.id]).trim());
        var isPaperPeeked = state.mode === 'paper' && !state.paperSubmitted && Boolean(paperPeek[q.id]);
        var revealAnswer =
          state.mode === 'recite' ||
          (state.mode === 'practice' && isAnswered) ||
          (state.mode === 'paper' && (state.paperSubmitted || isPaperPeeked));
        var isOk = isAnswered && isCorrectAnswer(q, userAns);

        var bodyHtml = '';
        if (q.passage) {
          bodyHtml +=
            '<div class="qy-ps-passage">' +
            '  <div class="qy-ps-passage__title">' + escHtml(q.passageTitle || '【资料分析材料】') + '</div>' +
            '  <div>' + escHtml(q.passage) + '</div>' +
            '</div>';
        }

        bodyHtml += '<p class="qy-ps-stem">' + escHtml(q.stem) + '</p>';

        // Action Bar ([查看答案 in paper mode] | 收藏题目 | 写笔记 | 题目纠错 | 斩题)
        bodyHtml +=
          '<div class="qy-ps-action-bar">' +
          (state.mode === 'paper' && !state.paperSubmitted
            ? '  <button type="button" class="qy-ps-action-link qy-ps-peek-btn ' +
              (isPaperPeeked ? 'qy-peek-open' : '') +
              '" data-ps-paper-peek aria-pressed="' +
              (isPaperPeeked ? 'true' : 'false') +
              '">' +
              (isPaperPeeked ? '收起答案' : '查看答案') +
              '</button>'
            : '') +
          '  <button type="button" class="qy-ps-action-link ' + (isFaved ? 'qy-faved' : '') + '" data-ps-fav>' +
          (isFaved ? '★ 已收藏' : '收藏题目') +
          '</button>' +
          '  <button type="button" class="qy-ps-action-link" data-ps-note-toggle>' +
          (hasNote ? '写笔记 (已记)' : '写笔记') +
          '</button>' +
          '  <button type="button" class="qy-ps-action-link" data-ps-report-toggle>题目纠错</button>' +
          '  <button type="button" class="qy-ps-action-link ' + (isMastered ? 'qy-mastered' : '') + '" data-ps-master>' +
          (isMastered ? '✓ 已斩题' : '斩题') +
          '</button>' +
          '</div>';

        // Options Rendering
        if (q.type === 'single' || q.type === 'judge' || q.type === 'shared') {
          bodyHtml += '<div class="qy-ps-options">';
          var optsArr = q.options || [];
          for (var o = 0; o < optsArr.length; o++) {
            var letter = LETTERS[o];
            var optCls = 'qy-ps-opt';
            var statusTag = '';
            if (revealAnswer) {
              if (letter === q.answer) {
                optCls += ' qy-right';
                statusTag = '<span class="qy-ps-opt__status">✓ 正确答案</span>';
              } else if (userAns === letter && letter !== q.answer) {
                optCls += ' qy-wrong';
                statusTag = '<span class="qy-ps-opt__status">✕ 你的选择</span>';
              }
            } else if (userAns === letter) {
              optCls += ' qy-selected';
            }
            bodyHtml +=
              '<button type="button" class="' + optCls + '" data-ps-pick="' + letter + '">' +
              '  <span class="qy-ps-opt__letter">' + letter + '</span>' +
              '  <span class="qy-ps-opt__text">' + escHtml(optsArr[o]) + '</span>' +
              statusTag +
              '</button>';
          }
          bodyHtml += '</div>';
        } else if (q.type === 'multi') {
          var chosen =
            state.mode === 'paper'
              ? Array.isArray(userAns) ? userAns : []
              : isAnswered
                ? userAns
                : pendingMulti[q.id] || [];
          var ansArr = Array.isArray(q.answer) ? q.answer : [];
          bodyHtml += '<div class="qy-ps-options">';
          var mOpts = q.options || [];
          for (var mo = 0; mo < mOpts.length; mo++) {
            var ml = LETTERS[mo];
            var pickedM = chosen.indexOf(ml) !== -1;
            var rightM = ansArr.indexOf(ml) !== -1;
            var mCls = 'qy-ps-opt';
            var mTag = '';
            if (revealAnswer) {
              if (rightM) {
                mCls += ' qy-right';
                mTag = '<span class="qy-ps-opt__status">✓ 正确项</span>';
              } else if (pickedM && !rightM) {
                mCls += ' qy-wrong';
                mTag = '<span class="qy-ps-opt__status">✕ 错选</span>';
              }
            } else if (pickedM) {
              mCls += ' qy-selected';
            }
            bodyHtml +=
              '<button type="button" class="' + mCls + '" data-ps-multi-pick="' + ml + '">' +
              '  <span class="qy-ps-opt__letter qy-ps-opt__letter--sq">' + ml + '</span>' +
              '  <span class="qy-ps-opt__text">' + escHtml(mOpts[mo]) + '</span>' +
              mTag +
              '</button>';
          }
          bodyHtml += '</div>';
          if (state.mode === 'practice' && !isAnswered) {
            bodyHtml +=
              '<div class="qy-ps-multi-submit-row">' +
              '  <button type="button" class="qy-cw-btn-primary" data-ps-multi-submit ' +
              (chosen.length === 0 ? 'disabled' : '') +
              '>确认提交多选答案</button>' +
              '</div>';
          }
        } else if (q.type === 'essay') {
          var essayText = typeof userAns === 'string' ? userAns : '';
          bodyHtml +=
            '<div class="qy-ps-textarea-wrap">' +
            '  <textarea class="qy-ps-textarea" data-ps-essay-text placeholder="在此输入你的作答要点，保存后可对照参考答案解析...">' +
            escHtml(essayText) +
            '</textarea>' +
            '  <div style="margin-top:12px;">' +
            '    <button type="button" class="qy-cw-btn-primary" data-ps-essay-submit>保存作答并查看参考要点</button>' +
            '  </div>' +
            '</div>';
        }

        // Answer & Explanation Card
        if (revealAnswer) {
          var vCls = isAnswered ? (isOk ? 'qy-ps-verdict--ok' : 'qy-ps-verdict--wrong') : 'qy-ps-verdict--study';
          var vText =
            state.mode === 'recite'
              ? '背题模式 · 答案与名师解析'
              : isAnswered
                ? q.type === 'essay'
                  ? '已保存作答 · 请对照参考要点自评'
                  : isOk
                    ? '回答正确！'
                    : isPaperPeeked
                      ? '回答错误 · 交卷前仍可修改选项'
                      : '回答错误 · 已自动归入错题筛选'
                : isPaperPeeked
                  ? '整卷作答 · 参考答案与解析'
                  : '本题未作答 · 参考解析';

          bodyHtml +=
            '<div class="qy-ps-explain">' +
            '  <div class="qy-ps-explain-head">' +
            '    <span class="qy-ps-verdict ' + vCls + '">' + vText + '</span>' +
            '    <div style="display:flex;align-items:center;gap:8px;">' +
            '      <span class="qy-ps-type-badge">正确答案：' + escHtml(formatStandardAns(q)) + '</span>' +
            (state.mode === 'practice' && isAnswered
              ? '<button type="button" class="qy-ps-chip" data-ps-redo>重做本题</button>'
              : '') +
            (isPaperPeeked
              ? '<button type="button" class="qy-ps-chip" data-ps-paper-peek>收起解析</button>'
              : '') +
            '    </div>' +
            '  </div>' +
            '  <p class="qy-ps-explain-text"><strong>解析：</strong>' + escHtml(q.explanation || '请结合核心考点系统掌握本题。') + '</p>' +
            '</div>';
        }

        // Inline Note Editor
        if (openNoteEditor) {
          bodyHtml +=
            '<div class="qy-ps-inline-panel">' +
            '  <div class="qy-ps-inline-panel__head">' +
            '    <span>我的本题笔记（自动本地保存）</span>' +
            '    <button type="button" class="qy-ps-action-link" data-ps-note-toggle>收起</button>' +
            '  </div>' +
            '  <textarea class="qy-ps-note-input" data-ps-note-input placeholder="记下本题口诀、易错点或相关考点...">' +
            escHtml(state.notes[q.id] || '') +
            '</textarea>' +
            '</div>';
        }

        // Inline Error Report Panel
        if (openErrorReport) {
          bodyHtml +=
            '<div class="qy-ps-inline-panel">' +
            '  <div class="qy-ps-inline-panel__head">' +
            '    <span>题目纠错反馈</span>' +
            '    <button type="button" class="qy-ps-action-link" data-ps-report-toggle>取消</button>' +
            '  </div>' +
            '  <textarea class="qy-ps-note-input" data-ps-report-input placeholder="请简要说明错别字、答案争议或解析问题，教研老师会及时核查修正..."></textarea>' +
            '  <div style="margin-top:8px;display:flex;justify-content:flex-end;">' +
            '    <button type="button" class="qy-cw-btn-primary" style="height:32px;font-size:12.5px;" data-ps-report-send>提交纠错</button>' +
            '  </div>' +
            '</div>';
        }

        questionCardHtml =
          '<div class="qy-ps-card-head">' +
          '  <div class="qy-ps-card-head-left">' +
          '    <span class="qy-ps-type-badge">' + escHtml(q.typeLabel || '单选题') + '</span>' +
          (isMastered ? '<span class="qy-ps-type-badge qy-ps-type-badge--mastered">✓ 已斩题</span>' : '') +
          (state.filter !== 'all'
            ? '<button type="button" class="qy-ps-filter-pill" data-ps-clear-filter>' + escHtml(filterLabelText(state.filter)) + ' ×</button>'
            : '') +
          '  </div>' +
          '  <span class="qy-ps-qindex">第 ' + (state.currentIdx + 1) + ' / ' + list.length + ' 题</span>' +
          '</div>' +
          bodyHtml;
      }

      // Right Answer Sheet Cells (5-column rounded square grid)
      var cellsHtml = list
        .map(function (item, idx) {
          var ans = state.answers[item.id];
          var answered = isAnsweredVal(ans);
          var cls = 'qy-ps-cell';
          if (state.mastered[item.id]) {
            cls += ' qy-mastered';
          } else if (answered) {
            if (state.mode === 'paper' && !state.paperSubmitted) {
              cls += ' qy-answered';
            } else {
              cls += isCorrectAnswer(item, ans) ? ' qy-ok' : ' qy-wrong';
            }
          }
          if (state.favorites[item.id]) cls += ' qy-faved';
          if (idx === state.currentIdx) cls += ' qy-cur';
          return '<button type="button" class="' + cls + '" data-ps-jump="' + idx + '">' + (idx + 1) + '</button>';
        })
        .join('');

      var fontCls = state.fontSize === 'sm' ? 'qy-ps-font-sm' : state.fontSize === 'lg' ? 'qy-ps-font-lg' : '';

      container.innerHTML =
        '<div class="qy-ps-shell ' + fontCls + '">' +
        '  <header class="qy-ps-topbar">' +
        '    <div class="qy-ps-topbar__left">' +
        '      <button type="button" class="qy-ps-back-btn" data-ps-back>← 返回</button>' +
        '      <h1 class="qy-ps-title" title="' + escHtml(bankTitle) + '">' + escHtml(bankTitle) + '</h1>' +
        '      <div class="qy-ps-mode-seg" role="tablist" aria-label="练题模式切换">' + modeTabsHtml + '</div>' +
        '    </div>' +
        '    <div class="qy-ps-topbar__right">' +
        '      <span class="qy-ps-timer" data-ps-timer>' + formatHms(state.elapsedSec) + '</span>' +
        '      <button type="button" class="qy-ps-tools-btn ' + (showToolsPop ? 'qy-open' : '') + '" data-ps-tools-btn>工具</button>' +
        toolsPopoverHtml +
        '    </div>' +
        '  </header>' +
        '  <div class="qy-ps-body">' +
        '    <div class="qy-ps-container">' +
        '      <section class="qy-ps-card">' + questionCardHtml + '</section>' +
        '      <aside class="qy-ps-sheet" aria-label="答题卡">' +
        '        <div class="qy-ps-sheet-head">' +
        '          <div>' +
        '            <div class="qy-ps-sheet-kicker">' + (trialMode ? '免费试做 · 前 ' + trialLimit + ' 题' : '答题进度') + '</div>' +
        '            <h2 class="qy-ps-sheet-title">答题卡</h2>' +
        '            <div class="qy-ps-sheet-sub">当前第 ' + (list.length ? state.currentIdx + 1 : 0) + ' 题，共 ' + list.length + ' 题' + (trialMode ? '（全卷 ' + fullTotalCount + ' 题）' : '') + '</div>' +
        '          </div>' +
        '          <button type="button" class="qy-ps-stats-link" data-ps-open-stats>结果统计</button>' +
        '        </div>' +
        '        <div class="qy-ps-kpi-row">' +
        '          <div class="qy-ps-kpi-tile"><div class="qy-ps-kpi-tile__num ' + (stats.correct > 0 ? 'qy-ps-kpi-tile__num--ok' : '') + '">' + stats.correct + '</div><div class="qy-ps-kpi-tile__label">正确</div></div>' +
        '          <div class="qy-ps-kpi-tile"><div class="qy-ps-kpi-tile__num ' + (stats.wrong > 0 ? 'qy-ps-kpi-tile__num--wrong' : '') + '">' + stats.wrong + '</div><div class="qy-ps-kpi-tile__label">错误</div></div>' +
        '          <div class="qy-ps-kpi-tile"><div class="qy-ps-kpi-tile__num ' + (stats.answered > 0 ? 'qy-ps-kpi-tile__num--done' : '') + '">' + stats.answered + '</div><div class="qy-ps-kpi-tile__label">已答</div></div>' +
        '          <div class="qy-ps-kpi-tile"><div class="qy-ps-kpi-tile__num">' + stats.unanswered + '</div><div class="qy-ps-kpi-tile__label">未答</div></div>' +
        '        </div>' +
        '        <div class="qy-ps-grid">' + cellsHtml + '</div>' +
        (trialMode
          ? '        <div class="qy-ps-trial-card">' +
            '          <div class="qy-ps-trial-card__title">免费试做前 ' + trialLimit + ' 题</div>' +
            '          <p class="qy-ps-trial-card__desc">本套题库共 ' + fullTotalCount + ' 道历年真题，开通后即可在本页直接解锁全部题目与解析。</p>' +
            '          <button type="button" class="qy-ps-trial-card__btn" data-ps-unlock-full>立即解锁全部真题</button>' +
            '        </div>'
          : '') +
        '      </aside>' +
        '    </div>' +
        '  </div>' +
        '  <footer class="qy-ps-footer">' +
        '    <div class="qy-ps-footer-btns">' +
        '      <button type="button" class="qy-ps-nav-prev" data-ps-prev ' + (state.currentIdx <= 0 ? 'disabled' : '') + '>上一题</button>' +
        (state.mode === 'paper' && !state.paperSubmitted
          ? '<button type="button" class="qy-ps-nav-submit" data-ps-paper-submit>提交整卷 (' + stats.answered + '/' + stats.total + ')</button>'
          : '') +
        '      <button type="button" class="qy-ps-nav-next" data-ps-next ' + (state.currentIdx >= list.length - 1 ? 'disabled' : '') + '>下一题</button>' +
        '    </div>' +
        '    <div class="qy-ps-kbd-hint">键盘快捷切题：← 上一题 · → 下一题</div>' +
        '  </footer>' +
        '</div>';

      // Bind Back Button
      var backBtn = container.querySelector('[data-ps-back]');
      if (backBtn) {
        backBtn.addEventListener('click', function () {
          if (onBack) {
            onBack();
          } else if (window.history.length > 1) {
            window.history.back();
          } else {
            window.location.href = '/categories';
          }
        });
      }

      // Bind Trial Full Unlock CTA -> Open Payment / Card-Key Redemption Modal
      var unlockFullBtn = container.querySelector('[data-ps-unlock-full]');
      if (unlockFullBtn) {
        unlockFullBtn.addEventListener('click', function () {
          openUnlockCheckoutModal({
            bankKey: bankKey,
            bankTitle: bankTitle,
            enterpriseName: enterpriseName,
            fullTotalCount: fullTotalCount,
            onUnlocked: function () {
              renderPracticeStudioInto(container, {
                bankKey: bankKey,
                progressKey: progressKey,
                bankTitle: bankTitle,
                enterpriseName: enterpriseName,
                totalCount: fullTotalCount,
                fullTotalCount: fullTotalCount,
                trialMode: false,
                onBack: onBack,
                onStatsChange: onStatsChange,
              });
            },
          });
        });
      }

      // Bind Mode Switcher
      var modeBtns = container.querySelectorAll('[data-ps-mode]');
      for (var m = 0; m < modeBtns.length; m++) {
        modeBtns[m].addEventListener('click', function (e) {
          var nextMode = e.currentTarget.getAttribute('data-ps-mode');
          state.mode = nextMode;
          if (nextMode === 'paper') {
            state.paperSubmitted = false;
            paperPeek = {};
          }
          showToolsPop = false;
          saveCourseState(bankKey, state);
          render();
        });
      }

      // Bind Tools Popover
      var toolsBtn = container.querySelector('[data-ps-tools-btn]');
      if (toolsBtn) {
        toolsBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          showToolsPop = !showToolsPop;
          render();
        });
      }

      var calcBtn = container.querySelector('[data-ps-tool-calc]');
      if (calcBtn) {
        calcBtn.addEventListener('click', function () {
          showToolsPop = false;
          render();
          toggleCalculator();
        });
      }

      var resetToolBtn = container.querySelector('[data-ps-tool-reset]');
      if (resetToolBtn) {
        resetToolBtn.addEventListener('click', function () {
          state.answers = {};
          state.mastered = {};
          state.paperSubmitted = false;
          paperPeek = {};
          state.currentIdx = 0;
          state.elapsedSec = 0;
          showToolsPop = false;
          saveCourseState(bankKey, state);
          showToast('已重置本卷练题记录');
          render();
        });
      }

      var fontBtns = container.querySelectorAll('[data-ps-font]');
      for (var f = 0; f < fontBtns.length; f++) {
        fontBtns[f].addEventListener('click', function (e) {
          state.fontSize = e.currentTarget.getAttribute('data-ps-font');
          saveCourseState(bankKey, state);
          render();
        });
      }

      var filterBtns = container.querySelectorAll('[data-ps-filter]');
      for (var fb = 0; fb < filterBtns.length; fb++) {
        filterBtns[fb].addEventListener('click', function (e) {
          state.filter = e.currentTarget.getAttribute('data-ps-filter');
          state.currentIdx = 0;
          showToolsPop = false;
          saveCourseState(bankKey, state);
          render();
        });
      }

      var clearFilterBtns = container.querySelectorAll('[data-ps-clear-filter]');
      for (var cf = 0; cf < clearFilterBtns.length; cf++) {
        clearFilterBtns[cf].addEventListener('click', function () {
          state.filter = 'all';
          state.currentIdx = 0;
          saveCourseState(bankKey, state);
          render();
        });
      }

      // Stats Modal
      var statsBtn = container.querySelector('[data-ps-open-stats]');
      if (statsBtn) {
        statsBtn.addEventListener('click', openStatsModal);
      }

      // Paper Submit (整卷作答)
      var paperSubmitBtn = container.querySelector('[data-ps-paper-submit]');
      if (paperSubmitBtn) {
        paperSubmitBtn.addEventListener('click', function () {
          state.paperSubmitted = true;
          paperPeek = {};
          saveCourseState(bankKey, state);
          render();
          openStatsModal();
        });
      }

      function toWorkspaceQuestion(item) {
        var optsList = Array.isArray(item.options)
          ? item.options.map(function (txt, idx) {
              return { label: LETTERS[idx] || String(idx + 1), text: String(txt) };
            })
          : [];
        var typeMap = {
          single: 'single_choice',
          multi: 'multiple_choice',
          judge: 'true_false',
          essay: 'short_answer',
        };
        return {
          id: String(bankKey + ':' + item.id),
          type: typeMap[item.type] || 'single_choice',
          difficulty: 'medium',
          content: String(item.stem || ''),
          options: optsList,
          answer: Array.isArray(item.answer) ? item.answer.join(',') : String(item.answer || 'A'),
          explanation: String(item.explanation || '请结合核心考点与解析巩固本题。'),
          bank: {
            id: String(bankKey),
            name: String(bankTitle),
            slug: String(bankKey).replace(/^\/banks\//, '').replace(/\//g, '-') || 'practice-bank',
            category: {
              id: 'cat-' + String(enterpriseName),
              name: String(enterpriseName),
              slug: String(enterpriseName),
            },
          },
        };
      }

      function syncAnswerToWorkspace(item, userVal) {
        if (!window.QYUserWorkspace) return;
        var stNow = computeStats();
        window.QYUserWorkspace.syncAttempt({
          bankTitle: bankTitle,
          categoryName: enterpriseName + ' · 在线刷题',
          bankUrl: window.location.pathname || '/categories',
          answeredCount: stNow.answered,
          correctCount: stNow.correct,
          totalCount: stNow.total,
          durationSec: state.elapsedSec || 0,
        });
        if (item && item.type !== 'essay' && !isCorrectAnswer(item, userVal)) {
          window.QYUserWorkspace.syncMistake({
            userAnswer: Array.isArray(userVal) ? userVal.join(',') : String(userVal || ''),
            question: toWorkspaceQuestion(item),
          });
        }
      }

      // Bind Current Question Events
      if (q) {
        var paperPeekBtns = container.querySelectorAll('[data-ps-paper-peek]');
        for (var pp = 0; pp < paperPeekBtns.length; pp++) {
          paperPeekBtns[pp].addEventListener('click', function () {
            paperPeek[q.id] = !paperPeek[q.id];
            render();
          });
        }

        var singlePicks = container.querySelectorAll('[data-ps-pick]');
        for (var sp = 0; sp < singlePicks.length; sp++) {
          singlePicks[sp].addEventListener('click', function (e) {
            if (state.mode === 'recite') return;
            if (state.mode === 'paper' && state.paperSubmitted) return;
            var picked = e.currentTarget.getAttribute('data-ps-pick');
            state.answers[q.id] = picked;
            saveCourseState(bankKey, state);
            syncAnswerToWorkspace(q, picked);
            render();
          });
        }

        var multiPicks = container.querySelectorAll('[data-ps-multi-pick]');
        for (var mp = 0; mp < multiPicks.length; mp++) {
          multiPicks[mp].addEventListener('click', function (e) {
            if (state.mode === 'recite') return;
            if (state.mode === 'practice' && isAnsweredVal(state.answers[q.id])) return;
            if (state.mode === 'paper' && state.paperSubmitted) return;
            var ml = e.currentTarget.getAttribute('data-ps-multi-pick');
            var base =
              state.mode === 'paper'
                ? Array.isArray(state.answers[q.id]) ? state.answers[q.id].slice() : []
                : (pendingMulti[q.id] || []).slice();
            var pos = base.indexOf(ml);
            if (pos === -1) base.push(ml);
            else base.splice(pos, 1);
            base.sort();
            if (state.mode === 'paper') {
              state.answers[q.id] = base;
              saveCourseState(bankKey, state);
            } else {
              pendingMulti[q.id] = base;
            }
            render();
          });
        }

        var multiSubmit = container.querySelector('[data-ps-multi-submit]');
        if (multiSubmit) {
          multiSubmit.addEventListener('click', function () {
            var arr = pendingMulti[q.id] || [];
            if (!arr.length) return;
            state.answers[q.id] = arr.slice();
            saveCourseState(bankKey, state);
            syncAnswerToWorkspace(q, arr);
            render();
          });
        }

        var essaySubmit = container.querySelector('[data-ps-essay-submit]');
        if (essaySubmit) {
          essaySubmit.addEventListener('click', function () {
            var ta = container.querySelector('[data-ps-essay-text]');
            var val = ta ? ta.value.trim() : '';
            state.answers[q.id] = val || '已阅读本题并对照参考要点学习';
            saveCourseState(bankKey, state);
            syncAnswerToWorkspace(q, state.answers[q.id]);
            render();
          });
        }

        var redoBtn = container.querySelector('[data-ps-redo]');
        if (redoBtn) {
          redoBtn.addEventListener('click', function () {
            delete state.answers[q.id];
            delete pendingMulti[q.id];
            saveCourseState(bankKey, state);
            render();
          });
        }

        var favBtn = container.querySelector('[data-ps-fav]');
        if (favBtn) {
          favBtn.addEventListener('click', function () {
            state.favorites[q.id] = !state.favorites[q.id];
            saveCourseState(bankKey, state);
            if (window.QYUserWorkspace) {
              var wq = toWorkspaceQuestion(q);
              window.QYUserWorkspace.syncFavoriteToggle({
                questionId: wq.id,
                question: wq,
              });
            }
            showToast(state.favorites[q.id] ? '已加入题目收藏' : '已取消收藏');
            render();
          });
        }

        var noteToggles = container.querySelectorAll('[data-ps-note-toggle]');
        for (var nt = 0; nt < noteToggles.length; nt++) {
          noteToggles[nt].addEventListener('click', function () {
            openNoteEditor = !openNoteEditor;
            openErrorReport = false;
            render();
          });
        }

        var noteInput = container.querySelector('[data-ps-note-input]');
        if (noteInput) {
          noteInput.addEventListener('input', function (e) {
            state.notes[q.id] = e.target.value;
            saveCourseState(bankKey, state);
          });
        }

        var reportToggles = container.querySelectorAll('[data-ps-report-toggle]');
        for (var rt = 0; rt < reportToggles.length; rt++) {
          reportToggles[rt].addEventListener('click', function () {
            openErrorReport = !openErrorReport;
            openNoteEditor = false;
            render();
          });
        }

        var reportSend = container.querySelector('[data-ps-report-send]');
        if (reportSend) {
          reportSend.addEventListener('click', function () {
            var inp = container.querySelector('[data-ps-report-input]');
            var text = inp ? inp.value.trim() : '';
            if (!text) {
              showToast('请先填写具体纠错说明');
              return;
            }
            openErrorReport = false;
            showToast('纠错已提交，感谢您的反馈！');
            render();
          });
        }

        var masterBtn = container.querySelector('[data-ps-master]');
        if (masterBtn) {
          masterBtn.addEventListener('click', function () {
            var next = !state.mastered[q.id];
            state.mastered[q.id] = next;
            saveCourseState(bankKey, state);
            showToast(next ? '已斩题！本题已标记为完全掌握' : '已取消斩题标记');
            if (next && state.currentIdx < list.length - 1) {
              state.currentIdx++;
              openNoteEditor = false;
              openErrorReport = false;
            }
            render();
          });
        }
      }

      // Navigation Buttons
      var prevBtn = container.querySelector('[data-ps-prev]');
      if (prevBtn) {
        prevBtn.addEventListener('click', function () {
          if (state.currentIdx > 0) {
            state.currentIdx--;
            openNoteEditor = false;
            openErrorReport = false;
            saveCourseState(bankKey, state);
            render();
          }
        });
      }

      var nextBtn = container.querySelector('[data-ps-next]');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () {
          if (state.currentIdx < list.length - 1) {
            state.currentIdx++;
            openNoteEditor = false;
            openErrorReport = false;
            saveCourseState(bankKey, state);
            render();
          }
        });
      }

      // Answer Sheet Jump Buttons
      var jumpBtns = container.querySelectorAll('[data-ps-jump]');
      for (var jb = 0; jb < jumpBtns.length; jb++) {
        jumpBtns[jb].addEventListener('click', function (e) {
          state.currentIdx = parseInt(e.currentTarget.getAttribute('data-ps-jump'), 10) || 0;
          openNoteEditor = false;
          openErrorReport = false;
          saveCourseState(bankKey, state);
          render();
        });
      }
    }

    render();

    var cleanup = function () {
      destroyed = true;
      if (timerInterval) window.clearInterval(timerInterval);
      window.removeEventListener('keydown', onKeyDown);
      var calc = document.getElementById('qy-ps-calc');
      if (calc) calc.remove();
    };
    activeControllerCleanup = cleanup;
    return { cleanup: cleanup, paper: paper };
  }

  // ---------------------------------------------------------------------------
  // Full-Screen Practice Studio Overlay API (window.QYPracticeStudio)
  // ---------------------------------------------------------------------------
  var overlayEl = null;
  var prevBodyOverflow = '';

  function closePracticeStudioOverlay() {
    if (typeof activeControllerCleanup === 'function') {
      activeControllerCleanup();
      activeControllerCleanup = null;
    }
    if (overlayEl && overlayEl.parentNode) {
      overlayEl.parentNode.removeChild(overlayEl);
    }
    overlayEl = null;
    document.body.style.overflow = prevBodyOverflow || '';
    if (window.QYBankExam && typeof window.QYBankExam.refresh === 'function') {
      window.QYBankExam.refresh();
    }
  }

  function openPracticeStudioOverlay(opts) {
    closePracticeStudioOverlay();
    saveActivePracticeMeta({
      bankKey: opts.bankKey || opts.href || window.location.pathname,
      bankTitle: opts.bankTitle || '专项刷题题库',
      enterpriseName: opts.enterpriseName || '国家进出口银行',
      totalCount: opts.totalCount || 90,
      progressKey: opts.progressKey || ('bank:' + (opts.bankKey || opts.href || window.location.pathname)),
    });

    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    overlayEl = document.createElement('div');
    overlayEl.id = 'qy-practice-overlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-label', opts.bankTitle || '在线刷题');
    document.body.appendChild(overlayEl);

    renderPracticeStudioInto(overlayEl, {
      bankKey: opts.bankKey || opts.href || window.location.pathname,
      progressKey: opts.progressKey || ('bank:' + (opts.bankKey || opts.href || window.location.pathname)),
      bankTitle: opts.bankTitle || '专项刷题题库',
      enterpriseName: opts.enterpriseName || '国家进出口银行',
      totalCount: opts.totalCount || 90,
      onBack: closePracticeStudioOverlay,
    });
  }

  // ---------------------------------------------------------------------------
  // Page Mount Helpers: /banks/:slug & /interview/ref-... (Never Blank!)
  // ---------------------------------------------------------------------------
  function getPageContextText() {
    var main = document.querySelector('main');
    if (!main) return '';
    var header = main.querySelector('.content-page-header');
    var nav = main.querySelector('nav');
    return ((nav ? nav.textContent : '') + ' ' + (header ? header.textContent : '')).trim();
  }

  function getEnterpriseFromBreadcrumb() {
    var links = document.querySelectorAll('main nav a');
    if (links.length) {
      var last = (links[links.length - 1].textContent || '').trim();
      if (last && last !== '首页' && last !== '题库') return last;
    }
    var h1 = document.querySelector('main .content-page-header h1');
    if (h1) return (h1.textContent || '').trim();
    return '国家进出口银行';
  }

  function mountUnlockedBankDetailWorkspace(header, bankPath, bankTitle, enterpriseName) {
    var totalMatch = (header.textContent || '').match(/共\s*(\d+)\s*题/);
    var declaredTotal = totalMatch ? parseInt(totalMatch[1], 10) : 90;

    // Immediately hide any "免费试做5题" button in the header once unlocked
    var headerTrials = header.querySelectorAll('[data-qy-trial-trigger], .qy-trial-btn');
    for (var ht = 0; ht < headerTrials.length; ht++) {
      headerTrials[ht].style.display = 'none';
    }

    // 1. React-safe upgrade of right-hand paywall box
    var paywallCol = null;
    var headerChildren = header.children;
    for (var i = 0; i < headerChildren.length; i++) {
      var child = headerChildren[i];
      if (/立即开通|解锁全部题库|下载离线 PDF/.test(child.textContent || '') && !child.classList.contains('qy-cw-status-card')) {
        paywallCol = child;
        break;
      }
    }
    if (!paywallCol) {
      var innerFlex = header.querySelector('.flex.flex-col.lg\\:flex-row, .flex.flex-col.md\\:flex-row');
      if (innerFlex && innerFlex.children.length >= 2) {
        var lastCol = innerFlex.children[innerFlex.children.length - 1];
        if (!lastCol.classList.contains('qy-cw-status-card')) {
          paywallCol = lastCol;
        }
      }
    }

    function updateStatusCard(stats, actualTotal) {
      var pct = actualTotal > 0 ? Math.min(100, Math.round((stats.answered / actualTotal) * 100)) : 0;
      var existingCard = header.querySelector('.qy-cw-status-card');
      if (!existingCard) {
        existingCard = document.createElement('div');
        existingCard.className = 'qy-cw-status-card';
        if (paywallCol && paywallCol.parentNode) {
          paywallCol.style.display = 'none';
          paywallCol.parentNode.appendChild(existingCard);
        } else {
          header.appendChild(existingCard);
        }
      }
      existingCard.innerHTML =
        '<div class="qy-cw-status-top">' +
        '  <span class="qy-cw-status-badge">✓ 已开通课程</span>' +
        '  <span class="qy-cw-status-vip">' + escHtml(enterpriseName) + '</span>' +
        '</div>' +
        '<p class="qy-cw-status-title">全部真题、背题解析与离线讲义已解锁</p>' +
        '<div class="qy-cw-status-bar"><span style="width:' + pct + '%"></span></div>' +
        '<div class="qy-cw-status-meta">' +
        '  <span>已答 <strong>' + stats.answered + '</strong> / ' + actualTotal + ' 题</span>' +
        '  <span>正确率 <strong>' + stats.accuracy + '%</strong></span>' +
        '</div>' +
        '<div class="qy-cw-status-actions">' +
        '  <button type="button" class="qy-cw-btn-primary" data-cw-open-fullscreen>全屏专注刷题</button>' +
        '  <button type="button" class="qy-cw-btn-outline" data-cw-open-mock>进入模考</button>' +
        '</div>';

      var fsBtn = existingCard.querySelector('[data-cw-open-fullscreen]');
      if (fsBtn) {
        fsBtn.addEventListener('click', function () {
          openPracticeStudioOverlay({
            bankKey: bankPath,
            progressKey: 'bank:' + bankPath,
            bankTitle: bankTitle,
            enterpriseName: enterpriseName,
            totalCount: declaredTotal,
          });
        });
      }
      var mockBtn = existingCard.querySelector('[data-cw-open-mock]');
      if (mockBtn) {
        mockBtn.addEventListener('click', function () {
          if (window.QYBankExam && typeof window.QYBankExam.openPaperBuilder === 'function') {
            window.QYBankExam.openPaperBuilder({
              enterpriseName: enterpriseName,
              progressKey: 'bank:' + bankPath,
            });
          }
        });
      }

      var countDisp = header.querySelector('[data-qy-count-display]');
      if (countDisp) countDisp.innerHTML = '<strong>' + stats.answered + '</strong>/' + declaredTotal;
      var masteryDisp = header.querySelector('[data-qy-mastery-text]');
      if (masteryDisp) masteryDisp.textContent = '掌握度: ' + stats.accuracy + '%';
    }

    var host = document.getElementById('qy-course-workspace');
    if (!host) {
      host = document.createElement('section');
      host.id = 'qy-course-workspace';
      host.setAttribute('aria-label', '在线刷题工作台');
      if (header.parentNode) {
        header.parentNode.appendChild(host);
      }
    }

    renderPracticeStudioInto(host, {
      bankKey: bankPath,
      progressKey: 'bank:' + bankPath,
      bankTitle: bankTitle,
      enterpriseName: enterpriseName,
      totalCount: declaredTotal,
      onBack: function () {
        if (window.history.length > 1) window.history.back();
        else window.location.href = '/categories';
      },
      onStatsChange: updateStatusCard,
    });
  }

  function mountStandalonePracticeIfEmptyMain() {
    var pathname = window.location.pathname || '';
    var isTrialPage = pathname === '/practice/trial';
    var isPracticeRoute = isTrialPage || pathname.indexOf('/interview/ref-') === 0 || pathname.indexOf('/practice/') === 0;
    if (!isPracticeRoute) return false;

    var main = document.querySelector('main');
    if (!main) return true;
    var mountSig = pathname + window.location.search;
    if (document.getElementById('qy-course-workspace') && main.dataset.qyStandaloneMounted === mountSig) {
      return true;
    }

    // Check if upstream actually rendered meaningful practice UI; if <main> is blank/nearly empty (or /practice/trial), mount our Practice Studio!
    var existingText = (main.textContent || '').trim();
    if (!isTrialPage && existingText.length > 260 && !main.querySelector('#qy-course-workspace')) {
      return true;
    }

    main.dataset.qyStandaloneMounted = mountSig;
    var meta = loadActivePracticeMeta() || {};
    var qs = new URLSearchParams(window.location.search || '');
    var bankKey = qs.get('bank') || meta.bankKey || pathname;
    var bankTitle = qs.get('title') || meta.bankTitle || '精选真题免费试做';
    var enterpriseName = qs.get('enterprise') || meta.enterpriseName || '央国企真题';
    var progressKey = qs.get('progressKey') || meta.progressKey || ('bank:' + bankKey);
    var fullTotal = Number(qs.get('fullTotal')) || Number(meta.fullTotalCount) || Number(meta.totalCount) || 90;
    var returnUrl = qs.get('returnUrl') || meta.returnUrl || '';

    var alreadyUnlocked = isNameOrPathUnlocked(enterpriseName + ' ' + bankTitle, bankKey);
    var trialMode = isTrialPage && !alreadyUnlocked;

    if (isTrialPage && bankTitle) {
      document.title = bankTitle + (trialMode ? '（免费试做5题）' : '') + ' - 青云求职';
    }

    var host = document.getElementById('qy-course-workspace');
    if (!host) {
      host = document.createElement('section');
      host.id = 'qy-course-workspace';
      host.className = 'qy-ps-standalone';
      host.setAttribute('aria-label', '在线刷题工作台');
      main.appendChild(host);
    }

    renderPracticeStudioInto(host, {
      bankKey: bankKey,
      progressKey: progressKey,
      bankTitle: bankTitle,
      enterpriseName: enterpriseName,
      totalCount: trialMode ? 5 : fullTotal,
      fullTotalCount: fullTotal,
      trialMode: trialMode,
      trialLimit: 5,
      onBack: function () {
        if (returnUrl && returnUrl.charAt(0) === '/') {
          window.location.href = returnUrl;
        } else if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.href = '/categories';
        }
      },
    });

    return true;
  }

  function enhanceBankDetailUnlockFlow() {
    var pathname = window.location.pathname || '';

    // 1. Handle /interview/ref-... and /practice/... routes so they are NEVER blank
    if (mountStandalonePracticeIfEmptyMain()) return;

    var existingWs = document.getElementById('qy-course-workspace');
    if (pathname.indexOf('/banks/') !== 0) {
      if (existingWs && existingWs.parentNode) existingWs.parentNode.removeChild(existingWs);
      return;
    }

    var header = document.querySelector('main .content-page-header');
    if (!header || header.closest('[aria-busy="true"]')) return;

    var h1 = header.querySelector('h1');
    var bankTitle = h1 ? (h1.textContent || '').trim() : '专项真题题库';
    var enterpriseName = getEnterpriseFromBreadcrumb();
    var contextText = getPageContextText() + ' ' + bankTitle + ' ' + enterpriseName;

    if (isNameOrPathUnlocked(contextText, pathname)) {
      if (header.dataset.qyCourseMounted === pathname && document.getElementById('qy-course-workspace')) {
        return;
      }
      header.dataset.qyCourseMounted = pathname;
      mountUnlockedBankDetailWorkspace(header, pathname, bankTitle, enterpriseName);
      return;
    }

    // For locked courses, wire "立即开通" button to open Payment / Card-Key Redemption modal
    var buttons = header.querySelectorAll('button');
    var totalMatchLocked = (header.textContent || '').match(/共\s*(\d+)\s*题/);
    var lockedTotalCount = totalMatchLocked ? parseInt(totalMatchLocked[1], 10) : 90;
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      if (btn.dataset.qyUnlockWired) continue;
      if (/立即开通/.test(btn.textContent || '')) {
        btn.dataset.qyUnlockWired = '1';
        btn.addEventListener(
          'click',
          function (ev) {
            ev.preventDefault();
            ev.stopPropagation();
            openUnlockCheckoutModal({
              bankKey: pathname,
              bankTitle: bankTitle,
              enterpriseName: enterpriseName,
              fullTotalCount: lockedTotalCount,
              onUnlocked: function () {
                header.dataset.qyCourseMounted = pathname;
                mountUnlockedBankDetailWorkspace(header, pathname, bankTitle, enterpriseName);
              },
            });
          },
          true
        );
      }
    }
  }

  function upgradeUnlockedPdfRowsOnCatalog(enterpriseName) {
    var catalog = document.getElementById('category-catalog');
    if (!catalog) return;

    // Scan PDF/document rows inside #category-catalog that still show "购买解锁"
    var nodes = catalog.querySelectorAll('div, li, button, a');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.dataset.qyPdfUnlocked === '1') continue;
      if (el.closest('.qy-bank-row')) continue;
      var txt = (el.textContent || '').trim();
      if (txt.indexOf('购买解锁') === -1 || txt.indexOf('.pdf') === -1) continue;
      // Target the smallest row container that holds both the PDF filename and "购买解锁"
      if (el.querySelectorAll('div, li, a').length > 8) continue;

      el.dataset.qyPdfUnlocked = '1';
      var pdfMatch = txt.match(/([^\s]+?\.pdf)/i);
      var pdfName = pdfMatch ? pdfMatch[1] : enterpriseName + '行情行史2026版.pdf';

      // Safely hide the "购买解锁" child element without removing React nodes
      var candidates = el.querySelectorAll('span, button, div');
      for (var j = 0; j < candidates.length; j++) {
        var sub = candidates[j];
        var subTxt = (sub.textContent || '').trim();
        if (subTxt === '购买解锁' || (subTxt.indexOf('购买解锁') !== -1 && sub.children.length <= 2 && subTxt.length <= 12)) {
          sub.style.display = 'none';
        }
      }

      // Wire row click directly to document reader without rendering '✓ 已开通 · 在线预览' pill
      el.style.cursor = 'pointer';
      (function (fileName) {
        el.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          openDocPreviewModal(fileName, enterpriseName, '行情行史刷题题库');
        });
      })(pdfName);
    }
  }

  function tagUnlockedBadgesOnCatalog() {
    var path = window.location.pathname || '';
    if (path === '/categories' || path === '/banks') {
      var cards = document.querySelectorAll('main a.card.content-card[href^="/categories/"]');
      for (var i = 0; i < cards.length; i++) {
        var card = cards[i];
        var h3 = card.querySelector('h3');
        var name = h3 ? (h3.textContent || '').trim() : '';
        if (isNameOrPathUnlocked(name, card.getAttribute('href') || '')) {
          var trialBtns = card.querySelectorAll('[data-qy-trial-trigger], .qy-card-trial-link');
          for (var t = 0; t < trialBtns.length; t++) {
            trialBtns[t].style.display = 'none';
          }
          if (!card.querySelector('.qy-unlocked-pill')) {
            var pill = document.createElement('span');
            pill.className = 'qy-unlocked-pill';
            pill.style.marginTop = '8px';
            pill.style.alignSelf = 'center';
            pill.textContent = '已开通';
            card.appendChild(pill);
          }
        }
      }
    } else if (path.indexOf('/categories/') === 0) {
      var h1 = document.querySelector('main h1');
      var title = h1 ? (h1.textContent || '').trim() : '';
      var entUnlocked = isNameOrPathUnlocked(title, path);
      if (entUnlocked) {
        if (h1 && h1.parentNode && !h1.parentNode.querySelector('.qy-unlocked-pill')) {
          var badge = document.createElement('span');
          badge.className = 'qy-unlocked-pill';
          badge.style.marginLeft = '10px';
          badge.style.verticalAlign = 'middle';
          badge.textContent = '课程已开通 · 点击任意题库直接刷题';
          h1.parentNode.appendChild(badge);
        }
        var rowTrials = document.querySelectorAll('#category-catalog .qy-bank-row__right [data-qy-trial-trigger]');
        for (var r = 0; r < rowTrials.length; r++) {
          rowTrials[r].style.display = 'none';
        }
        upgradeUnlockedPdfRowsOnCatalog(title || '国家进出口银行');
      }
    } else if (path.indexOf('/banks/') === 0) {
      var header = document.querySelector('main .content-page-header');
      if (header && header.dataset.qyCourseMounted === path) {
        var detailTrials = header.querySelectorAll('[data-qy-trial-trigger], .qy-trial-btn');
        for (var dt = 0; dt < detailTrials.length; dt++) {
          detailTrials[dt].style.display = 'none';
        }
      }
    }
  }

  window.QYCourseAccess = {
    isUnlocked: isNameOrPathUnlocked,
    unlock: unlockCourse,
  };

  window.QYPracticeStudio = {
    open: openPracticeStudioOverlay,
    close: closePracticeStudioOverlay,
    openDocPreview: openDocPreviewModal,
  };

  var favCourseCache = { loaded: false, items: [] };

  function isCourseFavorited(title, href) {
    for (var i = 0; i < favCourseCache.items.length; i++) {
      var it = favCourseCache.items[i];
      if ((href && it.href === href) || (title && it.title === title)) return true;
    }
    return false;
  }

  function applyCourseFavBtnStyle(btn, active) {
    btn.textContent = active ? '★ 已收藏课程' : '☆ 收藏课程';
    btn.style.marginLeft = '10px';
    btn.style.verticalAlign = 'middle';
    btn.style.padding = '5px 12px';
    btn.style.borderRadius = '999px';
    btn.style.fontSize = '12.5px';
    btn.style.fontWeight = '600';
    btn.style.cursor = 'pointer';
    btn.style.border = active ? '1px solid #f59e0b' : '1px solid #c5e6df';
    btn.style.background = active ? '#fffbeb' : '#f2fbf9';
    btn.style.color = active ? '#b45309' : '#0d8f84';
  }

  function ensureCourseFavLoaded(cb) {
    if (favCourseCache.loaded) {
      if (cb) cb();
      return;
    }
    favCourseCache.loaded = true;
    fetch('/api/user/favorites/courses', { credentials: 'same-origin' })
      .then(function (r) {
        return r.json();
      })
      .then(function (res) {
        if (res && res.ok && Array.isArray(res.data)) {
          favCourseCache.items = res.data;
        }
        if (cb) cb();
      })
      .catch(function () {
        if (cb) cb();
      });
  }

  function mountCourseFavoriteButton() {
    var path = window.location.pathname || '';
    var isCategoryDetail = path.indexOf('/categories/') === 0;
    var isBankDetail = path.indexOf('/banks/') === 0;
    if (!isCategoryDetail && !isBankDetail) return;

    var h1 = document.querySelector('main h1');
    if (!h1 || !h1.parentNode) return;
    if (h1.parentNode.querySelector('[data-qy-course-fav-btn="1"]')) return;

    var courseTitle = (h1.textContent || '').trim();
    if (!courseTitle) return;
    var tag = isBankDetail ? '专项题库课程' : '企业备考课程';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('data-qy-course-fav-btn', '1');
    applyCourseFavBtnStyle(btn, isCourseFavorited(courseTitle, path));

    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      btn.disabled = true;
      fetch('/api/user/favorites/courses/toggle', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: 'crs-path-' + path.replace(/[^a-zA-Z0-9_-]/g, '_'),
          title: courseTitle,
          tag: tag,
          summary: '包含「' + courseTitle + '」核心考点资料、专项真题练习与备考复盘。',
          href: path,
        }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (res) {
          btn.disabled = false;
          if (res && res.ok) {
            if (res.favorited && res.item) {
              favCourseCache.items.unshift(res.item);
            } else {
              favCourseCache.items = favCourseCache.items.filter(function (x) {
                return x.href !== path && x.title !== courseTitle;
              });
            }
            applyCourseFavBtnStyle(btn, Boolean(res.favorited));
            showToast(res.favorited ? '已收藏课程到「我的收藏」' : '已取消收藏该课程');
          }
        })
        .catch(function () {
          btn.disabled = false;
        });
    });

    h1.parentNode.appendChild(btn);
    ensureCourseFavLoaded(function () {
      applyCourseFavBtnStyle(btn, isCourseFavorited(courseTitle, path));
    });
  }

  function runAll() {
    enhanceBankDetailUnlockFlow();
    tagUnlockedBadgesOnCatalog();
    mountCourseFavoriteButton();
  }

  function isReactHydrated() {
    var targets = [document.body, document.querySelector('.site-shell'), document.querySelector('main')];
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
      window.requestAnimationFrame(function () {
        window.setTimeout(cb, 140);
      });
    }
    function poll() {
      if (done) return;
      if (isReactHydrated() || attempts >= 20) {
        finish();
        return;
      }
      attempts++;
      window.setTimeout(poll, 75);
    }
    if (document.readyState === 'complete') poll();
    else {
      window.addEventListener('load', poll, { once: true });
      window.setTimeout(poll, 240);
    }
  }

  function init() {
    waitForHydration(function () {
      runAll();
      window.setTimeout(runAll, 380);
      window.setTimeout(runAll, 950);

      if (typeof MutationObserver === 'function' && document.body) {
        var scheduled = false;
        var obs = new MutationObserver(function () {
          if (scheduled) return;
          scheduled = true;
          window.requestAnimationFrame(function () {
            scheduled = false;
            runAll();
          });
        });
        obs.observe(document.body, { childList: true, subtree: true });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
