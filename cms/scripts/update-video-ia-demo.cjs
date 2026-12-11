// Change one approved rich-text paragraph; preserve every project field and media reference.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = process.cwd();
const req = require('node:module').createRequire(path.join(root, 'package.json'));
const { createStrapi } = req('@strapi/strapi');
const uid = 'api::projet.projet';
const documentId = 'd3n2ackc10ow3w8i3hd4yt0o';
const backup = process.argv[2];
const checkOnly = process.argv.includes('--check');
assert.ok(backup, 'Private backup path required');
const before = { type: 'paragraph', children: [
  { type: 'text', text: 'Pour découvrir cet accompagnement, consultez notre ' },
  { type: 'link', url: 'https://bywharf.com/work#creation-ia', children: [{ type: 'text', text: 'offre de création d’images et de films par l’IA' }] },
  { type: 'text', text: '.' },
] };
const after = { type: 'paragraph', children: [
  { type: 'text', text: 'Pour préparer votre film, découvrez notre ' },
  { type: 'link', url: 'https://bywharf.com/agence-video-ia-paris', children: [{ type: 'text', text: 'accompagnement en production vidéo IA à Paris' }] },
  { type: 'text', text: ' : étapes de création, délais, validations et conditions d’usage.' },
] };
const system = new Set(['id', 'documentId', 'createdAt', 'updatedAt', 'publishedAt', 'createdBy', 'updatedBy', 'locale', 'localizations']);
(async () => {
  const app = await createStrapi({ appDir: root, distDir: path.join(root, 'dist') }).load();
  const attrs = name => (app.contentTypes[name] || app.components[name]).attributes;
  const populate = name => Object.fromEntries(Object.entries(attrs(name)).filter(([key]) => !system.has(key)).flatMap(([key, attr]) => {
    if (attr.type === 'component') return [[key, { populate: populate(attr.component) }]];
    if (attr.type === 'dynamiczone') return [[key, { on: Object.fromEntries(attr.components.map(component => [component, { populate: populate(component) }])) }]];
    return ['media', 'relation'].includes(attr.type) ? [[key, true]] : [];
  }));
  const clean = (name, entry) => Object.fromEntries(Object.entries(attrs(name)).filter(([key]) => !system.has(key) && Object.hasOwn(entry, key)).map(([key, attr]) => {
    const value = entry[key];
    if (value == null) return [key, value];
    if (attr.type === 'component') return [key, attr.repeatable ? value.map(item => clean(attr.component, item)) : clean(attr.component, value)];
    if (attr.type === 'dynamiczone') return [key, value.map(item => ({ __component: item.__component, ...clean(item.__component, item) }))];
    if (attr.type === 'media') return [key, attr.multiple ? value.map(item => item.id) : value.id];
    if (attr.type === 'relation') return [key, Array.isArray(value) ? value.map(item => item.documentId || item.id).sort() : value.documentId || value.id];
    return [key, value];
  }));
  try {
    const docs = app.documents(uid);
    const options = { documentId, populate: populate(uid) };
    const published = await docs.findOne({ ...options, status: 'published' });
    const draft = await docs.findOne({ ...options, status: 'draft' });
    assert.ok(published && draft, 'Published project and draft required');
    const current = clean(uid, published);
    const blocks = current.contenu.filter(block => block.__component === 'bloc.texte-bloc' && block.titre === 'Le film et les images');
    assert.equal(blocks.length, 1, 'Expected exactly one verified section');
    if (blocks[0].contenu.some(paragraph => JSON.stringify(paragraph) === JSON.stringify(after))) { console.log('VIDEO_IA_DEMO_LINK_ALREADY_UPDATED'); return; }
    assert.equal(blocks[0].contenu.filter(paragraph => JSON.stringify(paragraph) === JSON.stringify(before)).length, 1, 'The approved paragraph changed; preserve it and stop');
    const expected = JSON.parse(JSON.stringify(current));
    const section = expected.contenu.find(block => block.__component === 'bloc.texte-bloc' && block.titre === 'Le film et les images');
    section.contenu = section.contenu.map(paragraph => JSON.stringify(paragraph) === JSON.stringify(before) ? after : paragraph);
    if (checkOnly) { assert.deepEqual(clean(uid, draft), current, 'Unpublished project edits exist; preserve them and stop'); console.log('VIDEO_IA_DEMO_LINK_READY'); return; }
    if (JSON.stringify(clean(uid, draft)) === JSON.stringify(expected)) {
      assert.deepEqual(clean(uid, JSON.parse(fs.readFileSync(backup, 'utf8'))), current, 'Only resume this exact backed-up update');
    } else {
      assert.deepEqual(clean(uid, draft), current, 'Unpublished project edits exist; preserve them and stop');
      fs.writeFileSync(backup, JSON.stringify(published, null, 2), { flag: 'wx', mode: 0o600 });
      await docs.update({ documentId, data: { contenu: expected.contenu } });
    }
    await docs.publish({ documentId });
    const result = await docs.findOne({ ...options, status: 'published' });
    assert.deepEqual(clean(uid, result), expected, 'Only the approved paragraph may change; all media must be preserved');
    console.log('VIDEO_IA_DEMO_LINK_PUBLISHED');
  } finally { await app.destroy(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
