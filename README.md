# Dashtory — inventory intelligence dashboard

Next.js / React / Redux Toolkit Query frontend; Express / TypeScript API; Prisma / PostgreSQL persistence. The project began as a BCA team inventory dashboard, with an AI-assisted improvement pass on a separate branch.

## What's improved

- Create, edit and delete products with server-owned IDs, typed validation, case-insensitive search and actionable error responses.
- Transaction history is preserved: deleting a product referenced by sales or purchases returns HTTP 409, rather than silently deleting financial history.
- Stock health: zero-unit and low-stock (1–10 units) flags, catalogue filters and total retail stock value (list price × units, not accounting valuation).
- Responsive operational overview, chronological charts, Indian rupee formatting and no hardcoded growth metrics.
- Safe image placeholders; optional existing read-only image origin. Anonymous S3 PUT/DELETE calls are removed. Authenticated image management is future work.
- Repeatable local PostgreSQL setup, unit tests and PostgreSQL-backed HTTP integration checks in CI.

## Run locally

Requires Node.js 22 and a local PostgreSQL instance (Docker optional). Do not point these instructions at a production database.

1. From repository root: `docker compose up -d db`.
2. In `server`, copy `.env.example` to `.env`, then run `npm ci`, `npx prisma generate`, `npx prisma migrate deploy` and `npm run dev`. Optional: `npm run seed` populates demo data; the seed script is restricted to the local demo database and skips existing IDs without clearing tables.
3. In `client`, copy `.env.example` to `.env.local`, then run `npm ci` and `npm run dev`. Browse to http://localhost:3000.
4. In `server` run `npm test`; in `client` run `npx tsc --noEmit` and `npm run build`.

## Product API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /products?search=term | List products, optionally search by name |
| POST | /products | Create; JSON name, price, stockQuantity, optional rating |
| PUT | /products/:productId | Replace editable fields |
| DELETE | /products/:productId | Remove only if no sales/purchase references |

Invalid payloads return 400, missing IDs 404, referenced product deletion 409. The existing schema is unchanged.

## Scope and limitations

This is a local-development portfolio application, not a production-ready multi-tenant service. Existing endpoints do not have authentication or authorization. Do not expose it to the public internet without implementing access controls, CSRF protections where applicable, validated deployment configuration and secure image upload. No production AWS resources were modified in this improvement pass. Historical summaries are existing database snapshots, not live financial statements.
