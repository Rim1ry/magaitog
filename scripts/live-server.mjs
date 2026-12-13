import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT || 4173);

const ROOT_DIR = import.meta.dirname
  ? path.resolve(import.meta.dirname, '..')
  : process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const INDEX_PATH = path.join(DIST_DIR, 'index.html');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
};

const ASSET_EXTENSIONS = new Set(Object.keys(MIME_TYPES).concat(['.map']));

function sendResponse(res, statusCode, contentType, body, isHead = false) {
  res.writeHead(statusCode, {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  });
  if (isHead) {
    res.end();
    return;
  }
  res.end(body);
}

function sendFile(res, filePath, isHead = false) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendResponse(res, 500, 'text/plain; charset=utf-8', 'Internal Server Error\n', isHead);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    sendResponse(res, 200, contentType, data, isHead);
  });
}

function serveIndex(res, isHead = false) {
  fs.stat(INDEX_PATH, (err, stat) => {
    if (err || !stat.isFile()) {
      sendResponse(
        res,
        503,
        'text/plain; charset=utf-8',
        'Build output not found (dist/index.html is missing). Run "npm run build:web" first.\n',
        isHead
      );
      return;
    }
    sendFile(res, INDEX_PATH, isHead);
  });
}

function isSafePath(decodedPath) {
  if (decodedPath.includes('\0') || decodedPath.includes('\\')) {
    return false;
  }
  const segments = decodedPath.split('/');
  return !segments.includes('..');
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    sendResponse(res, 405, 'text/plain; charset=utf-8', 'Method Not Allowed\n');
    return;
  }
  const isHead = method === 'HEAD';

  const rawUrl = req.url || '/';
  const pathname = rawUrl.split('?')[0].split('#')[0];

  if (pathname === '/health') {
    sendResponse(
      res,
      200,
      'application/json; charset=utf-8',
      JSON.stringify({ status: 'ok' }),
      isHead
    );
    return;
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    sendResponse(res, 400, 'text/plain; charset=utf-8', 'Bad Request\n', isHead);
    return;
  }

  if (!isSafePath(decodedPath)) {
    sendResponse(res, 403, 'text/plain; charset=utf-8', 'Forbidden\n', isHead);
    return;
  }

  const relativePath = decodedPath.replace(/^\/+/, '');
  const targetPath = path.resolve(DIST_DIR, relativePath);
  const distPrefix = DIST_DIR.endsWith(path.sep) ? DIST_DIR : `${DIST_DIR}${path.sep}`;

  if (targetPath !== DIST_DIR && !targetPath.startsWith(distPrefix)) {
    sendResponse(res, 403, 'text/plain; charset=utf-8', 'Forbidden\n', isHead);
    return;
  }

  fs.stat(targetPath, (err, stat) => {
    if (!err && stat.isFile()) {
      sendFile(res, targetPath, isHead);
      return;
    }

    if (!err && stat.isDirectory()) {
      const dirIndex = path.join(targetPath, 'index.html');
      fs.stat(dirIndex, (dirErr, dirStat) => {
        if (!dirErr && dirStat.isFile()) {
          sendFile(res, dirIndex, isHead);
          return;
        }
        serveIndex(res, isHead);
      });
      return;
    }

    const ext = path.extname(decodedPath).toLowerCase();
    const isAssetPath =
      decodedPath.startsWith('/_expo/') ||
      decodedPath.startsWith('/assets/') ||
      (ext !== '' && ASSET_EXTENSIONS.has(ext));

    if (isAssetPath) {
      sendResponse(res, 404, 'text/plain; charset=utf-8', 'Not Found\n', isHead);
      return;
    }

    serveIndex(res, isHead);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`Live server listening at http://localhost:${PORT}`);
});
