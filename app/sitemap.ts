import { getInsights, getPublishedContent } from './lib/cms-content';
import { MetadataRoute } from 'next';
import { articlePath, formatPath } from './lib/insights';
import { getPublishedProjects, projectPath } from './lib/projects';
import { latestContentDate, pageUpdatedAt } from './lib/content-dates';

export const dynamic = 'force-dynamic';

import { SITE_URL } from './lib/site';
import { authorPath } from './lib/insights-authors';
import { manifestoPath, manifestoRevision } from './lib/manifesto';
import { agencyPath, agencyRevision } from './lib/agency';
import { videoIaPath, videoIaRevision } from './lib/video-ia';
import { corporateFilmPath, corporateFilmRevision } from './lib/corporate-film';
import { contentUsagePath, contentUsageUpdatedAt } from './lib/content-usage';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { articles, publishedTopics, publishedFormats, publishedAuthors } = await getInsights();
  const projects = await getPublishedProjects();
  if (projects === null) throw new Error('Cannot generate a complete sitemap: portfolio unavailable');
  const { pages } = await getPublishedContent();
  const modified = (slug: string) => pages.find(page => page.slug === slug)?.updatedAt;
  const articleDates = articles.map(article => article.updatedAt);
  const projectDates = projects.map(project => project.updatedAt);
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}${videoIaPath}`, lastModified: latestContentDate(modified('global'), videoIaRevision), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}${corporateFilmPath}`, lastModified: latestContentDate(modified('global'), corporateFilmRevision), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}${contentUsagePath}`, lastModified: new Date(contentUsageUpdatedAt), changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}${agencyPath}`, lastModified: latestContentDate(modified('global'), agencyRevision), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}${manifestoPath}`, lastModified: latestContentDate(modified('global'), manifestoRevision), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/agence-audiovisuelle-paris`, lastModified: latestContentDate(modified('global'), '2026-10-18'), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/confidentialite`, lastModified: new Date('2026-11-10'), changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE_URL}/`,              lastModified: latestContentDate(modified('home'), pageUpdatedAt.home, ...articleDates, ...projectDates), changeFrequency: 'weekly',  priority: 1.0 },
    { url: `${SITE_URL}/we`,            lastModified: latestContentDate(modified('we'), pageUpdatedAt.we), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/work`,          lastModified: latestContentDate(modified('work'), pageUpdatedAt.work, ...projectDates), changeFrequency: 'weekly',  priority: 0.9 },
    { url: `${SITE_URL}/you`,           lastModified: latestContentDate(modified('you'), pageUpdatedAt.you), changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/contact`,       lastModified: latestContentDate(modified('contact'), pageUpdatedAt.contact), changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE_URL}/accessibilite`, changeFrequency: 'yearly',  priority: 0.3 },
    { url: `${SITE_URL}/accessibilite/engagement`, lastModified: new Date('2026-10-05'), changeFrequency: 'yearly', priority: 0.3 },
  ];

  const projectPages: MetadataRoute.Sitemap = projects.map(project => ({
    url: `${SITE_URL}${projectPath(project)}`,
    lastModified: latestContentDate(project.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const blogPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/insights`, lastModified: latestContentDate(modified('insights'), pageUpdatedAt.insights, ...articleDates), changeFrequency: 'weekly', priority: 0.8 },
    ...publishedTopics.map(topic => ({ url: `${SITE_URL}/insights/${topic.slug}`, lastModified: new Date(Math.max(...articles.filter(article => article.theme === topic.slug).map(article => Date.parse(article.updatedAt)))) })),
    ...publishedFormats.map(format => ({ url: `${SITE_URL}${formatPath(format.slug)}`, lastModified: new Date(Math.max(...articles.filter(article => article.format === format.slug).map(article => Date.parse(article.updatedAt)))) })),
    ...publishedAuthors.map(author => ({ url: `${SITE_URL}${authorPath(author.slug)}`, lastModified: latestContentDate(author.updatedAt, ...articles.filter(article => article.authorId === author.slug).map(article => article.updatedAt)) })),
    ...articles.map(article => ({ url: `${SITE_URL}${articlePath(article)}`, lastModified: new Date(article.updatedAt) })),
  ];
  return [...staticPages, ...projectPages, ...blogPages];
}
