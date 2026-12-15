# 10 — Instrumentation et suivi

Date : 15 décembre 2026. Source : `docs/MESURE_WHARF.md` (activation des 6 et 12 octobre 2026) et schémas Strapi. **Aucun nouvel outil n'est introduit** : le brief demande d'auditer l'existant d'abord.

## 1. Existant [FV d'après la documentation du dépôt]

- **Audience** : Umami 3.4.0 auto-hébergé (`/mesure`), mesure après consentement (6 mois, modifiable), Do-Not-Track respecté, pays seulement, rétention 13 mois.
- **Événements** : `contact_click`, `email_click`, `contact_form_success`, `film_play`, `campaign_visit` (campagne LinkedIn « nouveau_wharf »).
- **Search Console** : propriété `https://bywharf.com/` validée, sitemap soumis ; imports manuels dans `measurement-review`.
- **Qualification commerciale** : collection `commercial-opportunity`.
- **GEO** : collection `geo-observation`.
- **Bilan mensuel** automatisé le 3 de chaque mois (`cms/scripts/monthly-measurement.cjs`).
- **RGPD** : aucune donnée personnelle dans les événements ; pas d'identifiant visiteur relié au formulaire.

## 2. Couverture des événements demandés (US-DATA-001)

| Événement demandé | Existant | Statut |
|---|---|---|
| Consultation d'une offre | Page vue (Umami) | Couvert par pages vues ; pas d'événement dédié |
| Consultation d'une réalisation | Page vue `/work/<id>` | Idem |
| Lecture d'une vidéo | `film_play` (fiches WORK, YouTube identifié) | Couvert ; vidéos d'ambiance exclues volontairement |
| Clic vers le contact | `contact_click` | Couvert |
| Début d'un formulaire | — | **Absent** |
| Envoi réussi d'un formulaire | `contact_form_success` | Couvert (promesse EmailJS résolue ; ne prouve pas la livraison) |
| Clic e-mail | `email_click` | Couvert |
| Clic téléphone | — | **Absent** (aucun numéro public observé dans le JSON-LD ; à confirmer) |

**Reco [R]** : n'ajouter que « début de formulaire » (si utile) ; ne pas dupliquer l'existant.

## 3. Écarts identifiés
- **Core Web Vitals** : aucune collecte terrain dans l'existant analysé. Un script `@vercel/speed-insights` est présent dans `package.json` mais la doc indique que son point de collecte renvoyait 404 sur le VPS ; **à vérifier**. [H]
- **Search Console** : l'import est manuel ; pas d'accès API permanent. **[D]** Fournir un export (ou un accès) pour la baseline.
- **GEO** : grille à compléter par les 8 requêtes de découverte (`09-strategie-geo.md`).

## 4. Modèle de suivi SEO/GEO (US-DATA-002)

À renseigner dans `measurement-review` (ou un tableur), mensuel, avec comparaison de référence **28 jours** et **90 jours** avant/après chaque lot.

| Indicateur | Source | Fréquence | Remarque |
|---|---|---|---|
| Pages indexées | Search Console (Pages) | Mensuelle | |
| Impressions / clics / CTR / position par groupe de requêtes | Search Console (Performance, export) | Mensuelle | Groupes : prestataire, format, besoin, information |
| Visibilité des pages commerciales | Search Console, filtre sur les 3 URL (puis les nouvelles) | Mensuelle | |
| Visibilité des vidéos | Search Console (Vidéos) si sitemap vidéo | Mensuelle | |
| Mentions externes | Veille manuelle | Trimestrielle | Pas de chiffre inventé |
| Citations moteurs génératifs | `geo-observation` | Selon protocole | Distinguer absence / pas de résultat / indisponible |
| Leads issus du trafic organique | `contact_form_success` + `commercial-opportunity` | Mensuelle | Ne pas additionner les événements comme des prospects |

## 5. Décisions à valider
- **[D]** Accès aux exports Search Console pour la baseline (28 et 90 jours).
- **[D]** Opportunité d'un événement « début de formulaire » et d'un numéro de téléphone public.
- **[D]** Réactivation ou abandon de la collecte Web Vitals.
