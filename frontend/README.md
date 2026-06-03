# MERN Authentication App

A full-stack authentication application built with React + Vite on the frontend and Express + MongoDB + Redis on the backend.

## Overview

This repo includes:

- `backend/` — Express server with email verification, OTP-based login, JWT session management, CSRF protection, rate limiting, and Redis-backed session state.
- `frontend/` — React app using Vite, React Router, axios, Framer Motion, and toast notifications.

## Backend features

- Express v5 API with JSON request parsing and cookie support
- MongoDB user model via Mongoose
- Redis for:
  - email verification token storage
  - OTP storage and expiration
  - login/register rate limiting
  - session tracking and refresh token validation
  - CSRF token validation
- Email delivery via Nodemailer
- Input validation with Zod
- Auth routes:
  - `POST /api/v1/register`
  - `POST /api/v1/verify/:token`
  - `POST /api/v1/login`
  - `POST /api/v1/request-otp`
  - `GET /api/v1/me`
  - `POST /api/v1/logout`
  - `POST /api/v1/refresh`
  - `POST /api/v1/refresh-csrf`
  - `GET /api/v1/admin`

## Frontend features

- React + Vite single-page app
- Auth-aware routing with React Router
- Login, register, OTP verification, and account verification screens
- Axios calls with `withCredentials` enabled for cookie-based auth
- Auth state managed in `src/context/AppContext.jsx`

## Environment variables

### Backend `.env`

The backend expects:

- `PORT`
- `MONGO_URI`
- `REDIS_URL`
- `FRONTEND_URL`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `JWT_SECRET`
- `REFRESH_SECRET`

### Frontend

- `VITE_SERVER_URL` — optional backend base URL (defaults to `http://localhost:5000`).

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

## Notes

- The backend uses email verification and OTP login flows.
- Cookies are used for `accessToken`, `refreshToken`, and `csrfToken`.
- The application includes a protected admin endpoint and session validation logic.
- Some frontend components and routes are currently implemented but may require refinement to align with backend endpoint names and complete auth flow wiring.

## Project structure

- `backend/index.js` — backend entrypoint and middleware setup
- `backend/config/db.js` — MongoDB connection
- `backend/config/generateToken.js` — JWT and CSRF generation
- `backend/config/sendMail.js` — SMTP mail sender
- `backend/config/html.js` — email templates
- `backend/config/zod.js` — validation schemas
- `backend/controllers/user.js` — auth controllers
- `backend/middlewares/isAuth.js` — authentication middleware
- `backend/Routes/user.js` — API routes
- `frontend/src/App.jsx` — main React routes
- `frontend/src/context/AppContext.jsx` — auth context and user fetch
- `frontend/src/apiInterceptor.js` — axios interceptor for token refresh and CSRF
- `frontend/src/pages/` — UI pages for login, register, OTP, verification, and dashboard
