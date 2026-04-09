# Docker Support Implementation Plan

> Inline execution for this session.

1. Add `.dockerignore` to keep build context lean and exclude local state.
2. Add `Dockerfile` for production build and runtime on port 3000.
3. Add `docker-compose.yml` with host port `5001:3000`, Prisma env vars, and `./prisma` bind mount.
4. Validate with `docker-compose config`, `docker-compose build`, and `docker-compose up` plus an HTTP check on `localhost:5001`.
