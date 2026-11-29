# Atelier 5 — Docker

Node 22.12+, Docker Desktop. Installer avec `npm.cmd install`, puis `npm.cmd run build`.

```powershell
docker build -t angular-app:latest .
docker run --rm -d --name angular-demo -p 127.0.0.1:8080:80 angular-app:latest
docker stop angular-demo
docker compose up -d --build
docker compose ps
```

Application : http://localhost:8081 (8080 pour le conteneur seul). MongoDB : localhost:27017. Angular ne se connecte pas directement à MongoDB ; les deux services illustrent Compose. MongoDB sans authentification uniquement pour ce TP local. `docker compose down` arrête les services. Le workflow CI construit et extrait les fichiers statiques de l’image puis publie un artefact.

Dockerfile = instructions ; image = modèle ; container = instance ; Compose = gestion de plusieurs services.
