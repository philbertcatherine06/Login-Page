# DreamBoard

Login flow for a productivity workspace. React (Vite) talks to an Express API that checks mock credentials. No database.

```
dreamboard/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.jsx
│   │   │   └── Signup.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env
│   └── package.json
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
└── README.md
```

## Run locally

```bash
cd backend
npm install
npm start
```

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173  
API: http://localhost:5001 (`POST /api/login`, `POST /api/signup`, `POST /api/forgot-password`, `POST /api/reset-password`)

Live: https://login-page-eta-kohl.vercel.app

## Demo credentials

| Email | Password |
| --- | --- |
| philbert@dreamboard.com | dream12 |
| demo@dreamboard.com | dream12 |

## Flow

Login → frontend validation → `POST /api/login` → mock check → dashboard on success, error banner on failure.

Forgot password → `POST /api/forgot-password` → mock reset token → set a new password on `/reset-password` → sign in. (No email is sent; this is in-memory for the demo.)
