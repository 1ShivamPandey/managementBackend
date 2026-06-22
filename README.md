# ManageInventory Backend

Backend API for the ManageInventory frontend. All routes are mounted under `/api` and the local server runs on `http://localhost:3001`.

## Setup

```bash
npm install
cp .env.example .env
npm run seed
npm run dev
```

Default seeded admin:

```txt
email: admin@example.com
password: Admin@123
```

## Scripts

```bash
npm run dev
npm run build
npm start
npm run lint
npm run seed
```

## Docker

```bash
docker compose up --build
```

The compose file exposes the backend on `3001` and MongoDB on `27017`. The backend service is named `backend` for frontend compose compatibility.
