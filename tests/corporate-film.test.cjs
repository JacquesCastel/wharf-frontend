const { test } = require('node:test');
const assert = require('node:assert/strict');
const { renderToStaticMarkup } = require('react-dom/server');
const load = require('./load-module.cjs');
const texts = require('../app/lib/page-copy.json').global.texts;
const { corporateFilmArticleLinks, corporateFilmArticleLink, corporateFilmFaq, corporateFilmSchemas } = load('app/lib/corporate-film.ts');
const t = key => texts[`corporate-film-${key}`].value;
const copy = { text: key => texts[key].value, updatedAt: '2026-12-11T09:00:00.000Z' };

test('five plain-text FAQ answers share the visible copy, without a table or invented offer schema', () => {
  const faq = corporateFilmFaq(t);
  const [schema, service] = corporateFilmSchemas(t);
  assert.equal(faq.length, 5);
  assert.equal(schema.mainEntity.length, 5);
  faq.forEach((item, index) => {
    assert.equal(schema.mainEntity[index].name, item.question);
    assert.equal(schema.mainEntity[index].acceptedAnswer.text, item.answer.replace(/\s+/g, ' ').trim());
    assert.doesNotMatch(schema.mainEntity[index].acceptedAnswer.text, /<[^>]*>|À COMPLÉTER/);
  });
  assert.match(faq[0].answer, /4 000 à 8 000 € HT/);
  assert.match(faq[0].answer, /8 000 à 20 000 € HT/);
  assert.match(faq[0].answer, /repères de cadrage/);
  assert.equal(service.url, 'https://bywharf.com/film-corporate-paris');
  assert.equal(service.provider['@id'], 'https://bywharf.com/#organization');
  assert.equal(service.offers, undefined);
  assert.equal(service.aggregateRating, undefined);
});

const page = edits => load('app/film-corporate-paris/page.tsx', {
  'app/lib/cms-content.ts': { getPageCopy: async () => ({ ...copy, text: key => edits?.[key] ?? copy.text(key) }) },
  'app/lib/projects.ts': { projectPath: p => `/work/${p.slug || p.documentId}`, getPublishedProjects: async () => [
    { documentId: 'rk7g1j5tjtahxx7l4khcntm4', titre: 'Un film commence par des décisions' },
    { documentId: 'j0pkln92345g7343c6ctpdgv', titre: 'Au café du commerce' },
  ] },
  'app/components/ScrollMotion.tsx': () => null,
});

test('film page exposes the budget table, clear fictitious scenarios and real portfolio links', async () => {
  const { default: Page, generateMetadata } = page();
  const html = renderToStaticMarkup(await Page());
  const meta = await generateMetadata();
  assert.equal(meta.alternates.canonical, 'https://bywharf.com/film-corporate-paris');
  assert.ok(meta.title.absolute.length <= 60);
  assert.ok(meta.description.length <= 155);
  assert.equal(meta.robots.index, true);
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal((html.match(/<details\b/g) || []).length, 5);
  assert.equal((html.match(/<table\b/g) || []).length, 2);
  assert.ok(html.includes('cas types fictifs'));
  assert.ok(html.includes('professionnels indépendants'));
  assert.ok(html.includes('domiciliée au 122 rue Amelot'));
  assert.ok(html.includes('href="/work/rk7g1j5tjtahxx7l4khcntm4"'));
  assert.ok(html.includes('href="/work/j0pkln92345g7343c6ctpdgv"'));
  assert.ok(html.includes('href="/agence-video-ia-paris"') && html.includes('href="/agence-audiovisuelle-paris"'), 'cross links to sibling offers');
  assert.ok(html.includes('href="/contact?parcours=video#votre-projet"'));
  assert.doesNotMatch(html, /À COMPLÉTER|Avis vérifiés/);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  const schema = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap(match => JSON.parse(match[1]));
  assert.ok(schema.some(node => node['@type'] === 'BreadcrumbList'));
  assert.ok(schema.some(node => node['@type'] === 'FAQPage'));
});

test('CMS copy is escaped in the film page and in JSON-LD script output', async () => {
  const html = renderToStaticMarkup(await page({ 'corporate-film-answer-2': '</script><script>unsafe()</script>' }).default());
  assert.ok(html.includes('&lt;/script&gt;&lt;script&gt;unsafe()&lt;/script&gt;'));
  assert.ok(!html.includes('<script>unsafe()'));
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].flatMap(match => JSON.parse(match[1]));
  assert.equal(schemas.find(node => node['@type'] === 'FAQPage').mainEntity[1].acceptedAnswer.text, '</script><script>unsafe()</script>');
});

test('article insertions require exact published theme, slug and section identity', () => {
  assert.equal(corporateFilmArticleLinks.length, 3);
  for (const link of corporateFilmArticleLinks) {
    assert.ok(corporateFilmArticleLink(link.theme, link.slug, link.section));
    assert.equal(corporateFilmArticleLink('other-theme', link.slug, link.section), undefined);
    assert.equal(corporateFilmArticleLink(link.theme, link.slug, 'other-section'), undefined);
    for (const part of ['before', 'anchor', 'after']) assert.ok(t(`${link.copy}-${part}`).trim());
  }
});

test('new CMS keys are consistent in both contracts and the additive import payload', () => {
  const input = require('../cms/src/data/corporate-film-texts.json');
  const contract = require('../cms/src/data/page-copy.json').global.texts;
  for (const [key, item] of Object.entries(input)) {
    assert.deepEqual(item, texts[key]);
    assert.deepEqual(item, contract[key]);
  }
});
