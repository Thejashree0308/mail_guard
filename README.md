# MailGuard – MERN Edition

MailGuard is an email phishing and safety detection console built with the MERN stack.

## Tech Stack

- MongoDB
- Express.js (Node.js backend)
- React + Vite (frontend)
- TailwindCSS + Framer Motion (neon cyber UI)
- JWT authentication

## Backend

Location: `backend/`

- Auth routes: `POST /api/auth/register`, `POST /api/auth/login`
- Analysis routes: `POST /api/analyze`, `GET /api/analyze/history`

### Run backend

```bash
cd backend
npm install
npm run dev
```

Make sure MongoDB is running and configure `.env` in `backend`:

```env
MONGO_URI=mongodb://localhost:27017/mailguard_mern
JWT_SECRET=super-secret-change-me
PORT=5000
```

## Frontend

Location: `frontend/`

- React cyber dashboard with risk gauge, phishing indicators and history timeline

### Run frontend

```bash
cd frontend
npm install
npm run dev
```

The app will usually be available at `http://localhost:5173`.

## GitHub

Initialize git in the project root and push:

```bash
cd d:/Projects/mail_guard_mern
git init
git add .
git commit -m "Initial MailGuard MERN commit"

git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```
