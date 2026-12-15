# 11 — Recette (plan et état de référence)

Date : 15 décembre 2026. Plan de contrôle à appliquer **avant chaque livraison** (US-QA-001/002). L'état de référence ci-dessous a été relevé sur `origin/main` (`5876ed3`) avant toute modification.

## 1. État de référence (avant modifications) [FV]

| Contrôle | Commande / méthode | Résultat de référence |
|---|---|---|
| Tests automatisés | `node --test tests/*.test.cjs` (dépendances installées) | **82 réussis / 0 échec** (22 fichiers) |
| Lint | `npm run lint` | **Échoue** : `next lint` n'existe plus avec Next 16.3.8 (A-05) |
| Build Next.js | `npm run build` | **Non exécuté en Phase 1** (le déploiement utilise `scripts/deploy-clean-release.sh`) ; à relever en Phase 2 |
| Types | `tsc` (`ignoreBuildErrors: false`) | Vérifié via le build, non exécuté |
| Statut HTTP du sitemap | `docs/seo-geo/tools/crawl-inventory.py` | 54 URL / 54 en 200 |
| Canonicals | idem | 54 / 54 cohérents |
| Pages sans title / meta / H1 unique | idem | 0 / 1 meta courte / 0 |
| Performances | PageSpeed / CrUX | **Non mesurées** (T-07) |
| Parcours mobile et bureau | Manuel | Non effectués |

## 2. Contrôles avant livraison (checklist)

**Technique**
- [ ] `node --test tests/*.test.cjs` sans échec.
- [ ] `npm run lint` fonctionnel et sans erreur nouvelle.
- [ ] `npm run build` réussit (TypeScript strict).
- [ ] Routes principales en 200 ; 404 légitimes en vrai 404 ; redirections attendues en 301 simple.
- [ ] Sitemap : uniquement des URL canoniques indexables, aucune URL en redirection ou `noindex`.
- [ ] Métadonnées (title, description, canonical, Open Graph) par page modifiée.
- [ ] Données structurées validées (syntaxe + sémantique), sans contradiction avec le contenu visible.
- [ ] Formulaire de contact : envoi test sans message réel, événements de mesure.
- [ ] Relations Strapi : fiches réalisations ↔ offres ↔ articles affichées et administrables.
- [ ] Comparaison de performances avant/après (laboratoire **et** terrain si disponible, en les distinguant).
- [ ] Parcours mobile (390 px) et bureau (1440 px) ; navigation clavier ; réduction des animations.
- [ ] Accessibilité WCAG 2.2 AA sur les composants et parcours modifiés.

**Éditorial (US-QA-002)**
- [ ] Aucun contenu existant n'a disparu involontairement (comparer l'inventaire avant/après).
- [ ] Aucun article remplacé par une version générique.
- [ ] Aucune référence client, résultat ou tarif inventé.
- [ ] Les nouvelles pages apportent une valeur distincte (pas de quasi-doublon).
- [ ] Les liens internes sont pertinents (pas de blocs automatiques sans rapport).
- [ ] Les nouvelles offres correspondent aux prestations réelles de Wharf.
- [ ] Tarifs et engagements validés par Wharf avant publication.
- [ ] Nouvelles pages en brouillon tant que non validées.

## 3. Tests automatisés à ajouter (candidats) [R]
Réutiliser le lanceur existant (`node:test`) :
- cohérence accueil / WORK (même liste de réalisations publiées) — répond à A-04 ;
- redirection 301 `documentId` → `slug` (si A-02 est validé) ;
- sitemap : aucune URL redirigée ou `noindex` ;
- canonical de chaque page du sitemap égal à son URL ;
- JSON-LD : un seul `Organization`, identifiants stables, FAQPage = contenu visible.

## 4. Régression : jeu de comparaison
Conserver `02-inventaire-urls.csv` comme référence ; relancer `tools/crawl-inventory.py` après chaque lot et comparer (URL ajoutées/supprimées, title, H1, canonical, statuts).
