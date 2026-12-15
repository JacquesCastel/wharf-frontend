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
