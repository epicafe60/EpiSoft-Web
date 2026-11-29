# EpiSoft-Web

Web rewrite of EpiSoft, the management suite of the Épicafé de Montjavoult.
The functional reference is [docs/specifications.md](docs/specifications.md) (in French).
Decisions taken while building are recorded in [docs/adr/](docs/adr/).

## Layout

| Folder            | Content                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------ |
| `apps/web`        | React 19 + Vite single-page app (TanStack Router/Query, Tailwind, shadcn-style components) |
| `apps/api`        | Node + Fastify API; also serves the built web app in production                            |
| `packages/shared` | Zod schemas and pure business rules, used by both sides                                    |
| `packages/db`     | Drizzle schema, SQL migrations (`drizzle/`), legacy migration script                       |
| `deploy/db`       | PostgreSQL 17 container (local and server)                                                 |
| `docker`          | Application image, full-stack compose file, Caddy                                          |

## Getting started (local)

Requirements: Node 22+, pnpm 10 (`npm i -g pnpm@10`), Docker Desktop.

```sh
cd deploy/db && docker compose up -d && cd ../..   # PostgreSQL, see deploy/db/README.md
cp .env.example .env                                # then put EPISOFT_APP_PASSWORD in DATABASE_URL
pnpm install
pnpm db:migrate                                     # create or upgrade the schema
pnpm legacy:migrate --dry-run                       # optional: preview the legacy import
pnpm legacy:migrate                                 # import members from EpiSoft (read-only on MariaDB)
pnpm --filter @episoft/api user:invite <Identifiant> --grant-admin   # first administrator
pnpm dev                                            # API on :3000, web app on http://localhost:5173
```

`user:invite` prints a link, valid for one hour, to set the password. No password is ever
migrated from EpiSoft (spec §6.3). Without SMTP settings, e-mails are written to the API log.

Optional Web Push notifications ("order ready", membership and low-cagnotte reminders): set
`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` (`mailto:…`) in the API environment;
generate the pair with `npx web-push generate-vapid-keys`. Without them push is simply off.

Daily alerts (best-before dates, low cagnotte, failing integrity checks) are sent each morning
from 7:00 (Paris) by the API itself, once per day; they are enabled under Administration › Paramètres.

## Using it for another association

The name of the software, the short name of the association, the logo and the main colour are settings
(Administration › Paramètres › Identité de l’application); the full name, address, SIREN and RNA are in
« Identité de l’association »; the wording of e-mails and PDF documents is edited in Administration. The
values shipped are those of the Épicafé de Montjavoult. The time zone of the shop is a setting too
(Europe/Paris by default). See ADR 0015 for what is still assumed French (currency, chart of accounts,
VAT rates).

## Everyday commands

| Command                                               | Does                                                                            |
| ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| `pnpm dev`                                            | API (watch mode) and web app with hot reload                                    |
| `pnpm test`                                           | Unit tests, and API integration tests on a throwaway PostgreSQL (Docker needed) |
| `pnpm lint` / `pnpm typecheck` / `pnpm format`        | Code quality                                                                    |
| `pnpm db:generate`                                    | Generate a migration after editing `packages/db/src/schema.ts`                  |
| `pnpm db:migrate`                                     | Apply migrations                                                                |
| `pnpm legacy:migrate [--dry-run] [--local\|--remote]` | Re-run the legacy import (idempotent); report in `exports/`                     |

## Legacy migration (Lot 0 scope)

Regions, communes, households, members, roles, login history and the cash float.
The script only sends `SELECT` statements to MariaDB (the session is also set read-only),
runs in one PostgreSQL transaction and can be replayed: rows are matched on their legacy id.
On a re-run, roles that exist in EpiSoft follow EpiSoft; `STATS` and `ADMIN`, which only
exist in v2, are kept. The Excel report lists counts and anomalies (shared QR codes,
postcode mismatches, unknown permissions…).

Cagnotte (R-CAG-02): from the first day of the real ticket history, balances are debited from the
migrated tickets themselves; the legacy `01011` debits of that period, which did not always match
the tickets, are not imported. Older debits are kept as they are.
The legacy software prevails on the balance (decision of 2026-11-29): when the rebuilt balance differs
from `ADHSOLDE`, one visible entry (« Reprise : solde de l’ancien logiciel ») brings it back; the report
lists each household, and the accounting export of the allocations leaves these entries out.

Services sold at the till (`01001`, `01002`, `01004`) stay on sale, and ticket lines written without
the leading zero (`1001`) are attached to them.

The import follows the rules of the new application without inventing anything: the products of the
food universes (1 to 4) are marked as food on creation (allergens and ingredients left to complete);
the opening stock enters at the known purchase price (weighted average cost); each supplier invoice
is taken over under one VAT regime, `--vat-regime LIABLE|FRANCHISE|EXEMPT` (default **EXEMPT**, to be
confirmed with the accountant), which also becomes the regime in force when none is recorded yet; under
LIABLE only, each invoice gets a breakdown by VAT rate rebuilt from its three totals (exact on one
standard rate, estimated on two rates otherwise, said in the report); tickets keep no seal (ADR 0016). The Excel report has a
« Conformité » sheet listing what a person still has to complete: « bio » products without
certificate, « local » products without justification, prices below cost, members with no consent
trace.

## Deployment

`docker/compose.yml` brings up PostgreSQL (from `deploy/db`), the application and Caddy
(HTTPS) with one command; migrations run when the application starts:

```sh
cd docker && cp .env.example .env   # fill it in
docker compose up -d --build
```

Deployment to the MinisForum is not done yet (see CLAUDE.md): it also hosts the production
MariaDB, and the HTTP/HTTPS ports and the address must be chosen first (open question Q9).
