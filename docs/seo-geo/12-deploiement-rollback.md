# 12 — Déploiement et retour arrière (procédure préparatoire)

Date : 15 décembre 2026. **Aucun déploiement ni merge vers `main` n'a été effectué et aucun ne le sera sans validation explicite de Wharf.** Ce document décrit l'existant et le cadre à respecter ; il sera complété en Phase 5.

## 1. Mécanisme de déploiement actuel [FV]

- `.github/workflows/deploy.yml` : **un push sur `main` déclenche le déploiement SSH** vers le VPS (dossier `/home/wharf/wharf-frontend`).
- Le workflow récupère `scripts/deploy-clean-release.sh` du commit et l'exécute : build à partir d'un commit exact dans un dossier isolé, exécution des tests (`node --test tests/*.test.cjs`), conservation des fichiers locaux, possibilité de revenir à l'artefact précédent (d'après `docs/MESURE_WHARF.md`).
- Strapi est déployé séparément (`/var/www/wharf-strapi`, PM2) ; ses migrations sont « sauvegardées et testées séparément » (`docs/MESURE_WHARF.md`).

**Conséquence** : fusionner une branche dans `main` = mise en production. La branche de travail est `feature/seo-geo-phase1` (sans upstream configuré, pour éviter un push accidentel vers `main`).

## 2. Règles pour ce chantier
1. Travail uniquement sur `feature/seo-geo-phase1` (worktree `/Users/jacques/wharf-frontend-seo-geo`).
2. Pas de push, pas de merge, pas de modification du serveur sans accord explicite.
3. Les modifications Strapi s'appliquent d'abord sur une **copie isolée** de la base.
4. Pour chaque lot : rapport des modifications, liste des fichiers, migrations éventuelles, sauvegardes.

## 3. Modèle de procédure par livraison (à compléter)

**Avant**
- Sauvegarde de la base Strapi (production) et de `uploads/` ; vérifier la date et la restauration d'essai.
- Noter le commit en production (`git rev-parse origin/main`) et l'artefact actif.
- Capturer l'état de référence (`02-inventaire-urls.csv`, tests, performances).

**Déploiement** (par la personne autorisée)
- Merge validé → déploiement automatique ; surveiller le workflow.
- Migrations Strapi : appliquer après sauvegarde, dans l'ordre documenté par lot.

**Contrôles après mise en production**
- Sitemap, `robots.txt`, canonicals, 3 pages commerciales, `/work`, une réalisation, un article, `/contact`.
- Redirections attendues en 301 simple.
- Formulaire de contact (envoi test) et événements de mesure.
- Search Console : soumission du sitemap, inspection d'URL clés.

**Retour arrière**
- Code : redéployer l'artefact précédent (script de déploiement) ou `git revert` du merge puis déploiement.
- Strapi : restaurer la sauvegarde de la base et des uploads ; redéployer la version précédente du schéma. Un champ ajouté (facultatif) peut rester sans effet ; un contenu supprimé ne se restaure que depuis la sauvegarde.
- Redirections : conserver les 301 si des URL ont été diffusées ; ne jamais rediriger en masse vers l'accueil.

## 4. Points à confirmer [D]
- Procédure exacte de restauration (commande, durée) et date de la dernière sauvegarde.
- Qui a l'autorisation de déclencher le déploiement et la modification de Nginx (redirection www → apex).
- Environnement de préproduction disponible pour tester Strapi/Next ensemble ?


## T-04 — Slugs des réalisations (Phase 2)

**Principe** : l'URL canonique est `/work/<slug>` (champ `slug` existant du modèle `projet`). L'URL `/work/<documentId>` reste servie mais redirige (308) vers le slug ; elle ne doit jamais être retirée. **[FV]** les 3 réalisations publiées ont un slug en production.

**Avant déploiement** : vérifier chaque slug dans Strapi (`/api/projets?fields[0]=slug`). Un projet sans slug garde son URL `documentId` (repli automatique).

**Après déploiement (vérification)** :
1. `curl -sI https://bywharf.com/work/d3n2ackc10ow3w8i3hd4yt0o` → 308 vers `/work/production-ia` ; idem pour les deux autres.
2. `curl -s https://bywharf.com/work/production-ia | grep canonical` → URL au slug.
3. `sitemap.xml` ne contient que des URL au slug ; relancer `tools/crawl-inventory.py` et `tools/check-links.py`.
4. Search Console : demander l'inspection des 3 URL ; surveiller couverture et impressions 2 à 4 semaines.

**Règle éditoriale [R]** : ne pas modifier un slug publié. Si c'est inévitable, l'ancien slug renvoie 404 (seul le `documentId` est redirigé) : prévoir alors une redirection manuelle.

**Rollback** : `git revert` du commit T-04 et redéploiement ; les URL `documentId` redeviennent canoniques et les URL au slug 404 (ne pas retirer les anciens liens externes avant d'avoir vérifié). Aucune donnée Strapi à restaurer.


## T-06 — Cache des médias `/uploads/*` (à appliquer côté serveur, non appliqué)

**Constat [FV]** : `https://admin.bywharf.com/uploads/*` renvoie `Cache-Control: max-age=0` (réglage par défaut de Strapi). La vidéo d'accueil pèse 6,96 Mo : chaque visite répétée la re-valide.

**Recommandation [R]** : cache long sur les uploads. Les fichiers Strapi portent un suffixe de hachage (`vidintro_cd72fffaf5.mp4`) ; un fichier remplacé reçoit un autre nom, donc un cache long est sûr.

Exemple Nginx **à relire et appliquer par Wharf** (je ne modifie pas le serveur) :

```nginx
location /uploads/ {
    # proxy_pass inchangé
    proxy_hide_header Cache-Control;
    add_header Cache-Control "public, max-age=2592000" always;   # 30 jours
}
```

Alternative côté Strapi : `maxAge` sur le middleware `strapi::public` (nécessite un `config/middlewares.ts` complet, à tester dans un environnement isolé).

**Vérification** : `curl -sI https://admin.bywharf.com/uploads/<fichier> | grep -i cache-control`. **Rollback** : retirer le bloc et recharger Nginx.


## Phase 3 — Modèles Strapi `offre-audiovisuelle` et champs `projet`

**Nature** : ajouts facultatifs ; rien n'est renommé ni supprimé. Strapi crée les tables et colonnes au démarrage suivant le déploiement du dossier `cms/`.

**Avant** : sauvegarde de la base Strapi et du dossier `public/uploads`. Appliquer d'abord sur une **copie** de la base (accès à demander **[D]**), vérifier que `/api/projets`, `/api/wharf-content` et le sitemap répondent comme avant.

**Après** : (1) pages publiques inchangées ; (2) `/api/offres-audiovisuelles` en 403 pour le public ; (3) dans l'admin, les projets existants sont intacts, champs vides ; (4) créer les offres en **brouillon uniquement**.

**Rollback** : restaurer la sauvegarde de la base et redéployer la version précédente de `cms/`. Si des données ont déjà été saisies dans les nouveaux champs, les exporter avant. Supprimer seulement le type `offre-audiovisuelle` est possible tant qu'aucune offre n'est publiée ; les colonnes ajoutées à `projet` sont inoffensives si elles restent.

## Dossier de mise en production (Phase 5) — à valider par Wharf

**Rien n'est déployé.** `origin/main` est inchangé (`5876ed3`, vérifié le 15 décembre 2026). Fusionner dans `main` déclenche le déploiement SSH : cette décision appartient à Wharf.

### Contenu de la branche (par risque croissant)
| Lot | Effet en production | Risque | Rollback |
|---|---|---|---|
| Documentation `docs/seo-geo/` | aucun | nul | — |
| Scripts `lint`/`test`, config ESLint | aucun (CI/local) | très faible | revert |
| Maillage pages commerciales | liens ajoutés sur 2 pages | faible | revert |
| Données structurées Organization (Paris) | JSON-LD modifié | faible | revert |
| Vidéo d'accueil : suppression du repli mort | aucun tant que la vidéo CMS existe | très faible | revert |
| Redirection `www` → apex | 308 sur l'hôte `www` | **moyen** : suppose que Nginx transmet `Host` (vérifié en local avec l'en-tête simulé, pas derrière Nginx) | revert |
| Slugs `/work/<slug>` | URL canoniques changent, anciennes redirigées | **moyen** : indexation à surveiller 2 à 4 semaines | revert |
| Schémas Strapi (`cms/`) | **aucun** tant que `cms/` n'est pas déployé sur le serveur Strapi | moyen (migration) | voir §Phase 3 |

### Séquence recommandée [R]
1. Relire la branche ; trancher le sort des modifications locales non commitées de l'accueil (voir `16-proposition-ux-accueil.md`).
2. Déployer **d'abord** le frontend (tout sauf `cms/`) : le frontend ignore les champs Strapi qui n'existent pas encore.
3. Contrôles immédiats : `curl -sI https://www.bywharf.com/` (301/308 vers l'apex) ; `curl -sI https://bywharf.com/work/d3n2ackc10ow3w8i3hd4yt0o` (308 vers le slug) ; `https://bywharf.com/sitemap.xml` ; JSON-LD de l'accueil ; relancer `tools/crawl-inventory.py` et `tools/check-links.py` ; comparer avec `02-inventaire-urls.csv`.
4. Search Console : soumettre le sitemap, inspecter les 3 fiches ; suivre couverture et impressions 2 à 4 semaines.
5. Le déploiement de `cms/` est un chantier **séparé**, après copie de la base et validation (voir §Phase 3).

### Go / No-go
- [ ] Tests, `tsc`, build : verts (cf. `11-recette.md` §5).
- [ ] Wharf valide la branche par écrit.
- [ ] Un point de retour est identifié (commit précédent déployé : `5876ed3`) et le script de déploiement sait redéployer ce commit.
- [ ] Plage de déploiement hors pic ; personne pour surveiller 24 h : **No-go**.
- Limites connues : Node 24 non testé localement ; Core Web Vitals non mesurés (T-07) ; comportement derrière Nginx non observé.

## T-01 bis — Redirection `www` → apex côté Nginx (à appliquer par Wharf, non appliqué)

**Pourquoi** : redirection plus robuste que celle du code (`next.config.mjs`) : elle ne dépend ni du déploiement de l'application ni de la transmission de l'en-tête `Host`. Les deux peuvent coexister ; celle du code devient un filet de sécurité. **[H]** Le fichier de configuration réel n'a pas été consulté : chemins, certificats et blocs `server` existants sont à adapter.

**Prérequis** : le certificat TLS de `www.bywharf.com` doit exister (sinon le navigateur affiche une erreur avant la redirection). Vérification : `openssl s_client -connect www.bywharf.com:443 -servername www.bywharf.com </dev/null 2>/dev/null | openssl x509 -noout -subject -ext subjectAltName`.

```nginx
# Ajouter à côté du bloc server existant de bywharf.com ; ne pas modifier ce dernier.
server {
    listen 80;
    listen [::]:80;
    server_name www.bywharf.com;
    return 301 https://bywharf.com$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;
    server_name www.bywharf.com;

    # Reprendre les mêmes lignes ssl_certificate / ssl_certificate_key que le bloc bywharf.com,
    # à condition que le certificat couvre www.bywharf.com.
    ssl_certificate     /CHEMIN/VERS/fullchain.pem;
    ssl_certificate_key /CHEMIN/VERS/privkey.pem;

    return 301 https://bywharf.com$request_uri;
}
```

**Si `www.bywharf.com` figure déjà dans le `server_name` du bloc principal** (cas probable, puisque `www` répond en 200) : le retirer de cette ligne, sinon les deux blocs se disputent le même nom ; le nouveau bloc prend alors le relais.

**Application (Nginx 1.24 / Ubuntu)** :
1. Sauvegarder : `sudo cp -a /etc/nginx /etc/nginx.bak-$(date +%F)`.
2. Éditer, puis `sudo nginx -t` (doit afficher « syntax is ok »).
3. `sudo systemctl reload nginx` (rechargement sans coupure).
4. Vérifier : `curl -sI http://www.bywharf.com/work` et `curl -sI https://www.bywharf.com/work` → `301` avec `location: https://bywharf.com/work` ; `curl -sI https://bywharf.com/` → 200 inchangé.

**Rollback** : restaurer la sauvegarde (`sudo rm -r /etc/nginx && sudo mv /etc/nginx.bak-<date> /etc/nginx`), `sudo nginx -t`, `sudo systemctl reload nginx`.

**Points d'attention** : HSTS actuel limité à l'hôte (sans `includeSubDomains`), à ne pas modifier ; ne pas toucher aux blocs `admin.bywharf.com` (Strapi) ni aux autres applications du serveur ; après la mise en place, Search Console : soumettre le sitemap de l'apex.
