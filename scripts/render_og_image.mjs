#!/usr/bin/env node
// Renders the 1200x630 Open Graph / Twitter image for /shopify-va and writes it, as base64, into
// connector/src/public-ui/og-image.ts. Flat background (the page ground token), no gradients, glow or blur.
// Fonts are the repo's own woff2 files; colours are the dark tokens from connector/src/public-ui/styles.ts.
// Usage: node scripts/render_og_image.mjs [--png out.png]   (needs Playwright with chromium installed)
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const uiDir = join(root, 'connector', 'src', 'public-ui');
const target = join(uiDir, 'og-image.ts');

const font = (file) => `url(data:font/woff2;base64,${readFileSync(join(uiDir, 'fonts', file)).toString('base64')}) format('woff2')`;
const c = { ground: '#15191a', surface: '#1d2223', line: '#343c3d', ink: '#eff2f0', muted: '#b2bbb6', accent: '#62c597' };

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Schibsted Grotesk';font-weight:400 900;src:${font('schibsted-grotesk-latin-wght-normal.woff2')}}
@font-face{font-family:'IBM Plex Sans';font-weight:400;src:${font('ibm-plex-sans-latin-400-normal.woff2')}}
@font-face{font-family:'IBM Plex Sans';font-weight:600;src:${font('ibm-plex-sans-latin-600-normal.woff2')}}
@font-face{font-family:'IBM Plex Mono';font-weight:400;src:${font('ibm-plex-mono-latin-400-normal.woff2')}}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px;background:${c.ground};color:${c.ink};overflow:hidden}
.p{position:absolute;left:72px;right:72px}
.rule{height:1px;background:${c.line}}
.brand{top:55px;font:600 22px 'Schibsted Grotesk';color:${c.ink}}
.url{top:54px;text-align:right;font:400 21px 'IBM Plex Mono';color:${c.accent}}
.r1{top:106px}.r2{top:491px}
h1{top:214px;font:800 66px/1 'Schibsted Grotesk';letter-spacing:-1.5px;color:${c.ink}}
.sub{top:313px;width:900px;font:400 24px/38px 'IBM Plex Sans';color:${c.muted}}
.sub b{font-weight:600;color:${c.ink}}
.cmd{top:518px;left:72px;right:auto;width:676px;height:54px;border:1px solid ${c.line};border-radius:6px;background:${c.surface};padding:0 24px;display:flex;align-items:center;font:400 18px 'IBM Plex Mono';white-space:nowrap;color:${c.ink}}
.cmd i{font-style:normal;color:${c.accent};margin-right:14px}
.free{top:534px;text-align:right;font:400 20px 'IBM Plex Sans';color:${c.muted}}
.free b{font-weight:600;color:${c.ink}}
</style></head><body>
<div class="p brand">Marketing Skills</div><div class="p url">mktskills.com/shopify-va</div>
<div class="p rule r1"></div>
<h1 class="p">Shopify skills for AI agents.</h1>
<p class="p sub"><b>19 free, tested Shopify playbooks</b> for listings, catalog ops, orders, chargebacks, support, ads, Flow, and themes.</p>
<div class="p rule r2"></div>
<div class="p cmd"><i>$</i>npx skills add vinceservidad/Shopify-Expert-AI-Skills</div>
<div class="p free"><b>Free &amp; MIT</b> · No login required</div>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
  const out = process.argv.indexOf('--png');
  if (out > -1) writeFileSync(process.argv[out + 1], png);

  const src = readFileSync(target, 'utf8');
  const tail = src.slice(src.indexOf('let cachedBytes'));
  const head = `/** 1200x630 Open Graph & Twitter Card image for /shopify-va: flat page-ground background (no gradient), repo fonts,
 *  accent and ink tokens from styles.ts. Generated; do not edit by hand. Regenerate with \`node scripts/render_og_image.mjs\`. */
export const OG_IMAGE_BASE64 = '${png.toString('base64')}';
`;
  writeFileSync(target, head + tail);
  console.log(`og-image.ts updated: PNG ${png.length} bytes`);
} finally {
  await browser.close();
}
