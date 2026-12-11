import { absoluteUrl, ORGANIZATION_ID } from './site';

export const videoIaPath = '/agence-video-ia-paris';
export const videoIaRevision = '2026-12-11';
export const videoIaProjectId = 'd3n2ackc10ow3w8i3hd4yt0o';
export const videoIaDemoPath = `/work/${videoIaProjectId}`;
// Published gallery image, media 23. No before/after pair is inferred from the gallery.
export const videoIaImage = {
  url: 'https://admin.bywharf.com/uploads/ANIMAUX_FLAMANT_ROSE_CONDUIT_VOITURE_003_CORRIGE_6436c53d62.png',
  width: 5504, height: 3072,
};

/** Preserve legacy anchors for shared URLs, but send service navigation to its dedicated page. */
export function publicServiceHref(href: string): string {
  try {
    const url = new URL(href, 'https://bywharf.com');
    if (['bywharf.com', 'www.bywharf.com'].includes(url.hostname) && !url.port && ['http:', 'https:'].includes(url.protocol) && url.pathname.replace(/\/$/, '') === '/work' && !url.search && url.hash === '#creation-ia') return videoIaPath;
  } catch { /* Leave invalid or non-web destinations unchanged. */ }
  return href;
}

export function videoIaFaq(text: (key: string) => string) {
  return [1, 2, 3, 4, 5].map(index => ({ question: text(`question-${index}`), answer: text(`answer-${index}`) }));
}

export function videoIaSchemas(text: (key: string) => string) {
  return [
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      '@id': `${absoluteUrl(videoIaPath)}#faq`, inLanguage: 'fr-FR',
      mainEntity: videoIaFaq(text).map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
    },
    {
      '@context': 'https://schema.org', '@type': 'Service', '@id': `${absoluteUrl(videoIaPath)}#service`,
      name: text('h1'), description: text('seo-description'), url: absoluteUrl(videoIaPath),
      provider: { '@id': ORGANIZATION_ID }, areaServed: { '@type': 'City', name: 'Paris' }, serviceType: 'Création de vidéos IA pour la communication B2B',
    },
  ];
}

export const videoIaArticleLinks = [
  { theme: 'communication-corporate', slug: 'ia-communication-b2b-montrer-le-reel', section: 'preuve', copy: 'article-real' },
  { theme: 'video-b2b', slug: 'preparer-brief-film-message-public-contraintes', section: 'parti-pris-et-intention', copy: 'article-brief' },
] as const;
