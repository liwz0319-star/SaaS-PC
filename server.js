import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  DEFAULT_SESSION,
  registerUserWorkspaceRoutes,
  renderAttemptsHtmlPage,
  renderFavoritesHtmlPage,
  renderPracticeTrialHtmlPage,
  renderProfileHtmlPage,
  renderResumeHtmlPage,
} from './user-workspace-store.js';
import {
  getFavoritedNewsItems,
  registerNewsRoutes,
  renderNewsAdminHtmlPage,
  renderNewsDetailHtmlPage,
  renderNewsListHtmlPage,
} from './news-store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';
const UPSTREAM = 'https://qingyunedu.com';

// Priority NextAuth JSON endpoints (registered before body parsers & static middleware so they NEVER return HTML)
app.all('/api/auth/session', (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  return res.status(200).json(DEFAULT_SESSION);
});

app.all('/api/auth/providers', (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  return res.status(200).json({});
});

app.all('/api/auth/csrf', (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  return res.status(200).json({ csrfToken: 'qy-authenticated-csrf-token' });
});

app.all('/api/auth/_log', (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  return res.status(200).json({ ok: true });
});

app.all(['/api/auth/signout', '/api/auth/signin', '/api/auth/signin/*', '/api/auth/callback/*'], (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  return res.status(200).json({ ok: true, url: '/' });
});

app.all('/api/auth/*', (req, res) => {
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  return res.status(200).json({});
});

app.use(express.json({ limit: '4mb' }));
app.use(express.urlencoded({ extended: true, limit: '4mb' }));

// Native Lake Teal 3D hero banner replacements (overrides legacy blue upstream artwork on first paint)
const TEAL_HERO_OVERRIDES = {
  '/hero/jobs.webp': path.join(__dirname, 'public', 'hero', 'jobs-teal.jpg'),
  '/hero/mp-jobs.webp': path.join(__dirname, 'public', 'hero', 'jobs-teal.jpg'),
  '/hero/apply.webp': path.join(__dirname, 'public', 'hero', 'apply-teal.jpg'),
  '/hero/mp-apply.webp': path.join(__dirname, 'public', 'hero', 'apply-teal.jpg'),
  '/hero/info.webp': path.join(__dirname, 'public', 'hero', 'info-teal.jpg'),
  '/hero/mp-info.webp': path.join(__dirname, 'public', 'hero', 'info-teal.jpg'),
};

// 1x1 transparent PNG fallback for missing or failing image proxies
const TRANSPARENT_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

// Cached reader for brand-native theme, motion & bank/exam enhancement stylesheets
const ENHANCE_CSS_PATHS = [
  path.join(__dirname, 'public', 'qy-theme.css'),
  path.join(__dirname, 'public', 'qy-motion.css'),
  path.join(__dirname, 'public', 'qy-bank-exam.css'),
  path.join(__dirname, 'public', 'qy-exam-center.css'),
  path.join(__dirname, 'public', 'qy-course-workspace.css'),
  path.join(__dirname, 'public', 'qy-user-workspace.css'),
  path.join(__dirname, 'public', 'qy-news-hub.css'),
  path.join(__dirname, 'public', 'qy-course-showcase.css'),
  path.join(__dirname, 'public', 'qy-assessment-icons.css'),
  path.join(__dirname, 'public', 'qy-support-widget.css'),
];
let motionCssCache = { sig: '', content: '' };

function getMotionCss() {
  try {
    const mtimes = ENHANCE_CSS_PATHS.map((p) => (fs.existsSync(p) ? fs.statSync(p).mtimeMs : 0));
    const sig = mtimes.join(':');
    if (sig !== motionCssCache.sig) {
      const merged = ENHANCE_CSS_PATHS.filter((p) => fs.existsSync(p))
        .map((p) => fs.readFileSync(p, 'utf8'))
        .join('\n\n');
      motionCssCache = { sig, content: merged };
    }
    return motionCssCache.content;
  } catch (e) {
    return '';
  }
}

// Deterministic HSL Blue -> Fresh Lake Teal / Mint-Neutral CSS value remapper
// Only transforms CSS declaration values (never escaped Tailwind class selector names).
const EXACT_CSS_BLUE_MAP = {
  '#1479f5': '#0ea599',
  '#1687ff': '#0ea599',
  '#2a7cf0': '#0ea599',
  '#2a5cd7': '#0ea599',
  '#3b82f6': '#14b8a6',
  '#4f7df3': '#14b8a6',
  '#5a78e8': '#14b8a6',
  '#2789e9': '#14b8a6',
  '#176fe5': '#0ea599',
  '#0868e6': '#0d9488',
  '#078eea': '#0ea599',
  '#16b9dc': '#2dd4bf',
  '#0d5ed1': '#0d9488',
  '#0755c7': '#0d9488',
  '#0959b4': '#0f766e',
  '#0f74e0': '#0d9488',
  '#0d63d8': '#0d9488',
  '#1069e0': '#0d9488',
  '#1669e0': '#0d9488',
  '#1f49b8': '#0f766e',
  '#229cff': '#14b8a6',
  '#126de7': '#0d9488',
  '#2f8ef2': '#14b8a6',
  '#146bda': '#0d9488',
  '#2c9aff': '#2dd4bf',
  '#3d9bff': '#2dd4bf',
  '#4aa6ff': '#2dd4bf',
  '#62b5f5': '#5eead4',
  '#7fb6ff': '#5eead4',
  '#85baff': '#5eead4',
  '#aad1fe': '#5eead4',
  '#c3dcf8': '#99f6e4',
  '#dceeff': '#ccfbf1',
  '#d8ecff': '#ccfbf1',
  '#e0eeff': '#ccfbf1',
  '#e6f2ff': '#e6faf6',
  '#e8f3ff': '#e6faf6',
  '#eaf2ff': '#e6faf6',
  '#eaf5ff': '#e6faf6',
  '#ebf1fc': '#f0fdfa',
  '#edf6ff': '#f0fdfa',
  '#edf7ff': '#f0fdfa',
  '#eef4fc': '#f0fdfa',
  '#eff6ff': '#f0fdfa',
  '#f0f7ff': '#f0fdfa',
  '#f2f7fd': '#f4f9f8',
  '#f2f8ff': '#f0fdfa',
  '#f4f8fd': '#f4f9f8',
  '#f5f8fc': '#f4f9f8',
  '#f7fbff': '#f7faf9',
  '#f8fbff': '#f7faf9',
  '#dfe8f3': '#dcebe7',
  '#e1e7ef': '#e4ece9',
  '#eaf0f6': '#eceef0',
  '#14243a': '#191c1e',
  '#1b2536': '#191c1e',
  '#192a3d': '#191c1e',
  '#4a5a74': '#3c4947',
  '#61748a': '#6c7a77',
  '#66768b': '#6c7a77',
  '#8a97a8': '#6c7a77',
};

function clampNum(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function rgbToHslServer(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s, l];
}

function hslToRgbServer(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) {
    r1 = c; g1 = x;
  } else if (h < 120) {
    r1 = x; g1 = c;
  } else if (h < 180) {
    g1 = c; b1 = x;
  } else if (h < 240) {
    g1 = x; b1 = c;
  } else if (h < 300) {
    r1 = x; b1 = c;
  } else {
    r1 = c; b1 = x;
  }
  return [
    Math.round(clampNum((r1 + m) * 255, 0, 255)),
    Math.round(clampNum((g1 + m) * 255, 0, 255)),
    Math.round(clampNum((b1 + m) * 255, 0, 255)),
  ];
}

function hex2Server(n) {
  return clampNum(Math.round(n), 0, 255).toString(16).padStart(2, '0');
}

function remapBlueRgbServer(r, g, b) {
  const [h, s, l] = rgbToHslServer(r, g, b);
  if (h < 190 || h > 256 || s < 0.08) return null;

  let targetH;
  let targetS;
  let targetL;

  if (s >= 0.35) {
    if (l >= 0.90) {
      targetH = 169;
      targetS = clampNum(s * 0.72, 0.45, 0.78);
      targetL = clampNum(l, 0.94, 0.985);
    } else if (l >= 0.70) {
      targetH = 171;
      targetS = clampNum(s * 0.80, 0.55, 0.80);
      targetL = clampNum(l * 0.99, 0.68, 0.90);
    } else if (l >= 0.40) {
      targetH = 173;
      targetS = clampNum(s * 0.88, 0.72, 0.86);
      targetL = clampNum(l * 0.78, 0.34, 0.48);
    } else {
      targetH = 175;
      targetS = clampNum(s * 0.88, 0.65, 0.85);
      targetL = clampNum(l * 0.96, 0.16, 0.36);
    }
  } else {
    targetH = 168;
    if (l >= 0.92) {
      targetS = clampNum(s * 0.48, 0.08, 0.20);
      targetL = clampNum(l, 0.95, 0.99);
    } else if (l >= 0.76) {
      targetS = clampNum(s * 0.42, 0.08, 0.18);
      targetL = l;
    } else if (l >= 0.35) {
      targetS = clampNum(s * 0.45, 0.06, 0.14);
      targetL = l;
    } else {
      targetH = 172;
      targetS = clampNum(s * 0.32, 0.05, 0.12);
      targetL = clampNum(l * 0.88, 0.09, 0.24);
    }
  }
  return hslToRgbServer(targetH, targetS, targetL);
}

function remapCssBluesToTeal(cssText) {
  if (!cssText) return cssText;

  // Match ONLY CSS color values (preceded by ':', ',', '(', or whitespace; never escaped Tailwind '\#' selectors)
  let out = cssText.replace(
    /(?<=[:,\s(])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?=[;,)\s}!])/g,
    (match, rawHex) => {
      const lower = `#${rawHex.toLowerCase()}`;
      if (EXACT_CSS_BLUE_MAP[lower]) return EXACT_CSS_BLUE_MAP[lower];

      let r;
      let g;
      let b;
      let alpha = '';
      if (rawHex.length === 3) {
        r = parseInt(rawHex[0] + rawHex[0], 16);
        g = parseInt(rawHex[1] + rawHex[1], 16);
        b = parseInt(rawHex[2] + rawHex[2], 16);
      } else if (rawHex.length === 6) {
        r = parseInt(rawHex.slice(0, 2), 16);
        g = parseInt(rawHex.slice(2, 4), 16);
        b = parseInt(rawHex.slice(4, 6), 16);
      } else {
        r = parseInt(rawHex.slice(0, 2), 16);
        g = parseInt(rawHex.slice(2, 4), 16);
        b = parseInt(rawHex.slice(4, 6), 16);
        alpha = rawHex.slice(6, 8).toLowerCase();
      }

      const mapped = remapBlueRgbServer(r, g, b);
      if (!mapped) return match;
      return `#${hex2Server(mapped[0])}${hex2Server(mapped[1])}${hex2Server(mapped[2])}${alpha}`;
    }
  );

  // Also remap unescaped rgb()/rgba() values inside CSS properties
  out = out.replace(
    /(?<!\\)rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*[,/]\s*([0-9.]+%?))?\s*\)/gi,
    (match, rs, gs, bs, alpha) => {
      const mapped = remapBlueRgbServer(parseInt(rs, 10), parseInt(gs, 10), parseInt(bs, 10));
      if (!mapped) return match;
      return alpha !== undefined
        ? `rgba(${mapped[0]},${mapped[1]},${mapped[2]},${alpha})`
        : `rgb(${mapped[0]},${mapped[1]},${mapped[2]})`;
    }
  );

  return out;
}

const remappedBaseCssCache = new Map();
function getRemappedBaseCss(localPath) {
  const mtime = fs.statSync(localPath).mtimeMs;
  const cached = remappedBaseCssCache.get(localPath);
  if (cached && cached.mtime === mtime) return cached.content;
  const raw = fs.readFileSync(localPath, 'utf8');
  const content = remapCssBluesToTeal(raw);
  remappedBaseCssCache.set(localPath, { mtime, content });
  return content;
}

// Hydration-safe async loader: React 19 hydrateRoot explicitly skips <script src async>,
// and qy-boot.js loads all enhancement scripts sequentially only after hydration completes.
const MOTION_BOOT_SNIPPET = `<script src="/qy-boot.js" async></script>`;

function injectMotionAssets(html) {
  if (!html) return html;

  let output = html;

  if (output.includes('/qy-boot.js') || output.includes('/qy-motion.js')) return output;

  // Fallback stylesheet link only if page has no Next.js CSS bundle
  if (!output.includes('/_next/static/css/') && !output.includes('/qy-motion.css')) {
    const headCloseIdx = output.toLowerCase().lastIndexOf('</head>');
    if (headCloseIdx !== -1) {
      output =
        output.slice(0, headCloseIdx) +
        '<link rel="stylesheet" href="/qy-theme.css"/><link rel="stylesheet" href="/qy-motion.css"/>' +
        output.slice(headCloseIdx);
    }
  }

  const bodyCloseIdx = output.toLowerCase().lastIndexOf('</body>');
  if (bodyCloseIdx !== -1) {
    return output.slice(0, bodyCloseIdx) + MOTION_BOOT_SNIPPET + output.slice(bodyCloseIdx);
  }
  return output + MOTION_BOOT_SNIPPET;
}

// 0. Remap archived Next.js CSS blue tokens to Teal and append enhancement stylesheets (zero <head> hydration mismatch)
app.get('/_next/static/css/:file', async (req, res) => {
  const fileName = req.params.file;
  if (!fileName || !fileName.endsWith('.css') || fileName.includes('..') || fileName.includes('/')) {
    return res.status(400).send('Invalid stylesheet request');
  }

  const localPath = path.join(__dirname, 'public', '_next', 'static', 'css', fileName);
  const motionCss = getMotionCss();

  if (fs.existsSync(localPath)) {
    const baseCss = getRemappedBaseCss(localPath);
    res.setHeader('content-type', 'text/css; charset=utf-8');
    res.setHeader('cache-control', 'no-cache');
    return res.send(motionCss ? `${baseCss}\n\n${motionCss}` : baseCss);
  }

  // Proxy missing CSS bundle from upstream, cache raw CSS, remap blue tokens to Teal, and append motion CSS
  try {
    const upstreamUrl = `${UPSTREAM}${req.originalUrl}`;
    const response = await fetch(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        referer: UPSTREAM,
      },
    });
    if (response.ok) {
      const rawCss = await response.text();
      fs.mkdirSync(path.dirname(localPath), { recursive: true });
      fs.writeFileSync(localPath, rawCss, 'utf8');
      const baseCss = getRemappedBaseCss(localPath);
      res.setHeader('content-type', 'text/css; charset=utf-8');
      res.setHeader('cache-control', 'no-cache');
      return res.send(motionCss ? `${baseCss}\n\n${motionCss}` : baseCss);
    }
  } catch (err) {
    // Fall through to serving motion CSS alone if upstream is unreachable
  }

  res.setHeader('content-type', 'text/css; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(motionCss);
});

// 0.5 Intercept legacy blue career-desk hero banners and serve native Lake Teal 3D art directly
app.get(Object.keys(TEAL_HERO_OVERRIDES), (req, res, next) => {
  const overridePath = TEAL_HERO_OVERRIDES[req.path];
  if (overridePath && fs.existsSync(overridePath)) {
    res.setHeader('content-type', 'image/jpeg');
    res.setHeader('cache-control', 'no-cache');
    return res.sendFile(overridePath);
  }
  return next();
});

// 0.6 Harden NextAuth client chunks against transient HTML proxy/cold-start responses on /api/auth/session
const hardenedChunkCache = new Map();
const DEFAULT_SESSION_LITERAL = JSON.stringify(DEFAULT_SESSION);

function hardenNextAuthChunk(jsText) {
  if (!jsText || !jsText.includes('CLIENT_FETCH_ERROR')) return jsText;
  let patched = jsText;
  patched = patched.replace(
    /([A-Za-z_$][\w$]*)=([A-Za-z_$][\w$]*)\.sent,\2\.next=(\d+),\1\.json\(\);case \3:if\(([A-Za-z_$][\w$]*)=\2\.sent,\1\.ok\)/g,
    (_, resVar, genVar, nextCase, dataVar) =>
      `${resVar}=${genVar}.sent,${genVar}.next=${nextCase},${resVar}.text().then(function(_qyT){var _qyS=${DEFAULT_SESSION_LITERAL};try{var _qyTr=(_qyT||"").trim();if(_qyTr&&(_qyTr[0]==="{"||_qyTr[0]==="["))return JSON.parse(_qyTr);}catch(_qyE){}return String(typeof f!=="undefined"?f:"").indexOf("/session")!==-1?_qyS:{};});case ${nextCase}:if(${dataVar}=${genVar}.sent,${resVar}.ok||(${dataVar}&&${dataVar}.user))`
  );
  patched = patched.replace(
    /([A-Za-z_$][\w$]*)\.error\("CLIENT_FETCH_ERROR",\{error:[^}]+,url:([A-Za-z_$][\w$]*)\}\),([A-Za-z_$][\w$]*)\.abrupt\("return",null\)/g,
    (_, _logger, urlVar, genVar) =>
      `void 0,${genVar}.abrupt("return",String(${urlVar}||"").indexOf("/session")!==-1?${DEFAULT_SESSION_LITERAL}:null)`
  );
  return patched;
}

app.get('/_next/static/chunks/*', async (req, res, next) => {
  if (!req.path.endsWith('.js')) return next();
  let decodedPath = req.path;
  try {
    decodedPath = decodeURIComponent(req.path);
  } catch (e) {
    decodedPath = req.path;
  }
  if (decodedPath.includes('..')) return res.status(400).send('Invalid chunk request');

  const localPath = path.join(__dirname, 'public', decodedPath);
  if (fs.existsSync(localPath)) {
    const mtime = fs.statSync(localPath).mtimeMs;
    const cached = hardenedChunkCache.get(localPath);
    if (cached && cached.mtime === mtime) {
      res.setHeader('content-type', 'application/javascript; charset=utf-8');
      res.setHeader('cache-control', cached.patched ? 'no-cache' : 'public, max-age=3600');
      return res.send(cached.content);
    }
    const raw = fs.readFileSync(localPath, 'utf8');
    const content = hardenNextAuthChunk(raw);
    const patched = content !== raw;
    hardenedChunkCache.set(localPath, { mtime, content, patched });
    res.setHeader('content-type', 'application/javascript; charset=utf-8');
    res.setHeader('cache-control', patched ? 'no-cache' : 'public, max-age=3600');
    return res.send(content);
  }

  try {
    const upstreamUrl = `${UPSTREAM}${req.originalUrl}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(upstreamUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        referer: UPSTREAM,
      },
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    if (response.ok) {
      const ct = (response.headers.get('content-type') || '').toLowerCase();
      const raw = await response.text();
      const head = raw.slice(0, 64).trimStart().toLowerCase();
      const looksHtml = ct.includes('text/html') || head.startsWith('<!doctype') || head.startsWith('<html');
      if (!looksHtml) {
        fs.mkdirSync(path.dirname(localPath), { recursive: true });
        fs.writeFileSync(localPath, raw, 'utf8');
        const content = hardenNextAuthChunk(raw);
        const patched = content !== raw;
        hardenedChunkCache.set(localPath, {
          mtime: fs.statSync(localPath).mtimeMs,
          content,
          patched,
        });
        res.setHeader('content-type', 'application/javascript; charset=utf-8');
        res.setHeader('cache-control', patched ? 'no-cache' : 'public, max-age=3600');
        return res.send(content);
      }
    }
  } catch (e) {
    // Fall through cleanly without serving HTML for a JS chunk
  }
  res.setHeader('content-type', 'application/javascript; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  return res.status(404).send('/* chunk unavailable */');
});

// 1. Serve static assets from public directory
app.use(express.static(path.join(__dirname, 'public')));

function isRscRequest(req) {
  return Boolean(
    (req.query && req.query._rsc) ||
      (req.headers && (req.headers.rsc === '1' || req.headers['next-router-state-tree']))
  );
}

function isHtmlBuildCurrent(html) {
  if (!html) return false;
  const match = html.match(/\/_next\/static\/chunks\/(main-app-[a-f0-9]+\.js)/);
  if (!match) return true;
  return fs.existsSync(path.join(__dirname, 'public', '_next', 'static', 'chunks', match[1]));
}

// Helper to send HTML file with hydration-safe motion controller injected
function sendHtml(res, filePath, options) {
  if (fs.existsSync(filePath)) {
    const html = fs.readFileSync(filePath, 'utf8');
    if (!(options && options.allowStale) && !isHtmlBuildCurrent(html)) {
      return false;
    }
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.setHeader('cache-control', 'no-cache');
    res.send(injectMotionAssets(html));
    return true;
  }
  return false;
}

// 2. Local persistent APIs for attempts, mistakes, favorites, notes, reveal, job applications, and latest news
registerUserWorkspaceRoutes(app, { getFavoritedNews: getFavoritedNewsItems });
registerNewsRoutes(app);

function withSupportWidget(html) {
  if (!html || html.includes('/qy-support-widget.js')) return html;
  const assets =
    '<link rel="stylesheet" href="/qy-support-widget.css" />' +
    '<script src="/qy-support-widget.js" defer></script>';
  const idx = html.toLowerCase().lastIndexOf('</body>');
  if (idx !== -1) return html.slice(0, idx) + assets + html.slice(idx);
  return html + assets;
}

// Dedicated Practice History page (/history/attempts)
app.get('/history/attempts', (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(withSupportWidget(renderAttemptsHtmlPage()));
});

// Dedicated Unified My Favorites Page (/favorites) — 题目 · 课程 · 资讯
app.get('/favorites', (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(withSupportWidget(renderFavoritesHtmlPage()));
});

// Dedicated Real 5-Question Trial Practice Page (/practice/trial)
app.get('/practice/trial', (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(withSupportWidget(renderPracticeTrialHtmlPage()));
});

// Dedicated Personal Center Page (/profile, /me, /account, /user/center)
app.get(['/profile', '/me', '/account', '/user/center'], (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(withSupportWidget(renderProfileHtmlPage()));
});

// Dedicated Structured Personal Resume Page (/resume-optimization, /resume, /v2/resume, /profile/resume)
app.get(['/resume-optimization', '/resume', '/v2/resume', '/profile/resume'], (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(withSupportWidget(renderResumeHtmlPage()));
});

// Direct /redeem shortcut opens Personal Center Card-Key Redemption tab
app.get('/redeem', (req, res) => {
  return res.redirect('/profile?tab=redeem');
});

// Dedicated Admin News Management Console (/admin/news) — kept separate from public user homepage
app.get('/admin/news', (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(renderNewsAdminHtmlPage());
});

// Dedicated News Archive (/news) and Standalone News Detail Page (/news/:id)
app.get('/news', (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(withSupportWidget(renderNewsListHtmlPage()));
});

app.get('/news/:id', (req, res) => {
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-cache');
  return res.send(withSupportWidget(renderNewsDetailHtmlPage(req.params.id)));
});

// Aggregated Company-Card Job Showcase API (/api/jobs/cards) for /jobs & /v2/jobs 4-column card grid
const jobCardsCache = new Map();

function computeMatchScore(companyName, companyType, count) {
  let h = 0;
  const s = String(companyName || '') + '|' + String(companyType || '');
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) % 10000;
  }
  const pool = [100, 100, 100, 99, 98, 97, 96];
  if (count >= 3 || /国家电网|银行|烟草|移动|石油|央企|国企|外企/.test(s)) return 100;
  return pool[h % pool.length];
}

app.get('/api/jobs/cards', async (req, res) => {
  try {
    const reqPage = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const cardLimit = Math.min(24, Math.max(8, parseInt(String(req.query.limit || '12'), 10) || 12));

    // Preserve all upstream job filter parameters cleanly
    const filterParams = new URLSearchParams();
    for (const [k, v] of Object.entries(req.query || {})) {
      if (k === 'page' || k === 'limit' || k === 'size' || k === 'pageSize') continue;
      if (Array.isArray(v)) {
        v.forEach((val) => filterParams.append(k, String(val)));
      } else if (v !== undefined && v !== null && String(v).trim() !== '') {
        filterParams.set(k, String(v));
      }
    }

    const cacheKey = `${filterParams.toString()}::p=${reqPage}::l=${cardLimit}`;
    const cached = jobCardsCache.get(cacheKey);
    if (cached && Date.now() - cached.ts < 90000) {
      res.setHeader('cache-control', 'no-cache');
      return res.json(cached.payload);
    }

    // Pull upstream /api/jobs batches so each page of cards shows diverse, real companies
    const startUpstreamPage = (reqPage - 1) * 3 + 1;
    const companyMap = new Map();
    let totalPositions = 0;
    let totalUpstreamPages = 1;

    const batchPages = [startUpstreamPage, startUpstreamPage + 1, startUpstreamPage + 2, startUpstreamPage + 3];
    const results = await Promise.all(
      batchPages.map(async (pNum) => {
        const qp = new URLSearchParams(filterParams.toString());
        qp.set('page', String(pNum));
        qp.set('size', '50');
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        try {
          const r = await fetch(`${UPSTREAM}/api/jobs?${qp.toString()}`, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              referer: UPSTREAM,
            },
            signal: controller.signal,
          });
          if (!r.ok) return null;
          return await r.json();
        } catch (e) {
          return null;
        } finally {
          clearTimeout(timer);
        }
      })
    );

    for (const resp of results) {
      if (!resp || !resp.data || !Array.isArray(resp.data.items)) continue;
      if (resp.data.total && resp.data.total > totalPositions) {
        totalPositions = resp.data.total;
      }
      if (resp.data.totalPages && resp.data.totalPages > totalUpstreamPages) {
        totalUpstreamPages = resp.data.totalPages;
      }
      for (const item of resp.data.items) {
        const cName = String(item.companyName || item.company || '').trim();
        if (!cName) continue;
        if (!companyMap.has(cName)) {
          companyMap.set(cName, {
            id: item.id || `co-${companyMap.size}`,
            companyName: cName,
            companyType: item.companyType || '企业',
            industry: item.industry || '',
            locations: [],
            graduationYears: [],
            majors: [],
            qualifications: [],
            applyStartDate: item.applyStartDate || null,
            applyEndDate: item.applyEndDate || null,
            updatedAt: item.updatedAt || null,
            positions: [],
          });
        }
        const card = companyMap.get(cName);
        if (Array.isArray(item.locations)) {
          for (const loc of item.locations) {
            if (loc && !card.locations.includes(loc)) card.locations.push(loc);
          }
        }
        if (Array.isArray(item.graduationYears)) {
          for (const gy of item.graduationYears) {
            if (gy && !card.graduationYears.includes(gy)) card.graduationYears.push(gy);
          }
        }
        if (Array.isArray(item.majors)) {
          for (const mj of item.majors) {
            if (mj && !card.majors.includes(mj)) card.majors.push(mj);
          }
        }
        if (Array.isArray(item.qualifications)) {
          for (const qf of item.qualifications) {
            if (qf && !card.qualifications.includes(qf)) card.qualifications.push(qf);
          }
        }
        if (item.jobName && !card.positions.some((p) => p.jobName === item.jobName)) {
          card.positions.push({
            id: item.id,
            jobName: item.jobName,
            jobType: item.jobType || '校招',
            locations: Array.isArray(item.locations) ? item.locations : [],
            majors: Array.isArray(item.majors) ? item.majors : [],
            applyEndDate: item.applyEndDate || null,
          });
        }
      }
    }

    const cards = Array.from(companyMap.values())
      .slice(0, cardLimit)
      .map((card) => ({
        ...card,
        matchScore: computeMatchScore(card.companyName, card.companyType, card.positions.length),
      }));

    const payload = {
      ok: true,
      data: {
        items: cards,
        totalPositions: totalPositions || cards.reduce((s, c) => s + c.positions.length, 0),
        page: reqPage,
        totalPages: Math.max(1, Math.ceil(totalUpstreamPages / 3)),
      },
    };

    if (cards.length > 0) {
      jobCardsCache.set(cacheKey, { ts: Date.now(), payload });
      if (jobCardsCache.size > 60) {
        const firstKey = jobCardsCache.keys().next().value;
        jobCardsCache.delete(firstKey);
      }
    }

    res.setHeader('cache-control', 'no-cache');
    return res.json(payload);
  } catch (err) {
    return res.json({
      ok: true,
      data: { items: [], totalPositions: 0, page: 1, totalPages: 1 },
    });
  }
});

// 3. Next.js image optimization endpoint with local Lake Teal hero & public asset fallback
app.get('/_next/image', (req, res, next) => {
  const imageUrl = req.query.url;
  if (typeof imageUrl === 'string') {
    const decodedUrl = decodeURIComponent(imageUrl);
    if (TEAL_HERO_OVERRIDES[decodedUrl] && fs.existsSync(TEAL_HERO_OVERRIDES[decodedUrl])) {
      res.setHeader('content-type', 'image/jpeg');
      res.setHeader('cache-control', 'no-cache');
      return res.sendFile(TEAL_HERO_OVERRIDES[decodedUrl]);
    }
    if (decodedUrl.startsWith('/')) {
      const localFile = path.join(__dirname, 'public', decodedUrl);
      if (fs.existsSync(localFile)) {
        return res.sendFile(localFile);
      }
    }
  }
  return proxyRequest(req, res);
});

// 4. Generic Proxy to Upstream
async function proxyRequest(req, res, fallbackHtmlPath) {
  try {
    const upstreamUrl = `${UPSTREAM}${req.originalUrl}`;
    const headers = { ...req.headers };
    delete headers.host;
    delete headers['content-length'];
    delete headers['connection'];
    delete headers['keep-alive'];
    delete headers['accept-encoding'];
    headers.referer = UPSTREAM;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    let forwardBody;
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.body !== undefined) {
      if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
        forwardBody = req.body;
      } else {
        forwardBody = JSON.stringify(req.body);
      }
    }

    const response = await fetch(upstreamUrl, {
      method: req.method,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        ...headers,
      },
      body: forwardBody,
      signal: controller.signal,
    }).finally(() => clearTimeout(timeout));

    const contentType = response.headers.get('content-type') || '';
    const buffer = Buffer.from(await response.arrayBuffer());
    const rscReq = isRscRequest(req);

    // Never return an upstream HTML document (e.g. "<!doctype html>") to a JSON /api/* caller
    if (req.path.startsWith('/api/') && !req.path.startsWith('/api/viewer/proxy')) {
      const headSample = buffer.slice(0, 64).toString('utf8').trimStart().toLowerCase();
      const looksHtml =
        contentType.includes('text/html') ||
        headSample.startsWith('<!doctype') ||
        headSample.startsWith('<html');
      if (looksHtml || !response.ok) {
        res.setHeader('content-type', 'application/json; charset=utf-8');
        res.setHeader('cache-control', 'no-store');
        return res.status(200).json({});
      }
    }

    // Never return an HTML page for a JavaScript asset request (prevents "Unexpected token '<'")
    if (req.path.endsWith('.js') || req.path.endsWith('.mjs')) {
      const headSample = buffer.slice(0, 64).toString('utf8').trimStart().toLowerCase();
      const looksHtml =
        contentType.includes('text/html') ||
        headSample.startsWith('<!doctype') ||
        headSample.startsWith('<html');
      if (looksHtml || !response.ok) {
        res.setHeader('content-type', 'application/javascript; charset=utf-8');
        res.setHeader('cache-control', 'no-store');
        return res.status(404).send('/* script unavailable */');
      }
    }

    res.status(response.status);
    if (contentType) res.setHeader('content-type', contentType);
    const cacheControl = response.headers.get('cache-control');
    if (cacheControl) res.setHeader('cache-control', cacheControl);
    const vary = response.headers.get('vary');
    if (vary) res.setHeader('vary', vary);

    // Cache static chunk or fresh page HTML if successful
    if (response.status === 200 && req.method === 'GET' && !rscReq) {
      if (
        req.path.startsWith('/_next/static/') ||
        req.path.startsWith('/hero/') ||
        req.path.startsWith('/tabbar/') ||
        req.path.startsWith('/home/')
      ) {
        let decodedPath = req.path;
        try {
          decodedPath = decodeURIComponent(req.path);
        } catch (e) {
          decodedPath = req.path;
        }
        if (!decodedPath.includes('..')) {
          const localPath = path.join(__dirname, 'public', decodedPath);
          fs.mkdirSync(path.dirname(localPath), { recursive: true });
          fs.writeFileSync(localPath, buffer);
        }
      } else if (contentType && contentType.includes('text/html') && !req.originalUrl.includes('?')) {
        const cleanPath = req.path.replace(/^\/|\/$/g, '');
        const localPagePath = cleanPath
          ? path.join(__dirname, 'pages-html', `${cleanPath}.html`)
          : path.join(__dirname, 'pages-html', 'index.html');
        fs.mkdirSync(path.dirname(localPagePath), { recursive: true });
        fs.writeFileSync(localPagePath, buffer);
      }
    }

    const isHtmlResponse =
      contentType && contentType.includes('text/html') && !rscReq;

    if (isHtmlResponse) {
      res.setHeader('cache-control', 'no-cache');
      return res.send(injectMotionAssets(buffer.toString('utf8')));
    }

    res.send(buffer);
  } catch (err) {
    if (fallbackHtmlPath && sendHtml(res, fallbackHtmlPath, { allowStale: true })) {
      return;
    }
    if (req.path.startsWith('/api/')) {
      res.setHeader('content-type', 'application/json');
      return res.status(200).json({});
    }
    if (
      req.path.endsWith('.webp') ||
      req.path.endsWith('.png') ||
      req.path.endsWith('.jpg') ||
      req.path.endsWith('.svg') ||
      req.path.startsWith('/_next/image')
    ) {
      res.setHeader('content-type', 'image/png');
      return res.status(200).send(TRANSPARENT_PNG);
    }
    res.status(404).send('Resource not found');
  }
}

// Next.js static chunks, viewer proxies, and home paths
app.get(['/_next/static/*', '/api/viewer/proxy*', '/home/*'], (req, res) => proxyRequest(req, res));

// API routes fallback
app.all('/api/*', (req, res) => proxyRequest(req, res));

// 5. Banks route: /banks or /banks/:slug
app.get('/banks/:slug', (req, res) => {
  if (isRscRequest(req)) {
    return proxyRequest(req, res);
  }
  const slug = req.params.slug;
  const directPath = path.join(__dirname, 'pages-html', 'banks', `${slug}.html`);
  if (sendHtml(res, directPath)) return;

  const bankPath = path.join(__dirname, 'pages-html', 'banks', `bank-${slug}.html`);
  if (sendHtml(res, bankPath)) return;

  const refPath = path.join(__dirname, 'pages-html', 'banks', `ref-${slug}.html`);
  if (sendHtml(res, refPath)) return;

  const fallback = fs.existsSync(directPath)
    ? directPath
    : fs.existsSync(bankPath)
      ? bankPath
      : fs.existsSync(refPath)
        ? refPath
        : null;

  return proxyRequest(req, res, fallback);
});

app.get('/banks', (req, res) => {
  if (isRscRequest(req)) {
    return proxyRequest(req, res);
  }
  const catPath = path.join(__dirname, 'pages-html', 'categories.html');
  if (sendHtml(res, catPath)) return;
  return proxyRequest(req, res, catPath);
});

// 6. Root page
app.get('/', (req, res) => {
  if (isRscRequest(req)) {
    return proxyRequest(req, res);
  }
  const indexPath = path.join(__dirname, 'pages-html', 'index.html');
  if (sendHtml(res, indexPath)) return;
  return proxyRequest(req, res, indexPath);
});

// 7. Generic page handler
app.get('*', (req, res, next) => {
  // Never serve HTML for missing static JS/CSS/map/font files (prevents SyntaxError: Unexpected token '<')
  if (/\.(js|mjs|cjs|map)$/i.test(req.path)) {
    res.setHeader('content-type', 'application/javascript; charset=utf-8');
    res.setHeader('cache-control', 'no-store');
    return res.status(404).send('/* asset not found */');
  }
  if (/\.css$/i.test(req.path)) {
    res.setHeader('content-type', 'text/css; charset=utf-8');
    res.setHeader('cache-control', 'no-store');
    return res.status(404).send('/* stylesheet not found */');
  }

  if (isRscRequest(req)) {
    return proxyRequest(req, res);
  }

  const cleanPath = req.path.replace(/^\/|\/$/g, '');
  if (!cleanPath) return next();

  // 1) Try pages-html/{path}.html (only if it matches current build)
  const pagePath = path.join(__dirname, 'pages-html', `${cleanPath}.html`);
  if (sendHtml(res, pagePath)) return;

  // 2) Try pages-html/{path}/index.html
  const nestedPath = path.join(__dirname, 'pages-html', cleanPath, 'index.html');
  if (sendHtml(res, nestedPath)) return;

  // 3) Try pages-html/categories/{path}.html
  const catPath = path.join(__dirname, 'pages-html', 'categories', `${cleanPath}.html`);
  if (sendHtml(res, catPath)) return;

  const fallback = fs.existsSync(pagePath)
    ? pagePath
    : fs.existsSync(nestedPath)
      ? nestedPath
      : fs.existsSync(catPath)
        ? catPath
        : null;

  // 4) Fetch fresh HTML from upstream live site (fallback to local only if offline)
  return proxyRequest(req, res, fallback);
});

// Global Express error handler: ensure /api/* NEVER receives Express's default HTML error page
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (req.path && req.path.startsWith('/api/')) {
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('cache-control', 'no-store');
    if (req.path === '/api/auth/session') {
      return res.status(200).json(DEFAULT_SESSION);
    }
    return res.status(err && err.status ? err.status : 400).json({
      ok: false,
      error: '请求格式无效，请重试。',
    });
  }
  return res.status(500).send('Internal Server Error');
});

// Start server
app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
