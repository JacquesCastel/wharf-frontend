# 13 — Audit des trois pages commerciales (E-01, E-02)

Date : 15 décembre 2026 · Source : HTML servi en production par `https://bywharf.com` (plan des titres, liens du bloc `<main>`, mots visibles hors en-tête/pied). **[FV]** fait vérifié · **[H]** hypothèse · **[R]** recommandation · **[D]** décision à valider. Aucun contenu n'est modifié par ce document.

## 1. Vue d'ensemble [FV]

| Page | H1 | Mots (hors gabarit) | Liens vers réalisations | Liens vers le contact | Liens vers articles |
|---|---|---|---|---|---|
| `/agence-audiovisuelle-paris` (pilier) | Agence audiovisuelle à Paris — production vidéo B2B | ~1 200 | 3 fiches + `/work#realisations` | 3 (`?parcours=video`) + mailto | 3 articles « vidéo B2B » dans le corps |
| `/film-corporate-paris` | Production de films corporate à Paris : rendre votre entreprise concrète | ~1 750 | 2 fiches + `/work#realisations` | 2 + mailto | 1 article dans le corps |
| `/agence-video-ia-paris` | Agence vidéo IA à Paris : donner forme à votre récit | ~1 130 | 1 fiche (démonstration) | 2 (`?parcours=creation-ia`) + mailto | aucun dans le corps (corrigé en Phase 4) |

Les trois pages ont un H1 unique, un plan H2/H3 cohérent, un appel à l'action vers le formulaire avec parcours dédié, des FAQ visibles, et des données structurées (Service, FAQPage, BreadcrumbList : voir `01-audit-technique.md`).

## 2. Constats

### 2.1 Le pilier présente six formats sans page de destination — **P0 (architecture)** [FV]
Le bloc « Quel film pour quel enjeu ? » de `/agence-audiovisuelle-paris` liste six formats : films corporate et de marque, interviews et prises de parole dirigeantes, portraits métiers et collaborateurs, séries vidéo et formats courts, motion design et films pédagogiques, création IA et productions hybrides. **Seuls deux ont une page dédiée** (corporate, IA). Les autres renvoient vers des ancres de `/you` (`#dirigeants`, `#recrutement`, `#film`) ou vers des articles.
- **Impact [H]** : pour des requêtes comme « interview vidéo dirigeant » ou « film marque employeur », aucune page commerciale ne peut être la réponse principale ; les articles et les ancres de `/you` portent seuls l'intention.
- **Solution [R]** : pages d'offre E-03 (interview dirigeant), E-04 (marque employeur), E-05 (motion design), créées en **brouillon** à partir du modèle `offre-audiovisuelle` (voir `07-modeles-strapi.md`) ; la page pilier ne les relie qu'une fois validées et publiées.
- **Dépendances** : validation du contenu par Wharf ; réalisations réelles pour illustrer. **Risque** : annoncer un format sans preuve ; mitigation : la page expose la méthode, pas de références inventées.

### 2.2 Les trois pages ne proposent pas toutes des lectures contextuelles — **P1** [FV]
Le bloc « À lire sur le blog Wharf » de bas de page est le **pied de page du site** : il affiche les trois derniers articles publiés sur toutes les pages (ce qui explique 53 liens entrants pour ces trois articles dans `02-inventaire-urls.csv`). Il n'est donc pas un maillage contextuel. Dans le corps des pages : le pilier relie 3 articles, la page corporate 1 article, **la page IA aucun**.
- **Correction (Phase 4)** : une première version de cet audit (Phase 3) décrivait ce bloc comme propre aux trois pages ; l'erreur est corrigée ici.
- **Solution [R]** : lectures contextuelles via `contextReadings` ; **appliqué en Phase 4 sur la page IA** (voir `CHANGELOG.md`).

### 2.3 Maillage entre offres inégal — **P1** [FV]
- Le pilier renvoie vers corporate et IA ; corporate renvoie vers le pilier mais **pas vers la page IA dans son corps** ; la page IA renvoie vers corporate mais pas explicitement vers le pilier (le pied de page l'assure globalement).
- **Solution [R]** : chaque offre renvoie au pilier et aux offres voisines en contexte.

### 2.4 Preuves : peu de réalisations publiées — **P0** [FV]
Seules 3 réalisations sont publiées. `/film-corporate-paris` les complète par deux « Cas type » (scénarios illustratifs, étiquetés comme tels) ; ils ne doivent jamais être présentés comme des références clients.
- **Solution [R]** : cf. E-09 (enrichir le portfolio) ; conserver l'étiquette « Cas type » tant qu'aucune réalisation correspondante n'est publiée. **[D]** Wharf : quelles réalisations réelles, avec quel accord client, peuvent être ajoutées.

### 2.5 Budgets : FAQ sans cadrage chiffré — **P1** [FV]
Les FAQ traitent budget et délais sans chiffres, ce qui est cohérent avec la règle du brief (pas de tarif non validé). **[D]** politique pour la page « Budgets et modalités » (E-07) : fourchettes, facteurs de coût seuls, ou rien.

### 2.6 Points conformes [FV]
- Parcours de contact segmentés (`?parcours=video`, `?parcours=creation-ia`) déjà branchés.
- Mentions explicites sur l'IA (« Des images imaginées, un usage explicite »).
- Adresse mentionnée sur la page corporate (« agence domiciliée à Paris »).

## 3. Écarts avec la cible

| Offre cible (brief) | État | Action |
|---|---|---|
| Agence audiovisuelle à Paris (pilier) | Existe | Conserver ; relier aux nouvelles offres une fois publiées |
| Film corporate | Existe | Conserver ; ajouter le renvoi vers l'offre IA et les offres voisines |
| Vidéo IA | Existe | Conserver ; renvoi vers le pilier et un article IA |
| Interview de dirigeant | **Absente** | E-03, brouillon |
| Film marque employeur | **Absente** | E-04, brouillon |
| Motion design B2B | **Absente** (3 articles existent) | E-05, brouillon ; ne pas dupliquer les articles |
| Production vidéo industrielle | **Absente** | E-06, **seulement si une réalisation réelle existe** |
| Budgets et modalités | **Absente** | E-07, après **[D]** |

## 4. Critères d'acceptation (pour la mise en œuvre)
- Aucune page existante n'est supprimée ni renommée ; leurs URL restent inchangées.
- Les nouvelles offres restent en brouillon tant que Wharf n'a pas validé le texte.
- Aucune référence client, tarif ou chiffre non fourni et validé par Wharf.
