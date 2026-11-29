# Atelier 3 — CI

<!-- CI-BADGE-START -->
<!-- CI-BADGE-END -->

Installation : `powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1`

Validation : `powershell -ExecutionPolicy Bypass -File .\scripts\verify.ps1`

# Atelier 3 — Intégration continue pas à pas

## Résumé

CI = automatiser la vérification des modifications avant leur fusion. GitHub Actions récupère le code, installe Node 22 et les dépendances via `npm ci`, exécute ESLint, les tests Karma/Jasmine en ChromeHeadless, puis le build production. Le job `build-and-test` doit être obligatoire pour fusionner vers `main`.

## 1–2 : vérification locale et lint

Depuis la racine, exécuter le script `scripts/install.ps1` (README), puis :

```powershell
npm.cmd ci
npm.cmd run lint
npm.cmd test -- --watch=false --browsers=ChromeHeadless
npm.cmd run build -- --configuration production
```

Le projet fournit ESLint déjà configuré (`angular-eslint`, `eslint.config.js` et target `lint`). Ne pas réinstaller les schematics inutilement. Sur un projet vierge équivalent, l'ajout se fait avec `npx ng add angular-eslint@21`. Le sujet mentionne `@angular-eslint/schematics`, inclus dans la distribution Angular ESLint. Les tests sont dans `src/app/app.component.spec.ts`.

**Question :** `npm install` résout les dépendances et peut écrire/mettre à jour le lockfile. `npm ci` exige un lockfile cohérent et installe les versions verrouillées sans le modifier. Il est préférable pour les installations reproductibles en CI.

## 3 : workflow et dépôt GitHub

Le ZIP contient déjà `.github/workflows/ci.yml`, mais le sujet demande de l'introduire dans `main` par une PR. Pour reproduire cette étape, créer d'abord un dépôt public vide sur https://github.com/new (ne pas initialiser README, gitignore ou licence). Un dépôt public ne doit contenir aucune information privée. Les protections GitHub Free sont disponibles pour les dépôts publics ; les dépôts privés dépendent du plan. Si tu as déjà le dépôt de l'atelier 2, adapter les étapes sans réinitialiser son historique.

Après installation et vérification locale, déplacer temporairement le workflow CI hors du dossier workflows :

```powershell
New-Item -ItemType Directory -Path "$env:TEMP\devops-workflows" -Force | Out-Null
Move-Item .github\workflows\*.yml "$env:TEMP\devops-workflows\"
git init
git branch -M main
git add .
git status --short
git commit -m "Initial Angular DevOps project"
git remote add origin https://github.com/USERNAME/atelier-03.git
git push -u origin main
git switch -c feature/ci-pipeline
Move-Item "$env:TEMP\devops-workflows\*.yml" .github\workflows\
git add .github\workflows
git commit -m "Add CI pipeline"
git push -u origin feature/ci-pipeline
```

Remplacer USERNAME par l'identifiant GitHub. S'assurer que le `package-lock.json` est présent et commité, mais pas `.env`. Sur GitHub : Pull requests > New pull request > base `main`, compare `feature/ci-pipeline`. Créer et consulter Actions. Le job requis est `build-and-test`. Fusionner après vérification ; ne pas ignorer les erreurs réelles.

## 4 : protection de main

Settings > Branches > Add branch protection rule (ou Rulesets selon l'interface). Pattern `main`, Require a pull request before merging, Require status checks to pass before merging, sélectionner `build-and-test` après sa première exécution. Activer la règle empêchant les contournements, y compris les administrateurs, si disponible. Si tu es seul, ne pas exiger d'approbation externe.

Une PR dont le check obligatoire est rouge ne peut pas être fusionnée. Corriger sur la même branche et attendre le nouveau résultat.

## 5 : trois PR en échec puis corrigées

Le script `scripts/ci-case.ps1` crée une branche depuis main à jour et commite exactement une erreur. Il exige un working tree propre, un dépôt GitHub configuré et une branche main existante. Après chaque cas : créer la PR, attendre le check rouge, prendre une capture, corriger, pousser, vérifier le vert puis fusionner avant le cas suivant. Ne pas cliquer sur Update branch et ne pas ajouter de commits intermédiaires avant Fix (le script restaure le fichier du commit précédent).

### A — Lint

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\ci-case.ps1 -Case lint -Action Break
git push -u origin ci/erreur-lint
```

Le script ajoute dans `AppComponent` :

```typescript
demoLint(): string {
  let message = 'Hello DevOps';
  return message;
}
```

Le lint doit échouer sur `prefer-const`. Tests et build sont ignorés par défaut. Photographier la PR bloquée.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\ci-case.ps1 -Case lint -Action Fix
git push
```

La correction restaure le composant sain (alternative manuelle : remplacer `let` par `const`). Fusionner sur GitHub une fois vert.

### B — Test

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\ci-case.ps1 -Case test -Action Break
git push -u origin ci/erreur-test
```

Le script change `title = 'DevOps Atelier 3'` en `title = 'Wrong Title'`. Le test `should have the correct title` et `should render the title` échouent. Attendu : DevOps Atelier 3. Reçu : Wrong Title. Le lint passe ; build ignoré.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\ci-case.ps1 -Case test -Action Fix
git push
```

Fusionner sur GitHub après succès.

### C — Compilation

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\ci-case.ps1 -Case build -Action Break
git push -u origin ci/erreur-build
```

Le script ajoute à `src/main.ts` :

```typescript
const appName: string = 123;
console.log(appName);
```

Le lint ne vérifie pas les types sémantiques dans cette configuration. `main.ts` est exclu des tests, donc l'erreur doit être isolée au build (`TS2322` : number incompatible avec string). Si l'environnement détecte l'erreur plus tôt, noter le résultat réel. Détecter cette erreur avant production évite de livrer une version non compilable.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\ci-case.ps1 -Case build -Action Fix
git push
```

Fusionner une fois vert. Alternative manuelle : corriger `123` en `'123'`.

## 6 : badge CI

```powershell
git switch main
git pull --ff-only origin main
git switch -c feature/ci-badge
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\set-ci-badge.ps1
git add README.md
git commit -m "Add CI badge"
git push -u origin feature/ci-badge
```

Ouvrir une PR puis fusionner après validation. Le badge pointe vers le workflow de la branche main. Alternative : Actions > CI > Create status badge.

## Questions de synthèse

1. Lint → tests → build : détecter rapidement les problèmes de qualité, vérifier ensuite le comportement, puis la compilabilité. Une étape en échec bloque les suivantes par défaut.
2. Sur les PR, la CI détecte les régressions avant leur fusion dans main.
3. Un pipeline vert sans tests ne garantit pas le comportement de l'application ; il vérifie uniquement les contrôles configurés.
4. Le job CI de base n'effectue pas de déploiement, de scan approfondi de sécurité, de publication d'image ni de monitoring. Le projet étendu ajoute une partie de ces fonctions. La slide 41 n'a pas été fournie : sa liste exacte ne peut pas être confirmée.

## Livrables à vérifier

- [ ] Dépôt avec `.github/workflows/ci.yml`
- [ ] Trois PR rouges puis corrigées sur leurs branches respectives
- [ ] Capture d'une PR dont la fusion est bloquée
- [ ] Badge CI sur main
- [ ] Captures et réponses aux questions
