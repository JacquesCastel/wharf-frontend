import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import EditorialMark from '../components/EditorialMark';
import ScrollMotion from '../components/ScrollMotion';
import JsonLd, { BreadcrumbJsonLd, WebPageJsonLd } from '../components/JsonLd';
import { getInsights, getPageCopy } from '../lib/cms-content';
import { getPublishedProjects, projectPath } from '../lib/projects';
import { generateMetadataFromStrapi } from '../lib/metadata';
import { latestContentDate } from '../lib/content-dates';
import { absoluteUrl } from '../lib/site';
import { contactHref, contextReadings } from '../lib/content-paths';
import ReadingLinks from '../components/ReadingLinks';
import ContextLinks from '../components/ContextLinks';
import { videoIaPath, videoIaRevision, videoIaProjectId, videoIaDemoPath, videoIaImage, videoIaFaq, videoIaSchemas } from '../lib/video-ia';
import '../film-corporate-paris/corporate-film.css';
import './video-ia.css';

export const dynamic = 'force-dynamic';
function Paragraphs({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</>;
}
export async function generateMetadata(): Promise<Metadata> {
  const copy = await getPageCopy('global');
  return generateMetadataFromStrapi(copy.text('video-ia-seo-title'), copy.text('video-ia-seo-description'), undefined, videoIaPath);
}
export default async function VideoIaPage() {
  const [copy, projects, { articles }] = await Promise.all([getPageCopy('global'), getPublishedProjects(), getInsights()]);
  const t = (key: string) => copy.text(`video-ia-${key}`);
  const demo = projects?.find(project => project.documentId === videoIaProjectId);
  const demoPath = demo ? projectPath(demo) : videoIaDemoPath;
  return <main id="main-content" className="wharf-public wharf-corporate wharf-video-ia wharf-motion">
    <ScrollMotion />
    <WebPageJsonLd path={videoIaPath} title={t('seo-title')} description={t('seo-description')} dateModified={latestContentDate(copy.updatedAt, videoIaRevision)?.toISOString()} about={{ '@id': `${absoluteUrl(videoIaPath)}#service` }} />
    <BreadcrumbJsonLd items={[{ name: 'Wharf', path: '/' }, { name: 'Production audiovisuelle à Paris', path: '/agence-audiovisuelle-paris' }, { name: 'Vidéo IA', path: videoIaPath }]} />
    <JsonLd data={videoIaSchemas(t)} />
    <section className="wharf-masthead" aria-labelledby="video-ia-title">
      <div className="wharf-masthead-aside"><p className="editorial-eyebrow">{t('eyebrow')}</p><EditorialMark className="masthead-art" variant="orbit" /></div>
      <div><h1 id="video-ia-title">{t('h1')} : <br /><em>{t('h1-end')}</em></h1><Paragraphs text={t('intro')} />
        <div className="corporate-actions"><Link href={contactHref('/work#creation-ia')} className="work-cta-button">{t('cta')} <span aria-hidden="true">→</span></Link>{demo && <Link href="#demonstration" className="card-split-link">{t('demo-link')} <span aria-hidden="true">↗</span></Link>}</div>
        <nav className="wharf-section-nav" aria-label="Explorer la vidéo IA"><a href="#usages">{t('nav-uses')}</a><a href="#methode">{t('nav-method')}</a>{demo && <a href="#demonstration">{t('nav-demo')}</a>}<a href="#questions">{t('nav-faq')}</a></nav>
      </div>
    </section>
    <section className="editorial-section corporate-formats" id="usages" aria-labelledby="uses-title"><div className="work-container">
      <h2 id="uses-title">{t('uses-title')}</h2><p>{t('uses-intro')}</p><div className="corporate-format-grid">{[1, 2, 3].map(index => <article key={index}><span className="editorial-eyebrow" aria-hidden="true">0{index}</span><h3>{t(`use-${index}-title`)}</h3><p>{t(`use-${index}-text`)}</p></article>)}</div>
    </div></section>
    <section className="editorial-section" aria-labelledby="choice-title"><div className="work-container">
      <h2 id="choice-title">{t('choice-title')}</h2><p>{t('choice-intro')}</p>
      <figure className="corporate-diagram"><ul>{[1, 2, 3].map(index => <li key={index}><strong>{t(`diagram-${index}-title`)}</strong><span>{t(`diagram-${index}-text`)}</span></li>)}</ul><p className="video-ia-diagram-common">{t('diagram-common')}</p><figcaption>{t('diagram-caption')}</figcaption></figure>
      <Link href="/film-corporate-paris" className="card-split-link">{t('corporate-link')} <span aria-hidden="true">→</span></Link>
    </div></section>
    <section className="editorial-section" id="methode" aria-labelledby="method-title"><div className="work-container">
      <h2 id="method-title">{t('method-title')}</h2><p>{t('method-intro')}</p><ol className="corporate-steps">{[1, 2, 3].map(index => <li key={index}><span className="corporate-step-number" aria-hidden="true">0{index}</span><div><h3>{t(`step-${index}-title`)}</h3><p>{t(`step-${index}-text`)}</p><p className="corporate-client"><strong>{t('client-label')} :</strong> {t(`step-${index}-client`)}</p></div></li>)}</ol><p className="corporate-planning">{t('method-reviews')}</p>
    </div></section>
    <section className="editorial-section corporate-why" aria-labelledby="planning-title"><div className="work-container">
      <h2 id="planning-title">{t('planning-title')}</h2><div className="corporate-grid"><div><p className="video-ia-budget">{t('budget-label')}</p><p>{t('budget-text')}</p></div><div><dl className="video-ia-delays"><div><dt>{t('delay-short-label')}</dt><dd>{t('delay-short-value')}</dd></div><div><dt>{t('delay-hybrid-label')}</dt><dd>{t('delay-hybrid-value')}</dd></div></dl><p>{t('delay-note')}</p></div></div>
    </div></section>
    {demo && <section className="editorial-section" id="demonstration" aria-labelledby="demo-title"><div className="work-container"><h2 id="demo-title">{t('demo-title')}</h2><Paragraphs text={t('demo-text')} />
      <figure className="video-ia-demonstration"><Link href={demoPath}><Image src={videoIaImage.url} alt={t('image-alt')} width={videoIaImage.width} height={videoIaImage.height} sizes="(max-width: 760px) 100vw, 1200px" /></Link><figcaption><span className="editorial-eyebrow">{t('image-label')}</span>{t('image-caption')}</figcaption></figure><Link href={demoPath} className="card-split-link">{t('demo-link')} <span aria-hidden="true">→</span></Link>
    </div></section>}
    <section className="editorial-section corporate-formats" aria-labelledby="ethics-title"><div className="work-container"><h2 id="ethics-title">{t('ethics-title')}</h2><Paragraphs text={t('ethics-text')} /></div></section>
    <section className="editorial-section" id="questions" aria-labelledby="questions-title"><div className="work-container"><h2 id="questions-title">{t('faq-title')}</h2><div className="corporate-questions">{videoIaFaq(t).map(({ question, answer }) => <details key={question}><summary>{question}</summary><div className="corporate-answer"><p>{answer}</p></div></details>)}</div></div></section>
    <section className="editorial-section" aria-label="Pour aller plus loin"><div className="work-container"><ReadingLinks items={contextReadings(articles, '/work#creation-ia')} label="Pour préparer votre projet" /><ContextLinks links={[{ href: '/agence-audiovisuelle-paris', label: 'Toute la production audiovisuelle de Wharf' }, { href: '/film-corporate-paris', label: 'Films corporate à Paris' }]} label="Voir aussi" /></div></section>
    <section className="work-closing"><div className="work-container"><h2>{t('closing-title')}</h2><p>{t('closing-text')}</p><div className="corporate-actions"><Link href={contactHref('/work#creation-ia')} className="work-cta-button">{t('closing-cta')} <span aria-hidden="true">→</span></Link><a className="card-split-link" href="mailto:contact@bywharf.com">contact@bywharf.com</a></div></div></section>
  </main>;
}
