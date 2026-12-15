# 07 — Modèles Strapi (état des lieux et pistes)

Date : 15 décembre 2026 · Strapi **5.56.0** · Source : `cms/src/api/*/content-types/*/schema.json`. **Aucun modèle n'est modifié en Phase 1.** Toute évolution futur devra être testée sur une copie isolée de la base, avec procédure de migration et de retour arrière (voir `12-deploiement-rollback.md`). La base de production n'est ni consultée ni modifiée ici.

## 1. Inventaire [FV]

| Type | Nature | Brouillon/publication | Champs principaux |
|---|---|---|---|
| `projet` | Collection | oui | titre, slug (uid), type (string), vignette, hero_type, hero_media, contenu (dynamic zone), categories → `categorie-portfolio`, description_courte, seo_title, seo_description, seo_image |
| `categorie-portfolio` | Collection | non | nom, slug, ordre |
| `insight-article` | Collection | oui | title, slug, theme, format, tag, seoTitle, description, intro, takeaway, author, publicationDate, revisionDate, cta, service, sections, research, relatedProjectIds, canonicalPath |
| `site-page` | Collection | oui | nom, slug (enumeration), texts (composant), seoTitle, seoDescription |
| `page-home/we/work/you/contact` | Single types | oui | blocs de contenu spécifiques à chaque page |
| `geo-observation` | Collection | non | question, observedAt, engine, model, searchEnabled, brandInQuestion, outcome, citedUrl, evidenceReference, notes |
| `measurement-review` | Collection | non | period, audience, commercial, geo, searchConsole*, analysis, priorities |
| `commercial-opportunity` | Collection | non | reference, dates de transition, offer, stage, amount… |

Composants : `bloc/*`, `editorial/*`.

## 2. Constats [FV]

1. **Aucun type « offre ».** Les pages commerciales (`/film-corporate-paris`, `/agence-video-ia-paris`, `/agence-audiovisuelle-paris`) sont **définies dans le frontend** (`app/lib/corporate-film.ts`, `video-ia.ts`, etc.) ; seuls certains textes partagés (offres de la page `global`) sont éditables dans Strapi. [H] À vérifier page par page : quelle part du contenu est éditable sans déploiement. `site-page.slug` est une énumération fermée : pas adaptée à de nouvelles offres sans modifier le schéma.
2. **`projet` est léger** : `type` est une chaîne libre (pas d'énumération « client / propre / démonstration / recherche »), pas de client, secteur, enjeu, parti pris, dispositif, résultats en champs dédiés ; ces informations transitent éventuellement par la dynamic zone `contenu`.
3. **Relations** : seule existe `insight-article.relatedProjectIds` (article → projets, sous forme de composant texte, non relation native Strapi). Pas de relation projet ↔ offre ou projet ↔ article côté projet.
4. **Source des articles [FV]** : le site lit les articles et les textes de pages **publiés dans Strapi** via un endpoint personnalisé `/api/wharf-content` (`app/lib/cms-content.ts`, `cms/src/api/wharf-content`). Le fichier local `app/lib/insights-content.json` (8 entrées) sert à l'import initial (`app/lib/insights-import.ts`), pas à l'affichage courant ; les 30 articles du sitemap viennent donc de Strapi. Les textes des pages (`site-page`) se complètent par des valeurs par défaut de `app/lib/page-copy.json`. **Conséquence** : un article ou un texte de page publié dans Strapi est modifiable sans toucher au code, mais le sitemap échoue si cet endpoint est indisponible (voir A-03).
5. **Slug projet** présent mais non utilisé pour l'URL publique (A-02).

## 3. Pistes d'évolution [R] — à valider avant toute implémentation

### 3.1 Type de contenu « offre » (`offre-audiovisuelle`)
Champs proposés (conformes à US-SEO-007) : slug (uid), H1, seoTitle, seoDescription, introduction orientée besoin, problématiques (composant répétable), parti pris Wharf, formats et livrables, méthode, contraintes/délais/budgets (**champ facultatif, vide par défaut**), FAQ (composant), CTA (libellé + cible + contexte), image/vidéo, données Open Graph, canonical spécifique facultatif, relations : projets (many-to-many), articles (many-to-many), offres liées.
`draftAndPublish: true` : **les nouvelles offres restent en brouillon tant que le contenu n'est pas validé**.

### 3.2 Évolution de `projet`
- `typeDeProduction` : énumération (réalisation client, production propre à Wharf, démonstration de savoir-faire, recherche et expérimentation) — **empêche de présenter une démonstration comme une commande client**.
- Champs : client (+ `clientAutorise` booléen), secteur, enjeu, objectif, parti pris narratif, direction artistique, dispositif de production, format et livrables, résultats documentés (facultatif), galerie.
- Relations : offres, problématiques (`site-page`/situations YOU), articles.
- Vidéo : durée, date de mise à disposition, transcription, sous-titres, URL YouTube (facultatif).

### 3.3 Relations bidirectionnelles
Remplacer ou compléter `relatedProjectIds` par de vraies relations Strapi, pour que offres, projets et articles se relient depuis l'administration sans modifier le code (US-SEO-009).

## 4. Risques et procédure [R]
- **Compatibilité** : ajouter des champs facultatifs est rétrocompatible ; renommer ou supprimer un champ ne l'est pas. Privilégier l'ajout.
- **Migration** : sauvegarde de la base ; application sur une copie ; validation ; script de migration documenté ; retour arrière = restauration de la sauvegarde + redéploiement de la version précédente du schéma.
- **Contenu existant** : aucun contenu existant ne doit être supprimé ni écrasé (US-QA-002).

## 5. Décisions à valider
- **[D]** Confirmer que Strapi est bien la seule source éditoriale à terme (le JSON local ne servant qu'à l'import).
- **[D]** Création d'un type `offre-audiovisuelle` vs extension de `site-page`.
- **[D]** Accès à une copie de la base Strapi pour tester les migrations.
- **[D]** Liste des champs obligatoires d'une fiche réalisation (client mentionnable ou non, résultats documentés).
