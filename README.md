# MERN Authentication Project

This repository contains a full-stack authentication application with separate frontend and backend folders.

## Project overview

- `backend/` — Node.js + Express server for user authentication.
- `frontend/` — React + Vite SPA for registration, login, OTP verification, and account access.

## Key features

- User registration with email verification
- OTP-based login flow
- JWT-based session handling with refresh tokens
- CSRF protection via token validation
- Redis-backed session state, rate limiting, and temporary verification/OTP storage
- Email delivery using Nodemailer and Gmail SMTP
- Auth-aware frontend routing and toast notifications

## Backend details

The backend includes:

- `backend/index.js` — server entrypoint with Express, CORS, cookie parsing, and Redis init
- `backend/config/db.js` — MongoDB connection setup
- `backend/config/generateToken.js` — access/refresh token creation, session storage, and CSRF cookie generation
- `backend/config/csrfMiddleware.js` — CSRF token creation and verification middleware
- `backend/config/sendMail.js` — SMTP email sending
- `backend/config/html.js` — email templates for verification and OTP
- `backend/config/zod.js` — request validation schemas
- `backend/controllers/user.js` — registration, email verification, login, OTP verification, profile, refresh, logout
- `backend/middlewares/isAuth.js` — JWT auth middleware and admin access guard
- `backend/Routes/user.js` — auth API routes

## Frontend details

The frontend includes:

- `frontend/src/main.jsx` — React app entrypoint
- `frontend/src/App.jsx` — route definitions and error boundary
- `frontend/src/context/AppContext.jsx` — user state, auth state, and `me` endpoint fetch
- `frontend/src/apiInterceptor.js` — axios setup for credentials, CSRF header injection, and token refresh handling
- `frontend/src/pages/` — UI pages for login, register, OTP verification, account verification, and dashboard

## Environment variables

### Backend

Create `backend/.env` with:

- `PORT` — backend port (default 5000)
- `MONGO_URI` — MongoDB connection string
- `REDIS_URL` — Redis connection string
- `FRONTEND_URL` — frontend origin, e.g. `http://localhost:5173`
- `SMTP_USER` — email account used to send verification/OTP emails
- `SMTP_PASSWORD` — SMTP password or app password
- `JWT_SECRET` — secret for access token signing
- `REFRESH_SECRET` — secret for refresh token signing

### Frontend

Create `frontend/.env` with:

- `VITE_SERVER_URL` — optional backend base URL (defaults to `http://localhost:5000`)

## Run locally

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the frontend in your browser at the Vite dev server URL, typically `http://localhost:5173`.

## Notes

- The backend uses cookies for `accessToken`, `refreshToken`, and `csrfToken`.
- The login flow sends an email OTP after verifying credentials.
- Redis stores verification tokens, OTPs, session state, and rate limiting keys.
- The frontend currently uses `axios` with `withCredentials: true` for all auth calls.

## Recommended improvements

- Align the frontend verification route and backend endpoint naming consistently
- Add better error handling on account verification page
- Implement refresh token endpoint usage in the frontend when access tokens expire
- Add tests and production-ready environment separation

