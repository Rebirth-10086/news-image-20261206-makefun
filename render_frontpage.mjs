// Renders frontpage.html (1024x1024 CSS) to a 2048x2048 PNG for downscaling.
// Usage: node render_frontpage.mjs [out.png]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire('/home/hatch/workspace/skill-installs/pptr/package.json');
const puppeteer = require('puppeteer');

const dir = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || join(dir, '..', 'frontpage-2048.png');

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--force-device-scale-factor=2'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1024, height: 1024, deviceScaleFactor: 2 });
await page.goto('file://' + join(dir, 'frontpage.html'), { waitUntil: 'networkidle0' });
const metrics = await page.evaluate(() => ({
  scrollH: document.documentElement.scrollHeight,
  scrollW: document.documentElement.scrollWidth,
}));
console.log('page size:', metrics);
await page.screenshot({ path: out, type: 'png' });
await browser.close();
console.log('wrote', out);
