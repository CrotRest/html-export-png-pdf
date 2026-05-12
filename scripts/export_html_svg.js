#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const DEFAULT_NODE_PATHS = ['/Users/dogurisp/.local/lib/node_modules'];
const NPX_ROOT = '/Users/dogurisp/.npm/_npx';
if (fs.existsSync(NPX_ROOT)) {
  for (const entry of fs.readdirSync(NPX_ROOT)) {
    const candidate = path.join(NPX_ROOT, entry, 'node_modules');
    if (fs.existsSync(candidate)) DEFAULT_NODE_PATHS.unshift(candidate);
  }
}
for (const p of DEFAULT_NODE_PATHS) {
  if (fs.existsSync(p)) {
    process.env.NODE_PATH = process.env.NODE_PATH ? `${p}:${process.env.NODE_PATH}` : p;
  }
}
require('module').Module._initPaths();

const { chromium } = require('playwright');

function arg(name, fallback = null) {
  const i = process.argv.indexOf(name);
  if (i === -1 || i + 1 >= process.argv.length) return fallback;
  return process.argv[i + 1];
}

function requireArg(name) {
  const value = arg(name);
  if (!value) throw new Error(`Missing required argument ${name}`);
  return value;
}

(async () => {
  const htmlPath = requireArg('--html');
  const pngPath = requireArg('--png');
  const pdfPath = requireArg('--pdf');
  const selector = arg('--selector', 'svg');
  const scale = Number(arg('--scale', '4'));
  const viewportWidth = Number(arg('--viewport-width', '1100'));
  const viewportHeight = Number(arg('--viewport-height', '1500'));
  const pad = Number(arg('--pad', '48'));

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: viewportWidth, height: viewportHeight },
    deviceScaleFactor: scale,
  });

  await page.goto(pathToFileURL(path.resolve(htmlPath)).href, { waitUntil: 'networkidle' });
  const target = page.locator(selector);
  await target.waitFor();
  const box = await target.boundingBox();
  if (!box) throw new Error(`Selector not found or has no bounding box: ${selector}`);

  await target.screenshot({ path: pngPath });

  const pageWidthPx = Math.ceil(box.width + pad);
  const pageHeightPx = Math.ceil(box.height + pad);

  await page.pdf({
    path: pdfPath,
    printBackground: true,
    width: `${pageWidthPx}px`,
    height: `${pageHeightPx}px`,
    margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
    preferCSSPageSize: false,
  });

  await browser.close();
})();
