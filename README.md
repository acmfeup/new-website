# ACM FEUP

The website of the ACM FEUP student chapter ([acmfeup.eu](https://acmfeup.eu)) and the API behind the ACM Platform, in one pnpm + Turborepo monorepo.

| Path              | Package           | What it is                                             |
| ----------------- | ----------------- | ------------------------------------------------------ |
| `apps/web`        | `@acmfeup/web`    | The public site. Next.js 15, React 19, Tailwind 4.     |
| `apps/api`        | `@acmfeup/api`    | The platform API. NestJS 12, Drizzle ORM, Postgres 18. |
| `packages/config` | `@acmfeup/config` | Shared TypeScript and Biome config.                    |

## Getting started

You need **Node 24** (see `.nvmrc`), **pnpm** (`npm install -g pnpm`, it switches itself to the version pinned in `package.json`) and **Docker Desktop**, running.

With Nix, run `nix develop`, or `direnv allow` once if your shell has direnv integration.

```bash
pnpm install
docker compose up -d --wait
pnpm db:migrate
pnpm dev
```

That's it, no `.env` needed: every setting has a local default. Then open:

- http://localhost:3000, the site
- http://localhost:3000/status, which should show both the API and the database as **Connected**
- http://localhost:4000/health, the API's health check

To override a setting, copy `.env.example` to `.env` at the repo root.

> `--wait` matters: without it, `db:migrate` can run before Postgres accepts connections and fail without printing an error.

### Test hub sign-in locally

- **Without Google credentials**, run `pnpm --filter @acmfeup/api auth:dev-login event_editor`. Open [the login page](http://localhost:3000/login), paste the printed snippet into the browser's developer console, then open [the hub](http://localhost:3000/hub). This tests the signed-in hub and sign-out, but skips Google OAuth.
- **To test Google OAuth**, set the development `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in your local `.env` and restart the API. The client must allow `http://localhost:4000/api/auth/callback/google`. Use a Workspace account whose email already exists in the local `users` table.

## Everyday commands

Run these from the repo root.

| Command            | What it does                                                  |
| ------------------ | ------------------------------------------------------------- |
| `pnpm dev`         | Web on `:3000` and API on `:4000`, both reloading on save     |
| `pnpm lint`        | Biome lint and format check                                   |
| `pnpm format`      | Format the whole repo                                         |
| `pnpm typecheck`   | TypeScript, no output                                         |
| `pnpm test`        | Vitest in every package                                       |
| `pnpm build`       | Production build of every package                             |
| `pnpm db:generate` | Write a migration from changes in `apps/api/src/db/schema.ts` |
| `pnpm db:migrate`  | Apply pending migrations                                      |
| `pnpm db:studio`   | Browse the local database                                     |
| `pnpm db:seed`     | Insert seed data                                              |
| `pnpm db:reset`    | Wipe the local database and migrate it from scratch           |

To run something in one package only: `pnpm --filter @acmfeup/api <script>`.

## Deploy

The web app deploys on Vercel. The API deploys itself: on every merge to `main` (a release PR from `dev`, see [CONTRIBUTING.md](CONTRIBUTING.md#releasing)), [`deploy-api.yml`](.github/workflows/deploy-api.yml) runs the same checks as a PR, then

1. builds `apps/api/Dockerfile` and pushes it to Artifact Registry,
2. runs the migrations as the `api-migrate` Cloud Run Job and waits for it,
3. deploys the new image to the `api` Cloud Run service (europe-west1, scales to zero, at most 2 instances) without traffic, checks its `/health`, and only then moves traffic to it.

If the migrations or the health check fail, the workflow stops and the previous version stays live. The database is on Neon (Frankfurt). Its connection string is stored only in Secret Manager (`database-url`): not in the repo, not in GitHub, and it never passes through the GitHub runner. GitHub gets short-lived credentials through Workload Identity Federation, and only for `deploy-api.yml` running on `main`. The code that workflow deploys runs with the connection string, so merging to `main` is as sensitive as holding the string itself.

Uploaded images go to the `acmfeup-public` bucket in Neon Object Storage, on the same `production` branch. Anyone can read an object by its URL; listing the bucket and writing to it need the keys, stored in Secret Manager as `s3-access-key-id` and `s3-secret-access-key`. The bucket's access level cannot be changed, so files that must stay private need a separate private bucket. Neon keys apply to the whole branch, not to one bucket.

The API is served at `https://api.acmfeup.eu`, not at its `run.app` address, so that it is on the same site as `www.acmfeup.eu`: cookies set from a `run.app` address would be third-party there, and Safari blocks them. This is a Cloud Run domain mapping, created by `infra/setup-gcp.sh`, plus a Cloudflare `CNAME api → ghs.googlehosted.com` record. That record must stay **DNS only** (grey cloud): Google issues and renews the certificate itself, and it cannot while Cloudflare proxies the name. The account that creates the mapping must first verify `acmfeup.eu` in Search Console (`gcloud domains verify acmfeup.eu`). `NEXT_PUBLIC_API_URL` on Vercel is `https://api.acmfeup.eu`. It is baked in at build time, so changing it needs a redeploy.

Vercel preview deployments cannot call the production API: `CORS_ORIGIN` only allows `acmfeup.eu` and `www.acmfeup.eu`. This is on purpose. A preview runs new frontend code, which should not run against the production API and its data, and a `*.vercel.app` pattern would also match other people's projects.

**Migrations run before the new code is live, so they must be backwards compatible with the API version currently running.** For the whole window between them, and after any rollback, the old code runs against the new schema. The rules are in [CONTRIBUTING.md](CONTRIBUTING.md#database-migrations).

The GCP side is created by [`infra/setup-gcp.sh`](infra/setup-gcp.sh). Run it once in Cloud Shell (`bash infra/setup-gcp.sh <PROJECT_ID>`), and set the three repository variables it prints, before the first merge that should deploy; until then the deploy workflow fails at authentication. Running it again is safe, and it is also how you rotate the database password: paste the new connection string when it asks, then run the Deploy API workflow by hand, so that the running instances pick up the new string.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening your first issue or PR. If you work with a coding agent, it should read [AGENTS.md](AGENTS.md).
