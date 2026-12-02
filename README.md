# DevOps - ENSAM

## CI/CD Status

[![Atelier 03 CI](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-03-ci.yml/badge.svg?branch=main)](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-03-ci.yml)

[![Atelier 05 Docker](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-05-ci.yml/badge.svg?branch=main)](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-05-ci.yml)

[![Atelier 06 CI](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-06-ci.yml/badge.svg?branch=main)](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-06-ci.yml)

[![Security Audit](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-06-security.yml/badge.svg?branch=main)](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-06-security.yml)

[![Monitoring](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-07-monitoring.yml/badge.svg?branch=main)](https://github.com/Achrafhammou-dev/Devops-Ensam/actions/workflows/atelier-07-monitoring.yml)

## Ateliers

| Atelier | Objectif | Technologies |
|---|---|---|
| 03 | Integration continue | Angular, GitHub Actions, ESLint, Karma |
| 05 | Conteneurisation et livraison | Docker, Docker Compose, Nginx |
| 06 | Configuration et securite | GitHub Secrets, Variables, npm audit |
| 07 | Monitoring et observabilite | Node.js, MongoDB, Prometheus, Grafana |

## Prerequisites

- Git
- Node.js 22
- npm
- Docker Desktop
- GitHub CLI

## Angular Applications

Open atelier-03, atelier-05 or atelier-06:

    npm ci
    npm start

## Quality Checks

    npm run lint
    npm run test:ci
    npm run build

## Security Audit - Atelier 06

    npm audit --audit-level=moderate

## Monitoring - Atelier 07

    Copy-Item .env.example .env
    docker compose up -d --build

- API: http://localhost:3000/health
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3001

## DevOps Workflow

Feature Branch -> Pull Request -> Automated Checks -> Merge

## Academic Context

ENSAM Casablanca
Master Data Science et Systemes d'Information
Module DevOps
