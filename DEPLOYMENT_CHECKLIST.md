# ENU CRAFTS Deployment Checklist

## Required environment variables

Backend:
- `MONGO_URI`: production MongoDB connection string.
- `FRONTEND_URL`: exact HTTPS frontend origin(s), comma-separated.
- `NODE_ENV=production`
- `SESSION_SECRET`: long random secret; rotate before launch.
- `PORT`: hosting provider port, if required.
- `UPLOAD_ROOT`: mounted persistent volume path containing `products`, `categories`, and `custom` directories.
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: only when initializing the existing admin account.

Frontend:
- `VITE_API_URL`: full HTTPS backend API URL ending in `/api`.

Repository folders:
- Frontend Root Directory: `frontend`
- Backend Root Directory: `backend`

## Before deployment

- Create a MongoDB Atlas production database/user and allow the production host.
- Set all backend variables in the hosting provider secret manager.
- Set `VITE_API_URL` during the frontend build.
- Set frontend hosting Root Directory to `frontend`.
- For Vercel, keep `frontend/vercel.json` for SPA route rewrites.
- Set backend hosting Root Directory to `backend`.
- Generate a new production `SESSION_SECRET`.
- Set `FRONTEND_URL` to the exact production frontend URL.
- Use HTTPS for frontend and backend.
- Configure a persistent mounted volume and set `UPLOAD_ROOT`.
- Keep existing local upload paths compatible; mounted volume must contain existing `products`, `categories`, and `custom` folders.
- Preserve existing MongoDB records and upload paths.
- Confirm custom reference images remain admin-only.
- Confirm CORS, secure cookies, CSRF, login/logout, request tracking, and admin status updates.
- Run frontend build/lint and backend syntax/start checks.

Local commands after restructuring:

```bash
cd frontend
npm install
npm run dev
npm run build
npm run lint

cd ../backend
npm install
npm start
```

## Persistent storage

The application supports a mounted persistent volume through `UPLOAD_ROOT`.

Example:

```text
UPLOAD_ROOT=/mnt/enu-crafts/uploads
```

The volume must contain:

```text
products/
categories/
custom/
```

If the host does not support persistent volumes, use object storage/CDN instead. Existing database paths such as `/uploads/products/...`, `/uploads/categories/...`, and `/uploads/custom/...` must remain compatible.

## After deployment

- Verify `/api/health`.
- Verify frontend can call production API.
- Verify login/logout and secure cookies.
- Verify CSRF POST/PATCH requests.
- Submit regular/custom requests.
- Verify guest tracking with POST body verification.
- Upload JPG/PNG/WebP product/category/custom images.
- Verify SVG rejection.
- Verify custom reference images are admin-only.
- Verify existing category/product/custom records still display.
