# 08 — Stratégie de maillage interne

Date : 15 décembre 2026. **[FV] [H] [R] [D]** comme dans les autres documents. Données : crawl du HTML initial (`02-inventaire-urls.csv`). Aucune modification de lien en Phase 1.

## 1. État mesuré [FV]

- **Navigation globale** : chaque page reçoit 53 liens entrants, dont l'essentiel vient du menu et du pied de page (accueil, pages institutionnelles, pages commerciales, archives de thèmes, plusieurs articles mis en avant). Le nombre brut de liens entrants **surestime donc la visibilité de ces pages** : c'est un maillage de navigation, pas un maillage contextuel.
- **Liens entrants des articles hors navigation** : de 3 à 12 liens. Les moins reliés : *Livre blanc B2B : quelle valeur…* (3), *Construire le sommaire d'un livre blanc…* (4), *Fiction corporate…* (4), *IA et communication B2B…* (4), *Tribune de dirigeant…* (6), *Rapport d'activité…* (6).
- **Liens entrants des 3 réalisations** : 6 à 8 chacune.
- **Aucune URL orpheline** du sitemap.
- Les pages commerciales ont 23 à 27 liens internes sortants ; les articles 25 à 29 (dont beaucoup viennent du gabarit global).

**Limite [H]** : le compte exclut le contexte éditorial (blocs « à lire aussi », CTA d'article) car le crawl ne distingue pas les liens du gabarit de ceux du contenu. Une analyse DOM zone par zone (nav / main / footer) est à faire en Phase 4.

## 2. Existant documenté [FV]
Le maillage offre ↔ articles et les ancres finales par offre existent déjà (`docs/SEO_GEO_OPTIMIZATION.md`, composants `ContextLinks`, `ReadingLinks`, `ProjectLinks`, `Offers`). Un champ `relatedProjectIds` permet article → réalisation. Cette base est conservée.

## 3. Rupture de parcours identifiées [H]
| Parcours | Constat | Reco |
|---|---|---|
| Article → offre | Existe (ancre finale par offre) | Vérifier que l'offre ciblée est la bonne ; aujourd'hui seules 3 offres vidéo ont une page |
| Offre → réalisation | Dépend du code des pages ; pas de relation éditable | Relations Strapi (S-04) |
| Réalisation → contact | Fiche projet avec lien contact | Vérifier le CTA contextualisé |
| Problématique client (YOU) → offre | Liens sur la page `/you` vers les offres vidéo | Étendre aux futures offres |
| Accueil → contact | Existe | Hors périmètre sans proposition UX |

## 4. Principes [R]
1. **Utilité avant volume** : un lien doit aider le lecteur à avancer. Aucun bloc automatique de liens sans rapport avec le contenu.
2. **Chaîne cible** (exemple du brief) : article « Comment réussir une interview de dirigeant ? » → offre interview de dirigeant → réalisation pertinente → page pilier agence audiovisuelle → contact contextualisé.
3. **Ancres descriptives**, variées, non sur-optimisées.
4. **Un article = au plus une offre principale** + 1 à 3 liens complémentaires réellement liés.
5. **Les offres relient** leurs réalisations et articles par relations Strapi, administrables sans code.

## 5. Plan de travail
| Étape | Phase | Prérequis |
|---|---|---|
| Analyse DOM zone par zone du maillage actuel | Phase 4 | — |
| Matrice article → offre cible (30 articles) | Phase 4, avec l'audit éditorial | Audit E-08 |
| Relations Strapi offres/projets/articles | Phase 3 | S-01, S-04 |
| Liens vers les nouvelles offres | Dès publication validée | Contenus validés |

## 6. Décisions à valider
- **[D]** Périmètre : nouveaux blocs « à lire aussi » ou seulement liens dans le corps du texte ?
- **[D]** Réalisations « mises en avant » par offre : choix éditorial de Wharf.
