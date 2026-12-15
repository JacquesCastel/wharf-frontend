# Changelog

## 2026-12-15 — T-12 : fichiers `page.tsx` orphelins supprimés

Supprimé : `page.tsx` (racine) et `app/providers/page(2).tsx` (anciennes maquettes d'accueil, sans import ni route, `/providers` → 404, impact SEO nul), après accord de Wharf. Modifié : `.eslintrc.json`, `01-audit-technique.md` (A-07), `06-backlog-user-stories.md`.
- Effet de bord : le motif `page.tsx` d'`ignorePatterns` excluait tous les `page.tsx` du lint ; retiré, les pages de `app/` sont linté·es (57 avertissements, 0 erreur). Build, 90/90 tests, `tsc` OK. Rollback : `git revert`.

## 2026-12-15 — T-10 : FAQPage vs contenu visible

Modifié : `01-audit-technique.md` (A-09), `06-backlog-user-stories.md`. Aucun code modifié.
- Comparaison de la production (2 pages, 10 questions) : questions et réponses du JSON-LD toutes présentes dans le contenu visible. Le JSON-LD et l'affichage partagent la même source, donc pas de dérive possible sans changement de code.

## 2026-12-15 — G-02 : `llms.txt` (non déployé)

Ajouté : `app/llms.txt/route.ts`, `app/lib/llms.ts`, `tests/llms.test.cjs`. Modifié : `09-strategie-geo.md`, `06-backlog-user-stories.md`.
- Route dynamique (`/llms.txt`, format llmstxt.org) : présentation de Wharf, pages d'offres, projets et articles **publiés** (liens absolus + description courte), politique d'utilisation des contenus, sitemap. Si Strapi est indisponible, repli sur le socle statique (réponse 200).
- Aucun contenu de page dupliqué, aucune version markdown. La politique IA (`ai-train=no`) n'est pas modifiée ; le fichier renvoie vers `/utilisation-des-contenus`.
- Vérifié : 90/90 tests, `tsc` et lint sans erreur, build réussi, serveur local sur données de production (43 liens, brouillons absents). **[H]** effet SEO/GEO inconnu.

## 2026-12-15 — Phase 5 (recette, GEO, déploiement) — rien de déployé

Modifié : `docs/GEO_BASELINE.md` (8 requêtes de découverte ajoutées, toutes « non testées ») ; `11-recette.md` §5 ; `12-deploiement-rollback.md` (dossier de mise en production) ; ajouté : `16-proposition-ux-accueil.md`.
- **Recette** : build réussi, 88/88 tests, `tsc` et lint sans erreur ; serveur local sur données de production : redirection `www`, redirection `documentId` → slug, canonical, sitemap (54 URL) et JSON-LD vérifiés.
- **U-01** : proposition UX rédigée, **aucune modification de l'accueil** ; les changements locaux non commités de Wharf n'ont pas été touchés.
- **D-01** : requêtes ajoutées à la baseline ; aucun test de visibilité réalisé.
- **Non fait** : Core Web Vitals (T-07), recette manuelle (mobile, clavier, accessibilité), envoi réel du formulaire, déploiement et fusion dans `main`.

## 2026-12-15 — Phase 4 (suite) : G-01 Paris

`app/lib/structured-data.ts` : l'Organization déclare `address` (Paris, FR) et `areaServed` Paris + France ; test ajouté. Pas d'adresse postale complète ni de LocalBusiness. Détail et rollback dans `15-audit-articles.md`.

## 2026-12-15 — Phase 4 (éditorial et maillage, partie sans décision préalable)

Modifié : `app/agence-video-ia-paris/page.tsx`, `app/film-corporate-paris/page.tsx`, tests associés. Ajouté : `15-audit-articles.md`, `15-audit-articles.csv`.
- **Maillage** : la page IA affiche maintenant des lectures contextuelles (mécanisme existant `contextReadings`) et renvoie vers le pilier et la page corporate ; la page corporate renvoie vers le pilier et la page IA. Aucun texte éditorial modifié ; liens ajoutés en code, aucune URL changée. 87/87 tests, `tsc` et lint sans erreur.
- **Correction d'une erreur de Phase 3** : le bloc « À lire sur le blog » est le pied de page du site (trois derniers articles), pas un bloc propre aux pages commerciales ; `13-audit-pages-commerciales.md` §2.2 est corrigé. Les 53 liens entrants de trois articles viennent de ce pied de page.
- **E-08** : première passe automatique sur les 30 articles (métadonnées, liens) ; le classement éditorial n'est **pas** fait (lecture et données Search Console requises).
- **Non fait, en attente** : G-01 (entité : Paris, adresse, profils) et E-10 (articles du brief) dépendent de décisions de Wharf ; route de rendu des offres, relations inverses et ajout des offres au sitemap attendent la validation du contenu des offres.
- Rollback : `git revert`.

## 2026-12-15 — Phase 3 (architecture et offres, rien de publié ni déployé)

Ajouté : `cms/src/api/offre-audiovisuelle/`, `cms/src/components/offre/` ; modifié : `cms/src/api/projet/content-types/projet/schema.json` (10 champs facultatifs, ajouts seuls). Documents : `13-audit-pages-commerciales.md`, `14-briefs-offres.md`, sections « Phase 3 » de `07` et `12`.
- **E-01/E-02** : audit des trois pages commerciales ; constat principal : le pilier annonce six formats dont quatre sans page de destination.
- **S-01..S-04** : nouveau type `offre-audiovisuelle` (brouillon par défaut) et champs de fiche réalisation, testés dans une instance Strapi 5.56.0 jetable (démarrage, tables, colonnes nullables, 403 public). Aucune donnée de production consultée.
- **E-03..E-06** : briefs uniquement, aucun texte publiable, aucune référence, aucun tarif.
- **Non fait** : saisie des offres, route frontend de rendu, relations inverses, E-07 (budgets), E-09 (enrichissement du portfolio, dépend des clients), mise à jour de la page pilier.
- Rollback : `git revert` ; côté Strapi voir `12-deploiement-rollback.md`.

## 2026-12-15 — Phase 2 (fondations, lot sans décision préalable)

Modifié : `package.json` (scripts `lint`, `test`), `.eslintrc.json` ; ajouté : `docs/seo-geo/tools/check-links.py`.
- **T-02** `npm run lint` : `next lint` n'existe plus sous Next 16 → `eslint .`. Les règles `no-explicit-any`, `no-unused-vars`, `no-unescaped-entities` passent en avertissement (dette existante, non corrigée) ; `cms/`, `public/` et fichiers parasites ignorés. Résultat : 0 erreur, 44 avertissements. Aucune dépendance ajoutée.
- **T-03** `npm test` ajouté : 82/82 réussis.
- **T-09** 106 cibles internes (pages, assets, images optimisées) sur les 54 URL du sitemap : 0 cassée. Limite : liens externes non testés.
- **T-01** Redirection 301 `www.bywharf.com/*` → `https://bywharf.com/*` ajoutée dans `next.config.mjs` (`redirects()`), avec test (83/83). Nginx non modifié. **[H]** Elle suppose que Nginx transmet l'en-tête `Host` d'origine (c'est déjà le cas du HSTS scopé par hôte) ; à vérifier après déploiement avec `curl -sI https://www.bywharf.com/`. Rollback : retirer le bloc `redirects()`.
- **T-04** URL des réalisations par slug : `/work/<slug>` devient l'URL canonique (page, canonical, JSON-LD, sitemap, maillage interne, navigation précédent/suivant). Une ancienne URL `/work/<documentId>` est redirigée de façon permanente (308, équivalent d'un 301 pour Google) vers le slug. Slugs déjà présents en production pour les 3 réalisations (`production-ia`, `un-film-commence-par-des-decisions`, `au-cafe-du-commerce`) : **aucune migration de données ni modification Strapi**. Les identifiants de mesure (`film_play`) restent basés sur le `documentId` pour garder la continuité des données Umami. 85/85 tests, `tsc` sans erreur.
- **T-08** Rendu JS comparé au HTML brut sur 12 pages : métadonnées, H1, JSON-LD et liens identiques ; seul ajout client = notice Umami (~29 mots). Détail dans `01-audit-technique.md` §3 bis. `/work/production-ia` en 404 en production tant que T-04 n'est pas déployé.
- **T-06** Vidéo d'accueil : suppression de l'URL de repli qui renvoyait 404 (`app/page.tsx`, `FilmHero.tsx`), tests ajoutés (87/87). Cache long des uploads : non fait, côté serveur (voir `12-deploiement-rollback.md`). Rollback : `git revert`.
- **Non fait, dépend d'une décision** : T-05, T-07 (accès CrUX/Search Console).
- Aucun contenu, modèle Strapi, déploiement ni merge.

# CHANGELOG — Programme SEO / GEO

## 2026-12-15 — Phase 1 : diagnostic (aucune modification fonctionnelle)

Branche : `feature/seo-geo-phase1` (depuis `origin/main` @ `5876ed3`).

### Ajouté (documentation uniquement)
- `docs/seo-geo/01-audit-technique.md` — audit technique, constats A-01 à A-11.
- `docs/seo-geo/02-inventaire-urls.csv` — inventaire des 54 URL du sitemap (statut, title, meta, H1, canonical, robots, JSON-LD, liens entrants/sortants, problèmes).
- `docs/seo-geo/03-cartographie-semantique.csv` — 4 familles d'intention, pages actuelles, cannibalisation, création nécessaire. Aucun volume de recherche (données non disponibles).
- `docs/seo-geo/04-benchmark-biux.md` — benchmark structurel (sitemaps publics), sans reprise de contenu.
- `docs/seo-geo/05-architecture-cible.md`, `06-backlog-user-stories.md`, `07-modeles-strapi.md`, `08-strategie-maillage.md`, `09-strategie-geo.md`, `10-instrumentation.md`, `11-recette.md`, `12-deploiement-rollback.md`.
- `docs/seo-geo/tools/crawl-inventory.py` — script de crawl en lecture seule (bibliothèque standard), pour régénérer l'inventaire.

### Non modifié
Code applicatif, modèles Strapi, contenus, configuration serveur, politique robots/IA. Aucun commit sur `main`, aucun push, aucun déploiement.

### Corrections de pré-audit
- Les 3 routes signalées comme non confirmées sont accessibles (HTTP 200, indexables).
- L'incohérence accueil/WORK n'est pas reproduite (même source de données).
- Une fausse alerte sur des H1 (balises `<br/>`) a été retirée.

### Limites
Performances terrain (CrUX/Search Console), rendu après JavaScript, liens internes cassés, configuration Nginx et données de production Strapi non examinés.
