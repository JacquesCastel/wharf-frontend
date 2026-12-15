# 15 — Audit des 30 articles (E-08, première passe automatique)

Date : 15 décembre 2026 · Données : `02-inventaire-urls.csv` (HTML de production) → `15-audit-articles.csv` (30 lignes). **[FV]** fait vérifié · **[H]** hypothèse · **[R]** recommandation · **[D]** décision à valider.

## Ce que cette passe établit — et ce qu'elle ne peut pas établir

**Mesuré [FV]** : longueur du titre et de la méta-description, liens entrants/sortants internes, thème, offre la plus proche. **Non mesuré** : qualité éditoriale (lecture), performance (impressions, clics, positions : aucune donnée Search Console fournie **[D]**), actualité des faits. Le brief demande de classer chaque article (Conserver / Enrichir / Actualiser / Fusionner / Repositionner) : **ce classement n'est pas fait**, car il exige la lecture des textes et les données de recherche. La colonne `action_editoriale` est volontairement renseignée « À décider ».

## Répartition [FV]
Content B2B 10 · Vidéo B2B 8 · Communication corporate 8 · Marque employeur 4.

## Signaux automatiques [FV]
| Article | Signal |
|---|---|
| `communication-interne-ce-qui-change-ce-qui-reste-a-decider` | titre 73 caractères (>60), description >155, 5 liens entrants |
| `livre-blanc-b2b-valeur-au-dela-brochure` | description >155, 3 liens entrants |
| `recit-entreprise-adapter-publics-garder-coherence` | description >155 |
| `ia-communication-b2b-montrer-le-reel` | description <130, 4 liens entrants |
| `fiction-corporate-faire-comprendre-enjeu` | 4 liens entrants |
| `construire-sommaire-livre-blanc-question-client` | 4 liens entrants |
| `preparer-interview-dirigeant-video` | 5 liens entrants (article clé pour l'offre E-03) |
| `ai-overviews-impact-statistiques-seo` | 5 liens entrants |

Les trois articles à 53 liens entrants sont les **trois derniers publiés**, repris par le pied de page de tout le site : ce chiffre ne mesure pas leur importance (voir `13-audit-pages-commerciales.md` §2.2). Le plafond « organique » observé se situe entre 3 et 12 liens.

## Constats [FV] / [H]
1. **Articles à relier à une offre.** Les articles `preparer-interview-dirigeant-video`, `tribune-dirigeant-…`, les quatre articles marque employeur et les deux articles motion design correspondent aux offres E-03, E-04, E-05 **qui n'existent pas encore** : leur maillage vers une offre sera à brancher après publication des brouillons.
2. **Articles faiblement liés [H]** : les articles livre blanc / sommaire / fiction n'ont ni offre commerciale ni réalisation naturelle ; ils restent portés par le thème et la page `/insights`.
3. **Gabarit** : titres et descriptions sont dans l'ensemble dans les limites (29/30 titres ≤ 60 caractères ; 26/30 descriptions entre 130 et 155 caractères). Le correctif de métadonnées relève du contenu Strapi, avec validation éditoriale (T-11).
4. **Chevauchement possible [H]** : deux articles sur le livre blanc et deux sur le magazine d'entreprise, deux sur le motion design : candidats à une revue « fusion ou différenciation » **après lecture**, pas avant.

## Backlog éditorial US-SEO-012 (E-10) [FV]
Aucun des articles listés au brief (coût d'une vidéo, choix d'agence, budget, agence vs freelance, délais, journée de tournage, mesure d'efficacité, internalisation) n'existe. **Non rédigés dans cette phase** : ils exigent des sources, un cadrage de coûts et la validation de Wharf (règle : pas de tarif non validé, pas de chiffre inventé). Le contenu doit rester distinct des articles existants (voir briefs `14-briefs-offres.md`).

## Décisions nécessaires [D]
1. Export Search Console (requêtes, pages, 12 mois) pour classer les articles sur la performance.
2. Qui relit les articles et selon quels critères (actualité, ton, exactitude) ?
3. Politique de mise à jour : date de révision visible, historique, et qui valide.

## Entité Wharf (G-01) — décision prise : déclarer Paris
Décision de Wharf (15 décembre 2026) : déclarer Paris. **Appliqué** dans `organizationSchema()` : `address` = Paris, FR (localité et pays seulement) et `areaServed` = Paris puis France. **Volontairement non fait** : adresse postale complète et type `LocalBusiness` (l'adresse sur la page corporate est une domiciliation ; la publier en données structurées reste à décider **[D]**), profils supplémentaires (YouTube…). Le JSON-LD des pages Service déclarait déjà Paris. Vérification après déploiement : test de résultats enrichis ou lecture du JSON-LD de `/`. Rollback : `git revert`.
