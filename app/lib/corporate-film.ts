import { absoluteUrl, ORGANIZATION_ID } from './site';

export const corporateFilmPath = '/film-corporate-paris';
export const corporateFilmRevision = '2026-12-11';
export const corporateFilmProjectIds = ['rk7g1j5tjtahxx7l4khcntm4', 'j0pkln92345g7343c6ctpdgv'] as const;
export type FilmText = (key: string) => string;

export function corporateFilmFaq(text: FilmText) {
  return [1, 2, 3, 4, 5].map(index => ({ index, question: text(`question-${index}`), answer: text(`answer-${index}`) }));
}

export function corporateFilmSchemas(text: FilmText) {
  return [
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      '@id': `${absoluteUrl(corporateFilmPath)}#faq`,
      mainEntity: corporateFilmFaq(text).map(({ question, answer }) => ({
        '@type': 'Question', name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer.replace(/\s+/g, ' ').trim() },
      })),
    },
    {
      '@context': 'https://schema.org', '@type': 'Service',
      '@id': `${absoluteUrl(corporateFilmPath)}#service`,
      name: text('h1'), description: text('seo-description'), url: absoluteUrl(corporateFilmPath),
      provider: { '@id': ORGANIZATION_ID }, areaServed: { '@type': 'City', name: 'Paris' },
      serviceType: 'Production de films corporate B2B',
    },
  ];
}

// Deliberate insertions in verified published sections; never apply by keyword alone.
export const corporateFilmArticleLinks = [
  { theme: 'video-b2b', slug: 'preparer-brief-film-message-public-contraintes', section: 'validation-du-brief', copy: 'article-brief' },
  { theme: 'video-b2b', slug: 'tournage-videos-articles-linkedin', section: 'declinaisons', copy: 'article-tournage' },
  { theme: 'communication-corporate', slug: 'communication-interne-ce-qui-change-ce-qui-reste-a-decider', section: 'supports-utiles', copy: 'article-change' },
] as const;

export function corporateFilmArticleLink(theme: string, slug: string, section: string) {
  return corporateFilmArticleLinks.find(link => link.theme === theme && link.slug === slug && link.section === section);
}
