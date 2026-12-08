(function () {
  'use strict';

  var root = document.getElementById('qy-resume-root');
  if (!root) return;

  var PROVINCE_CITIES = {
    北京市: ['北京市'],
    上海市: ['上海市'],
    天津市: ['天津市'],
    重庆市: ['重庆市'],
    山东省: ['济南市', '青岛市', '烟台市', '潍坊市', '威海市', '临沂市', '济宁市'],
    广东省: ['广州市', '深圳市', '佛山市', '东莞市', '珠海市', '中山市', '惠州市'],
    江苏省: ['南京市', '苏州市', '无锡市', '常州市', '徐州市', '南通市', '扬州市'],
    浙江省: ['杭州市', '宁波市', '温州市', '嘉兴市', '绍兴市', '金华市'],
    四川省: ['成都市', '绵阳市', '宜宾市', '德阳市', '乐山市'],
    湖北省: ['武汉市', '宜昌市', '襄阳市', '黄石市', '荆州市'],
    陕西省: ['西安市', '咸阳市', '宝鸡市', '延安市'],
    湖南省: ['长沙市', '株洲市', '湘潭市', '衡阳市'],
    河南省: ['郑州市', '洛阳市', '开封市', '新乡市'],
    福建省: ['福州市', '厦门市', '泉州市', '宁德市'],
    安徽省: ['合肥市', '芜湖市', '蚌埠市', '马鞍山市'],
    辽宁省: ['沈阳市', '大连市', '鞍山市'],
    河北省: ['石家庄市', '唐山市', '保定市', '秦皇岛市'],
    江西省: ['南昌市', '赣州市', '九江市'],
    云南省: ['昆明市', '大理市', '曲靖市'],
    吉林省: ['长春市', '吉林市'],
    黑龙江省: ['哈尔滨市', '大庆市'],
    山西省: ['太原市', '大同市'],
    广西壮族自治区: ['南宁市', '桂林市', '柳州市'],
    内蒙古自治区: ['呼和浩特市', '包头市'],
    贵州省: ['贵阳市', '遵义市'],
  };

  var HOT_CITIES = [
    '北京市',
    '上海市',
    '广州市',
    '深圳市',
    '杭州市',
    '成都市',
    '武汉市',
    '南京市',
    '西安市',
    '重庆市',
    '苏州市',
    '青岛市',
  ];

  var DEMO_RESUME = {
    status: 'submitted',
    submittedAt: '2026/8/28 11:03:09',
    basic: {
      name: 'user1',
      gender: '男',
      birthYear: '2002年',
      birthMonth: '8月',
      birthDay: '20日',
      ethnicity: '汉族',
      politicalStatus: '中共党员',
      englishLevel: 'CET-6 (大学英语六级)',
      highestEducation: '本科',
      hometownProvince: '山东省',
      hometownCity: '青岛市',
      graduationYear: '2026届',
      phone: '13987654321',
      major: '计算机科学与技术',
      preferredCities: ['青岛市'],
    },
    teacherCert: {
      hasCert: true,
      levelAndSubject: '高级中学 - 信息技术与数学',
    },
    certificates: '全国计算机等级考试四级、普通话水平测试二级甲等、教师资格证合格证明',
    awards: '国家奖学金、省级优秀共青团干部、全国大学生数学建模竞赛一等奖、校十佳青年学生标兵',
    educations: [
      {
        id: 'edu-1',
        startYear: '2019年',
        startMonth: '09月',
        endYear: '2022年',
        endMonth: '06月',
        toPresent: false,
        school: '青岛市第二中学',
        major: '高中理科',
        education: '高中',
        degree: '无',
        fullTime: '是',
      },
      {
        id: 'edu-2',
        startYear: '2022年',
        startMonth: '09月',
        endYear: '2026年',
        endMonth: '06月',
        toPresent: false,
        school: '北京师范大学',
        major: '计算机科学与技术（师范）',
        education: '本科',
        degree: '工学学士',
        fullTime: '是',
      },
    ],
    campusActivities: [
      {
        id: 'act-1',
        startYear: '2023年',
        startMonth: '09月',
        endYear: '2025年',
        endMonth: '06月',
        toPresent: false,
        title: '校青年志愿者协会 · 副会长 / 科技志愿服务部部长',
        description:
          '在担任校青年志愿者协会副会长期间，全面统筹全校志愿服务项目的策划、组织与落地执行。主持开展“智慧助老”“数字科普”与“乡村支教希望计划”两大核心品牌项目，累计覆盖服务社区与受助学生超过2000人次。在任职期内，牵头制定了规范化的志愿者招募、培训、考勤与考核激励体系，成功组织了12场全校性大型公益实践活动，协调志愿者达500余人次。个人积极推动跨院系协同合作，撰写志愿服务总结与调研报告3篇，获评校级“优秀志愿服务标兵”及“十佳学生社团干部”，展现了扎实的组织协调、团队沟通和应急统筹能力。',
      },
    ],
    internships: [
      {
        id: 'int-1',
        startYear: '2025年',
        startMonth: '02月',
        endYear: '2025年',
        endMonth: '07月',
        toPresent: false,
        title: '北京示范高级中学 · 信息技术学科实习教师',
        description:
          '在附属重点高中进行为期一学期的信息学教学与教研实习。全程独立承担高一年级2个教学班的《算法与程序设计》课程授课，累计独立授课达96课时，指导学生编写Python与数据处理项目30余个。实习期间深入参与教研组每周课例研讨，参与编写《高中生信息学奥赛阶梯训练辅导手册》，负责算法题目解析与拓展课件开发。同时，作为实习班主任协助开展早自习管理、主题班会组织及心理疏导谈话，深受班级师生信任与好评，最终以综合考核“优秀”等次圆满结业。',
      },
    ],
  };

  var state = {
    loading: true,
    viewMode: 'edit', // edit | preview
    saving: false,
    cityPickerProvince: '',
    resume: JSON.parse(JSON.stringify(DEMO_RESUME)),
  };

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

  function buildYearOptions(selected, startY, endY) {
    var out = [];
    for (var y = endY; y >= startY; y--) {
      var val = y + '年';
      out.push('<option value="' + val + '"' + (selected === val ? ' selected' : '') + '>' + val + '</option>');
    }
    return out.join('');
  }

  function buildMonthOptions(selected, padZero) {
    var out = [];
    for (var m = 1; m <= 12; m++) {
      var val = (padZero ? String(m).padStart(2, '0') : String(m)) + '月';
      out.push('<option value="' + val + '"' + (selected === val ? ' selected' : '') + '>' + val + '</option>');
    }
    return out.join('');
  }

  function buildDayOptions(selected) {
    var out = [];
    for (var d = 1; d <= 31; d++) {
      var val = d + '日';
      out.push('<option value="' + val + '"' + (selected === val ? ' selected' : '') + '>' + val + '</option>');
    }
    return out.join('');
  }

  function buildSelectOptions(list, selected) {
    return list
      .map(function (v) {
        return '<option value="' + esc(v) + '"' + (selected === v ? ' selected' : '') + '>' + esc(v) + '</option>';
      })
      .join('');
  }

  function loadResume() {
    fetch('/api/user/resume', { credentials: 'same-origin' })
      .then(function (r) {
        return r.json();
      })
      .then(function (json) {
        if (json && json.data && json.data.basic) {
          state.resume = json.data;
        }
        state.loading = false;
        render();
      })
      .catch(function () {
        state.loading = false;
        render();
      });
  }

  function persistResume(mode) {
    var r = state.resume;
    if (mode === 'submit') {
      if (!r.basic.name || !r.basic.phone || !r.basic.major) {
        showToast('请先完整填写姓名、联系电话与专业信息');
        return;
      }
      if (!r.basic.preferredCities || !r.basic.preferredCities.length) {
        showToast('请至少选择一个意向工作城市');
        return;
      }
      if (r.teacherCert.hasCert && !String(r.teacherCert.levelAndSubject || '').trim()) {
        showToast('已选择持有教师资格证，请填写具体级别与科目');
        return;
      }
    }
    state.saving = true;
    render();
    fetch('/api/user/resume', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: mode,
        basic: r.basic,
        teacherCert: r.teacherCert,
        certificates: r.certificates || '无',
        awards: r.awards || '无',
        educations: r.educations || [],
        campusActivities: r.campusActivities || [],
        internships: r.internships || [],
      }),
    })
      .then(function (res) {
        return res.json();
      })
      .then(function (json) {
        state.saving = false;
        if (json && json.data) {
          state.resume = json.data;
        }
        showToast(mode === 'submit' ? '《个人简历》已正式提交并完成备案！' : '简历草稿已暂存');
        render();
      })
      .catch(function () {
        state.saving = false;
        showToast('保存失败，请稍后重试');
        render();
      });
  }

  function renderPreviewTable() {
    var r = state.resume;
    var b = r.basic || {};
    var tc = r.teacherCert || {};
    var birthStr = [b.birthYear, b.birthMonth, b.birthDay].filter(Boolean).join('');
    var hometownStr = [b.hometownProvince, b.hometownCity].filter(Boolean).join(' ');
    var citiesStr = (b.preferredCities || []).join('、') || '无';

    var eduRows = (r.educations || [])
      .map(function (e) {
        var period =
          e.startYear + e.startMonth + ' — ' + (e.toPresent ? '至今' : e.endYear + e.endMonth);
        return (
          '<tr>' +
          '  <td style="text-align:center;">' +
          esc(period) +
          '</td>' +
          '  <td colspan="2">' +
          esc(e.school) +
          '</td>' +
          '  <td>' +
          esc(e.major) +
          '</td>' +
          '  <td style="text-align:center;">' +
          esc(e.education + ' / ' + e.degree) +
          '</td>' +
          '  <td style="text-align:center;">' +
          esc(e.fullTime === '是' ? '全日制' : '非全日制') +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    var actRows = (r.campusActivities || [])
      .map(function (a) {
        var period =
          a.startYear + a.startMonth + ' — ' + (a.toPresent ? '至今' : a.endYear + a.endMonth);
        return (
          '<tr>' +
          '  <td style="text-align:center;">' +
          esc(period) +
          '</td>' +
          '  <td colspan="5"><strong>' +
          esc(a.title) +
          '</strong><div style="margin-top:6px;white-space:pre-wrap;">' +
          esc(a.description) +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');

    var intRows = (r.internships || [])
      .map(function (it) {
        var period =
          it.startYear + it.startMonth + ' — ' + (it.toPresent ? '至今' : it.endYear + it.endMonth);
        return (
          '<tr>' +
          '  <td style="text-align:center;">' +
          esc(period) +
          '</td>' +
          '  <td colspan="5"><strong>' +
          esc(it.title) +
          '</strong><div style="margin-top:6px;white-space:pre-wrap;">' +
          esc(it.description) +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');

    return (
      '<div class="qy-res-paper">' +
      '  <div class="qy-no-print" style="display:flex;justify-content:flex-end;gap:10px;margin-bottom:18px;">' +
      '    <button type="button" class="qy-pc-btn-ghost" data-res-mode="edit">← 返回表单编辑</button>' +
      '    <button type="button" class="qy-pc-btn-primary" data-res-print="1">一键打印 / 导出 PDF</button>' +
      '  </div>' +
      '  <h2 class="qy-res-paper-title">用户个人简历登记表</h2>' +
      '  <p class="qy-res-paper-sub">标准公文版式 · 备案时间：' +
      esc(r.submittedAt || r.savedAt || '待提交') +
      '</p>' +
      '  <table class="qy-res-doc-table">' +
      '    <tbody>' +
      '      <tr><th colspan="6" class="qy-res-doc-sec">一、个人基本信息</th></tr>' +
      '      <tr><th>姓名</th><td>' +
      esc(b.name) +
      '</td><th>性别</th><td>' +
      esc(b.gender) +
      '</td><th>出生日期</th><td>' +
      esc(birthStr) +
      '</td></tr>' +
      '      <tr><th>民族</th><td>' +
      esc(b.ethnicity) +
      '</td><th>政治面貌</th><td>' +
      esc(b.politicalStatus) +
      '</td><th>英语水平</th><td>' +
      esc(b.englishLevel) +
      '</td></tr>' +
      '      <tr><th>最高学历</th><td>' +
      esc(b.highestEducation) +
      '</td><th>籍贯</th><td>' +
      esc(hometownStr) +
      '</td><th>毕业届别</th><td>' +
      esc(b.graduationYear) +
      '</td></tr>' +
      '      <tr><th>联系电话</th><td>' +
      esc(b.phone) +
      '</td><th>所学专业</th><td colspan="3">' +
      esc(b.major) +
      '</td></tr>' +
      '      <tr><th>意向工作城市</th><td colspan="5">' +
      esc(citiesStr) +
      '</td></tr>' +
      '      <tr><th colspan="6" class="qy-res-doc-sec">二、教师资格证与资格获奖情况</th></tr>' +
      '      <tr><th>教师资格证</th><td colspan="5">' +
      (tc.hasCert ? '持有：' + esc(tc.levelAndSubject || '未填写级别科目') : '无') +
      '</td></tr>' +
      '      <tr><th>资格证书</th><td colspan="5">' +
      esc(r.certificates || '无') +
      '</td></tr>' +
      '      <tr><th>获奖情况</th><td colspan="5">' +
      esc(r.awards || '无') +
      '</td></tr>' +
      '      <tr><th colspan="6" class="qy-res-doc-sec">三、教育经历（高中填起）</th></tr>' +
      '      <tr><th>起止年月</th><th colspan="2">学校名称</th><th>所学专业</th><th>学历 / 学位</th><th>培养方式</th></tr>' +
      (eduRows || '<tr><td colspan="6" style="text-align:center;">无</td></tr>') +
      '      <tr><th colspan="6" class="qy-res-doc-sec">四、校园活动</th></tr>' +
      (actRows || '<tr><td colspan="6" style="text-align:center;">无</td></tr>') +
      '      <tr><th colspan="6" class="qy-res-doc-sec">五、实习经历</th></tr>' +
      (intRows || '<tr><td colspan="6" style="text-align:center;">无</td></tr>') +
      '    </tbody>' +
      '  </table>' +
      '</div>'
    );
  }

  function renderEditForm() {
    var r = state.resume;
    var b = r.basic || {};
    var tc = r.teacherCert || {};
    var provKeys = Object.keys(PROVINCE_CITIES);
    var hometownCities = PROVINCE_CITIES[b.hometownProvince] || ['青岛市'];
    var pickerCities = state.cityPickerProvince ? PROVINCE_CITIES[state.cityPickerProvince] || [] : [];
    var prefCities = Array.isArray(b.preferredCities) ? b.preferredCities : [];

    var eduHtml = (r.educations || [])
      .map(function (ed, idx) {
        return (
          '<div class="qy-res-repeat-card">' +
          '  <div class="qy-res-repeat-head">' +
          '    <span class="qy-res-repeat-badge">经历 ' +
          (idx + 1) +
          '</span>' +
          '    <button type="button" class="qy-res-del-row" data-res-del-edu="' +
          idx +
          '">🗑 删除本行</button>' +
          '  </div>' +
          '  <div class="qy-res-grid-3">' +
          '    <div class="qy-res-field">' +
          '      <label>起止年月</label>' +
          '      <div class="qy-res-ym-stack">' +
          '        <div class="qy-res-ym-row">' +
          '          <select class="qy-res-select" data-edu-idx="' +
          idx +
          '" data-edu-field="startYear">' +
          buildYearOptions(ed.startYear, 2005, 2030) +
          '</select>' +
          '          <select class="qy-res-select" data-edu-idx="' +
          idx +
          '" data-edu-field="startMonth">' +
          buildMonthOptions(ed.startMonth, true) +
          '</select>' +
          '          <span style="font-size:12px;color:#8b9a97;">至</span>' +
          '        </div>' +
          '        <div class="qy-res-ym-row">' +
          '          <select class="qy-res-select" data-edu-idx="' +
          idx +
          '" data-edu-field="endYear"' +
          (ed.toPresent ? ' disabled' : '') +
          '>' +
          buildYearOptions(ed.endYear, 2008, 2032) +
          '</select>' +
          '          <select class="qy-res-select" data-edu-idx="' +
          idx +
          '" data-edu-field="endMonth"' +
          (ed.toPresent ? ' disabled' : '') +
          '>' +
          buildMonthOptions(ed.endMonth, true) +
          '</select>' +
          '          <button type="button" class="qy-res-present-btn ' +
          (ed.toPresent ? 'is-active' : '') +
          '" data-edu-present="' +
          idx +
          '">至今</button>' +
          '        </div>' +
          '      </div>' +
          '    </div>' +
          '    <div class="qy-res-field">' +
          '      <label>学校名称</label>' +
          '      <input class="qy-res-input" type="text" data-edu-idx="' +
          idx +
          '" data-edu-field="school" value="' +
          esc(ed.school) +
          '" placeholder="请输入学校全称" />' +
          '    </div>' +
          '    <div class="qy-res-field">' +
          '      <label>所学专业</label>' +
          '      <input class="qy-res-input" type="text" data-edu-idx="' +
          idx +
          '" data-edu-field="major" value="' +
          esc(ed.major) +
          '" placeholder="高中请填高中理科/文科" />' +
          '    </div>' +
          '    <div class="qy-res-field">' +
          '      <label>学历</label>' +
          '      <select class="qy-res-select" data-edu-idx="' +
          idx +
          '" data-edu-field="education">' +
          buildSelectOptions(['高中', '大专', '本科', '硕士研究生', '博士研究生'], ed.education) +
          '</select>' +
          '    </div>' +
          '    <div class="qy-res-field">' +
          '      <label>学位</label>' +
          '      <input class="qy-res-input" type="text" data-edu-idx="' +
          idx +
          '" data-edu-field="degree" value="' +
          esc(ed.degree) +
          '" placeholder="无学位请填“无”" />' +
          '    </div>' +
          '    <div class="qy-res-field">' +
          '      <label>全日制</label>' +
          '      <select class="qy-res-select" data-edu-idx="' +
          idx +
          '" data-edu-field="fullTime">' +
          buildSelectOptions(['是', '否'], ed.fullTime) +
          '</select>' +
          '    </div>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    var actHtml = (r.campusActivities || [])
      .map(function (ac, idx) {
        var len = String(ac.description || '').length;
        return (
          '<div class="qy-res-repeat-card">' +
          '  <div class="qy-res-repeat-head">' +
          '    <span class="qy-res-repeat-badge">活动项 ' +
          (idx + 1) +
          '</span>' +
          '    <button type="button" class="qy-res-del-row" data-res-del-act="' +
          idx +
          '">🗑 删除本行</button>' +
          '  </div>' +
          '  <div class="qy-res-grid-3" style="grid-template-columns:280px minmax(0,1fr);">' +
          '    <div class="qy-res-field">' +
          '      <label>起止年月</label>' +
          '      <div class="qy-res-ym-stack">' +
          '        <div class="qy-res-ym-row">' +
          '          <select class="qy-res-select" data-act-idx="' +
          idx +
          '" data-act-field="startYear">' +
          buildYearOptions(ac.startYear, 2015, 2030) +
          '</select>' +
          '          <select class="qy-res-select" data-act-idx="' +
          idx +
          '" data-act-field="startMonth">' +
          buildMonthOptions(ac.startMonth, true) +
          '</select>' +
          '          <span style="font-size:12px;color:#8b9a97;">至</span>' +
          '        </div>' +
          '        <div class="qy-res-ym-row">' +
          '          <select class="qy-res-select" data-act-idx="' +
          idx +
          '" data-act-field="endYear"' +
          (ac.toPresent ? ' disabled' : '') +
          '>' +
          buildYearOptions(ac.endYear, 2016, 2032) +
          '</select>' +
          '          <select class="qy-res-select" data-act-idx="' +
          idx +
          '" data-act-field="endMonth"' +
          (ac.toPresent ? ' disabled' : '') +
          '>' +
          buildMonthOptions(ac.endMonth, true) +
          '</select>' +
          '          <button type="button" class="qy-res-present-btn ' +
          (ac.toPresent ? 'is-active' : '') +
          '" data-act-present="' +
          idx +
          '">至今</button>' +
          '        </div>' +
          '      </div>' +
          '    </div>' +
          '    <div class="qy-res-field">' +
          '      <label>活动名称与职责</label>' +
          '      <input class="qy-res-input" type="text" data-act-idx="' +
          idx +
          '" data-act-field="title" value="' +
          esc(ac.title) +
          '" placeholder="如无校园活动请填写“无”" />' +
          '    </div>' +
          '  </div>' +
          '  <div class="qy-res-field" style="margin-top:14px;">' +
          '    <div class="qy-res-label-row"><label>活动描述</label><span class="qy-res-char-count" data-act-count="' +
          idx +
          '">当前字数：' +
          len +
          ' 字</span></div>' +
          '    <textarea class="qy-res-textarea" rows="4" data-act-idx="' +
          idx +
          '" data-act-field="description" placeholder="请详细描述您在校园活动中的具体工作与成果，如无请填写“无”">' +
          esc(ac.description) +
          '</textarea>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    var intHtml = (r.internships || [])
      .map(function (it, idx) {
        var len = String(it.description || '').length;
        return (
          '<div class="qy-res-repeat-card">' +
          '  <div class="qy-res-repeat-head">' +
          '    <span class="qy-res-repeat-badge">实习项 ' +
          (idx + 1) +
          '</span>' +
          '    <button type="button" class="qy-res-del-row" data-res-del-int="' +
          idx +
          '">🗑 删除本行</button>' +
          '  </div>' +
          '  <div class="qy-res-grid-3" style="grid-template-columns:280px minmax(0,1fr);">' +
          '    <div class="qy-res-field">' +
          '      <label>起止年月</label>' +
          '      <div class="qy-res-ym-stack">' +
          '        <div class="qy-res-ym-row">' +
          '          <select class="qy-res-select" data-int-idx="' +
          idx +
          '" data-int-field="startYear">' +
          buildYearOptions(it.startYear, 2015, 2030) +
          '</select>' +
          '          <select class="qy-res-select" data-int-idx="' +
          idx +
          '" data-int-field="startMonth">' +
          buildMonthOptions(it.startMonth, true) +
          '</select>' +
          '          <span style="font-size:12px;color:#8b9a97;">至</span>' +
          '        </div>' +
          '        <div class="qy-res-ym-row">' +
          '          <select class="qy-res-select" data-int-idx="' +
          idx +
          '" data-int-field="endYear"' +
          (it.toPresent ? ' disabled' : '') +
          '>' +
          buildYearOptions(it.endYear, 2016, 2032) +
          '</select>' +
          '          <select class="qy-res-select" data-int-idx="' +
          idx +
          '" data-int-field="endMonth"' +
          (it.toPresent ? ' disabled' : '') +
          '>' +
          buildMonthOptions(it.endMonth, true) +
          '</select>' +
          '          <button type="button" class="qy-res-present-btn ' +
          (it.toPresent ? 'is-active' : '') +
          '" data-int-present="' +
          idx +
          '">至今</button>' +
          '        </div>' +
          '      </div>' +
          '    </div>' +
          '    <div class="qy-res-field">' +
          '      <label>单位名称与职位</label>' +
          '      <input class="qy-res-input" type="text" data-int-idx="' +
          idx +
          '" data-int-field="title" value="' +
          esc(it.title) +
          '" placeholder="如无实习经历请填写“无”" />' +
          '    </div>' +
          '  </div>' +
          '  <div class="qy-res-field" style="margin-top:14px;">' +
          '    <div class="qy-res-label-row"><label>工作描述</label><span class="qy-res-char-count" data-int-count="' +
          idx +
          '">当前字数：' +
          len +
          ' 字</span></div>' +
          '    <textarea class="qy-res-textarea" rows="4" data-int-idx="' +
          idx +
          '" data-int-field="description" placeholder="请结合具体职责、项目产出与量化成果进行描述，如无请填写“无”">' +
          esc(it.description) +
          '</textarea>' +
          '  </div>' +
          '</div>'
        );
      })
      .join('');

    return (
      /* Section 1: 一、个人基本信息 */
      '<section class="qy-res-section">' +
      '  <div class="qy-res-sec-head">' +
      '    <h2 class="qy-res-sec-title"><span class="qy-res-sec-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></span>一、个人基本信息</h2>' +
      '    <span class="qy-res-sec-hint">所有项目均需填写，如无请填“无”</span>' +
      '  </div>' +
      '  <div class="qy-res-grid-3">' +
      '    <div class="qy-res-field"><label>姓 名</label><input class="qy-res-input" type="text" data-basic="name" value="' +
      esc(b.name) +
      '" /></div>' +
      '    <div class="qy-res-field"><label>性 别</label><div class="qy-res-radio-box"><label><input type="radio" name="res-gender" value="男"' +
      (b.gender !== '女' ? ' checked' : '') +
      ' /> 男</label><label><input type="radio" name="res-gender" value="女"' +
      (b.gender === '女' ? ' checked' : '') +
      ' /> 女</label></div></div>' +
      '    <div class="qy-res-field"><label>出生日期</label><div class="qy-res-inline-3">' +
      '      <select class="qy-res-select" data-basic="birthYear">' +
      buildYearOptions(b.birthYear, 1990, 2010) +
      '</select>' +
      '      <select class="qy-res-select" data-basic="birthMonth">' +
      buildMonthOptions(b.birthMonth, false) +
      '</select>' +
      '      <select class="qy-res-select" data-basic="birthDay">' +
      buildDayOptions(b.birthDay) +
      '</select>' +
      '    </div></div>' +
      '    <div class="qy-res-field"><label>民 族</label><select class="qy-res-select" data-basic="ethnicity">' +
      buildSelectOptions(['汉族', '回族', '满族', '蒙古族', '藏族', '维吾尔族', '壮族', '苗族', '土家族', '其他'], b.ethnicity) +
      '</select></div>' +
      '    <div class="qy-res-field"><label>政治面貌</label><select class="qy-res-select" data-basic="politicalStatus">' +
      buildSelectOptions(['中共党员', '中共预备党员', '共青团员', '群众', '民主党派'], b.politicalStatus) +
      '</select></div>' +
      '    <div class="qy-res-field"><label>英语水平</label><select class="qy-res-select" data-basic="englishLevel">' +
      buildSelectOptions(
        ['CET-6 (大学英语六级)', 'CET-4 (大学英语四级)', 'TEM-8 (英语专业八级)', 'TEM-4 (英语专业四级)', '雅思 6.5+ / 托福 90+', '无'],
        b.englishLevel
      ) +
      '</select></div>' +
      '    <div class="qy-res-field"><label>最高学历</label><select class="qy-res-select" data-basic="highestEducation">' +
      buildSelectOptions(['博士研究生', '硕士研究生', '本科', '大专', '高中'], b.highestEducation) +
      '</select></div>' +
      '    <div class="qy-res-field"><label>籍 贯</label><div class="qy-res-inline-2">' +
      '      <select class="qy-res-select" data-basic="hometownProvince">' +
      buildSelectOptions(provKeys, b.hometownProvince) +
      '</select>' +
      '      <select class="qy-res-select" data-basic="hometownCity">' +
      buildSelectOptions(hometownCities, b.hometownCity) +
      '</select>' +
      '    </div></div>' +
      '    <div class="qy-res-field"><label>毕业届别</label><select class="qy-res-select" data-basic="graduationYear">' +
      buildSelectOptions(['2025届', '2026届', '2027届', '2028届', '往届'], b.graduationYear) +
      '</select></div>' +
      '    <div class="qy-res-field"><label>联系电话</label><input class="qy-res-input" type="tel" data-basic="phone" value="' +
      esc(b.phone) +
      '" /></div>' +
      '    <div class="qy-res-field"><label>专业</label><input class="qy-res-input" type="text" data-basic="major" value="' +
      esc(b.major) +
      '" /></div>' +
      '  </div>' +
      /* Preferred Cities Multi-Select */
      '  <div class="qy-res-city-section">' +
      '    <div class="qy-res-field">' +
      '      <label>意向工作城市（支持多选）</label>' +
      '      <div class="qy-res-city-selected">' +
      '        <div class="qy-res-city-chips">' +
      (prefCities.length
        ? prefCities
            .map(function (c) {
              return (
                '<span class="qy-res-city-chip">' +
                esc(c) +
                '<button type="button" data-res-rm-city="' +
                esc(c) +
                '" aria-label="移除 ' +
                esc(c) +
                '">×</button></span>'
              );
            })
            .join('')
        : '<span style="font-size:13px;color:#8b9a97;">暂未选择，请通过下方下拉或热门城市添加</span>') +
      '        </div>' +
      '        <button type="button" class="qy-res-city-clear" data-res-clear-cities="1">清空已选</button>' +
      '      </div>' +
      '      <div class="qy-res-inline-2" style="margin-top:8px;">' +
      '        <select class="qy-res-select" id="qy-res-city-prov">' +
      '          <option value="">选择意向省份</option>' +
      buildSelectOptions(provKeys, state.cityPickerProvince) +
      '        </select>' +
      '        <select class="qy-res-select" id="qy-res-city-add"' +
      (!pickerCities.length ? ' disabled' : '') +
      '>' +
      '          <option value="">+ 选择地级市加入意向列表</option>' +
      pickerCities
        .map(function (ct) {
          return '<option value="' + esc(ct) + '">' + esc(ct) + '</option>';
        })
        .join('') +
      '        </select>' +
      '      </div>' +
      '      <div class="qy-res-hot-cities">' +
      '        <span>热门城市快捷添加:</span>' +
      HOT_CITIES.map(function (hc) {
        var sel = prefCities.indexOf(hc) !== -1;
        return (
          '<button type="button" class="qy-res-hot-btn ' +
          (sel ? 'is-selected' : '') +
          '" data-res-hot-city="' +
          esc(hc) +
          '">' +
          esc(hc) +
          (sel ? ' ✓' : '') +
          '</button>'
        );
      }).join('') +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</section>' +
      /* Section 2: 二、教师资格证信息 */
      '<section class="qy-res-section">' +
      '  <div class="qy-res-sec-head">' +
      '    <h2 class="qy-res-sec-title"><span class="qy-res-sec-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg></span>二、教师资格证信息</h2>' +
      '    <span class="qy-res-sec-tag">专属联动项</span>' +
      '  </div>' +
      '  <div class="qy-res-field">' +
      '    <label>是否持有教师资格证书？</label>' +
      '    <div class="qy-res-cert-toggles">' +
      '      <button type="button" class="qy-res-cert-opt ' +
      (tc.hasCert ? 'is-active' : '') +
      '" data-res-has-cert="1">' +
      (tc.hasCert ? '☑ ' : '☐ ') +
      '有（已获得或笔试/面试已合格）</button>' +
      '      <button type="button" class="qy-res-cert-opt ' +
      (!tc.hasCert ? 'is-active' : '') +
      '" data-res-has-cert="0">无</button>' +
      '    </div>' +
      '  </div>' +
      (tc.hasCert
        ? '<div class="qy-res-cert-detail">' +
          '  <label style="font-size:13px;font-weight:700;color:#191c1e;">教师资格证级别与科目</label>' +
          '  <input class="qy-res-input" type="text" id="qy-res-cert-subject" value="' +
          esc(tc.levelAndSubject || '') +
          '" placeholder="例如：高级中学 - 信息技术与数学" />' +
          '  <div class="qy-res-cert-helper">✓ 请填写所持教师资格证具体学段与科目（例如：高级中学-信息技术）。</div>' +
          '</div>'
        : '') +
      '</section>' +
      /* Section 3: 三、资格证书与获奖情况 */
      '<section class="qy-res-section">' +
      '  <div class="qy-res-sec-head">' +
      '    <h2 class="qy-res-sec-title"><span class="qy-res-sec-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg></span>三、资格证书与获奖情况</h2>' +
      '    <span class="qy-res-sec-hint">若无请直接填写“无”</span>' +
      '  </div>' +
      '  <div style="display:flex;flex-direction:column;gap:16px;">' +
      '    <div class="qy-res-field"><label>资格证书</label><textarea class="qy-res-textarea" rows="3" id="qy-res-certificates" placeholder="请填写所持各类专业资格证书，如无请填写“无”">' +
      esc(r.certificates) +
      '</textarea></div>' +
      '    <div class="qy-res-field"><label>获奖情况</label><textarea class="qy-res-textarea" rows="3" id="qy-res-awards" placeholder="请填写奖学金、竞赛与荣誉称号，如无请填写“无”">' +
      esc(r.awards) +
      '</textarea></div>' +
      '  </div>' +
      '</section>' +
      /* Section 4: 四、教育经历（高中填起） */
      '<section class="qy-res-section">' +
      '  <div class="qy-res-sec-head">' +
      '    <h2 class="qy-res-sec-title"><span class="qy-res-sec-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg></span>四、教育经历（高中填起）</h2>' +
      '    <button type="button" class="qy-res-add-btn" data-res-add-edu="1">+ 新增教育经历</button>' +
      '  </div>' +
      '  <div class="qy-res-repeat-list">' +
      eduHtml +
      '</div>' +
      '</section>' +
      /* Section 5: 五、校园活动 */
      '<section class="qy-res-section">' +
      '  <div class="qy-res-sec-head">' +
      '    <h2 class="qy-res-sec-title"><span class="qy-res-sec-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg></span>五、校园活动</h2>' +
      '    <button type="button" class="qy-res-add-btn" data-res-add-act="1">+ 新增校园活动</button>' +
      '  </div>' +
      '  <div class="qy-res-repeat-list">' +
      actHtml +
      '</div>' +
      '</section>' +
      /* Section 6: 六、实习经历 */
      '<section class="qy-res-section">' +
      '  <div class="qy-res-sec-head">' +
      '    <h2 class="qy-res-sec-title"><span class="qy-res-sec-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg></span>六、实习经历</h2>' +
      '    <button type="button" class="qy-res-add-btn" data-res-add-int="1">+ 新增实习经历</button>' +
      '  </div>' +
      '  <div class="qy-res-repeat-list">' +
      intHtml +
      '</div>' +
      '</section>' +
      /* Bottom Footer Bar */
      '<section class="qy-res-footer-bar">' +
      '  <div class="qy-res-footer-note">ⓘ 提交后系统将完成正式登记备案，并为您开启专属智能职位匹配。</div>' +
      '  <div class="qy-res-footer-btns">' +
      '    <button type="button" class="qy-pc-btn-ghost" style="height:44px;padding:0 18px;" data-res-save="draft">暂存草稿</button>' +
      '    <button type="button" class="qy-res-submit-btn" data-res-save="submit">' +
      (state.saving ? '提交中...' : '✈ 提交《个人简历》信息') +
      '</button>' +
      '  </div>' +
      '</section>'
    );
  }

  function render() {
    if (state.loading) {
      root.innerHTML =
        '<div style="padding:72px 24px;text-align:center;color:#6c7a77;font-size:14px;">正在加载个人简历...</div>';
      return;
    }

    var r = state.resume;
    var isSubmitted = r.status === 'submitted';

    root.innerHTML =
      '<div class="qy-res-notice qy-no-print">' +
      '  <svg class="qy-res-notice__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>' +
      '  <div>' +
      '    <div class="qy-res-notice__title">填表须知：本简历所有信息均为必填项！</div>' +
      '    <div class="qy-res-notice__desc">请认真核对并如实填写您的基础信息、资格证书、教育经历与实践履历。<strong>若某些项确实没有，请统一填写「无」</strong>（例如：无资格证书请填写“无”，无校园活动请填写“无”）。</div>' +
      '  </div>' +
      '</div>' +
      '<div class="qy-res-header-card qy-no-print">' +
      '  <div class="qy-res-header-left">' +
      '    <div class="qy-res-doc-badge"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg></div>' +
      '    <div>' +
      '      <h1 class="qy-res-header-title">用户个人简历</h1>' +
      '      <p class="qy-res-header-sub">标准公文版式，支持在线编辑、草稿暂存、预览与一键打印导出</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="qy-res-header-actions">' +
      '    <button type="button" class="qy-res-btn-demo" data-res-fill-demo="1">✦ 填入示范数据</button>' +
      '    <button type="button" class="qy-res-btn-draft" data-res-save="draft">暂存草稿</button>' +
      '    <span class="qy-res-mode-divider" aria-hidden="true"></span>' +
      '    <div class="qy-res-segmented" role="tablist">' +
      '      <button type="button" class="qy-res-seg-btn ' +
      (state.viewMode === 'edit' ? 'is-active' : '') +
      '" data-res-mode="edit">✎ 表单编辑</button>' +
      '      <button type="button" class="qy-res-seg-btn ' +
      (state.viewMode === 'preview' ? 'is-active' : '') +
      '" data-res-mode="preview">◉ 原版表格预览</button>' +
      '    </div>' +
      '  </div>' +
      '</div>' +
      '<div class="qy-res-status-bar ' +
      (isSubmitted ? '' : 'qy-res-status-bar--draft') +
      ' qy-no-print">' +
      '  <div class="qy-res-status-left">' +
      '    <span>' +
      (isSubmitted ? '✓ 个人简历已完成提交与备案' : '● 简历草稿已保存（尚未正式提交备案）') +
      '</span>' +
      (r.submittedAt || r.savedAt
        ? '<span class="qy-res-status-time">（' +
          (isSubmitted ? '提交时间：' + esc(r.submittedAt) : '暂存时间：' + esc(r.savedAt)) +
          '）</span>'
        : '') +
      '  </div>' +
      '  <span class="qy-res-status-badge">' +
      (isSubmitted ? '审核归档中' : '草稿编辑中') +
      '</span>' +
      '</div>' +
      (state.viewMode === 'preview' ? renderPreviewTable() : renderEditForm());

    bindEvents();
  }

  function bindEvents() {
    var modeBtns = root.querySelectorAll('[data-res-mode]');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener('click', function () {
        state.viewMode = this.getAttribute('data-res-mode');
        render();
      });
    }

    var printBtn = root.querySelector('[data-res-print="1"]');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    var demoBtn = root.querySelector('[data-res-fill-demo="1"]');
    if (demoBtn) {
      demoBtn.addEventListener('click', function () {
        state.resume = JSON.parse(JSON.stringify(DEMO_RESUME));
        showToast('已一键填入完整示范简历数据');
        render();
      });
    }

    var saveBtns = root.querySelectorAll('[data-res-save]');
    for (var sv = 0; sv < saveBtns.length; sv++) {
      saveBtns[sv].addEventListener('click', function () {
        persistResume(this.getAttribute('data-res-save'));
      });
    }

    // Basic inputs & selects
    var basicEls = root.querySelectorAll('[data-basic]');
    for (var b = 0; b < basicEls.length; b++) {
      var el = basicEls[b];
      var evName = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evName, function () {
        var key = this.getAttribute('data-basic');
        state.resume.basic[key] = this.value;
        if (key === 'hometownProvince') {
          var list = PROVINCE_CITIES[this.value] || [];
          state.resume.basic.hometownCity = list[0] || '';
          render();
        }
      });
    }

    // Gender radios
    var radios = root.querySelectorAll('input[name="res-gender"]');
    for (var g = 0; g < radios.length; g++) {
      radios[g].addEventListener('change', function () {
        if (this.checked) state.resume.basic.gender = this.value;
      });
    }

    // Preferred cities multi-select
    var rmCityBtns = root.querySelectorAll('[data-res-rm-city]');
    for (var rc = 0; rc < rmCityBtns.length; rc++) {
      rmCityBtns[rc].addEventListener('click', function () {
        var city = this.getAttribute('data-res-rm-city');
        state.resume.basic.preferredCities = (state.resume.basic.preferredCities || []).filter(function (c) {
          return c !== city;
        });
        render();
      });
    }

    var clearCityBtn = root.querySelector('[data-res-clear-cities="1"]');
    if (clearCityBtn) {
      clearCityBtn.addEventListener('click', function () {
        state.resume.basic.preferredCities = [];
        render();
      });
    }

    var provSel = root.querySelector('#qy-res-city-prov');
    if (provSel) {
      provSel.addEventListener('change', function () {
        state.cityPickerProvince = this.value;
        render();
      });
    }

    var addCitySel = root.querySelector('#qy-res-city-add');
    if (addCitySel) {
      addCitySel.addEventListener('change', function () {
        var val = this.value;
        if (!val) return;
        var list = state.resume.basic.preferredCities || [];
        if (list.indexOf(val) === -1) {
          list.push(val);
          state.resume.basic.preferredCities = list;
        }
        render();
      });
    }

    var hotBtns = root.querySelectorAll('[data-res-hot-city]');
    for (var h = 0; h < hotBtns.length; h++) {
      hotBtns[h].addEventListener('click', function () {
        var c = this.getAttribute('data-res-hot-city');
        var list = state.resume.basic.preferredCities || [];
        var idx = list.indexOf(c);
        if (idx === -1) list.push(c);
        else list.splice(idx, 1);
        state.resume.basic.preferredCities = list;
        render();
      });
    }

    // Teacher cert toggle & input
    var certBtns = root.querySelectorAll('[data-res-has-cert]');
    for (var ct = 0; ct < certBtns.length; ct++) {
      certBtns[ct].addEventListener('click', function () {
        state.resume.teacherCert.hasCert = this.getAttribute('data-res-has-cert') === '1';
        render();
      });
    }

    var certSubInput = root.querySelector('#qy-res-cert-subject');
    if (certSubInput) {
      certSubInput.addEventListener('input', function () {
        state.resume.teacherCert.levelAndSubject = this.value;
      });
    }

    // Certificates & Awards
    var certsEl = root.querySelector('#qy-res-certificates');
    if (certsEl) {
      certsEl.addEventListener('input', function () {
        state.resume.certificates = this.value;
      });
    }
    var awardsEl = root.querySelector('#qy-res-awards');
    if (awardsEl) {
      awardsEl.addEventListener('input', function () {
        state.resume.awards = this.value;
      });
    }

    // Education repeat controls
    var addEdu = root.querySelector('[data-res-add-edu="1"]');
    if (addEdu) {
      addEdu.addEventListener('click', function () {
        state.resume.educations.push({
          id: 'edu-' + Date.now(),
          startYear: '2022年',
          startMonth: '09月',
          endYear: '2026年',
          endMonth: '06月',
          toPresent: false,
          school: '',
          major: '',
          education: '本科',
          degree: '无',
          fullTime: '是',
        });
        render();
      });
    }

    var delEduBtns = root.querySelectorAll('[data-res-del-edu]');
    for (var de = 0; de < delEduBtns.length; de++) {
      delEduBtns[de].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-res-del-edu'));
        if (state.resume.educations.length <= 1) {
          showToast('请至少保留一条教育经历');
          return;
        }
        state.resume.educations.splice(idx, 1);
        render();
      });
    }

    var eduPresentBtns = root.querySelectorAll('[data-edu-present]');
    for (var ep = 0; ep < eduPresentBtns.length; ep++) {
      eduPresentBtns[ep].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-edu-present'));
        state.resume.educations[idx].toPresent = !state.resume.educations[idx].toPresent;
        render();
      });
    }

    var eduFields = root.querySelectorAll('[data-edu-field]');
    for (var ef = 0; ef < eduFields.length; ef++) {
      var efEl = eduFields[ef];
      efEl.addEventListener(efEl.tagName === 'SELECT' ? 'change' : 'input', function () {
        var idx = Number(this.getAttribute('data-edu-idx'));
        var field = this.getAttribute('data-edu-field');
        state.resume.educations[idx][field] = this.value;
      });
    }

    // Campus activities repeat controls
    var addAct = root.querySelector('[data-res-add-act="1"]');
    if (addAct) {
      addAct.addEventListener('click', function () {
        state.resume.campusActivities.push({
          id: 'act-' + Date.now(),
          startYear: '2023年',
          startMonth: '09月',
          endYear: '2025年',
          endMonth: '06月',
          toPresent: false,
          title: '',
          description: '',
        });
        render();
      });
    }

    var delActBtns = root.querySelectorAll('[data-res-del-act]');
    for (var da = 0; da < delActBtns.length; da++) {
      delActBtns[da].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-res-del-act'));
        state.resume.campusActivities.splice(idx, 1);
        render();
      });
    }

    var actPresentBtns = root.querySelectorAll('[data-act-present]');
    for (var ap = 0; ap < actPresentBtns.length; ap++) {
      actPresentBtns[ap].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-act-present'));
        state.resume.campusActivities[idx].toPresent = !state.resume.campusActivities[idx].toPresent;
        render();
      });
    }

    var actFields = root.querySelectorAll('[data-act-field]');
    for (var af = 0; af < actFields.length; af++) {
      var afEl = actFields[af];
      afEl.addEventListener(afEl.tagName === 'SELECT' ? 'change' : 'input', function () {
        var idx = Number(this.getAttribute('data-act-idx'));
        var field = this.getAttribute('data-act-field');
        state.resume.campusActivities[idx][field] = this.value;
        if (field === 'description') {
          var cnt = root.querySelector('[data-act-count="' + idx + '"]');
          if (cnt) cnt.textContent = '当前字数：' + this.value.length + ' 字';
        }
      });
    }

    // Internship repeat controls
    var addInt = root.querySelector('[data-res-add-int="1"]');
    if (addInt) {
      addInt.addEventListener('click', function () {
        state.resume.internships.push({
          id: 'int-' + Date.now(),
          startYear: '2025年',
          startMonth: '02月',
          endYear: '2025年',
          endMonth: '07月',
          toPresent: false,
          title: '',
          description: '',
        });
        render();
      });
    }

    var delIntBtns = root.querySelectorAll('[data-res-del-int]');
    for (var di = 0; di < delIntBtns.length; di++) {
      delIntBtns[di].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-res-del-int'));
        state.resume.internships.splice(idx, 1);
        render();
      });
    }

    var intPresentBtns = root.querySelectorAll('[data-int-present]');
    for (var ip = 0; ip < intPresentBtns.length; ip++) {
      intPresentBtns[ip].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-int-present'));
        state.resume.internships[idx].toPresent = !state.resume.internships[idx].toPresent;
        render();
      });
    }

    var intFields = root.querySelectorAll('[data-int-field]');
    for (var itf = 0; itf < intFields.length; itf++) {
      var itEl = intFields[itf];
      itEl.addEventListener(itEl.tagName === 'SELECT' ? 'change' : 'input', function () {
        var idx = Number(this.getAttribute('data-int-idx'));
        var field = this.getAttribute('data-int-field');
        state.resume.internships[idx][field] = this.value;
        if (field === 'description') {
          var cnt = root.querySelector('[data-int-count="' + idx + '"]');
          if (cnt) cnt.textContent = '当前字数：' + this.value.length + ' 字';
        }
      });
    }
  }

  render();
  loadResume();
})();
