# Atelier 6 — Configuration et sécurité

Node 22.12+ ; `npm.cmd install`, `npm.cmd start` (http://localhost:4200), `npm.cmd run build` (production). Les fichiers `src/environments` et `angular.json` montrent le remplacement de configuration. Aucun secret dans Angular. Copier `.env.example` vers `.env` pour démontrer son exclusion Git (`git check-ignore .env` après git init).

GitHub > Settings > Secrets and variables > Actions : créer la variable API_URL (https://example.com/api) et le secret DEMO_SECRET (valeur fictive). Actions > Configuration demo > Run workflow. Le workflow vérifie leur présence sans les afficher.

`npm.cmd audit --audit-level=moderate` et `npm.cmd outdated` : analyser les résultats réels. Ne pas utiliser audit fix --force sans vérifier. HTTPS en production, validation des entrées, pas de secrets versionnés. Les variables Node ne sont pas directement disponibles dans le navigateur.
