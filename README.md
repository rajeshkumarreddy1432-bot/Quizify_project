# QUIZIFY – Making Learning Interactive

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) interactive learning and quiz platform with a responsive blue-and-purple education theme.

## Features
- **Student Registration & Login** with `bcryptjs` password hashing and JWT authentication
- **Student Dashboard** with summary metrics, search, and subject-wise quiz filters
- **Interactive Quiz Player** with countdown timer, question navigator, and progress bar
- **Automatic Score Calculation** on the server with instant answer review and explanations
- **Quiz History** saving every attempt with score, percentage, and time taken
- **Leaderboard** with global and subject-specific student rankings
- **Admin Dashboard** to create, edit, and delete multiple-choice quizzes
- **Responsive Design** built with modern CSS Grid/Flexbox and mobile navigation drawer

---

## Project Structure
- `client/` — React + Vite frontend (`src/pages`, `src/components`, `src/context`, `src/services`)
- `server/` — Node.js + Express + Mongoose backend (`src/models`, `src/routes`, `src/middleware`, `src/utils`)
- `ARCHITECTURE.md` — Full system diagram, schema design, and API contract

---

## Setup & Running Locally

### 1. Configure Backend Environment
Copy `server/.env.example` to `server/.env` and set your MongoDB connection string (`MONGO_URI`) and `JWT_SECRET`.

### 2. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Seed Starter Quizzes & Demo Accounts (Optional)
```bash
cd server
npm run seed
```
Starter demo accounts created by `npm run seed` (only when the database has zero users):
- **Admin**: `admin@quizify.edu` / `admin123`
- **Student**: `student@quizify.edu` / `student123`

### 4. Start Both Servers
```bash
# Terminal 1 (Backend on http://localhost:5000)
cd server
npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd client
npm run dev
```

### 5. Run Automated Tests
```bash
# Frontend tests (Vitest + React Testing Library)
cd client
npm test

# Backend unit + MongoDB integration tests (uses in-memory MongoDB automatically, or TEST_MONGO_URI if set)
cd ../server
npm test
```
