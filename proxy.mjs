
import https from 'node:https';
import fs from 'node:fs';
import httpProxy from 'http-proxy';

const { createProxyServer } = httpProxy;

const HOST = '0.0.0.0';
const PORT = 3443;

const targets = {
  frontend: 'http://127.0.0.1:3000',
  backend: 'http://127.0.0.1:8000',
  minio: 'http://127.0.0.1:9000',
};

const proxy = createProxyServer({
  changeOrigin: true,
  xfwd: true,
  ws: true,
});

function sendToTarget(req, res, target) {
  proxy.web(req, res, { target });
}

function isBackendPath(path) {
  return (
    path === '/api' ||
    path.startsWith('/api/') ||
    path === '/static' ||
    path.startsWith('/static/') ||
    path === '/docs' ||
    path.startsWith('/docs/') ||
    path === '/redoc' ||
    path.startsWith('/redoc/') ||
    path === '/openapi.json'
  );
}

const server = https.createServer(
  {
    key: fs.readFileSync('./certs/localhost+2-key.pem'),
    cert: fs.readFileSync('./certs/localhost+2.pem'),
  },
  (req, res) => {
    const pathname = new URL(req.url, 'https://localhost').pathname;

    if (isBackendPath(pathname)) {
      sendToTarget(req, res, targets.backend);
      return;
    }

    if (pathname === '/s3' || pathname.startsWith('/s3/')) {
      req.url = req.url.replace(/^\/s3(?=\/|$)/, '') || '/';
      sendToTarget(req, res, targets.minio);
      return;
    }

    sendToTarget(req, res, targets.frontend);
  },
);

proxy.on('error', (error, req, res) => {
  console.error('Ошибка reverse proxy:', error.message);

  if (res && !res.headersSent) {
    res.writeHead(502, {
      'Content-Type': 'text/plain; charset=utf-8',
    });
    res.end('Reverse proxy: целевой сервер недоступен');
  } else if (res) {
    res.destroy();
  }
});

server.on('upgrade', (req, socket, head) => {
  proxy.ws(req, socket, head, {
    target: targets.frontend,
  });
});

server.listen(PORT, HOST, () => {
  console.log('HTTPS reverse proxy запущен');
  console.log(`Приложение: https://localhost:${PORT}`);
  console.log(`Телефон: https://192.168.1.127:${PORT}`);
  console.log(`FastAPI: ${targets.backend}`);
  console.log(`MinIO: ${targets.minio}`);
  console.log(`Vite: ${targets.frontend}`);
});
