import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.join(__dirname, 'data', 'user-workspace.json');

export const DEFAULT_SESSION = {
  user: {
    id: 'qy-student-2026',
    name: '青云学员',
    email: 'student@qingyunedu.com',
    image: null,
    role: 'member',
    tier: 'member',
  },
  expires: '2027-12-31T23:59:59.000Z',
};

function createSeedData() {
  const now = Date.now();
  const day = 86400000;

  const qExim1 = {
    id: 'q-exim-101',
    type: 'single_choice',
    difficulty: 'medium',
    content: '中国进出口银行的“两优”贷款业务是指（ ）。',
    options: [
      { label: 'A', text: '优质企业贷款和优先发展贷款' },
      { label: 'B', text: '对外优惠贷款和优惠出口买方信贷' },
      { label: 'C', text: '优势产业贷款和优惠流动资金贷款' },
      { label: 'D', text: '优抚助学贷款和优惠绿色信贷' },
    ],
    answer: 'B',
    explanation:
      '中国进出口银行是中国政府对外优惠贷款的唯一承贷行，“两优”业务特指“对外优惠贷款”和“优惠出口买方信贷”，是支持发展中国家基础设施建设和国际产能合作的重要政策性金融工具。',
    bank: {
      id: 'bank-exim-2021',
      name: '【历年真题】2021国家进出口银行笔试真题',
      slug: 'bank-exim-2021',
      category: { id: 'cat-exim', name: '国家进出口银行', slug: 'exim-bank' },
    },
  };

  const qExim2 = {
    id: 'q-exim-102',
    type: 'single_choice',
    difficulty: 'easy',
    content: '中央金融工作会议强调做好金融“五篇大文章”，以下哪一项不属于“五篇大文章”的内容？（ ）',
    options: [
      { label: 'A', text: '科技金融' },
      { label: 'B', text: '绿色金融' },
      { label: 'C', text: '普惠金融' },
      { label: 'D', text: '地产金融' },
    ],
    answer: 'D',
    explanation:
      '中央金融工作会议明确提出做好科技金融、绿色金融、普惠金融、养老金融、数字金融“五篇大文章”，不包含“地产金融”。',
    bank: {
      id: 'bank-exim-2021',
      name: '【历年真题】2021国家进出口银行笔试真题',
      slug: 'bank-exim-2021',
      category: { id: 'cat-exim', name: '国家进出口银行', slug: 'exim-bank' },
    },
  };

  const qExim3 = {
    id: 'q-exim-103',
    type: 'multiple_choice',
    difficulty: 'hard',
    content: '下列属于中国进出口银行核心主责主业和重点支持领域的有（ ）。',
    options: [
      { label: 'A', text: '机电产品、成套设备和高新技术产品进出口融资' },
      { label: 'B', text: '共建“一带一路”重大基础设施与国际产能合作项目' },
      { label: 'C', text: '外贸产业链供应链稳定与跨境贸易金融服务' },
      { label: 'D', text: '向个人客户大规模推广信用卡分期业务' },
    ],
    answer: 'A,B,C',
    explanation:
      '作为政策性银行，中国进出口银行聚焦外贸进出口、跨境投资、先进制造、“一带一路”建设等国家战略领域，不开展大规模个人信用卡零售业务。',
    bank: {
      id: 'bank-exim-2021',
      name: '【历年真题】2021国家进出口银行笔试真题',
      slug: 'bank-exim-2021',
      category: { id: 'cat-exim', name: '国家进出口银行', slug: 'exim-bank' },
    },
  };

  const qSgcc1 = {
    id: 'q-sgcc-201',
    type: 'single_choice',
    difficulty: 'medium',
    content: '国家电网有限公司的企业宗旨是（ ）。',
    options: [
      { label: 'A', text: '人民电业为人民' },
      { label: 'B', text: '努力超越、追求卓越' },
      { label: 'C', text: '赋能美好生活、推动能源革命' },
      { label: 'D', text: '诚信、责任、创新、奉献' },
    ],
    answer: 'A',
    explanation:
      '国家电网有限公司的企业宗旨是“人民电业为人民”；“努力超越、追求卓越”是企业精神；“诚信、责任、创新、奉献”是核心价值观。',
    bank: {
      id: 'bank-sgcc-2025',
      name: '2025国家电网一批综合能力真题卷',
      slug: 'bank-sgcc-2025',
      category: { id: 'cat-sgcc', name: '国家电网', slug: 'sgcc' },
    },
  };

  const qIcbc1 = {
    id: 'q-icbc-301',
    type: 'single_choice',
    difficulty: 'hard',
    content: '在宏观经济学中，当中央银行在公开市场上卖出政府债券时，短期内通常会导致（ ）。',
    options: [
      { label: 'A', text: '基础货币增加，市场利率下降' },
      { label: 'B', text: '基础货币减少，市场利率上升' },
      { label: 'C', text: '货币乘数扩大，商业银行超额准备金上升' },
      { label: 'D', text: '财政赤字立即缩减，总需求扩张' },
    ],
    answer: 'B',
    explanation:
      '央行在公开市场卖出债券属于紧缩性货币政策操作，会回笼市场流动性，使基础货币减少、货币供给曲线左移，短期内推动市场利率上升。',
    bank: {
      id: 'bank-icbc-2025',
      name: '2025中国工商银行秋招经济金融专项真题',
      slug: 'bank-icbc-2025',
      category: { id: 'cat-icbc', name: '中国工商银行', slug: 'icbc' },
    },
  };

  const qTobacco1 = {
    id: 'q-tobacco-401',
    type: 'single_choice',
    difficulty: 'medium',
    content: '某单位计划将 120 份调研问卷分给甲、乙、丙三个小组，甲组分得的数量比乙组多 10 份，丙组是乙组的 2 倍，则乙组分得（ ）份。',
    options: [
      { label: 'A', text: '25' },
      { label: 'B', text: '27.5' },
      { label: 'C', text: '30' },
      { label: 'D', text: '32' },
    ],
    answer: 'B',
    explanation:
      '设乙组为 x，则甲组为 x + 10，丙组为 2x。列方程 (x + 10) + x + 2x = 120 => 4x = 110 => x = 27.5。此类数量关系题重在快速设未知数列式求解。',
    bank: {
      id: 'bank-tobacco-2025',
      name: '2025中国烟草行测高频真题强化卷',
      slug: 'bank-tobacco-2025',
      category: { id: 'cat-tobacco', name: '中国烟草', slug: 'tobacco' },
    },
  };

  return {
    attempts: [
      {
        id: 'att-exim-2021',
        bankTitle: '【历年真题】2021国家进出口银行笔试真题',
        categoryName: '国家进出口银行 · 历年真题',
        bankUrl: '/categories',
        answeredCount: 42,
        correctCount: 36,
        totalCount: 68,
        durationSec: 2180,
        status: 'in_progress',
        updatedAt: new Date(now - 2 * 3600000).toISOString(),
      },
      {
        id: 'att-sgcc-2025',
        bankTitle: '2025国家电网一批综合能力真题卷',
        categoryName: '国家电网 · 综合能力',
        bankUrl: '/categories',
        answeredCount: 50,
        correctCount: 44,
        totalCount: 50,
        durationSec: 2740,
        status: 'completed',
        updatedAt: new Date(now - 1 * day).toISOString(),
      },
      {
        id: 'att-icbc-2025',
        bankTitle: '2025中国工商银行秋招经济金融专项真题',
        categoryName: '中国工商银行 · 专业知识',
        bankUrl: '/categories',
        answeredCount: 35,
        correctCount: 28,
        totalCount: 40,
        durationSec: 1920,
        status: 'in_progress',
        updatedAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: 'att-tobacco-2025',
        bankTitle: '2025中国烟草行测高频真题强化卷',
        categoryName: '中国烟草 · 行政职业能力测验',
        bankUrl: '/categories',
        answeredCount: 30,
        correctCount: 26,
        totalCount: 30,
        durationSec: 1560,
        status: 'completed',
        updatedAt: new Date(now - 4 * day).toISOString(),
      },
    ],
    mistakes: [
      {
        id: 'mis-101',
        userAnswer: 'A',
        createdAt: new Date(now - 3 * 3600000).toISOString(),
        question: qExim1,
      },
      {
        id: 'mis-102',
        userAnswer: 'A,B',
        createdAt: new Date(now - 5 * 3600000).toISOString(),
        question: qExim3,
      },
      {
        id: 'mis-201',
        userAnswer: 'B',
        createdAt: new Date(now - 1 * day).toISOString(),
        question: qSgcc1,
      },
      {
        id: 'mis-301',
        userAnswer: 'A',
        createdAt: new Date(now - 2 * day).toISOString(),
        question: qIcbc1,
      },
    ],
    favorites: [
      {
        id: 'fav-101',
        createdAt: new Date(now - 4 * 3600000).toISOString(),
        question: qExim1,
      },
      {
        id: 'fav-102',
        createdAt: new Date(now - 1 * day).toISOString(),
        question: qExim2,
      },
      {
        id: 'fav-201',
        createdAt: new Date(now - 2 * day).toISOString(),
        question: qIcbc1,
      },
      {
        id: 'fav-301',
        createdAt: new Date(now - 3 * day).toISOString(),
        question: qTobacco1,
      },
    ],
    notes: {
      'q-exim-101': '重点区分“两优”贷款：对外优惠贷款 + 优惠出口买方信贷，高频必考。',
      'q-icbc-301': '央行卖债 = 回收现金 = 紧缩流动性 = 利率上升。',
    },
    applications: [
      {
        id: 'app-exim-01',
        customCompanyName: '中国进出口银行总行',
        companyName: '中国进出口银行总行',
        customJobName: '信贷与国际业务管培生',
        jobName: '信贷与国际业务管培生',
        companyType: '政策性银行',
        city: '北京',
        status: 'interview',
        importance: 'high',
        remark: '笔试已通过，初面定于下周三上午 10:00（结构化+半结构化）',
        customDeadline: '2026-12-10',
        appliedAt: new Date(now - 9 * day).toISOString(),
        statusUpdatedAt: new Date(now - 1 * day).toISOString(),
      },
      {
        id: 'app-sgcc-02',
        customCompanyName: '国家电网北京市电力公司',
        companyName: '国家电网北京市电力公司',
        customJobName: '金融财务与电力交易岗',
        jobName: '金融财务与电力交易岗',
        companyType: '央企',
        city: '北京',
        status: 'written',
        importance: 'high',
        remark: '已完成网申与资格审查，正在冲刺一批综合能力真题',
        customDeadline: '2026-12-05',
        appliedAt: new Date(now - 6 * day).toISOString(),
        statusUpdatedAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: 'app-icbc-03',
        customCompanyName: '中国工商银行总行',
        companyName: '中国工商银行总行',
        customJobName: '金融科技数据分析师',
        jobName: '金融科技数据分析师',
        companyType: '国有银行',
        city: '上海 / 北京',
        status: 'offer',
        importance: 'high',
        remark: '终面通过，已收到录用意向书，三方签约待确认',
        customDeadline: '2026-11-30',
        appliedAt: new Date(now - 18 * day).toISOString(),
        statusUpdatedAt: new Date(now - 12 * 3600000).toISOString(),
      },
      {
        id: 'app-tobacco-04',
        customCompanyName: '中国烟草总公司广东省公司',
        companyName: '中国烟草总公司广东省公司',
        customJobName: '经济管理综合岗',
        jobName: '经济管理综合岗',
        companyType: '央企',
        city: '广州',
        status: 'applied',
        importance: 'normal',
        remark: '网申已提交，等待简历筛选与笔试通知',
        customDeadline: '2026-12-18',
        appliedAt: new Date(now - 4 * day).toISOString(),
        statusUpdatedAt: new Date(now - 4 * day).toISOString(),
      },
      {
        id: 'app-cmcc-05',
        customCompanyName: '中国移动通信集团总部',
        companyName: '中国移动通信集团总部',
        customJobName: '产品运营与政企方案经理',
        jobName: '产品运营与政企方案经理',
        companyType: '央企',
        city: '北京',
        status: 'written',
        importance: 'normal',
        remark: '收到统一线上笔试链接，本周六下午 14:00 开考',
        customDeadline: '2026-12-08',
        appliedAt: new Date(now - 5 * day).toISOString(),
        statusUpdatedAt: new Date(now - 36 * 3600000).toISOString(),
      },
      {
        id: 'app-ccb-06',
        customCompanyName: '中国建设银行北京市分行',
        companyName: '中国建设银行北京市分行',
        customJobName: '科技类专项人才（建行科技菁英）',
        jobName: '科技类专项人才（建行科技菁英）',
        companyType: '国有银行',
        city: '北京',
        status: 'pending',
        importance: 'normal',
        remark: '简历已按 JD 优化，计划今晚提交网申',
        customDeadline: '2026-12-22',
        appliedAt: new Date(now - 1 * day).toISOString(),
        statusUpdatedAt: new Date(now - 1 * day).toISOString(),
      },
    ],
  };
}

function createProfileSeedData() {
  const now = Date.now();
  const day = 86400000;
  return {
    profile: {
      name: '青云学员',
      nickname: '青云学员',
      phone: '138****8620',
      email: 'student@qingyunedu.com',
      graduationYear: '2026届',
      targetDirection: '央国企 / 政策性银行 / 国家电网',
      bio: '专注 26/27 届春秋招笔面试冲刺，系统刷完高频历年真题。',
      vipLabel: '全站真题 VIP 会员',
      vipExpireAt: '2027-06-30',
      notifyExam: true,
      notifyJob: true,
      notifySystem: true,
      coins: 1280,
      signedInToday: false,
      walletBalance: 168.0,
      referralCode: 'QY2026VIP',
      referralCount: 4,
      totalSolvedBase: 171,
    },
    messages: [
      {
        id: 'msg-01',
        type: 'exam',
        typeLabel: '题库更新',
        title: '国家电网 2026 一批笔试冲刺真题卷已上线',
        content: '全新收录电工类、财会类、计算机类与综合能力最新真题共 180 道，附带逐题视频思路与考点速记，已自动同步至您的 VIP 题库权益。',
        createdAt: new Date(now - 2 * 3600000).toISOString(),
        read: false,
        actionLabel: '去刷最新真题',
        actionHref: '/categories',
      },
      {
        id: 'msg-02',
        type: 'job',
        typeLabel: '投递提醒',
        title: '中国进出口银行总行「信贷与国际业务管培生」面试临近',
        content: '您在投递中心标记的该岗位已进入「面试中」阶段，预计下周三上午 10:00 进行结构化+半结构化初面，建议提前复习政策性银行高频面试题库。',
        createdAt: new Date(now - 6 * 3600000).toISOString(),
        read: false,
        actionLabel: '查看投递进度',
        actionHref: '/v2/apply',
      },
      {
        id: 'msg-03',
        type: 'benefit',
        typeLabel: '权益到账',
        title: '优惠券到账：您获得 1 张 ¥50 全站 VIP 满减券',
        content: '优惠券已发放至您的个人中心账户，可用于续费全站真题 VIP 会员或购买面试一对一冲刺课程，有效期至 2026-12-31。',
        createdAt: new Date(now - 1 * day).toISOString(),
        read: true,
        actionLabel: '查看优惠券',
        actionHref: '/profile?tab=overview&panel=coupons',
      },
      {
        id: 'msg-04',
        type: 'reward',
        typeLabel: '金币奖励',
        title: '连续刷题 7 天打卡成功，获赠 120 青云金币',
        content: '您已完成本周高频刷题目标，奖励金币已自动计入「我的金币」，可在个人中心兑换真题解析包或抵扣课程费用。',
        createdAt: new Date(now - 2 * day).toISOString(),
        read: true,
        actionLabel: '查看我的金币',
        actionHref: '/profile?tab=overview&panel=coins',
      },
      {
        id: 'msg-05',
        type: 'system',
        typeLabel: '系统通知',
        title: '选岗中心已同步 348 个高匹配度 26/27 届校招岗位',
        content: '涵盖国家电网、中国进出口银行、工商银行、博世中国、泰康之家等热门名企与央国企，支持一键收藏与投递追踪。',
        createdAt: new Date(now - 4 * day).toISOString(),
        read: true,
        actionLabel: '前往选岗中心',
        actionHref: '/jobs',
      },
    ],
    activations: [
      {
        id: 'act-202601',
        title: '全站历年真题 VIP 年卡会员',
        category: '会员权益',
        source: '在线支付开通',
        code: 'ORDER-20261108-8821',
        activatedAt: new Date(now - 18 * day).toISOString(),
        expireAt: '2027-06-30',
        status: 'active',
      },
      {
        id: 'act-202602',
        title: '国家进出口银行历年笔试真题专项库',
        category: '专项题库',
        source: '卡密兑换激活',
        code: 'QY-EXIM-2026-A9K2',
        activatedAt: new Date(now - 11 * day).toISOString(),
        expireAt: '永久有效',
        status: 'active',
      },
      {
        id: 'act-202603',
        title: '国家电网一批综合能力 + 电力能源战略速记营',
        category: '精品课程',
        source: '在线支付开通',
        code: 'ORDER-20261116-5410',
        activatedAt: new Date(now - 7 * day).toISOString(),
        expireAt: '2027-05-31',
        status: 'active',
      },
      {
        id: 'act-202604',
        title: '央国企行测数量关系高频母题冲刺包',
        category: '资料权益',
        source: '金币兑换开通',
        code: 'COIN-20261120-1039',
        activatedAt: new Date(now - 3 * day).toISOString(),
        expireAt: '永久有效',
        status: 'active',
      },
    ],
    orders: [
      {
        id: 'ord-01',
        orderNo: 'QY202611088821',
        title: '全站历年真题 VIP 年卡会员（含选岗与模考权益）',
        amount: 199.0,
        payMethod: '微信支付',
        status: 'paid',
        createdAt: new Date(now - 18 * day).toISOString(),
      },
      {
        id: 'ord-02',
        orderNo: 'QY202611165410',
        title: '国家电网一批综合能力 + 电力能源战略速记营',
        amount: 129.0,
        payMethod: '支付宝',
        status: 'paid',
        createdAt: new Date(now - 7 * day).toISOString(),
      },
      {
        id: 'ord-03',
        orderNo: 'QY202611219904',
        title: '央国企简历 1V1 精修与网申优化服务',
        amount: 89.0,
        payMethod: '微信支付',
        status: 'paid',
        createdAt: new Date(now - 2 * day).toISOString(),
      },
    ],
    courses: [
      {
        id: 'crs-01',
        title: '国家进出口银行历年笔试真题全解与政策金融专项',
        tag: '银行专项',
        progress: 68,
        totalLessons: 24,
        completedLessons: 16,
        href: '/categories',
        updatedAt: new Date(now - 3 * 3600000).toISOString(),
      },
      {
        id: 'crs-02',
        title: '2026 国家电网一批综合能力与企业文化高频速记',
        tag: '能源央企',
        progress: 85,
        totalLessons: 20,
        completedLessons: 17,
        href: '/categories',
        updatedAt: new Date(now - 1 * day).toISOString(),
      },
      {
        id: 'crs-03',
        title: '五大行秋招经济金融与时政热点冲刺题库',
        tag: '国有银行',
        progress: 52,
        totalLessons: 30,
        completedLessons: 16,
        href: '/categories',
        updatedAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: 'crs-04',
        title: '中国烟草与运营商行测言语/资料分析提速训练',
        tag: '行测提分',
        progress: 100,
        totalLessons: 15,
        completedLessons: 15,
        href: '/categories',
        updatedAt: new Date(now - 4 * day).toISOString(),
      },
    ],
    favoriteCourses: [
      {
        id: 'crs-01',
        title: '国家进出口银行历年笔试真题全解与政策金融专项',
        tag: '银行专项',
        summary: '覆盖中国进出口银行行情行史、“两优”业务、国际贸易融资与高频行测真题精讲。',
        progress: 68,
        totalLessons: 24,
        completedLessons: 16,
        href: '/categories',
        createdAt: new Date(now - 5 * 3600000).toISOString(),
      },
      {
        id: 'crs-02',
        title: '2026 国家电网一批综合能力与企业文化高频速记',
        tag: '能源央企',
        summary: '紧扣国家电网最新考纲，精炼电力能源战略、企业文化必背考点与行测提分技巧。',
        progress: 85,
        totalLessons: 20,
        completedLessons: 17,
        href: '/categories',
        createdAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: 'crs-03',
        title: '五大行秋招经济金融与时政热点冲刺题库',
        tag: '国有银行',
        summary: '系统梳理宏观经济、货币银行学与金融“五篇大文章”高频考题，适合考前集中冲刺。',
        progress: 52,
        totalLessons: 30,
        completedLessons: 16,
        href: '/categories',
        createdAt: new Date(now - 3 * day).toISOString(),
      },
    ],
    coupons: [
      {
        id: 'cpn-01',
        title: '全站 VIP 会员续费满减券',
        valueLabel: '¥50',
        condition: '满 ¥199 可用',
        scope: '全站真题 VIP / 年卡通用',
        expireAt: '2026-12-31',
        status: 'available',
      },
      {
        id: 'cpn-02',
        title: '银行与政策性银行真题专项券',
        valueLabel: '¥20',
        condition: '满 ¥99 可用',
        scope: '进出口银行 / 五大行专项题库',
        expireAt: '2026-12-25',
        status: 'available',
      },
      {
        id: 'cpn-03',
        title: '名企简历精修服务折扣券',
        valueLabel: '8.5折',
        condition: '无门槛使用',
        scope: '简历优化 / 面试模拟服务',
        expireAt: '2026-12-20',
        status: 'available',
      },
    ],
    studyNotes: [
      {
        id: 'note-01',
        title: '中国进出口银行“两优”贷款与政策性业务核心考点',
        category: '国家进出口银行',
        content: '“两优”贷款指对外优惠贷款 + 优惠出口买方信贷，是中国政府对外优惠贷款的唯一承贷行核心业务，每年必考单选或多选。',
        updatedAt: new Date(now - 4 * 3600000).toISOString(),
      },
      {
        id: 'note-02',
        title: '中央金融工作会议“五篇大文章”精准背诵口诀',
        category: '金融时政',
        content: '科绿普养数：科技金融、绿色金融、普惠金融、养老金融、数字金融。注意干扰项常混入“地产金融”或“消费金融”。',
        updatedAt: new Date(now - 1 * day).toISOString(),
      },
      {
        id: 'note-03',
        title: '国家电网企业宗旨、精神与核心价值观对比速记',
        category: '国家电网',
        content: '企业宗旨：人民电业为人民；企业精神：努力超越、追求卓越；核心价值观：诚信、责任、创新、奉献；战略目标：具有中国特色国际领先的能源互联网企业。',
        updatedAt: new Date(now - 2 * day).toISOString(),
      },
      {
        id: 'note-04',
        title: '央行公开市场操作（卖债 vs 买债）传导链条',
        category: '宏观经济学',
        content: '央行卖出债券 -> 回笼基础货币 -> 货币供给左移 -> 市场流动性收紧 -> 短期利率上升（紧缩性货币政策）；买债则相反。',
        updatedAt: new Date(now - 3 * day).toISOString(),
      },
      {
        id: 'note-05',
        title: '资料分析基期比重、两期比重差高频速算公式',
        category: '行测资料分析',
        content: '两期比重差 = (A/B) × (a - b)/(1 + a)。先看 a > b 还是 a < b 判断上升/下降，再看 |a - b| 排除大于差值的干扰选项。',
        updatedAt: new Date(now - 5 * day).toISOString(),
      },
      {
        id: 'note-06',
        title: '结构化面试：央国企“组织协调类”答题四步框架',
        category: '面试复盘',
        content: '定目标明意义 -> 前期调研摸底（人员/预算/物资）-> 过程分工把控风险 -> 总结汇报形成长效机制，结合岗位实务举具体抓手。',
        updatedAt: new Date(now - 6 * day).toISOString(),
      },
    ],
    coinLogs: [
      { id: 'cl-01', title: '连续刷题 7 天打卡奖励', delta: 120, createdAt: new Date(now - 2 * day).toISOString() },
      { id: 'cl-02', title: '完成 2025 国家电网一批真题卷', delta: 80, createdAt: new Date(now - 4 * day).toISOString() },
      { id: 'cl-03', title: '兑换央国企行测高频母题包', delta: -200, createdAt: new Date(now - 5 * day).toISOString() },
      { id: 'cl-04', title: '每日签到与错题复盘奖励', delta: 60, createdAt: new Date(now - 7 * day).toISOString() },
    ],
    walletLogs: [
      { id: 'wl-01', title: '推荐好友开通全站 VIP 佣金结算', delta: 48.0, createdAt: new Date(now - 3 * day).toISOString() },
      { id: 'wl-02', title: '推荐好友购买国网冲刺营返佣', delta: 36.0, createdAt: new Date(now - 9 * day).toISOString() },
      { id: 'wl-03', title: '推荐官新客首单激励补贴', delta: 84.0, createdAt: new Date(now - 15 * day).toISOString() },
    ],
    feedbacks: [],
    resume: {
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
    },
  };
}

function ensureProfileState(store) {
  const seed = createProfileSeedData();
  let changed = false;
  if (!store.profile || typeof store.profile !== 'object') {
    store.profile = seed.profile;
    changed = true;
  }
  if (!store.resume || typeof store.resume !== 'object') {
    store.resume = seed.resume;
    changed = true;
  }
  const arrayKeys = [
    'messages',
    'activations',
    'orders',
    'courses',
    'favoriteCourses',
    'coupons',
    'studyNotes',
    'coinLogs',
    'walletLogs',
    'feedbacks',
  ];
  for (const key of arrayKeys) {
    if (!Array.isArray(store[key])) {
      store[key] = seed[key];
      changed = true;
    }
  }
  if (changed) saveStore();
  return store;
}

let cachedStore = null;

function loadStore() {
  if (cachedStore) return ensureProfileState(cachedStore);
  try {
    if (fs.existsSync(STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
      if (parsed && Array.isArray(parsed.applications) && Array.isArray(parsed.mistakes)) {
        cachedStore = parsed;
        return ensureProfileState(cachedStore);
      }
    }
  } catch (e) {
    // Re-seed if corrupted
  }
  cachedStore = { ...createSeedData(), ...createProfileSeedData() };
  saveStore();
  return cachedStore;
}

function saveStore() {
  if (!cachedStore) return;
  try {
    fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
    fs.writeFileSync(STORE_PATH, JSON.stringify(cachedStore, null, 2), 'utf8');
  } catch (e) {
    // Ignore write failure in read-only edge cases
  }
}

function findQuestionById(store, questionId) {
  const m = store.mistakes.find((x) => x.question && x.question.id === questionId);
  if (m) return m.question;
  const f = store.favorites.find((x) => x.question && x.question.id === questionId);
  if (f) return f.question;
  return null;
}

export function renderAttemptsHtmlPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>做题记录 - 青云求职</title>
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/qy-theme.css" />
  <link rel="stylesheet" href="/qy-user-workspace.css" />
</head>
<body class="qy-attempts-page">
  <main class="qy-attempts-main">
    <div class="qy-attempts-head">
      <div>
        <h1>做题记录</h1>
        <p>完整留存每一次历年真题与专项模考的答题进度、正确率与用时，支持一键续刷与错题复盘。</p>
      </div>
      <div class="qy-ws-actions">
        <a href="/" class="qy-ws-btn">返回首页</a>
        <a href="/profile" class="qy-ws-btn">个人中心</a>
        <a href="/mistakes" class="qy-ws-btn">进入错题本</a>
        <a href="/favorites" class="qy-ws-btn">查看我的收藏</a>
        <a href="/categories" class="qy-ws-btn qy-ws-btn--primary">继续刷题 →</a>
      </div>
    </div>

    <div id="qy-attempts-root" class="qy-ws-shell"></div>
  </main>

  <script src="/qy-user-workspace.js" defer></script>
</body>
</html>`;
}

export function renderPracticeTrialHtmlPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>免费试做5题 · 在线刷题工作台 - 青云求职</title>
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/qy-theme.css" />
  <link rel="stylesheet" href="/qy-course-workspace.css" />
  <link rel="stylesheet" href="/qy-user-workspace.css" />
</head>
<body class="qy-trial-practice-page">
  <main id="qy-trial-practice-main"></main>
  <script src="/qy-bank-questions.js" defer></script>
  <script src="/qy-course-workspace.js" defer></script>
  <script src="/qy-user-workspace.js" defer></script>
</body>
</html>`;
}

export function renderProfileHtmlPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>个人中心 - 青云求职</title>
  <meta name="description" content="青云求职个人中心：管理消息通知、账户设置、投递记录、做题记录、卡密兑换、开通记录以及金币、钱包、订单、课程与备考笔记。" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/qy-theme.css" />
  <link rel="stylesheet" href="/qy-user-workspace.css" />
  <link rel="stylesheet" href="/qy-profile-center.css" />
</head>
<body class="qy-profile-body">
  <main id="qy-profile-root" class="qy-pc-main" aria-live="polite"></main>

  <script src="/qy-profile-center.js" defer></script>
  <script src="/qy-user-workspace.js" defer></script>
</body>
</html>`;
}

export function renderResumeHtmlPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>用户个人简历 - 青云求职</title>
  <meta name="description" content="标准公文版式用户个人简历，支持在线编辑、示范数据填入、草稿暂存、原版表格预览与一键打印导出。" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/qy-theme.css" />
  <link rel="stylesheet" href="/qy-user-workspace.css" />
  <link rel="stylesheet" href="/qy-profile-center.css" />
  <link rel="stylesheet" href="/qy-resume-editor.css" />
</head>
<body class="qy-resume-body">
  <main id="qy-resume-root" class="qy-res-main" aria-live="polite"></main>

  <script src="/qy-resume-editor.js" defer></script>
  <script src="/qy-user-workspace.js" defer></script>
</body>
</html>`;
}

export function renderFavoritesHtmlPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>我的收藏 - 青云求职</title>
  <meta name="description" content="青云求职我的收藏：统一管理收藏的历年真题、精选备考课程与最新校招资讯，支持分类筛选、关键词检索与一键复习。" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/qy-theme.css" />
  <link rel="stylesheet" href="/qy-user-workspace.css" />
  <link rel="stylesheet" href="/qy-favorites-center.css" />
</head>
<body class="qy-favorites-page">
  <main class="qy-fav-main">
    <div class="qy-attempts-head">
      <div>
        <h1>我的收藏</h1>
      </div>
      <div class="qy-ws-actions">
        <a href="/" class="qy-ws-btn">返回首页</a>
        <a href="/profile" class="qy-ws-btn">个人中心</a>
        <a href="/history/attempts" class="qy-ws-btn">做题记录</a>
        <a href="/mistakes" class="qy-ws-btn">错题本</a>
        <a href="/categories" class="qy-ws-btn qy-ws-btn--primary">前往刷题 →</a>
      </div>
    </div>

    <div id="qy-favorites-root" class="qy-ws-shell" aria-live="polite"></div>
  </main>

  <script src="/qy-favorites-center.js" defer></script>
  <script src="/qy-user-workspace.js" defer></script>
</body>
</html>`;
}

export function registerUserWorkspaceRoutes(app, options = {}) {
  const getFavoritedNews =
    typeof options.getFavoritedNews === 'function' ? options.getFavoritedNews : () => [];

  // 1. Practice Attempts
  app.get('/api/user/attempts', (req, res) => {
    const store = loadStore();
    return res.json({
      ok: true,
      data: store.attempts,
      total: store.attempts.length,
    });
  });

  app.post('/api/user/attempts', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const title = String(b.bankTitle || '').trim();
    if (!title) {
      return res.status(400).json({ ok: false, error: { message: '缺少套卷名称' } });
    }
    const existing = store.attempts.find((a) => a.bankTitle === title);
    const totalCount = Math.max(1, Number(b.totalCount) || (existing ? existing.totalCount : 20));
    const answeredCount = Math.min(totalCount, Math.max(0, Number(b.answeredCount) || 1));
    const correctCount = Math.min(answeredCount, Math.max(0, Number(b.correctCount) || 0));
    const durationSec = Math.max(0, Number(b.durationSec) || (existing ? existing.durationSec : 60));
    const status = answeredCount >= totalCount ? 'completed' : 'in_progress';

    if (existing) {
      existing.answeredCount = answeredCount;
      existing.correctCount = correctCount;
      existing.totalCount = totalCount;
      existing.durationSec = durationSec;
      existing.status = status;
      existing.updatedAt = new Date().toISOString();
      if (b.bankUrl) existing.bankUrl = String(b.bankUrl);
    } else {
      store.attempts.unshift({
        id: 'att-' + Date.now(),
        bankTitle: title,
        categoryName: String(b.categoryName || '央国企真题练习'),
        bankUrl: String(b.bankUrl || '/categories'),
        answeredCount,
        correctCount,
        totalCount,
        durationSec,
        status,
        updatedAt: new Date().toISOString(),
      });
    }
    saveStore();
    return res.json({ ok: true, data: store.attempts[0] });
  });

  // 2. Mistakes API (exact schema for Next.js /mistakes)
  app.get('/api/user/mistakes', (req, res) => {
    const store = loadStore();
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(String(req.query.pageSize || '20'), 10) || 20));
    const total = store.mistakes.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const slice = store.mistakes.slice(start, start + pageSize);
    return res.json({
      data: slice,
      total,
      page,
      pageSize,
      totalPages,
    });
  });

  app.post('/api/user/mistakes', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const q = b.question;
    if (!q || !q.id || !q.content) {
      return res.status(400).json({ ok: false, error: { message: '无效错题数据' } });
    }
    const existing = store.mistakes.find((m) => m.question && m.question.id === q.id);
    if (existing) {
      existing.userAnswer = String(b.userAnswer || existing.userAnswer || 'A');
      existing.createdAt = new Date().toISOString();
    } else {
      store.mistakes.unshift({
        id: 'mis-' + Date.now(),
        userAnswer: String(b.userAnswer || 'A'),
        createdAt: new Date().toISOString(),
        question: q,
      });
    }
    saveStore();
    return res.json({ ok: true, total: store.mistakes.length });
  });

  app.delete('/api/user/mistakes/:questionId', (req, res) => {
    const store = loadStore();
    const qid = req.params.questionId;
    store.mistakes = store.mistakes.filter((m) => m.question && m.question.id !== qid && m.id !== qid);
    saveStore();
    return res.json({ ok: true, total: store.mistakes.length });
  });

  // 3. Favorites API (exact schema for Next.js /favorites)
  app.get('/api/user/favorites', (req, res) => {
    const store = loadStore();
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const pageSize = Math.min(50, Math.max(1, parseInt(String(req.query.pageSize || '20'), 10) || 20));
    const total = store.favorites.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const start = (page - 1) * pageSize;
    const slice = store.favorites.slice(start, start + pageSize);
    return res.json({
      data: slice,
      total,
      page,
      pageSize,
      totalPages,
    });
  });

  app.get('/api/user/favorites/check', (req, res) => {
    const store = loadStore();
    const qid = String(req.query.questionId || '');
    const favorited = store.favorites.some((f) => f.question && f.question.id === qid);
    return res.json({ favorited, isFavorited: favorited });
  });

  app.post('/api/user/favorites/toggle', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const qid = String(b.questionId || (b.question && b.question.id) || '');
    if (!qid) {
      return res.status(400).json({ ok: false, error: { message: '缺少 questionId' } });
    }
    const idx = store.favorites.findIndex((f) => f.question && f.question.id === qid);
    if (idx !== -1) {
      store.favorites.splice(idx, 1);
      saveStore();
      return res.json({ ok: true, favorited: false, isFavorited: false });
    }
    const q = b.question || findQuestionById(store, qid);
    if (q) {
      store.favorites.unshift({
        id: 'fav-' + Date.now(),
        createdAt: new Date().toISOString(),
        question: q,
      });
      saveStore();
    }
    return res.json({ ok: true, favorited: true, isFavorited: true });
  });

  // 3.1 Course Favorites API (支持收藏/取消收藏课程)
  app.get('/api/user/favorites/courses', (req, res) => {
    const store = loadStore();
    const list = Array.isArray(store.favoriteCourses) ? store.favoriteCourses : [];
    res.setHeader('cache-control', 'no-store');
    return res.json({
      ok: true,
      data: list,
      total: list.length,
    });
  });

  app.post('/api/user/favorites/courses/toggle', (req, res) => {
    const store = loadStore();
    if (!Array.isArray(store.favoriteCourses)) store.favoriteCourses = [];
    const b = req.body || {};
    const courseId = String(b.courseId || b.id || '').trim();
    const title = String(b.title || '').trim();
    const href = String(b.href || '').trim();

    if (!courseId && !title) {
      return res.status(400).json({ ok: false, error: '缺少课程标识或名称' });
    }

    const idx = store.favoriteCourses.findIndex(
      (c) =>
        (courseId && c.id === courseId) ||
        (title && c.title === title) ||
        (href && href !== '/categories' && c.href === href)
    );

    if (idx !== -1) {
      store.favoriteCourses.splice(idx, 1);
      saveStore();
      return res.json({
        ok: true,
        favorited: false,
        total: store.favoriteCourses.length,
      });
    }

    const matchedCourse = (store.courses || []).find(
      (c) => (courseId && c.id === courseId) || (title && c.title === title)
    );

    const safeHref = href && href.startsWith('/') ? href : (matchedCourse && matchedCourse.href) || '/categories';
    const newItem = {
      id: courseId || (matchedCourse && matchedCourse.id) || 'crs-fav-' + Date.now(),
      title: (title || (matchedCourse && matchedCourse.title) || '精品备考课程').slice(0, 80),
      tag: String(b.tag || (matchedCourse && matchedCourse.tag) || '精品课程').slice(0, 24),
      summary: String(
        b.summary ||
          '紧扣央国企与银行校招考纲，涵盖核心考点精讲、历年真题训练与冲刺复盘。'
      ).slice(0, 180),
      href: safeHref,
      totalLessons: Number(b.totalLessons || (matchedCourse && matchedCourse.totalLessons) || 0),
      completedLessons: Number(b.completedLessons || (matchedCourse && matchedCourse.completedLessons) || 0),
      progress: Number(b.progress || (matchedCourse && matchedCourse.progress) || 0),
      createdAt: new Date().toISOString(),
    };

    store.favoriteCourses.unshift(newItem);
    saveStore();
    return res.json({
      ok: true,
      favorited: true,
      item: newItem,
      total: store.favoriteCourses.length,
    });
  });

  // 3.2 Unified Multi-Type Favorites API (题目 + 课程 + 资讯)
  app.get('/api/user/favorites/all', (req, res) => {
    const store = loadStore();
    const questions = Array.isArray(store.favorites) ? store.favorites : [];
    const courses = Array.isArray(store.favoriteCourses) ? store.favoriteCourses : [];
    const news = Array.isArray(getFavoritedNews()) ? getFavoritedNews() : [];

    res.setHeader('cache-control', 'no-store');
    return res.json({
      ok: true,
      counts: {
        all: questions.length + courses.length + news.length,
        questions: questions.length,
        courses: courses.length,
        news: news.length,
      },
      questions,
      courses,
      news,
    });
  });

  // 4. Reveal Answer & Notes & Feedback APIs (used inside /mistakes review mode)
  app.get('/api/answers/reveal', (req, res) => {
    const store = loadStore();
    const qid = String(req.query.questionId || '');
    const q = findQuestionById(store, qid);
    if (!q) {
      return res.json({ answer: 'A', explanation: '该题考查核心基础知识，建议结合题干关键词复习对应考点。' });
    }
    return res.json({
      answer: q.answer,
      explanation: q.explanation,
      correctAnswer: q.answer,
    });
  });

  app.get('/api/user/notes', (req, res) => {
    const store = loadStore();
    const qid = String(req.query.questionId || '');
    const content = store.notes[qid] || '';
    return res.json({ note: content ? { questionId: qid, content } : null, content });
  });

  app.post('/api/user/notes', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const qid = String(b.questionId || '');
    if (qid) {
      store.notes[qid] = String(b.content || '');
      saveStore();
    }
    return res.json({ ok: true, note: { questionId: qid, content: store.notes[qid] || '' } });
  });

  app.get('/api/user/feedback', (req, res) => {
    const store = loadStore();
    return res.json({ ok: true, data: store.feedbacks || [] });
  });

  app.post('/api/user/feedback', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const content = String(b.content || '').trim();
    if (!content) {
      return res.status(400).json({ ok: false, error: { message: '请填写反馈内容' } });
    }
    const item = {
      id: 'fb-' + Date.now(),
      category: String(b.category || '功能建议'),
      content,
      contact: String(b.contact || '').trim(),
      status: 'received',
      createdAt: new Date().toISOString(),
    };
    store.feedbacks.unshift(item);
    saveStore();
    return res.json({ ok: true, data: item });
  });

  const ALLOWED_SUPPORT_TOPICS = new Set([
    '笔试冲刺多对1陪跑',
    '面试全真模考精批',
    'AI择岗与岗位避坑',
    '学习卡/合伙人招募',
    '错题反馈与勘误',
    '功能提议与售后',
  ]);
  const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/;

  app.get('/api/support/consultations', (req, res) => {
    const store = loadStore();
    const list = Array.isArray(store.consultations) ? store.consultations : [];
    return res.json({
      ok: true,
      data: list.map((it) => ({
        id: it.id,
        topic: it.topic,
        phone: it.phone,
        wechat: it.wechat,
        description: it.description,
        imageCount: Array.isArray(it.images) ? it.images.length : 0,
        status: it.status,
        createdAt: it.createdAt,
      })),
    });
  });

  app.post('/api/support/consultations', (req, res) => {
    const store = loadStore();
    const b = req.body && typeof req.body === 'object' ? req.body : {};
    const topic = String(b.topic || '').trim();
    if (!ALLOWED_SUPPORT_TOPICS.has(topic)) {
      return res.status(400).json({ ok: false, error: { message: '请选择有效的咨询或反馈事项' } });
    }
    const phone = String(b.phone || '').replace(/[\s-]/g, '');
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ ok: false, error: { message: '请输入正确的 11 位联系手机号' } });
    }
    const wechat = String(b.wechat || '').trim().slice(0, 64);
    const description = String(b.description || '').trim().slice(0, 1500);
    const pageUrl = String(b.pageUrl || '/').trim().slice(0, 180);

    const rawImages = Array.isArray(b.images) ? b.images : [];
    if (rawImages.length > 4) {
      return res.status(400).json({ ok: false, error: { message: '最多支持上传 4 张图片' } });
    }
    const cleanImages = [];
    for (let i = 0; i < rawImages.length; i++) {
      const imgStr = typeof rawImages[i] === 'string' ? rawImages[i].trim() : '';
      if (!SAFE_IMAGE_DATA_URL_RE.test(imgStr)) {
        return res.status(400).json({ ok: false, error: { message: '仅支持 PNG / JPG / WEBP / GIF 格式图片' } });
      }
      if (imgStr.length > 750000) {
        return res.status(400).json({ ok: false, error: { message: '单张压缩图片体积过大，请更换图片后重试' } });
      }
      cleanImages.push(imgStr);
    }

    const ticket = {
      id: 'CS' + String(Date.now()).slice(-8),
      topic,
      phone,
      wechat,
      description,
      images: cleanImages,
      imageCount: cleanImages.length,
      pageUrl,
      status: 'pending_callback',
      createdAt: new Date().toISOString(),
    };

    if (!Array.isArray(store.consultations)) store.consultations = [];
    store.consultations.unshift(ticket);
    if (store.consultations.length > 50) store.consultations.length = 50;

    if (!Array.isArray(store.feedbacks)) store.feedbacks = [];
    store.feedbacks.unshift({
      id: ticket.id,
      category: topic,
      content: description || `咨询事项：${topic}`,
      contact: wechat ? `${phone} / 微信:${wechat}` : phone,
      status: 'received',
      createdAt: ticket.createdAt,
    });

    saveStore();
    return res.status(201).json({
      ok: true,
      data: {
        id: ticket.id,
        topic: ticket.topic,
        phone: ticket.phone,
        wechat: ticket.wechat,
        description: ticket.description,
        imageCount: ticket.imageCount,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
    });
  });

  // 4.5 Personal Center Aggregated Hub & Interactive APIs
  app.get('/api/user/profile-hub', (req, res) => {
    const store = loadStore();
    const solvedFromAttempts = (store.attempts || []).reduce(
      (sum, a) => sum + (Number(a.answeredCount) || 0),
      0
    );
    const totalSolved = (Number(store.profile.totalSolvedBase) || 0) + solvedFromAttempts;
    const unreadMessages = (store.messages || []).filter((m) => !m.read).length;
    const availableCoupons = (store.coupons || []).filter((c) => c.status === 'available').length;

    const favoriteQuestionsCount = (store.favorites || []).length;
    const favoriteCoursesCount = (store.favoriteCourses || []).length;
    const favoriteNewsCount = Array.isArray(getFavoritedNews()) ? getFavoritedNews().length : 0;
    const totalFavoritesCount = favoriteQuestionsCount + favoriteCoursesCount + favoriteNewsCount;

    return res.json({
      ok: true,
      data: {
        profile: store.profile,
        stats: {
          notesCount: (store.studyNotes || []).length,
          favoritesCount: totalFavoritesCount,
          realFavoritesCount: totalFavoritesCount,
          favoriteQuestionsCount,
          favoriteCoursesCount,
          favoriteNewsCount,
          couponsCount: availableCoupons,
          unreadMessages,
          totalSolved,
          mistakesCount: (store.mistakes || []).length,
          attemptsCount: (store.attempts || []).length,
          applicationsCount: (store.applications || []).length,
          activationsCount: (store.activations || []).length,
          ordersCount: (store.orders || []).length,
          coursesCount: (store.courses || []).length,
        },
        messages: store.messages,
        activations: store.activations,
        orders: store.orders,
        courses: store.courses,
        favoriteCourses: store.favoriteCourses || [],
        coupons: store.coupons,
        studyNotes: store.studyNotes,
        coinLogs: store.coinLogs,
        walletLogs: store.walletLogs,
        attempts: store.attempts,
        applications: store.applications,
        favorites: store.favorites,
        feedbacks: store.feedbacks,
      },
    });
  });

  app.put('/api/user/profile', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const fields = ['nickname', 'phone', 'email', 'graduationYear', 'targetDirection', 'bio'];
    for (const f of fields) {
      if (b[f] !== undefined) {
        store.profile[f] = String(b[f]).trim();
      }
    }
    if (store.profile.nickname) {
      store.profile.name = store.profile.nickname;
    }
    if (b.notifyExam !== undefined) store.profile.notifyExam = Boolean(b.notifyExam);
    if (b.notifyJob !== undefined) store.profile.notifyJob = Boolean(b.notifyJob);
    if (b.notifySystem !== undefined) store.profile.notifySystem = Boolean(b.notifySystem);
    saveStore();
    return res.json({ ok: true, data: store.profile });
  });

  app.post('/api/user/messages/read', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    if (b.all) {
      for (const m of store.messages) m.read = true;
    } else if (b.id) {
      const item = store.messages.find((m) => m.id === b.id);
      if (item) item.read = true;
    }
    saveStore();
    const unread = store.messages.filter((m) => !m.read).length;
    return res.json({ ok: true, unread });
  });

  app.post('/api/user/redeem-code', (req, res) => {
    const store = loadStore();
    const rawCode = String((req.body && req.body.code) || '')
      .trim()
      .toUpperCase();
    if (!rawCode || !/^[A-Z0-9-]{6,32}$/.test(rawCode)) {
      return res.status(400).json({
        ok: false,
        error: { message: '卡密格式不正确，请输入 6-32 位字母、数字或横线组合（如 QY-VIP-2026）' },
      });
    }
    const duplicate = store.activations.find((a) => String(a.code || '').toUpperCase() === rawCode);
    if (duplicate) {
      return res.status(409).json({
        ok: false,
        error: { message: '该卡密已使用过，请勿重复兑换' },
      });
    }

    const isBank = /BANK|EXIM|ICBC|SGCC/.test(rawCode);
    const title = isBank
      ? '央国企与政策性银行历年真题全套解锁权益'
      : '全站真题 VIP 会员 365 天（卡密激活）';
    const category = isBank ? '专项题库' : '会员权益';
    const expireAt = isBank ? '永久有效' : '2027-12-31';

    const record = {
      id: 'act-' + Date.now(),
      title,
      category,
      source: '卡密兑换激活',
      code: rawCode,
      activatedAt: new Date().toISOString(),
      expireAt,
      status: 'active',
    };
    store.activations.unshift(record);
    store.profile.vipExpireAt = '2027-12-31';
    store.messages.unshift({
      id: 'msg-' + Date.now(),
      type: 'benefit',
      typeLabel: '卡密激活',
      title: '卡密兑换成功：' + title,
      content: '兑换码 ' + rawCode + ' 已核销，对应题库与会员权限已即时开通，您可在「开通记录」中查看详情。',
      createdAt: new Date().toISOString(),
      read: false,
      actionLabel: '查看开通记录',
      actionHref: '/profile?tab=activations',
    });
    saveStore();
    return res.json({ ok: true, data: record });
  });

  app.post('/api/user/checkin', (req, res) => {
    const store = loadStore();
    if (store.profile.signedInToday) {
      return res.json({ ok: true, already: true, coins: store.profile.coins });
    }
    store.profile.signedInToday = true;
    store.profile.coins = (Number(store.profile.coins) || 0) + 20;
    store.coinLogs.unshift({
      id: 'cl-' + Date.now(),
      title: '每日签到领青云金币',
      delta: 20,
      createdAt: new Date().toISOString(),
    });
    saveStore();
    return res.json({ ok: true, already: false, coins: store.profile.coins });
  });

  app.post('/api/user/study-notes', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const title = String(b.title || '').trim();
    const content = String(b.content || '').trim();
    if (!title || !content) {
      return res.status(400).json({ ok: false, error: { message: '请填写笔记标题和内容' } });
    }
    const item = {
      id: 'note-' + Date.now(),
      title,
      category: String(b.category || '核心考点速记').trim(),
      content,
      updatedAt: new Date().toISOString(),
    };
    store.studyNotes.unshift(item);
    saveStore();
    return res.status(201).json({ ok: true, data: item });
  });

  app.delete('/api/user/study-notes/:id', (req, res) => {
    const store = loadStore();
    const id = req.params.id;
    store.studyNotes = store.studyNotes.filter((n) => n.id !== id);
    saveStore();
    return res.json({ ok: true });
  });

  app.post('/api/user/wallet/withdraw', (req, res) => {
    const store = loadStore();
    const amount = Number(req.body && req.body.amount);
    const balance = Number(store.profile.walletBalance) || 0;
    if (!amount || amount <= 0 || amount > balance) {
      return res.status(400).json({ ok: false, error: { message: '请输入有效的提现金额（不超过可提现余额）' } });
    }
    store.profile.walletBalance = Math.round((balance - amount) * 100) / 100;
    store.walletLogs.unshift({
      id: 'wl-' + Date.now(),
      title: '提现申请（预计 1-2 个工作日到账）',
      delta: -amount,
      createdAt: new Date().toISOString(),
    });
    saveStore();
    return res.json({ ok: true, walletBalance: store.profile.walletBalance });
  });

  // 4.6 Official Structured Resume API (GET & PUT /api/user/resume)
  app.get('/api/user/resume', (req, res) => {
    const store = loadStore();
    return res.json({ ok: true, data: store.resume });
  });

  app.put('/api/user/resume', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    if (!b.basic || typeof b.basic !== 'object') {
      return res.status(400).json({ ok: false, error: { message: '简历数据格式无效' } });
    }
    const mode = b.mode === 'submit' ? 'submitted' : 'draft';
    const now = new Date();
    const ts =
      now.getFullYear() +
      '/' +
      (now.getMonth() + 1) +
      '/' +
      now.getDate() +
      ' ' +
      String(now.getHours()).padStart(2, '0') +
      ':' +
      String(now.getMinutes()).padStart(2, '0') +
      ':' +
      String(now.getSeconds()).padStart(2, '0');

    store.resume = {
      status: mode,
      submittedAt: mode === 'submitted' ? ts : store.resume.submittedAt || '',
      savedAt: ts,
      basic: b.basic,
      teacherCert: b.teacherCert || { hasCert: false, levelAndSubject: '' },
      certificates: String(b.certificates || '无'),
      awards: String(b.awards || '无'),
      educations: Array.isArray(b.educations) ? b.educations : [],
      campusActivities: Array.isArray(b.campusActivities) ? b.campusActivities : [],
      internships: Array.isArray(b.internships) ? b.internships : [],
    };
    saveStore();
    return res.json({ ok: true, data: store.resume });
  });

  // 5. Job Applications CRUD + CSV Export API (used by /v2/apply & /v2/jobs)
  app.get('/api/applications', (req, res) => {
    const store = loadStore();
    return res.json({
      ok: true,
      data: store.applications,
      total: store.applications.length,
    });
  });

  app.post('/api/applications', (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const companyName = String(b.customCompanyName || b.companyName || '').trim();
    const jobName = String(b.customJobName || b.jobName || '').trim();
    if (!companyName || !jobName) {
      return res.status(400).json({ ok: false, error: { message: '请填写公司名称与岗位名称' } });
    }
    const nowIso = new Date().toISOString();
    const item = {
      id: 'app-' + Date.now(),
      customCompanyName: companyName,
      companyName,
      customJobName: jobName,
      jobName,
      companyType: String(b.companyType || '央企'),
      city: String(b.city || '全国'),
      status: String(b.status || 'applied'),
      importance: String(b.importance || 'normal'),
      remark: b.remark != null ? String(b.remark) : '',
      altUrl: b.altUrl ? String(b.altUrl) : null,
      customDeadline: b.customDeadline ? String(b.customDeadline) : null,
      appliedAt: nowIso,
      statusUpdatedAt: nowIso,
    };
    store.applications.unshift(item);
    saveStore();
    return res.status(201).json({ ok: true, data: item });
  });

  app.put('/api/applications/:id', (req, res) => {
    const store = loadStore();
    const id = req.params.id;
    const item = store.applications.find((a) => a.id === id);
    if (!item) {
      return res.status(404).json({ ok: false, error: { message: '未找到该条投递记录' } });
    }
    const b = req.body || {};
    if (b.status !== undefined) {
      item.status = String(b.status);
      item.statusUpdatedAt = new Date().toISOString();
    }
    if (b.remark !== undefined) {
      item.remark = b.remark == null ? '' : String(b.remark);
    }
    if (b.importance !== undefined) {
      item.importance = String(b.importance);
    }
    if (b.customDeadline !== undefined) {
      item.customDeadline = b.customDeadline ? String(b.customDeadline) : null;
    }
    saveStore();
    return res.json({ ok: true, data: item });
  });

  app.delete('/api/applications/:id', (req, res) => {
    const store = loadStore();
    const id = req.params.id;
    store.applications = store.applications.filter((a) => a.id !== id);
    saveStore();
    return res.json({ ok: true });
  });

  app.post('/api/applications/export', (req, res) => {
    const store = loadStore();
    const ids = Array.isArray(req.body && req.body.ids) ? new Set(req.body.ids) : null;
    const rows = ids ? store.applications.filter((a) => ids.has(a.id)) : store.applications;
    const header = ['目标单位', '投递岗位', '单位性质', '城市', '当前状态', '截止日期', '备注'];
    const csvLines = [header.join(',')];
    for (const r of rows) {
      const cols = [
        r.companyName || r.customCompanyName || '',
        r.jobName || r.customJobName || '',
        r.companyType || '',
        r.city || '',
        r.status || '',
        r.customDeadline || '',
        r.remark || '',
      ].map((v) => '"' + String(v).replace(/"/g, '""') + '"');
      csvLines.push(cols.join(','));
    }
    const bom = '\uFEFF';
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', "attachment; filename*=UTF-8''%E6%8A%95%E9%80%92%E8%AE%B0%E5%BD%95.csv");
    return res.send(bom + csvLines.join('\n'));
  });
}
