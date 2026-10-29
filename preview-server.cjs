const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = __dirname;
const port = Number(process.env.QY_PREVIEW_PORT || 51996);
const assetTypes = new Map(fs.readFileSync(path.join(root, 'asset-records.jsonl'), 'utf8').trim().split(/\r?\n/).filter(Boolean).map((line) => {
  const record = JSON.parse(line);
  return [record.path, record.contentType];
}));

function localFile(url, assets) {
  const parsed = new URL(url, 'http://localhost');
  let name = decodeURIComponent(parsed.pathname).replace(/^\/+/, '').replace(/[<>:"\\|?*]/g, '_');
  if (!name || name.endsWith('/')) name += assets ? 'index.html' : 'index';
  if (parsed.search) {
    const hash = crypto.createHash('sha1').update(parsed.search).digest('hex').slice(0, 10);
    if (assets) {
      const ext = path.extname(name);
      name = `${ext ? name.slice(0, -ext.length) : name}__q_${hash}${ext || '.bin'}`;
    } else name += `__q_${hash}`;
  }
  if (!assets) name += '.html';
  const base = path.join(root, assets ? 'site-assets' : 'pages-html');
  const file = path.resolve(base, name);
  const relative = path.relative(base, file);
  return relative.startsWith('..') || path.isAbsolute(relative) ? null : file;
}

const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff' };
http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (pathname === '/__preview_index') {
    const links = ['/', '/categories', '/practice/random', '/jobs', '/pricing', '/about', '/contact'];
    response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>青云求职本地预览</title><style>body{font:16px system-ui;margin:24px}li{margin:10px 0}</style><h1>青云求职本地预览</h1><ul>${links.map((link) => `<li><a href="${link}">${link}</a></li>`).join('')}</ul></html>`);
    return;
  }
  const assets = pathname.startsWith('/_next/') || /\.(css|js|mjs|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|otf|json|webmanifest|txt|xml)$/i.test(pathname);
  const file = localFile(request.url, assets);
  if (!file || !fs.existsSync(file)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found in local crawl');
    return;
  }
  const relative = path.relative(root, file).replaceAll('\\', '/');
  response.writeHead(200, { 'Content-Type': assetTypes.get(relative) || mime[path.extname(file).toLowerCase()] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`Preview: http://127.0.0.1:${port}/__preview_index`));
