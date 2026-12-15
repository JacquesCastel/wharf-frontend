# 05 — Architecture cible (proposition à valider)

Date : 15 décembre 2026. **[FV]** fait vérifié · **[H]** hypothèse · **[R]** recommandation · **[D]** décision à valider.

Principe du brief : l'arborescence est **fonctionnelle**, pas une prescription d'URL. Les URL existantes sont conservées ; on ne crée une page que pour une intention distincte avec un contenu réellement utile.

## 1. Existant → cible

| Nœud fonctionnel cible | Réalité actuelle [FV] | Écart | Reco [R] |
|---|---|---|---|
| Accueil | `/` — « Révéler ce qui existe déjà » | Positionnement vidéo B2B à lisibiliser (US-UX-001) | Proposition UX avant toute modification ; un WIP local non commité y travaille déjà (voir §4) |
| Production audiovisuelle (pilier) | `/agence-audiovisuelle-paris` | Page pilier existante ; à auditer (contenu, maillage vers les offres) | **Conserver l'URL**, la consolider comme hub des offres |
| Film corporate et institutionnel | `/film-corporate-paris` | Existe. « Institutionnel » : intention distincte ou synonyme à trancher | Conserver ; analyser les SERP avant tout dédoublement |
| Production vidéo IA | `/agence-video-ia-paris` | Existe | Conserver |
| Interview de dirigeant | Article seulement (`/insights/video-b2b/preparer-interview-dirigeant-video`) | **Offre absente** | Créer une page d'offre (P1), en brouillon jusqu'à validation |
| Film marque employeur | Archive thème + 2 articles | **Offre absente** | Créer une page d'offre (P1), brouillon |
| Motion design | 2 articles | **Offre absente** | Créer une page d'offre (P1), brouillon |
| Film industriel | Rien | **Offre et preuves absentes** | P1 seulement si Wharf a des réalisations industrielles réelles |
| Témoignage client / Série vidéo | Rien (article « cas client » écrit) | Absent | P2, à étudier |
| Budgets et modalités | Rien | **Absent** ; sujet à forte intention | P1 ; **aucun chiffre sans validation de Wharf** |
| WORK | `/work` + `/work/<documentId>` ; 3 réalisations | Portfolio mince ; URL non descriptives (A-02) | Enrichir (Lot 4) ; migrer vers slugs avec 301 [D] |
| YOU (besoins et enjeux) | `/you` (ancres : transformation, recrutement, dirigeants, film, réseaux) | Une seule page ; ancres plutôt que pages | Garder ; relier aux offres |
| INSIGHTS | 4 thèmes, 2 formats, 30 articles | Riche ; maillage vers offres/preuves partiel | Auditer (Lot 5), maillage contextuel |
| Agence | `/agence`, `/we`, `/manifeste` | Existe | Conserver |
| Contact | `/contact` | Existe | CTA contextualisés (Lot 8) |

## 2. Pages à créer (candidates, aucune n'est créée en Phase 1)

| Page candidate | Intention | Condition de création | Priorité |
|---|---|---|---|
| Interview vidéo de dirigeant | Format + besoin dirigeant | Contenu et références validés par Wharf | P1 |
| Film marque employeur | Besoin recrutement/RH | Idem ; réalisation de preuve réelle recommandée | P1 |
| Motion design B2B | Format | Idem | P1 |
| Production vidéo industrielle | Format sectoriel | Réalisation industrielle documentée | P1 conditionnelle |
| Budget de production audiovisuelle | Information avant achat | Fourchettes ou méthode validées ; sinon page méthode « facteurs de coût » sans montants | P1 |
| Témoignage client, série vidéo, communication interne, conduite du changement, portrait de collaborateur | Divers | Après P1 et données d'intention | P2 |

**À ne pas créer [R]** : pages par ville, par secteur ou par « vidéaste » en série (voir `04-benchmark-biux.md` §4) ; pages pour « vidéo de recrutement » ou « communication dirigeant » séparées des offres marque employeur/interview (cannibalisation).

## 3. Règles de cohérence

1. **Une intention = une page.** Les termes voisins (agence vidéo Paris / agence audiovisuelle Paris / société de production) restent dans la page pilier.
2. **Les articles ne concurrencent pas les offres.** Un article « comment préparer une interview de dirigeant » alimente l'offre ; il ne la remplace pas.
3. **Aucune page publiée sans validation éditoriale.** Les nouvelles pages restent en brouillon (Strapi `draftAndPublish`).
4. **Conserver les URL existantes** ; toute migration (A-02) s'accompagne de 301 et d'une mise à jour du sitemap.

## 4. Point d'attention hors périmètre immédiat

Le dépôt local `main` contient un travail non commité (accueil : le positionnement est fusionné dans le H1 de l'accueil, avec CSS associée). Il touche directement le sujet lisibilité du positionnement (US-UX-001). **Non repris ici, non écrasé.** [D] À rattacher ou non à ce chantier.

## 5. Décisions à valider
- **[D]** Migration des URL de réalisations vers slugs + 301.
- **[D]** « Film institutionnel » : page distincte ou contenu intégré au film corporate ?
- **[D]** Création du film industriel et du témoignage client : références réelles disponibles ?
- **[D]** Politique pour les budgets : fourchettes publiées, méthode de calcul, ou rien.
