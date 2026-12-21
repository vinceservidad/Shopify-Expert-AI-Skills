import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FAQ_ITEMS, renderLlmsTxt, skillPagePaths } from '../src/public-pages.js';
import { publicContent } from '../src/public-routes.js';
import { FAVICON_ICO_URL, FAVICON_PNG_URL } from '../src/public-ui/favicon.js';
import { SKILL_CATALOG } from '../src/public-ui/skill-groups.js';

const config = {
  publicUrl: 'https://shopify-mcp.mktskills.com',
  openMcpUrl: 'https://mktskills.com/mcp/shopify-skills',
  basePath: '/shopify-va',
  launchStage: 'candidate' as const,
};

const { skills: SKILL_PATHS, references: REFERENCE_PATHS } = skillPagePaths();
const GUIDE_PATHS = ['/shopify-va', '/shopify-va/setup', '/shopify-va/privacy'];
const DOC_PATHS = [...SKILL_PATHS, ...REFERENCE_PATHS];
const ALL_PATHS = [...GUIDE_PATHS, ...DOC_PATHS];

const CANONICAL_COPY_CHECK = '/shopify-va/skills/shopify-va/references/copy-quality-check';
const canonicalOf = (path: string) => (path.endsWith('/references/copy-quality-check') ? CANONICAL_COPY_CHECK : path);

const html = (path: string) => publicContent(path, config)!.body as string;
const decode = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const extractTitle = (page: string) => decode(/<title>([^<]*)<\/title>/.exec(page)![1]!);
const extractMeta = (page: string, attr: string, name: string) => {
  const match = new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`).exec(page);
  return match ? decode(match[1]!) : '';
};
const extractH1 = (page: string) => decode(/<h1\b[^>]*>([^<]*)<\/h1>/.exec(page)![1]!);
const extractMain = (page: string) => /<main\b[^>]*>([\s\S]*?)<\/main>/.exec(page)![1]!;
const extractGraph = (page: string) => {
  const match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(page)!;
  return (JSON.parse(match[1]!) as { '@graph': Array<Record<string, any>> })['@graph'];
};
const stripToVisible = (markup: string) =>
  decode(
    markup
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  ).replace(/\s+/g, ' ');

/** Guide-authored shell of a doc page (excludes rendered SKILL.md / reference body). */
const guideOnlyHtml = (page: string) =>
  page
    .replace(/<div class="md-body">[\s\S]*?<\/div>\s*<\/section>/, '</section>')
    .replace(/<section id="reference" class="md-body">[\s\S]*?<\/section>/, '');

const HUMANIZER_BUZZWORDS =
  /\b(?:unlock|leverag|elevat|delv|robust|streamlin|supercharg|harness|transformat|crucial|seamless|empower|unleash)\w*|\bgame[\s-]?changer\b/i;
const NOT_X_BUT_Y = /\bit'?s not [^.]{1,60}, it'?s\b/i;
const DASHES = /\u2014|\u2013|&mdash;|&ndash;/;

test('all 131 routes ship unique <=60-char single-Shopify titles and unique 125-155-char clean human meta descriptions', () => {
  assert.equal(ALL_PATHS.length, 131, '3 guide + 19 skills + 109 references = 131 routes');
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const path of ALL_PATHS) {
    const page = html(path);
    const pageTitle = extractTitle(page);
    const description = extractMeta(page, 'name', 'description');

    assert.ok(pageTitle.length <= 60, `${path}: title exceeds 60 chars (${pageTitle.length}): "${pageTitle}"`);
    assert.equal(
      (pageTitle.match(/\bshopify\b/gi) ?? []).length,
      1,
      `${path}: title must contain "Shopify" exactly once: "${pageTitle}"`,
    );
    assert.ok(!titles.has(pageTitle), `${path}: duplicate title "${pageTitle}"`);
    titles.add(pageTitle);

    assert.ok(
      description.length >= 125 && description.length <= 155,
      `${path}: description length ${description.length} outside 125-155: "${description}"`,
    );
    assert.ok(!descriptions.has(description), `${path}: duplicate description "${description}"`);
    descriptions.add(description);

    // Zero truncation, boilerplate, workflow/synthetic/filename/YAML leaks
    assert.doesNotMatch(description, /…|\.\.\./, `${path}: truncated description`);
    assert.doesNotMatch(description, /a reference file of/i, `${path}: boilerplate description`);
    assert.doesNotMatch(description, /Workflow ID:/i, `${path}: Workflow ID leak`);
    assert.doesNotMatch(description, /Synthetic teaching|Synthetic dry run|synthetic/i, `${path}: synthetic fixture leak`);
    assert.doesNotMatch(description, /\.md\b/i, `${path}: raw .md filename leak`);
    assert.doesNotMatch(description, /^Use when\b/i, `${path}: raw YAML trigger description`);

    // Humanizer v5.0.0 & Anti-AI rules on title, description, and guide shell
    for (const [label, text] of [
      ['title', pageTitle],
      ['description', description],
      ['guide-copy', stripToVisible(guideOnlyHtml(page))],
    ] as const) {
      assert.doesNotMatch(text, DASHES, `${path} (${label}): em/en dash found`);
      assert.doesNotMatch(text, HUMANIZER_BUZZWORDS, `${path} (${label}): banned AI buzzword found`);
      assert.doesNotMatch(text, NOT_X_BUT_Y, `${path} (${label}): "It's not X, it's Y" found`);
    }

    // Zero mid-sentence bold inside <p> or <li> in guide copy
    assert.doesNotMatch(
      guideOnlyHtml(page),
      /<(p|li)\b[^>]*>(?:(?!<\/\1>)[\s\S])*?<strong\b/i,
      `${path}: mid-sentence bold in guide copy`,
    );
  }
});

test('head-term search intent is worked naturally into /shopify-va, /shopify-va/setup, and all 19 skill H1s', () => {
  for (const path of ['/shopify-va', '/shopify-va/setup']) {
    const page = html(path);
    const title = extractTitle(page);
    const description = extractMeta(page, 'name', 'description');
    const intro = stripToVisible(extractMain(page)).slice(0, 600);
    const combined = `${title} ${description} ${intro}`;

    assert.match(combined, /Shopify VA/i, `${path}: missing "Shopify VA"`);
    assert.match(combined, /Shopify AI skills/i, `${path}: missing "Shopify AI skills"`);
    assert.match(combined, /Shopify MCP server/i, `${path}: missing "Shopify MCP server"`);
  }

  for (const skill of SKILL_CATALOG) {
    const path = `/shopify-va/skills/${skill.slug}`;
    const page = html(path);
    const h1 = extractH1(page);
    const title = extractTitle(page);
    assert.equal((h1.match(/\bshopify\b/gi) ?? []).length, 1, `${path}: H1 must contain "Shopify" once: "${h1}"`);
    assert.equal((title.match(/\bshopify\b/gi) ?? []).length, 1, `${path}: title must contain "Shopify" once: "${title}"`);
  }
});

test('internal linking: zero raw .md anchors, auto-linked shopify-* skill slugs, in-main setup CTAs, and flagship playbooks on /shopify-va', () => {
  let autoLinkedSlugs = 0;

  for (const path of DOC_PATHS) {
    const page = html(path);
    const main = extractMain(page);
    const skillMatch = /^\/shopify-va\/skills\/([a-z0-9-]+)$/.exec(path);

    // 1) Zero raw *.md visible link text on any on-site link
    for (const match of main.matchAll(/<a href="(\/shopify-va[^"]*)">([\s\S]*?)<\/a>/g)) {
      const visible = match[2]!.replace(/<[^>]+>/g, '').trim();
      assert.doesNotMatch(visible, /\.md$/i, `${path}: raw .md anchor "${visible}" -> ${match[1]}`);
    }

    // 2) Auto-linked <code>shopify-*</code> slugs outside <pre> and <a>, with zero self-links or nested anchors
    assert.doesNotMatch(main, /<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?<a\b/, `${path}: nested <a> tag`);
    const linked = main.match(/<a href="\/shopify-va\/skills\/shopify-[a-z0-9-]+"><code>shopify-[a-z0-9-]+<\/code><\/a>/g) ?? [];
    autoLinkedSlugs += linked.length;

    if (skillMatch) {
      const selfSlug = skillMatch[1]!;
      assert.ok(
        !main.includes(`<a href="/shopify-va/skills/${selfSlug}"><code>${selfSlug}</code></a>`),
        `${path}: must not self-link own skill slug`,
      );
    }

    // Every <pre> block remains free of injected <a> tags
    for (const pre of main.matchAll(/<pre\b[^>]*>([\s\S]*?)<\/pre>/g)) {
      assert.doesNotMatch(pre[1]!, /<a\b/, `${path}: must not inject links inside <pre>`);
    }

    // Every known shopify-* code span outside <pre> and <a> is linked (except self-slug on skill pages)
    const chunks = main.split(/(<pre\b[\s\S]*?<\/pre>|<a\b[\s\S]*?<\/a>)/g);
    const knownSlugs = new Set(SKILL_CATALOG.map(s => s.slug));
    for (let i = 0; i < chunks.length; i += 2) {
      for (const code of chunks[i]!.matchAll(/<code>(shopify-[a-z0-9-]+)<\/code>/g)) {
        const slug = code[1]!;
        if (!knownSlugs.has(slug)) continue;
        if (skillMatch && slug === skillMatch[1]) continue;
        assert.fail(`${path}: unlinked known skill slug <code>${slug}</code>`);
      }
    }

    // 3) Contextual link to /shopify-va/setup inside <main>
    assert.ok(main.includes('href="/shopify-va/setup"'), `${path}: missing /shopify-va/setup link inside <main>`);
  }

  assert.ok(autoLinkedSlugs >= 150, `expected >=150 auto-linked skill slugs across doc pages, got ${autoLinkedSlugs}`);
  const seqHtml = html('/shopify-va/skills/shopify-va/references/skill-sequence');
  const seqLinks = seqHtml.match(/<a href="\/shopify-va\/skills\/shopify-[a-z0-9-]+"><code>shopify-[a-z0-9-]+<\/code><\/a>/g) ?? [];
  assert.equal(seqLinks.length, 53, 'skill-sequence should auto-link all 53 skill slug code spans');

  // 4) Flagship playbooks linked directly from /shopify-va
  const home = html('/shopify-va');
  for (const refPath of [
    '/shopify-va/skills/shopify-order-operations/references/chargeback-evidence',
    '/shopify-va/skills/shopify-store-audit/references/launch-migration-bfcm',
    '/shopify-va/skills/shopify-google-ads/references/merchant-center-next-pmax',
    '/shopify-va/skills/shopify-meta-ads/references/advantage-plus-capi',
    '/shopify-va/skills/shopify-theme-development/references/checkout-extensibility-pixels',
  ]) {
    assert.ok(home.includes(`href="${refPath}"`), `/shopify-va missing direct link to flagship playbook ${refPath}`);
  }
});

test('crawlable favicon (>=48x48) with zero data:image/png bloat and canonical JSON-LD on all 131 routes', () => {
  let canonicalizedCount = 0;

  for (const path of ALL_PATHS) {
    const page = html(path);
    assert.ok(!page.includes('data:image/png'), `${path}: inline data:image/png favicon must be removed`);
    assert.ok(page.includes(`<link rel="icon" href="${FAVICON_ICO_URL}" sizes="48x48">`), `${path}: missing 48x48 favicon.ico`);
    assert.ok(
      page.includes(`<link rel="icon" type="image/png" href="${FAVICON_PNG_URL}" sizes="192x192">`),
      `${path}: missing 192x192 icon-192.png`,
    );

    const expectedCanonical = `https://mktskills.com${canonicalOf(path)}`;
    const webPage = extractGraph(page).find(node => node['@type'] === 'WebPage')!;
    assert.equal(webPage['@id'], `${expectedCanonical}#webpage`, `${path}: WebPage.@id must match canonical`);
    assert.equal(webPage.url, expectedCanonical, `${path}: WebPage.url must match canonical`);
    if (canonicalOf(path) !== path) canonicalizedCount++;
  }

  assert.equal(canonicalizedCount, 18, 'all 18 canonicalized copy-quality-check twins verified');
});

test('GEO: llms.txt lists all 91 self-canonical references with 1-line human summaries and FAQ Q3/Q5 carry citable MCP URL, CLI command, and scopes', () => {
  const llms = renderLlmsTxt(config);

  assert.doesNotMatch(llms, DASHES, 'llms.txt must contain zero em/en dashes');
  assert.doesNotMatch(llms, HUMANIZER_BUZZWORDS, 'llms.txt must contain zero AI buzzwords');
  assert.doesNotMatch(llms, NOT_X_BUT_Y, 'llms.txt must not use "It\'s not X, it\'s Y"');
  assert.doesNotMatch(llms, /\): Source:/, 'llms.txt must have zero empty ": Source:" reference lines');

  const selfCanonicalRefs = REFERENCE_PATHS.filter(path => canonicalOf(path) === path);
  assert.equal(selfCanonicalRefs.length, 91, '91 self-canonical reference pages');
  const listedRefs = [
    ...llms.matchAll(
      /^- \[([^\]]+)\]\((https:\/\/mktskills\.com\/shopify-va\/skills\/[a-z0-9-]+\/references\/[a-z0-9-]+)\): (.+) Source: (https:\/\/github\.com\/\S+\.md)$/gm,
    ),
  ];
  assert.equal(listedRefs.length, 91, 'llms.txt must list all 91 self-canonical references');
  assert.deepEqual(
    listedRefs.map(m => m[2]!.replace('https://mktskills.com', '')).sort(),
    [...selfCanonicalRefs].sort(),
    'llms.txt reference URLs match the exact 91 self-canonical reference pages',
  );
  for (const [, , url, summary] of listedRefs) {
    assert.ok(summary!.length >= 120 && summary!.length <= 160, `${url}: summary length ${summary!.length}`);
    assert.doesNotMatch(summary!, /^Source:/, `${url}: missing description before Source`);
  }

  // FAQ Q3 and Q5 checks + JSON-LD parity
  const q3 = FAQ_ITEMS[2]!;
  const q5 = FAQ_ITEMS[4]!;
  assert.ok(q3.answer.includes('https://mktskills.com/mcp/shopify-skills'), 'FAQ Q3 must include literal MCP URL');
  assert.ok(q3.answer.includes('npx skills add vinceservidad/Shopify-Expert-AI-Skills'), 'FAQ Q3 must include CLI command');
  for (const scope of ['read_products', 'read_inventory', 'read_orders']) {
    assert.ok(q5.answer.includes(scope), `FAQ Q5 must include default read scope ${scope}`);
  }
  for (const item of FAQ_ITEMS) {
    assert.doesNotMatch(`${item.question} ${item.answer}`, DASHES);
    assert.doesNotMatch(`${item.question} ${item.answer}`, HUMANIZER_BUZZWORDS);
    assert.doesNotMatch(`${item.question} ${item.answer}`, NOT_X_BUT_Y);
  }

  const faqNode = extractGraph(html('/shopify-va')).find(node => node['@type'] === 'FAQPage')!;
  assert.equal(faqNode.mainEntity[2].acceptedAnswer.text, q3.answer);
  assert.equal(faqNode.mainEntity[4].acceptedAnswer.text, q5.answer);
});
