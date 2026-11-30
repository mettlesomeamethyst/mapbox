import express from 'express';
import basicAuth from 'express-basic-auth';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 10000;
const username = process.env.APP_USER;
const password = process.env.APP_PASSWORD;

if (!username || !password) {
  console.error('APP_USER and APP_PASSWORD must be set. Refusing to start without access protection.');
  process.exit(1);
}

app.disable('x-powered-by');

// Render's health checker must be able to access this endpoint without credentials.
app.get('/healthz', (_req, res) => {
  res.status(200).type('text/plain').send('ok');
});

// All application routes remain password-protected.
app.use(basicAuth({
  users: { [username]: password },
  challenge: true,
  realm: 'Mapbox Vector Exporter',
  unauthorizedResponse: 'Authentication required.'
}));

app.use(express.static(path.join(__dirname, 'dist'), {
  index: 'index.html',
  etag: true,
  maxAge: '1h'
}));

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, '0.0.0.0', () => {
  console.log(`Mapbox Vector Exporter listening on ${port}`);
});
