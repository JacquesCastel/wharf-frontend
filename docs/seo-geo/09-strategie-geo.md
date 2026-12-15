# 09 — Stratégie GEO (moteurs génératifs)

Date : 15 décembre 2026. **[FV] [H] [R] [D]**. Aucune requête auprès de moteurs d'IA n'a été effectuée en Phase 1 : cette session connaît déjà Wharf et ne constituerait pas une mesure neutre (même règle que `docs/MESURE_WHARF.md`).

## 1. Entité Wharf — état publié [FV]

JSON-LD `Organization` de l'accueil (`https://bywharf.com/#organization`) :
- nom : Wharf ; URL : `https://bywharf.com` ; logo ; slogan « Agence de stratégie, contenus & production vidéo B2B » ; e-mail `contact@bywharf.com`.
- `sameAs` : un lien Google Maps (`maps.app.goo.gl/…`) et `linkedin.com/company/agence-wharf`.
- `areaServed` : **France** (pays) ; `knowsAbout` : 9 domaines d'expertise ; `contactPoint` : e-mail, français.
- Aucune adresse postale, aucune ville, aucun téléphone.

## 2. Écarts de cohérence [FV/H]

| Sujet | Constat | Reco |
|---|---|---|
| Positionnement géographique | Les pages commerciales et titres disent « à Paris » ; l'entité déclare seulement « France » | **[D]** Wharf souhaite-t-elle déclarer Paris (zone ou adresse) ? |
| LocalBusiness | Non utilisé | N'envisager que si une adresse et des horaires réels sont publics ; sinon rester sur Organization |
| YouTube | Pas de `sameAs` YouTube | Ajouter si la chaîne officielle existe et est confirmée |
| Cohérence externe | **Non vérifiée** (Google Business Profile, LinkedIn, YouTube, annuaires) | Contrôle manuel : nom, description, URL, coordonnées identiques ; **ne créer aucun profil ni avis sans autorisation** |
| Expertises | « Création image et vidéo IA » etc. alignées avec le site | Rien à corriger sans validation |

## 3. Données structurées [FV]
Types présents : Organization, WebSite, WebPage, Service, BreadcrumbList, CollectionPage, FAQPage ; Article/BlogPosting sur les articles (doc existante) ; VideoObject documenté pour « Au café du commerce ». Les identifiants sont stables et référencés. Les pages commerciales ont `Service` + `FAQPage` + `City` (à vérifier : la valeur `City` correspond à Paris).
- **À faire (Phase 4)** : validation syntaxique et sémantique systématique (Schema Markup Validator, Rich Results Test), contrôle FAQPage ↔ contenu visible, VideoObject pour les films publiés quand date réelle/vignette/durée existent.
- **Rappel** : aucun avis, résultat commercial ni note inventés ; ne pas supposer qu'un type donne un résultat enrichi.

## 4. Politique d'accès des robots IA [FV]
- `robots.txt` : `User-Agent: *` avec `Content-Signal: search=yes, ai-input=yes, ai-train=no`, pages `/api/` et `/mesure/` exclues.
- `/.well-known/tdmrep.json` : `tdm-reservation: 1`, politique `https://bywharf.com/utilisation-des-contenus`.
- **Aucune règle par robot** (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended…) n'est déclarée : la politique passe par le signal global. [H] L'effet réel des signaux « Content-Signal » et TDMRep dépend de la prise en compte par chaque opérateur ; à re-vérifier dans leurs documentations officielles à jour.
- **Décision Wharf déjà prise** (entraînement refusé, recherche et réponses autorisées). **Elle n'est pas modifiée.**
- **[D]** Souhaite-t-on des règles explicites par robot (indexation / recherche assistée / consultation à la demande / entraînement) en complément ? À ne faire qu'après décision explicite.
- `llms.txt` : absent en production (404) à l'audit ; **ajouté sur la branche (G-02, non déployé)**. **[H]** Aucun moteur majeur n'a confirmé le lire ; l'effet est inconnu, à mesurer avec la baseline GEO avant toute autre couche (versions markdown des pages notamment). Fichier généré depuis les données publiées (liens et descriptions courtes, aucun texte de page dupliqué, brouillons exclus), donc sans risque de dérive ni de contenu dupliqué. Rollback : supprimer `app/llms.txt/` et `app/lib/llms.ts`.

## 5. Protocole de mesure GEO

**Outillage existant [FV]** : collection Strapi `geo-observation` (question, date, moteur, modèle, recherche activée, marque dans la question, résultat, URL citée, référence de preuve, notes) ; grille `docs/GEO_BASELINE.md` (30 requêtes, **toutes « non testées »**).

**Écart [FV]** : les 30 requêtes de la grille portent sur des territoires éditoriaux (stratégie de contenu, design narratif…). **Les 8 requêtes de découverte du brief y sont absentes.** [R] Les ajouter dans une section dédiée :

1. Quelle agence audiovisuelle sur Paris me conseilles-tu ?
2. Quelles sont les agences audiovisuelles B2B à Paris ?
3. Quelle agence choisir pour produire un film corporate ?
4. Quelle agence de production vidéo pour une entreprise ?
5. Quelle agence pour réaliser un film marque employeur ?
6. Comment rédiger un brief vidéo B2B ?
7. Quel budget pour un film corporate ?
8. Comment choisir une agence audiovisuelle ?

**Règles de test [R]** : date, requête exacte, moteur et mode, session neuve sans historique, déconnecté si possible, recherche activée ou non, agences citées, présence/absence de Wharf, rang de la mention, URL citée, source tierce. **Ne pas citer Wharf dans les requêtes de découverte.** Distinguer *absence de citation*, *absence de résultat* et *impossibilité technique*. Répéter à conditions comparables : une réponse ponctuelle ne mesure pas une visibilité stable.

**Baseline à prendre avant toute modification de contenu (Phase 2)** pour que la comparaison à 28/90 jours ait un sens. **[D]** Qui réalise les tests (comptes et moteurs : ChatGPT, Perplexity, Gemini, Google AI) ?

## 6. Autorité externe (hors périmètre du brief) [H]
Les moteurs génératifs citent souvent des sources tierces (annuaires, classements d'agences, presse, avis). Le brief interdit de créer des profils ou avis sans autorisation et ne prévoit aucun lot de relations externes. **[D]** Souhaite-t-on ouvrir ce chantier (présence dans les annuaires reconnus, relations presse) ?

## 7. Qualité informationnelle (US-GEO-003)
Évaluée lors de l'audit des articles (Phase 4, E-08) : réponses explicites, définitions, auteurs identifiables, dates réelles, distinction faits/analyses/recommandations. Aucune réécriture mécanique ni contenu « formaté pour les IA ».
