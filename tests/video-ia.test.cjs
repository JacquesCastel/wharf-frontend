const { test } = require('node:test');
const assert = require('node:assert/strict');
const { renderToStaticMarkup } = require('react-dom/server');
const load = require('./load-module.cjs');
const seed = require('../app/lib/page-copy.json').global.texts;
const video = load('app/lib/video-ia.ts');
const t = key => seed[`video-ia-${key}`].value;
const copy = { text: key => seed[key].value, updatedAt: '2026-12-11T09:00:00.000Z' };

const approvedAnswers = [
  "La production est proposée sur devis, selon le travail d'écriture, le nombre de plans à stabiliser, l'ajout éventuel d'un tournage, le son et les déclinaisons. L'IA réduit certains frais de décor ou de déplacement, mais ne supprime ni la conception, ni les essais, ni le montage.",
  "Comptez généralement 2 à 4 semaines pour un format court tout génératif, et 4 à 6 semaines si un tournage s'ajoute. Le délai dépend surtout des validations sur les images repères et du niveau de précision attendu.",
  'Rarement de façon fiable sur toute une séquence. Pour une machine précise, une interface ou un lieu reconnaissable, le tournage, la 3D ou le motion design restent plus sûrs.',
  "Le périmètre d'usage est précisé au contrat : supports, territoires, durée et éventuelle diffusion publicitaire. Les outils retenus sont examinés sur leurs conditions commerciales, sans promettre une exclusivité juridique qu'aucun prestataire ne maîtrise seul.",
  "Notre base de travail prévoit deux allers-retours par étape de validation : découpage, images repères, puis montage. Changer d'univers visuel après validation des repères rouvre le périmètre et se discute avant exécution.",
];

test('IA schema preserves the five approved answers word for word, in plain text and French', () => {
  const [faq, service] = video.videoIaSchemas(t);
  assert.equal(faq['@id'], 'https://bywharf.com/agence-video-ia-paris#faq');
  assert.equal(faq.inLanguage, 'fr-FR');
  assert.equal(faq.mainEntity.length, 5);
  faq.mainEntity.forEach((question, index) => {
    assert.equal(question.name, t(`question-${index + 1}`));
    assert.equal(question.acceptedAnswer.text, approvedAnswers[index]);
    assert.doesNotMatch(question.acceptedAnswer.text, /<[^>]+>|€|[0-9] 000/);
  });
  assert.equal(service.url, 'https://bywharf.com/agence-video-ia-paris');
  assert.equal(service.provider['@id'], 'https://bywharf.com/#organization');
  assert.equal(service.offers, undefined);
});

test('legacy IA service links migrate without changing portfolio filters, external URLs or contact codes', () => {
  for (const href of ['/work#creation-ia', '/work/#creation-ia', 'https://www.bywharf.com/work#creation-ia']) assert.equal(video.publicServiceHref(href), video.videoIaPath);
  for (const href of ['/work?categorie=creation-ia#creation-ia', '/work#video', 'https://example.com/work#creation-ia', '/work/project', '/contact']) assert.equal(video.publicServiceHref(href), href);
  const paths = load('app/lib/content-paths.ts');
  assert.equal(paths.contactHref(video.videoIaPath), '/contact?parcours=creation-ia#votre-projet');
  assert.equal(paths.contactHref('/work#creation-ia'), paths.contactHref(video.videoIaPath));
  assert.ok(paths.articleRoutes({ slug: 'ia-communication-b2b-montrer-le-reel', service: '/work#creation-ia' }).some(link => link.href === video.videoIaPath));
  const input = Object.freeze([{ id: 1, label: 'IA', url: '/work#creation-ia' }]);
  const links = load('app/lib/public-navigation.ts').publicMenuLinks(input);
  assert.equal(links[0].url, video.videoIaPath);
  assert.equal(input[0].url, '/work#creation-ia');
});

test('IA landing page renders one genuine demo image, an HTML diagram, and no fabricated comparison', async () => {
  const page = load('app/agence-video-ia-paris/page.tsx', {
    'next/image': props => require('react').createElement('img', props),
    'app/lib/cms-content.ts': { getPageCopy: async () => copy, getInsights: async () => ({ articles: [{ slug: 'ia-communication-b2b-montrer-le-reel', theme: 'communication-corporate', format: 'guide', title: 'Article IA test', tag: 'IA' }] }) },
    'app/lib/projects.ts': { projectPath: p => `/work/${p.slug || p.documentId}`, getPublishedProjects: async () => [{ documentId: video.videoIaProjectId }] },
    'app/components/ScrollMotion.tsx': () => null,
  });
  const meta = await page.generateMetadata();
  assert.equal(meta.alternates.canonical, 'https://bywharf.com/agence-video-ia-paris');
  assert.ok(meta.title.absolute.length <= 60 && meta.description.length <= 155);
  const html = renderToStaticMarkup(await page.default());
  assert.equal((html.match(/<h1\b/g) || []).length, 1);
  assert.equal((html.match(/<details\b/g) || []).length, 5);
  assert.equal((html.match(/<img\b/g) || []).length, 1);
  assert.ok(html.includes('Image générée — démonstration Wharf'));
  assert.ok(html.includes('Univers ou situations imaginés.'));
  assert.ok(html.includes('href="/contact?parcours=creation-ia#votre-projet"'));
  assert.ok(html.includes('href="/film-corporate-paris"'));
  assert.ok(html.includes('href="/agence-audiovisuelle-paris"'), 'IA offer links back to the pillar');
  assert.ok(html.includes('Article IA test'), 'contextual reading is rendered');
  assert.doesNotMatch(html, /Avant\/après|avant-après|Plan retenu|À COMPLÉTER/);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
});

test('WORK keeps its IA anchor and exactly the approved concise copy, with both destinations', async () => {
  const Offers = load('app/components/Offers.tsx', {
    'app/lib/cms-content.ts': { getPageCopy: async () => copy, getInsights: async () => ({ articles: [] }), getLiveOffers: async () => [{ id: 'creation-ia', title: 'Création d’images et de films par l’IA' }] },
    'app/lib/projects.ts': { projectPath: p => `/work/${p.slug || p.documentId}`, getPublishedProjects: async () => [] },
    'app/components/FogBackdrop.tsx': () => null,
  }).default;
  const html = renderToStaticMarkup(await Offers({}));
  const summary = html.match(/<p class="ai-offer-summary">([\s\S]*?)<\/p>/)[1];
  assert.equal(summary.replace(/<[^>]+>/g, '').trim().split(/\s+/).length, 97);
  assert.ok(html.includes('id="creation-ia"'));
  assert.ok(summary.includes(`href="${video.videoIaPath}"`));
  assert.ok(summary.includes(`href="${video.videoIaDemoPath}"`));
  assert.doesNotMatch(html, /<details|ai-offer-details|project-proof|<ul/);
});

test('the IA copy contract stays synchronized without adding a fake comparison', () => {
  const input = require('../cms/src/data/video-ia-texts.json');
  const contract = require('../cms/src/data/page-copy.json').global.texts;
  for (const [key, value] of Object.entries(input)) {
    assert.deepEqual(seed[key], value);
    assert.deepEqual(contract[key], value);
  }
  assert.equal(video.videoIaArticleLinks.length, 2);
  assert.deepEqual(Array.from(video.videoIaArticleLinks, link => link.section), ['preuve', 'parti-pris-et-intention']);
});
