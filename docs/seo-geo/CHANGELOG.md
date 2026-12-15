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
