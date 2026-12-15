const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const load = require('./load-module.cjs');

const FilmHero = load('app/components/FilmHero.tsx', {
  react: React,
  'next/image': props => React.createElement('img', { src: props.src, alt: props.alt }),
  'app/lib/use-ambient-video.ts': { useAmbientVideo: () => ({ videoRef: { current: null }, paused: true, unavailable: false, togglePlayback() {}, onPlay() {}, onPause() {}, onError() {} }) },
}).default;

test('home hero renders the CMS video with lightweight preloading and a pause control', () => {
  const html = renderToStaticMarkup(React.createElement(FilmHero, { videoSrc: 'https://admin.bywharf.com/uploads/film_abc.mp4' }, React.createElement('h1', null, 'Titre')));
  assert.match(html, /<video[^>]*preload="metadata"/);
  assert.ok(html.includes('src="https://admin.bywharf.com/uploads/film_abc.mp4"'));
  assert.match(html, /<button/);
});

test('home hero keeps the poster and no dead video source when the CMS has no film', () => {
  const html = renderToStaticMarkup(React.createElement(FilmHero, {}, React.createElement('h1', null, 'Titre')));
  assert.ok(!html.includes('<video'));
  assert.ok(!html.includes('wp-content'));
  assert.ok(!html.includes('<button'));
  assert.ok(html.includes('/images/manifesto-bg.jpg'));
});
