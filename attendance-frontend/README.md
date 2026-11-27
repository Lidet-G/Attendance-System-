# Merha Attendance: frontend

React + Vite + TypeScript + Tailwind + React Router + TanStack Query, built to match the
`Attendance-Tracker` Express/Mongo backend exactly as it is.

## Run it

```bash
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # http://localhost:5173
```

In development Vite proxies `/api` to `VITE_API_URL`, so the backend's missing CORS middleware does not matter.
For a production build either enable CORS on the server or serve both behind one reverse proxy
(see `BACKEND_PATCHES.md`).

```bash
npm run typecheck
npm run build
```

## Layout

```
src/
  api/          one module per backend route file (auth, students, attendance, schedules)
  auth/         AuthContext (session, expiry countdown, 401 handling), route guards, return-to logic
  components/
    layout/     AdminLayout (sidebar), StudentLayout (top nav), SessionExpiryBanner
    ui/         Button, TextField, Alert, Toast, StatusPill, BrandMark, Avatar, Spinner
  lib/
    http.ts       single fetch wrapper (Bearer token, 401/403 hooks, JSON + HTML tolerant)
    errors.ts     error normalizer (message / messsage / errors[] / HTML / E11000 / network)
    adapters.ts   response-shape adapters (list vs data, sucess, success:'true', ...)
    ethiopian.ts  Gregorian -> Ethiopian calendar
    format.ts     UTC date keys, Addis Ababa clock, Ethiopian labels
  pages/        Login, Forbidden, NotFound
  routes/       adminRoutes / studentRoutes / sharedRoutes (screen routes are registered here)
```
