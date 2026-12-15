import type { Metadata } from 'next';
import Link from 'next/link';
import ScrollMotion from '../components/ScrollMotion';
import EditorialMark from '../components/EditorialMark';
import JsonLd, { BreadcrumbJsonLd, WebPageJsonLd } from '../components/JsonLd';
import ProjectProof from '../components/ProjectProof';
import ContextLinks from '../components/ContextLinks';
import { getPageCopy } from '../lib/cms-content';
import { getPublishedProjects } from '../lib/projects';
import { generateMetadataFromStrapi } from '../lib/metadata';
import { absoluteUrl } from '../lib/site';
import { contactHref } from '../lib/content-paths';
import { latestContentDate } from '../lib/content-dates';
import { corporateFilmPath, corporateFilmRevision, corporateFilmFaq, corporateFilmSchemas, corporateFilmProjectIds } from '../lib/corporate-film';
import './corporate-film.css';

export const dynamic = 'force-dynamic';
const briefPath = '/insights/video-b2b/preparer-brief-film-message-public-contraintes';

function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</>;
}

export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy('global');
  return generateMetadataFromStrapi(copy.text('corporate-film-seo-title'), copy.text('corporate-film-seo-description'), undefined, corporateFilmPath);
}

export default async function CorporateFilmPage() {
  const [copy, projects] = await Promise.all([getPageCopy('global'), getPublishedProjects()]);
  const t = (key: string) => copy.text(`corporate-film-${key}`);
  const faq = corporateFilmFaq(t);
  const proofs = corporateFilmProjectIds.flatMap((id, index) => {
    const project = projects?.find(item => item.documentId === id);
    return project ? [{ ...project, description_courte: t(`project-${index + 1}-text`), vignette: project.vignette ? { ...project.vignette, alternativeText: t(`project-${index + 1}-alt`) } : undefined }] : [];
  });
  return <main id="main-content" className="wharf-public wharf-corporate wharf-motion">
    <ScrollMotion />
    <WebPageJsonLd path={corporateFilmPath} title={t('seo-title')} description={t('seo-description')} dateModified={latestContentDate(copy.updatedAt, corporateFilmRevision)?.toISOString()} about={{ '@id': `${absoluteUrl(corporateFilmPath)}#service` }} />
    <BreadcrumbJsonLd items={[{ name: 'Wharf', path: '/' }, { name: 'Production audiovisuelle à Paris', path: '/agence-audiovisuelle-paris' }, { name: 'Film corporate', path: corporateFilmPath }]} />
    <JsonLd data={corporateFilmSchemas(t)} />

    <section className="wharf-masthead" aria-labelledby="corporate-title">
      <div className="wharf-masthead-aside"><p className="editorial-eyebrow">{t('eyebrow')}</p><EditorialMark className="masthead-art" variant="frames" /></div>
      <div>
        <h1 id="corporate-title">{t('h1')} : <br /><em>{t('h1-end')}</em></h1>
        <Paragraphs text={t('intro')} />
        <div className="corporate-actions"><Link href={contactHref('/work#video')} className="work-cta-button">{t('cta')} <span aria-hidden="true">→</span></Link><Link href="#realisations" className="card-split-link">{t('projects-cta')} <span aria-hidden="true">↗</span></Link></div>
        <nav className="wharf-section-nav" aria-label="Explorer le film corporate"><a href="#usages">{t('nav-formats')}</a><a href="#production">{t('nav-method')}</a><a href="#exemples">{t('nav-projects')}</a><a href="#questions">{t('nav-faq')}</a></nav>
      </div>
    </section>

    <section className="editorial-section corporate-approach" aria-labelledby="approach-title"><div className="work-container">
      <h2 id="approach-title">{t('approach-title')}</h2>
      <div className="corporate-grid"><div><Paragraphs text={t('approach-text')} /></div><div><p>{t('approach-list-intro')}</p><ul>{t('approach-items').split('\n').filter(Boolean).map(item => <li key={item}>{item}</li>)}</ul><p>{t('approach-end')}</p></div></div>
      <figure className="corporate-diagram"><ol>{[1, 2, 3, 4].map(index => <li key={index}><span className="editorial-eyebrow" aria-hidden="true">0{index}</span><strong>{t(`diagram-${index}-title`)}</strong><span>{t(`diagram-${index}-text`)}</span></li>)}</ol><figcaption>{t('diagram-caption')}</figcaption></figure>
    </div></section>

    <section className="editorial-section corporate-formats" id="usages" aria-labelledby="formats-title"><div className="work-container">
      <h2 id="formats-title">{t('formats-title')}</h2><div className="corporate-format-grid">{[1, 2, 3].map(index => <article key={index}><span className="editorial-eyebrow" aria-hidden="true">0{index}</span><h3>{t(`format-${index}-title`)}</h3><Paragraphs text={t(`format-${index}-text`)} /></article>)}</div>
    </div></section>

    <section className="editorial-section" id="production" aria-labelledby="method-title"><div className="work-container">
      <h2 id="method-title">{t('method-title')}</h2><ol className="corporate-steps">{[1, 2, 3, 4].map(index => <li key={index}><span className="corporate-step-number" aria-hidden="true">0{index}</span><div><h3>{t(`step-${index}-title`)}</h3><Paragraphs text={t(`step-${index}-text`)} /><p className="corporate-client"><strong>{t('client-label')} :</strong> {t(`step-${index}-client`)}</p></div></li>)}</ol><p className="corporate-planning">{t('method-end')}</p>
    </div></section>

    <section className="editorial-section corporate-demos" id="exemples" aria-labelledby="demos-title"><div className="work-container">
      <h2 id="demos-title">{t('demo-title')}</h2><p className="corporate-disclaimer">{t('demo-disclaimer')}</p><div className="corporate-grid">{[1, 2].map(index => <article className="corporate-demo" key={index}><h3>{t(`demo-${index}-title`)}</h3>{['problem', 'story', 'use'].map(part => <div key={part}><h4>{t(`demo-${part}-label`)}</h4><Paragraphs text={t(`demo-${index}-${part}`)} /></div>)}</article>)}</div>
    </div></section>

    <section className="editorial-section" id="realisations" aria-labelledby="projects-title"><div className="work-container">
      <h2 id="projects-title">{t('projects-title')}</h2><p>{t('projects-intro')}</p><div className="corporate-proofs">{proofs.map(project => <ProjectProof key={project.documentId} project={project} />)}</div><p>{t('projects-end')}</p><Link href="/work#realisations" className="card-split-link">{t('projects-cta')} <span aria-hidden="true">→</span></Link>
    </div></section>

    <section className="editorial-section corporate-why" aria-labelledby="why-title"><div className="work-container">
      <h2 id="why-title">{t('why-title')}</h2><div className="corporate-grid"><div><h3>{t('why-person-title')}</h3><Paragraphs text={t('why-person-text')} /><h3>{t('why-local-title')}</h3><Paragraphs text={t('why-local-text')} /></div>
        <div className="corporate-table-wrap" tabIndex={0} role="region" aria-label={t('comparison-caption')}><table><caption>{t('comparison-caption')}</caption><thead><tr>{[1, 2].map(index => <th key={index} scope="col">{t(`comparison-heading-${index}`)}</th>)}</tr></thead><tbody>{[1, 2, 3, 4, 5].map(index => <tr key={index}><th scope="row">{t(`comparison-${index}-criterion`)}</th><td>{t(`comparison-${index}-text`)}</td></tr>)}</tbody></table></div>
      </div>
    </div></section>

    <section className="editorial-section" id="questions" aria-labelledby="questions-title"><div className="work-container">
      <h2 id="questions-title">{t('faq-title').replace(' :', '\u00a0:')}</h2><div className="corporate-questions">{faq.map(({ index, question, answer }) => {
        const paragraphs = answer.split(/\n\s*\n/);
        return <details key={index}><summary>{question}</summary><div className="corporate-answer"><p>{paragraphs[0]}</p>
          {index === 1 && <div className="corporate-table-wrap" tabIndex={0} role="region" aria-label={t('budget-caption')}><table><caption>{t('budget-caption')}</caption><thead><tr>{[1, 2, 3].map(column => <th key={column} scope="col">{t(`budget-heading-${column}`)}</th>)}</tr></thead><tbody>{[1, 2].map(row => <tr key={row}><th scope="row">{t(`budget-${row}-type`)}</th><td>{t(`budget-${row}-price`)}</td><td>{t(`budget-${row}-scope`)}</td></tr>)}</tbody></table></div>}
          {paragraphs.slice(1).map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
          {index === 3 && <Link href={briefPath} className="card-split-link">{t('brief-link')} <span aria-hidden="true">→</span></Link>}
        </div></details>;
      })}</div>
    </div></section>

    <section className="editorial-section" aria-label="Pour aller plus loin"><div className="work-container"><ContextLinks links={[{ href: '/agence-audiovisuelle-paris', label: 'Toute la production audiovisuelle de Wharf' }, { href: '/agence-video-ia-paris', label: 'Création d’images et de films par l’IA' }]} label="Voir aussi" /></div></section>
    <section className="work-closing"><div className="work-container"><h2>{t('closing-title')}</h2><Paragraphs text={t('closing-text')} /><div className="corporate-actions"><Link href={contactHref('/work#video')} className="work-cta-button">{t('closing-cta')} <span aria-hidden="true">→</span></Link><a href="mailto:contact@bywharf.com" className="card-split-link">contact@bywharf.com</a></div></div></section>
  </main>;
}
