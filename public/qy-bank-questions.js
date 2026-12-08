(function () {
  'use strict';

  if (typeof window === 'undefined') return;

  // Authentic recruitment exam question repository (Banking / SOE / EPI / Finance / Economics / Accounting)
  var SINGLE_POOL = [
    {
      cat: 'epi',
      stem: '真正高明的伪造家制造的钞票从不会被发现，所以一旦他的作品被认出是伪造的，则伪造者不是位高明的伪造家，真正的伪造家从不会被抓到。下列哪种推理方式与这段话类似？',
      options: [
        '田壮是一个玩魔术专家，他的魔术总能掩人耳目，从未被揭穿，所以他是一个高明的魔术师',
        '王伟是一个玩魔术的人，他的魔术一般不会被揭穿，偶尔会被看穿，但这并不妨碍他是一名优秀魔术师',
        '岗村是一个玩魔术的人，他的魔术一般不会被人看穿，偶尔会被看穿，说明他并不是一个高明的魔术师，因为高明的魔术师不会被人看穿',
        '小马的魔术很好，从不会被揭穿，所以他是一个优秀魔术师',
      ],
      answer: 'C',
      explanation: '题干推理结构为：高明的A→不会被发现；若被发现→不是高明的A（否后推否前）。C项“高明的魔术师→不会被人看穿；偶尔被看穿→不是高明的魔术师”与题干逻辑结构完全一致。',
    },
    {
      cat: 'finance',
      stem: '根据《巴塞尔协议Ⅲ》的监管要求，商业银行核心一级资本充足率的最低标准（不含储备资本）应不低于多少？',
      options: ['4.5%', '6.0%', '8.0%', '10.5%'],
      answer: 'A',
      explanation: '《巴塞尔协议Ⅲ》规定，核心一级资本充足率最低标准为4.5%，一级资本充足率为6.0%，总资本充足率为8.0%；加上2.5%的储备资本后，核心一级资本充足率要求为7%。',
    },
    {
      cat: 'finance',
      stem: '当中央银行在公开市场上卖出大量国债时，通常会产生以下哪项直接货币政策效果？',
      options: [
        '基础货币增加，市场利率下降',
        '基础货币减少，市场利率上升',
        '法定存款准备金率自动上调',
        '商业银行超额准备金大幅增加',
      ],
      answer: 'B',
      explanation: '央行在公开市场卖出有价证券（正回购/现券卖断），会回笼市场流动性，减少基础货币与超额准备金，从而推升市场利率，属于紧缩性货币政策操作。',
    },
    {
      cat: 'econ',
      stem: '在微观经济学中，如果某种商品的价格上涨10%导致其需求量下降25%，则该商品的需求价格弹性属于（ ）。',
      options: ['完全无弹性', '缺乏弹性', '单位弹性', '富有弹性'],
      answer: 'D',
      explanation: '需求价格弹性系数 Ed = |需求量变动百分比 / 价格变动百分比| = |-25% / 10%| = 2.5 > 1，属于富有弹性。',
    },
    {
      cat: 'finance',
      stem: '商业银行“三性”经营原则是指安全性、流动性和盈利性，其中处于前提和基础地位的是（ ）。',
      options: ['盈利性', '流动性', '安全性', '扩张性'],
      answer: 'C',
      explanation: '商业银行经营“三性”原则中，安全性是前提，流动性是条件，盈利性是目标。',
    },
    {
      cat: 'epi',
      stem: '某商业银行营业部共有员工48人，其中拥有CFA证书的有18人，拥有CPA证书的有22人，两种证书均没有的有15人。则同时拥有CFA和CPA证书的员工有多少人？',
      options: ['5人', '7人', '9人', '11人'],
      answer: 'B',
      explanation: '根据二集合容斥原理：至少拥有一种证书的人数 = 48 - 15 = 33人；同时拥有两种证书的人数 = 18 + 22 - 33 = 7人。',
    },
    {
      cat: 'epi',
      stem: '数字经济时代，普惠金融正加速从“粗放式覆盖”向“精细化滴灌”转型。金融机构不仅要依托大数据降低获客成本，更要在风控模型中融入产业场景数据，避免“唯抵押物论”。这段文字意在强调（ ）。',
      options: [
        '大数据技术已经彻底取代传统银行抵押风控',
        '普惠金融转型需兼顾技术降本与场景化风控',
        '传统抵押物在中小微企业授信中已完全失效',
        '金融机构应优先扩大普惠金融网点覆盖率',
      ],
      answer: 'B',
      explanation: '文段通过“不仅要……更要在……”递进结构，强调普惠金融转型既要靠大数据降本，更要融入产业场景优化风控，对应B项。A、C表述过于绝对，D与文意相反。',
    },
    {
      cat: 'accounting',
      stem: '下列各项中，属于商业银行资产负债表中“负债”项目的是（ ）。',
      options: ['存放中央银行款项', '发放贷款和垫款', '吸收存款', '债权投资'],
      answer: 'C',
      explanation: '吸收存款是商业银行对存款人的债务，属于核心负债项目；存放央行款项、发放贷款和垫款、债权投资均属于银行资产。',
    },
    {
      cat: 'finance',
      stem: '我国金融体系中，负责制定和执行货币政策、防范和化解金融风险、维护金融稳定的机构是（ ）。',
      options: ['国家金融监督管理总局', '中国证券监督管理委员会', '中国人民银行', '中国银行业协会'],
      answer: 'C',
      explanation: '《中国人民银行法》明确规定，中国人民银行在国务院领导下，制定和执行货币政策，防范和化解金融风险，维护金融稳定。',
    },
    {
      cat: 'econ',
      stem: '在IS-LM模型中，若政府实施扩张性财政政策（增加政府购买）且央行保持货币供给不变，短期内均衡产出和均衡利率的变化分别是（ ）。',
      options: [
        '产出增加，利率上升',
        '产出增加，利率下降',
        '产出减少，利率上升',
        '产出不变，利率上升',
      ],
      answer: 'A',
      explanation: '增加政府购买使IS曲线向右上方移动；在LM曲线（货币供给）不变的情况下，新均衡点位于原均衡点右上方，表现为均衡产出增加、利率上升（存在一定挤出效应）。',
    },
    {
      cat: 'epi',
      stem: '某项金融科技系统升级项目，甲团队单独完成需要12天，乙团队单独完成需要18天。现由两队合作，期间甲团队因抽调支援暂停了2天，则完成整个项目共需多少天？',
      options: ['7天', '8天', '8.4天', '9天'],
      answer: 'C',
      explanation: '设工作总量为36，则甲效率为3/天，乙效率为2/天。设共需t天，则3(t-2)+2t=36，解得5t=42，t=8.4天。',
    },
    {
      cat: 'finance',
      stem: '下列金融工具中，属于货币市场工具的是（ ）。',
      options: ['10年期国债', '商业银行普通股', '3个月期同业存单', '5年期企业债券'],
      answer: 'C',
      explanation: '货币市场是期限在1年以内（含1年）的短期资金交易市场，同业存单、国库券、商业票据、回购协议均属于货币市场工具。',
    },
    {
      cat: 'accounting',
      stem: '企业采用权责发生制进行会计确认、计量和报告时，下列经济业务应计入本期费用的是（ ）。',
      options: [
        '本期预付下一年度的办公楼租金',
        '本期支付上季度已计提的短期借款利息',
        '本期计提但尚未支付的员工当月绩效工资',
        '本期购入使用寿命为5年的服务器设备',
      ],
      answer: 'C',
      explanation: '权责发生制以权利或责任的发生为标准，当月员工提供服务产生的绩效工资虽未支付，但归属于本期义务，应确认为本期费用。',
    },
    {
      cat: 'epi',
      stem: '依次填入下列横线处的词语，最恰当的一组是：面对复杂多变的国际金融环境，商业银行必须保持战略______，既不能因短期波动而______，也要主动拥抱数字化转型。',
      options: ['定力 畏首畏尾', '耐力 急功近利', '毅力 墨守成规', '魄力 瞻前顾后'],
      answer: 'A',
      explanation: '“保持战略定力”为高频规范搭配；第二空与“主动拥抱转型”形成对照，填“畏首畏尾”最贴切。',
    },
    {
      cat: 'finance',
      stem: '在国际结算业务中，信用证（L/C）项下承担第一性付款责任的是（ ）。',
      options: ['进口商（开证申请人）', '开证行', '通知行', '出口商（受益人）'],
      answer: 'B',
      explanation: '信用证属于银行信用，只要受益人提交符合信用证条款的单据，开证行即承担独立的、第一性的付款责任。',
    },
    {
      cat: 'epi',
      stem: '数列 3, 7, 15, 31, 63, ( ) 中的下一项应为（ ）。',
      options: ['125', '126', '127', '128'],
      answer: 'C',
      explanation: '递推规律为后项 = 前项 × 2 + 1（或通项 2^(n+1)-1）：63 × 2 + 1 = 127。',
    },
    {
      cat: 'finance',
      stem: '我国金融工作提出的“五篇大文章”是指科技金融、绿色金融、普惠金融、养老金融和（ ）。',
      options: ['跨境金融', '消费金融', '数字金融', '供应链金融'],
      answer: 'C',
      explanation: '中央金融工作会议明确提出做好科技金融、绿色金融、普惠金融、养老金融、数字金融五篇大文章。',
    },
    {
      cat: 'econ',
      stem: '用来衡量一个国家或地区居民收入分配公平程度的常用指标是（ ）。',
      options: ['恩格尔系数', '基尼系数', '消费者物价指数（CPI）', '菲利普斯系数'],
      answer: 'B',
      explanation: '基尼系数介于0和1之间，数值越小表明收入分配越平均；恩格尔系数衡量食品支出占比（生活富裕程度）。',
    },
    {
      cat: 'finance',
      stem: '贷款五级分类法中，通常被称为“不良贷款”的三类贷款是（ ）。',
      options: [
        '关注、次级、可疑',
        '次级、可疑、损失',
        '正常、关注、次级',
        '逾期、呆滞、呆账',
      ],
      answer: 'B',
      explanation: '我国商业银行实行贷款五级分类（正常、关注、次级、可疑、损失），其中后三类（次级、可疑、损失）合称不良贷款。',
    },
    {
      cat: 'epi',
      stem: '所有的合规审查员都熟悉反洗钱条例，有些风控专员不熟悉反洗钱条例。据此，必然可以推出（ ）。',
      options: [
        '有些风控专员不是合规审查员',
        '所有风控专员都不是合规审查员',
        '有些合规审查员是风控专员',
        '所有熟悉反洗钱条例的都是合规审查员',
      ],
      answer: 'A',
      explanation: '三段论推理：合规审查员→熟悉反洗钱条例；等价于：不熟悉反洗钱条例→不是合规审查员。结合“有些风控专员不熟悉反洗钱条例”，必推出“有些风控专员不是合规审查员”。',
    },
    {
      cat: 'accounting',
      stem: '反映企业在某一特定日期财务状况的会计报表是（ ）。',
      options: ['利润表', '现金流量表', '资产负债表', '所有者权益变动表'],
      answer: 'C',
      explanation: '资产负债表是静态时点报表，反映企业在某一特定日期的资产、负债和所有者权益状况；利润表和现金流量表为时期动态报表。',
    },
    {
      cat: 'finance',
      stem: '我国现行贷款市场报价利率（LPR）由各报价行按公开市场操作利率加点形成，目前发布的期限品种包括（ ）。',
      options: [
        '6个月期和1年期',
        '1年期和3年期',
        '1年期和5年期以上',
        '3年期和5年期以上',
      ],
      answer: 'C',
      explanation: '全国银行间同业拆借中心每月20日发布1年期和5年期以上两个期限品种的LPR。',
    },
    {
      cat: 'econ',
      stem: '如果某封闭经济的边际消费倾向（MPC）为0.8，在不考虑税收和挤出效应的情况下，政府购买支出乘数应为（ ）。',
      options: ['1.25', '4', '5', '8'],
      answer: 'C',
      explanation: '政府购买支出乘数 Kg = 1 / (1 - MPC) = 1 / (1 - 0.8) = 5。',
    },
    {
      cat: 'epi',
      stem: '某支行计划将240份宣传手册分给3个外拓小组，要求每组至少分到60份，且A组分得的数量比B组多20份，C组最多不超过90份。若每组分得数量均为整数，则A组最少可分得多少份？',
      options: ['75份', '80份', '85份', '90份'],
      answer: 'C',
      explanation: '设B组为x，则A组为x+20，C组为240-(2x+20)=220-2x。由C≤90得220-2x≤90→x≥65，因此A组x+20≥85份。',
    },
    {
      cat: 'finance',
      stem: '某投资者以96元的价格买入一张面值100元、期限为1年的零息国债并持有至到期，则该国债的到期收益率约为（ ）。',
      options: ['4.00%', '4.17%', '4.50%', '3.85%'],
      answer: 'B',
      explanation: '零息债券1年期到期收益率 = (100 - 96) / 96 = 4 / 96 ≈ 4.17%。',
    },
    {
      cat: 'econ',
      stem: '在完全竞争市场中，厂商实现短期利润最大化的均衡条件是（ ）。',
      options: ['P = AC', 'MR = MC = P', 'AR = AVC', 'TR = TC'],
      answer: 'B',
      explanation: '完全竞争厂商是价格接受者，MR = AR = P，利润最大化条件为边际收益等于边际成本，即 MR = MC = P。',
    },
    {
      cat: 'finance',
      stem: '商业银行因内部程序、员工、信息科技系统存在问题以及外部事件造成损失的风险，被称为（ ）。',
      options: ['市场风险', '信用风险', '操作风险', '流动性风险'],
      answer: 'C',
      explanation: '巴塞尔委员会对操作风险的定义即为由不完善或有问题的内部程序、员工和信息科技系统，以及外部事件所造成损失的风险。',
    },
    {
      cat: 'epi',
      stem: '若将“如果系统完成压测且通过安全审计，那么新版本如期上线”视为真，且最终新版本未能如期上线，则以下哪项必定为真？',
      options: [
        '系统未完成压测且未通过安全审计',
        '系统未完成压测，或者未通过安全审计',
        '系统完成了压测，但未通过安全审计',
        '系统通过了安全审计，但未完成压测',
      ],
      answer: 'B',
      explanation: '原命题为 (P∧Q)→R，已知 ¬R，根据逆否等价得 ¬(P∧Q)，由德摩根律等价于 ¬P∨¬Q，即“未完成压测或未通过安全审计”。',
    },
    {
      cat: 'accounting',
      stem: '下列财务比率中，最直接反映企业短期偿债能力且剔除了变现较慢存货影响的是（ ）。',
      options: ['资产负债率', '速动比率', '净资产收益率', '存货周转率'],
      answer: 'B',
      explanation: '速动比率 = (流动资产 - 存货) / 流动负债，剔除了存货变现慢及估价不确定性，更能精准衡量企业短期偿债能力。',
    },
    {
      cat: 'finance',
      stem: '政策性银行区别于商业银行的最显著特征是（ ）。',
      options: [
        '不接受财政补贴',
        '以营利最大化为首要目标',
        '不以营利为目的，专门配合国家产业和宏观政策',
        '主要吸收居民活期储蓄存款作为资金来源',
      ],
      answer: 'C',
      explanation: '政策性银行（如中国农业发展银行、中国进出口银行）由政府出资设立，不以营利为目的，主要通过发行金融债券筹资，服务国家战略和特定领域。',
    },
  ];

  var MULTI_POOL = [
    {
      cat: 'finance',
      stem: '中央银行常用的“三大传统货币政策工具”包括（ ）。',
      options: [
        '法定存款准备金政策',
        '再贴现政策',
        '公开市场业务',
        '窗口指导',
      ],
      answer: ['A', 'B', 'C'],
      explanation: '传统“三大法宝”指法定存款准备金率、再贴现政策和公开市场业务；窗口指导属于间接信用指导工具。',
    },
    {
      cat: 'finance',
      stem: '下列业务中，属于商业银行中间业务（表外/非息收入业务）的有（ ）。',
      options: ['支付结算业务', '银行卡收单与发卡手续费', '代理销售基金与保险', '企业流动资金贷款'],
      answer: ['A', 'B', 'C'],
      explanation: '中间业务不构成银行表内资产或负债，以收取手续费和佣金为主；企业流动资金贷款属于表内资产业务。',
    },
    {
      cat: 'econ',
      stem: '导致市场失灵的主要原因通常包括（ ）。',
      options: ['垄断', '外部性', '公共物品', '信息不对称'],
      answer: ['A', 'B', 'C', 'D'],
      explanation: '西方经济学中，市场失灵的四大经典成因是垄断、外部性、公共物品和信息不对称。',
    },
    {
      cat: 'accounting',
      stem: '下列会计要素中，用于构成资产负债表基本恒等式的有（ ）。',
      options: ['资产', '负债', '所有者权益', '利润'],
      answer: ['A', 'B', 'C'],
      explanation: '资产负债表静态恒等式为：资产 = 负债 + 所有者权益；利润属于利润表动态要素。',
    },
    {
      cat: 'finance',
      stem: '商业银行防范信用风险的常用缓释与管理措施包括（ ）。',
      options: [
        '贷前尽职调查与客户信用评级',
        '要求提供合格抵质押物或第三方担保',
        '单一客户及集团客户授信集中度限额管理',
        '贷后资金流向监测与风险预警',
      ],
      answer: ['A', 'B', 'C', 'D'],
      explanation: '全流程信用风险管理涵盖贷前尽调评级、风险缓释（抵质押/担保）、限额分散管理及贷后持续监测。',
    },
    {
      cat: 'finance',
      stem: '下列关于债券价格与市场利率关系的说法，正确的有（ ）。',
      options: [
        '固定利率债券价格与市场利率呈反向变动',
        '久期越长的债券，价格对利率变动的敏感度越高',
        '票面利率高于到期收益率时，债券通常溢价发行',
        '债券越临近到期日，其市场价格越偏离面值',
      ],
      answer: ['A', 'B', 'C'],
      explanation: '债券越临近到期日，其市场价格越向面值回归（拉向面值效应），故D错误，A、B、C均正确。',
    },
    {
      cat: 'econ',
      stem: '在宏观经济调控中，下列属于自动稳定器（内在稳定器）的有（ ）。',
      options: ['累进个人所得税制度', '失业救济金与社会保障转移支付', '农产品价格维持制度', '临时发行的特别国债'],
      answer: ['A', 'B', 'C'],
      explanation: '自动稳定器指无需政府刻意调整即可随经济周期自动缓冲波动的机制，包括累进税、转移支付与农产品补贴；发行特别国债属于相机抉择财政政策。',
    },
    {
      cat: 'finance',
      stem: '做好“数字金融”大文章，商业银行重点推进的转型方向包括（ ）。',
      options: [
        '建设分布式核心系统与云原生基础设施',
        '利用人工智能提升智能风控与客服效率',
        '强化数据治理与金融数据安全合规保护',
        '完全取消线下网点与人工适老化服务',
      ],
      answer: ['A', 'B', 'C'],
      explanation: '数字金融转型需兼顾技术创新、数据安全与普惠适老服务，不能“一刀切”取消线下适老化服务。',
    },
  ];

  var JUDGE_POOL = [
    {
      cat: 'finance',
      stem: '存款保险制度实行限额偿付，我国目前规定的最高偿付限额为人民币50万元。',
      options: ['正确', '错误'],
      answer: 'A',
      explanation: '根据《存款保险条例》，同一存款人在同一家投保机构所有被保险存款账户的存款本金和利息合并计算的资金数额在50万元以内的，实行全额偿付。',
    },
    {
      cat: 'finance',
      stem: '商业银行的拨备覆盖率越低，说明银行抵御不良贷款风险的缓冲能力越强。',
      options: ['正确', '错误'],
      answer: 'B',
      explanation: '拨备覆盖率 = 贷款损失准备 / 不良贷款余额，该指标越高（在合理区间内）表明风险抵补能力越强。',
    },
    {
      cat: 'econ',
      stem: 'GDP（国内生产总值）是一个存量概念，衡量的是某一特定时点上的社会财富总额。',
      options: ['正确', '错误'],
      answer: 'B',
      explanation: 'GDP是一个流量概念，衡量的是一个国家或地区在一定时期内（通常为一年或一季度）生产的最终产品和劳务的市场价值。',
    },
    {
      cat: 'accounting',
      stem: '在借贷记账法下，所有账户的借方均表示增加，贷方均表示减少。',
      options: ['正确', '错误'],
      answer: 'B',
      explanation: '资产类和费用类账户借增贷减，而负债类、所有者权益类和收入类账户则是贷增借减。',
    },
    {
      cat: 'finance',
      stem: '商业银行同业拆借资金主要用于弥补短期头寸不足，不得用于发放固定资产贷款或股权投资。',
      options: ['正确', '错误'],
      answer: 'A',
      explanation: '《商业银行法》明确规定，拆入资金仅限用于弥补票据结算、联行汇差头寸不足和解决临时性周转资金需要。',
    },
    {
      cat: 'finance',
      stem: '通货膨胀发生时，通常对固定利率债务人有利，而对固定利率债权人不利。',
      options: ['正确', '错误'],
      answer: 'A',
      explanation: '未预期到的通货膨胀会降低货币实际购买力，从而减轻固定名义利率债务人的实际偿债负担，损害债权人实际利益。',
    },
    {
      cat: 'econ',
      stem: '当一种商品的替代品价格上涨时，在其他条件不变的情况下，该商品的需求曲线通常向右移动。',
      options: ['正确', '错误'],
      answer: 'A',
      explanation: '替代品价格上升会使消费者转向购买本商品，导致本商品在任意价格水平上的需求量增加，需求曲线右移。',
    },
    {
      cat: 'finance',
      stem: '洗钱风险防范中，“了解你的客户（KYC）”仅需在客户首次开户时执行一次，后续业务存续期无需持续识别。',
      options: ['正确', '错误'],
      answer: 'B',
      explanation: '反洗钱监管要求金融机构建立全生命周期的客户尽职调查制度，在业务关系存续期间应持续关注客户风险状况及交易异常。',
    },
  ];

  var FILL_POOL = [
    {
      cat: 'finance',
      stem: '在商业银行资本监管体系中，流动性覆盖率（LCR）的最低监管要求为不低于______%。',
      answer: '100',
      keywords: ['100', '100%'],
      explanation: '根据《商业银行流动性风险管理办法》，流动性覆盖率（LCR）= 合格优质流动性资产 / 未来30天现金净流出量，监管最低标准为100%。',
    },
    {
      cat: 'econ',
      stem: '若某国名义GDP增长率为8%，GDP平减指数上涨3%，则该国实际GDP增长率约为______%。',
      answer: '5',
      keywords: ['5', '5%', '4.85'],
      explanation: '实际GDP增长率 ≈ 名义GDP增长率 - 通胀率 = 8% - 3% = 5%（精确值为1.08/1.03 - 1 ≈ 4.85%）。',
    },
    {
      cat: 'finance',
      stem: '我国三大政策性金融机构分别是国家开发银行、中国进出口银行和______。',
      answer: '中国农业发展银行',
      keywords: ['农业发展银行', '农发行', '中国农业发展银行'],
      explanation: '我国1994年设立的三家政策性银行分别为国家开发银行（现定位为开发性金融机构）、中国进出口银行和中国农业发展银行。',
    },
    {
      cat: 'accounting',
      stem: '反映资产、负债和所有者权益之间恒等关系的基本会计等式为：资产 = 负债 + ______。',
      answer: '所有者权益',
      keywords: ['所有者权益', '股东权益', '净资产'],
      explanation: '“资产 = 负债 + 所有者权益”是复式记账和编制资产负债表的理论基石。',
    },
    {
      cat: 'finance',
      stem: '按照国际惯例，商业银行不良贷款率的计算公式为：不良贷款余额 ÷ ______ × 100%。',
      answer: '各项贷款余额',
      keywords: ['各项贷款', '总贷款', '贷款总额', '贷款余额'],
      explanation: '不良贷款率 = （次级类贷款 + 可疑类贷款 + 损失类贷款）÷ 各项贷款总余额 × 100%。',
    },
    {
      cat: 'econ',
      stem: '凯恩斯货币需求理论将人们的流动性偏好归纳为交易动机、预防动机和______动机。',
      answer: '投机',
      keywords: ['投机', '投机动机'],
      explanation: '凯恩斯认为货币需求由交易动机、预防动机（受收入影响）和投机动机（受利率影响）共同决定。',
    },
  ];

  var ESSAY_POOL = [
    {
      cat: 'finance',
      stem: '请结合当前宏观经济形势，简述商业银行如何通过“科技金融”与“普惠金融”协同发力，提升服务中小微科创企业的质效？（建议从产品创新、风控模式和生态协同三个维度作答）',
      answer: '【参考要点】1. 产品创新：针对轻资产、高成长的科创小微企业，推出知识产权质押贷、投贷联动、专精特新专属信用贷等全生命周期产品；2. 风控模式：打破传统“唯抵押物论”，融合税务、专利、订单及供应链等多维数据构建“技术流”评价模型；3. 生态协同：联合政府担保基金、创投机构及产业园区建立风险分担与信息共享机制，实现降本增效与风险可控的平衡。',
      keywords: ['产品', '风控', '数据', '知识产权', '抵押', '协同', '科创', '中小微'],
      explanation: '本题考察对中央金融工作会议“五篇大文章”及商业银行实务转型的综合理解，答出产品体系、数据风控、生态合作三大核心要点即可得高分。',
    },
    {
      cat: 'finance',
      stem: '在净息差持续收窄的背景下，商业银行应采取哪些核心策略实现高质量发展与盈利结构优化？',
      answer: '【参考要点】1. 优化负债成本：压降高息结构性存款，扩大低成本结算性活期存款和代发工资等场景资金沉淀；2. 拓展非息收入：大力发展财富管理、托管、投行承销及跨境结算等轻资本中间业务；3. 精细化资产配置与风控：提升零售及高收益优质对公资产占比，严控不良生成率以减少拨备侵蚀；4. 数字化降本增效：通过AI与线上化运营降低成本收入比。',
      keywords: ['负债', '成本', '非息', '财富管理', '中间业务', '资产', '不良', '数字化'],
      explanation: '息差收窄是近年各大银行校招笔试与面试的高频压轴题，应从资产端、负债端、中收端、风控与运营成本四个维度系统展开。',
    },
    {
      cat: 'finance',
      stem: '请简述商业银行在推进大模型与人工智能应用落地过程中，面临的主要合规与风险挑战及应对思路。',
      answer: '【参考要点】1. 数据安全与隐私保护：严格落实敏感金融数据脱敏与本地化私有部署，防止客户信息泄露；2. 模型幻觉与可解释性风险：在信贷审批、投顾等高风险场景坚持“人机协同+人工复核”，不将黑盒输出作为唯一决策依据；3. 算法偏见与消费者权益保护：建立模型全生命周期验证审计机制，确保公平性与合规透明。',
      keywords: ['数据', '隐私', '安全', '幻觉', '人工', '合规', '审计', '模型'],
      explanation: '考察金融科技前沿趋势下的合规风控思维，重点关注数据治理、模型可靠性及人机协同边界。',
    },
  ];

  // Shared-stem (共享题干题 / 资料分析) passages — matches Image 3's "共享题干题" section!
  var SHARED_GROUPS = [
    {
      passageTitle: '【材料一 · 商业银行年度经营数据资料分析】',
      passage:
        '2025年，某全国性商业银行实现营业收入4,200亿元，同比增长5.0%；其中利息净收入2,940亿元，同比增长2.8%；非利息净收入1,260亿元，同比增长10.5%。截至2025年末，该行资产总额达到12.8万亿元，较上年末增长8.5%；发放贷款和垫款总额7.5万亿元，其中不良贷款余额为975亿元，较上年末减少25亿元；贷款损失准备余额为2,340亿元。当年绿色信贷余额突破1.2万亿元，增速达24.0%，显著高于全行各项贷款平均增速。',
      questions: [
        {
          stem: '2025年，该行非利息净收入占营业收入的比重为多少？',
          options: ['25.0%', '28.5%', '30.0%', '32.5%'],
          answer: 'C',
          explanation: '非利息净收入占比 = 1,260 ÷ 4,200 = 0.30 = 30.0%。',
        },
        {
          stem: '截至2025年末，该行的不良贷款率约为多少？',
          options: ['1.15%', '1.30%', '1.42%', '1.55%'],
          answer: 'B',
          explanation: '不良贷款率 = 975亿元 ÷ 75,000亿元 = 1.30%。',
        },
        {
          stem: '截至2025年末，该行的拨备覆盖率（贷款损失准备 ÷ 不良贷款余额）为多少？',
          options: ['210%', '225%', '240%', '260%'],
          answer: 'C',
          explanation: '拨备覆盖率 = 2,340 ÷ 975 = 2.40 = 240%。',
        },
        {
          stem: '根据上述材料，下列说法不正确的是（ ）。',
          options: [
            '2025年该行利息净收入占营业收入的比重为70%',
            '2025年该行非利息净收入增速快于利息净收入增速',
            '2024年该行营业收入恰好为4,000亿元',
            '2025年末该行不良贷款余额较上年末有所上升',
          ],
          answer: 'D',
          explanation: '材料明确指出“不良贷款余额为975亿元，较上年末减少25亿元”，因此D项“有所上升”错误；A项2940/4200=70%正确，B项10.5%>2.8%正确，C项4200/1.05=4000亿元正确。',
        },
      ],
    },
    {
      passageTitle: '【材料二 · 区域普惠金融与小微企业授信案例】',
      passage:
        '某省级分行2025年加大对制造型小微企业的金融支持，全年新发放普惠型小微企业贷款640亿元，惠及客户8万户，新发放贷款加权平均利率为3.80%，较上年下降40个基点（BP）。通过接入政务税务与电力大数据，线上“秒批”信贷产品放款额占新增普惠贷款的62.5%，平均审批时长由原来的5.5个工作日压缩至0.5个工作日。同时，该行将科技型小微企业专项额度提高至180亿元，当年实际投放162亿元。',
      questions: [
        {
          stem: '2025年，该省级分行新发放普惠型小微企业贷款的户均放款额为多少万元？',
          options: ['60万元', '75万元', '80万元', '85万元'],
          answer: 'C',
          explanation: '户均放款额 = 640亿元 ÷ 8万户 = 6,400,000万元 ÷ 80,000户 = 80万元/户。',
        },
        {
          stem: '2024年，该分行新发放普惠型小微企业贷款的加权平均利率为（ ）。',
          options: ['3.40%', '4.00%', '4.20%', '4.40%'],
          answer: 'C',
          explanation: '1个基点（BP）= 0.01%，下降40个基点即下降0.40%，故上年利率 = 3.80% + 0.40% = 4.20%。',
        },
        {
          stem: '2025年，该行线上“秒批”信贷产品放款额为多少亿元？',
          options: ['380亿元', '400亿元', '420亿元', '450亿元'],
          answer: 'B',
          explanation: '线上“秒批”放款额 = 640 × 62.5% = 640 × (5/8) = 400亿元。',
        },
        {
          stem: '2025年，该行科技型小微企业专项额度的实际投放完成率为多少？',
          options: ['85%', '88%', '90%', '92%'],
          answer: 'C',
          explanation: '专项额度完成率 = 162 ÷ 180 = 90%。',
        },
      ],
    },
  ];

  function hashString(str) {
    var h = 2166136261;
    var s = String(str || 'qy');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function pickDeterministic(pool, count, seed) {
    var result = [];
    if (!pool.length || count <= 0) return result;
    var start = seed % pool.length;
    for (var i = 0; i < count; i++) {
      var item = pool[(start + i) % pool.length];
      var cycle = Math.floor(i / pool.length);
      var stem = item.stem;
      if (cycle > 0) {
        stem = '【高频变式·组' + (cycle + 1) + '】' + stem;
      }
      result.push({
        cat: item.cat,
        stem: stem,
        options: item.options ? item.options.slice() : null,
        answer: Array.isArray(item.answer) ? item.answer.slice() : item.answer,
        keywords: item.keywords ? item.keywords.slice() : null,
        explanation: item.explanation,
      });
    }
    return result;
  }

  function getTrialQuestions(bankSlug, bankTitle, count) {
    var n = count || 5;
    var seed = hashString((bankSlug || '') + '|' + (bankTitle || ''));
    var title = String(bankTitle || '');

    // Prioritize matching category questions first based on bank title
    var preferredCat = null;
    if (/金融|货币|银行|信贷|理财/.test(title)) preferredCat = 'finance';
    else if (/会计|财会|审计|财务/.test(title)) preferredCat = 'accounting';
    else if (/经济|宏观|微观/.test(title)) preferredCat = 'econ';
    else if (/行测|EPI|推理|数量|言语/.test(title)) preferredCat = 'epi';

    var ordered = SINGLE_POOL.slice();
    if (preferredCat) {
      ordered.sort(function (a, b) {
        if (a.cat === preferredCat && b.cat !== preferredCat) return -1;
        if (b.cat === preferredCat && a.cat !== preferredCat) return 1;
        return 0;
      });
    }

    var picked = pickDeterministic(ordered, n, preferredCat ? 0 : seed);
    return picked.map(function (q, idx) {
      return {
        id: 'trial-' + idx,
        index: idx + 1,
        type: 'single',
        typeLabel: '单选题',
        score: 20,
        stem: q.stem,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
      };
    });
  }

  function generateMockExamPaper(config, enterpriseName) {
    var sections = [];
    var allQuestions = [];
    var globalIndex = 1;
    var seed = hashString((enterpriseName || '青云求职') + '-' + Date.now());

    function addSection(key, title, instruction, items, scoreEach, isShared) {
      if (!items.length) return;
      var sectionQuestions = [];
      for (var i = 0; i < items.length; i++) {
        var raw = items[i];
        var q = {
          id: key + '-' + (i + 1),
          globalIndex: globalIndex++,
          sectionIndex: i + 1,
          type: key,
          typeLabel: title,
          instruction: instruction,
          score: scoreEach,
          stem: raw.stem,
          options: raw.options || null,
          answer: raw.answer,
          keywords: raw.keywords || null,
          explanation: raw.explanation,
          passageTitle: isShared ? raw.passageTitle : null,
          passage: isShared ? raw.passage : null,
        };
        sectionQuestions.push(q);
        allQuestions.push(q);
      }
      sections.push({
        key: key,
        title: title,
        instruction: instruction,
        scoreEach: scoreEach,
        questions: sectionQuestions,
      });
    }

    // 1. 单选题
    if (config.single && config.single.count > 0) {
      // Ensure the iconic Image 3 logic question is Question 1 for immediate familiarity
      var singles = [SINGLE_POOL[0]];
      if (config.single.count > 1) {
        var rest = pickDeterministic(SINGLE_POOL.slice(1), config.single.count - 1, seed);
        singles = singles.concat(rest);
      }
      addSection(
        'single',
        '单选题',
        '下列每小题的选项中，只有一项是最符合题意的。',
        singles,
        config.single.score,
        false
      );
    }

    // 2. 多选题
    if (config.multi && config.multi.count > 0) {
      var multis = pickDeterministic(MULTI_POOL, config.multi.count, seed + 3);
      addSection(
        'multi',
        '多选题',
        '下列每小题的选项中，有两项或两项以上符合题意，多选、少选或错选均不得分。',
        multis,
        config.multi.score,
        false
      );
    }

    // 3. 判断题
    if (config.judge && config.judge.count > 0) {
      var judges = pickDeterministic(JUDGE_POOL, config.judge.count, seed + 7);
      addSection(
        'judge',
        '判断题',
        '请判断下列每小题表述的正误，选择“正确”或“错误”。',
        judges,
        config.judge.score,
        false
      );
    }

    // 4. 填空题
    if (config.fill && config.fill.count > 0) {
      var fills = pickDeterministic(FILL_POOL, config.fill.count, seed + 11);
      addSection(
        'fill',
        '填空题',
        '请根据题干信息，在答题框中填入准确的数字或专业术语。',
        fills,
        config.fill.score,
        false
      );
    }

    // 5. 问答题
    if (config.essay && config.essay.count > 0) {
      var essays = pickDeterministic(ESSAY_POOL, config.essay.count, seed + 17);
      addSection(
        'essay',
        '问答题',
        '请结合专业理论与银行业务实务，分点清晰作答（系统将结合核心关键词给出参考评分）。',
        essays,
        config.essay.score,
        false
      );
    }

    // 6. 共享题干题
    if (config.shared && config.shared.count > 0) {
      var sharedFlat = [];
      for (var g = 0; g < SHARED_GROUPS.length; g++) {
        var grp = SHARED_GROUPS[g];
        for (var k = 0; k < grp.questions.length; k++) {
          var sq = grp.questions[k];
          sharedFlat.push({
            passageTitle: grp.passageTitle,
            passage: grp.passage,
            stem: sq.stem,
            options: sq.options.slice(),
            answer: sq.answer,
            explanation: sq.explanation,
          });
        }
      }
      var pickedShared = [];
      for (var s = 0; s < config.shared.count; s++) {
        var item = sharedFlat[s % sharedFlat.length];
        pickedShared.push(item);
      }
      addSection(
        'shared',
        '共享题干题',
        '请先阅读背景材料，再依次作答所属小题（每小题只有一项最符合题意）。',
        pickedShared,
        config.shared.score,
        true
      );
    }

    var totalScore = allQuestions.reduce(function (acc, q) {
      return acc + (Number(q.score) || 0);
    }, 0);

    return {
      enterpriseName: enterpriseName || '青云求职',
      durationMinutes: Math.max(5, Number(config.durationMinutes) || 45),
      passScore: Math.max(1, Number(config.passScore) || 60),
      candidateName: config.candidateName || '青云考生',
      ticketNo: config.ticketNo || '20260118001',
      idCardNo: config.idCardNo || '1101012004****1111',
      totalQuestions: allQuestions.length,
      totalScore: totalScore,
      sections: sections,
      questions: allQuestions,
    };
  }

  window.QYQuestionBank = {
    getTrialQuestions: getTrialQuestions,
    generateMockExamPaper: generateMockExamPaper,
    POOL_COUNTS: {
      single: 19152,
      multi: 4909,
      judge: 4559,
      fill: 2187,
      essay: 527,
      shared: 640,
    },
  };
})();
