# ENU CRAFTS / enucraft

React + TypeScript customer/admin frontend with Express/Mongoose backend and MongoDB.

## Project structure

```text
frontend/   React/Vite customer and admin frontend
backend/    Express/Mongoose API and MongoDB models
```

## Local development

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend environment:

```text
VITE_API_URL=http://localhost:5000/api
```

Backend:

```bash
cd backend
npm install
copy .env.example .env
npm start
```

Set `MONGO_URI`, `FRONTEND_URL`, `NODE_ENV`, `SESSION_SECRET`, and optional `UPLOAD_ROOT` in `backend/.env`.

## Production

Use `DEPLOYMENT_CHECKLIST.md`.

Frontend hosting Root Directory:

```text
frontend
```

Backend hosting Root Directory:

```text
backend
```

Build frontend:

```bash
cd frontend
npm run build
```

Start backend:

```bash
cd backend
npm start
```

## Security

- Actual `.env` files are ignored and must never be committed.
- Production `SESSION_SECRET` must be new and long.
- Admin initialization uses `backend/scripts/initAdmin.js`.
- Custom request reference images are admin-only.
- Production uploads require persistent storage or object storage/CDN.
