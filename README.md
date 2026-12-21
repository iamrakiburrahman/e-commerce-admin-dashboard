# E-Commerce Admin Dashboard

React + Vite + Tailwind CSS v4 + TanStack Query + Axios + Recharts.

## Run
```
npm install
cp .env.example .env     # set VITE_API_URL (e.g. https://your-backend.com/api/v1)
npm run dev              # http://localhost:5173
```

## Deploy (Netlify)
- Build command `npm run build`, publish dir `dist` (already in netlify.toml)
- Set env var `VITE_API_URL` in Netlify site settings, then redeploy.
- Backend CORS (src/app.ts) must include the Netlify URL.

Login with an ADMIN / SUPER_ADMIN account (create with `npm run seed` in the backend).
