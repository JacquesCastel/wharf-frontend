# 04 — Benchmark Biux (analyse structurelle)

Date de l'analyse : 15 décembre 2026. Source : `robots.txt` et sitemaps XML publics de https://www.biux.fr/ (lecture seule). **Aucun contenu, texte, visuel ou offre de Biux n'est repris.** Ce document décrit uniquement une architecture et des territoires d'intention, comme référence de couverture, conformément au brief.

Légende : **[FV]** fait vérifié · **[H]** hypothèse · **[R]** recommandation · **[D]** décision à valider.

## 1. Architecture observée [FV]

Le sitemap français de Biux contient environ 136 URL (60 pages, 50 articles, 26 projets), auxquelles s'ajoutent des sitemaps en cinq autres langues (en, de, es, it). La structure repose sur des familles de pages très cadrées :

| Famille | Exemples d'URL (structure) | Rôle SEO apparent |
|---|---|---|
| Services | `/services/…` (motion design, vidéos IA, tournage, montage, agence de production) | Pages d'offre par prestation |
| Types de film | `/types/…` (corporate, témoignage client, aftermovie, interview, portraits de collaborateurs, tutoriel…) | Pages par format |
| Objectifs | `/objectif/…` (acquisition, notoriété, visibilité, marque employeur) | Pages par besoin |
| Secteurs | `/secteur/…` (SaaS, conseil, industrie, professions réglementées) | Pages par vertical |
| Villes et vidéastes | `/ville/…`, `/videaste/…` (Paris et ~10 villes) | Pages géolocalisées |
| Preuves | `/projets/…` (26 réalisations nommées) | Portfolio détaillé |
| Éditorial | `/blog/…` (50 articles) et `/etudes/…` | Contenu d'information |
| Conversion | `/tarifs-video-b2b/` | Réponse à l'intention « prix » |

## 2. Territoires d'intention couverts par Biux et absents de Wharf [FV pour l'absence côté Wharf]

- **Pages par format** : interview, témoignage client, motion design, portraits de collaborateurs, film industriel : Wharf n'a ni page d'offre ni équivalent (articles seulement pour interview, motion design, portrait métier).
- **Pages par besoin** : marque employeur, recrutement, communication interne.
- **Tarifs/budgets** : page dédiée et articles sur le coût d'un film corporate ou d'un motion design.
- **Comparatifs de choix** : « agence ou freelance », « boîte de production », « durée idéale ».
- **Étude chiffrée** : une page d'études/statistiques.

## 3. Territoires où Wharf est déjà positionné [FV]

- Page pilier « agence audiovisuelle Paris », page « film corporate Paris », page « agence vidéo IA Paris ».
- Contenus de préparation de film (brief, plan de tournage, interview de dirigeant, storyboard motion design) plus approfondis dans leur méthode que de simples définitions.
- Une couche éditoriale non vidéo (stratégie, livre blanc, newsletter, magazine) absente du périmètre de Biux et propre à Wharf.

## 4. Ce qu'il ne faut pas reproduire [R]

1. **Les pages géolocalisées en série** (`/ville/*`, `/videaste/*`). [H] Elles ressemblent à un déploiement programmatique ; le brief demande de ne créer une page que si elle répond à une intention distincte avec un contenu réellement utile. Wharf n'a pas de présence démontrée hors Paris.
2. **La multiplication des pages par secteur** sans réalisations documentées pour chaque secteur.
3. **L'identité, les titres, les contenus et les offres** de Biux : le positionnement de Wharf est le design narratif, la réflexion stratégique et la production audiovisuelle.

## 5. Ce qui est transposable [R]

- **Une page par offre** là où l'intention est distincte (interview de dirigeant, marque employeur, motion design, film industriel), à condition que Wharf valide le contenu et dispose de preuves.
- **Une page « Budgets et modalités »** répondant à l'intention d'information avant achat, sans chiffre non validé.
- **Un portfolio plus riche** : Biux publie 26 réalisations nommées ; Wharf n'en publie que 3. [FV] C'est l'écart de preuve le plus net.
- **Le maillage offre ↔ réalisation ↔ article** : [H] structure visible dans l'arborescence, à confirmer par un audit de liens de Biux si utile.

## 6. Limites de ce benchmark

- Le benchmark est **structurel** (sitemaps). Il ne mesure ni trafic, ni positions, ni backlinks de Biux : ces données exigent un outil SEO tiers (connecteurs Ahrefs/Similarweb disponibles mais non autorisés dans cette session). Aucun volume n'est avancé.
- Le contenu des pages Biux n'a pas été lu ; leur qualité ou leur performance réelle n'est pas évaluée.
- Aucun autre concurrent n'a été analysé. [D] Étendre le benchmark à 2 ou 3 autres agences ?

## 7. Décisions à valider
- **[D]** Autoriser un outil SEO tiers (Ahrefs/Similarweb) pour obtenir volumes, positions et backlinks.
- **[D]** Étendre le benchmark à d'autres agences audiovisuelles B2B.
