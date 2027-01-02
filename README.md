# Inventory Management Dashboard

A modern web-based Inventory Management Dashboard built using **Next.js**, **React**, and **Tailwind CSS**. This application allows users to efficiently manage inventory through a simple and responsive interface.

---

## Features

- Add, delete, search, and view products
- Responsive and user-friendly dashboard UI
- Refetch inventory and dashboard data after successful product mutations
- Search and filter functionality
- Next.js frontend and an Express/Prisma/PostgreSQL API


## Local development

Use an isolated PostgreSQL development database and Node.js 20 or later.
Create `server/.env` with your own local `DATABASE_URL`. Do not commit
database credentials or point local tests or seed commands at a production
database.

In the `server` directory:

```sh
npm ci
npx prisma generate
npm run build
npm start
```

The generated `server/dist` directory is not version-controlled; `npm run build`
recreates it from TypeScript. `npm start` also builds before launching.

The server listens on port 3001 by default (override via `PORT`). Apply
the Prisma migrations only to your intended development database before
using inventory data. The `GET /health` endpoint returns a liveness
response; it does not check database readiness. Use `GET /ready` to check
whether the shared Prisma client can execute a simple database query (200 when
ready, 503 otherwise). This is not a schema or migration check. The existing seed command
is not needed for tests and can alter database records.

In a second terminal, create `client/.env.local` containing:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```

Then, from the `client` directory:

```sh
npm ci
npm run dev
```

Run the client regression tests and static checks:

```sh
npm test
npm run lint
npm run build
```

From `server`, run `npm test` after generating the Prisma client. The
product HTTP tests use an in-memory store and do not contact PostgreSQL.

## Product images

Existing product images remain read-only; a placeholder is shown if an image is
missing. Product creation and deletion now update inventory records only.
Anonymous browser-side S3 upload and deletion have been disabled because a
product name is not a reliable object-ownership identifier and public writes
cannot be authorized safely in the browser. A future image-upload feature
should use authenticated backend authorization and product-specific object
keys rather than enabling public bucket writes.
