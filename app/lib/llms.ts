import { SITE_URL } from './site';
import { videoIaPath } from './video-ia';
import { corporateFilmPath } from './corporate-film';
import { agencyPath } from './agency';
import { manifestoPath } from './manifesto';
import { contentUsagePath } from './content-usage';

type LlmsProject = { titre: string; description_courte?: string; documentId: string; slug?: string | null };
type LlmsArticle = { title: string; description: string; theme: string; slug: string };

const clean = (text = '') => text.replace(/\s+/g, ' ').replace(/[\[\]]/g, '').trim();
const link = (label: string, path: string, note?: string) => `- [${clean(label)}](${SITE_URL}${path})${note && clean(note) ? `: ${clean(note)}` : ''}`;

// Curated index of public pages for language models (llmstxt.org format). It holds
// links and one-line descriptions only: no duplicated page content, nothing private.
export function buildLlmsTxt<P extends LlmsProject, A extends LlmsArticle>({ projects = [], articles = [], projectPath, articlePath }: {
  projects?: P[];
  articles?: A[];
  projectPath: (project: P) => string;
  articlePath: (article: A) => string;
}): string {
  const lines = [
    '# Wharf',
    '',
    '> Agence de communication B2B indépendante, basée à Paris. Wharf produit des films et des contenus audiovisuels, dont des productions assistées par IA.',
    '',
    'Les textes de ce site peuvent être cités et utilisés comme sources, avec un lien vers la page d’origine. Les conditions d’utilisation, y compris pour l’entraînement de modèles, sont décrites dans la politique ci-dessous.',
    '',
    '## Offres',
    link('Agence audiovisuelle à Paris', '/agence-audiovisuelle-paris', 'présentation de l’offre audiovisuelle'),
    link('Film corporate à Paris', corporateFilmPath, 'films d’entreprise et de marque'),
    link('Agence vidéo IA à Paris', videoIaPath, 'productions vidéo assistées par IA'),
    '',
    '## Agence',
    link('L’agence', agencyPath),
    link('Manifeste', manifestoPath),
    link('Contact', '/contact'),
    '',
    '## Réalisations',
    link('Portfolio', '/work'),
    ...projects.map(project => link(project.titre, projectPath(project), project.description_courte)),
    '',
    '## Articles',
    link('Tous les articles', '/insights'),
    ...articles.map(article => link(article.title, articlePath(article), article.description)),
    '',
    '## Politique',
    link('Utilisation des contenus et intelligence artificielle', contentUsagePath),
    link('Plan du site (sitemap)', '/sitemap.xml'),
    '',
  ];
  return lines.join('\n');
}
