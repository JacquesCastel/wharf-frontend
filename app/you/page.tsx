import '../styles/you.css';
import ScrollMotion from '../components/ScrollMotion';
import EditorialMark from '../components/EditorialMark';
import { getPageCopy, getInsights, getLiveSituations } from '../lib/cms-content';
import { WebPageJsonLd } from '../components/JsonLd';
import type { Metadata } from 'next';
import { getYou } from '../lib/strapi';
import { generateMetadataFromStrapi } from '../lib/metadata';
import { contactHref, contextProjects, contextReadings } from '../lib/content-paths';
import { getPublishedProjects } from '../lib/projects';
import ProjectLinks from '../components/ProjectLinks';
import ReadingLinks from '../components/ReadingLinks';

export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const seoCopy = await getPageCopy('you');
  const data = await getYou();
  return generateMetadataFromStrapi(seoCopy.seo.title, seoCopy.seo.description, data.seo?.image, '/you');
}
export default async function YouPage() {
  const { articles } = await getInsights();
  const copy = await getPageCopy('you');
  const t = copy.text;
  const seoCopy = copy;
  const filmCopy = await getPageCopy('global');
  const situations = await getLiveSituations();
  const projects = await getPublishedProjects() ?? [];
  return (
    <main id="main-content" className="wharf-public wharf-you wharf-motion">
      <ScrollMotion />
      <WebPageJsonLd path="/you" title={seoCopy.seo.title} description={seoCopy.seo.description} />
      <section className="wharf-masthead" aria-labelledby="you-title" data-scroll-scene>
        <div className="wharf-masthead-aside"><p className="editorial-eyebrow">{t("you-page-1")}</p><EditorialMark className="masthead-art" variant="orbit" /></div>
        <div><h1 id="you-title">{t("you-page-2")}<br /><em>{t("you-page-3")}</em></h1>
          <p>{t("you-page-4")}</p>
          <a href="#vos-besoins" className="card-split-link">{t("you-page-5")}</a>
        </div>
      </section>
      <section className="you-situations" id="vos-besoins">
        <div className="you-container">
          <h2>{t("you-page-6")}</h2>
          <p className="editorial-intro">{t("you-page-7")}</p>
          <nav className="wharf-section-nav journey-starts" aria-label="Choisir votre besoin">{situations.map(situation => <a key={situation.id} href={`#${situation.id}`}>{situation.titre}</a>)}</nav>
          <div className="you-situations-grid">
            {situations.map((situation, index) => {
              const readings = contextReadings(articles, `/you#${situation.id}`);
              return (
              <article key={situation.id} id={situation.id} className="you-situation" data-scroll-scene><span className="you-situation-accent" aria-hidden="true" data-scroll-shift="-65" data-scroll-turn="10" />
                <div className="you-situation-heading"><div className="you-situation-number">{String(index + 1).padStart(2, '0')}</div><h3>{situation.titre}</h3></div>
                <div className="you-situation-content">
                <p>{situation.description}</p>
                <p><strong>{t("you-page-8")}</strong> {situation.formats}</p>
                <ul className="you-situation-paths" aria-label="Les accompagnements pour ce besoin">
                  {situation.links.map(link => <li key={link.href}><a className="card-split-link" href={link.href}>{link.label} {t("you-page-9")}</a></li>)}
                  {["film", "transformation"].includes(situation.id) && <li><a className="card-split-link" href="/film-corporate-paris">{filmCopy.text(situation.id === "film" ? "corporate-film-film-situation-link" : "corporate-film-change-situation-link")} →</a></li>}
                </ul>
                <ReadingLinks items={readings} label="Pour éclairer ce besoin" />
                <ProjectLinks projects={contextProjects(projects, `/you#${situation.id}`)} />
                <a href={contactHref(`/you#${situation.id}`)} className="you-situation-link" aria-label={`Parlons de votre besoin : ${situation.titre.toLowerCase()}`}>{t("you-page-11")}</a>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </section>
      <section className="you-understand">
        <div className="you-container">
          <h2>{t("you-page-12")}</h2>
          <div className="you-understand-grid">
            {[
              [t("you-page-13"), t("you-page-14")],
              [t("you-page-15"), t("you-page-16")],
              [t("you-page-17"), t("you-page-18")],
            ].map(([title, text]) => <div className="you-understand-item" key={title}><h3>{title}</h3><p>{text}</p></div>)}
          </div>
          <p className="you-understand-conclusion">{t("you-page-19")}</p>
          <a href="/work" className="card-split-link">{t("you-page-20")}</a>
        </div>
      </section>
      <section className="you-closing" data-scroll-scene><span className="page-closing-orbit" aria-hidden="true" data-scroll-shift="-140" data-scroll-turn="20" />
        <div className="you-container">
          <h2>{t("you-page-21")}</h2>
          <p>{t("you-page-22")}</p>
          <a href="/contact" className="you-cta-button">{t("you-page-23")}</a>
        </div>
      </section>
    </main>
  );
}
