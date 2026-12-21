import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../tests/fixtures/', import.meta.url);
export function startFixtures(port = 8765, overrides = new Map()) {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://127.0.0.1').pathname;
    // No proxy, filesystem path input, directory listing or request logging.
    const name = path === '/bounded' ? 'bounded.html' : path === '/bounded.js' ? 'bounded.js' : path === '/' || path === '/private' ? 'index.html' : path === '/exposure' ? 'exposure.html' : path === '/exposure.js' ? 'exposure.js' : path === '/fixture.js' ? 'fixture.js' : /^\/images\/[a-z]+\.(png|jpg)$/.test(path) ? path.slice(1) : null;
    if (!name) { res.writeHead(404); res.end(); return; }
    try {
      let data = await readFile(new URL(name, root));
      // Test-process-owned injection only; no HTTP mutation endpoint.
      if (overrides.has(path)) data = overrides.get(path);
      if (name === 'exposure.html') {
        const query = new URL(req.url, 'http://127.0.0.1').searchParams;
        const lazy = query.get('lazy') === '1';
        // Fixed alternatives only: exercise parser-created and genuinely lazy images.
        data = Buffer.from(data.toString().replace('{{STAGE_STYLE}}', lazy ? 'margin-top:2400px' : '')
          .replace('{{IMAGE}}', `<img id="probe" width="256" height="192" ${lazy ? 'loading="lazy"' : ''} src="/images/${query.get('blue') === '1' ? 'allow' : 'restricted'}.png">`));
      }
      res.writeHead(200, { 'Content-Type': name.endsWith('.png') ? 'image/png' : name.endsWith('.jpg') ? 'image/jpeg' : name.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8', 'Content-Length': data.length, 'Cache-Control': name.startsWith('images/') ? 'public, max-age=3600' : 'no-store', 'X-Content-Type-Options': 'nosniff' });
      res.end(data);
    } catch { res.writeHead(404); res.end(); }
  });
  return new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', () => resolve(server)); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await startFixtures(); console.log('Harmless fixture lab: http://127.0.0.1:8765 (Ctrl+C to stop)');
}
