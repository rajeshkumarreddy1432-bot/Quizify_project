# QUIZIFY – Making Learning Interactive
## Complete Project Architecture & Implementation Plan

---

## 1. System Architecture Overview

QUIZIFY uses a classic **MERN** (MongoDB, Express.js, React.js, Node.js) three-tier architecture:

```
+-------------------------------------------------------------------+
|                        FRONTEND (React.js)                        |
|  HTML5 / CSS3 (Blue & Purple Theme) / JavaScript (ES6+) / Vite   |
|  - AuthContext (JWT session)    - Responsive Navbar & Pages       |
|  - Student Dashboard & Player   - History, Leaderboard & Admin UI |
+---------------------------------+---------------------------------+
                                  | HTTP / JSON (REST API + JWT)
                                  v
+-------------------------------------------------------------------+
|                    BACKEND (Node.js + Express.js)                 |
|  - Auth Routes (/api/auth)      - Quiz Routes (/api/quizzes)      |
|  - Attempt & History (/api/attempts) - Leaderboard (/api/leaderboard)
|  - JWT & Role Middleware        - Auto Score Grading Engine       |
+---------------------------------+---------------------------------+
                                  | Mongoose ODM
                                  v
+-------------------------------------------------------------------+
|                        DATABASE (MongoDB)                         |
|  Collections:                                                     |
|  1. users     (students & admins, bcrypt-hashed passwords)        |
|  2. quizzes   (subjects, metadata, embedded MCQ questions)        |
|  3. attempts  (student answers, auto-calculated scores, history)  |
+-------------------------------------------------------------------+
```

---

## 2. Folder Structure

```text
quizify/
├── .gitignore                    # Excludes .env, node_modules, dist, and log files
├── ARCHITECTURE.md               # Architecture & beginner-friendly plan
├── README.md                     # Setup, environment variables, and Vercel deployment guide
├── package.json                  # Root scripts (npm run dev / test / build / seed)
├── scripts/
│   └── dev.mjs                   # Launches server and client together locally
├── client/                       # Frontend React application (Vite)
│   ├── .env.example              # Optional VITE_API_URL template for production
│   ├── index.html                # Main HTML shell + Google Fonts (Inter/Poppins)
│   ├── package.json              # React, React Router, Vite, Vitest dependencies
│   ├── vercel.json               # SPA fallback rewrite to /index.html
│   ├── vite.config.js            # Dev proxy (/api -> http://localhost:5000)
│   └── src/
│       ├── main.jsx              # React entry point
│       ├── App.jsx               # Route definitions & layout wrapper
│       ├── styles/
│       │   └── global.css        # Blue & purple education theme + responsive rules
│       ├── context/
│       │   └── AuthContext.jsx   # Global auth state (login, register, logout)
│       ├── services/
│       │   └── api.js            # Fetch wrapper using VITE_API_URL + Bearer token
│       ├── components/
│       │   ├── Navbar.jsx        # Responsive header + mobile drawer menu
│       │   ├── Footer.jsx        # Education-themed footer
│       │   ├── ProtectedRoute.jsx# Guards student & admin routes
│       │   ├── QuizCard.jsx      # Subject-wise quiz card component
│       │   └── QuizFormModal.jsx # Admin Create / Edit quiz builder form
│       ├── pages/
│       │   ├── HomePage.jsx      # Landing page ("QUIZIFY – Making Learning Interactive")
│       │   ├── LoginPage.jsx     # Student & Admin login form
│       │   ├── RegisterPage.jsx  # Student registration form
│       │   ├── DashboardPage.jsx # Student dashboard (stats + subject quiz browser)
│       │   ├── QuizPlayPage.jsx  # Interactive MCQ runner with timer & progress
│       │   ├── ResultPage.jsx    # Auto-graded score breakdown & answer review
│       │   ├── HistoryPage.jsx   # Student's past quiz attempts
│       │   ├── LeaderboardPage.jsx# Global & subject-wise rankings
│       │   └── AdminDashboardPage.jsx # Admin quiz CRUD management
│       └── tests/
│           └── App.test.jsx      # Automated frontend UI & routing tests
└── server/                       # Backend Node.js + Express.js API
    ├── api/
    │   └── index.js              # Vercel serverless entry exporting Express app
    ├── package.json              # Express, Mongoose, bcryptjs, jsonwebtoken, cors
    ├── vercel.json               # Routes all requests to /api/index.js
    ├── .env.example              # PORT, MONGO_URI, JWT_SECRET template
    └── src/
        ├── app.js                # Express app setup (CORS, DB middleware, routes, error handler)
        ├── index.js              # Local DB connection + HTTP server startup
        ├── config/
        │   └── db.js             # Cached Mongoose connection helper (defaults dbName: quizify)
        ├── models/
        │   ├── User.js           # User schema (student / admin)
        │   ├── Quiz.js           # Quiz + embedded Question schema
        │   └── Attempt.js        # Attempt schema (score, percentage, answers)
        ├── middleware/
        │   └── auth.js           # verifyToken & requireAdmin middleware
        ├── routes/
        │   ├── authRoutes.js     # POST /register, POST /login, GET /me
        │   ├── quizRoutes.js     # GET quizzes, play quiz, submit & admin CRUD
        │   ├── attemptRoutes.js  # GET /my history & single attempt details
        │   └── leaderboardRoutes.js # GET top performers (all or by subject)
        ├── utils/
        │   ├── seed.js           # CLI entry for starter seed
        │   └── seedData.js       # Sample subject quizzes & demo accounts
        └── tests/
            ├── unit.test.js      # Automated unit, CORS, handler, and route guard tests
            └── integration.test.js # Full MongoDB CRUD & scoring integration tests
```

---

## 3. Database Schema Design (MongoDB + Mongoose)

### A. `User` Collection
| Field | Type | Rules / Notes |
|---|---|---|
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, lowercase |
| `passwordHash` | String | Required, hashed with `bcryptjs` (never returned in JSON) |
| `role` | String | Enum `["student", "admin"]`, default `"student"` |
| `createdAt` | Date | Auto-generated timestamp |

### B. `Quiz` Collection
| Field | Type | Rules / Notes |
|---|---|---|
| `title` | String | Required (e.g., "JavaScript Fundamentals") |
| `subject` | String | Required, indexed (e.g., "Computer Science", "Mathematics") |
| `description` | String | Short overview of the quiz |
| `difficulty` | String | Enum `["Beginner", "Intermediate", "Advanced"]` |
| `timeLimitMinutes` | Number | Default `10` |
| `questions` | Array | Embedded subdocuments (at least 1 question): |
| ↳ `questionText` | String | Required |
| ↳ `options` | [String] | Exactly 4 options |
| ↳ `correctOptionIndex` | Number | Integer `0..3` (stripped when sending quiz to students!) |
| ↳ `explanation` | String | Optional explanation shown after submission |
| `createdBy` | ObjectId | Reference to `User` |
| `createdAt / updatedAt` | Date | Mongoose `timestamps: true` |

### C. `Attempt` Collection
| Field | Type | Rules / Notes |
|---|---|---|
| `user` | ObjectId | Ref `User`, indexed |
| `quiz` | ObjectId | Ref `Quiz`, indexed |
| `quizTitle` | String | Snapshot so history stays readable even if quiz is edited |
| `subject` | String | Snapshot of quiz subject |
| `answers` | [Number] | Index chosen per question (`-1` if unanswered) |
| `score` | Number | Auto-calculated count of correct answers |
| `totalQuestions` | Number | Total questions in that quiz |
| `percentage` | Number | `Math.round((score / totalQuestions) * 100)` |
| `timeTakenSeconds` | Number | Duration spent on quiz |
| `completedAt` | Date | Default `Date.now` |

---

## 4. REST API Contract

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new student (`name`, `email`, `password`). Returns `{ token, user }`.
- `POST /api/auth/login` — Authenticate student or admin (`email`, `password`). Returns `{ token, user }`.
- `GET /api/auth/me` — Get current logged-in user profile (Protected).

### Quizzes (`/api/quizzes`)
- `GET /api/quizzes` — List quizzes with optional `?subject=` and `?search=` filters (Protected). Returns quiz metadata + question count (no answers).
- `GET /api/quizzes/:id` — Fetch a quiz for taking: strips `correctOptionIndex` and `explanation` so students cannot cheat via network inspection (Protected).
- `GET /api/quizzes/:id/admin` — Fetch full quiz including `correctOptionIndex` for editing (Admin only).
- `POST /api/quizzes` — Create a new quiz with questions (Admin only).
- `PUT /api/quizzes/:id` — Update quiz details or questions (Admin only).
- `DELETE /api/quizzes/:id` — Delete a quiz (Admin only).
- `POST /api/quizzes/:id/submit` — Submit `{ answers, timeTakenSeconds }`. Backend automatically grades answers, stores `Attempt`, and returns score + question-by-question review (Protected).

### Attempts & History (`/api/attempts`)
- `GET /api/attempts/my` — Get logged-in student's quiz history + summary stats (Protected).
- `GET /api/attempts/:id` — Get detailed breakdown of a specific past attempt (Protected, owner or admin).

### Leaderboard (`/api/leaderboard`)
- `GET /api/leaderboard` — Aggregate student scores (total points, average %, quizzes completed), supports `?subject=` filter (Protected).

---

## 5. Step-by-Step Implementation Plan

1. **Step 1 — Runtime & Workspace Setup**:
   - Initialize `quizify/client` and `quizify/server` packages and ensure Node.js/npm and MongoDB tooling are available to run and test locally.
2. **Step 2 — Frontend Development (Step by Step)**:
   - Configure HTML shell, Vite proxy, and the responsive Blue & Purple CSS design system (`global.css`).
   - Build `AuthContext` and `api.js` service layer.
   - Build reusable UI components (`Navbar`, `Footer`, `ProtectedRoute`, `QuizCard`, `QuizFormModal`).
   - Build pages in order: Home -> Register & Login -> Student Dashboard -> Interactive Quiz Player & Results -> Quiz History -> Leaderboard -> Admin Dashboard.
   - Verify frontend compilation and UI component tests.
3. **Step 3 — Backend & Database Implementation**:
   - Configure Express app, MongoDB connection (`config/db.js`), and Mongoose schemas (`User`, `Quiz`, `Attempt`).
   - Implement JWT authentication & role middleware (`auth.js`).
   - Implement Auth, Quiz (including automatic server-side grading), Attempt History, and Leaderboard routes.
   - Add seed utility for realistic initial quizzes across subjects.
4. **Step 4 — End-to-End Testing & Verification**:
   - Run automated backend integration tests covering auth, permissions, CRUD, scoring, history, and leaderboard.
   - Run frontend tests and production build (`vite build`).
   - Fix any errors discovered and re-run all tests until passing cleanly.
