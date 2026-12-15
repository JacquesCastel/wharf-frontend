# 16 — Proposition UX : lisibilité du positionnement de l'accueil (U-01)

Date : 15 décembre 2026. Le brief exige une **proposition UX avant toute modification** de l'accueil. Ce document est cette proposition ; **aucune modification n'est faite**. **[FV]** fait · **[H]** hypothèse · **[R]** recommandation · **[D]** décision.

## État actuel [FV]
- Au-dessus du texte : une ligne d'accroche (`positioning`, style « eyebrow »), puis le H1 en deux temps (`page-10` / `page-11`), puis un paragraphe de description et un lien vers WORK. La vidéo d'ambiance est en fond, l'image d'ouverture sert d'affiche.
- Sur le dépôt local de Wharf (`/Users/jacques/wharf-frontend`, branche `main`), des modifications **non commitées** fusionnent le texte de positionnement dans le H1 (`film-hero-title` / `film-hero-baseline`) et changent la date de contenu de l'accueil. **Je ne les ai ni reprises ni écrasées** ; elles ne font pas partie de cette branche **[D]** : à intégrer, retirer ou ajuster par Wharf.

## Problème [H]
Le positionnement (agence de communication B2B, narration, contenus, vidéo) et l'activité de production audiovisuelle ne sont pas formulés au même niveau : un visiteur ou un moteur lit d'abord l'accroche éditoriale, puis la production audiovisuelle seulement plus bas (cartes WE / WORK / YOU et réalisations). Aucune mesure ne confirme que cela freine la compréhension ou la conversion ; à vérifier avec Umami (taux de clic vers `/agence-audiovisuelle-paris` et `/contact` depuis l'accueil).

## Options [R]
| Option | Principe | Avantage | Risque |
|---|---|---|---|
| A. Statu quo + lien explicite | Conserver le héros ; ajouter, sous la description, un lien « Production audiovisuelle à Paris » vers le pilier | Aucun changement de marque ; maillage plus direct | Faible impact narratif |
| B. Baseline sous le H1 (piste du travail local de Wharf) | Garder un H1 narratif ; poser une ligne descriptive de l'activité juste dessous | Clarté pour lecteurs et robots, H1 inchangé | Hiérarchie visuelle à tester, deux lignes de plus au-dessus de la ligne de flottaison |
| C. Reformuler le H1 | H1 incluant « agence audiovisuelle » | Signal SEO fort | **Rupture de ton et de marque ; déconseillé sans validation créative** |

**Recommandation [R]** : B, avec A en complément, après test de lisibilité sur 5 personnes extérieures. C déconseillée.

## Critères d'acceptation
Un seul H1 ; texte lisible à 390 px sans masquer le CTA ; contraste conforme WCAG 2.2 AA sur l'image/vidéo ; lecture possible sans animation ; aucune régression des événements Umami.
