# 06 — Backlog priorisé

Date : 15 décembre 2026. Priorités proposées (P0 > P1 > P2). **[FV] [H] [R] [D]** comme dans les autres documents.
Chaque ligne reprend les user stories du brief ; la colonne « État » dit ce que Phase 1 a réellement établi.

## 1. Backlog technique

| ID | Sujet | Prio | État après Phase 1 | Dépendances / décision |
|---|---|---|---|---|
| T-01 | Redirection www → apex (A-01) | P0 | **Code prêt en Phase 2** (`next.config.mjs`, 301 sur l'hôte `www`) ; actif seulement après déploiement | Validation de déploiement ; à terme, redirection Nginx possible en complément |
| T-02 | `npm run lint` fonctionnel (A-05) | P0 | **Fait en Phase 2** (`eslint .`, 0 erreur, 44 avertissements de dette existante) | Compatibilité ESLint / Next 16 |
| T-03 | Script `npm test` (A-06) | P2 | **Fait en Phase 2** (`node --test tests/*.test.cjs`, 82/82) | — |
| T-04 | Slugs `/work/<slug>` + redirection (A-02) | P1 | **Code prêt en Phase 2** (aucun changement de modèle Strapi) ; actif après déploiement | Slug stable côté Strapi ; voir `12-deploiement-rollback.md` §T-04 |
| T-05 | Stratégie de cache / revalidation (A-03) | P1 | Constat vérifié ; impact à mesurer | Webhook Strapi, mesures de perf |
| T-06 | Livraison vidéo : cache long, repli obsolète (A-08) | P1 | **Repli corrigé en Phase 2** ; cache long des `/uploads/*` **à décider** (serveur) | **[D]** Nginx/Strapi uploads |
| T-07 | Mesure Core Web Vitals (labo + terrain) | P0 | **Non fait** | **[D]** accès CrUX / Search Console / PageSpeed |
| T-08 | Comparaison rendu HTML initial vs JS | P1 | **Fait en Phase 2** : aucune différence de contenu indexable (voir `01-audit-technique.md` §3 bis) | Inspection d'URL Googlebot en complément **[D]** |
| T-09 | Crawl des liens internes cassés | P1 | **Fait en Phase 2** : 106 cibles internes testées sur 54 pages, 0 cassée (`tools/check-links.py`) | — |
| T-10 | Vérification FAQPage vs contenu visible (A-09) | P2 | **Fait** : 10 questions / 10 réponses visibles, aucune divergence (voir `01-audit-technique.md` A-09) ; aucune modification de code | — |
| T-11 | Métadonnées mineures (A-10) | P2 | Constat vérifié | Validation éditoriale |
| T-12 | Fichier `page.tsx` racine (A-07) | P2 | **Vérifié** : fichiers orphelins (aucun import, aucune route, SEO nul) ; suppression recommandée, **non faite** | **[D]** validation de suppression |

## 2. Backlog éditorial

| ID | Sujet | Prio | État | Dépendance |
|---|---|---|---|---|
| E-01 | Auditer `/agence-audiovisuelle-paris` (pilier) : contenu, vocabulaire, liens vers les offres | P0 | **Fait** : `13-audit-pages-commerciales.md` | — |
| E-02 | Auditer `/film-corporate-paris` et `/agence-video-ia-paris` | P0 | **Fait** : `13-audit-pages-commerciales.md` | — |
| E-03 | Offre « Interview vidéo de dirigeant » (brouillon) | P1 | **Brief rédigé** (`14-briefs-offres.md`) ; non saisie | Validation Wharf |
| E-04 | Offre « Film marque employeur » (brouillon) | P1 | **Brief rédigé** ; non saisie | Validation Wharf |
| E-05 | Offre « Motion design B2B » (brouillon) | P1 | **Brief rédigé** ; non saisie | Validation Wharf |
| E-06 | Offre « Production vidéo industrielle » | P1 cond. | Non créée | Réalisation réelle |
| E-07 | Page « Budgets et modalités » | P1 | Non créée | **[D]** politique tarifaire |
| E-08 | Audit des 30 articles (Conserver/Enrichir/Actualiser/Fusionner/Repositionner) | P1 | **Première passe automatique faite** (`15-audit-articles.md`/`.csv`) ; classement éditorial non fait | **[D]** export Search Console, relecture |
| E-09 | Enrichir le portfolio (3 réalisations publiées) | P0 | À faire | Accord clients, vidéos, résultats documentés |
| E-10 | Articles backlog US-SEO-012 : coût, choix d'agence, budget, agence vs freelance, délais, journée de tournage, mesure d'efficacité, internalisation | P1 | **Aucun n'existe** [FV] ; ne pas recréer un équivalent | Validation, sources |
| E-11 | P2 : témoignage client, série vidéo, communication interne, changement, portrait collaborateur | P2 | À étudier | Données d'intention |

## 3. Backlog Strapi / produit

| ID | Sujet | Prio | État |
|---|---|---|---|
| S-01 | Modèle « page offre » réutilisable (US-SEO-007) | P1 | **Schéma écrit et testé en instance jetable (Phase 3)**, non déployé ; rendu frontend à faire (Phase 4) |
| S-02 | Type de réalisation (client / propre / démonstration / recherche) | P0 | **Champ `typeDeProduction` ajouté (Phase 3)**, non déployé, non encore consommé par le frontend |
| S-03 | Champs fiche réalisation (secteur, enjeu, parti pris, dispositif, résultats…) | P0 | **Champs ajoutés (Phase 3)**, non déployés ; saisie après accord client |
| S-04 | Relations projet ↔ offres ↔ problématiques ↔ articles | P1 | Relations offre → projets/articles/offres liées **ajoutées** (unidirectionnelles) ; `relatedProjectIds` conservé |
| S-05 | Données vidéo (durée, date, transcription, sous-titres) | P1 | À définir |

Voir `07-modeles-strapi.md`.

## 4. Backlog UX / mesure / GEO

| ID | Sujet | Prio | État |
|---|---|---|---|
| U-01 | Lisibilité du positionnement de l'accueil | P1 | **Proposition rédigée** (`16-proposition-ux-accueil.md`) ; en attente de validation, accueil non modifié |
| U-02 | Parcours article → offre → réalisation → contact | P1 | Analyse à faire (`08-strategie-maillage.md`) |
| U-03 | Accessibilité WCAG 2.2 AA des composants modifiés | P1 | Par composant |
| D-01 | Baseline GEO adaptée aux requêtes de découverte du brief | P0 | **8 requêtes ajoutées à `GEO_BASELINE.md` (Phase 5)** ; aucun test réalisé |
| D-02 | Export Search Console 28 j / 90 j | P0 | **[D]** accès à fournir |
| D-03 | Événements de mesure | P2 | **Déjà couverts** pour les 4 principaux (voir `10-instrumentation.md`) |
| G-01 | Cohérence de l'entité Wharf (adresse, zone, profils) | P1 | **Paris déclaré (localité + zone) en Phase 4** ; adresse complète, LocalBusiness et profil YouTube non faits **[D]** |
| G-02 | `llms.txt` | P2 | **Fait sur la branche, non déployé** (`app/llms.txt/route.ts`) ; effet incertain **[H]**, à mesurer |

## 5. Séquencement proposé (sous réserve de validation)

1. **Phase 2 (fondations)** : T-01, T-02, T-07, T-08, T-09, T-04, T-06, T-05.
2. **Phase 3 (architecture et offres)** : S-02, S-03, S-01, S-04, E-09, puis E-01 à E-05 en brouillon.
3. **Phase 4 (éditorial, GEO, vidéo)** : E-08, E-10, maillage, G-01, structured data, vidéos.
4. **Phase 5 (UX, mesure, recette)** : U-01 à U-03, D-01 à D-03, recette, déploiement.

**Écart avec le brief** : le Lot 4 (portfolio) est P0 mais placé en Phase 3 ; je propose de démarrer S-02/S-03 dès la fin de la Phase 2.
