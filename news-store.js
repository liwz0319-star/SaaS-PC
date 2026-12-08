import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { DEFAULT_SESSION } from './user-workspace-store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const NEWS_STORE_PATH = path.join(__dirname, 'data', 'news-store.json');

const ALLOWED_CATEGORIES = ['校招公告', '笔试考情', '面试干货', '政策解读'];
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const adminTokens = new Map(); // in-memory server-side admin sessions

function cleanTokens() {
  const now = Date.now();
  for (const [token, exp] of adminTokens.entries()) {
    if (exp <= now) adminTokens.delete(token);
  }
}

function getEnvAdminPasscode() {
  const raw = process.env.NEWS_ADMIN_PASSCODE;
  return typeof raw === 'string' ? raw.trim() : '';
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyScryptHash(password, salt, expectedHex) {
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch (e) {
    return false;
  }
}

function safeStringEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueAdminToken() {
  cleanTokens();
  const token = crypto.randomBytes(32).toString('hex');
  adminTokens.set(token, Date.now() + TOKEN_TTL_MS);
  return token;
}

function extractBearerToken(req) {
  const auth = req.headers && req.headers.authorization;
  if (typeof auth !== 'string') return '';
  const match = auth.match(/^Bearer\s+([A-Za-z0-9._-]+)$/i);
  return match ? match[1] : '';
}

function isAdminAuthenticated(req) {
  cleanTokens();
  const token = extractBearerToken(req);
  if (!token) return false;
  const exp = adminTokens.get(token);
  return Boolean(exp && exp > Date.now());
}

function createInitialNewsStore() {
  const now = Date.now();
  const hour = 3600000;
  const day = 86400000;

  return {
    adminAuth: null, // { salt, hash, claimedAt } when claimed via first-run setup
    items: [
      {
        id: 'news-sgcc-2026-batch',
        title: '2026 国家电网校园招聘考情速递：笔试大纲重点与网申避坑指南',
        category: '校招公告',
        summary:
          '梳理国家电网最新一批次网申时间节点、专业课与综合能力分值占比，以及电工类/计算机类高频考点变化。',
        content:
          '国家电网校园招聘历来是应届生关注度最高的央企统考之一。结合近三年真题与最新公告，笔试依然分为综合能力（占比约 20%）与专业知识（占比约 80%）两大板块。\n\n综合能力中，企业文化、电力与能源战略、形势与政策属于高性价比抢分模块，建议在考前两周通过高频题库完成两轮速记；行测部分侧重资料分析与逻辑推理，建议严格把控单题作答节奏。\n\n网申阶段请务必提前核对学信网学籍验证码、英语四六级与计算机等级证书扫描件，确保个人简历中的实习经历与报考岗位方向一致。',
        author: '青云教研组',
        pinned: true,
        createdAt: new Date(now - 3 * hour).toISOString(),
        likesCount: 128,
        likedUsers: [],
        favoritesCount: 76,
        favoritedUsers: ['qy-student-2026'],
        sharesCount: 42,
        comments: [
          {
            id: 'cmt-seed-1',
            author: '林同学 · 电气工程',
            authorId: 'seed-u1',
            content: '刚刷完电工类综合能力真题，企业文化和能源战略确实容易拿满，感谢整理！',
            createdAt: new Date(now - 2 * hour).toISOString(),
          },
          {
            id: 'cmt-seed-2',
            author: '陈学长',
            authorId: 'seed-u2',
            content: '建议大家网申前把证书编号先统一整理进在线简历，填多个省公司网申能省一半时间。',
            createdAt: new Date(now - 50 * 60000).toISOString(),
          },
        ],
      },
      {
        id: 'news-bank-epi-2026',
        title: '六大行秋招笔试高频考点拆解：EPI、金融经济与英语提分节奏',
        category: '笔试考情',
        summary:
          '工农中建交邮六大行统考题量普遍偏大，本文总结近两年真题在数字推理、资料分析与金融热点上的命题趋势。',
        content:
          '国有六大行笔试普遍具备“题量大、时间紧、模块全”的特点，通常涵盖通用就业素质测评（EPI）、综合知识（经济、金融、会计、管理、法律与行史热点）以及英语阅读。\n\n从最新机考反馈来看，金融“五篇大文章”（科技金融、绿色金融、普惠金融、养老金融、数字金融）已成为综合知识必考主题；EPI 部分图形推理与资料分析难度稳中有升。\n\n建议备考同学采用“分模块限时刷题 + 错题本二刷”的方式，每天保持 45 分钟模拟机考手感，优先稳住 EPI 正确率，再集中突破金融热点背诵。',
        author: '青云金融备考组',
        pinned: false,
        createdAt: new Date(now - 1 * day).toISOString(),
        likesCount: 94,
        likedUsers: [],
        favoritesCount: 63,
        favoritedUsers: [],
        sharesCount: 29,
        comments: [
          {
            id: 'cmt-seed-3',
            author: '周同学 · 金融专硕',
            authorId: 'seed-u3',
            content: '五篇大文章今年农行和工行模拟题里都出现了好几道，收藏起来考前再看一遍。',
            createdAt: new Date(now - 16 * hour).toISOString(),
          },
        ],
      },
      {
        id: 'news-tobacco-timeline',
        title: '中国烟草及省级工业/商业公司招聘时间线与行测申论备考策略',
        category: '政策解读',
        summary:
          '各省烟草公司招聘节奏相对独立，梳理重点省市公告发布窗口、专业限制条件及行测/公基差异化备考重点。',
        content:
          '与统考类央企不同，中国烟草系统由各省级烟草专卖局（商业公司）与省级中烟工业公司分别组织招聘，公告分散在每年 11 月至次年 5 月。\n\n笔试科目通常分为“行测 + 申论”或“行测 + 公共基础知识 + 专业课”两类。其中言语理解、判断推理与资料分析占比最高，部分省份还会加入烟草行业常识与写作题。\n\n建议意向考生通过选岗中心提前关注目标省份往年公告节点，并同步建立投递进度表，避免错过短窗口期网申。',
        author: '青云选岗研究院',
        pinned: false,
        createdAt: new Date(now - 2 * day).toISOString(),
        likesCount: 81,
        likedUsers: [],
        favoritesCount: 54,
        favoritedUsers: [],
        sharesCount: 24,
        comments: [],
      },
      {
        id: 'news-interview-star',
        title: '央国企半结构化与无领导小组面试：考官最看重的 3 个评分维度',
        category: '面试干货',
        summary:
          '拆解自我介绍黄金 90 秒、深挖简历高频追问与无领导小组讨论破局技巧，附高分答题结构模板。',
        content:
          '进入央国企面试环节后，笔试分差往往已非常接近，考官更看重候选人的岗位匹配度、逻辑表达清晰度以及团队协作稳定性。\n\n1. 自我介绍紧扣岗位：用“学历背景 + 核心实践成果 + 岗位契合点”三段式结构控制在 90 秒内，主动给考官留出擅长追问的“钩子”。\n2. 经历深挖善用 STAR 法则：重点讲清你个人负责的动作与可量化结果，避免泛泛而谈。\n3. 无领导小组讨论忌抢话、忌沉默：优先搭建框架、梳理共识并在时间节点主动提醒推进，往往更容易拿到高分。',
        author: '青云面试导师团',
        pinned: false,
        createdAt: new Date(now - 3 * day).toISOString(),
        likesCount: 112,
        likedUsers: [],
        favoritesCount: 89,
        favoritedUsers: [],
        sharesCount: 37,
        comments: [
          {
            id: 'cmt-seed-4',
            author: '苏同学',
            authorId: 'seed-u4',
            content: '无领导小组讨论先搭框架真的太实用了，上周模拟面就被面试官夸逻辑清晰！',
            createdAt: new Date(now - 2 * day + 4 * hour).toISOString(),
          },
        ],
      },
    ],
  };
}

let cachedNewsStore = null;

function loadNewsStore() {
  if (cachedNewsStore) return cachedNewsStore;
  try {
    if (fs.existsSync(NEWS_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(NEWS_STORE_PATH, 'utf8'));
      if (parsed && Array.isArray(parsed.items)) {
        // One-time migration: ensure the default user has 1 initial favorited news item if none exist yet
        if (!parsed.defaultFavSeeded) {
          const uid = getCurrentUserId();
          const anyFaved = parsed.items.some(
            (it) => Array.isArray(it.favoritedUsers) && it.favoritedUsers.includes(uid)
          );
          if (!anyFaved && parsed.items.length > 0) {
            if (!Array.isArray(parsed.items[0].favoritedUsers)) {
              parsed.items[0].favoritedUsers = [];
            }
            parsed.items[0].favoritedUsers.push(uid);
          }
          parsed.defaultFavSeeded = true;
          cachedNewsStore = parsed;
          saveNewsStore();
          return cachedNewsStore;
        }
        cachedNewsStore = parsed;
        return cachedNewsStore;
      }
    }
  } catch (e) {
    // Fallback to seed data if store is unreadable
  }
  cachedNewsStore = createInitialNewsStore();
  cachedNewsStore.defaultFavSeeded = true;
  saveNewsStore();
  return cachedNewsStore;
}

function saveNewsStore() {
  if (!cachedNewsStore) return;
  try {
    fs.mkdirSync(path.dirname(NEWS_STORE_PATH), { recursive: true });
    fs.writeFileSync(NEWS_STORE_PATH, JSON.stringify(cachedNewsStore, null, 2), 'utf8');
  } catch (e) {
    // Ignore write failures in read-only edge cases
  }
}

function getCurrentUserId() {
  return (DEFAULT_SESSION && DEFAULT_SESSION.user && DEFAULT_SESSION.user.id) || 'qy-student-2026';
}

function getCurrentUserName() {
  return (DEFAULT_SESSION && DEFAULT_SESSION.user && DEFAULT_SESSION.user.name) || '青云学员';
}

function serializeNewsItem(item, userId) {
  const likedUsers = Array.isArray(item.likedUsers) ? item.likedUsers : [];
  const favoritedUsers = Array.isArray(item.favoritedUsers) ? item.favoritedUsers : [];
  const comments = Array.isArray(item.comments) ? item.comments : [];

  return {
    id: item.id,
    title: item.title,
    category: item.category,
    summary: item.summary,
    content: item.content,
    author: item.author || '青云教研组',
    pinned: Boolean(item.pinned),
    createdAt: item.createdAt,
    likesCount: Number(item.likesCount || 0),
    liked: likedUsers.includes(userId),
    favoritesCount: Number(item.favoritesCount || 0),
    favorited: favoritedUsers.includes(userId),
    sharesCount: Number(item.sharesCount || 0),
    commentsCount: comments.length,
    comments: comments.map((c) => ({
      id: c.id,
      author: c.author,
      authorId: c.authorId,
      content: c.content,
      createdAt: c.createdAt,
      canDelete: c.authorId === userId,
    })),
  };
}

function getAdminStatus(store, req) {
  const envConfigured = Boolean(getEnvAdminPasscode());
  const claimed = Boolean(store.adminAuth && store.adminAuth.hash && store.adminAuth.salt);
  return {
    adminConfigured: envConfigured || claimed,
    adminViaEnv: envConfigured,
    adminAuthenticated: isAdminAuthenticated(req),
  };
}

export function getFavoritedNewsItems() {
  const store = loadNewsStore();
  const userId = getCurrentUserId();
  return store.items
    .filter((it) => Array.isArray(it.favoritedUsers) && it.favoritedUsers.includes(userId))
    .map((it) => serializeNewsItem(it, userId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function registerNewsRoutes(app) {
  // List all news + current user interaction states + admin status
  app.get('/api/news', (req, res) => {
    const store = loadNewsStore();
    const userId = getCurrentUserId();
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';

    let list = store.items.slice();
    if (category && category !== '全部' && ALLOWED_CATEGORIES.includes(category)) {
      list = list.filter((it) => it.category === category);
    }

    list.sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    res.setHeader('cache-control', 'no-store');
    return res.json({
      ok: true,
      categories: ALLOWED_CATEGORIES,
      ...getAdminStatus(store, req),
      items: list.map((it) => serializeNewsItem(it, userId)),
    });
  });

  // Get single news detail + related recent articles
  app.get('/api/news/:id', (req, res) => {
    const id = String(req.params.id || '').trim();
    const store = loadNewsStore();
    const userId = getCurrentUserId();
    const item = store.items.find((it) => it.id === id);
    if (!item) {
      return res.status(404).json({ ok: false, error: '未找到对应资讯。' });
    }
    const related = store.items
      .filter((it) => it.id !== id)
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 4)
      .map((it) => ({
        id: it.id,
        title: it.title,
        category: it.category,
        createdAt: it.createdAt,
        author: it.author || '青云教研组',
      }));

    res.setHeader('cache-control', 'no-store');
    return res.json({
      ok: true,
      item: serializeNewsItem(item, userId),
      related,
    });
  });

  // First-run one-time admin passcode setup (only active when env passcode is unset and not yet claimed)
  app.post('/api/news/admin/setup', (req, res) => {
    const store = loadNewsStore();
    if (getEnvAdminPasscode()) {
      return res.status(409).json({
        ok: false,
        error: '系统已通过环境变量配置管理员口令，请直接使用该口令登录。',
      });
    }
    if (store.adminAuth && store.adminAuth.hash) {
      return res.status(409).json({
        ok: false,
        error: '管理员口令已完成初始化，请直接输入口令验证登录。',
      });
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (passcode.length < 6 || passcode.length > 64) {
      return res.status(400).json({
        ok: false,
        error: '请设置 6～64 位管理员发布口令。',
      });
    }

    const { salt, hash } = hashPassword(passcode);
    store.adminAuth = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveNewsStore();

    const token = issueAdminToken();
    res.setHeader('cache-control', 'no-store');
    return res.status(201).json({
      ok: true,
      token,
      adminConfigured: true,
      adminAuthenticated: true,
    });
  });

  // Admin login verification (server-side verified against env passcode or scrypt hash)
  app.post('/api/news/admin/login', (req, res) => {
    const store = loadNewsStore();
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
    if (!passcode) {
      return res.status(400).json({ ok: false, error: '请输入管理员发布口令。' });
    }

    const envPass = getEnvAdminPasscode();
    let valid = false;
    if (envPass) {
      valid = safeStringEqual(passcode, envPass);
    } else if (store.adminAuth && store.adminAuth.hash && store.adminAuth.salt) {
      valid = verifyScryptHash(passcode, store.adminAuth.salt, store.adminAuth.hash);
    } else {
      return res.status(400).json({
        ok: false,
        error: '尚未设置管理员口令，请先完成首次管理员启用。',
      });
    }

    if (!valid) {
      return res.status(401).json({ ok: false, error: '管理员口令不正确，请重新输入。' });
    }

    const token = issueAdminToken();
    res.setHeader('cache-control', 'no-store');
    return res.json({
      ok: true,
      token,
      adminConfigured: true,
      adminAuthenticated: true,
    });
  });

  // Admin logout
  app.post('/api/news/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) adminTokens.delete(token);
    res.setHeader('cache-control', 'no-store');
    return res.json({ ok: true, adminAuthenticated: false });
  });

  // Publish new news article (Admin only)
  app.post('/api/news', (req, res) => {
    if (!isAdminAuthenticated(req)) {
      return res.status(401).json({ ok: false, error: '需要管理员权限才能发布资讯。' });
    }

    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const rawCategory = typeof req.body?.category === 'string' ? req.body.category.trim() : '';
    const category = ALLOWED_CATEGORIES.includes(rawCategory) ? rawCategory : ALLOWED_CATEGORIES[0];
    const summaryInput = typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const authorInput = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
    const pinned = Boolean(req.body?.pinned);

    if (title.length < 3 || title.length > 80) {
      return res.status(400).json({ ok: false, error: '资讯标题需为 3～80 个字。' });
    }
    if (content.length < 10 || content.length > 5000) {
      return res.status(400).json({ ok: false, error: '资讯正文需为 10～5000 个字。' });
    }

    const summary = (summaryInput || content.replace(/\s+/g, ' ').slice(0, 96)).slice(0, 160);
    const author = (authorInput || '青云管理员').slice(0, 24);

    const store = loadNewsStore();
    const newItem = {
      id: 'news-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'),
      title,
      category,
      summary,
      content,
      author,
      pinned,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      likedUsers: [],
      favoritesCount: 0,
      favoritedUsers: [],
      sharesCount: 0,
      comments: [],
    };

    store.items.unshift(newItem);
    saveNewsStore();

    return res.status(201).json({
      ok: true,
      item: serializeNewsItem(newItem, getCurrentUserId()),
    });
  });

  // Delete news article (Admin only)
  app.delete('/api/news/:id', (req, res) => {
    if (!isAdminAuthenticated(req)) {
      return res.status(401).json({ ok: false, error: '需要管理员权限才能删除资讯。' });
    }
    const id = String(req.params.id || '').trim();
    const store = loadNewsStore();
    const idx = store.items.findIndex((it) => it.id === id);
    if (idx === -1) {
      return res.status(404).json({ ok: false, error: '未找到对应资讯。' });
    }
    store.items.splice(idx, 1);
    saveNewsStore();
    return res.json({ ok: true, id });
  });

  // Toggle Like
  app.post('/api/news/:id/like', (req, res) => {
    const id = String(req.params.id || '').trim();
    const store = loadNewsStore();
    const item = store.items.find((it) => it.id === id);
    if (!item) return res.status(404).json({ ok: false, error: '资讯不存在。' });

    const userId = getCurrentUserId();
    if (!Array.isArray(item.likedUsers)) item.likedUsers = [];
    const idx = item.likedUsers.indexOf(userId);
    if (idx === -1) {
      item.likedUsers.push(userId);
      item.likesCount = Number(item.likesCount || 0) + 1;
    } else {
      item.likedUsers.splice(idx, 1);
      item.likesCount = Math.max(0, Number(item.likesCount || 0) - 1);
    }
    saveNewsStore();
    return res.json({
      ok: true,
      id: item.id,
      liked: idx === -1,
      likesCount: item.likesCount,
    });
  });

  // Toggle Favorite
  app.post('/api/news/:id/favorite', (req, res) => {
    const id = String(req.params.id || '').trim();
    const store = loadNewsStore();
    const item = store.items.find((it) => it.id === id);
    if (!item) return res.status(404).json({ ok: false, error: '资讯不存在。' });

    const userId = getCurrentUserId();
    if (!Array.isArray(item.favoritedUsers)) item.favoritedUsers = [];
    const idx = item.favoritedUsers.indexOf(userId);
    if (idx === -1) {
      item.favoritedUsers.push(userId);
      item.favoritesCount = Number(item.favoritesCount || 0) + 1;
    } else {
      item.favoritedUsers.splice(idx, 1);
      item.favoritesCount = Math.max(0, Number(item.favoritesCount || 0) - 1);
    }
    saveNewsStore();
    return res.json({
      ok: true,
      id: item.id,
      favorited: idx === -1,
      favoritesCount: item.favoritesCount,
    });
  });

  // Record Share / Forward
  app.post('/api/news/:id/share', (req, res) => {
    const id = String(req.params.id || '').trim();
    const store = loadNewsStore();
    const item = store.items.find((it) => it.id === id);
    if (!item) return res.status(404).json({ ok: false, error: '资讯不存在。' });

    item.sharesCount = Number(item.sharesCount || 0) + 1;
    saveNewsStore();
    return res.json({
      ok: true,
      id: item.id,
      sharesCount: item.sharesCount,
    });
  });

  // Post a comment under a news article
  app.post('/api/news/:id/comments', (req, res) => {
    const id = String(req.params.id || '').trim();
    const store = loadNewsStore();
    const item = store.items.find((it) => it.id === id);
    if (!item) return res.status(404).json({ ok: false, error: '资讯不存在。' });

    const content = typeof req.body?.content === 'string' ? req.body.content.trim() : '';
    const nickname = typeof req.body?.author === 'string' ? req.body.author.trim() : '';
    if (content.length < 1 || content.length > 500) {
      return res.status(400).json({ ok: false, error: '评论内容需为 1～500 个字。' });
    }

    const userId = getCurrentUserId();
    const comment = {
      id: 'cmt-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'),
      author: (nickname || getCurrentUserName()).slice(0, 24),
      authorId: userId,
      content,
      createdAt: new Date().toISOString(),
    };

    if (!Array.isArray(item.comments)) item.comments = [];
    item.comments.unshift(comment);
    saveNewsStore();

    return res.status(201).json({
      ok: true,
      commentsCount: item.comments.length,
      comment: {
        ...comment,
        canDelete: true,
      },
    });
  });

  // Delete a comment (own comment or admin)
  app.delete('/api/news/:id/comments/:commentId', (req, res) => {
    const id = String(req.params.id || '').trim();
    const commentId = String(req.params.commentId || '').trim();
    const store = loadNewsStore();
    const item = store.items.find((it) => it.id === id);
    if (!item || !Array.isArray(item.comments)) {
      return res.status(404).json({ ok: false, error: '未找到对应评论。' });
    }
    const idx = item.comments.findIndex((c) => c.id === commentId);
    if (idx === -1) {
      return res.status(404).json({ ok: false, error: '未找到对应评论。' });
    }

    const userId = getCurrentUserId();
    const target = item.comments[idx];
    if (target.authorId !== userId && !isAdminAuthenticated(req)) {
      return res.status(403).json({ ok: false, error: '无权删除该评论。' });
    }

    item.comments.splice(idx, 1);
    saveNewsStore();
    return res.json({
      ok: true,
      commentId,
      commentsCount: item.comments.length,
    });
  });
}

export function renderNewsAdminHtmlPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>资讯管理后台 - 青云求职</title>
  <style>
    :root {
      --bg: #f4faf8;
      --surface: #ffffff;
      --border: #dcece8;
      --text: #122826;
      --muted: #5a726f;
      --brand: #0ea599;
      --brand-dark: #0d8f84;
      --danger: #dc2626;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
      background: linear-gradient(180deg, #eef9f6 0%, #f7fbfa 38%, #f5f9f8 100%);
      color: var(--text);
      min-height: 100vh;
    }
    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      max-width: 1080px;
      margin: 0 auto;
      padding: 14px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 17px;
      color: var(--text);
      text-decoration: none;
    }
    .brand-dot {
      width: 10px;
      height: 22px;
      border-radius: 99px;
      background: linear-gradient(180deg, #14b8a6, #0d9488);
    }
    .top-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .btn {
      appearance: none;
      border: 1px solid var(--border);
      background: #ffffff;
      color: #2f4b48;
      font-size: 13.5px;
      font-weight: 600;
      padding: 8px 15px;
      border-radius: 10px;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .btn:hover { background: #f1faf8; border-color: #b7dfd7; }
    .btn-primary {
      border: 0;
      background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%);
      color: #ffffff;
      box-shadow: 0 6px 16px rgba(13, 148, 136, 0.22);
    }
    .btn-primary:hover { filter: brightness(1.03); background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-danger {
      border-color: #fecaca;
      color: #b91c1c;
      background: #fef2f2;
      padding: 5px 11px;
      font-size: 12.5px;
    }
    .btn-danger:hover { background: #fee2e2; border-color: #fca5a5; }
    .wrap {
      max-width: 1080px;
      margin: 28px auto 64px;
      padding: 0 20px;
    }
    .auth-card {
      max-width: 460px;
      margin: 64px auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 28px;
      box-shadow: 0 18px 42px rgba(12, 55, 51, 0.08);
    }
    .auth-card h1 { margin: 0 0 8px; font-size: 20px; }
    .auth-card p { margin: 0 0 20px; font-size: 13.5px; line-height: 1.6; color: var(--muted); }
    .grid {
      display: grid;
      grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
      gap: 22px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .grid { grid-template-columns: minmax(0, 1fr); }
    }
    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 22px;
      box-shadow: 0 10px 28px rgba(14, 72, 67, 0.05);
    }
    .panel h2 {
      margin: 0 0 16px;
      font-size: 17px;
      font-weight: 700;
    }
    .field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .field-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .label { font-size: 13px; font-weight: 600; color: #203937; }
    .input, .select, .textarea {
      width: 100%;
      border: 1px solid #d4e5e1;
      border-radius: 10px;
      background: #fafdfc;
      padding: 10px 12px;
      font-family: inherit;
      font-size: 13.5px;
      color: var(--text);
      outline: none;
    }
    .textarea { min-height: 140px; resize: vertical; line-height: 1.65; }
    .input:focus, .select:focus, .textarea:focus {
      border-color: var(--brand);
      background: #ffffff;
      box-shadow: 0 0 0 3px rgba(14, 165, 153, 0.14);
    }
    .check-row {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #35504d;
      margin-bottom: 14px;
      cursor: pointer;
    }
    .err {
      margin: 0 0 12px;
      padding: 9px 12px;
      border-radius: 10px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #b91c1c;
      font-size: 12.5px;
    }
    .list { display: flex; flex-direction: column; gap: 14px; }
    .item {
      border: 1px solid #e3efec;
      border-radius: 15px;
      padding: 16px;
      background: #fbfefd;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .item-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .meta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      font-size: 12px;
      color: var(--muted);
    }
    .badge {
      padding: 3px 9px;
      border-radius: 7px;
      font-size: 12px;
      font-weight: 600;
      background: #e6faf6;
      color: #0d8f84;
    }
    .pin {
      padding: 2px 7px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      background: #fef3c7;
      color: #b45309;
    }
    .item-title { margin: 0; font-size: 15.5px; font-weight: 700; line-height: 1.45; }
    .item-summary { margin: 0; font-size: 13px; color: var(--muted); line-height: 1.6; }
    .stats {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      font-size: 12.5px;
      color: #4f6b68;
      padding-top: 8px;
      border-top: 1px solid #ebf3f1;
    }
    .cmts {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px dashed #dcebe7;
    }
    .cmt-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      background: #ffffff;
      border: 1px solid #e7f2ef;
      border-radius: 10px;
      padding: 8px 10px;
      font-size: 12.5px;
    }
    .cmt-text { margin: 3px 0 0; color: #26403e; line-height: 1.5; }
    .toast {
      position: fixed;
      left: 50%;
      bottom: 28px;
      transform: translateX(-50%) translateY(16px);
      background: #122e2c;
      color: #ffffff;
      padding: 10px 18px;
      border-radius: 12px;
      font-size: 13px;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s, transform 0.2s;
      z-index: 99;
    }
    .toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a class="brand" href="/admin/news">
        <span class="brand-dot"></span>
        <span>青云求职 · 资讯管理后台</span>
      </a>
      <div class="top-actions" id="top-actions">
        <a class="btn" href="/">返回用户首页</a>
      </div>
    </div>
  </header>
  <main class="wrap" id="app"></main>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script>
    (function () {
      'use strict';
      var CATEGORIES = ['校招公告', '笔试考情', '面试干货', '政策解读'];
      var state = {
        items: [],
        adminConfigured: false,
        adminViaEnv: false,
        adminAuthenticated: false,
        adminToken: ''
      };
      var toastTimer = null;

      function toast(msg) {
        var el = document.getElementById('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
      }

      function authHeaders() {
        var h = { 'Content-Type': 'application/json' };
        if (state.adminToken) h.Authorization = 'Bearer ' + state.adminToken;
        return h;
      }

      function fetchData() {
        var h = {};
        if (state.adminToken) h.Authorization = 'Bearer ' + state.adminToken;
        return fetch('/api/news', { credentials: 'same-origin', headers: h })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d && d.ok) {
              state.items = Array.isArray(d.items) ? d.items : [];
              state.adminConfigured = Boolean(d.adminConfigured);
              state.adminViaEnv = Boolean(d.adminViaEnv);
              state.adminAuthenticated = Boolean(d.adminAuthenticated);
              if (!state.adminAuthenticated) state.adminToken = '';
              render();
            }
          });
      }

      function logout() {
        fetch('/api/news/admin/logout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: authHeaders()
        }).finally(function () {
          state.adminToken = '';
          state.adminAuthenticated = false;
          render();
          toast('已退出管理员后台');
        });
      }

      function deleteArticle(id) {
        fetch('/api/news/' + encodeURIComponent(id), {
          method: 'DELETE',
          credentials: 'same-origin',
          headers: authHeaders()
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res && res.ok) {
              state.items = state.items.filter(function (x) { return x.id !== id; });
              render();
              toast('资讯已删除');
            } else {
              toast((res && res.error) || '删除失败');
            }
          });
      }

      function deleteComment(newsId, commentId) {
        fetch('/api/news/' + encodeURIComponent(newsId) + '/comments/' + encodeURIComponent(commentId), {
          method: 'DELETE',
          credentials: 'same-origin',
          headers: authHeaders()
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res && res.ok) {
              fetchData();
              toast('评论已删除');
            } else {
              toast((res && res.error) || '删除失败');
            }
          });
      }

      function renderTopActions() {
        var top = document.getElementById('top-actions');
        while (top.firstChild) top.removeChild(top.firstChild);
        var back = document.createElement('a');
        back.className = 'btn';
        back.href = '/';
        back.textContent = '返回用户首页';
        top.appendChild(back);
        if (state.adminAuthenticated) {
          var out = document.createElement('button');
          out.type = 'button';
          out.className = 'btn';
          out.textContent = '退出登录';
          out.addEventListener('click', logout);
          top.appendChild(out);
        }
      }

      function renderAuth(root) {
        var isSetup = !state.adminConfigured && !state.adminViaEnv;
        var card = document.createElement('section');
        card.className = 'auth-card';

        var h1 = document.createElement('h1');
        h1.textContent = isSetup ? '首次启用资讯管理后台' : '管理员身份验证';
        var p = document.createElement('p');
        p.textContent = isSetup
          ? '请设置 6～64 位管理员发布口令。设置完成后，即可在此后台发布首页资讯与管理用户评论。'
          : '请输入管理员发布口令以进入资讯管理后台。';
        card.appendChild(h1);
        card.appendChild(p);

        var form = document.createElement('form');
        var err = document.createElement('p');
        err.className = 'err';
        err.style.display = 'none';

        var f1 = document.createElement('div');
        f1.className = 'field';
        var l1 = document.createElement('label');
        l1.className = 'label';
        l1.textContent = isSetup ? '设置管理员口令（6～64位）' : '管理员口令';
        var i1 = document.createElement('input');
        i1.type = 'password';
        i1.className = 'input';
        i1.placeholder = isSetup ? '请输入新的管理员口令' : '请输入管理员口令';
        f1.appendChild(l1);
        f1.appendChild(i1);
        form.appendChild(f1);

        var i2 = null;
        if (isSetup) {
          var f2 = document.createElement('div');
          f2.className = 'field';
          var l2 = document.createElement('label');
          l2.className = 'label';
          l2.textContent = '确认管理员口令';
          i2 = document.createElement('input');
          i2.type = 'password';
          i2.className = 'input';
          i2.placeholder = '请再次输入以确认';
          f2.appendChild(l2);
          f2.appendChild(i2);
          form.appendChild(f2);
        }

        form.appendChild(err);

        var btn = document.createElement('button');
        btn.type = 'submit';
        btn.className = 'btn btn-primary';
        btn.style.width = '100%';
        btn.style.justifyContent = 'center';
        btn.textContent = isSetup ? '启用并进入后台' : '登录管理后台';
        form.appendChild(btn);

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          err.style.display = 'none';
          var pass = (i1.value || '').trim();
          if (isSetup) {
            if (pass.length < 6) {
              err.textContent = '口令长度至少为 6 位。';
              err.style.display = 'block';
              return;
            }
            if (i2 && pass !== (i2.value || '').trim()) {
              err.textContent = '两次输入的口令不一致。';
              err.style.display = 'block';
              return;
            }
          } else if (!pass) {
            err.textContent = '请输入管理员口令。';
            err.style.display = 'block';
            return;
          }

          btn.disabled = true;
          fetch(isSetup ? '/api/news/admin/setup' : '/api/news/admin/login', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ passcode: pass })
          })
            .then(function (r) { return r.json(); })
            .then(function (res) {
              btn.disabled = false;
              if (res && res.ok && res.token) {
                state.adminToken = res.token;
                state.adminConfigured = true;
                state.adminAuthenticated = true;
                toast(isSetup ? '管理员口令已启用' : '登录成功');
                fetchData();
              } else {
                err.textContent = (res && res.error) || '验证失败，请重试。';
                err.style.display = 'block';
              }
            })
            .catch(function () {
              btn.disabled = false;
              err.textContent = '网络请求失败，请稍后重试。';
              err.style.display = 'block';
            });
        });

        card.appendChild(form);
        root.appendChild(card);
        setTimeout(function () { i1.focus(); }, 30);
      }

      function renderConsole(root) {
        var grid = document.createElement('div');
        grid.className = 'grid';

        // Left: Publish Form
        var left = document.createElement('section');
        left.className = 'panel';
        var lh = document.createElement('h2');
        lh.textContent = '发布最新资讯';
        left.appendChild(lh);

        var form = document.createElement('form');
        var err = document.createElement('p');
        err.className = 'err';
        err.style.display = 'none';

        var tf = document.createElement('div');
        tf.className = 'field';
        var tl = document.createElement('label');
        tl.className = 'label';
        tl.textContent = '资讯标题';
        var ti = document.createElement('input');
        ti.className = 'input';
        ti.maxLength = 80;
        ti.placeholder = '例如：2026 央国企春招网申汇总与备考节点';
        tf.appendChild(tl);
        tf.appendChild(ti);
        form.appendChild(tf);

        var row = document.createElement('div');
        row.className = 'field-row';
        var cf = document.createElement('div');
        cf.className = 'field';
        var cl = document.createElement('label');
        cl.className = 'label';
        cl.textContent = '分类';
        var cs = document.createElement('select');
        cs.className = 'select';
        for (var i = 0; i < CATEGORIES.length; i++) {
          var opt = document.createElement('option');
          opt.value = CATEGORIES[i];
          opt.textContent = CATEGORIES[i];
          cs.appendChild(opt);
        }
        cf.appendChild(cl);
        cf.appendChild(cs);

        var af = document.createElement('div');
        af.className = 'field';
        var al = document.createElement('label');
        al.className = 'label';
        al.textContent = '发布署名';
        var ai = document.createElement('input');
        ai.className = 'input';
        ai.maxLength = 24;
        ai.value = '青云教研组';
        af.appendChild(al);
        af.appendChild(ai);
        row.appendChild(cf);
        row.appendChild(af);
        form.appendChild(row);

        var sf = document.createElement('div');
        sf.className = 'field';
        var sl = document.createElement('label');
        sl.className = 'label';
        sl.textContent = '核心摘要（选填）';
        var si = document.createElement('input');
        si.className = 'input';
        si.maxLength = 160;
        si.placeholder = '展示在首页卡片中，留空自动截取正文';
        sf.appendChild(sl);
        sf.appendChild(si);
        form.appendChild(sf);

        var bf = document.createElement('div');
        bf.className = 'field';
        var bl = document.createElement('label');
        bl.className = 'label';
        bl.textContent = '资讯正文';
        var ba = document.createElement('textarea');
        ba.className = 'textarea';
        ba.maxLength = 5000;
        ba.placeholder = '输入完整正文，使用空行分段...';
        bf.appendChild(bl);
        bf.appendChild(ba);
        form.appendChild(bf);

        var pl = document.createElement('label');
        pl.className = 'check-row';
        var pc = document.createElement('input');
        pc.type = 'checkbox';
        var ps = document.createElement('span');
        ps.textContent = '置顶显示在首页最新资讯最前方';
        pl.appendChild(pc);
        pl.appendChild(ps);
        form.appendChild(pl);
        form.appendChild(err);

        var sub = document.createElement('button');
        sub.type = 'submit';
        sub.className = 'btn btn-primary';
        sub.style.width = '100%';
        sub.style.justifyContent = 'center';
        sub.textContent = '立即发布到首页';
        form.appendChild(sub);

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          err.style.display = 'none';
          var title = (ti.value || '').trim();
          var content = (ba.value || '').trim();
          if (title.length < 3) {
            err.textContent = '资讯标题至少需要 3 个字。';
            err.style.display = 'block';
            return;
          }
          if (content.length < 10) {
            err.textContent = '资讯正文至少需要 10 个字。';
            err.style.display = 'block';
            return;
          }
          sub.disabled = true;
          fetch('/api/news', {
            method: 'POST',
            credentials: 'same-origin',
            headers: authHeaders(),
            body: JSON.stringify({
              title: title,
              category: cs.value,
              author: (ai.value || '').trim() || '青云教研组',
              summary: (si.value || '').trim(),
              content: content,
              pinned: Boolean(pc.checked)
            })
          })
            .then(function (r) { return r.json(); })
            .then(function (res) {
              sub.disabled = false;
              if (res && res.ok && res.item) {
                ti.value = '';
                si.value = '';
                ba.value = '';
                pc.checked = false;
                toast('资讯发布成功，已在用户首页生效');
                fetchData();
              } else {
                err.textContent = (res && res.error) || '发布失败';
                err.style.display = 'block';
              }
            })
            .catch(function () {
              sub.disabled = false;
              err.textContent = '网络异常，请重试';
              err.style.display = 'block';
            });
        });

        left.appendChild(form);
        grid.appendChild(left);

        // Right: Existing Articles & Comments
        var right = document.createElement('section');
        right.className = 'panel';
        var rh = document.createElement('h2');
        rh.textContent = '已发布资讯（' + state.items.length + '）';
        right.appendChild(rh);

        var list = document.createElement('div');
        list.className = 'list';

        if (!state.items.length) {
          var emp = document.createElement('p');
          emp.className = 'item-summary';
          emp.textContent = '暂无已发布资讯。';
          list.appendChild(emp);
        } else {
          for (var idx = 0; idx < state.items.length; idx++) {
            (function (it) {
              var card = document.createElement('article');
              card.className = 'item';

              var ih = document.createElement('div');
              ih.className = 'item-head';
              var m = document.createElement('div');
              m.className = 'meta';
              var b = document.createElement('span');
              b.className = 'badge';
              b.textContent = it.category;
              m.appendChild(b);
              if (it.pinned) {
                var pEl = document.createElement('span');
                pEl.className = 'pin';
                pEl.textContent = '置顶';
                m.appendChild(pEl);
              }
              var au = document.createElement('span');
              au.textContent = (it.author || '青云教研组') + ' · ' + (it.createdAt || '').slice(0, 10);
              m.appendChild(au);
              ih.appendChild(m);

              var del = document.createElement('button');
              del.type = 'button';
              del.className = 'btn btn-danger';
              del.textContent = '删除资讯';
              del.addEventListener('click', function () { deleteArticle(it.id); });
              ih.appendChild(del);
              card.appendChild(ih);

              var h3 = document.createElement('h3');
              h3.className = 'item-title';
              h3.textContent = it.title;
              card.appendChild(h3);

              var sum = document.createElement('p');
              sum.className = 'item-summary';
              sum.textContent = it.summary;
              card.appendChild(sum);

              var st = document.createElement('div');
              st.className = 'stats';
              st.textContent =
                '点赞 ' + it.likesCount +
                '   ·   收藏 ' + it.favoritesCount +
                '   ·   转发 ' + it.sharesCount +
                '   ·   评论 ' + it.commentsCount;
              card.appendChild(st);

              var cmts = Array.isArray(it.comments) ? it.comments : [];
              if (cmts.length) {
                var cBox = document.createElement('div');
                cBox.className = 'cmts';
                for (var j = 0; j < cmts.length; j++) {
                  (function (c) {
                    var cRow = document.createElement('div');
                    cRow.className = 'cmt-row';
                    var cLeft = document.createElement('div');
                    var cAuth = document.createElement('strong');
                    cAuth.textContent = c.author || '青云学员';
                    var cTxt = document.createElement('p');
                    cTxt.className = 'cmt-text';
                    cTxt.textContent = c.content;
                    cLeft.appendChild(cAuth);
                    cLeft.appendChild(cTxt);
                    var cDel = document.createElement('button');
                    cDel.type = 'button';
                    cDel.className = 'btn btn-danger';
                    cDel.textContent = '删评';
                    cDel.addEventListener('click', function () { deleteComment(it.id, c.id); });
                    cRow.appendChild(cLeft);
                    cRow.appendChild(cDel);
                    cBox.appendChild(cRow);
                  })(cmts[j]);
                }
                card.appendChild(cBox);
              }

              list.appendChild(card);
            })(state.items[idx]);
          }
        }

        right.appendChild(list);
        grid.appendChild(right);
        root.appendChild(grid);
      }

      function render() {
        renderTopActions();
        var root = document.getElementById('app');
        while (root.firstChild) root.removeChild(root.firstChild);
        if (!state.adminAuthenticated) {
          renderAuth(root);
        } else {
          renderConsole(root);
        }
      }

      fetchData();
    })();
  </script>
</body>
</html>`;
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function renderNewsDetailHtmlPage(newsId) {
  const safeId = escapeHtmlAttr(newsId);
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>资讯详情 - 青云求职</title>
  <meta name="description" content="青云求职最新资讯详情页：阅读完整校招公告、笔面试考情与政策解读，支持点赞、收藏、转发与评论互动。" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/qy-theme.css" />
  <link rel="stylesheet" href="/qy-user-workspace.css" />
  <link rel="stylesheet" href="/qy-news-detail.css" />
</head>
<body class="qy-news-page">
  <header class="qy-nd-topbar">
    <div class="qy-nd-topbar-inner">
      <nav class="qy-nd-crumb" aria-label="面包屑导航">
        <a href="/">首页</a>
        <span>/</span>
        <a href="/news">最新资讯</a>
        <span>/</span>
        <span class="qy-nd-crumb-cur">资讯详情</span>
      </nav>
      <div class="qy-nd-nav-actions">
        <a class="qy-nd-btn" href="/">返回首页</a>
        <a class="qy-nd-btn" href="/news">全部资讯</a>
        <a class="qy-nd-btn" href="/favorites?tab=news">我的收藏</a>
      </div>
    </div>
  </header>
  <main class="qy-nd-main">
    <div id="qy-news-detail-root" data-news-id="${safeId}" aria-live="polite"></div>
  </main>

  <script src="/qy-news-detail.js" defer></script>
  <script src="/qy-user-workspace.js" defer></script>
</body>
</html>`;
}

export function renderNewsListHtmlPage() {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>最新资讯 - 青云求职</title>
  <meta name="description" content="青云求职最新资讯列表：聚合校招公告、笔试考情、面试干货与政策解读。" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="stylesheet" href="/qy-theme.css" />
  <link rel="stylesheet" href="/qy-user-workspace.css" />
  <link rel="stylesheet" href="/qy-news-detail.css" />
</head>
<body class="qy-news-page">
  <header class="qy-nd-topbar">
    <div class="qy-nd-topbar-inner">
      <nav class="qy-nd-crumb" aria-label="面包屑导航">
        <a href="/">首页</a>
        <span>/</span>
        <span class="qy-nd-crumb-cur">全部资讯</span>
      </nav>
      <div class="qy-nd-nav-actions">
        <a class="qy-nd-btn" href="/">返回首页</a>
        <a class="qy-nd-btn" href="/favorites?tab=news">我的收藏</a>
        <a class="qy-nd-btn qy-nd-btn--primary" href="/categories">前往刷题 →</a>
      </div>
    </div>
  </header>
  <main class="qy-nd-main">
    <div id="qy-news-list-root" aria-live="polite"></div>
  </main>

  <script src="/qy-news-detail.js" defer></script>
  <script src="/qy-user-workspace.js" defer></script>
</body>
</html>`;
}


