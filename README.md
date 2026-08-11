# Student Portal — React + Vite + Express

A student portal with a React/Vite frontend and a real Express + JSON-file backend. Includes authentication, role-based authorization, client-side routing, and server-side CRUD for students and faculty (add, search, filter, delete).

## Tech Stack
- React 19 (functional components + hooks)
- Vite (dev server / bundler)
- React Router DOM v6 (routing)
- Plain CSS (no framework, CSS variables for theming)
- **Express** backend (`/server`) persisting to JSON files on disk — this is the real data store for students and faculty
- `courses.json` / `announcements.json` are served as static files from `/public/data` and fetched with `fetch()`

## Features
- **Home page** — public landing page with feature highlights
- **Authentication** — login is verified server-side (`POST /api/auth/login`) against `server/data/users.json`; the session is kept client-side afterwards
- **Authorization** — a `ProtectedRoute` component blocks unauthenticated users, and `/admin` is further restricted to the `admin` role
- **Registration** — sign-up form with a **Student / Faculty role toggle**; the new record is saved to the server (`POST /api/users`) and the person can log in immediately
- **Admin panel**:
  - **Add Student / Faculty** — create accounts directly from the admin UI, persisted server-side
  - **Search** — search by name, email, roll number, or employee ID (server-side, via `?search=`)
  - **Filter** — switch between Students / Faculty tabs (server-side, via `?role=`)
  - **Delete** — remove a student/faculty record with a confirm step, persisted server-side
- **Dashboard** — CGPA/attendance/enrolled courses for students, department/designation/teaching load for faculty
- **Course catalog** — search + semester filter + live "enroll" state per course
- **Announcements** — category filter chips
- **Profile page** — role-aware view of the logged-in user's details, **with an Edit Profile mode** so a student or faculty member can update their own name, and (for students) branch/semester/CGPA/attendance, or (for faculty) department/designation/employee ID — saved via `PATCH /api/users/:id`
- **404 / 403 pages**
- No image/emoji icons anywhere in the UI — plain text and simple CSS shapes only

## Hooks used
- `useState` — forms, filters, search, local UI state
- `useEffect` — data fetching lifecycle, greeting clock, cleanup on unmount
- `useContext` — global auth state via `AuthContext`
- `useMemo` — derived/filtered data (enrolled courses, filtered course list, admin filter object)
- Custom hook `useFetch(url)` — wraps `fetch` + `useState` + `useEffect` for the static JSON data
- Custom hook `useUsers(filters)` — loads students/faculty from the server with `{ role, search }` filters, and exposes `addUser` / `deleteUser`

## Getting Started

Install dependencies once:
```bash
npm install
```

Run the backend and frontend together:
```bash
npm run dev:all
```
This starts the Express API on `http://localhost:5000` and the Vite dev server on `http://localhost:5173` (which proxies `/api/*` to the backend — see `vite.config.js`).

Or run them separately in two terminals:
```bash
npm run server   # Express API on :5000
npm run dev      # Vite dev server on :5173
```

Build for production:
```bash
npm run build
npm run preview
```
(You'll still need `npm run server` running separately for the API in this mode, since `vite preview` doesn't proxy.)

## Demo Logins
| Role    | Email                | Password    |
|---------|-----------------------|-------------|
| Student | student@portal.com   | student123  |
| Faculty | faculty@portal.com   | faculty123  |
| Admin   | admin@portal.com     | admin123    |

## API Reference (server/index.js)
| Method | Route                | Description                                   |
|--------|-----------------------|------------------------------------------------|
| POST   | `/api/auth/login`     | Validate email/password, returns user (no password) |
| GET    | `/api/users`          | List users; query params: `role`, `search`, `branch`, `department` |
| GET    | `/api/users/:id`      | Get a single user                              |
| POST   | `/api/users`           | Create a student or faculty record (rejects duplicate emails, 409) |
| PATCH  | `/api/users/:id`      | Partially update a user record                 |
| DELETE | `/api/users/:id`      | Delete a user record                           |
| GET    | `/api/courses`         | List courses                                   |
| GET    | `/api/announcements`  | List announcements                             |

All user data is persisted to `server/data/users.json` on disk — restart-safe, no in-memory-only state.

## Project Structure
```
student-portal/
├── server/                   # Express API (real backend)
│   ├── index.js               # routes: auth, users CRUD, courses, announcements
│   ├── db.js                  # read/write helpers for the JSON "database"
│   └── data/
│       ├── users.json         # students + faculty + admin (server-side, writable)
│       ├── courses.json
│       └── announcements.json
├── public/
│   └── data/                 # static JSON fetched directly by the frontend
│       ├── courses.json
│       └── announcements.json
├── src/
│   ├── components/           # Navbar, ProtectedRoute, StatCard, CourseCard, AddUserForm
│   ├── context/                # AuthContext (login/logout/session)
│   ├── hooks/                   # useFetch, useUsers
│   ├── utils/
│   │   └── userStore.js        # fetch wrappers for the /api/users + /api/auth endpoints
│   ├── pages/                   # Home, Login, Register, Dashboard, Courses,
│   │                            # Announcements, Profile, AdminPanel, 404, 403
│   ├── App.jsx                  # route definitions
│   ├── App.css
│   ├── index.css
│   └── main.jsx                  # BrowserRouter + StrictMode entry point
├── vite.config.js                # proxies /api/* to the Express server
└── package.json
```
