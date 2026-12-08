// Headless-only harness: serves Fitness-git files through Playwright routing.
// No server, no visible window, audio muted, all outside requests aborted.
const path = require('path'), fs = require('fs');
const pw = require(process.env.HOME + '/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const ROOT = process.env.FIT_ROOT || (process.env.HOME + '/Documents/Fitness-git');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.csv': 'text/csv', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.ico': 'image/x-icon' };
exports.open = async () => {
  const wk = process.env.ENGINE === 'wk';
  const browser = wk ? await pw.webkit.launch({ headless: true }) : await pw.chromium.launch({ headless: true, args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: !wk, deviceScaleFactor: 2, serviceWorkers: 'block' });
  await ctx.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.host !== 'fit.test') return route.abort();
    let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, contentType: types[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto('http://fit.test/index.html');
  await page.waitForTimeout(1500);
  return { browser, page, errors };
};
