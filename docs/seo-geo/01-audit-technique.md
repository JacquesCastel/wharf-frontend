# 01 — Audit technique (Phase 1 — diagnostic)

Date : 15 décembre 2026 · Base analysée : `origin/main` au commit `5876ed3` (version en production) · Site : https://bywharf.com

Légende : **[FV]** fait vérifié · **[H]** hypothèse · **[R]** recommandation · **[D]** décision nécessitant validation.
Aucune modification fonctionnelle n'a été faite. Tout le contenu de ce document provient de requêtes HTTP publiques en lecture seule et de la lecture du code.

## 1. Versions et architecture [FV]

| Élément | Valeur | Source |
|---|---|---|
| Next.js | `^16.3.8` (installé : 16.3.8), App Router, `output: 'standalone'` | `package.json`, `next.config.mjs` |
| React | `^18` | `package.json` |
| Node | `>=24.22.1 <25` (`.nvmrc` 24.22.1) | `package.json`, `.nvmrc` |
| Strapi | 5.56.0, dossier `cms/` | `cms/package.json` |
| Serveur | VPS Nginx 1.24 / Ubuntu, déploiement SSH sur push `main` | en-têtes HTTP, `.github/workflows/deploy.yml` |
| Authentification | next-auth 4.24 (espace client), `proxy.ts` | `package.json`, `proxy.ts` |
| Mesure | Umami 3.4.0 auto-hébergé, consentement | `docs/MESURE_WHARF.md` |
| Tests | 22 fichiers `tests/*.test.cjs` (node:test) | `tests/` |

**Point critique de déploiement [FV]** : tout push sur `main` déclenche la mise en production. Aucun merge ni push vers `main` ne sera fait sans validation explicite.

## 2. Ce qui fonctionne déjà [FV]

- 54 URL au sitemap, toutes en HTTP 200, toutes canoniques, toutes avec title, meta description (sauf cas ci-dessous), H1 unique et canonical cohérent. Aucune page orpheline (voir `02-inventaire-urls.csv`).
- Les 3 routes signalées comme non confirmées au pré-audit sont accessibles et indexables : `/film-corporate-paris`, `/agence-video-ia-paris`, `/insights/video-b2b` (HTTP 200, canonical sur `https://bywharf.com/…`, `index, follow`, présentes au sitemap).
- Les URL inexistantes renvoient un vrai 404 ; `/slug/` redirige en 308 vers `/slug`.
- HTTP redirige vers HTTPS ; HSTS actif (`max-age=31536000`).
- Espaces privés (`/admin`, `/sommaire`, `/projets`, `/clients`, `/prospection`, `/login`…) en `X-Robots-Tag: noindex, nofollow` (`next.config.mjs`).
- `robots.txt` : `Allow: /`, `Disallow: /api/ /mesure/`, `Content-Signal: search=yes, ai-input=yes, ai-train=no`, sitemap déclaré. Page de politique `/utilisation-des-contenus` et `/.well-known/tdmrep.json`.
- Données structurées centralisées (`app/lib/structured-data.ts`), identifiants stables (`/#organization`, `/#website`), types observés : Organization, WebSite, WebPage, Service, BreadcrumbList, CollectionPage, FAQPage (pages commerciales).
- Contenu essentiel présent dans le HTML initial (H1, canonical, JSON-LD) : le rendu est côté serveur. **Limite** : le rendu après exécution JavaScript n'a pas été comparé (voir §5).
- Suite de tests : **82 tests sur 82 passent** sur `origin/main` une fois les dépendances disponibles.
- Mesure d'audience, Search Console (propriété validée), collections `geo-observation` et `measurement-review` déjà en place (`docs/MESURE_WHARF.md`).

## 3. Constats et recommandations

### A-01 — Pas de redirection entre `www.bywharf.com` et `bywharf.com` — **P0**
- **Problème [FV]** : les deux hôtes répondent 200 avec le même contenu. HTTP→HTTPS redirige bien, mais `www`→apex non.
- **Preuve** : `curl -I https://www.bywharf.com/` → 200 (sans redirection) ; `https://bywharf.com/` → 200. Le canonical de chaque page pointe vers l'apex.
- **Impact [H]** : le canonical neutralise l'essentiel du risque, mais les liens externes, le crawl et les signaux peuvent se répartir sur deux hôtes ; Google peut choisir un autre canonical.
- **Solution [R]** : redirection 301 `www` → apex au niveau Nginx.
- **Fichiers** : configuration Nginx du serveur (**hors dépôt**, hors périmètre autorisé).
- **Dépendances** : accès ou action de la personne qui gère le serveur.
- **Risques** : boucle de redirection si le certificat TLS ou l'autre règle est mal ordonné.
- **Critères d'acceptation** : `https://www.bywharf.com/<chemin>` → 301 vers `https://bywharf.com/<chemin>` (une seule étape) ; `www` absent du sitemap.
- **[D]** Le brief interdit d'intervenir sur le serveur : à valider et à réaliser côté Wharf, ou à autoriser explicitement.

### A-02 — URL des réalisations basées sur le `documentId` Strapi — **P1**
- **Problème [FV]** : les 3 réalisations sont à `/work/d3n2ackc10ow3w8i3hd4yt0o`, etc. Le modèle `projet` possède pourtant un champ `slug` (uid).
- **Preuve** : `sitemap.ts` (`/work/${project.documentId}`), `app/lib/projects.ts`, `cms/src/api/projet/…/schema.json`.
- **Impact [H]** : URL non descriptives (mauvais signal pour les utilisateurs, les partages, la citation par les moteurs génératifs).
- **Solution [R]** : adopter `/work/<slug>` avec **redirection 301** des anciennes URL (`documentId` → `slug`), canonical mis à jour, sitemap et liens internes alignés.
- **Fichiers** : `app/work/[id]/page.tsx`, `app/lib/projects.ts`, `app/sitemap.ts`, composants de liens vers les projets, `tests/portfolio.test.cjs`.
- **Dépendances** : slugs renseignés et uniques dans Strapi ; décision sur la migration.
- **Risques** : liens externes ou LinkedIn déjà diffusés vers les anciennes URL (d'où les 301) ; rupture si deux projets partagent un slug.
- **Critères** : anciennes URL → 301 unique vers la nouvelle ; aucune chaîne ; sitemap = nouvelles URL uniquement.
- **[D]** Migrer maintenant (seulement 3 URL, risque minimal) ou conserver ?

### A-03 — Aucune mise en cache applicative, sitemap dynamique — **P1**
- **Problème [FV]** : tous les appels Strapi utilisent `cache: 'no-store'` ; `sitemap.ts` est en `force-dynamic` ; la page d'accueil est servie avec `Cache-Control: private, no-cache, no-store`.
- **Preuve** : `app/lib/strapi.ts`, `app/lib/projects.ts`, `app/lib/cms-content.ts`, `app/sitemap.ts` ; en-têtes HTTP.
- **Impact [H]** : chaque requête sollicite Strapi. Mesuré ce jour (une mesure, laboratoire, non représentative) : TTFB 0,24 s (accueil), 0,27 s (`/work`), 0,33 s (page pilier). Acceptable aujourd'hui, mais sensible à une lenteur ou une panne du CMS. Si Strapi est indisponible, le sitemap lève une erreur volontairement (`Cannot generate a complete sitemap`), ce qui protège de l'indexation d'un sitemap incomplet mais renvoie une erreur aux crawlers.
- **Solution [R]** : étudier une revalidation par durée ou par tag (`revalidate`, invalidation à la publication Strapi) pour les pages publiques ; conserver `no-store` pour les espaces privés.
- **Fichiers** : `app/lib/strapi.ts`, `projects.ts`, `cms-content.ts`, `app/sitemap.ts`, hooks/webhooks Strapi.
- **Dépendances** : webhook de publication Strapi → revalidation ; tests de fraîcheur du contenu.
- **Risques** : contenu périmé si l'invalidation échoue ; régression sur l'incohérence accueil/WORK (voir A-04).
- **Critères** : TTFB p75 mesuré avant/après ; contenu publié visible en moins de N minutes (N à fixer par Wharf).

### A-04 — Incohérence accueil / WORK signalée au pré-audit — **non reproduite**
- **Fait [FV]** : accueil et `/work` utilisent la même fonction (`getPublishedProjects()`, `status: 'published'`) et affichent aujourd'hui les mêmes 3 réalisations (`d3n2…`, `j0pk…`, `rk7g…`).
- **Hypothèse [H]** : l'écart observé au pré-audit vient d'un changement de publication Strapi entre deux dates de consultation (le cache n'est pas en cause : tout est en `no-store`). Non démontrable sans l'historique de publication de Strapi.
- **Action** : aucune correction nécessaire. À ré-examiner si l'écart réapparaît ; un test de cohérence accueil/WORK peut être ajouté (voir `11-recette.md`).
- **Détail** : la page d'accueil affiche une version « compacte » (`<WorkPortfolio compact />`) ; `/work` pagine par 6 (`PORTFOLIO_PAGE_SIZE`).

### A-05 — `npm run lint` ne fonctionne pas — **P0 (qualité de livraison)**
- **Problème [FV]** : `npm run lint` exécute `next lint` ; avec Next 16.3.8 la commande échoue : `Invalid project directory provided, no such directory: …/lint`. De plus `eslint-config-next` est en `14.2.33` alors que Next est en `16.3.8`.
- **Impact** : le contrôle de lint exigé par US-QA-001 ne s'exécute pas.
- **Solution [R]** : remplacer par l'ESLint CLI avec la configuration adaptée à Next 16, après vérification de la compatibilité ESLint 8 / React 18.
- **Fichiers** : `package.json`, `.eslintrc.json`, éventuel `eslint.config.mjs`.
- **Risques** : le lint peut révéler des erreurs préexistantes (à traiter sans modification de comportement).
- **Critères** : `npm run lint` s'exécute et renvoie un statut exploitable.

### A-06 — Pas de script `npm test` — **P2**
- **Fait [FV]** : les tests se lancent avec `node --test tests/*.test.cjs` (utilisé par `scripts/deploy-clean-release.sh`), sans script dans `package.json`. Les tests exigent `typescript` installé.
- **Solution [R]** : ajouter `"test": "node --test tests/*.test.cjs"`.

### A-07 — Fichier `page.tsx` isolé à la racine du dépôt — **P2**
- **Fait [FV]** : `page.tsx` (≈4 Ko, octobre 2025) est versionné à la racine, hors de `app/`.
- **Hypothèse [H]** : reliquat de l'ancienne version. Ne pas supprimer sans vérifier qu'aucun import ne le référence.
- **Vérifié le 2026-12-15 (T-12) [FV]** :
  - `page.tsx` (racine) est une ancienne page d'accueil (hero vidéo, H1 « Combler l'écart… », URL `wp-content/.../vidintro.mp4` qui renvoie 404). Présent depuis le premier commit ; **aucun import** ne le référence (recherche dans `app/`, `tests/`, `scripts/`, configs). Hors de `app/`, donc **jamais routé** : il n'apparaît pas dans la liste des routes du build.
  - Même cas pour `app/providers/page(2).tsx` (ancienne maquette d'accueil) : le nom n'est pas `page.tsx`, Next.js ne le route pas ; `/providers` renvoie 404 en production ; aucun import.
  - Les deux sont **ignorés par ESLint** (`.eslintrc.json`) mais **inclus dans `tsc`** (`**/*.tsx`).
  - **Impact SEO : nul** (aucune URL servie, rien d'indexé). Coût : confusion pour les développeurs et une URL morte dans le dépôt.
  - **[R]** Supprimer les deux fichiers et retirer leurs lignes d'`ignorePatterns` ; rollback par `git revert`.
  - **Fait le 2026-12-15 après accord de Wharf [D]** : les deux fichiers sont supprimés et leurs entrées retirées d'`.eslintrc.json`. **Effet de bord [FV]** : le motif `page.tsx` ignorait *tous* les `page.tsx` du dépôt (syntaxe gitignore) ; les pages de `app/` sont désormais linté·es (+13 avertissements de dette existante, 0 erreur : 57 au total). Build, 90/90 tests et `tsc` OK ; `/providers` reste 404.

### A-08 — Vidéo d'accueil et valeur de repli obsolète — **P1 (performance)**
- **Fait [FV]** : la vidéo hero d'accueil (`admin.bywharf.com/uploads/vidintro_….mp4`) pèse **6,96 Mo**, avec `Cache-Control: max-age=0` (pas de cache durable) et `preload="metadata"`.
- **Fait [FV]** : `app/page.tsx` contient une URL de repli `https://bywharf.com/wp-content/uploads/2025/10/vidintro.mp4` qui renvoie **404**. Elle n'est utilisée que si la vidéo du CMS est absente.
- **Hypothèse [H]** : l'impact sur le LCP dépend de ce qui est le plus grand élément visible (poster/image ou vidéo) ; à mesurer avec PageSpeed Insights/CrUX.
- **Solution [R]** : en-têtes de cache longs pour `/uploads/*` (côté Nginx/Strapi), vérification du poster, suppression ou correction du repli.
- **Phase 2 (T-06) [FV]** : (1) le repli 404 est supprimé : sans vidéo dans le CMS, le héros affiche l'image d'ouverture seule, sans balise `<video>` ni bouton Lecture/Pause (test ajouté). (2) Vérifié en production : la vidéo supporte les requêtes par plage (206), l'image d'ouverture est servie optimisée (AVIF, ~34 Ko pour 1920 px) ; `preload="metadata"` est conservé. Le fichier `app/providers/page(2).tsx` cite aussi l'URL morte mais n'est pas une route.
- **Reste [D]** : le cache long de `/uploads/*` se règle côté serveur (Strapi ou Nginx), hors de ce dépôt ; voir `12-deploiement-rollback.md` §T-06.
- **Contrainte du brief** : ne pas dégrader la qualité audiovisuelle ; l'optimisation doit porter sur la livraison (cache, encodage), pas sur la suppression de la vidéo.

### A-09 — FAQPage sur les pages commerciales — **P2 (vérification)**
- **Fait [FV]** : `/film-corporate-paris` et `/agence-video-ia-paris` émettent un `FAQPage` JSON-LD.
- **Vérifié le 2026-12-15 (T-10) [FV]** : sur la production, les 10 questions (5 par page) sont visibles dans la page, et les 10 réponses aussi (comparaison phrase par phrase). Seule la réponse « prix » de `/film-corporate-paris` n'est pas contiguë dans le DOM : un tableau de formats s'intercale entre ses paragraphes ; chaque phrase du JSON-LD est bien visible. Cause structurelle écartée : le JSON-LD et l'affichage viennent de la même fonction (`corporateFilmFaq`, `videoIaFaq`) et du même texte Strapi. Les réponses sont dans des `<details>` repliés ; **[H]** Google les traite comme du contenu visible (à re-vérifier dans sa documentation).
- **Hypothèse [H]** : Google a restreint les résultats enrichis FAQ à quelques sites institutionnels ; le balisage ne produira probablement pas d'affichage enrichi, mais il reste valide. À re-vérifier dans la documentation Google actuelle.
- **Exigence** : les questions/réponses du JSON-LD doivent correspondre exactement au contenu visible (à contrôler en Phase 4).

### A-10 — Métadonnées mineures — **P2**
- `/insights/marque-employeur` : meta description courte (68 caractères). **[FV]**
- `/insights/communication-corporate/communication-interne-ce-qui-change-ce-qui-reste-a-decider` : title de 73 caractères (risque de troncature). **[FV]**
- Le sitemap fournit `changeFrequency` et `priority` : ignorés par Google, sans effet négatif. `/accessibilite` n'a pas de `lastModified`. **[FV]**

### A-11 — Retrait d'une fausse alerte
Les H1 « La parole nous engage », « Parlons de votre projet », « Agence audiovisuelle à Paris — production vidéo B2B » sont **corrects** : l'absence d'espace constatée à l'extraction provenait de balises `<br/>`. Aucune anomalie.

## 3 bis. Rendu HTML initial vs rendu JavaScript (T-08, Phase 2)

Méthode **[FV]** : pour chaque page, HTML brut (`fetch`) comparé au DOM après exécution du JavaScript (iframe, Chromium du navigateur intégré, attente 2,5 s) : titre, meta description, canonical, robots, H1, nombre de H2, types JSON-LD, liens, images, mots visibles (hors script/style). Pages : `/`, `/work`, `/work/<documentId>` (IA), `/agence-audiovisuelle-paris`, `/film-corporate-paris`, `/agence-video-ia-paris`, `/insights`, `/insights/video-b2b`, `/we`, `/you`, `/contact`, `/utilisation-des-contenus`.

Résultat **[FV]** :
- Titre, meta description, canonical, robots, H1 (un seul), nombre de H2, types JSON-LD, liens (href), images : **identiques** dans le HTML initial et après JavaScript, sur toutes les pages.
- Le JavaScript n'ajoute qu'environ 29 mots, toujours les mêmes : la notice de mesure d'audience (Umami) et un contrôle d'accessibilité. Aucun contenu éditorial, aucun lien ni donnée structurée n'est généré côté client.
- **Conclusion** : le contenu indexable est entièrement dans le HTML servi ; l'exploration sans JavaScript (et par les robots d'IA qui n'exécutent pas le JS) voit les mêmes pages. Aucune correction nécessaire.
- Constat annexe **[FV]** : `/work/production-ia` renvoie 404 en production aujourd'hui (la route par slug n'est pas déployée, cf. T-04). C'est attendu avant déploiement ; l'URL `documentId` répond normalement.
- Limites **[H]** : rendu Googlebot non reproduit (pas d'outil d'inspection d'URL) ; états interactifs (filtres du portfolio, formulaire) non testés.

## 4. Indexabilité et exploration (US-SEO-002) — synthèse

| Contrôle | Résultat | Statut |
|---|---|---|
| robots.txt | Présent, cohérent, sitemap déclaré | OK [FV] |
| Sitemap | 54 URL, tout en 200, canoniques, domaine apex | OK [FV] |
| noindex / X-Robots-Tag | Aucun sur les URL du sitemap ; présent sur les espaces privés | OK [FV] |
| Soft 404 | URL inexistante → vrai 404 | OK [FV] |
| Slash final | 308 vers la version sans slash | OK [FV] |
| HTTP → HTTPS | Redirigé | OK [FV] |
| www / apex | Deux hôtes en 200, canonical vers apex | **A-01** |
| Chaînes/boucles de redirection | Non détectées sur les variantes testées ; un crawl complet des liens internes est à faire (liens sortants non vérifiés un à un) | Partiel |
| Paramètres d'URL | Pagination WORK en liens HTML, variantes de type en `noindex, follow` (doc existante) ; non re-crawlé | À vérifier |

## 5. Ce que cet audit ne couvre pas encore

- **Rendu après JavaScript** : comparé en Phase 2 (T-08, voir §3 bis). Limite : 9 pages clés, navigateur Chromium intégré, pas le rendu de Googlebot.
- **Core Web Vitals** : aucune donnée terrain (CrUX/Search Console) ni mesure Lighthouse/PageSpeed en laboratoire n'a été produite. Seul le TTFB a été relevé. **[D]** Autoriser PageSpeed Insights/CrUX et fournir l'export Search Console.
- **Liens internes sortants** : vérifiés en Phase 2 (T-09) : 106 cibles, 0 cassée. Liens externes non testés.
- **Données de production Strapi** (brouillons, historique de publication) : aucun accès.
- **Configuration Nginx** : non consultée.

## 6. Écarts avec le brief et corrections au pré-audit

| Hypothèse du pré-audit / brief | Constat |
|---|---|
| 3 routes « inaccessibles » à vérifier | Accessibles (200), indexables, dans le sitemap |
| Incohérence accueil/WORK | Non reproduite, même source de données |
| Mesure à mettre en place | Déjà en place (Umami, Search Console, collections GEO) |
| Structured data à auditer/centraliser | Déjà centralisées ; audit sémantique à poursuivre (Phase 4) |
| Politique IA à définir | Déjà décidée et publiée (`ai-train=no`, TDMRep) — **ne pas modifier sans décision de Wharf** |
