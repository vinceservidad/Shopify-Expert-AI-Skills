import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publicContent } from '../src/public-routes.js';

const config = { publicUrl: 'https://shopify-mcp.mktskills.com', basePath: '/shopify-va', launchStage: 'candidate' as const };

test('the hero animation is served from the guide origin as JavaScript', () => {
  for (const path of ['/shopify-va/assets/hero.js', '/assets/hero.js']) {
    const content = publicContent(path, config);
    assert.ok(content && typeof content.body === 'string', path);
    assert.equal(content.contentType, 'text/javascript; charset=utf-8');
    assert.match(content.body, /data-hero-canvas/);
    assert.match(content.body, /prefers-reduced-motion/);
  }
});

test('the product page loads the hero script by URL and marks the canvas decorative', () => {
  const html = publicContent('/shopify-va', config)!.body as string;
  assert.match(html, /<script src="\/shopify-va\/assets\/hero\.js\?v=[0-9a-f]{8}" defer><\/script>/);
  assert.match(html, /<canvas class="hero-canvas" data-hero-canvas aria-hidden="true"><\/canvas>/);
});

test('public pages stay inside the CSP: no executable inline scripts, handlers, or style attributes', () => {
  for (const path of ['/shopify-va', '/shopify-va/setup', '/shopify-va/privacy']) {
    const html = publicContent(path, config)!.body as string;
    for (const tag of html.match(/<script\b[^>]*>/g) ?? []) {
      if (/type="application\/ld\+json"/.test(tag)) continue;
      assert.match(tag, /\ssrc="/, `${path}: executable inline script ${tag}`);
    }
    assert.doesNotMatch(html, /\sstyle="/, `${path}: inline style attribute`);
    assert.doesNotMatch(html, /\son[a-z]+="/, `${path}: inline event handler`);
    assert.doesNotMatch(html, /<style\b/, `${path}: inline style element`);
  }
});

test('the hero animation draws no price-tag or checkmark icons and keeps lines clear of the setup hint', () => {
  const body = publicContent('/shopify-va/assets/hero.js', config)!.body as string;
  assert.doesNotMatch(body, /makeTag|drawTag|tagPath|checkAt|\.checked/);
  const waves = [...body.matchAll(/wave\(t, (\.\d+),/g)].map(match => Number(match[1]));
  assert.ok(waves.length > 0, 'waves stay in the hero');
  // Wave positions are fractions of the gap between the header and the headline, so they never reach the hint text.
  assert.match(body, /bar\.getBoundingClientRect\(\)\.bottom/);
  assert.match(body, /h1\.getBoundingClientRect\(\)\.top/);
  for (const y of waves) assert.ok(y > 0 && y < 1, `wave at ${y} must sit inside the header-to-headline band`);
});

test('headings balance their line breaks and the setup steps use plain ordinals, not 01-style markers', () => {
  const css = publicContent('/shopify-va/assets/public.css', config)!.body as string;
  assert.match(css, /\.hero-h1\{text-wrap:balance;/);
  assert.match(css, /h1,h2\{text-wrap:balance\}/);
  const before = css.match(/\.quick-setup>li::before\{[^}]*\}/)![0];
  assert.match(before, /content:counter\(qs\) '\.'/);
  assert.doesNotMatch(before, /border|width:28px/);
  assert.match(css, /\.copy-btn-text\{[^}]*border:0;[^}]*background:transparent;[^}]*color:var\(--accent\)/);
});

test('the hero is a left-aligned split: copy, connector tabs and setup links left, the paste-and-return example right', () => {
  const html = publicContent('/shopify-va', config)!.body as string;
  const hero = html.match(/<section class="hero stage">[\s\S]*?<\/section>/)![0];
  const main = hero.indexOf('class="hero-main"'), aside = hero.indexOf('class="hero-aside"');
  assert.ok(main > 0 && aside > main, 'main column, then aside');
  const left = hero.slice(main, aside), right = hero.slice(aside);
  for (const part of ['class="hero-h1"', 'class="hero-sub"', 'class="workbench" id="install"', 'class="wb-note"', 'class="wb-links"']) assert.ok(left.includes(part), part);
  assert.ok(right.includes('id="examples"') && right.includes('data-tabs="examples"'), 'the example tabs moved into the hero');
  for (const tab of ['Messy CSV', 'Chargeback', 'New listing']) assert.ok(right.includes(`<span data-tab>${tab}</span></label>`), tab);
  assert.equal((html.match(/id="examples"/g) ?? []).length, 1, 'the old examples section is gone');
  assert.ok(!html.includes('<section id="examples"'));
  const css = publicContent('/shopify-va/assets/public.css', config)!.body as string;
  assert.match(css, /\.hero-grid\{display:grid;grid-template-columns:minmax\(0,1fr\);[^}]*text-align:left\}/);
  assert.match(css, /@media\(min-width:1024px\)\{\s*\.hero-grid\{grid-template-columns:minmax\(0,7fr\) minmax\(0,5fr\);/);
  assert.match(css, /@media\(min-width:1024px\)\{[^@]*\.hero-h1\{font-size:clamp\(52px,4\.4vw,64px\)\}/);
  assert.match(css, /\.hero-sub\{[^}]*max-width:var\(--measure\)/);
  assert.doesNotMatch(css, /\.hero-inner|\.hero-h1\{[^}]*text-align:center/);
});
