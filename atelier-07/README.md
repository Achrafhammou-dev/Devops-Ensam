# Atelier 7 — Logs et Monitoring

Node 22.12+, Docker Desktop.

```powershell
npm.cmd install --prefix api
npm.cmd test --prefix api
Copy-Item .env.example .env
docker compose up -d --build
docker compose ps
```

API : http://localhost:3000/health ; Prometheus : http://localhost:9090 ; Grafana : http://localhost:3001 (admin/admin pour démonstration locale).

# Atelier 7 — Logs et Monitoring

## Résumé

Les logs décrivent des événements, les métriques sont des mesures numériques dans le temps. Morgan enregistre les requêtes HTTP, Winston enregistre les logs INFO/ERROR dans la console et `logs/app.log`. Prometheus collecte toutes les 5 secondes les métriques de l'API ; Grafana les visualise. Des règles Prometheus détectent un arrêt ou un taux d'erreur élevé. Loki est optionnel dans le sujet et n'est pas installé : la collecte de logs est locale (fichier monté + stdout Docker), pas une centralisation distribuée complète.

## 1. Logging (niveau 1)

Les dépendances `winston`, `morgan` sont installées dans `api/`, avec `api/logger.js` et `api/app.js`. Le fichier Compose monte `./logs:/app/logs`. La route `/error` renvoie volontairement HTTP 500 et écrit un log ERROR ; Morgan journalise les requêtes HTTP, hors scrapes Prometheus pour éviter de polluer les métriques du TP.

Après démarrage Compose (README) :

```powershell
Invoke-RestMethod http://localhost:3000/health
curl.exe -i http://localhost:3000/error
docker compose logs --tail 30 app
Get-Content .\logs\app.log -Tail 10
```

Attendu : HTTP 200 pour health, HTTP 500 pour error, log INFO de requête et ERROR « Simulated error ». Utiliser les routes HTTP ci-dessus.

## 2. Prometheus (niveau 2)

`prom-client` expose `/metrics`, les métriques processus (CPU/RAM), les compteurs `http_requests_total` et `http_errors_total`, et l'histogramme de latence `http_request_duration_seconds`. Les labels de route sont bornés pour éviter une cardinalité excessive.

```powershell
curl.exe http://localhost:3000/metrics
```

Ouvrir http://localhost:9090/targets, attendre que `node-app` soit UP. `monitoring/prometheus.yml` cible `app:3000` sur le réseau Compose. Dans Prometheus Query, essayer :

```promql
up{job="node-app"}
http_requests_total
http_errors_total
sum(rate(http_requests_total[1m])) * 60
100 * sum(rate(http_errors_total[1m])) / clamp_min(sum(rate(http_requests_total[1m])), 0.001)
process_resident_memory_bytes / 1024 / 1024
```

Générer du trafic :

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\generate-traffic.ps1 -Requests 100 -ErrorPercent 50
```

Les taux nécessitent plusieurs scrapes et des requêtes réelles : attendre au moins 10–20 secondes avant d'interpréter des séries vides.

## 3. Grafana (niveau 3)

Ouvrir http://localhost:3001. Première connexion : `admin` / `admin` si `.env` reprend les valeurs de démonstration. Si Grafana demande un nouveau mot de passe, en choisir un et le conserver localement. La source `Prometheus` (`http://prometheus:9090`) et le dashboard `DevOps Lab – API Monitoring` (dossier DevOps) sont provisionnés automatiquement. L'URL directe est http://localhost:3001/d/devops-lab.

Le dashboard comporte disponibilité, requêtes/min, taux d'erreurs, RAM processus en MiB, compteur d'erreurs et latence p95. Rafraîchissement toutes les 5 secondes. Les valeurs proviennent de vraies requêtes générées pendant le TP, pas de données fictives.

### Simuler un arrêt de l'API

```powershell
docker compose stop app
```

Prometheus collecte `up=0`. Après 15 secondes d'état indisponible (plus le délai de scrape/évaluation), la règle AppDown devient Firing sur http://localhost:9090/alerts. Grafana affiche la disponibilité à 0. `HighErrorRate` se déclenche si le taux 5xx dépasse 20 % pendant 10 secondes, avec suffisamment de trafic et de scrapes. Les alertes sont évaluées par Prometheus ; aucun canal de notification externe ni Alertmanager n'est configuré.

```powershell
docker compose start app
```

Vérifier le retour à UP puis l'état Inactive de l'alerte. En cas de données manquantes après redémarrage, attendre quelques scrapes et générer du trafic.

## Questions théoriques

1. Log vs métrique : log = événement détaillé (message, heure, niveau) ; métrique = valeur numérique agrégée ou mesurée dans le temps (RAM, taux d'erreurs).
2. Les logs seuls ne suffisent pas : ils sont volumineux et ne donnent pas directement les tendances, les seuils, les taux et la disponibilité ; les métriques complètent le diagnostic.
3. Observabilité : capacité à comprendre l'état interne d'un système à partir de ses signaux externes (logs, métriques, traces). Ce TP ne met pas en place les traces distribuées.
4. Centraliser les logs simplifie les recherches, la corrélation d'événements et le diagnostic multi-services. Ici le fichier et les logs Docker sont collectables localement ; Loki serait une extension.
5. Monitoring = surveiller l'état du système ; alerting = détecter/notifier un état anormal selon une règle. Ici les états d'alerte sont consultables dans Prometheus, sans notification externe.

Captures : logs INFO/ERROR, `/metrics`, target UP, dashboard avec trafic réel, alerte Firing et récupération.

Arrêt : `docker compose down`.
