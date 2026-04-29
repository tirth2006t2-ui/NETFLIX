# Netflix Clone — Complete Project Documentation

> **Stack:** React + Vite (frontend) · Node.js + Express (backend) · MySQL (database) · TMDB API (data source)

---

## 📁 Project Root — `c:/Users/tirth/OneDrive/Desktop/1111/`

```
1111/
├── client/          ← React frontend (Vite)
├── server/          ← Node.js + Express backend
├── package.json     ← Root-level scripts (runs both client + server together)
└── node_modules/    ← Root dependencies
```

---

## 🗄️ DATABASE — MySQL (`netflix_clone`)

There are **4 tables**:

| Table | Purpose |
|---|---|
| `users` | Registered accounts (email, hashed password, subscription flag) |
| `watchlist` | Per-user saved movies (stored as JSON) |
| `public_movies` | Movies users can see and search — admin-approved content |
| `admin_pool` | High-rated (≥8) movies from TMDB awaiting admin approval |

### The Content Pipeline
```
TMDB API
   │
   ├─ rating ≥ 8 ──▶  admin_pool      (staging, invisible to users)
   │                       │
   │               Admin clicks "Add to Public"
   │                       │
   └─ rating < 8 ──▶  public_movies   (is_visible=TRUE → users see it)
                           │
                   Admin clicks "Remove"
                           │
                    is_visible=FALSE   (hidden from users, not deleted)
```

---

## 🖥️ SERVER — `server/`

```
server/
├── .env                    ← Environment secrets
├── server.js               ← App entry point
├── db.js                   ← MySQL connection + table creation
├── seedMovies.js           ← (optional) CLI seed script
├── package.json            ← Server dependencies
│
├── controllers/
│   ├── adminController.js      ← All admin logic
│   ├── movieController.js      ← User-facing movie logic (DB only)
│   ├── authController.js       ← Login / signup / JWT
│   ├── watchlistController.js  ← Watchlist CRUD
│   ├── paymentController.js    ← Razorpay payment logic
│   └── contentController.js    ← Legacy content endpoint
│
├── routes/
│   ├── adminRoutes.js      ← /api/admin/*
│   ├── movieRoutes.js      ← /api/movies/*
│   ├── auth.js             ← /api/auth/*
│   ├── watchlist.js        ← /api/watchlist/*
│   ├── paymentRoutes.js    ← /api/payment/*
│   └── contentRoutes.js    ← /api/content/*  (legacy)
│
└── middleware/
    └── authMiddleware.js   ← JWT token verification
```

---

### `server/.env`
All secrets in one place. **Never commit this file.**
```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=1234
DB_NAME=netflix_clone
JWT_SECRET=supersecretjwtkey_12345
TMDB_API_KEY=e3ec50976245ee9720de1920ed5e8dab
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
```

---

### `server/server.js`
The Express app entry point.
- Creates the Express app
- Applies CORS + JSON middleware
- Registers all route files
- Calls `initializeDatabase()` from `db.js` to create tables on startup
- Starts listening on port 5000

---

### `server/db.js`
- Connects to MySQL using `mysql2/promise`
- Creates a **connection pool** (reusable connections)
- `initializeDatabase()` — runs on startup, creates all 4 tables if they don't exist
- Exports `getPool()` — used by all controllers to run queries

---

### `server/controllers/movieController.js` ⭐ (user-facing)
**Strict rule: only reads from `public_movies`. NEVER calls TMDB.**

| Function | Route | What it does |
|---|---|---|
| `getMovies` | `GET /api/movies` | All visible public movies |
| `getFeatured` | `GET /api/movies/featured` | Top-rated visible movies for the banner |
| `searchMovies` | `GET /api/movies/search?q=` | Title search in public_movies only |
| `getByCategory` | `GET /api/movies/category/:cat` | Filter by Action, Comedy, Horror, etc. |

---

### `server/controllers/adminController.js` ⭐ (admin-facing)
Handles the full content pipeline.

| Function | Route | What it does |
|---|---|---|
| `getDashboardStats` | `GET /api/admin/stats` | User count, content count, revenue |
| `getUsers` | `GET /api/admin/users` | List of registered users |
| `getAdminPool` | `GET /api/admin/pool` | List movies in admin_pool |
| `saveToPool` | `POST /api/admin/save-to-pool` | Browser sends TMDB movies → saved to admin_pool (rating ≥ 8 only) |
| `seedPublic` | `POST /api/admin/seed-public` | Browser sends movies → saved to public_movies (rating < 8) |
| `autoSeed` | `POST /api/admin/auto-seed` | One-shot: browser sends both arrays → fills both tables |
| `fetchFromTmdb` | `POST /api/admin/fetch` | Server-side TMDB fetch (may timeout if server has no internet) |
| `getPublicMovies` | `GET /api/admin/public-movies` | All public_movies (including hidden) |
| `addToPublic` | `POST /api/admin/add/:id` | Moves movie from admin_pool → public_movies |
| `hidePublicMovie` | `DELETE /api/admin/delete/:id` | Sets is_visible=FALSE (soft remove) |
| `restorePublicMovie` | `POST /api/admin/restore/:id` | Sets is_visible=TRUE again |

---

### `server/controllers/authController.js`
- `register` — creates user, hashes password with bcrypt, returns JWT
- `login` — verifies credentials, returns JWT
- JWT token contains `{ id, email, isAdmin }`

### `server/controllers/watchlistController.js`
- Add/remove/list movies in a user's watchlist
- Movies stored as JSON blob in the `watchlist` table

### `server/controllers/paymentController.js`
- Creates Razorpay payment orders
- Verifies payment signature after completion
- Updates `is_subscribed = true` in `users` table

---

## ⚛️ CLIENT — `client/`

```
client/
├── .env                    ← VITE_TMDB_API_KEY (only for admin TMDB search)
├── index.html              ← Root HTML shell
├── vite.config.js          ← Vite config (proxies /api → localhost:5000)
│
└── src/
    ├── main.jsx            ← React app mount point
    ├── App.jsx             ← Router + all routes defined here
    ├── index.css           ← Global styles, Netflix dark theme, animations
    │
    ├── api/
    │   ├── axios.js        ← Backend axios instance (baseURL=/api, attaches JWT)
    │   ├── tmdbAxios.js    ← TMDB axios instance (used ONLY in admin TMDB search)
    │   └── requests.js     ← Legacy TMDB URL constants (no longer used by main app)
    │
    ├── context/
    │   ├── AuthContext.jsx         ← Stores logged-in user + JWT globally
    │   ├── WatchlistContext.jsx    ← Stores user's watchlist globally
    │   └── AdminMoviesContext.jsx  ← Fetches public_movies from /api/movies,
    │                                  provides publicMovies + publicMovieIds
    │
    ├── components/
    │   ├── Navbar.jsx          ← Top navigation bar with search, profile, admin link
    │   ├── Banner.jsx          ← Hero banner — fetches /api/movies/featured (DB only)
    │   ├── Row.jsx             ← Movie row — fetches /api/movies/category/:cat (DB only)
    │   ├── MovieCard.jsx       ← Single movie card with hover preview + modal trigger
    │   ├── MovieModal.jsx      ← Full detail popup for a movie
    │   ├── AdminLayout.jsx     ← Admin panel shell with sidebar navigation
    │   └── ProtectedRoute.jsx  ← Redirects to /login if not authenticated
    │
    ├── pages/
    │   ├── Home.jsx            ← Browse page (logged-in users) — all rows from DB
    │   ├── LandingPage.jsx     ← Marketing page (not logged in)
    │   ├── Login.jsx           ← Email + password login form
    │   ├── Signup.jsx          ← Registration form
    │   ├── Search.jsx          ← Searches /api/movies/search?q= (DB only, no TMDB)
    │   ├── MovieDetails.jsx    ← Full movie detail page
    │   ├── Player.jsx          ← Video player page
    │   ├── Watchlist.jsx       ← User's saved movies
    │   ├── PlanSelection.jsx   ← Choose subscription plan
    │   ├── Payment.jsx         ← Razorpay payment page
    │   │
    │   └── admin/
    │       ├── AdminDashboard.jsx  ← Stats + charts (users, revenue, views)
    │       ├── AdminContent.jsx    ← ⭐ Content management (3 tabs below)
    │       ├── AdminUsers.jsx      ← List of all registered users
    │       └── AdminAnalytics.jsx  ← Analytics charts
    │
    └── images/             ← Static image assets (logo, backgrounds)
```

---

## ⭐ `AdminContent.jsx` — The 3-Tab Control Panel

### Tab 1: Admin Pool
- Shows all movies in `admin_pool` (high-rated ≥8, not yet approved)
- Button **"Add to Public"** → calls `POST /api/admin/add/:id`
  - Moves the movie from `admin_pool` into `public_movies`
  - Users can now see it on the home page and in search

### Tab 2: Public Movies
- Shows all movies in `public_movies`
- Button **"Remove"** → calls `DELETE /api/admin/delete/:id`
  - Sets `is_visible = FALSE` — instantly hidden from users
- Button **"Restore"** → calls `POST /api/admin/restore/:id`
  - Sets `is_visible = TRUE` — visible to users again
- Checkbox **"Show hidden"** — toggles whether removed movies appear in this list

### Tab 3: Fetch from TMDB
- Search box + Page number
- **Fetch button** → browser calls TMDB directly, filters rating ≥ 8,
  sends results to `POST /api/admin/save-to-pool`
- New movies appear in the Admin Pool tab

### 🤖 Auto-Seed (runs silently, no button)
When the admin first opens Content Management and **both tables are empty**, it automatically:
1. Fetches 5 pages of popular movies from TMDB (in the browser)
2. Splits them: rating < 8 → `public_movies`, rating ≥ 8 → `admin_pool`
3. Users see movies immediately on the home page
4. A small spinner appears in the header while it's running

---

## 🔌 API Summary

### User APIs (`/api/movies`) — DB ONLY, no TMDB
| Method | Endpoint | What it returns |
|---|---|---|
| GET | `/api/movies` | All visible public movies |
| GET | `/api/movies/featured` | Banner movies (top rated) |
| GET | `/api/movies/search?q=` | Search results from public_movies |
| GET | `/api/movies/category/:cat` | Movies filtered by category |

### Admin APIs (`/api/admin`)
| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/users` | All users |
| GET | `/api/admin/pool` | Admin pool movies |
| GET | `/api/admin/public-movies` | All public movies (incl. hidden) |
| POST | `/api/admin/auto-seed` | One-shot DB seed from browser |
| POST | `/api/admin/save-to-pool` | Save browser-fetched TMDB movies to pool |
| POST | `/api/admin/add/:id` | Pool → Public |
| DELETE | `/api/admin/delete/:id` | Hide from users |
| POST | `/api/admin/restore/:id` | Restore to visible |

### Auth APIs (`/api/auth`)
| Method | Endpoint | What it does |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, get JWT |

### Watchlist APIs (`/api/watchlist`)
| Method | Endpoint | What it does |
|---|---|---|
| GET | `/api/watchlist` | Get user's watchlist |
| POST | `/api/watchlist` | Add movie |
| DELETE | `/api/watchlist/:movieId` | Remove movie |

---

## 🔐 Auth & Access Control

- JWT stored in `localStorage` after login
- `axios.js` intercept attaches `Authorization: Bearer <token>` to every backend request
- `ProtectedRoute.jsx` blocks unauthenticated access to protected pages
- Admin panel (`/admin/*`) requires `requireAdmin={true}` — checks `isAdmin` flag in JWT
- **Admin credentials:** `admin200@gmail.com` / `Admin200`

---

## 🚀 How to Run

```bash
# Terminal 1 — Backend
cd server
node server.js          # starts on http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev             # starts on http://localhost:5173
```

> Vite proxies all `/api/*` requests from the browser to `localhost:5000` automatically.
> The first time the admin visits the Content page, the database auto-seeds itself.
