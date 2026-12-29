import { WORKFLOWS } from './workflows.js';
import { APP_HOME_SCRIPT } from './public-ui/app-home.js';
import { PUBLIC_STYLES } from './public-ui/styles.js';
import { THEME_SCRIPT } from './public-ui/theme.js';
import { HERO_SCRIPT } from './public-ui/hero-canvas.js';
import { SEQUENCE_SCRIPT } from './public-ui/sequence-canvas.js';
import { SKILL_CATALOG, SKILL_CATEGORIES, SKILL_COUNT, type SkillCatalogEntry, type SkillCategory } from './public-ui/skill-groups.js';
import { FAVICON_LINKS } from './public-ui/favicon.js';
import { SKILL_DOCS, SKILL_DOCS_UPDATED, SKILL_REFERENCES } from './public-ui/skill-docs.js';
import { escapeHtml, markdownTitle, renderMarkdown } from './public-ui/markdown.js';

export { APP_HOME_SCRIPT, HERO_SCRIPT, PUBLIC_STYLES, SEQUENCE_SCRIPT, THEME_SCRIPT };

export type PublicPageConfig = {
  publicUrl?: string;
  appHandle?: string;
  basePath?: string;
  launchStage?: 'candidate' | 'public';
  /** Set only after the exact versioned GitHub release asset exists and was checked. */
  pluginDownloadUrl?: string;
  /** The advertised no-login MCP link, when it is served on another origin than publicUrl. */
  openMcpUrl?: string;
};
export type PageConfig = PublicPageConfig;
export type AppHomeConfig = { clientId: string; publicUrl: string; appHandle?: string };

const SITE_ORIGIN = 'https://mktskills.com';
const FAMILY_HOME = `${SITE_ORIGIN}/`;
const OG_IMAGE_URL = `${SITE_ORIGIN}/shopify-va/og-shopify-va.png`;
const LOGO_URL = `${SITE_ORIGIN}/brand/mkt-skills-512.png`;
const REPOSITORY = 'https://github.com/vinceservidad/Shopify-Expert-AI-Skills';
const AUTHOR = 'https://www.vinceservidad.com/';
const SHOPIFY_AFFILIATE = 'https://shopify.pxf.io/vinceservidad';
const affiliateLink = (text: string) => `<a href="${SHOPIFY_AFFILIATE}" target="_blank" rel="sponsored noopener noreferrer">${text}</a>`;
const DEFAULT_MCP_URL = 'https://shopify-mcp.mktskills.com/mcp';
const DEFAULT_OPEN_MCP_URL = 'https://mktskills.com/mcp/shopify-skills';
const CLI_ADD_CMD = 'npx skills add vinceservidad/Shopify-Expert-AI-Skills';
const CTX7_ADD_CMD = 'npx ctx7 skills install /vinceservidad/Shopify-Expert-AI-Skills';
const CLAUDE_PLUGIN_CMD = 'claude plugin install shopify-va-toolkit --marketplace vinceservidad/Shopify-Expert-AI-Skills';
const CLAUDE_SESSION_CMD = '/plugin install shopify-va-toolkit --marketplace vinceservidad/Shopify-Expert-AI-Skills';
const CURSOR_PLUGIN_CMD = '/add-plugin vinceservidad/Shopify-Expert-AI-Skills';
const AGY_PLUGIN_CMD = `agy plugin install ${REPOSITORY}`;
const CODEX_MARKETPLACE_CMD = 'codex plugin marketplace add vinceservidad/Shopify-Expert-AI-Skills --ref main';
const CODEX_PLUGIN_CMD = 'codex plugin add shopify-va-toolkit@shopify-skills';
const RELEASE_VERSION = 'v0.2.9';
const RELEASE_TAG_URL = `${REPOSITORY}/releases/tag/${RELEASE_VERSION}`;
const RELEASE_DOWNLOAD_BASE = `https://raw.githubusercontent.com/vinceservidad/Shopify-Expert-AI-Skills/${RELEASE_VERSION}/releases/${RELEASE_VERSION}`;
const STARTER_SKILL_ZIP_URL = `${RELEASE_DOWNLOAD_BASE}/shopify-va.zip`;
const PRODUCT_LISTING_ZIP_URL = `${RELEASE_DOWNLOAD_BASE}/shopify-product-listing.zip`;
const SOURCE_ZIP = `${REPOSITORY}/archive/refs/heads/main.zip`;
const SUPPORT = 'support@mktskills.com';

const escape = escapeHtml;
const sourceFile = (path: string) => `${REPOSITORY}/blob/main/${path}`;

// Titles stay under 60 characters with the topic first; descriptions stay between 125 and 155 characters.
const PRODUCT_TITLE = 'Shopify VA Skills & MCP Server | Marketing Skills';
const PRODUCT_DESCRIPTION =
  '19 free MIT-licensed Shopify AI skills with a read-only Shopify MCP server for ChatGPT, Claude, and coding agents. Built for daily Shopify VA work.';
const HELP_TITLE = 'Shopify MCP Server & VA Skills Setup | Marketing Skills';
const HELP_DESCRIPTION =
  'Set up 19 free Shopify AI skills and the Shopify MCP server in ChatGPT, Claude, or coding agents in four steps for daily Shopify VA work.';
const PRIVACY_TITLE = 'Shopify Skills Privacy Notice | Marketing Skills';
const PRIVACY_DESCRIPTION =
  'What the read-only Shopify MCP server reads, which OAuth tokens it stores, how long records stay, and how store owners remove access.';
const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
const MARKETING_WEBSITE_ID = `${SITE_ORIGIN}/#website`;
const OG_IMAGE_ALT = 'Shopify Skills for AI Agents: 19 free MIT-licensed skills for ChatGPT, Claude, and coding agents';

type BottleneckRow = {
  problem: string;
  fixFirst: string;
  checkNext: string;
  prompt: string;
};

const BOTTLENECKS: readonly BottleneckRow[] = [
  {
    problem: 'New products take hours to write',
    fixFirst: 'Product Listings',
    checkNext: 'Product Pages, Shopify SEO',
    prompt: 'Write a Shopify product title, short description, and three bullets using only my product specs. Ask about missing facts first and do not publish.',
  },
  {
    problem: 'Messy tags, prices, or stock counts',
    fixFirst: 'Catalog & Inventory',
    checkNext: 'Merchandising, Store Audit',
    prompt: 'Check my Shopify product CSV for missing prices, blank inventory, and messy tags. Give me a fix plan before I import it.',
  },
  {
    problem: 'Shoppers view products but don\'t buy',
    fixFirst: 'Product Pages',
    checkNext: 'Conversion Rate (CRO), Store Audit',
    prompt: 'Review the mobile page or screenshot I supplied. List up to three visible obstacles, separate likely effects from observed facts, and draft clearer copy from approved claims. Flag anything you cannot see.',
  },
  {
    problem: 'Split shipments, shipping errors, or stuck 3PL orders',
    fixFirst: 'Order Operations',
    checkNext: 'Shopify Flow, Customer Support',
    prompt: 'Check our Shopify shipping profiles, Markets routing, and stuck 3PL orders. Show why orders split or fail checkout and write a fix plan.',
  },
  {
    problem: 'A chargeback response is due soon',
    fixFirst: 'Order Operations',
    checkNext: 'Customer Support, Store Audit',
    prompt: 'Build a factual Shopify Payments chargeback evidence packet from these order timestamps, carrier delivery scans, and support emails.',
  },
  {
    problem: 'Support tickets or subscription cancellations are piling up',
    fixFirst: 'Customer Support',
    checkNext: 'Order Operations, Email & SMS Flows',
    prompt: 'Draft calm replies for these customer and subscription tickets using only our shipping and return rules. Flag any policy gaps first.',
  },
  {
    problem: 'A launch, migration, or Black Friday sale is coming up',
    fixFirst: 'Store Audit',
    checkNext: 'Merchandising, Theme Development',
    prompt: 'Run a launch and BFCM readiness check on our Shopify store. Cover URL redirects, discount combinations, safety stock, and mobile checkout.',
  },
  {
    problem: 'Too many apps, a slow mobile store, or TikTok Shop sync errors',
    fixFirst: 'Catalog & Inventory',
    checkNext: 'Store Audit, Theme Development',
    prompt: 'Audit our installed Shopify apps, product review spam rules, and SKU sync for TikTok Shop and the Shop App. List the lowest-risk fixes first.',
  },
  {
    problem: 'Shopping ads get disapproved or waste spend',
    fixFirst: 'Google Ads & Shopping',
    checkNext: 'Store Analytics, Product Listings',
    prompt: 'Review our Google Merchant Center feed and Shopping campaigns. Find price mismatches, missing GTINs, and products that should sit in separate margin groups.',
  },
  {
    problem: 'Meta ads are running, but tracking doesn\'t match Shopify',
    fixFirst: 'Meta Ads',
    checkNext: 'Ad Creative Strategy, Theme Development',
    prompt: 'Check our Meta Advantage+ campaigns, Conversions API Event Match Quality, and creative mix. Tell me what to fix before we raise the budget.',
  },
];

const SUPPORTED_APPS: readonly { name: string; mode: string }[] = [
  { name: 'ChatGPT', mode: 'Paste the connector link' },
  { name: 'Claude', mode: 'Paste the connector link' },
  { name: 'Claude Code', mode: 'CLI or GitHub plugin' },
  { name: 'OpenAI Codex', mode: 'Plugin or CLI' },
  { name: 'Cursor', mode: 'Plugin or CLI' },
  { name: 'Windsurf', mode: 'CLI' },
  { name: 'GitHub Copilot', mode: 'CLI' },
  { name: 'Antigravity', mode: 'Plugin or CLI' },
];

/** A cell in a sample input table: a plain value, a value with its old price under it, or a flagged empty cell
 *  whose label says what is wrong (the signal colour is never the only cue). */
type SampleCell = string | { value: string; was: string } | { flag: string };

type SampleTable = {
  headers: readonly string[];
  rows: readonly (readonly SampleCell[])[];
  /** How the AI app splits the rows: a label (pilot or blocked) and one short line naming the rows. */
  split: readonly { kind: 'pilot' | 'blocked'; label: string; text: string }[];
};

type SampleOutput = {
  id: 'ex-csv' | 'ex-cb' | 'ex-list';
  tab: string;
  skill: string;
  /** The pasted input in words. With a table it becomes the table caption. */
  inputText: string;
  inputTable?: SampleTable;
  outputPoints: readonly string[];
};

const SAMPLE_OUTPUTS: readonly SampleOutput[] = [
  {
    id: 'ex-csv',
    tab: 'Messy CSV',
    skill: 'Catalog & Inventory',
    inputText: 'Product export CSV with 4 rows: 2 price updates, 1 blank inventory count, and 1 variant missing a SKU.',
    inputTable: {
      headers: ['Handle', 'Variant SKU', 'Price', 'Inventory'],
      rows: [
        ['mug-12oz', 'MUG-BLK', { value: '16.00', was: '18.00' }, '42'],
        ['tote-bag', 'TOTE-NAT', { value: '22.00', was: '24.00' }, '15'],
        ['apron', 'APR-SAGE', '32.00', { flag: 'Blank' }],
        ['mug-12oz', { flag: 'Missing' }, '18.00', '30'],
      ],
      split: [
        { kind: 'pilot', label: 'Pilot import', text: 'MUG-BLK and TOTE-NAT get their new prices.' },
        { kind: 'blocked', label: 'Blocked', text: 'APR-SAGE has a blank inventory count, and the second mug-12oz variant has no SKU.' },
      ],
    },
    outputPoints: [
      'Splits the file into 2 clean rows for a pilot test and 2 blocked rows.',
      'Keeps the blank inventory cell from resetting live stock to 0.',
      'Gives you a before-and-after rollback table to check before importing.',
    ],
  },
  {
    id: 'ex-cb',
    tab: 'Chargeback',
    skill: 'Order Operations',
    inputText: 'Order #4812 payment timestamps, carrier delivery scans, checkout policy URL, and two customer support emails.',
    outputPoints: [
      'Builds a Shopify Payments evidence packet with AVS, CVV, and delivery timestamps.',
      'Quotes the exact checkout return and shipping terms active on the order date.',
      'Flags a missing signed delivery receipt before you submit the response.',
    ],
  },
  {
    id: 'ex-list',
    tab: 'New listing',
    skill: 'Product Listings',
    inputText: 'Supplier sheet for a 500 ml stainless steel travel mug. Product weight and dishwasher rules are missing.',
    outputPoints: [
      'Drafts the product title, short description, and three bullets from confirmed facts only.',
      'Asks for the missing weight and dishwasher rules instead of guessing.',
      'Leaves the listing as a draft until you confirm pricing and stock.',
    ],
  },
];

const SKILL_SEQUENCE: readonly { step: string; stage: string; skills: string; gate: string }[] = [
  {
    step: '01',
    stage: 'Research and segment',
    skills: 'Product Research',
    gate: 'Check buyer demand, target segments, competitors, and landed cost before writing listings.',
  },
  {
    step: '02',
    stage: 'Target and product truth',
    skills: 'Product Listings, Catalog & Inventory, Merchandising',
    gate: 'Settle product specs, SKU structure, collections, and pricing before building store pages.',
  },
  {
    step: '03',
    stage: 'Storefront and tracking',
    skills: 'Product Pages, Theme Development, Store Audit, Conversion Rate (CRO)',
    gate: 'Fix mobile product pages, Checkout Extensibility, Web Pixels, and page speed before sending traffic.',
  },
  {
    step: '04',
    stage: 'Operations and guardrails',
    skills: 'Order Operations, Shopify Flow, Customer Support',
    gate: 'Test shipping profiles, 3PL routing, fraud holds, and return rules before order volume picks up.',
  },
  {
    step: '05',
    stage: 'Retention and organic',
    skills: 'Email & SMS Flows, Shopify SEO',
    gate: 'Set up welcome, abandoned cart, and post-purchase flows, plus collection SEO, so you keep visitors who don\'t buy right away.',
  },
  {
    step: '06',
    stage: 'Creative and paid ads',
    skills: 'Ad Creative Strategy, Google Ads & Shopping, Meta Ads',
    gate: 'Once tracking checks out, build review-backed hooks, Merchant Center feeds, and Advantage+ campaigns.',
  },
  {
    step: '07',
    stage: 'Reconcile and iterate',
    skills: 'Store Analytics, Daily Store Coordinator',
    gate: 'Match Shopify net sales against refunds and ad spend to see real profit before raising budgets.',
  },
];

export const FAQ_ITEMS: readonly { question: string; answer: string }[] = [
  {
    question: 'What are Shopify skills for AI agents?',
    answer:
      'Shopify skills are instruction files your AI app loads before working on a store. Each file tells it which facts to ask for first and which Shopify rules to check. The 19 skills cover catalog work, order operations, paid ads, and theme code.',
  },
  {
    question: 'Are these Shopify skills free?',
    answer:
      'Yes. All 19 skills are open source under the MIT license, and you can read every file on GitHub before installing. You don\'t need an account or credit card.',
  },
  {
    question: 'Which AI apps work with Shopify VA Skills?',
    answer:
      'In ChatGPT and Claude, paste the Shopify MCP server link https://mktskills.com/mcp/shopify-skills into a new custom connector. Coding agents such as Claude Code, OpenAI Codex, and Cursor install all 19 Shopify AI skills with npx skills add vinceservidad/Shopify-Expert-AI-Skills.',
  },
  {
    question: 'Do I need to connect my live Shopify store?',
    answer:
      'No. Paste product specs, CSV exports, support tickets, or ad reports into the chat, and the skills work from that. The read-only live store connection is optional.',
  },
  {
    question: 'Can these skills change my store, prices, or orders?',
    answer:
      'No. The skills and the read-only Shopify MCP server only read data and write drafts. By default, the live store connection requests read_products, read_inventory, and read_orders. Someone with store permissions applies each approved change in Shopify Admin or the ad platform.',
  },
  {
    question: 'How do I know which skill to use first?',
    answer:
      'Describe the store problem in plain words, like "our stock counts are wrong," and your AI app picks the skill.',
  },
];

const firstRequest = `Write one Shopify product title, a short description, and three clear bullet points.
Use only these approved facts. Ask about missing facts first. Do not save or publish anything.

Product name: [name]
Approved facts: [materials, size, features, and confirmed details]
Target buyer: [who uses it, if known]
Brand tone: [for example, warm and simple]

Return the draft, missing facts, and a short review checklist.`;

function appLink(config: PublicPageConfig): string | undefined {
  return config.appHandle && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(config.appHandle)
    ? `https://apps.shopify.com/${config.appHandle}` : undefined;
}

function mcpEndpoint(config: PublicPageConfig): string {
  if (!config.publicUrl) return DEFAULT_MCP_URL;
  try { return `${new URL(config.publicUrl).origin}/mcp`; } catch { return DEFAULT_MCP_URL; }
}

function openMcpEndpoint(config: PublicPageConfig): string {
  if (config.openMcpUrl) {
    try {
      const url = new URL(config.openMcpUrl);
      if (url.protocol === 'https:' && !url.username && !url.password && !url.port && !url.search && !url.hash && url.origin !== 'null') {
        return `${url.origin}${url.pathname}`;
      }
    } catch { /* fall through */ }
  }
  if (!config.publicUrl) return DEFAULT_OPEN_MCP_URL;
  try { return `${new URL(config.publicUrl).origin}/mcp/shopify-skills`; } catch { return DEFAULT_OPEN_MCP_URL; }
}

function releaseLink(config: PublicPageConfig): string | undefined {
  if (!config.pluginDownloadUrl) return undefined;
  // Only the tagged skills-only archive is allowed on the raw content host.
  if (config.pluginDownloadUrl === `${RELEASE_DOWNLOAD_BASE}/shopify-va-toolkit-skills-only.plugin`) return config.pluginDownloadUrl;
  try {
    const url = new URL(config.pluginDownloadUrl);
    return url.protocol === 'https:' && url.hostname === 'github.com' && !url.port && !url.username && !url.password
      && !url.search && !url.hash && /^\/vinceservidad\/Shopify-Expert-AI-Skills\/releases\/download\/[^/]+\/[^/]+\.plugin$/.test(url.pathname)
      ? url.href : undefined;
  } catch { return undefined; }
}

/** Static CSS and JS are cached for a day (STATIC_ASSET_CACHE), so each URL carries a hash of the file's content.
 *  A deploy that changes a file changes its URL, and browsers never pair new HTML with an old stylesheet. */
function contentVersion(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  return (hash >>> 0).toString(16).padStart(8, '0');
}
const ASSET_VERSIONS: Readonly<Record<string, string>> = {
  '/assets/public.css': contentVersion(PUBLIC_STYLES),
  '/assets/theme.js': contentVersion(THEME_SCRIPT),
  '/assets/hero.js': contentVersion(HERO_SCRIPT),
  '/assets/sequence.js': contentVersion(SEQUENCE_SCRIPT),
  '/assets/app-home.js': contentVersion(APP_HOME_SCRIPT),
};
export function assetUrl(path: keyof typeof ASSET_VERSIONS & string, base = ''): string {
  return `${base}${path}?v=${ASSET_VERSIONS[path]}`;
}

function pagePath(config: PublicPageConfig, suffix = ''): string {
  const base = config.basePath && /^\/[a-z0-9][a-z0-9/-]*[a-z0-9]$/.test(config.basePath) && !config.basePath.includes('//') ? config.basePath : '/shopify-va';
  return `${base}${suffix}`;
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

type PageKey = 'guide' | 'setup' | 'privacy';
const PAGES: Record<PageKey, { path: string; name: string; title: string; description: string; crumb: string }> = {
  guide: { path: '/shopify-va', name: 'Shopify VA', title: PRODUCT_TITLE, description: PRODUCT_DESCRIPTION, crumb: 'Shopify VA' },
  setup: { path: '/shopify-va/setup', name: 'Setup', title: HELP_TITLE, description: HELP_DESCRIPTION, crumb: 'Setup' },
  privacy: { path: '/shopify-va/privacy', name: 'Privacy', title: PRIVACY_TITLE, description: PRIVACY_DESCRIPTION, crumb: 'Privacy' },
};

/** Breadcrumb trail: Marketing Skills > Shopify VA, then Setup or Privacy on the sub-pages. */
function breadcrumbTrail(page: PageKey): { name: string; url: string }[] {
  const trail = [{ name: 'Marketing Skills', url: FAMILY_HOME }, { name: PAGES.guide.crumb, url: `${SITE_ORIGIN}${PAGES.guide.path}` }];
  if (page !== 'guide') trail.push({ name: PAGES[page].crumb, url: `${SITE_ORIGIN}${PAGES[page].path}` });
  return trail;
}

/**
 * schema.org JSON-LD for each page. Only facts visible on the page or in the repository are used: no ratings,
 * reviews, counts of users, or dates that are not generated from source. The Organization shares the marketing
 * site's @id so both sites describe one entity; WebPage points at that site's WebSite by @id.
 */
function pageJsonLd(page: PageKey): string {
  const url = `${SITE_ORIGIN}${PAGES[page].path}`, webPageId = `${url}#webpage`, appId = `${SITE_ORIGIN}/shopify-va#software`;
  const trail = breadcrumbTrail(page);
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'Marketing Skills', alternateName: 'MKT Skills', url: FAMILY_HOME, logo: LOGO_URL,
      founder: { '@type': 'Person', name: 'Vince Servidad', url: AUTHOR }, sameAs: [REPOSITORY],
    },
    {
      '@type': 'WebPage', '@id': webPageId, url, name: PAGES[page].title,
      description: PAGES[page].description, inLanguage: 'en',
      isPartOf: { '@id': MARKETING_WEBSITE_ID }, publisher: { '@id': ORGANIZATION_ID },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE_URL, width: 1200, height: 630 },
      ...(page === 'guide' ? { about: { '@id': appId }, mainEntity: { '@id': appId } } : { about: { '@id': appId } }),
    },
    {
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: trail.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.url })),
    },
  ];
  if (page === 'guide') {
    graph.push(
      {
        '@type': 'SoftwareApplication', '@id': appId, name: 'Shopify VA Skills', url,
        description: PRODUCT_DESCRIPTION, applicationCategory: 'BusinessApplication', operatingSystem: 'Any',
        isAccessibleForFree: true, license: 'https://opensource.org/licenses/MIT', inLanguage: 'en',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: SKILL_CATALOG.map(skill => skill.name),
        author: { '@type': 'Person', name: 'Vince Servidad', url: AUTHOR }, publisher: { '@id': ORGANIZATION_ID },
        softwareHelp: { '@type': 'WebPage', url: `${SITE_ORIGIN}${PAGES.setup.path}` },
      },
      {
        '@type': 'FAQPage', '@id': `${url}#faq`,
        mainEntity: FAQ_ITEMS.map(item => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
      },
    );
  }
  return safeJsonLd({ '@context': 'https://schema.org', '@graph': graph });
}

/** Visible trail matching the BreadcrumbList JSON-LD (Marketing Skills > Shopify VA > Setup). */
function breadcrumbNav(config: PublicPageConfig, page: PageKey): string {
  const trail = breadcrumbTrail(page);
  const items = trail.map((item, index) => index === trail.length - 1
    ? `<li aria-current="page">${escape(item.name)}</li>`
    : `<li><a href="${index === 0 ? item.url : pagePath(config)}">${escape(item.name)}</a></li>`).join('');
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

/** A generated page (a skill or one of its reference files): its own path, title, trail and JSON-LD. */
type DocPageMeta = { path: string; title: string; description: string; trail: { name: string; url: string }[]; jsonLd: string; canonicalPath?: string };

type LayoutMeta = {
  page: PageKey;
  hasHero?: boolean;
  hasSequence?: boolean;
  currentNav?: 'setup';
  doc?: DocPageMeta;
};

/** The heading face and the body 400 face are used above the fold on every page, so they are preloaded.
 *  Font preloads need crossorigin even on the same origin, or the browser fetches the file twice. */
export const PRELOADED_FONTS = ['schibsted-grotesk-latin-wght-normal.woff2', 'ibm-plex-sans-latin-400-normal.woff2'] as const;
function fontPreloads(config: PublicPageConfig): string {
  return PRELOADED_FONTS.map(file => `<link rel="preload" href="${pagePath(config, `/assets/fonts/${file}`)}" as="font" type="font/woff2" crossorigin>`).join('');
}

function layout(meta: LayoutMeta, content: string, config: PublicPageConfig): string {
  const { title, description } = meta.doc ?? PAGES[meta.page], canonical = `${SITE_ORIGIN}${meta.doc?.canonicalPath ?? meta.doc?.path ?? PAGES[meta.page].path}`;
  const socialTags = `<meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:site_name" content="Marketing Skills"><meta property="og:type" content="website"><meta property="og:locale" content="en_US"><meta property="og:image" content="${OG_IMAGE_URL}"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${escape(OG_IMAGE_ALT)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(title)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${OG_IMAGE_URL}"><meta name="twitter:image:alt" content="${escape(OG_IMAGE_ALT)}">`;
  // JSON-LD is a data block, not executable script, so script-src is unaffected and no inline script is added.
  const ldTag = `<script type="application/ld+json">${meta.doc?.jsonLd ?? pageJsonLd(meta.page)}</script>`;
  // Skill and reference pages carry one GitHub link of their own ("Source on GitHub"), so the footer leaves its two out.
  const sourceLinks = meta.doc ? '' : `<a href="${REPOSITORY}">GitHub</a><a href="${REPOSITORY}/blob/main/LICENSE">MIT License</a>`;
  const heroScript = meta.hasHero ? `<script src="${assetUrl('/assets/hero.js', pagePath(config))}" defer></script>` : '';
  const sequenceScript = meta.hasSequence ? `<script src="${assetUrl('/assets/sequence.js', pagePath(config))}" defer></script>` : '';
  return `<!doctype html><html lang="en" class="site"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="author" content="Vince Servidad"><meta name="robots" content="index, follow, max-image-preview:large"><meta name="theme-color" content="#15191a"><meta name="color-scheme" content="dark"><link rel="canonical" href="${escape(canonical)}">${socialTags}${FAVICON_LINKS}${ldTag}<script src="${assetUrl('/assets/theme.js', pagePath(config))}" defer></script>${heroScript}${sequenceScript}${fontPreloads(config)}<link rel="stylesheet" href="${assetUrl('/assets/public.css', pagePath(config))}"></head><body${meta.hasHero ? ' class="has-hero"' : ''}><a class="skip-link" href="#main">Skip to content</a><div class="top-bar"><header class="family-header shell"><a class="setup-brand" href="${FAMILY_HOME}">Marketing Skills</a><nav class="family-tabs" aria-label="Marketing Skills products"><a href="${FAMILY_HOME}">marketing/</a><a href="${pagePath(config)}" data-product="va" aria-current="page">shopify-va/</a></nav><nav class="family-nav" aria-label="Site"><a href="${pagePath(config, '#bottlenecks')}">Problems</a><a href="${pagePath(config, '#skills')}">Skills</a><a href="${pagePath(config, '/setup')}"${meta.currentNav === 'setup' ? ' aria-current="page"' : ''}>How to set up</a></nav></header></div><main id="main">${content}</main><div class="footer-band"><footer class="site-footer shell"><p>Independent open-source project by <a href="${AUTHOR}">Vince Servidad</a>. Not affiliated with Shopify. We may earn a commission if you sign up for Shopify through our links.</p><nav aria-label="Footer navigation"><a href="${FAMILY_HOME}">Marketing Skills</a>${affiliateLink('Start a free Shopify trial')}<a href="${pagePath(config, '/setup')}">How to set up</a><a href="${pagePath(config, '/privacy')}">Privacy</a><a href="${pagePath(config, '/llms.txt')}">llms.txt</a>${sourceLinks}</nav></footer></div></body></html>`;
}

function heroWorkbench(openMcpUrl: string, guideUrl: string): string {
  return `<div class="workbench" id="install" data-tabs="setup">
    <input class="wb-radio" type="radio" name="wb" id="wb-claude" checked>
    <input class="wb-radio" type="radio" name="wb" id="wb-chatgpt">
    <input class="wb-radio" type="radio" name="wb" id="wb-cli">
    <div class="wb-tabs" data-tablist aria-label="Quick setup">
      <label for="wb-claude"><span data-tab>Claude</span></label>
      <label for="wb-chatgpt"><span data-tab>ChatGPT</span></label>
      <label for="wb-cli"><span data-tab>Coding agents</span></label>
    </div>
    <div class="wb-panels">
      <div class="wb-panel wb-claude" data-tabpanel>
        <div class="wb-row"><code>${escape(openMcpUrl)}</code><button type="button" class="copy-btn" data-copy="${escape(openMcpUrl)}" hidden>Copy link</button></div>
        <p class="wb-note">Open Settings → Connectors → Add custom connector, paste this link, and save.</p>
        <div class="wb-links"><a href="#setup">Step-by-step setup</a><a href="${guideUrl}">Troubleshooting</a></div>
      </div>
      <div class="wb-panel wb-chatgpt" data-tabpanel>
        <div class="wb-row"><code>${escape(openMcpUrl)}</code><button type="button" class="copy-btn" data-copy="${escape(openMcpUrl)}" hidden>Copy link</button></div>
        <p class="wb-note">Open Settings → Apps &amp; Connectors and add a custom connector with this link (some plans need Developer mode on).</p>
        <div class="wb-links"><a href="#setup">Step-by-step setup</a><a href="${guideUrl}">Troubleshooting</a></div>
      </div>
      <div class="wb-panel wb-cli" data-tabpanel>
        <div class="wb-row"><code>${CLI_ADD_CMD}</code><button type="button" class="copy-btn" data-copy="${CLI_ADD_CMD}" hidden>Copy command</button></div>
        <p class="wb-note">Installs all ${SKILL_COUNT} skills in Claude Code, Codex, Cursor, and other coding agents.</p>
        <div class="wb-links"><a href="#setup">Step-by-step setup</a><a href="${guideUrl}">Troubleshooting</a></div>
      </div>
    </div>
  </div>`;
}

/** The pasted CSV as a real table, so a merchant sees their own export. Flagged cells carry a text label. */
function sampleTable(caption: string, table: SampleTable): string {
  const cell = (value: SampleCell) => {
    if (typeof value === 'string') return `<td>${escape(value)}</td>`;
    if ('flag' in value) return `<td class="ex-flagged"><span class="ex-flag">${escape(value.flag)}</span></td>`;
    return `<td>${escape(value.value)}<span class="ex-was">was ${escape(value.was)}</span></td>`;
  };
  const head = table.headers.map(header => `<th scope="col">${escape(header)}</th>`).join('');
  const rows = table.rows.map(row => `<tr>${row.map(cell).join('')}</tr>`).join('');
  return `<div class="ex-table-wrap"><table class="ex-table"><caption>${escape(caption)}</caption><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function sampleOutputsSection(): string {
  const radios = SAMPLE_OUTPUTS.map(
    (item, index) => `<input class="ex-radio" type="radio" name="ex" id="${item.id}"${index === 0 ? ' checked' : ''}>`,
  ).join('');
  const labels = SAMPLE_OUTPUTS.map(item => `<label for="${item.id}"><span data-tab>${escape(item.tab)}</span></label>`).join('');
  const panels = SAMPLE_OUTPUTS.map(item => {
    const input = item.inputTable ? sampleTable(item.inputText, item.inputTable) : `<p class="ex-input">${escape(item.inputText)}</p>`;
    // The split sits under the first point, which says the file is split, and names the rows on each side.
    const split = item.inputTable
      ? `<ul class="ex-split">${item.inputTable.split.map(part => `<li><span class="ex-split-label ex-${part.kind}">${escape(part.label)}</span><span>${escape(part.text)}</span></li>`).join('')}</ul>`
      : '';
    const points = item.outputPoints.map((point, index) => `<li>${escape(point)}${index === 0 ? split : ''}</li>`).join('');
    return `<div class="ex-panel ${item.id}" data-tabpanel><p class="ex-label">What you paste <span>(${escape(item.skill)})</span></p>${input}<p class="ex-label">What your AI app returns</p><ul class="ex-points">${points}</ul></div>`;
  }).join('');
  return `<div class="ex-box" data-tabs="examples">${radios}<div class="ex-tabs-wrap"><div class="ex-tabs" data-tablist aria-label="Sample tasks">${labels}</div></div><div class="ex-panels">${panels}</div></div>`;
}

function sequenceSection(config: PublicPageConfig): string {
  const rows = SKILL_SEQUENCE.map(
    (row, index) => `<li class="seq-item" id="seq-${index + 1}"><span class="seq-num">${row.step}</span><span class="seq-stage">${escape(row.stage)}</span><span class="seq-skills">${skillNameLinks(row.skills, config)}</span><span class="seq-gate">${escape(row.gate)}</span></li>`,
  ).join('');
  const gates = SKILL_SEQUENCE.map((row, index) => `<a href="#seq-${index + 1}" data-seq-label aria-label="Stage ${row.step}: ${escape(row.stage)}">${row.step}</a>`).join('');
  const strip = `<div class="seq-strip" data-seq-strip><canvas class="seq-canvas" data-seq-canvas aria-hidden="true"></canvas><nav class="seq-gates" aria-label="Jump to a stage">${gates}</nav></div>`;
  return `${strip}<ol class="sequence-list">${rows}</ol>`;
}

const SKILL_BY_NAME = new Map(SKILL_CATALOG.map(skill => [skill.name, skill]));

/** A comma-separated list of skill display names, each linked to its skill page (unknown names stay plain text). */
function skillNameLinks(names: string, config: PublicPageConfig): string {
  return names.split(', ').map(name => {
    const skill = SKILL_BY_NAME.get(name);
    return skill ? `<a href="${skillPath(config, skill.slug)}">${escape(name)}</a>` : escape(name);
  }).join(', ');
}

/* Size and stroke live on the element too, so the icon stays small and outlined if the stylesheet is stale or missing. */
const COPY_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5"/></svg>';

function bottleneckTable(config: PublicPageConfig): string {
  const rows = BOTTLENECKS.map(
    row => `<tr><td class="bn-problem">${escape(row.problem)}<span class="bn-sub">Fix first: ${skillNameLinks(row.fixFirst, config)}. Check next: ${skillNameLinks(row.checkNext, config)}.</span></td><td class="bn-first">${skillNameLinks(row.fixFirst, config)}</td><td class="bn-next">${skillNameLinks(row.checkNext, config)}</td><td class="bn-action"><button type="button" class="copy-btn copy-btn-text" data-copy="${escape(row.prompt)}" aria-label="Copy prompt: ${escape(row.problem)}">${COPY_ICON}Copy prompt</button></td></tr>`,
  ).join('');
  return `<div class="table-wrap"><table class="bottleneck-table"><thead><tr><th scope="col">Problem</th><th scope="col">Fix first</th><th scope="col">Check next</th><th scope="col">Starter prompt</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

// One-colour 16px line icons for the four skill categories. They inherit the label colour through currentColor.
const categoryIcon = (shapes: string) => `<svg class="cat-icon" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">${shapes}</svg>`;
export const CATEGORY_ICONS: Readonly<Record<SkillCategory, string>> = {
  Catalog: categoryIcon('<path d="M2.5 2.5h5l6 6a1 1 0 0 1 0 1.4l-3.6 3.6a1 1 0 0 1-1.4 0l-6-6z"/><circle cx="5.6" cy="5.6" r=".9"/>'),
  'Orders & Support': categoryIcon('<path d="M3.5 1.5h9v13l-2.25-1.5L8 14.5 5.75 13 3.5 14.5z"/><path d="M6 5.5h4M6 8.5h4"/>'),
  'Growth & Ads': categoryIcon('<path d="M2 13.5h12M4.5 13.5v-3M8 13.5v-6.5M11.5 13.5v-10"/>'),
  'Store & Theme': categoryIcon('<path d="M2 6.5l1.2-4h9.6l1.2 4zM3.5 6.5v7h9v-7M6.5 13.5V10h3v3.5"/>'),
};

function skillCatalogSection(config: PublicPageConfig): string {
  const tabs = ['All', ...SKILL_CATEGORIES]
    .map(
      (cat, index) =>
        `<button type="button" class="seg-tab" data-skill-cat="${escape(cat)}" aria-pressed="${index === 0 ? 'true' : 'false'}">${cat === 'All' ? '' : CATEGORY_ICONS[cat as SkillCategory]}${escape(cat)}</button>`,
    )
    .join('');
  const items = SKILL_CATALOG.map(
    skill => `<article class="skill-entry" data-skill-card data-cat="${escape(skill.category)}"><div class="skill-text"><div><h3>${escape(skill.name)}</h3><span class="skill-cat">${CATEGORY_ICONS[skill.category]}${escape(skill.category)}</span></div><p>${escape(skill.summary)}</p></div><div class="skill-actions"><button type="button" class="copy-btn copy-btn-quiet" data-copy="${escape(skill.prompt)}" aria-label="Copy prompt: ${escape(skill.name)}">${COPY_ICON}Copy prompt</button><a class="skill-link" href="${skillPath(config, skill.slug)}"><span>Read the<span class="sr-only"> ${escape(skill.name)}</span> skill</span></a></div></article>`,
  ).join('');
  return `<div class="catalog-controls" data-skill-filter-wrap hidden><div class="seg-tabs" role="group" aria-label="Filter skills by category">${tabs}</div><div class="skill-filter"><input type="search" data-skill-filter placeholder="Search skills (stock, ads, Flow)" aria-label="Search Shopify skills"><span data-skill-status role="status">${SKILL_COUNT} skills</span></div></div><div class="skill-index">${items}</div><div class="skill-empty" data-skill-empty hidden><p>No skills match <span class="skill-empty-q" data-skill-empty-query></span>.</p><button type="button" class="copy-btn copy-btn-line" data-skill-reset>Show all skills</button></div>`;
}

function cmdItem(label: string, note: string, command: string, id?: string): string {
  return `<div class="cmd-item"${id ? ` id="${id}"` : ''}><div class="cmd-label"><strong>${escape(label)}</strong><span>${escape(note)}</span></div><code class="cmd-code">${escape(command)}</code><button type="button" class="copy-btn copy-btn-line" data-copy="${escape(command)}" aria-label="Copy ${escape(label)} command: ${escape(note)}" hidden>Copy</button></div>`;
}

function cmdRow(command: string, label: string): string {
  return `<div class="cmd-row"><code class="cmd-code">${escape(command)}</code><button type="button" class="copy-btn copy-btn-line" data-copy="${escape(command)}" aria-label="Copy ${escape(label)}" hidden>Copy</button></div>`;
}

function supportedAppsMatrix(): string {
  return `<div class="apps-matrix">${SUPPORTED_APPS.map(
    app => `<div class="app-cell"><span class="app-name">${escape(app.name)}</span><span class="app-mode">${escape(app.mode)}</span></div>`,
  ).join('')}</div>`;
}

function faqSection(): string {
  return `<div class="faq-list">${FAQ_ITEMS.map(
    (item, index) =>
      `<details class="faq-item"${index === 0 ? ' open' : ''}><summary>${escape(item.question)}</summary><p>${escape(item.answer)}</p></details>`,
  ).join('')}</div>`;
}

function flagshipPlaybooksBlock(config: PublicPageConfig): string {
  const playbooks = [
    {
      slug: 'shopify-order-operations',
      file: 'chargeback-evidence',
      title: 'Shopify Chargeback & Payment Dispute Evidence Playbook',
      summary: 'Evidence checklist, order timestamps, carrier scans, and policy quotes for Shopify Payments disputes.',
    },
    {
      slug: 'shopify-store-audit',
      file: 'launch-migration-bfcm',
      title: 'Shopify Launch, Migration & BFCM Readiness Playbook',
      summary: 'Pre-launch redirects, discount stacking checks, safety stock, and mobile checkout QA for peak sales.',
    },
    {
      slug: 'shopify-google-ads',
      file: 'merchant-center-next-pmax',
      title: 'Google Merchant Center & Performance Max Feed Playbook',
      summary: 'Suspension checks, price mismatch fixes, GTIN cleanup, and margin splits for Shopify Shopping feeds.',
    },
    {
      slug: 'shopify-meta-ads',
      file: 'advantage-plus-capi',
      title: 'Meta Advantage+, Performance 5 & Conversions API Playbook',
      summary: 'Conversions API deduplication, Event Match Quality checks, and Advantage+ structure for Shopify stores.',
    },
    {
      slug: 'shopify-theme-development',
      file: 'checkout-extensibility-pixels',
      title: 'Shopify Checkout Extensibility, Web Pixels & Functions Playbook',
      summary: 'Migration checks from legacy checkout scripts to Checkout UI extensions, custom Web Pixels, and Functions.',
    },
  ];
  return `<div class="related"><h3>Flagship Shopify playbooks</h3><ul class="doc-links">${playbooks.map(item => `<li><a href="${referencePath(config, item.slug, item.file)}">${escape(item.title)}</a><span>${escape(item.summary)}</span></li>`).join('')}</ul></div>`;
}

export function renderProductPage(config: PublicPageConfig = {}): string {
  const install = config.launchStage === 'public' ? appLink(config) : undefined;
  const plugin = releaseLink(config);
  const mcpUrl = mcpEndpoint(config);
  const openMcpUrl = openMcpEndpoint(config);

  const liveStoreNote = install
    ? `<a href="${install}">Install on Shopify</a> or <a href="${pagePath(config, '/setup#store-connection')}">read live store setup</a>.`
    : `The live store connection is waiting for Shopify App Store review. The connector link and CLI above work now. <a href="${pagePath(config, '/setup#store-connection')}">Read live store details</a>.`;

  const releaseNote = plugin
    ? `<a href="${escape(plugin)}">Download skills-only plugin (${RELEASE_VERSION})</a> · <a href="${pagePath(config, '/setup')}">ZIP files and troubleshooting</a>`
    : `<a href="${RELEASE_TAG_URL}">Browse ${RELEASE_VERSION} release files</a> · <a href="${pagePath(config, '/setup')}">ZIP files and troubleshooting</a>`;

  return layout(
    {
      page: 'guide',
      hasHero: true,
      hasSequence: true,
    },
    `
    <section class="hero stage">
      <canvas class="hero-canvas" data-hero-canvas aria-hidden="true"></canvas>
      <div class="shell hero-grid">
        <div class="hero-main">
          <h1 class="hero-h1">Shopify VA skills for AI agents</h1>
          <p class="hero-sub">19 free Shopify AI skills under the MIT license for Shopify VA tasks across listings, orders, ads, and Liquid themes. Connect the Shopify MCP server to ChatGPT or Claude, or install via CLI for coding agents. Your AI app drafts the work, and you approve every change in Shopify Admin.</p>
          ${heroWorkbench(openMcpUrl, pagePath(config, '/setup'))}
        </div>
        <div class="hero-aside" id="examples" role="region" aria-labelledby="examples-heading">
          <h2 class="aside-h" id="examples-heading">Sample tasks</h2>
          <p class="aside-sub">Paste product specs, CSV exports, or order logs. Your AI app flags missing facts and drafts the work for you to review.</p>
          ${sampleOutputsSection()}
        </div>
      </div>
    </section>

    <section id="sequence" class="band band-major" aria-labelledby="sequence-heading">
      <div class="shell">
        <div class="section-head">
          <h2 id="sequence-heading">What comes first</h2>
          <p>Follow these seven stages in order for a new store or launch. If your live store already has one clear problem, jump straight to that stage.</p>
        </div>
        ${sequenceSection(config)}
      </div>
    </section>

    <section id="bottlenecks" class="band band-major" aria-labelledby="bottlenecks-heading">
      <div class="shell">
        <div class="section-head">
          <h2 id="bottlenecks-heading">Common store problems</h2>
          <p>Find what is slowing your store down and copy the prompt to start.</p>
        </div>
        ${bottleneckTable(config)}
        ${flagshipPlaybooksBlock(config)}
      </div>
    </section>

    <section id="skills" class="band band-related" aria-labelledby="skills-heading">
      <div class="shell">
        <div class="section-head">
          <h2 id="skills-heading">All ${SKILL_COUNT} Shopify skills</h2>
          <p>Copy a starter prompt from the list, or open any skill to read its full instructions.</p>
        </div>
        ${skillCatalogSection(config)}
      </div>
    </section>

    <section id="setup" class="band band-major" aria-labelledby="setup-heading">
      <div class="shell">
        <div class="section-head">
          <h2 id="setup-heading">How to set up</h2>
          <p>You can start without a Shopify account or store access. When you're ready for a store, ${affiliateLink('start a free Shopify trial')} (affiliate link).</p>
        </div>
        <ol class="quick-setup">
          <li>
            <h3>Connect your AI app</h3>
            <p>In Claude, open Settings → Connectors → Add custom connector. ChatGPT keeps custom connectors under Settings → Apps &amp; Connectors (some plans need Developer mode on). Paste the connector link from the <a href="#install">setup box at the top of this page</a> and save.</p>
            <p>For Claude Code, Codex, Cursor, and other coding agents, run the install command from the same box once.</p>
          </li>
          <li>
            <h3>Try one product listing</h3>
            <p>Open a new chat and paste this prompt. Fill in the brackets with facts the store owner has confirmed. Your AI app asks about anything missing, then writes the draft.</p>
            <pre class="request" tabindex="0"><code>${escape(firstRequest)}</code></pre>
            <button type="button" class="copy-btn copy-btn-line" data-copy="${escape(firstRequest)}" hidden>Copy prompt</button>
          </li>
          <li>
            <h3>Review before anything goes live</h3>
            <p>Paste only what the task needs, and never paste passwords, API keys, or card details. Check each draft against the store owner's facts before anyone applies it in Shopify Admin.</p>
          </li>
        </ol>
        <details class="setup-drawer">
          <summary>Other ways to install (plugins, CLI, ZIP files, and live store)</summary>
          <div class="setup-drawer-body">
            <p class="setup-intro">Supported AI apps and how each one connects.</p>
            ${supportedAppsMatrix()}
            <div class="cmd-list">
              ${cmdItem('Agent Skills CLI', `All ${SKILL_COUNT} skills`, CLI_ADD_CMD)}
              ${cmdItem('Context7 CLI', `All ${SKILL_COUNT} skills`, CTX7_ADD_CMD)}
              ${cmdItem('Claude Code', 'GitHub plugin', CLAUDE_PLUGIN_CMD)}
              ${cmdItem('Cursor', 'Run in Cursor chat', CURSOR_PLUGIN_CMD)}
              ${cmdItem('Antigravity', 'Plugin', AGY_PLUGIN_CMD)}
              ${cmdItem('OpenAI Codex', 'Step 1: add the marketplace', CODEX_MARKETPLACE_CMD)}
              ${cmdItem('OpenAI Codex', 'Step 2: install the plugin', CODEX_PLUGIN_CMD)}
              ${cmdItem('Live store data (optional)', 'Read-only, store owner approves', mcpUrl, 'mcp')}
            </div>
            <p class="setup-foot">${liveStoreNote}</p>
            <p class="setup-foot">${releaseNote}</p>
          </div>
        </details>
        <p class="setup-foot">ZIP files, ChatGPT Projects, and troubleshooting are in <a href="${pagePath(config, '/setup')}">the setup guide</a> · ${affiliateLink('Start a free Shopify trial')} (affiliate link).</p>
      </div>
    </section>

    <section id="faq" class="band band-related band-last" aria-labelledby="faq-heading">
      <div class="shell">
        <div class="section-head">
          <h2 id="faq-heading">FAQ</h2>
        </div>
        ${faqSection()}
        <p class="setup-foot">If you don't have a Shopify store yet, ${affiliateLink('start a free Shopify trial')} (affiliate link).</p>
      </div>
    </section>`,
    config,
  );
}

export function renderHelpPage(config: PublicPageConfig = {}): string {
  const install = config.launchStage === 'public' ? appLink(config) : undefined;
  const plugin = releaseLink(config);
  const connectionUrl = mcpEndpoint(config);
  const openMcpUrl = openMcpEndpoint(config);
  return layout(
    {
      page: 'setup',
      currentNav: 'setup',
    },
    `
    <div class="page-body shell">
      <div class="doc-head">
        ${breadcrumbNav(config, 'setup')}
        <h1>How to set up Shopify AI skills and the MCP server</h1>
        <p>Connect all ${SKILL_COUNT} Shopify AI skills through the Shopify MCP server or CLI for Shopify VA work. You don't need an account or store access.</p>
        <nav class="doc-jump" aria-label="On this page"><a href="#quick-start">Four steps</a><a href="#install-help">All ways to connect</a><a href="#store-connection">Live store data</a><a href="#fix-issues">Fix common issues</a><a href="#contact">Contact</a></nav>
      </div>
      <section id="quick-start">
        <h2>Set up in four steps</h2>
        <h3>1. Connect your AI app</h3>
        <p>Claude: open Settings → Connectors → Add custom connector, paste this link, and save.</p>
        ${cmdRow(openMcpUrl, 'connector link')}
        <p>ChatGPT: open Settings → Apps &amp; Connectors and create a custom connector with the same link. Some plans need Developer mode turned on first.</p>
        <p>Coding agents (Claude Code, Codex, Cursor, and others): run this once in your terminal.</p>
        ${cmdRow(CLI_ADD_CMD, 'install command')}
        <h3>2. Try one product listing</h3>
        <p>Open a new chat and paste this prompt. Fill in the brackets with facts the store owner has confirmed. Your AI app asks about anything missing, then writes the draft.</p>
        <pre class="request" tabindex="0"><code>${escape(firstRequest)}</code></pre>
        <button type="button" class="copy-btn copy-btn-line" data-copy="${escape(firstRequest)}" hidden>Copy prompt</button>
        <h3>3. Ask for daily tasks</h3>
        <p>Describe the problem in plain words, and your AI app picks the right skill. For example:</p>
        <ul>
          <li>"Check this product CSV for missing prices and duplicate SKUs."</li>
          <li>"Draft a reply to this late-order email using our shipping policy."</li>
          <li>"Build a chargeback evidence packet from these order details."</li>
          <li>"Our Merchant Center feed has disapproved products. What should I fix first?"</li>
        </ul>
        <h3>4. Follow three rules</h3>
        <ol class="steps">
          <li>Paste only what the task needs. Never paste passwords, API keys, card details, or extra customer data.</li>
          <li>Treat every answer as a draft. Check it against the facts the store owner gave you before you use it.</li>
          <li>Get approval before any store change. Your AI app only reads and drafts, so you or the store owner apply changes in Shopify Admin.</li>
        </ol>
        <p>Every skill on the <a href="${pagePath(config, '#skills')}">main page</a> comes with a starter prompt you can copy.</p>
      </section>
      <section id="install-help">
        <h2>All ways to connect</h2>
        <dl>
          <dt>ChatGPT and Claude (custom connector)</dt>
          <dd><p>Add this link as a custom connector (remote MCP server). It gives your AI app all ${SKILL_COUNT} skills and ${WORKFLOWS.length} VA task workflows. Compare a rival’s offer or investigate why sales rose while earnings fell.</p>${cmdRow(openMcpUrl, 'connector link')}</dd>
          <dt>Agent Skills CLI (most coding agents)</dt>
          <dd><p>Run this once. To see the list before you install, add <code>--list</code> to the end.</p>${cmdRow(CLI_ADD_CMD, 'Agent Skills CLI command')}</dd>
          <dt>Context7 CLI</dt>
          <dd><p>Install all ${SKILL_COUNT} skills through Context7.</p>${cmdRow(CTX7_ADD_CMD, 'Context7 CLI command')}</dd>
          <dt>Claude Code plugin</dt>
          <dd><p>Run this in your terminal, or the second command inside a Claude Code session. To confirm all ${SKILL_COUNT} skills loaded, run <code>claude plugin details shopify-va-toolkit</code>.</p>${cmdRow(CLAUDE_PLUGIN_CMD, 'Claude Code terminal command')}${cmdRow(CLAUDE_SESSION_CMD, 'Claude Code session command')}</dd>
          <dt>Cursor plugin</dt>
          <dd><p>Run this in Cursor chat, or use the Agent Skills CLI above.</p>${cmdRow(CURSOR_PLUGIN_CMD, 'Cursor command')}</dd>
          <dt>Antigravity plugin</dt>
          <dd><p>Paste this into your terminal.</p>${cmdRow(AGY_PLUGIN_CMD, 'Antigravity command')}</dd>
          <dt>OpenAI Codex plugin</dt>
          <dd><p>Run these two commands in order.</p>${cmdRow(CODEX_MARKETPLACE_CMD, 'Codex marketplace command')}${cmdRow(CODEX_PLUGIN_CMD, 'Codex plugin command')}<p>${plugin ? `You can also download <a href="${escape(plugin)}">the skills-only plugin file</a>.` : `You can also browse <a href="${RELEASE_TAG_URL}">Release ${RELEASE_VERSION}</a>.`}</p></dd>
          <dt>Claude web or desktop (Skills ZIP)</dt>
          <dd><p>Download <a href="${STARTER_SKILL_ZIP_URL}"><code>shopify-va.zip</code></a> or <a href="${PRODUCT_LISTING_ZIP_URL}"><code>shopify-product-listing.zip</code></a> from <a href="${RELEASE_TAG_URL}">Release ${RELEASE_VERSION}</a>. Under Customize → Skills, upload the ZIP without unzipping it, then turn it on. The Anthropic Plugin Directory listing is under review.</p></dd>
          <dt>ChatGPT Projects (manual setup)</dt>
          <dd><p>Download and unzip a skill ZIP from <a href="${RELEASE_TAG_URL}">${RELEASE_VERSION}</a>, paste the text of <code>SKILL.md</code> into Project instructions, and upload the files from <code>references/</code> as project files.</p></dd>
        </dl>
        <p><a href="${sourceFile('docs/ai-agent-setup.md')}">Full coding agent setup guide</a> · <a href="${RELEASE_TAG_URL}">All ${RELEASE_VERSION} downloads</a> · <a href="${SOURCE_ZIP}">Full source ZIP</a></p>
      </section>
      <section id="store-connection">
        <h2>Read live store data (optional)</h2>
        ${
          install
            ? `<ol class="steps"><li>The store owner installs <a href="${install}">Marketing Skills VA Toolkit</a> on the Shopify store.</li><li>In Claude or ChatGPT connectors, enter <code>${escape(connectionUrl)}</code>.</li><li>Sign in, then paste the pairing code in Shopify Admin so the store owner can approve read access.</li><li>Ask your AI app to show the store name first, so you know it's the right store.</li></ol>`
            : `<p>The live store connection is waiting for Shopify App Store review. Until then, use the connector link or CLI above. After approval, or on a development store, add this remote MCP server URL:</p>${cmdRow(connectionUrl, 'live store connection link')}`
        }
        <p>This connection can only read the store. By default it asks for three read scopes: <code>read_products</code>, <code>read_inventory</code>, and <code>read_orders</code>. It cannot edit products, send customer emails, take payments, or issue refunds. Sign-in uses OAuth 2.1 with PKCE.</p>
        <p>The store owner can also turn on four optional read scopes inside the app: <code>read_reports</code>, <code>read_discounts</code>, <code>read_themes</code>, and <code>read_customers</code>. Even with <code>read_customers</code> enabled, the connection reads totals only and never pulls buyer names or emails.</p>
        <p><a href="https://help.openai.com/en/articles/11487775-connectors-in-chatgpt">ChatGPT connector docs</a> · <a href="https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp">Claude MCP docs</a></p>
      </section>
      <section id="fix-issues" class="related">
        <h2>Fix common issues</h2>
        <dl>
          <dt>My AI app won't accept Markdown (.md) files</dt>
          <dd>Use the connector link instead, or rename copies of the files to <code>.txt</code>.</dd>
          <dt>Sign-in code expired</dt>
          <dd>Start a new sign-in. Old codes can't be reused.</dd>
          <dt>Store owner approval is pending</dt>
          <dd>Ask the store owner to approve the code in Shopify Admin. Staff accounts can't approve AI connections.</dd>
          <dt>Results show only one page</dt>
          <dd>Ask your AI app to read the next page, or to tell you which records it checked.</dd>
        </dl>
      </section>
      <section id="contact" class="related">
        <h2>Contact and support</h2>
        <p>Email <a href="mailto:${SUPPORT}">${SUPPORT}</a> for help, or open a <a href="${REPOSITORY}/issues">GitHub issue</a> for public questions. Don't post passwords, keys, or private store data in a public issue.</p>
        <p><a href="${pagePath(config, '/privacy')}">Privacy notice</a> · <a href="${pagePath(config, '/llms.txt')}">llms.txt</a> · ${affiliateLink('Start a free Shopify trial')}</p>
      </section>
    </div>`,
    config,
  );
}

export function renderPrivacyPage(config: PublicPageConfig = {}): string {
  return layout(
    {
      page: 'privacy',
    },
    `
    <div class="page-body shell">
      <div class="doc-head">
        ${breadcrumbNav(config, 'privacy')}
        <h1>Shopify skills privacy notice</h1>
        <p>${config.launchStage === 'public' ? 'This notice covers the live read-only Shopify MCP server.' : 'This notice covers the Shopify MCP server while it waits for Shopify App Store review.'}</p>
        <p class="muted">Updated November 25, 2026. Operator: Vince Servidad.</p>
      </div>
      <section>
        <h2>What the MCP server reads</h2>
        <p>The no-sign-in link serves only the public skills and stores no user data. If a store owner turns on the optional live store connection, it runs fixed read-only queries using <code>read_products</code>, <code>read_inventory</code>, and <code>read_orders</code>.</p>
        <p>Store owners can also grant four optional read scopes inside the app: <code>read_reports</code>, <code>read_discounts</code>, <code>read_themes</code>, and <code>read_customers</code>. Customer and order queries return store totals and order line items without personal contact details or payment data. Shopify still classifies order records as protected customer data.</p>
      </section>
      <section>
        <h2>What we store and for how long</h2>
        <p>For live store connections, we store encrypted OAuth and Shopify token records so the connection keeps working:</p>
        <ul class="retention-list">
          <li>MCP access tokens: 1 hour.</li>
          <li>Store grants and rotating MCP refresh tokens: up to 7 days.</li>
          <li>Encrypted Shopify tokens: up to 7 days from owner approval (or earlier upstream expiry).</li>
          <li>OAuth client entries: 28 days.</li>
          <li>Pending owner approvals: 10 minutes.</li>
          <li>Review codes and auth codes: 2 minutes.</li>
          <li>Hashed lifecycle markers: 28 days (no shop domain, buyer data, or tokens).</li>
          <li>Hashed webhook receipts: 7 days (no shop domain, buyer data, or tokens).</li>
        </ul>
        <p>An hourly job deletes expired records. We don't save client briefs, uploaded files, chats, or query results.</p>
      </section>
      <section class="related">
        <h2>Your controls and contact</h2>
        <p>Store owners approve every live store connection in Shopify Admin. They can remove access or uninstall the app at any time. We respond to Shopify's customer data request and data deletion webhooks.</p>
        <p>Email <a href="mailto:${SUPPORT}">${SUPPORT}</a> for privacy requests, or open a <a href="${REPOSITORY}/issues">GitHub issue</a>. This service is free under the MIT license, with no payments, ad trackers, or data sales.</p>
      </section>
    </div>`,
    config,
  );
}

/* Skill pages: /shopify-va/skills/<slug> renders a skill's SKILL.md, and /shopify-va/skills/<slug>/references/<file>
   renders one of its reference files. The Markdown comes from the generated skill-docs.ts (no filesystem at runtime). */
type SkillPage = { skill: SkillCatalogEntry; doc: { slug: string; description: string; body: string } };
type ReferencePage = { skill: SkillCatalogEntry; file: string; title: string; body: string };

const SKILL_PAGES = new Map<string, SkillPage>(SKILL_CATALOG.flatMap(skill => {
  const doc = SKILL_DOCS.find(entry => entry.slug === skill.slug);
  return doc ? [[skill.slug, { skill, doc }] as const] : [];
}));
const REFERENCE_PAGES = new Map<string, ReferencePage>(SKILL_REFERENCES.flatMap(reference => {
  const skill = SKILL_PAGES.get(reference.slug)?.skill;
  return skill ? [[`${reference.slug}/${reference.file}`, { skill, file: reference.file, title: markdownTitle(reference.body) ?? reference.file, body: reference.body }] as const] : [];
}));

function skillPath(config: PublicPageConfig, slug: string): string {
  return pagePath(config, `/skills/${slug}`);
}
function referencePath(config: PublicPageConfig, slug: string, file: string): string {
  return pagePath(config, `/skills/${slug}/references/${file}`);
}
const skillUrl = (slug: string) => `${SITE_ORIGIN}/shopify-va/skills/${slug}`;
const referenceUrl = (slug: string, file: string) => `${SITE_ORIGIN}/shopify-va/skills/${slug}/references/${file}`;

/** Every skill and reference page path (canonical form, no trailing slash), for the sitemap and tests. */
export function skillPagePaths(): { skills: string[]; references: string[] } {
  return {
    skills: [...SKILL_PAGES.keys()].map(slug => `/shopify-va/skills/${slug}`),
    references: [...REFERENCE_PAGES.values()].map(page => `/shopify-va/skills/${page.skill.slug}/references/${page.file}`),
  };
}

/** The pages the sitemap lists: every skill page and every reference page that is its own canonical. */
function canonicalSkillPagePaths(): string[] {
  const { skills, references } = skillPagePaths();
  return [...skills, ...references.filter(path => { const [, slug, file] = /^\/shopify-va\/skills\/([a-z0-9-]+)\/references\/([a-z0-9-]+)$/.exec(path)!; return canonicalReferencePath(slug!, file!) === path; })];
}

const BRAND_SUFFIX = ' | Marketing Skills';

function skillHeading(name: string): string {
  return /\bshopify\b/i.test(name) ? name : `Shopify ${name}`;
}

function skillTitle(name: string): string {
  return `${skillHeading(name)} AI Skill${BRAND_SUFFIX}`;
}

/** Human SERP meta descriptions (125-155 chars) for every skill page, replacing raw YAML router triggers. */
const SKILL_DESCRIPTIONS: Readonly<Record<string, string>> = {
  'shopify-product-listing':
    'Draft and check Shopify product listings from confirmed specs, covering titles, descriptions, variants, pricing, inventory, and product SEO.',
  'shopify-catalog-operations':
    'Plan bulk Shopify catalog edits, CSV imports, variant updates, metafields, taxonomy, and multi-channel SKU sync with pilot checks and rollbacks.',
  'shopify-product-page':
    'Review and rewrite Shopify product pages to clarify mobile layout, proof placement, product claims, and offer details without guessing specs.',
  'shopify-merchandising':
    'Organize Shopify collections, sorting rules, featured in-stock items, native bundles, upsells, and discount codes with full checkout QA tests.',
  'shopify-product-research':
    'Evaluate Shopify product ideas with buyer demand, competitor pricing, supplier checks, landed unit margins, and operational risk before sourcing.',
  'shopify-order-operations':
    'Handle Shopify order edits, fulfillment routing, shipping errors, returns, refunds, fraud holds, and chargeback evidence packets with approval.',
  'shopify-support':
    'Draft policy-grounded Shopify customer support replies, helpdesk macros, Inbox instant answers, FAQs, and escalation notes from verified facts.',
  'shopify-flow-automation':
    'Design and audit Shopify Flow automations for fraud holds, low-stock alerts, VIP tags, and error handling with test steps before activation.',
  'shopify-va':
    'Coordinate daily Shopify VA tasks across all 19 skills, prioritize client queues, track missing owner facts, and write clear shift handovers.',
  'shopify-va-training':
    'Create Shopify VA onboarding plans, role SOPs, least-privilege staff access checklists, sanitized practice tasks, and QA review scorecards.',
  'shopify-google-ads':
    'Audit Shopify Google Ads, Shopping feeds, Performance Max campaigns, search terms, and Merchant Center issues before changing budgets or bids.',
  'shopify-meta-ads':
    'Audit Shopify Meta Ads across Advantage+ campaigns, Conversions API tracking, pixel deduplication, creative mix, and net margin before scaling.',
  'shopify-creative-strategy':
    'Turn verified Shopify customer reviews into Meta and TikTok ad angles, short video hooks, creator briefs, and structured creative test plans.',
  'shopify-seo':
    'Improve Shopify organic search with keyword mapping, collection and product page structure, Product JSON-LD, internal links, and crawl checks.',
  'shopify-cro':
    'Find where Shopify shoppers drop off across product pages, cart, and checkout, and plan statistically valid A/B tests ranked by impact.',
  'shopify-email-marketing':
    'Plan and review Shopify email and SMS flows, including welcome, abandoned cart, post-purchase, and win-back series with sender compliance.',
  'shopify-store-audit':
    'Audit a full Shopify store across mobile UX, checkout, installed apps, tracking, and pre-launch or BFCM readiness, then rank the top fixes.',
  'shopify-analytics':
    'Break down Shopify net sales, refunds, AOV, and ad spend, and reconcile Shopify Analytics with GA4 and ad platforms for clear weekly reports.',
  'shopify-theme-development':
    'Plan and build scoped Shopify Liquid theme edits, JSON templates, Checkout UI extensions, and Web Pixels on a duplicate theme first.',
};

type ReferenceMeta = { title: string; description: string };

/** Human SERP titles (<= 60 chars, single "Shopify") and meta descriptions (125-155 chars) for every reference page. */
const REFERENCE_META: Readonly<Record<string, ReferenceMeta>> = {
  // Store Analytics
  'shopify-analytics/diagnosis-framework': {
    title: 'Shopify Sales Performance Breakdown Guide',
    description:
      'Break down Shopify revenue swings into sessions, conversion rate, and AOV, then log verified store changes before naming a root cause.',
  },
  'shopify-analytics/reporting-framework': {
    title: 'Shopify Analytics Reporting Framework | Marketing Skills',
    description:
      'Define Shopify metric contracts, net sales and contribution formulas, cross-platform reconciliation tables, and weekly client report structure.',
  },
  'shopify-analytics/shopify-analytics-ga4-consent': {
    title: 'Shopify Analytics, GA4 & Consent Mode v2 Guide',
    description:
      'Reconcile Shopify Analytics, ShopifyQL, and GA4 Web Pixels with Consent Mode v2 signals so order counts and ad attribution stay accurate.',
  },
  'shopify-analytics/worked-example': {
    title: 'Shopify Margin vs Revenue Worked Example',
    description:
      'Worked example showing why higher Shopify gross sales can hide lower contribution profit once discounts, refunds, shipping, and ad spend count.',
  },

  // Catalog & Inventory
  'shopify-catalog-operations/bulk-operations': {
    title: 'Shopify Bulk Catalog & CSV Import Guide',
    description:
      'Run safe Shopify bulk CSV imports with preflight checks, small pilot tests, batch records, and post-import verification before live rollout.',
  },
  'shopify-catalog-operations/catalog-governance': {
    title: 'Shopify Catalog Governance & Field Rules',
    description:
      'Assign field ownership, allowed values, naming standards, and exception rules so Shopify product data stays clean across teams and channels.',
  },
  'shopify-catalog-operations/catalog-review': {
    title: 'Shopify Product Catalog Review Workflow',
    description:
      'Inspect a Shopify catalog read-only for missing prices, duplicate SKUs, messy tags, and variant errors, then hand off a reviewable fix plan.',
  },
  'shopify-catalog-operations/change-files': {
    title: 'Shopify CSV Change Files & Diff QA Guide',
    description:
      'Prepare Shopify import files with before-and-after diff tables and stop gates so store owners approve catalog edits before any live import.',
  },
  'shopify-catalog-operations/high-variant-combined-listings': {
    title: 'Shopify High-Variant & Combined Listings Guide',
    description:
      'Plan Shopify catalogs above 100 variants, 2,048-variant limits, Combined Listings on Plus, and Category Metafields without breaking feeds.',
  },
  'shopify-catalog-operations/reorder-planning': {
    title: 'Shopify Reorder Planning & Purchase Orders',
    description:
      'Combine Shopify stock counts with confirmed supplier lead times, case packs, and unit costs to plan product reorders without guessing numbers.',
  },
  'shopify-catalog-operations/stock-review': {
    title: 'Shopify Inventory & Stock Review Workflow',
    description:
      'Review Shopify inventory levels read-only against owner thresholds to flag stockouts, oversell risks, and untracked variants before updating.',
  },
  'shopify-catalog-operations/subscriptions-multichannel': {
    title: 'Shopify Subscriptions & Multi-Channel Sync',
    description:
      'Audit Shopify SKU sync for TikTok Shop, Shop App, and Amazon alongside subscription selling plans so inventory and pricing stay consistent.',
  },
  'shopify-catalog-operations/worked-example': {
    title: 'Shopify Bulk Price Update Safety Example',
    description:
      'Worked example showing how a preflight dry run catches blank inventory cells and missing SKUs before a risky Shopify bulk price import runs.',
  },

  // Ad Creative Strategy
  'shopify-creative-strategy/ftc-endorsement-compliance': {
    title: 'Shopify Ad FTC Endorsement & Review Rules',
    description:
      'Apply US FTC endorsement and review disclosure rules (16 CFR Parts 255 and 465) when scripting Shopify UGC ads, creator briefs, and claims.',
  },
  'shopify-creative-strategy/hooks': {
    title: 'Shopify Ad Hook Development Guide | Marketing Skills',
    description:
      'Write review-backed Shopify ad hooks that lead with clear product proof, real numbers, and demonstrations instead of hollow teaser openers.',
  },
  'shopify-creative-strategy/testing-framework': {
    title: 'Shopify Ad Creative Testing Framework',
    description:
      'Plan and log Shopify ad creative tests across concept, hook, format, creator, and landing page so you can tell which change moved results.',
  },

  // Conversion Rate (CRO)
  'shopify-cro/conversion-frameworks': {
    title: 'Shopify CRO Funnel & Experiment Frameworks',
    description:
      'Work backward from Shopify orders and contribution profit to write testable CRO hypotheses, check traffic readiness, and rank store experiments.',
  },
  'shopify-cro/examples': {
    title: 'Shopify CRO Problem & Experiment Examples',
    description:
      'Sample Shopify CRO problem records, experiment briefs, backlog rows, and inconclusive test write-ups built around evidence rather than guesses.',
  },
  'shopify-cro/experiment-validity-friction': {
    title: 'Shopify A/B Test Validity & Mobile Friction',
    description:
      'Check sample size, sample ratio mismatch, and mobile checkout friction so Shopify CRO experiments produce reliable decisions you can act on.',
  },

  // Email & SMS Flows
  'shopify-email-marketing/deliverability-sms-compliance': {
    title: 'Shopify Email Deliverability & SMS Compliance',
    description:
      'Meet Gmail and Yahoo bulk sender authentication rules (SPF, DKIM, DMARC), warm sending domains, sunset inactive contacts, and check US SMS rules.',
  },
  'shopify-email-marketing/flow-library': {
    title: 'Shopify Email & SMS Flow Library | Marketing Skills',
    description:
      'Design welcome, browse abandonment, cart recovery, post-purchase, and win-back flows for Shopify with clear consent checks and exit rules.',
  },
  'shopify-email-marketing/lifecycle-framework': {
    title: 'Shopify Email Lifecycle & Segment Framework',
    description:
      'Map Shopify customer lifecycle stages, event contracts, segment rules, and message briefs so retention campaigns match verified store events.',
  },

  // Shopify Flow
  'shopify-flow-automation/automation-patterns': {
    title: 'Shopify Flow Automation Design Patterns',
    description:
      'Structure Shopify Flow triggers, conditions, idempotency checks, error handling, and staged rollouts so automations run without duplicates.',
  },
  'shopify-flow-automation/examples': {
    title: 'Shopify Flow Specification Examples | Marketing Skills',
    description:
      'Example Shopify Flow specs for low-stock internal alerts, high-value order review queues, and test matrices ready to verify in your store.',
  },
  'shopify-flow-automation/official-flow-recipes': {
    title: 'Official Shopify Flow Operational Recipes',
    description:
      'Five practical Shopify Flow recipes for fraud order holds, low-stock alerts, VIP tagging, preorder checks, and daily exception digests.',
  },

  // Google Ads & Shopping
  'shopify-google-ads/audit-checklist': {
    title: 'Shopify Google Ads Audit Checklist | Marketing Skills',
    description:
      'Audit Shopify Google Ads accounts across unit economics, conversion tracking, Search, Shopping, Performance Max, and Merchant Center health.',
  },
  'shopify-google-ads/campaign-structure': {
    title: 'Shopify Google Ads Campaign Structure Guide',
    description:
      'Decide how to split Shopify Google Ads campaigns by query intent, brand terms, margin tiers, and geography with clear gates before scaling.',
  },
  'shopify-google-ads/merchant-center-next-pmax': {
    title: 'Shopify Merchant Center Next & PMax Feed Guide',
    description:
      'Fix Google Merchant Center Next disapprovals, supplemental feeds, GTINs, and Performance Max margin splits for Shopify Shopping campaigns.',
  },
  'shopify-google-ads/official-google-methods': {
    title: 'Official Google Ads & Merchant Center for Shopify',
    description:
      'Verify Enhanced Conversions, Consent Mode v2, Smart Bidding value rules, brand exclusions, and Merchant Center policy checks for Shopify.',
  },

  // Merchandising
  'shopify-merchandising/discount-setup': {
    title: 'Shopify Discount Setup & Checkout QA Guide',
    description:
      'Configure Shopify discount codes and automatic offers with owner sign-off, combination rules, and full cart-to-checkout tests before launch.',
  },
  'shopify-merchandising/merchandising-framework': {
    title: 'Shopify Store Merchandising Framework',
    description:
      'Plan Shopify homepage, navigation, collection sorting, in-stock filters, bundles, and cart recommendations around verified inventory and profit.',
  },
  'shopify-merchandising/planning-template': {
    title: 'Shopify Collection & Merchandising Templates',
    description:
      'Structured templates for Shopify collection plans, campaign merchandising layouts, and pre-launch QA checks tied to real business goals.',
  },
  'shopify-merchandising/search-discovery-bundles': {
    title: 'Shopify Search & Discovery and Native Bundles',
    description:
      'Set up Shopify Search and Discovery filters, synonyms, product boosts, and native Shopify Bundles with clear inventory and checkout checks.',
  },

  // Meta Ads
  'shopify-meta-ads/advantage-plus-capi': {
    title: 'Shopify Meta Advantage+ & Conversions API Guide',
    description:
      'Audit the Shopify Facebook and Instagram channel, Conversions API deduplication, Event Match Quality, and Advantage+ structure before scaling.',
  },
  'shopify-meta-ads/campaign-framework': {
    title: 'Shopify Meta Ads Audit & Analysis Framework',
    description:
      'Review Shopify Meta Ads across net margin, tracking reliability, creative delivery, and funnel drop-off before deciding which campaigns to change.',
  },
  'shopify-meta-ads/official-meta-methods': {
    title: 'Official Meta Ads Methods & Performance 5 for Shopify',
    description:
      'Apply Meta Performance 5 validation, bid strategies, Advantage+ Catalog Ads, Placement Asset Customization, and policy checks for Shopify.',
  },
  'shopify-meta-ads/optimization-rules': {
    title: 'Shopify Meta Ads Budget & Scaling Decision Rules',
    description:
      'Avoid judging Shopify Meta Ads on CTR or CPM alone by enforcing pre-change gates, attribution checks, and controlled budget scaling rules.',
  },

  // Order Operations
  'shopify-order-operations/b2b-wholesale': {
    title: 'Shopify B2B & Wholesale Orders Guide',
    description:
      'Handle Shopify B2B company accounts, wholesale price catalogs, payment terms, draft orders, and minimum order rules with clear approval gates.',
  },
  'shopify-order-operations/chargeback-evidence': {
    title: 'Shopify Chargeback & Dispute Evidence Playbook',
    description:
      'Assemble factual Shopify Payments chargeback evidence packets using order timestamps, AVS and CVV checks, carrier scans, and policy quotes.',
  },
  'shopify-order-operations/exception-handling': {
    title: 'Shopify Order Exception & Escalation Guide',
    description:
      'Know when to escalate Shopify chargebacks, fraud flags, high-value orders, and data requests, and log every proposed action before approval.',
  },
  'shopify-order-operations/multi-location-routing-markets': {
    title: 'Shopify Markets & Multi-Location Order Routing',
    description:
      'Audit Shopify Markets setup, multi-location inventory priorities, and order routing rules to stop surprise split shipments and fulfillment delays.',
  },
  'shopify-order-operations/order-workflows': {
    title: 'Shopify Order Edits, Refunds & Fulfillment Guide',
    description:
      'Follow safe step-by-step checks for Shopify order edits, payment capture, fulfillment holds, returns, refunds, cancellations, and draft orders.',
  },
  'shopify-order-operations/pos-operations': {
    title: 'Shopify POS Daily Operations & Exchanges Guide',
    description:
      'Manage Shopify POS in-store orders, returns, exchanges, warehouse stock transfers, and end-of-day register checks across Lite and Pro setups.',
  },
  'shopify-order-operations/shipping-3pl-exceptions': {
    title: 'Shopify Shipping Profiles & 3PL Exceptions Guide',
    description:
      'Audit Shopify shipping profiles, carrier checkout rates, and stuck 3PL or dropship orders with a safe verification checklist before live edits.',
  },

  // Product Listings
  'shopify-product-listing/listing-fields': {
    title: 'Shopify Product Listing Field Contract',
    description:
      'Map every Shopify product field from titles, handles, and media alt text to pricing, variants, barcodes, and channels using verified facts.',
  },
  'shopify-product-listing/markets-localization': {
    title: 'Shopify Markets & Localized Product Listings',
    description:
      'Check translated product copy, market-specific pricing, currency display, and catalog publishing rules before selling across Shopify Markets.',
  },
  'shopify-product-listing/product-listing-check': {
    title: 'Shopify Product Listing Check Workflow',
    description:
      'Compare live Shopify product fields against confirmed specs read-only to spot missing details, claim errors, and edits for owner approval.',
  },
  'shopify-product-listing/qa-checklist': {
    title: 'Shopify Product Listing QA Checklist',
    description:
      'Verify target store, SKUs, barcodes, pricing, claims, and images before saving and publishing a new or updated Shopify product listing.',
  },
  'shopify-product-listing/taxonomy-compliance': {
    title: 'Shopify Product Taxonomy, GTIN & GPSR Guide',
    description:
      'Set Shopify Standard Product Taxonomy, Category Metafields, GTIN and MPN identifiers, HS codes, and EU GPSR safety fields for each product.',
  },
  'shopify-product-listing/worked-example': {
    title: 'Shopify Truthful Product Draft Worked Example',
    description:
      'Worked example showing how to draft a Shopify product listing from partial supplier specs while flagging every unconfirmed fact for review.',
  },

  // Product Pages
  'shopify-product-page/copy-frameworks': {
    title: 'Shopify Product Page Copy Frameworks',
    description:
      'Build a product truth table and evidence-backed message map so Shopify product pages answer buyer objections clearly without invented claims.',
  },
  'shopify-product-page/proof-compliance-mobile-ux': {
    title: 'Shopify PDP Proof Compliance & Mobile UX Checks',
    description:
      'Check Shopify product pages against FTC review rules (16 CFR Parts 465 and 255) alongside mobile fold clarity, accessibility, and proof checks.',
  },
  'shopify-product-page/templates': {
    title: 'Shopify Product Page Brief & Copy Templates',
    description:
      'Ready-to-fill templates for Shopify product page briefs, above-the-fold sections, benefit blocks, FAQs, and owner review handoffs.',
  },

  // Product Research
  'shopify-product-research/research-framework': {
    title: 'Shopify Product Research Framework | Marketing Skills',
    description:
      'Evaluate new Shopify product ideas across buyer demand, competitor pricing, landed unit margins, fulfillment constraints, and compliance risks.',
  },
  'shopify-product-research/validation-brief': {
    title: 'Shopify Product Opportunity & Validation Brief',
    description:
      'Document Shopify product opportunities with demand evidence, supplier question sets, small validation tests, and clear go or hold criteria.',
  },

  // Shopify SEO
  'shopify-seo/content-map': {
    title: 'Shopify SEO Content Map & Internal Linking',
    description:
      'Organize Shopify homepage, commercial collections, product pages, buying guides, and internal links so search engines crawl priority URLs.',
  },
  'shopify-seo/keyword-framework': {
    title: 'Shopify SEO Query & Page Mapping Framework',
    description:
      'Map Search Console query data to the right Shopify collection, product, or guide page and spot keyword cannibalization before rewriting copy.',
  },
  'shopify-seo/technical-seo-standards': {
    title: 'Technical SEO Standards for Shopify | Marketing Skills',
    description:
      'Audit Shopify Product JSON-LD, duplicate collection-product URLs, canonical tags, crawl rules, and Core Web Vitals (LCP, INP, CLS).',
  },

  // Store Audit
  'shopify-store-audit/app-stack-reviews': {
    title: 'Shopify App Stack Hygiene & Review Moderation',
    description:
      'Audit installed Shopify apps for theme script bloat, duplicate billing, and unused permissions alongside product review moderation hygiene.',
  },
  'shopify-store-audit/checklist': {
    title: 'Shopify Store Audit Checklist | Marketing Skills',
    description:
      'Inspect a Shopify storefront section by section across domain settings, navigation, collections, product pages, cart, checkout, and retention.',
  },
  'shopify-store-audit/frameworks': {
    title: 'Shopify Store Audit Frameworks & Priority Logic',
    description:
      'Document exact Shopify audit scope, evaluate stores across six lenses, rank issues by impact, and protect working elements from needless edits.',
  },
  'shopify-store-audit/growth-audit': {
    title: 'Shopify Ecommerce Growth Audit Guide',
    description:
      'Find what limits a Shopify store across acquisition, conversion, average order value, retention, and tracking, then plan the right skill order.',
  },
  'shopify-store-audit/launch-migration-bfcm': {
    title: 'Shopify Launch, Migration & BFCM Readiness Guide',
    description:
      'Run pre-launch QA, 301 redirect maps for WooCommerce or Magento migrations, discount stacking audits, and BFCM readiness checks on Shopify.',
  },
  'shopify-store-audit/worked-example': {
    title: 'Shopify Limited Store Audit Worked Example',
    description:
      'Worked example showing how to check denominator math and prioritize fixes accurately when a Shopify store audit has only partial data.',
  },

  // Customer Support
  'shopify-support/customer-reply': {
    title: 'Shopify Customer Support Reply Workflow',
    description:
      'Draft factual Shopify customer service replies from verified order records and store policies while flagging any escalation before sending.',
  },
  'shopify-support/faq-framework': {
    title: 'Shopify Support FAQ, Macro & Inbox Framework',
    description:
      'Build policy-backed Shopify helpdesk macros, storefront FAQs, and Shopify Inbox instant answers from real support ticket patterns.',
  },
  'shopify-support/privacy-requests': {
    title: 'Shopify Customer Data & Privacy Request Guide',
    description:
      'Process Shopify customer data access and erasure requests with identity checks, Admin privacy tools, and clear legal stop gates.',
  },
  'shopify-support/response-guidelines': {
    title: 'Shopify Support Response & Subscription Guidelines',
    description:
      'Write calm Shopify support replies grounded in order and carrier facts, including skip, swap, dunning, and cancellation subscription tickets.',
  },

  // Theme Development
  'shopify-theme-development/checkout-extensibility-pixels': {
    title: 'Shopify Checkout Extensibility & Web Pixels Guide',
    description:
      'Replace legacy checkout.liquid and Additional Scripts with Checkout UI extensions, custom Web Pixels, and Shopify Functions without data loss.',
  },
  'shopify-theme-development/debugging': {
    title: 'Shopify Theme Debugging & Validation Guide',
    description:
      'Reproduce Shopify theme bugs across templates, markets, and viewports, isolate Liquid or script causes, and validate fixes on a preview theme.',
  },
  'shopify-theme-development/liquid-patterns': {
    title: 'Shopify Theme Architecture & Liquid Patterns',
    description:
      'Follow Shopify Online Store 2.0 section design, JSON template structure, responsive media, JavaScript state, and high-variant Liquid rules.',
  },
  'shopify-theme-development/performance-accessibility-extensions': {
    title: 'Shopify Theme Speed, WCAG 2.2 AA & Extensions',
    description:
      'Verify Shopify Theme Check linting, Web Performance Dashboard Core Web Vitals, Theme App Extensions, and WCAG 2.2 AA accessibility standards.',
  },
  'shopify-theme-development/worked-example': {
    title: 'Shopify Variant State Theme Worked Example',
    description:
      'Worked example showing how to keep selected Shopify product variants, price updates, availability, and cart state synced in theme code.',
  },

  // Daily Store Coordinator (shopify-va)
  'shopify-va/client-setup': {
    title: 'Shopify Client Work Guide Setup Workflow',
    description:
      'Build a reusable Shopify client operating guide covering store rules, approval boundaries, and recurring routines from owner-confirmed facts.',
  },
  'shopify-va/connected-store-work': {
    title: 'Shopify Connected Store MCP Evidence Guide',
    description:
      'Use optional read-only Shopify MCP server tools alongside exported files to gather verified store evidence before routing work to a skill.',
  },
  'shopify-va/copy-quality-check': {
    title: 'Shopify Copy Quality Check | Marketing Skills',
    description:
      'Run a final plain-language QA pass on Shopify product pages, listings, ads, emails, SMS, SEO text, and support drafts before client handoff.',
  },
  'shopify-va/daily-store-check': {
    title: 'Shopify Daily Store Check Workflow | Marketing Skills',
    description:
      'Run a read-only morning check on Shopify orders, low stock, and broken storefront signals to build a ranked daily task list and client update.',
  },
  'shopify-va/daily-work-plan': {
    title: 'Shopify Daily VA Work Plan Workflow',
    description:
      'Turn a Shopify client task queue, operating guide, and prior handover into a ranked daily work plan with clear missing facts and approval gates.',
  },
  'shopify-va/deliverable-templates': {
    title: 'Shopify VA Client Deliverable Templates',
    description:
      'Four copy-ready Shopify VA deliverables: bulk CSV rollback QA sheet, launch and BFCM checklist, chargeback packet, and daily shift handover.',
  },
  'shopify-va/end-of-day-handover': {
    title: 'Shopify VA End-of-Day Handover Workflow',
    description:
      'Summarize completed Shopify VA checks, open blockers, unconfirmed owner facts, and next steps so the next shift continues from verified state.',
  },
  'shopify-va/initiative-record': {
    title: 'Shopify Multi-Stage Initiative Record Guide',
    description:
      'Track multi-skill Shopify launches, migrations, or recovery projects in one shared initiative record across merchants, VAs, and developers.',
  },
  'shopify-va/operating-checklists': {
    title: 'Shopify VA Operating Checklists & Approval Rules',
    description:
      'Standard Shopify VA task records, safe execution order, QA sampling steps, handover notes, and an approval matrix for store changes.',
  },
  'shopify-va/skill-sequence': {
    title: 'Shopify Skill Sequence & Stage Dependencies',
    description:
      'Follow the seven-stage build, launch, and marketing order across all 19 Shopify AI skills with five prerequisite gates before paid traffic.',
  },
  'shopify-va/store-operating-lifecycle': {
    title: 'Shopify Store Operating Lifecycle Framework',
    description:
      'Shared nine-stage operating model connecting all 19 Shopify AI skills from context and goal setting through verification and iteration.',
  },
  'shopify-va/task-routing': {
    title: 'Shopify VA Task Routing & Role Boundaries',
    description:
      'Route mixed Shopify store requests to the right specialist skill, keep one clear owner per output, and verify store permissions first.',
  },

  // VA Onboarding & SOPs
  'shopify-va-training/sop-framework': {
    title: 'Shopify VA SOP Framework & QA Levels',
    description:
      'Write clear Shopify VA standard operating procedures with owner rules, triggers, QA verification levels, and structured error records.',
  },
  'shopify-va-training/store-access': {
    title: 'Shopify VA Store Access & Offboarding Guide',
    description:
      'Grant least-privilege Shopify collaborator or staff permissions before a VA or agency starts work, verify access, and revoke it at offboarding.',
  },
  'shopify-va-training/training-plan': {
    title: 'Shopify VA Onboarding & Training Plan Guide',
    description:
      'Build a Shopify VA role charter, week-one progression, practical test scenarios, and competency checklists with clear owner approval rules.',
  },
  'shopify-va-training/va-training': {
    title: 'Shopify New VA Training Workflow | Marketing Skills',
    description:
      'Prepare role-specific Shopify VA instructions, sanitized practice tasks, exception drills, and a reviewer checklist without granting live access.',
  },

  'shopify-product-research/competitor-review': {
    title: 'Shopify Competitor Review: Compare Storefront Offers',
    description: 'Compare product claims, visual hierarchy and return terms on a rival Shopify page. Use your own evidence to draft one original test.',
  },
  'shopify-analytics/profit-review': {
    title: 'Shopify Profit Review: When Sales Rise and Earnings Fall',
    description: 'Trace changes in Shopify net sales, refunds, costs and ad spend across two periods. See when you can report contribution and what is missing.',
  },
  'shopify-catalog-operations/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Catalog Changes',
    description: 'Review Shopify catalog handovers for exact variant names, item counts and approved changes. Separate proposed edits from verified updates.',
  },
  'shopify-cro/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Conversion Tests',
    description: 'Check Shopify conversion test briefs for clear hypotheses, supported claims and accurate results. Keep planned changes distinct from observed lift.',
  },
  'shopify-flow-automation/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Flow Automation',
    description: 'Check Shopify Flow instructions for clear triggers, conditions and actions. Explain what was tested and which automations still need approval.',
  },
  'shopify-merchandising/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Merchandising',
    description: 'Review Shopify collection copy, promotion terms and product placement notes. Match availability, prices and dates to the approved campaign.',
  },
  'shopify-order-operations/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Order Updates',
    description: 'Check Shopify order updates against verified fulfillment, payment and refund records. Give the customer a clear next step without false promises.',
  },
  'shopify-product-research/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Product Research',
    description: 'Edit Shopify product research briefs for clear sources, accurate quotes and realistic demand estimates. Flag product claims that need verification.',
  },
  'shopify-store-audit/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Store Audits',
    description: 'Edit Shopify audit findings for clear evidence, realistic priorities and specific next steps. Distinguish observed problems from possible causes.',
  },
  'shopify-theme-development/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Theme Changes',
    description: 'Review Shopify theme handovers for precise preview links, tested devices and rollback instructions. Keep draft changes distinct from live updates.',
  },
  'shopify-va-training/copy-quality-check': {
    title: 'Shopify Copy Quality Check: VA Training',
    description: 'Check Shopify VA training instructions for realistic examples, plain language and explicit approvals. Remove private customer details before sharing.',
  },
  // Canonicalized copy-quality-check twins (each carries unique SERP metadata while canonicalizing to shopify-va/copy-quality-check)
  'shopify-analytics/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Store Analytics',
    description:
      'Final plain-language QA pass for Shopify Analytics weekly reports, reconciliation summaries, and KPI commentary before client handoff.',
  },
  'shopify-creative-strategy/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Ad Creative Strategy',
    description:
      'Final plain-language QA pass for Shopify ad hooks, UGC creator scripts, and creative test briefs to strip hype and unverified claims.',
  },
  'shopify-email-marketing/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Email & SMS Flows',
    description:
      'Final plain-language QA pass for Shopify welcome, abandoned cart, post-purchase, and SMS flow copy before loading drafts into your ESP.',
  },
  'shopify-google-ads/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Google Ads & Shopping',
    description:
      'Final plain-language QA pass for Shopify Search ad headlines, Performance Max assets, and Google Shopping feed copy before campaign upload.',
  },
  'shopify-meta-ads/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Meta Ads',
    description:
      'Final plain-language QA pass for Shopify Meta primary text, headlines, and Advantage+ ad copy to remove buzzwords and unsupported claims.',
  },
  'shopify-product-listing/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Product Listings',
    description:
      'Final plain-language QA pass for Shopify product titles, descriptions, bullets, and alt text so every claim matches confirmed product specs.',
  },
  'shopify-product-page/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Product Pages',
    description:
      'Final plain-language QA pass for Shopify product page headlines, benefit sections, social proof, and FAQs before publishing storefront edits.',
  },
  'shopify-seo/copy-quality-check': {
    title: 'Copy Quality Check for Shopify SEO | Marketing Skills',
    description:
      'Final plain-language QA pass for Shopify SEO title tags, meta descriptions, collection intros, and buying guides before publishing updates.',
  },
  'shopify-support/copy-quality-check': {
    title: 'Shopify Copy Quality Check: Customer Support',
    description:
      'Final plain-language QA pass for Shopify customer service replies, helpdesk macros, and Inbox answers so messages stay clear and factual.',
  },
};

const DUPLICATE_REFERENCE_TITLES = new Set([...REFERENCE_PAGES.values()].map(page => page.title).filter((title, index, all) => all.indexOf(title) !== index));
function referenceHeading(page: ReferencePage): string {
  return DUPLICATE_REFERENCE_TITLES.has(page.title) ? `${page.title} for ${page.skill.name}` : page.title;
}
function referenceTitle(page: ReferencePage): string {
  const custom = REFERENCE_META[`${page.skill.slug}/${page.file}`]?.title;
  if (custom) return custom;
  const heading = referenceHeading(page);
  const withShopify = /\bshopify\b/i.test(heading) ? heading : `Shopify ${heading}`;
  return withShopify.length <= 60 ? withShopify : `${withShopify.slice(0, 59).trimEnd()}`;
}
/** A reference file copied word for word into several skills (copy-quality-check.md) is one document: each copy
 *  points its canonical at the Daily Store Coordinator copy (or the first one), and only that copy is in the sitemap. */
const PRIMARY_REFERENCE = new Map<string, string>();
for (const [key, page] of REFERENCE_PAGES) {
  const twins = [...REFERENCE_PAGES.entries()].filter(([, other]) => other.body === page.body).map(([twin]) => twin);
  if (twins.length > 1) PRIMARY_REFERENCE.set(key, twins.find(twin => twin.startsWith('shopify-va/')) ?? twins[0]!);
}
function canonicalReferencePath(slug: string, file: string): string {
  const [primarySlug, primaryFile] = (PRIMARY_REFERENCE.get(`${slug}/${file}`) ?? `${slug}/${file}`).split('/');
  return `/shopify-va/skills/${primarySlug}/references/${primaryFile}`;
}
function referenceDescription(page: ReferencePage): string {
  const custom = REFERENCE_META[`${page.skill.slug}/${page.file}`]?.description;
  if (custom) return custom;
  return `Reference guide for ${skillHeading(page.skill.name)}: ${page.title}. Practical checklists and owner approval steps for Shopify store work.`;
}

function skillsTrail(): { name: string; url: string }[] {
  return [...breadcrumbTrail('guide'), { name: 'Skills', url: `${SITE_ORIGIN}/shopify-va#skills` }];
}

function docJsonLd(url: string, title: string, description: string, trail: { name: string; url: string }[]): string {
  return safeJsonLd({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'Marketing Skills', alternateName: 'MKT Skills', url: FAMILY_HOME, logo: LOGO_URL, sameAs: [REPOSITORY] },
    {
      '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'en',
      isPartOf: { '@id': MARKETING_WEBSITE_ID }, publisher: { '@id': ORGANIZATION_ID }, breadcrumb: { '@id': `${url}#breadcrumb` },
      about: { '@id': `${SITE_ORIGIN}/shopify-va#software` }, dateModified: SKILL_DOCS_UPDATED,
      primaryImageOfPage: { '@type': 'ImageObject', url: OG_IMAGE_URL, width: 1200, height: 630 },
    },
    { '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: trail.map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: item.url })) },
  ] });
}

/** Visible breadcrumb for generated pages: same markup as breadcrumbNav, with on-site hrefs for every link. */
function docCrumbs(config: PublicPageConfig, trail: { name: string; href: string }[]): string {
  const items = trail.map((item, index) => index === trail.length - 1
    ? `<li aria-current="page">${escape(item.name)}</li>`
    : `<li><a href="${item.href}">${escape(item.name)}</a></li>`).join('');
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

/** Link targets inside a skill file: SKILL.md and references/*.md become on-site pages, other repository files open
 *  their GitHub source, and absolute http(s) links stay as written. `from` is the file's folder in the repository. */
function skillLinkResolver(config: PublicPageConfig, from: string) {
  return (href: string): string | undefined => {
    if (/^(?:https?:|mailto:)/i.test(href) || href.startsWith('#')) return href;
    let resolved: URL;
    try { resolved = new URL(href, `https://repo.invalid/${from}/`); } catch { return undefined; }
    if (resolved.origin !== 'https://repo.invalid') return undefined;
    const path = decodeURIComponent(resolved.pathname.slice(1)), hash = resolved.hash;
    const skillFile = /^skills\/([a-z0-9-]+)\/SKILL\.md$/.exec(path);
    if (skillFile && SKILL_PAGES.has(skillFile[1]!)) return `${skillPath(config, skillFile[1]!)}${hash}`;
    const reference = /^skills\/([a-z0-9-]+)\/references\/([a-z0-9-]+)\.md$/.exec(path);
    if (reference && REFERENCE_PAGES.has(`${reference[1]}/${reference[2]}`)) return `${referencePath(config, reference[1]!, reference[2]!)}${hash}`;
    return /^[\w./-]+$/.test(path) && !path.includes('..') ? `${sourceFile(path)}${hash}` : undefined;
  };
}

function relatedSkills(config: PublicPageConfig, skill: SkillCatalogEntry): string {
  const others = SKILL_CATALOG.filter(entry => entry.category === skill.category && entry.slug !== skill.slug);
  return others.length ? `<section id="related" class="related"><h2>More ${escape(skill.category)} skills</h2><ul class="doc-links">${others.map(entry => `<li><a href="${skillPath(config, entry.slug)}">${escape(entry.name)}</a><span>${escape(entry.summary)}</span></li>`).join('')}</ul></section>` : '';
}

function referenceList(config: PublicPageConfig, skill: SkillCatalogEntry, heading: string, except?: string): string {
  const files = [...REFERENCE_PAGES.values()].filter(page => page.skill.slug === skill.slug && page.file !== except);
  return files.length ? `<section id="references" class="related"><h2>${escape(heading)}</h2><ul class="doc-links">${files.map(page => `<li><a href="${referencePath(config, skill.slug, page.file)}">${escape(page.title)}</a></li>`).join('')}</ul></section>` : '';
}

/** Post-process rendered skill/reference Markdown HTML:
 *  1) Replace raw `.md` link anchors pointing to on-site pages with the resolved human page title.
 *  2) Auto-link inline `<code>shopify-*</code>` skill slugs outside `<pre>` and `<a>` (skipping self-links). */
function enhanceDocLinks(html: string, config: PublicPageConfig, selfSkillSlug?: string): string {
  const base = pagePath(config).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const onSitePattern = new RegExp(`^${base}/skills/([a-z0-9-]+)(?:/references/([a-z0-9-]+))?(?:#[^"]*)?$`);
  const withHumanAnchors = html.replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g, (full, href: string, inner: string) => {
    const match = onSitePattern.exec(href);
    if (!match) return full;
    const plain = inner.replace(/^<code>([\s\S]*)<\/code>$/, '$1').trim();
    if (!/^(?:(?:references|\.\.)\/)*[a-z0-9/_-]+\.md$/i.test(plain)) return full;
    const [, targetSlug, targetFile] = match;
    if (targetFile) {
      const targetRef = REFERENCE_PAGES.get(`${targetSlug}/${targetFile}`);
      return targetRef ? `<a href="${href}">${escape(targetRef.title)}</a>` : full;
    }
    const targetSkill = SKILL_PAGES.get(targetSlug!);
    return targetSkill ? `<a href="${href}">${escape(targetSkill.skill.name)}</a>` : full;
  });
  return withHumanAnchors
    .split(/(<pre\b[\s\S]*?<\/pre>|<a\b[\s\S]*?<\/a>)/g)
    .map((chunk, index) => {
      if (index % 2 === 1) return chunk;
      return chunk.replace(/<code>(shopify-[a-z0-9-]+)<\/code>/g, (full, slug: string) => {
        if (slug === selfSkillSlug || !SKILL_PAGES.has(slug)) return full;
        return `<a href="${skillPath(config, slug)}"><code>${slug}</code></a>`;
      });
    })
    .join('');
}

export function renderSkillPage(slug: string, config: PublicPageConfig = {}): string | undefined {
  const entry = SKILL_PAGES.get(slug);
  if (!entry) return undefined;
  const { skill, doc } = entry, url = skillUrl(slug), heading = skillHeading(skill.name), title = skillTitle(skill.name);
  const description = SKILL_DESCRIPTIONS[slug] ?? doc.description;
  const trail = [...skillsTrail(), { name: skill.name, url }];
  const body = enhanceDocLinks(
    renderMarkdown(doc.body, { dropTitle: true, baseLevel: 3, resolveLink: skillLinkResolver(config, `skills/${slug}`) }),
    config,
    slug,
  );
  return layout({ page: 'guide', doc: { path: `/shopify-va/skills/${slug}`, title, description, trail, jsonLd: docJsonLd(url, title, description, trail) } }, `
    <div class="page-body shell skill-page">
      <div class="doc-head">
        ${docCrumbs(config, [{ name: 'Marketing Skills', href: FAMILY_HOME }, { name: 'Shopify VA', href: pagePath(config) }, { name: 'Skills', href: pagePath(config, '#skills') }, { name: skill.name, href: '' }])}
        <h1>${escape(heading)}</h1>
        <p>${escape(skill.summary)}</p>
        <p class="muted">Category: ${escape(skill.category)}</p>
      </div>
      <section id="starter-prompt" class="related">
        <h2>Starter prompt</h2>
        <p>Paste this into your AI app with the skills connected, then add your own store facts. Not connected yet? Follow the <a href="${pagePath(config, '/setup')}">Shopify MCP server and CLI setup guide</a>.</p>
        <pre class="request" tabindex="0"><code>${escape(skill.prompt)}</code></pre>
        <button type="button" class="copy-btn copy-btn-line" data-copy="${escape(skill.prompt)}" hidden>Copy prompt</button>
      </section>
      <section id="instructions">
        <h2>The skill instructions</h2>
        <p>Your AI app loads these instructions when it runs ${escape(skill.name)}.</p>
        <div class="md-body">${body}</div>
      </section>
      ${referenceList(config, skill, 'Reference files')}
      ${relatedSkills(config, skill)}
      <p class="doc-source"><a href="${sourceFile(`skills/${slug}/SKILL.md`)}">Source on GitHub</a></p>
    </div>`, config);
}

export function renderReferencePage(slug: string, file: string, config: PublicPageConfig = {}): string | undefined {
  const page = REFERENCE_PAGES.get(`${slug}/${file}`);
  if (!page) return undefined;
  const { skill } = page, url = referenceUrl(slug, file), heading = referenceHeading(page), title = referenceTitle(page), description = referenceDescription(page);
  const trail = [...skillsTrail(), { name: skill.name, url: skillUrl(slug) }, { name: heading, url }];
  const body = enhanceDocLinks(
    renderMarkdown(page.body, { dropTitle: true, baseLevel: 2, resolveLink: skillLinkResolver(config, `skills/${slug}/references`) }),
    config,
  );
  const canonicalPath = canonicalReferencePath(slug, file);
  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  return layout({ page: 'guide', doc: { path: `/shopify-va/skills/${slug}/references/${file}`, canonicalPath, title, description, trail, jsonLd: docJsonLd(canonicalUrl, title, description, trail) } }, `
    <div class="page-body shell skill-page">
      <div class="doc-head">
        ${docCrumbs(config, [{ name: 'Marketing Skills', href: FAMILY_HOME }, { name: 'Shopify VA', href: pagePath(config) }, { name: 'Skills', href: pagePath(config, '#skills') }, { name: skill.name, href: skillPath(config, slug) }, { name: heading, href: '' }])}
        <h1${heading.length > 64 ? ' class="h1-longer"' : heading.length > 40 ? ' class="h1-long"' : ''}>${escape(heading)}</h1>
        <p>Your AI app reads this file when the <a href="${skillPath(config, slug)}">${escape(skill.name)}</a> skill points to it. Need to connect the skills first? See the <a href="${pagePath(config, '/setup')}">setup guide</a>.</p>
      </div>
      <section id="reference" class="md-body">${body}</section>
      ${referenceList(config, skill, `More ${skill.name} reference files`, file)}
      <p class="doc-source"><a href="${sourceFile(`skills/${slug}/references/${file}.md`)}">Source on GitHub</a></p>
    </div>`, config);
}

/** The guide's own sitemap: every indexable, self-canonical /shopify-va page. Skill pages carry the skill files' date. */
export function renderSitemap(): string {
  const url = (path: string, lastmod?: string) => `  <url><loc>${SITE_ORIGIN}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...Object.values(PAGES).map(page => url(page.path)), ...canonicalSkillPagePaths().map(path => url(path, SKILL_DOCS_UPDATED))].join('\n')}
</urlset>
`;
}

const LLMS_CATEGORY_HEADINGS: Readonly<Record<SkillCategory, string>> = {
  Catalog: 'Catalog reference guides',
  'Orders & Support': 'Orders and support reference guides',
  'Growth & Ads': 'Growth and ads reference guides',
  'Store & Theme': 'Store and theme reference guides',
};

const llmsHeading = '# Marketing Skills: Shopify VA Skills';
const llmsSummary = () => `> ${SKILL_COUNT} free MIT-licensed Shopify AI skills and a read-only Shopify MCP server for ChatGPT, Claude, and coding agents such as Claude Code, Codex, and Cursor. Your AI app drafts store work, and a person approves every store change. Built by Vince Servidad.`;

function installCommands(): string {
  return `\`\`\`
${CLI_ADD_CMD}
${CTX7_ADD_CMD}
${CLAUDE_PLUGIN_CMD}
${CURSOR_PLUGIN_CMD}
${AGY_PLUGIN_CMD}
${CODEX_MARKETPLACE_CMD}
${CODEX_PLUGIN_CMD}
\`\`\``;
}

/** llms.txt follows https://llmstxt.org: H1, blockquote, plain body text, H2 link lists, and a final Optional section. */
export function renderLlmsTxt(config: PublicPageConfig = {}): string {
  const openMcpUrl = openMcpEndpoint(config), mcpUrl = mcpEndpoint(config);
  // Each skill links to its page on this site first; the raw SKILL.md source stays on the same line for agents.
  const skillLines = SKILL_CATALOG.map(skill => `- [${skill.name}](${skillUrl(skill.slug)}): ${skill.summary} Source: ${sourceFile(`skills/${skill.slug}/SKILL.md`)}`).join('\n');
  const selfCanonicalRefs = [...REFERENCE_PAGES.values()].filter(
    page => canonicalReferencePath(page.skill.slug, page.file) === `/shopify-va/skills/${page.skill.slug}/references/${page.file}`,
  );
  const referenceSections = SKILL_CATEGORIES.map(category => {
    const items = selfCanonicalRefs
      .filter(page => page.skill.category === category)
      .map(page => `- [${page.title}](${referenceUrl(page.skill.slug, page.file)}): ${referenceDescription(page)} Source: ${sourceFile(`skills/${page.skill.slug}/references/${page.file}.md`)}`)
      .join('\n');
    return `## ${LLMS_CATEGORY_HEADINGS[category]}\n\n${items}`;
  }).join('\n\n');
  return `${llmsHeading}

${llmsSummary()}

Last updated: ${SKILL_DOCS_UPDATED} (latest change to the skill files). Free under the MIT license, with no account or payment. The skills and both MCP servers only read data and write drafts. They cannot change a store, prices, orders, or ad accounts. Someone with store permissions applies each approved change in Shopify Admin or the ad platform. Not affiliated with Shopify.

The no-sign-in MCP server runs at ${openMcpUrl} over Streamable HTTP. Add it as a custom connector in Claude or ChatGPT. For coding agents, use one of the terminal commands below (except /add-plugin, which goes in Cursor chat). The setup page also lists the in-session command for Claude Code.

${installCommands()}

## Guide pages

- [Shopify VA Skills & MCP Server](${SITE_ORIGIN}/shopify-va): Common store problems with starter prompts, flagship playbooks, the seven-stage order of work, all ${SKILL_COUNT} skills, and an FAQ
- [How to set up Shopify AI skills](${SITE_ORIGIN}/shopify-va/setup): Four-step setup guide for the Shopify MCP server and CLI, all install options, and troubleshooting
- [Sitemap](${SITE_ORIGIN}/shopify-va/sitemap.xml): Every guide page, with one page per skill and per self-canonical reference file
- [No-sign-in MCP server](${openMcpUrl}): Serves all ${SKILL_COUNT} skills, their reference files, and ${WORKFLOWS.length} VA task workflows, with no account
- [Optional signed-in MCP server](${mcpUrl}): Read-only Shopify Admin checks over OAuth 2.1 with PKCE, pending Shopify App Store review

## All ${SKILL_COUNT} Shopify skills

${skillLines}

${referenceSections}

## Optional

- [Full text of all ${SKILL_COUNT} skills and setup](${SITE_ORIGIN}/shopify-va/llms-full.txt): Plain text, for agents that can read a long file
- [Privacy notice](${SITE_ORIGIN}/shopify-va/privacy): What the read-only MCP server reads and stores, and for how long
- [GitHub repository](${REPOSITORY}): Source, issues, and the MIT license
- [Marketing Skills](${FAMILY_HOME}): The parent library of free marketing skills for AI agents
`;
}

/** Nest each skill under its own heading and keep references usable outside its source directory. */
function formatSkillForLlms(markdown: string, slug: string): string {
  let fence = false;
  return markdown.split('\n').map(line => {
    if (/^\s*(```|~~~)/.test(line)) {
      fence = !fence;
      return line;
    }
    if (fence) return line;
    const nested = /^#{1,4} /.test(line) ? `##${line}` : line;
    return nested.replace(/\]\(references\/([a-z0-9-]+)\.md(#[^\s)]*)?\)/g,
      (_, file: string, hash = '') => `](${referenceUrl(slug, file)}${hash})`);
  }).join('\n');
}

/** llms-full.txt (a common companion to llms.txt, not part of the llmstxt.org spec): the complete text of every skill and the setup steps. */
export function renderLlmsFullTxt(config: PublicPageConfig = {}): string {
  const openMcpUrl = openMcpEndpoint(config), mcpUrl = mcpEndpoint(config);
  const names = new Map(SKILL_CATALOG.map(skill => [skill.slug, skill.name]));
  const skills = SKILL_DOCS.map(doc => `## Skill: ${names.get(doc.slug) ?? doc.slug} (${doc.slug})

Page: ${skillUrl(doc.slug)}
Source: ${sourceFile(`skills/${doc.slug}/SKILL.md`)}
When to use: ${doc.description}

${formatSkillForLlms(doc.body, doc.slug)}`).join('\n\n');
  const faq = FAQ_ITEMS.map(item => `### ${item.question}\n\n${item.answer}`).join('\n\n');
  return `${llmsHeading}

${llmsSummary()}

Last updated: ${SKILL_DOCS_UPDATED}. This file holds the full text of all ${SKILL_COUNT} skills (the SKILL.md files; reference files are linked from ${SITE_ORIGIN}/shopify-va/llms.txt) and the setup steps. Guide: ${SITE_ORIGIN}/shopify-va

## Setup

Free under the MIT license. You don't need an account or store access to start.

### 1. Connect your AI app

Claude: open Settings, then Connectors, then Add custom connector, paste ${openMcpUrl}, and save. ChatGPT: open Settings, then Apps and Connectors, and create a custom connector with the same link (some plans need Developer mode first). Coding agents such as Claude Code, Codex, and Cursor: run \`${CLI_ADD_CMD}\` once in a terminal.

### 2. Other install commands

${installCommands()}

### 3. Try one product listing

${firstRequest}

### 4. Follow three rules

1. Paste only what the task needs. Never paste passwords, API keys, card details, or extra customer data.
2. Treat every answer as a draft. Check it against the facts the store owner gave you before you use it.
3. Get approval before any store change. Your AI app only reads and drafts, so you or the owner apply changes in Shopify Admin.

### Optional live store connection

The signed-in MCP server at ${mcpUrl} is read-only and uses OAuth 2.1 with PKCE. By default it asks for three read scopes (read_products, read_inventory, read_orders); the store owner can enable four more read scopes (read_reports, read_discounts, read_themes, read_customers). It cannot edit products, send emails, take payments, or issue refunds. It is pending Shopify App Store review unless the guide says otherwise.

## FAQ

${faq}

${skills}
`;
}

export function renderAppHome(config: AppHomeConfig): string {
  const workflows = WORKFLOWS.map(workflow => `<details class="workflow"><summary>${escape(workflow.title)}</summary><p>${escape(workflow.purpose)}</p><p><strong>Have ready:</strong> ${escape(workflow.required_inputs.map(input => input.replaceAll('_', ' ')).join(', '))}.</p><ol>${workflow.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol><p><strong>Expected result:</strong> ${escape(workflow.output_sections.join(', '))}.</p><ul>${workflow.qa.map(item => `<li>${escape(item)}</li>`).join('')}</ul><p><a href="${sourceFile(`skills/${workflow.owner_skill}/${workflow.reference}`)}" target="_blank" rel="noopener noreferrer">Open the full guide and template</a></p></details>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="shopify-api-key" content="${escape(config.clientId)}"><title>Marketing Skills VA Toolkit</title><script src="https://cdn.shopify.com/shopifycloud/app-bridge.js"></script><script src="https://cdn.shopify.com/shopifycloud/polaris-1.1.js"></script><link rel="stylesheet" href="${assetUrl('/assets/public.css')}"><script src="${assetUrl('/assets/app-home.js')}" defer></script></head><body class="app-home"><a class="skip-link" href="#app-main">Skip to content</a><main id="app-main"><s-page heading="Marketing Skills VA Toolkit"><s-section heading="Your store connection"><p id="session-status" role="status" aria-live="polite">Checking your Shopify session…</p><p>Free, read-only tools and task guides. This connection cannot edit your store, send customer replies, or issue refunds.</p><div class="actions"><s-button id="retry-session">Check session again</s-button></div></s-section><div id="authenticated-content" hidden><s-section heading="Extra read permissions"><p>Sales reports, discounts, theme files and customer totals use four optional read permissions: <code>read_reports</code>, <code>read_discounts</code>, <code>read_themes</code> and <code>read_customers</code>. They stay off until the store owner grants them here. With them, the app still cannot change anything, and customer access returns totals only, never names or emails.</p><p id="optional-scopes-status" role="status"></p><s-button id="request-optional-scopes" disabled>Grant extra read permissions</s-button></s-section><s-section heading="Choose a VA job"><p>Use these instructions with your client's approved facts in ChatGPT or Claude. Client documents stay in that chat or project. The app does not run an AI task or certify expertise.</p>${workflows}</s-section><s-section heading="Check store information"><p>Read one page at a time. Check the store, read time, and page coverage before using the result. These checks cannot change any store record.</p><form id="product-search" class="search-form"><label for="product-query">Product search <span class="muted">(optional)</span></label><input id="product-query" name="query" maxlength="500" autocomplete="off"><div class="actions"><s-button id="read-shop" type="button">Check store identity</s-button><s-button id="read-products" type="button">View products</s-button><s-button id="read-orders" type="button">View recent orders</s-button></div></form><p id="evidence-status" role="status" aria-live="polite">Choose a check to read current data.</p><div id="evidence-result" class="evidence-result"></div><s-button id="next-page" hidden>Read next page</s-button></s-section><s-section heading="Approve an AI connection"><p id="owner-guidance">The store owner must review and approve each connection.</p><form id="pairing-form"><label for="pairing-code">Connection request code</label><input id="pairing-code" name="pairing_code" maxlength="128" autocomplete="off" spellcheck="false" aria-describedby="pairing-help"><p id="pairing-help" class="muted">Copy this code from the original ChatGPT or Claude sign-in tab. Approve only a request you recognize.</p><s-button id="inspect-pairing" type="button" disabled>Review request</s-button></form><p id="pairing-status" role="status" aria-live="polite"></p><div id="pairing-review" hidden><dl id="pairing-facts"></dl><p>Approving gives read-only access to the store shown above. It does not allow store edits.</p><s-button id="approve-pairing" variant="primary" disabled>Approve this connection</s-button><s-button id="cancel-pairing">Cancel review</s-button></div></s-section><s-section heading="Approved AI connections"><p>Disconnecting stops future access for that app. Existing chats in your AI app stay untouched.</p><s-button id="refresh-connections">Refresh connections</s-button><p id="connections-status" role="status" aria-live="polite"></p><div id="connections-list"></div></s-section></div><s-section heading="Help"><p>First time using the guides? <a href="/help" target="_blank" rel="noopener noreferrer">Open the first-task walkthrough</a>. <a href="/privacy" target="_blank" rel="noopener noreferrer">Read the privacy notice</a>.</p><p>Missing facts, policies, and stock thresholds need an owner decision. Nothing runs in the background or on a schedule.</p></s-section></s-page></main></body></html>`;
}
