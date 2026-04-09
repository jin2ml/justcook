# Repository Guidelines

## Project Structure & Module Organization
- `src/app/` contains Next.js App Router entrypoints, shared layout, and global styles. Route files follow Next conventions such as `page.tsx` and nested route folders like `src/app/cook/`.
- `src/features/` groups business logic by domain (`home`, `cook`, `feedback`, `meals`). Keep view models, actions, and tests close to the feature they belong to.
- `src/lib/` holds shared utilities such as Prisma access, auth helpers, and formatting.
- `prisma/` contains `schema.prisma`, local seed data, and the development SQLite database.
- Tests are colocated as `*.test.ts` or `*.test.tsx`.

## Build, Test, and Development Commands
- `npm run dev` — start the local development server.
- `npm run build` — create a production build; run before merging UI or routing changes.
- `npm run start` — serve the built app locally.
- `npm run lint` — run ESLint with the Next.js config.
- `npm test` — run the full Vitest suite.
- `npm run test:watch` — run tests in watch mode while iterating.
- `npm run prisma:push` / `npm run db:seed` — update and seed the local Prisma database.

## Coding Style & Naming Conventions
- Use TypeScript with 2-space indentation and semicolons omitted, matching the existing codebase.
- Prefer named exports for shared functions and feature utilities.
- React components use PascalCase; helpers and actions use camelCase.
- Keep route modules thin: put data shaping in `src/features/**/data.ts` and shared helpers in `src/lib/`.
- Use the `@/*` path alias for imports from `src/`.

## Testing Guidelines
- Frameworks: Vitest + Testing Library (`jsdom` environment).
- Name tests `*.test.ts` or `*.test.tsx` and colocate them with the code they cover.
- Prefer behavior-focused tests (visible text, user flows, domain rules) over implementation details.
- Run `npm test` and `npm run lint` before committing; run `npm run build` for route, layout, or styling changes.

## Commit & Pull Request Guidelines
- Follow the existing Conventional Commit style, e.g. `feat: refresh justcook interface`, `fix: correct meal status copy`.
- Keep commits focused and explain user-visible impact.
- PRs should include: a short summary, verification steps (`npm run lint`, `npm test`, `npm run build`), and screenshots/GIFs for UI changes.

## Security & Configuration Tips
- Never commit `.env`, local database files, or generated folders such as `.next/` and `.superpowers/`.
- Required local env values include `DATABASE_URL` and `COOK_PASSCODE`.
- Treat `prisma/dev.db` as disposable local state; reseed instead of editing it manually when possible.
