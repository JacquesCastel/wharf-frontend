import { cache } from 'react';
import { getProjectSeo } from './project-seo';
import { getProjectEditorial } from './project-editorial';
import { projectCategories, type PortfolioCategory } from './project-taxonomy';

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'https://admin.bywharf.com';
export interface PublishedProject {
  id: number;
  documentId: string;
  slug?: string;
  titre: string;
  type?: string;
  categories?: PortfolioCategory[];
  description_courte?: string;
  updatedAt?: string;
  vignette?: { url: string; alternativeText?: string; width?: number; height?: number };
}
// Canonical public path: readable slug when Strapi has one, documentId otherwise.
export function projectPath(project: { documentId: string; slug?: string | null }): string {
  return `/work/${encodeURIComponent(project.slug || project.documentId)}`;
}
export function projectMediaUrl(path: string): string {
  return new URL(path, STRAPI_URL).toString();
}

// null denotes an unavailable service, [] a successfully loaded empty collection.
// Fetch every Strapi page, so filtering and counts cover the complete portfolio.
export const getPublishedProjects = cache(async (): Promise<PublishedProject[] | null> => {
  try {
    const projects: PublishedProject[] = [];
    let page = 1;
    let pageCount = 1;
    do {
      const query = new URLSearchParams({
        populate: '*', status: 'published', sort: 'publishedAt:desc',
        'pagination[page]': String(page), 'pagination[pageSize]': '100',
      });
      const response = await fetch(`${STRAPI_URL}/api/projets?${query}`, {
        cache: 'no-store', signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error(`Portfolio HTTP ${response.status}`);
      const payload = await response.json();
      if (!Array.isArray(payload.data)) throw new Error('Invalid portfolio response');
      for (const project of payload.data) {
        if (typeof project.documentId !== 'string' || typeof project.titre !== 'string') {
          throw new Error('Invalid project identity');
        }
        const editorial = getProjectEditorial(project);
        projects.push({
          id: project.id, documentId: project.documentId, slug: typeof project.slug === 'string' && project.slug ? project.slug : undefined, titre: project.titre,
          categories: projectCategories(project.categories),
          type: editorial?.format ?? project.type, description_courte: getProjectSeo(project).summary,
          updatedAt: editorial?.updatedAt ?? project.updatedAt,
          vignette: project.vignette?.url ? {
            url: projectMediaUrl(project.vignette.url),
            alternativeText: project.vignette.alternativeText || '', width: project.vignette.width, height: project.vignette.height,
          } : undefined,
        });
      }
      pageCount = payload.meta?.pagination?.pageCount ?? 1;
      if (!Number.isInteger(pageCount) || pageCount < 0) throw new Error('Invalid pagination');
      page += 1;
    } while (page <= pageCount);
    return projects;
  } catch (error) {
    console.error('Portfolio unavailable:', error);
    return null;
  }
});
