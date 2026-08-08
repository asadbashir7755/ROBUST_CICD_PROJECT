# Furnished Home Rental CI Pipeline

GitHub Actions pipeline and container setup for a three tier rental platform built
with React, Express and PostgreSQL. The application is my final year project. This
repo holds the CI and Docker work built on top of it.

The application itself is at
[furnished-home-rental](https://github.com/asadbashir7755/furnished-home-rental).

Portfolio: [committodeploy.dev](https://committodeploy.dev)

## What the pipeline does

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull
request to `main` and `master`, on `ubuntu-latest` with Node 20.

1. Backend: `npm ci`, then `npm test` (Jest and Supertest integration tests)
2. Frontend: `npm ci`, then `npm test -- --run` (Vitest)
3. Build check: `npm run build` on the frontend, so a change that passes tests but
   breaks the production build still fails

Dependency caching is keyed off each `package-lock.json` separately, so a backend
change does not invalidate the frontend cache.

This is CI only. It runs tests and checks the build. It does not deploy anywhere.
The workflow file is named "CI/CD Pipeline" but there is no registry push and no
deploy step yet. For a pipeline of mine that does build, publish and deploy, see
[wanderlust-jenkins-cicd](https://github.com/asadbashir7755/wanderlust-jenkins-cicd).

## Containers

[`docker-compose.yml`](docker-compose.yml) brings up all three tiers.

| Service | Build context | Port |
|---|---|---|
| frontend | `Frontend/Furnished Home Rental` | 80 |
| backend | `Backend` | 5000 |
| db | postgres image | 5432 |

## Running it

```bash
git clone git@github.com:asadbashir7755/fyp-github-actions-cicd.git
cd fyp-github-actions-cicd

cp Backend/.env.sample Backend/.env
# fill in real values, then:
docker compose up -d --build
```

Frontend on http://localhost, API on http://localhost:5000.

To run the tests the way CI runs them:

```bash
cd Backend && npm ci && npm test
cd "../Frontend/Furnished Home Rental" && npm ci && npm test -- --run && npm run build
```

## Tech stack

GitHub Actions, Docker, Docker Compose, Node.js 20, Express, React with Vite,
PostgreSQL, Jest, Supertest, Vitest

## Notes

`Backend/.env.sample` lists the variables you need. Never commit a real `.env`.
