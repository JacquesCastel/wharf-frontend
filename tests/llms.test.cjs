const { test } = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load-module.cjs');

const projects = [{ documentId: 'abc', slug: 'production-ia', titre: 'Production IA', description_courte: 'Un film  test.' }];
const articles = [{ theme: 'video', slug: 'un-article', title: 'Un [article]', description: 'Résumé.' }];

function route({ projectsResult = projects, insightsResult = { articles } } = {}) {
  return load('app/llms.txt/route.ts', {
    'app/lib/cms-content.ts': { getInsights: async () => { if (insightsResult instanceof Error) throw insightsResult; return insightsResult; } },
    'app/lib/projects.ts': {
      getPublishedProjects: async () => { if (projectsResult instanceof Error) throw projectsResult; return projectsResult; },
      projectPath: p => `/work/${p.slug || p.documentId}`,
    },
  });
}

test('llms.txt lists core pages, published projects and articles with absolute URLs', async () => {
  const response = await route().GET();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /^text\/plain/);
  const text = await response.text();
  assert.ok(text.startsWith('# Wharf\n\n> '));
  for (const url of ['https://bywharf.com/agence-video-ia-paris', 'https://bywharf.com/film-corporate-paris', 'https://bywharf.com/utilisation-des-contenus', 'https://bywharf.com/work/production-ia', 'https://bywharf.com/insights/video/un-article', 'https://bywharf.com/sitemap.xml']) {
    assert.ok(text.includes(`](${url})`), url);
  }
  assert.ok(text.includes('[Un article]'), 'brackets stripped from labels');
  assert.ok(text.includes('Un film test.'), 'whitespace normalised');
  assert.ok(!/localhost|admin\.bywharf\.com/.test(text));
});

test('llms.txt falls back to the static core when the CMS fails', async () => {
  const response = await route({ projectsResult: new Error('down'), insightsResult: new Error('down') }).GET();
  const text = await response.text();
  assert.equal(response.status, 200);
  assert.ok(text.includes('https://bywharf.com/work)'));
  assert.ok(!text.includes('production-ia'));
});
