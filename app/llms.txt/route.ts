import { NextResponse } from 'next/server';
import { getInsights } from '../lib/cms-content';
import { getPublishedProjects, projectPath } from '../lib/projects';
import { articlePath } from '../lib/insights';
import { buildLlmsTxt } from '../lib/llms';

// Built from published Strapi data (no-store), so drafts never appear.
export const dynamic = 'force-dynamic';

export async function GET() {
  // A CMS outage degrades to the static core of the index instead of failing.
  const [projects, insights] = await Promise.all([
    getPublishedProjects().catch(() => null),
    getInsights().catch(() => null),
  ]);
  const body = buildLlmsTxt({
    projects: projects ?? [],
    articles: insights?.articles ?? [],
    projectPath,
    articlePath,
  });
  return new NextResponse(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=0, s-maxage=3600' },
  });
}
