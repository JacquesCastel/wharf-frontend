# Gestion du contenu Wharf — 5 octobre 2026

## Page audiovisuelle à Paris — 18 octobre 2026

La page `/agence-audiovisuelle-paris` présente les formats, la méthode, les films publiés, la préparation du brief et les questions de budget et de calendrier. Ses textes, ses liens de navigation et son titre/description SEO se modifient dans **Pages du site → Textes communs / global**, blocs **VIDÉO À PARIS**. Les repères commencent par `video-paris-`. Les réalisations et les guides restent issus des collections publiées existantes. L'adresse est présentée comme une domiciliation, sans promesse de studio ou d'accueil sur place.

La page possède sa canonique, un fil d'Ariane et un Service relié à l'identité Wharf. Elle est ajoutée au sitemap et au périmètre de mesure soumis au choix de l'utilisateur. L'accueil, WORK et le footer y renvoient ; `/work#video` reste disponible.

`cms/scripts/add-audiovisual-paris.cjs` ajoute uniquement les blocs manquants à partir de `cms/src/data/audiovisual-paris-texts.json`. Il sauvegarde l'état publié, refuse de republier des modifications en brouillon préexistantes et conserve les blocs déjà présents. Il s'exécute dans le projet Strapi avec le chemin du fichier de textes et un chemin de sauvegarde privée neuf.

CMS : https://admin.bywharf.com/admin. Se connecter avec le compte existant puis ouvrir **Content Manager / Gestionnaire de contenu**.

| Où | Ce qui est modifiable |
| --- | --- |
| Articles du blog | Les 8 articles importés, les nouveaux brouillons, sections, paragraphes, listes, tableaux, sources, dates éditoriales et SEO. |
| Pages du site | Home, WE, WORK, YOU, Contact, INSIGHTS et les textes communs : titres, introductions, offres, prestations, situations, boutons et textes du footer. |
| Portfolio — Réalisations | Les projets, leurs catégories, médias, séries d’images et de vidéos et blocs éditoriaux. |
| Portfolio — Catégories | Les catégories des filtres : Stratégie, Contenus éditoriaux, Films & vidéos, Création IA. |
| Médiathèque / Media Library | Les images, vidéos et fichiers. Les anciens uploads restent au même emplacement. |
| Médias — Accueil | La vidéo d’accueil et les images des trois entrées WE, WORK et YOU. |
| Adresse de contact | L’adresse email utilisée par le formulaire. |
| Navigation / Footer | Le logo, les liens de navigation et le copyright. |

## Modifier une page

Ouvrir **Pages du site**, choisir la page, déplier **Textes de la page** puis le bloc repéré par son texte actuel. Modifier **Contenu affiché**, enregistrer et **Publier**. Les titres répartis sur deux lignes conservent leurs fragments pour préserver la composition. Les listes de prestations utilisent une ligne par élément. Les textes sont échappés : du code HTML saisi dans le CMS n’est pas exécuté. Le nom du bloc et ses repères sont conservés pour éviter une rupture du rendu.

Les champs Titre SEO et Description SEO de la page alimentent son HTML et son balisage. Le site lit le contenu publié à chaque requête ; aucun commit ni déploiement n’est nécessaire pour modifier un texte ou publier un article. Les trois anciens modèles WE, WORK et YOU sont conservés pour préserver les données mais masqués du gestionnaire afin d’éviter d’éditer des champs inutilisés.

## Rédiger un article

Créer une entrée **Articles du blog**. Renseigner le titre, le thème, le format, l’adresse, l’introduction, le résumé/description SEO et les sections. Une section peut comporter des paragraphes, une liste, un tableau et une source datée. Un tableau comporte des en-têtes et des lignes avec le même nombre de cellules. Enregistrer un brouillon avant publication. La signature actuelle reste **Wharf** ; aucun profil humain n’est inventé.

La date éditoriale de publication conserve la date d’origine des articles importés. La date de révision est mise à jour lors d’une modification éditoriale, et non par une simple nouvelle compilation. Les dates futures et les données éditoriales invalides sont refusées à la publication. Les études/observations exigent une méthode, un périmètre et des limites. Le thème et le slug sont verrouillés après la première publication pour préserver les URLs ; préparer une redirection avant toute évolution de structure.

Dépublier retire l’article du site, des listes, du footer, de l’image de partage et du sitemap. Une panne du CMS produit une erreur explicite : les anciennes copies JSON ne sont pas réintroduites silencieusement.

## Publication automatique

La cadence mardi/jeudi à 9 h Europe/Paris et le calendrier validé restent inchangés. Lire les articles actuels dans `https://admin.bywharf.com/api/wharf-content`. Préparer un seul article JSON au contrat `InsightArticle` de `app/lib/insights.ts`, vérifier les sources et déposer le fichier dans un répertoire privé du serveur via l’accès SSH déjà configuré.

Depuis `/var/www/wharf-strapi`, lancer :

```sh
NODE_ENV=production /opt/wharf-node22/current/bin/node scripts/publish-insight.cjs /root/wharf-maintenance/insights/article.json
```

Le script refuse de remplacer un article différent, est réutilisable après une interruption et compare la version publiée au fichier fourni. Vérifier ensuite l’URL réelle, le canonical, BlogPosting, INSIGHTS, les liens et le sitemap avant notification. Les publications de contenu ne nécessitent plus de commit/push ni de déploiement GitHub. Le build, les tests et GitHub Actions restent requis pour les modifications du code.

Aucun nouvel accès API ni mot de passe n’est créé. Les données privées des clients sont exclues de `/api/wharf-content`. Les routes REST ordinaires des nouveaux modèles restent protégées. Les tests qui publient/dépublient des copies de contenu ne sont exécutés que dans la copie privée de test, jamais en production.

## Exploitation et code

Strapi 5.56.0 ; Node LTS 22 dédié sous `/opt/wharf-node22/current` (22.23.4 depuis le 23 octobre 2026). Le frontend et PM2 utilisent Node LTS 24 (24.22.1). Voir `docs/NODE_RUNTIME_WHARF.md`. Strapi reste en production sous PM2, lié à `127.0.0.1:1337` derrière le proxy HTTPS ; Vite/HMR n’est pas exposé. La base réelle et les uploads restent dans `/var/www/wharf-strapi/.tmp/data.db` et `/var/www/wharf-strapi/public/uploads`.

Les ajouts/modifications du CMS sont versionnés dans `cms/`. Ce dossier contient une couche à appliquer au projet Strapi existant, pas un remplacement des contrôleurs, services, politiques ou lifecycles clients. `cms/scripts/import-editorial.cjs` importe les archives initiales sans écraser un contenu existant modifié. `cms/scripts/configure-editorial.cjs` configure les libellés et dispositions d’édition. `cms/scripts/test-editorial.cjs` refuse de fonctionner hors de la copie de test désignée.

Sauvegardes privées du code, de PM2 et de SQLite dans `/root/wharf-maintenance/strapi-cms-20261005/`. Le déploiement du CMS utilise la base fraîche de production, jamais la copie de test. Les versions précédentes des dépendances et du build sont conservées pour un retour arrière.

## Classer et présenter les réalisations — 6 octobre 2026

Dans **Portfolio — Réalisations**, choisir une ou plusieurs **Catégories du portfolio**. Les catégories sont distinctes du champ libre **Format / type de réalisation**, qui sert à préciser la nature du projet. Par exemple, une série de films générés par IA peut être classée à la fois dans **Films & vidéos** et **Création IA** ; une série d’images peut être classée dans **Création IA**. Les filtres apparaissent sur WORK dès qu’une réalisation publiée utilise la catégorie. Les références non classées restent dans « Toutes ». Les anciennes URLs filtrées par `type` restent utilisables.

Dans **Portfolio — Catégories**, ajouter une catégorie ou ajuster son nom et son ordre d’affichage. Conserver son adresse après utilisation pour préserver les liens de filtre. Les catégories vides ne sont pas affichées sur le site ; les pages filtrées sont en `noindex,follow` pour éviter de multiplier les variantes de WORK.

Pour créer une série, ajouter dans **Présentation de la réalisation** le bloc **Série d’images et de vidéos**. Renseigner son titre et le nombre de colonnes (1 à 3). Ajouter des éléments **Image ou vidéo**, puis choisir un fichier image/vidéo dans la médiathèque OU un lien YouTube/Vimeo. Pour chaque élément, renseigner éventuellement un titre, une légende et une affiche pour une vidéo. Réordonner les éléments dans Strapi. Le site conserve leur ordre, les proportions des images, les contrôles des vidéos et passe sur une colonne sur mobile. Les vidéos ne démarrent pas automatiquement.

Pour une démonstration IA en avant-vente, expliquer ce statut dans un bloc texte : ne pas présenter le test comme une commande ou une campagne diffusée. Aucun nouveau projet ni résultat client n’est créé par cette mise à jour.

Enregistrer puis **Publier** pour afficher les changements. Les blocs image, vidéo, galerie, texte et citation existants sont conservés. Les fichiers vidéos du bloc `VideoBloc` sont lus depuis le champ `video` réel du CMS ; les médias des blocs et des séries sont chargés explicitement avec leurs sous-composants.

La configuration des catégories et du formulaire est idempotente : depuis le projet Strapi, exécuter `NODE_ENV=production /opt/wharf-node22/current/bin/node scripts/configure-portfolio.cjs`. Ce script crée seulement les catégories initiales manquantes et leur permission de lecture publique ; il ne modifie ni ne republie les fiches projets existantes.

Avant de compiler le CMS après ajout de modèles, générer les types avec `node node_modules/@strapi/strapi/bin/strapi.js ts:generate-types`, puis compiler avec TypeScript. Les essais de création/publication de séries sont exécutés uniquement dans une copie SQLite privée ; aucune fiche fictive n’est publiée sur le site.

## Résumé et SEO des réalisations — 6 octobre 2026

Dans **Portfolio — Réalisations**, quatre champs facultatifs complètent chaque fiche :

| Champ | Utilisation sur le site |
| --- | --- |
| Résumé du projet | Présentation visible sur la fiche et les cartes du portfolio ; description de la réalisation dans les données structurées. Il peut préciser le contexte, l’objectif, la démarche et les livrables. |
| Titre SEO (facultatif) | Titre HTML, Open Graph et Twitter. Saisir le titre complet souhaité. Le H1 reste le champ **Titre**. Si vide, le titre est « Titre de la réalisation — Portfolio \| Wharf ». |
| Méta-description (facultative) | Description HTML et des partages. Si vide, le résumé du projet est utilisé, puis la présentation existante du film d’autopromotion ou une description générique. |
| Image de partage (facultative) | Visuel Open Graph et Twitter, distinct de la vignette et du média d’ouverture. Si vide, la vignette reste utilisée. |

Enregistrer puis **Publier** : les modifications sont lues sans nouveau déploiement. Les nouveaux champs sont laissés vides sur les fiches existantes ; aucune réalisation n’est réécrite ou republiée automatiquement. Les URLs et le titre visible restent inchangés. Le résumé peut également compléter la description du balisage vidéo d’ouverture lorsque sa source, son affiche et sa date d’upload sont disponibles.

Le contexte utile à la visibilité dans les moteurs et leurs réponses IA se rédige dans **Résumé du projet** et **Présentation de la réalisation**. Aucun champ GEO caché n’est ajouté. Pour les médias, utiliser le texte alternatif de la médiathèque et les titres/légendes des séries.


## Contenus portfolio et création IA — 8 octobre 2026

Les deux fiches disposent de résumés, de titres SEO et de méta-descriptions distinctes du corps du texte. Les neuf images IA comportent des textes alternatifs et des légendes. La galerie est présentée comme une série à une colonne pour afficher les légendes sans modifier l’ordre des médias. Les films et les adresses des fiches sont conservés.

Le résumé apparaît aussi dans le contenu lorsque le titre est placé sur le média d’ouverture. Le balisage vidéo existant peut alors utiliser ce résumé, avec l’affiche, le fichier et la date d’upload du média disponibles dans Strapi. Cette date décrit l’upload du fichier ; elle ne renseigne pas l’année de production du film.

Dans **Pages du site → Textes communs / global**, les blocs **CRÉATION IA — section**, **question**, **réponse** et **lien vers la réalisation** pilotent les compléments de l’offre IA sur WORK. L’accueil conserve la présentation compacte. Les questions utilisent des éléments details/summary accessibles sans JavaScript. Aucun balisage spécial pour AI Overviews n’est ajouté.

Les informations de commande, de public du film IA, de crédits, d’année de production et de résultats restent à préciser avec Jacques. Les contenus publiés n’inventent aucun de ces éléments. « Au café du commerce » reste exclusivement dans le portfolio.


## Page manifeste — 26 octobre 2026

La route `/manifeste` présente « La parole nous engage. » en treize parties, avec sommaire, ancres stables et signature Wharf. Elle est reliée à la navigation principale (ordinateur et mobile), à l’accueil, à WE et au footer ; elle ne fait pas partie du blog. Le menu place **MANIFESTE** après **INSIGHTS**, puis **L’AGENCE**. Les liens déjà présents dans le CMS sont conservés sans doublon avec leur libellé.

Les textes et métadonnées suivent le fonctionnement des textes communs, dans **Pages du site → Textes communs / global**. Les nouveaux blocs portent le préfixe **MANIFESTE —** et le repère `manifesto-`. Pour modifier les paragraphes, conserver une ligne vide entre chacun. Le rendu échappe le contenu ; aucun HTML n’est nécessaire. Les ancres restent stables lorsque les titres changent. Les anciennes clés du bloc d’accueil sont conservées mais ne pilotent plus ce bloc.

Les 53 blocs du manifeste ont été ajoutés au CMS de production le 26 octobre 2026 depuis `cms/src/data/manifesto-texts.json`, après sauvegarde privée de la base et du contenu publié. Les autres textes existants sont conservés. Le contrat de repères des textes communs a été étendu dans `src/data/page-copy.json` et `dist/src/data/page-copy.json`, sans modifier les règles de validation.

Pour reproduire l’installation, ajouter d’abord les seuls repères manquants `manifesto-` au contrat global de `src/data/page-copy.json` et `dist/src/data/page-copy.json`, en conservant tous les autres blocs et toutes les pages. Transférer le script et son JSON dans le projet Strapi existant, puis exécuter depuis `/var/www/wharf-strapi` avec un chemin de sauvegarde privé neuf :

```sh
NODE_ENV=production /opt/wharf-node22/current/bin/node scripts/add-manifesto.cjs src/data/manifesto-texts.json /root/wharf-maintenance/manifeste-global-avant-import.json
```

Le script ajoute uniquement les repères manquants, conserve tous les textes existants et refuse de publier lorsqu’un autre brouillon global a été modifié. Il sauvegarde l’état initial avant ajout et peut reprendre son propre brouillon interrompu. Le script vérifie avant toute écriture que les nouveaux repères figurent dans le contrat compilé. Il ne nécessite ni changement du modèle, ni reconstruction du CMS ; redémarrer Strapi avec son runtime Node 22 actuel après la mise à jour du contrat JSON pour recharger les repères autorisés. Après l’import, enregistrer puis **Publier** dans Strapi suffit pour les futures corrections de texte. Le frontend doit être déployé une première fois pour rendre la nouvelle route accessible en production.


## Page agence — 3 novembre 2026

La nouvelle route `/agence` présente Jacques Castel, la direction des projets, les collaborations avec des professionnels indépendants, le parcours, le livre et LinkeePost. WE conserve la méthode existante. Les liens **MANIFESTE** puis **L’AGENCE** suivent **INSIGHTS** dans la navigation ordinateur et mobile, même lorsque les liens viennent de Strapi ; les entrées existantes sont préservées et le lien agence n’est pas dupliqué. Le footer propose le même accès après le manifeste.

Les 41 textes et métadonnées se modifient dans **Pages du site → Textes communs / global**, blocs **AGENCE —**, repères `agency-`. Une ligne vide sépare deux paragraphes. Les textes sont échappés et aucun HTML n’est nécessaire. La présentation ne suppose ni équipe salariée permanente, ni témoignage ou résultat client. Les articles conservent leur signature actuelle. Aucun portrait de substitution n’est créé.

Le script `cms/scripts/add-agency.cjs` et le fichier `cms/src/data/agency-texts.json` reprennent la procédure additive du manifeste : installer les seuls repères `agency-` manquants dans les contrats source et compilé de Strapi, redémarrer avec son Node 22 dédié pour charger le contrat, puis exécuter le script depuis le projet serveur avec le JSON et un chemin de sauvegarde privé neuf. Il préserve les textes existants et refuse une publication si un autre brouillon global a été modifié. Ne pas remplacer les contrats complets du serveur par une ancienne copie locale.

La page possède sa canonique de production, un AboutPage, une Person reliée à Wharf et un fil d’Ariane. Elle est ajoutée au sitemap et au périmètre de mesure soumis au consentement. Après le premier déploiement du frontend, publier les textes dans Strapi suffit pour les modifications éditoriales.


## Film corporate à Paris

La page `/film-corporate-paris` traite la production de films corporate B2B. La page audiovisuelle générale reste le point d’entrée pour les différents formats. La page vidéo IA dispose de sa propre offre ; les pages motion design et interview dirigeant restent à rédiger avant toute publication.

Ses 123 textes et métadonnées se modifient dans **Pages du site → Textes communs / global**, blocs **FILM CORPORATE —**, repères `corporate-film-`. Séparer les paragraphes par une ligne vide, sans HTML. Les cinq réponses alimentent à la fois la FAQ visible et le JSON-LD `FAQPage` : le tableau budgétaire reste dans la page visible uniquement. Les montants sont des repères de cadrage ; les exemples Industrie et Conseil sont explicitement fictifs. L’adresse est une domiciliation. Les visuels proviennent des deux réalisations publiées, sans localisation de prise de vue supposée.

Le maillage des trois articles est défini dans `app/lib/corporate-film.ts` avec leurs slugs, thèmes et ancres de sections vérifiés. Les phrases et ancres se modifient dans les mêmes textes communs (`article-brief`, `article-tournage`, `article-change`). Ce complément de navigation ne réécrit pas les articles et conserve leurs dates éditoriales et leurs URLs. Le lien vers « Au café du commerce » est réservé au portfolio et à cette page d’offre ; il n’est pas ajouté aux articles.

Installation : ajouter uniquement les repères `corporate-film-` manquants de `cms/src/data/corporate-film-texts.json` aux contrats source et compilé du Strapi existant, sauvegarder les contrats et la base dans un répertoire privé, puis redémarrer Strapi avec son runtime Node 22 dédié. Ne jamais remplacer les contrats complets par une ancienne copie locale. Exécuter ensuite depuis `/var/www/wharf-strapi` :

```sh
NODE_ENV=production /opt/wharf-node22/current/bin/node scripts/add-corporate-film.cjs src/data/corporate-film-texts.json /root/wharf-maintenance/film-corporate-20261211/global-avant-import.json
```

Le script ajoute les seuls blocs manquants et sauvegarde le contenu publié avant ajout. Il refuse de publier un autre brouillon global, vérifie le contrat compilé et peut reprendre sa propre mise à jour interrompue. Il ne crée ni modèle ni accès API. Les deux réalisations sont chargées depuis le portfolio publié. Le sitemap et la liste des routes publiques mesurables incluent la nouvelle page ; le consentement audience reste requis.

Le type Schema.org FAQPage décrit la FAQ sans promesse de résultat enrichi. Google a retiré l’affichage enrichi FAQ le 7 mai 2026 ([journal Search Central](https://developers.google.com/search/updates), consulté le 11 décembre 2026).


## Vidéo IA à Paris — 11 décembre 2026

La page `/agence-video-ia-paris` porte l’offre commerciale de vidéo IA. Ses textes et métadonnées sont modifiables dans **Pages du site → Textes communs / global**, blocs **VIDÉO IA —**, repères `video-ia-`. Les cinq réponses alimentent la FAQ visible et le JSON-LD sans transformation du texte. Le tarif affiché est « Sur devis ». Les délais repères sont de 2 à 4 semaines pour un format court génératif et de 4 à 6 semaines avec tournage. La base comprend deux allers-retours regroupés par étape.

WORK conserve son ancre `#creation-ia` et un résumé de 97 mots renvoyant vers la démonstration et la nouvelle page. Les anciens textes détaillés et questions `offer-creation-ia-*` restent dans le contrat CMS pour préserver les éditions, mais ne pilotent plus ce développement sur WORK. Les liens de service, du pied de page, des menus, des parcours YOU, des articles et du texte riche sont orientés vers la page dédiée. Les filtres de portfolio et les codes de contact ne changent pas.

Les insertions d’articles sont limitées aux sections vérifiées `preuve` de `ia-communication-b2b-montrer-le-reel` et `parti-pris-et-intention` de `preparer-brief-film-message-public-contraintes`. Le renvoi vers la page film corporate reste présent dans le guide. La fiche de démonstration est éditée dans Strapi, bloc TexteBloc « Le film et les images ». Les dates éditoriales et les URLs des articles sont conservées pour ces compléments de navigation.

Le visuel publié est une image générée de la démonstration existante (média 23), avec mention explicite et alt descriptif. Le schéma tournage / animation / IA reste en HTML. Aucun comparatif image repère / plan retenu ni emplacement vide n’est publié tant que la paire réelle n’est pas disponible.

Installation : ajouter uniquement les repères `video-ia-` manquants de `cms/src/data/video-ia-texts.json` aux contrats source et compilé du Strapi existant, après sauvegardes privées. Redémarrer avec le runtime Node 22 dédié, puis exécuter `scripts/add-video-ia.cjs` avec le JSON et un chemin de sauvegarde privé neuf. Le script préserve tous les blocs existants et refuse de publier un brouillon global différent. Aucun nouvel accès ni modèle CMS n’est créé. La mise à jour de la fiche de démonstration utilise également un contrôle du brouillon, une sauvegarde et une vérification des autres médias et blocs.

Après cette mise en ligne, Jacques demande une pause de 6 à 8 semaines sur les nouvelles pages d’offre, pour observer les résultats et privilégier le commercial. Ne pas lancer les pages motion design et interview dirigeant dans ce chantier. Les articles récurrents restent un chantier distinct.
