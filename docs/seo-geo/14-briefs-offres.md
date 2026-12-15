# 14 — Briefs des offres à créer en brouillon (E-03, E-04, E-05, E-06)

Date : 15 décembre 2026. Ces briefs **ne sont pas des textes publiables** : ils cadrent ce que Wharf doit valider avant toute rédaction. Aucune référence client, aucun chiffre, aucun tarif n'est avancé. Les offres seront saisies dans Strapi (type `offre-audiovisuelle`, voir `07-modeles-strapi.md`) en **brouillon**. **[FV]** fait vérifié · **[H]** hypothèse · **[R]** recommandation · **[D]** décision à valider.

## Cadre commun

- **Pas de duplication** : les articles existants restent la source de profondeur ; l'offre répond à « que vous livrez-vous, comment, pour quel besoin », l'article à « comment préparer ».
- **Structure** (champs du modèle) : introduction orientée besoin → problématiques → parti pris Wharf → formats et livrables → méthode → contraintes, délais, budgets (champ facultatif, vide par défaut) → FAQ → CTA vers `/contact?parcours=<…>`.
- **Preuves** : seulement des réalisations publiées de Wharf ; sinon un « cas type » explicitement étiqueté, comme sur `/film-corporate-paris`.
- **Maillage entrant** : depuis le pilier `/agence-audiovisuelle-paris` (bloc « Quel film pour quel enjeu ? »), les articles listés ci-dessous et les ancres de `/you` ; **à ne brancher qu'après publication**.
- **Mesure** : les parcours de contact et événements Umami existants s'appliquent sans développement (voir `10-instrumentation.md`).

## E-03 — Interview vidéo de dirigeant (`interview-video-dirigeant`) — P1

| Point | Contenu |
|---|---|
| Intention [H] | Dirigeant ou direction de la communication qui veut une prise de parole filmée crédible (visibilité, conviction, relation clients). |
| Existant [FV] | Article `/insights/video-b2b/preparer-interview-dirigeant-video` ; article `/insights/communication-corporate/tribune-dirigeant-conviction-prise-parole` ; section `/you#dirigeants`. |
| À valider par Wharf [D] | Livrables réels (durée, déclinaisons courtes, sous-titres), lieu de tournage, rôle du dirigeant dans l'écriture, délais habituels, ce qui est inclus. |
| Preuve disponible | À confirmer : aucune réalisation publiée n'est identifiée comme interview de dirigeant **[FV]** ; ne rien présenter comme tel sans accord. |
| Risque | Promettre des délais ou formats non tenus ; nommer un client sans autorisation. |

## E-04 — Film marque employeur (`film-marque-employeur`) — P1

| Point | Contenu |
|---|---|
| Intention [H] | RH et communication interne : montrer le travail réel pour attirer et intégrer. |
| Existant [FV] | Articles `/insights/marque-employeur/marque-employeur-montrer-au-dela-valeurs`, `…/preparer-portrait-metier-situations-travail`, `…/onboarding-contenus-integration-nouveaux-salaries`, `…/livret-accueil-construire-trame-nouveaux-salaries` ; section `/you#recrutement`. |
| À valider par Wharf [D] | Formats proposés (film unique, série de portraits), implication des salariés et cadre de consentement, droits d'image, diffusion. |
| Preuve disponible | À confirmer ; mêmes réserves que E-03. |
| Risque | Données personnelles de salariés filmés : prévoir la mention du cadre de consentement uniquement si Wharf le pratique. |

## E-05 — Motion design B2B (`motion-design-b2b`) — P1

| Point | Contenu |
|---|---|
| Intention [H] | Expliquer un produit, un processus ou une offre complexe par l'animation. |
| Existant [FV] | Articles `/insights/video-b2b/motion-design-b2b-quand-animation-utile` et `…/motion-design-b2b-preparer-storyboard` (déjà liés depuis le pilier). |
| À valider par Wharf [D] | Types d'animation réellement produits, chaîne (script, storyboard, animation, son), outils éventuels à nommer ou non, délais. |
| Preuve disponible | À confirmer. L'offre ne doit pas reprendre le contenu des articles : elle les référence. |

## E-06 — Production vidéo industrielle — P1 conditionnelle

**Ne pas créer** tant qu'aucune réalisation industrielle réelle n'est publiable **[D]**. Le brief interdit de fabriquer des références ; la page corporate contient déjà un « Cas type — Industrie » qui reste étiqueté comme scénario.

## Ordre de mise en œuvre proposé [R]
1. Wharf répond aux points « À valider » et fournit les éléments de preuve autorisés.
2. Saisie en brouillon dans Strapi (aucun déploiement de code nécessaire pour le contenu).
3. Relecture, puis seulement ensuite : route frontend de rendu des offres (Phase 4), maillage depuis le pilier, ajout au sitemap.
