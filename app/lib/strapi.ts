// lib/strapi.ts
import { publicServiceHref } from './video-ia';
const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || 'https://admin.bywharf.com';

function mediaUrl(media: { url?: string; data?: { attributes?: { url?: string } } } | null | undefined): string | null {
  const path = media?.url || media?.data?.attributes?.url;
  return path ? new URL(path, STRAPI_URL).toString() : null;
}

type RichTextNode = { type?: string; text?: string; url?: string; bold?: boolean; italic?: boolean; underline?: boolean; level?: number; format?: string; children?: RichTextNode[] };
const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
function renderInline(node: RichTextNode): string {
  let text = typeof node.text === 'string' ? escapeHtml(node.text) : (node.children ?? []).map(renderInline).join('');
  if (node.bold) text = `<strong>${text}</strong>`;
  if (node.italic) text = `<em>${text}</em>`;
  if (node.underline) text = `<u>${text}</u>`;
  if (node.type === 'link' && node.url && /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(node.url)) {
    let href = node.url;
    try {
      const url = new URL(href);
      if (['http:', 'https:'].includes(url.protocol) && ['bywharf.com', 'www.bywharf.com'].includes(url.hostname) && !url.port) {
        href = `${url.pathname}${url.search}${url.hash}`;
      }
    } catch { /* Relative links and mail/tel links retain their existing destination. */ }
    text = `<a href="${escapeHtml(publicServiceHref(href))}">${text}</a>`;
  }
  return text;
}
export function blocksToHtml(blocks: unknown, minHeadingLevel = 2): string {
  if (!Array.isArray(blocks)) return '';
  return (blocks as RichTextNode[]).map(block => {
    if (!block || typeof block !== 'object') return '';
    const content = (block.children ?? []).map(renderInline).join('');
    switch (block.type) {
      case 'paragraph': return `<p>${content}</p>`;
      case 'heading': {
        const level = Math.min(6, Math.max(minHeadingLevel, Number.isInteger(block.level) ? block.level! : minHeadingLevel));
        return `<h${level}>${content}</h${level}>`;
      }
      case 'list': {
        const tag = block.format === 'ordered' ? 'ol' : 'ul';
        return `<${tag}>${(block.children ?? []).map(item => `<li>${(item.children ?? []).map(renderInline).join('')}</li>`).join('')}</${tag}>`;
      }
      default: return '';
    }
  }).join('');
}

export async function getWe() {
  try {
    const url = `${STRAPI_URL}/api/page-we?populate=*`;
    console.log('Fetching WE from:', url);
    
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    
    if (!res.ok) {
      console.error('Strapi error:', res.status, res.statusText);
      throw new Error(`HTTP ${res.status}`);
    }
    
    const json = await res.json();
    const data = json.data;
    
    console.log('WE Data:', {
      acte1_titre: data?.acte1_titre,
      acte1_contenu_type: typeof data?.acte1_contenu,
      acte1_contenu_is_array: Array.isArray(data?.acte1_contenu),
      acte1_contenu_length: Array.isArray(data?.acte1_contenu) ? data.acte1_contenu.length : 'N/A'
    });

    return {
      hero: {
        titre: data?.hero_titre || 'Notre approche',
        texte: data?.hero_texte || 'WE',
        video: data?.hero_video ? {
          url: mediaUrl(data.hero_video) || '',
          alternativeText: data.hero_video.alternativeText || ''
        } : null
      },
      actes: {
        acte1: {
          numero: 1,
          titre: data?.acte1_titre || 'Acte 1',
          contenu: blocksToHtml(data?.acte1_contenu)
        },
        acte2: {
          numero: 2,
          titre: data?.acte2_titre || 'Acte 2',
          contenu: blocksToHtml(data?.acte2_contenu)
        },
        acte3: {
          numero: 3,
          titre: data?.acte3_titre || 'Acte 3',
          contenu: blocksToHtml(data?.acte3_contenu)
        }
      },
      transition: {
        texte: data?.transition_texte || 'Là où la stratégie rencontre la création'
      },
      piliers: {
        pilier1: {
          titre: data?.pilier1_titre || 'Pilier 1',
          contenu: blocksToHtml(data?.pilier1_contenu)
        },
        pilier2: {
          titre: data?.pilier2_titre || 'Pilier 2',
          contenu: blocksToHtml(data?.pilier2_contenu)
        }
      },
      manifesto: {
        texte: blocksToHtml(data?.manifesto_texte)
      },
      manifesto_pdf: data?.manifesto_pdf ? {
        url: `${STRAPI_URL}${data.manifesto_pdf.url}`,
        name: data.manifesto_pdf.name
      } : null,
      closing: {
        titre: data?.closing_titre || 'Travaillons ensemble',
        texte: data?.closing_texte || '',
        lien: data?.closing_lien || '/work',
        texte_bouton: data?.closing_texte_bouton || 'Découvrir nos services →'
      },
      seo: {
        title: data?.seo_title || '',
        description: data?.seo_description || '',
        image: data?.seo_image || null
      }
    };
  } catch (error) {
    console.error('getWe error:', error);
    return {
      hero: { titre: 'Notre approche', texte: 'WE', video: null },
      actes: {
        acte1: { numero: 1, titre: 'Intention', contenu: '<p>Erreur de chargement</p>' },
        acte2: { numero: 2, titre: 'Perception', contenu: '<p>Erreur de chargement</p>' },
        acte3: { numero: 3, titre: 'Réalignement', contenu: '<p>Erreur de chargement</p>' }
      },
      transition: { texte: 'Là où la stratégie rencontre la création' },
      piliers: {
        pilier1: { titre: 'Pilier 1', contenu: '' },
        pilier2: { titre: 'Pilier 2', contenu: '' }
      },
      manifesto: { texte: '' },
      manifesto_pdf: null,
      closing: { titre: 'Travaillons ensemble', texte: '', lien: '/work', texte_bouton: 'Découvrir notre approche →' }
    };
  }
}

export async function getHome() {
  try {
    const res = await fetch(`${STRAPI_URL}/api/page-home?populate=*`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()).data;

    return {
      hero: {
        titre: data?.hero_titre || '',
        texte: data?.hero_soustitre || '',
        video: data?.hero_video ? {
          url: mediaUrl(data.hero_video) || '',
          alternativeText: data.hero_video.alternativeText || ''
        } : null
      },
      blocs: {
  we: { 
  titre: data?.bloc_we_titre || 'WE', 
  texte: data?.bloc_we_texte || '', 
  image: mediaUrl(data?.bloc_we_image),
  lien: '/we' 
},
work: { 
  titre: data?.bloc_work_titre || 'WORK', 
  texte: data?.bloc_work_texte || '', 
  image: mediaUrl(data?.bloc_work_image),
  lien: '/work' 
},
you: { 
  titre: data?.bloc_you_titre || 'YOU', 
  texte: data?.bloc_you_texte || '', 
  image: mediaUrl(data?.bloc_you_image),
  lien: '/you' 
}
},
      manifesto: { contenu: blocksToHtml(data?.manifesto_contenu) || data?.manifesto_contenu || '' },
      cta: { titre: data?.cta_titre || 'YOU',texte: data?.cta_texte || '', lien: data?.cta_bouton_label || 'Démarrer la conversation', url: data?.cta_bouton_url || '/contact' },
      seo: { title: data?.seo_title || '', description: data?.seo_description || '', image: data?.seo_image || null }
    };
  } catch (error) {
    console.error('getHome error:', error);
    return { hero: { titre: '', texte: '', video: null }, blocs: { we: { titre: 'WE', texte: '', lien: '/we' }, work: { titre: 'WORK', texte: '', lien: '/work' }, you: { titre: 'YOU', texte: '', lien: '/you' } }, manifesto: { contenu: '' }, cta: { titre: '', lien: '/contact' }, seo: {} };
  }
}

export async function getWork() {
  try {
    const res = await fetch(`${STRAPI_URL}/api/page-work?populate=*`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()).data;

    return {
      hero: {
        titre: data?.hero_titre || 'Comment travaillons-nous ?',
        texte: data?.hero_texte || 'WORK',
        video: data?.hero_video ? {
          url: mediaUrl(data.hero_video) || '',
          alternativeText: data.hero_video.alternativeText || ''
        } : null
      },
      intro: {
        paragraphe1: blocksToHtml(data?.intro_paragraphe1 || ''),
        paragraphe2: blocksToHtml(data?.intro_paragraphe2 || ''),
        highlight: data?.intro_highlight || ''
      },
      methode: {
        titre: data?.methode_titre || 'Notre méthode',
        intro: data?.methode_intro || '',
       mouvements: [
  { numero: 1, titre: data?.mouvement1_titre || '', description: data?.mouvement1_texte },
  { numero: 2, titre: data?.mouvement2_titre || '', description: data?.mouvement2_texte },
  { numero: 3, titre: data?.mouvement3_titre || '', description: data?.mouvement3_texte }
]
      },
    expertises: {
  titre: data?.expertises_titre || 'Nos expertises',
  expertise1: {
    titre: data?.expertise1_titre || 'Conseil stratégique',
    subtitle: data?.expertise1_subtitle || 'formuler le sens',
    description: blocksToHtml(data?.expertise1_contenu),  // ✅
    liste: ''  // Pas de champ liste dans Strapi
  },
  expertise2: {
    titre: data?.expertise2_titre || 'Création audiovisuelle',
    subtitle: data?.expertise2_subtitle || 'donner corps au récit',
    description: blocksToHtml(data?.expertise2_contenu),  // ✅
    liste: ''  // Pas de champ liste dans Strapi
  }
},
      closing: {
        titre: data?.closing_titre || 'Travaillons ensemble',
        texte: data?.closing_texte,
        subtext: data?.closing_subtext || 'Parlons-en.',
        lien: data?.closing_lien || '/contact',
        texte_bouton: data?.closing_texte_bouton || "Let's work together →"
      },
      seo: { title: data?.seo_title || '', description: data?.seo_description || '', image: data?.seo_image || null }
    };
  } catch (error) {
    console.error('getWork error:', error);
    return { hero: { titre: '', baseline: '', video: null }, intro: {}, methode: { mouvements: [] }, expertises: {}, closing: {} };
  }
}

export async function getYou() {
  try {
    const res = await fetch(`${STRAPI_URL}/api/page-you?populate=*`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()).data;

    return {
      hero: {
        titre: data?.hero_titre || 'Votre situation',
        texte: data?.hero_texte || '',
        video: data?.hero_video ? {
          url: mediaUrl(data.hero_video) || '',
          alternativeText: data.hero_video.alternativeText || ''
        } : null
      },
      Intro: {
        titre: data?.Intro_titre || '',
      },
       intro: {
        texte: data?.intro_texte || '',
      },
      comprendre: {
  titre: data?.comprendre_titre || '',
  items: [
    { titre: data?.comprendre_1_titre || '', texte: data?.comprendre_1_texte || '' },
    { titre: data?.comprendre_2_titre || '', texte: data?.comprendre_2_texte || '' },
    { titre: data?.comprendre_3_titre || '', texte: data?.comprendre_3_texte || '' }
  ],
  conclusion: data?.comprendre_conclusion || ''
},
      situations: {
        titre: data?.situations_titre || '',
        liste: (data?.situations || []).sort((a: { numero: number }, b: { numero: number }) => a.numero - b.numero)
      },
      approche: {
        titre: data?.approche_titre || '',
        intro: data?.approche_intro || '',
        detail: data?.approche_detail || ''
      },
      closing: {
        titre: data?.closing_titre || '',
        texte: data?.closing_texte || '',
        lien: data?.closing_lien || '/contact',
        texte_bouton: data?.closing_texte_bouton || ''
      },
      seo: { title: data?.seo_title || '', description: data?.seo_description || '', image: data?.seo_image || null }
    };
  } catch (error) {
    console.error('getYou error:', error);
    return { hero: { titre: '', texte: '', video: null }, Intro:{}, intro:{}, comprendre: { items: [] }, situations: { liste: [] }, approche: {}, closing: {} };
  }
}

export async function getContact() {
  try {
    const res = await fetch(`${STRAPI_URL}/api/page-contact?populate=*`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()).data;

    return {
      hero: {
        titre: data?.hero_titre || 'Parlons-en',
        baseline: data?.hero_texte || '',
        video: data?.hero_video ? {
          url: mediaUrl(data.hero_video) || '',
          alternativeText: data.hero_video.alternativeText || ''
        } : null
      },
      intro: {
        titre: data?.intro_titre || '',
        texte: data?.intro_texte || ''
      },
      closing: {
        titre: data?.closing_titre || '',
        texte: data?.closing_texte || '',
        email: data?.closing_email || 'contact@bywharf.com'
      },
      seo: { title: data?.seo_title || '', description: data?.seo_description || '', image: data?.seo_image || null }
    };
  } catch (error) {
    console.error('getContact error:', error);
    return { hero: { titre: '', baseline: '', video: null }, intro: {}, closing: {} };
  }
}

export async function getFooter() {
  
  try {
    const res = await fetch(`${STRAPI_URL}/api/footer?populate=*`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()).data;
    return {
      logo: data?.Logo ? { url: mediaUrl(data.Logo) || '', alternativeText: data.Logo.alternativeText || '', width: data.Logo.width, height: data.Logo.height } : null,
      copyright: data?.copyright || '',
      email: data?.email || '',
      telephone: data?.telephone || '',
      sections: (data?.sections || []).map((s: { titre: string; liens?: { label: string; url: string }[] }) => ({ titre: s.titre, liens: s.liens || [] }))
    };
  } catch (error) {
    console.error('getFooter error:', error);
    return { logo: null, copyright: '', email: '', telephone: '', sections: [] };
  }
}

export async function getNavigation() {
  try {
    const res = await fetch(`${STRAPI_URL}/api/navigation?populate=*`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()).data;
    return {
      logo: data?.logo ? { url: mediaUrl(data.logo) || '', alternativeText: data.logo.alternativeText || '', width: data.logo.width, height: data.logo.height } : null,
      liens: (data?.liens_menu || data?.Link || []).filter((item: { url?: string; label?: string }) => typeof item.url === 'string' && typeof item.label === 'string'),
      cta_text: data?.cta_text || 'Contact',
      cta_url: data?.cta_url || '/contact'
    };
  } catch (error) {
    console.error('getNavigation error:', error);
    return { logo: null, liens: [], cta_text: 'Contact', cta_url: '/contact' };
  }
}
export function markdownToHtml(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}