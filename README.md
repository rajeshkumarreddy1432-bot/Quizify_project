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
- `client/` — React + Vite frontend (`src/pages`, `src/components`, `src/context`, `src/services`, `vercel.json`)
- `server/` — Node.js + Express + Mongoose backend (`api/index.js`, `src/models`, `src/routes`, `src/middleware`, `src/utils`, `vercel.json`)
- `scripts/` — Root dev launcher (`npm run dev`)
- `ARCHITECTURE.md` — Full system diagram, schema design, and API contract

---

## Setup & Running Locally

### 1. Configure Backend Environment
Copy `server/.env.example` to `server/.env` and set:
- `MONGO_URI` — Your MongoDB Atlas connection string (ensure `/quizify` is in the path, e.g., `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/quizify?retryWrites=true&w=majority`)
- `JWT_SECRET` — A random 32+ character secret string (generate locally with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
- `PORT=5000`
- *(Optional)* `CLIENT_ORIGIN=http://localhost:5173`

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
From the root `quizify/` folder (on Windows PowerShell use `npm.cmd`):
```bash
npm run dev
```
Or run each server separately in two terminals:
```bash
# Terminal 1 (Backend on http://localhost:5000)
cd server
npm run dev

# Terminal 2 (Frontend on http://localhost:5173)
cd client
npm run dev
```

### 5. Run Tests & Production Build
```bash
# Frontend tests (Vitest + React Testing Library)
cd client
npm test

# Frontend production build
npm run build

# Backend unit tests
cd ../server
node --test src/tests/unit.test.js

# Full backend suite (uses mongodb-memory-server, or TEST_MONGO_URI if set)
npm test
```

---

## Deploying to Vercel (Separate Frontend & Backend Projects)

### Step 1: Deploy Backend (`server/`)
1. Push your `quizify` repo to GitHub (verify `.gitignore` excludes `.env`, `server/.env`, `node_modules/`, and `dist/`).
2. In Vercel, click **Add New -> Project** and import your repository.
3. Configure:
   - **Root Directory**: `server`
   - **Framework Preset**: `Other`
   - **Install Command**: `npm install --omit=dev`
   - **Build Command**: *(leave empty)*
   - **Output Directory**: *(leave empty)*
   - **Node.js Version**: `20.x` (or `22.x`)
4. Add **Environment Variables**:
   - `MONGO_URI` — Your MongoDB Atlas connection string with `/quizify`
   - `JWT_SECRET` — Your long random secret
   - `CLIENT_ORIGIN` — Initially `http://localhost:5173` (after Step 2, update to `https://your-frontend.vercel.app,http://localhost:5173`)
5. Deploy and verify `https://your-backend.vercel.app/api/health` returns `{"status":"ok","app":"QUIZIFY API"}`.

### Step 2: Deploy Frontend (`client/`)
1. In Vercel, click **Add New -> Project** and import the same repository a second time.
2. Configure:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Install Command**: `npm install`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add **Environment Variable**:
   - `VITE_API_URL` = `https://your-backend.vercel.app` *(no trailing slash)*
4. Deploy and copy your frontend URL (`https://your-frontend.vercel.app`).
5. Go back to your **Backend** Vercel project -> **Settings -> Environment Variables** -> update `CLIENT_ORIGIN` to include `https://your-frontend.vercel.app` and redeploy the backend.

### Step 3: MongoDB Atlas Network Access
Vercel serverless functions use dynamic outbound IP addresses. In **MongoDB Atlas -> Security -> Network Access -> IP Access List**, ensure your cluster allows connections from your deployed Vercel backend (e.g., `0.0.0.0/0` or your chosen Atlas network access rule).

---

## Final Project Checklist (Demo & Submission Ready)
- [x] Blue & purple responsive React frontend (`client/`) verified for laptop and mobile
- [x] Express + Mongoose backend (`server/`) with JWT auth, bcrypt hashing, auto score grading, history, leaderboard, and admin CRUD
- [x] Vercel serverless configs (`server/api/index.js`, `server/vercel.json`, `client/vercel.json`)
- [x] `.gitignore` excludes all `.env` files, `node_modules/`, and `dist/`
- [ ] Push latest changes to GitHub (`git push` after user approval)
- [ ] Deploy `server/` and `client/` to Vercel with environment variables (`MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `VITE_API_URL`)
- [ ] Allow Vercel network access in MongoDB Atlas

