# Docker Support Design

- Goal: run JustCook in Docker and expose it on host port 5001 while keeping the app listening on container port 3000.
- Runtime: Next.js production server + SQLite via Prisma.
- Approach: add a multistage Dockerfile, a .dockerignore, and a docker-compose.yml with `5001:3000` and a bind mount for `./prisma:/app/prisma`.
- Data: keep `DATABASE_URL=file:./dev.db`; on container startup run `prisma db push` so the SQLite file is created if missing.
- Non-goals: no business-logic changes, no database engine migration, no route changes.
