# SkillConnect

SkillConnect connects customers with local service professionals. The project is split into a React/Vite frontend and an Express/Mongoose REST API.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- MongoDB locally, or a MongoDB Atlas connection string

## Configure MongoDB and the API

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGODB_URI` to either:
   - Local MongoDB: `mongodb://127.0.0.1:27017/skillconnect`
   - MongoDB Atlas: your Atlas connection string, with a database user and network access configured in Atlas.
3. Replace `JWT_SECRET` with a long random value (at least 32 characters). Never commit `backend/.env`.
4. Set `CLIENT_ORIGIN=http://localhost:5173`.
5. To initialize the protected admin account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters). The account is created or updated when the API starts. Registration through the app cannot create an admin.

## Install and run

Open two terminals from the project root.

Terminal 1 — API:

```powershell
cd backend
npm install
npm run dev
```

Terminal 2 — web app:

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. Vite forwards `/api` requests to `http://localhost:5000`.

For production builds, run `npm run build` in `frontend`. Start the API with `npm start` in `backend`.

## Production deployment

- **Vercel:** Set the project root directory to `frontend`, the build command to `npm run build`, and the output directory to `dist`. Set `VITE_API_URL` to `https://kamaleshct1-1.onrender.com/api`. The `frontend/vercel.json` rewrite serves the SPA for direct routes such as `/register`, `/login`, and `/dashboard`.
- **Render:** Set the service root directory to `backend`, the build command to `npm ci`, and the start command to `npm start`. Configure `MONGODB_URI` and a `JWT_SECRET` of at least 32 characters. Set `CLIENT_ORIGIN=https://kamaleshct1-iota.vercel.app` (additional comma-separated origins are supported).

Provider accounts are created with the `provider` role, but listings remain hidden from the public providers endpoint until the profile is completed, marked verified by an admin, and available. An empty `providers` array is therefore valid when no listings meet those conditions.

## Workflows

- Customers register, search verified providers by service/category/location, send requests, cancel pending requests, track status, and review completed bookings.
- Providers register, complete their profile, set availability, and manage requests (accept, decline, complete). Provider listings are public only after admin verification.
- Admins sign in using the configured admin account and can review listings, users, bookings, and customer reviews; verify/reject providers; and remove listings, reviews, or user accounts.

Passwords are hashed with bcrypt. Protected API routes use signed JWT bearer tokens, and role authorization is enforced server-side. Data is stored in MongoDB.

To add general-job demo providers for local development, configure `backend/.env` and run:

```powershell
cd backend
npm run seed
```

## API overview

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- `GET /api/providers`, `GET /api/providers/:id`, `GET /api/providers/my-profile`, `POST|PUT /api/providers/profile`
- `POST /api/bookings`, `GET /api/bookings/customer`, `GET /api/bookings/provider`, `PUT /api/bookings/:id/status`, `DELETE /api/bookings/:id`
- `POST /api/reviews`, `GET /api/reviews/provider/:id`, `GET /api/reviews/mine`
- Admin routes under `/api/admin` for users, providers, bookings, reviews, and statistics
- `GET /api/health`

## Validate

```powershell
cd frontend
npm run build
npm run lint
```

The API uses Node's built-in syntax check when needed, for example `node --check server.js` from `backend`. The API requires a reachable MongoDB instance and configured environment variables to start.

## Project layout

```text
backend/
  config/ controllers/ middleware/ models/ routes/
  server.js
frontend/
  src/components/ src/context/ src/layouts/ src/pages/ src/services/
  src/App.jsx src/main.jsx
```
# Kamalesh_projectleap_SkillConnect 
