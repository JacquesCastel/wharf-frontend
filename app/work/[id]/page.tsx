import '../../styles/project.css';
import InsightMotion from '../../components/InsightMotion';
import { motionForVideoUrl } from '../../lib/insight-motions';
import ScrollMotion from '../../components/ScrollMotion';
import EditorialMark from '../../components/EditorialMark';
import ProjectMediaSeries from '../../components/ProjectMediaSeries';
import { projectCategories, type PortfolioCategory } from '../../lib/project-taxonomy';
import { projectPopulate, mediaKind, videoEmbed, safeVideoLink, type ProjectMedia, type ProjectMediaItem } from '../../lib/project-media';
import TrackedFilm from '../../components/TrackedFilm';
import ProjectHeroVideo from '../../components/ProjectHeroVideo';
import { cache } from 'react';
import { generateMetadataFromStrapi } from '../../lib/metadata';
import { blocksToHtml } from '../../lib/strapi';
import { SITE_URL } from '../../lib/site';
import type { VideoEvidence } from '../../lib/structured-data';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ProjectJsonLd, WebPageJsonLd, BreadcrumbJsonLd } from '../../components/JsonLd';
import { getPublishedProjects, projectMediaUrl, projectPath } from '../../lib/projects';
import { getProjectSeo } from '../../lib/project-seo';
import { getProjectEditorial } from '../../lib/project-editorial';
import { AI_PROJECT_ID, contactHref, contextReadings, projectRoutes } from '../../lib/content-paths';
import { getInsights } from '../../lib/cms-content';
import ReadingLinks from '../../components/ReadingLinks';
import ContextLinks from '../../components/ContextLinks';

type ProjectBlock = { __component: string; titre?: string; contenu?: unknown; image?: ProjectMedia; legende?: string; type_video?: string; video?: ProjectMedia; video_fichier?: ProjectMedia; video_url?: string; colonnes?: number; images?: ProjectMedia[]; elements?: ProjectMediaItem[]; citation?: string; auteur?: string; fonction?: string; entreprise?: string };
type ProjectData = { documentId: string; titre: string; type?: string; categories?: PortfolioCategory[]; description_courte?: string; seo_title?: string; seo_description?: string; seo_image?: ProjectMedia; hero_type?: string; hero_image?: ProjectMedia; vignette?: ProjectMedia; hero_media?: ProjectMedia; hero_titre_position?: string; publishedAt?: string; updatedAt?: string; client?: unknown; contenu?: ProjectBlock[] };

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'https://admin.bywharf.com';
// Strapi documentIds are 24 lowercase alphanumeric characters; anything else is looked up as a slug.
const DOCUMENT_ID = /^[a-z0-9]{24}$/;
async function fetchProject(url: string): Promise<{ status: number; project: ProjectData | null }> {
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (response.status === 404) return { status: 404, project: null };
  if (!response.ok) throw new Error(`Project CMS HTTP ${response.status}`);
  const data = (await response.json()).data;
  return { status: 200, project: (Array.isArray(data) ? data[0] : data) ?? null };
}
// The URL segment may be the public slug (canonical) or a legacy documentId (redirected to the slug).
const getProjet = cache(async (id: string) => {
  const byDocumentId = () => fetchProject(`${STRAPI_URL}/api/projets/${encodeURIComponent(id)}?${projectPopulate()}`);
  const bySlug = () => fetchProject(`${STRAPI_URL}/api/projets?${projectPopulate()}&filters%5Bslug%5D%5B%24eq%5D=${encodeURIComponent(id)}&status=published`);
  const order = DOCUMENT_ID.test(id) ? [byDocumentId, bySlug] : [bySlug, byDocumentId];
  let project: ProjectData | null = null;
  for (const lookup of order) {
    project = (await lookup()).project;
    if (project) break;
  }
  if (project && (typeof project.documentId !== 'string' || typeof project.titre !== 'string')) throw new Error('Invalid project identity');
  return project;
});

// Générer les métadonnées dynamiques pour chaque projet
export async function generateMetadata({
  params
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params;
  const projet = await getProjet(id);

  if (!projet) notFound();
  const seo = getProjectSeo(projet);
  return generateMetadataFromStrapi(seo.title, seo.description, seo.image, projectPath(projet));
}

export default async function ProjetDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params;
  const projet = await getProjet(id);

  if (!projet) {
    notFound();
  }
  // Canonical URL: /work/<slug>. Legacy /work/<documentId> links are redirected permanently.
  const canonicalPath = projectPath(projet);
  if (canonicalPath !== `/work/${encodeURIComponent(id)}`) permanentRedirect(canonicalPath);

  const editorial = getProjectEditorial(projet);
  const seo = getProjectSeo(projet);
  const summary = seo.summary;
  const projectType = editorial?.format ?? projet.type;
  const categories = projectCategories(projet.categories);
  const allProjets = await getPublishedProjects() ?? [];
  const currentIndex = allProjets.findIndex((p) => p.documentId === projet.documentId);
  const prevProjet = currentIndex > 0 ? allProjets[currentIndex - 1] : null;
  const nextProjet = currentIndex < allProjets.length - 1 ? allProjets[currentIndex + 1] : null;

  const heroImage = projet.hero_image || (projet.hero_type === 'image' ? projet.hero_media : undefined);
  const image = heroImage?.url ? heroImage : projet.vignette;
  const ogImage = image?.url ? projectMediaUrl(image.url) : undefined;
  // A film placed explicitly in Strapi takes precedence over the hero fallback.
  const hasContentFilm = !editorial && (projet.contenu ?? []).some(bloc => {
    if (bloc.__component === 'bloc.video-bloc') {
      return mediaKind(bloc.video_fichier || bloc.video) === 'video' || Boolean(safeVideoLink(bloc.video_url));
    }
    if (bloc.__component === 'bloc.serie-media') {
      return (bloc.elements ?? []).some(item => mediaKind(item.media) === 'video' ||
        (!mediaKind(item.media) && Boolean(safeVideoLink(item.video_url))));
    }
    return false;
  });
  const heroFilm = !hasContentFilm && projet.hero_type === 'video' && mediaKind(projet.hero_media) === 'video' ? projet.hero_media : undefined;
  const videos: VideoEvidence[] = [];
  if (projet.hero_type === 'video' && projet.hero_media?.url && ogImage && summary && projet.hero_media.createdAt) {
    videos.push({ name: projet.titre, description: summary, thumbnailUrl: ogImage, uploadDate: projet.hero_media.createdAt, contentUrl: projectMediaUrl(projet.hero_media.url), ...(editorial ? { embedUrl: editorial.videoUrl } : {}) });
  }
  const client = typeof projet.client === 'string' ? projet.client : undefined;
  for (const bloc of projet.contenu ?? []) {
    if (bloc.__component !== 'bloc.serie-media') continue;
    for (const item of bloc.elements ?? []) {
      if (mediaKind(item.media) !== 'video' || !item.media?.createdAt || !item.affiche?.url || !item.titre || !item.legende) continue;
      videos.push({ name: item.titre, description: item.legende, thumbnailUrl: projectMediaUrl(item.affiche.url), uploadDate: item.media.createdAt, contentUrl: projectMediaUrl(item.media.url) });
    }
  }
  const expertiseIds = categories.flatMap(category => ({ strategie: ['strategy'], 'contenus-editoriaux': ['content'], 'films-videos': ['video'], 'creation-ia': ['creation-ia'] }[category.slug] ?? []));
  const isAI = categories.some(category => category.slug === 'creation-ia');
  const isVideo = categories.some(category => category.slug === 'films-videos') || projet.hero_type === 'video' || /vidéo|video|film|fiction/i.test(projectType || '');
  const projectContext = isAI || projet.documentId === AI_PROJECT_ID ? '/work#creation-ia' : isVideo ? '/work#video' : expertiseIds[0] ? `/work#${expertiseIds[0]}` : '';
  const readings = projectContext ? contextReadings((await getInsights()).articles, projectContext) : [];
  const routes = projectRoutes(expertiseIds.length ? expertiseIds : isVideo ? ['video'] : [], isVideo);


  return (
    <main id="main-content" className="wharf-project wharf-motion"><ScrollMotion />
      <WebPageJsonLd path={canonicalPath} title={seo.title} description={seo.description} about={{ '@id': `${SITE_URL}${canonicalPath}#project` }} dateModified={editorial?.updatedAt ?? projet.updatedAt} />
      <BreadcrumbJsonLd items={[{ name: 'WORK', path: '/work' }, { name: projet.titre, path: canonicalPath }]} />
      <ProjectJsonLd
        titre={projet.titre || 'Projet'}
        description={summary}
        image={ogImage}
        url={`${SITE_URL}${canonicalPath}`}
        datePublished={projet.publishedAt}
        dateModified={editorial?.updatedAt ?? projet.updatedAt}
        client={client}
        videos={videos}
        expertiseIds={expertiseIds.length ? expertiseIds : isVideo ? ['video'] : []}
      />
      {/* HERO */}
      <section className="projet-hero">
        {projet.hero_type === 'video' && projet.hero_media?.url ? (
          <ProjectHeroVideo src={projectMediaUrl(projet.hero_media.url)} poster={ogImage} title={projet.titre} />
        ) : heroImage?.url ? (
          <div className="projet-hero-image">
            <Image
              src={projectMediaUrl(heroImage.url)}
              alt={heroImage.alternativeText || projet.titre}
              sizes="100vw"
              fill
              className="projet-hero-img"
              style={{ objectFit: 'cover' }}
              priority
            />
          </div>
        ) : null}

        <div className="projet-hero-overlay"></div>

        {projet.hero_titre_position !== 'dessous' && (
          <div className="projet-hero-content">
            <h1>{projet.titre}</h1>
            <p className="projet-type">{projectType}</p>
            {heroFilm && <Link href="#film-du-projet" className="project-film-link">Voir le film ↓</Link>}
          </div>
        )}
      </section>

      {/* TITRE SOUS LE HERO */}
      {projet.hero_titre_position === 'dessous' && (
        <section className="projet-header">
          <div className="projet-container">
            <h1>{projet.titre}</h1>
            <p className="projet-type">{projectType}</p>
            {heroFilm && <Link href="#film-du-projet" className="project-film-link">Voir le film ↓</Link>}
            {summary && (
              <p className="projet-description">{summary}</p>
            )}
          </div>
        </section>
      )}

      {/* CONTENU DYNAMIQUE */}
      <section className="projet-content">
        <div className="projet-container">
          <nav aria-label="Fil d’Ariane"><Link href="/work#realisations" className="card-split-link">← WORK / Réalisations</Link></nav>
          {categories.length > 0 && <nav className="project-categories" aria-label="Catégories de cette réalisation">{categories.map(category => <Link key={category.slug} href={`/work?categorie=${encodeURIComponent(category.slug)}#realisations`}>{category.nom}</Link>)}</nav>}
          {client && <p>Client : {client}</p>}
          {summary && projet.hero_titre_position !== 'dessous' && <p className="project-summary">{summary}</p>}
          {projet.documentId === AI_PROJECT_ID && <aside className="project-demonstration-note"><p className="editorial-eyebrow">Démonstration · Test d’avant-vente</p><p>Un test réalisé pour présenter la compétence de création image et vidéo IA de Wharf, du scénario à la finition.</p></aside>}
          {heroFilm && <section id="film-du-projet" className="bloc-video project-main-film" aria-labelledby="project-film-title">
            <h2 id="project-film-title">Voir le film</h2>
            <TrackedFilm native src={projectMediaUrl(heroFilm.url)} mime={heroFilm.mime} poster={ogImage} title={`Film du projet ${projet.titre}`} film={`${projet.documentId}-film`} />
          </section>}
          {editorial ? (
            <>
              <div className="bloc-texte">
                <p className="editorial-eyebrow">Wharf · Film d’autopromotion</p>
                <p className="projet-description">Prendre la parole, avant que les autres ne parlent pour vous.</p>
              </div>
              {editorial.sections.map(section => <div className="bloc-texte" key={section.title}>
                <h2>{section.title}</h2>
                <div className="bloc-texte-content">{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>
              </div>)}
              {!heroFilm && <div className="bloc-video">
                <h2>Voir le film</h2>
                <div className="video-embed"><TrackedFilm src={editorial.videoUrl} title="Au café du commerce — film d’autopromotion Wharf" film={`${projet.documentId}-film`} /></div>
                <p><a href={editorial.videoLink}>Voir « Au café du commerce » sur YouTube →</a></p>
              </div>}
            </>
          ) : projet.contenu?.map((bloc, index) => {
            switch (bloc.__component) {
              case 'bloc.texte-bloc':
                return (
                  <div key={index} className="bloc-texte">
                    {bloc.titre && <h2>{bloc.titre}</h2>}
                    {Array.isArray(bloc.contenu) && (
                      <div
                        className="bloc-texte-content"
                        dangerouslySetInnerHTML={{
                          __html: blocksToHtml(bloc.contenu, bloc.titre ? 3 : 2)
                        }}
                      />
                    )}
                  </div>
                );

              case 'bloc.image-bloc':
                return (
                  <div key={index} className="bloc-image">
                    {bloc.image?.url && (
                      <figure>
                        <Image
                          src={projectMediaUrl(bloc.image.url)}
                          alt={bloc.image.alternativeText || bloc.legende || ''}
                          width={bloc.image.width || 1200}
                          height={bloc.image.height || 800}
                          sizes="(max-width: 760px) 100vw, 1200px"
                          className="bloc-image-img"
                          loading="lazy"
                        />
                        {bloc.legende && (
                          <figcaption>{bloc.legende}</figcaption>
                        )}
                      </figure>
                    )}
                  </div>
                );

              case 'bloc.video-bloc': {
                const media = bloc.video_fichier || bloc.video;
                const motion = mediaKind(media) !== 'video' ? motionForVideoUrl(bloc.video_url) : undefined;
                if (motion) return <div key={index} className="bloc-video"><InsightMotion theme={motion.theme} slug={motion.slug} /></div>;
                const embed = videoEmbed(bloc.video_url);
                const link = safeVideoLink(bloc.video_url);
                return <div key={index} className="bloc-video">
                  {bloc.titre && <h2>{bloc.titre}</h2>}
                  {media?.url && mediaKind(media) === 'video' ? <TrackedFilm native src={projectMediaUrl(media.url)} mime={media.mime} title={bloc.titre || `Film du projet ${projet.titre}`} film={`${projet.documentId}-${index}`} />
                    : embed ? <div className="video-embed"><TrackedFilm src={embed} title={bloc.titre || `Vidéo du projet ${projet.titre}`} film={`${projet.documentId}-${index}`} /></div>
                    : link ? <a className="card-split-link" href={link}>Voir le film ↗</a> : null}
                </div>;
              }
              case 'bloc.galerie-bloc':
                return <ProjectMediaSeries key={index} items={bloc.images?.map(media => ({ media }))} columns={bloc.colonnes} projectId={projet.documentId} blockIndex={index} />;
              case 'bloc.serie-media':
                return <ProjectMediaSeries key={index} title={bloc.titre} items={bloc.elements} columns={bloc.colonnes} projectId={projet.documentId} blockIndex={index} />;

              case 'bloc.citation-bloc':
                return (
                  <div key={index} className="bloc-citation">
                    <blockquote>
                      <p className="citation-text">{bloc.citation}</p>
                      {(bloc.auteur || bloc.fonction || bloc.entreprise) && (
                        <footer className="citation-author">
                          {bloc.auteur && <span className="auteur">{bloc.auteur}</span>}
                          {bloc.fonction && <span className="fonction">{bloc.fonction}</span>}
                          {bloc.entreprise && <span className="entreprise">{bloc.entreprise}</span>}
                        </footer>
                      )}
                    </blockquote>
                  </div>
                );

              default:
                return null;
            }
          })}
        </div>
      </section>

      <section className="editorial-section project-next-scene" data-scroll-scene><div className="projet-container">
        <div className="wharf-composed-heading"><h2>Du récit à votre prochain projet</h2><EditorialMark variant="frames" /></div>
        <ContextLinks links={routes} label="Pour construire votre projet avec Wharf" />
        <ReadingLinks items={readings} label="Pour préparer votre prochain projet" />
        <Link href={contactHref(projectContext)} className="card-split-link">{isAI ? 'Parlons de vos images et de votre film IA' : 'Parlons de votre projet'} →</Link>

      </div></section>
      {/* NAVIGATION PROJET PRÉCÉDENT / SUIVANT */}
      <section id="projet-navigation" className="projet-navigation" aria-label="Autres réalisations">
        <div className="projet-container">
          <div className="projet-nav-grid">
            {prevProjet ? (
              <Link
                href={projectPath(prevProjet)}
                className="projet-nav-link projet-nav-prev"
              >
                {prevProjet.vignette?.url && <span className="projet-nav-image">
                  <Image src={prevProjet.vignette.url} alt="" width={prevProjet.vignette.width || 640} height={prevProjet.vignette.height || 400} sizes="(max-width: 760px) 88px, 144px" loading="lazy" />
                </span>}
                <span className="projet-nav-copy">
                  <span className="nav-label">← Projet précédent</span>
                  <span className="nav-titre">{prevProjet.titre}</span>
                </span>
              </Link>
            ) : (
              <div className="projet-nav-empty" aria-hidden="true" />
            )}

            {nextProjet ? (
              <Link
                href={projectPath(nextProjet)}
                className="projet-nav-link projet-nav-next"
              >
                {nextProjet.vignette?.url && <span className="projet-nav-image">
                  <Image src={nextProjet.vignette.url} alt="" width={nextProjet.vignette.width || 640} height={nextProjet.vignette.height || 400} sizes="(max-width: 760px) 88px, 144px" loading="lazy" />
                </span>}
                <span className="projet-nav-copy">
                  <span className="nav-label">Projet suivant →</span>
                  <span className="nav-titre">{nextProjet.titre}</span>
                </span>
              </Link>
            ) : (
              <div className="projet-nav-empty" aria-hidden="true" />
            )}
          </div>

          <div className="projet-back">
            <Link href="/work" className="btn-back">
              ← Retour aux projets
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
