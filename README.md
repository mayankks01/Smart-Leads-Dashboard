# Lead Management Dashboard

Full-stack MERN lead management dashboard with JWT auth, RBAC, filtering, pagination, CSV export, and Docker.

## Stack

- Frontend: React, TypeScript, TailwindCSS
- Backend: Node.js, Express, TypeScript
- Database: MongoDB with Mongoose

## Structure

- `apps/backend` - REST API, auth, leads, export, dashboard summary
- `apps/frontend` - React dashboard UI

## Run locally

1. Copy `apps/backend/.env.example` to `apps/backend/.env` and update values.
2. Run `npm install` at the repo root.
3. Start MongoDB locally or use Docker.
4. Run `npm run dev`.

## Docker

Use `npm run docker:up` to start the full stack with MongoDB.

## Quick start

Install dependencies and run both apps locally (development):

```bash
npm install
# start backend (watch)
npm --prefix apps/backend run dev
# in a separate terminal, start frontend
npm --prefix apps/frontend run dev
```

Run the full stack with Docker Compose (requires Docker):

```bash
# build images and start services
docker-compose up --build

# stop and remove containers
docker-compose down
```

API base URL when running locally: `http://localhost:5000/api`

Frontend dev URL: `http://localhost:5173`

Notes:
- Copy `apps/backend/.env.example` to `apps/backend/.env` and set `MONGODB_URI` when not using Docker.
- The Docker setup uses a local `mongo` service and exposes ports `5000` (backend) and `4173` (frontend).
