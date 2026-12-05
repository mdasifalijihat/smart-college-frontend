# Campus Desk frontend

Run from the frontend directory:

```powershell
bun install
Copy-Item .env.example .env.local
bun run dev
```

Open http://localhost:5173. The default API URL is http://localhost:3000/api. Run the sibling backend against its PostgreSQL database using the backend README. For local browser authentication, set the backend's `CORS_ORIGIN=http://localhost:5173` and `BETTER_AUTH_URL=http://localhost:3000`. Use `localhost` consistently on both URLs so the browser can send the session cookie.

Public registration creates a student account. Use the backend seed or an existing account for administrator access. Admins can set up departments, sessions, subjects, profiles, courses and enrollments, then publish notices. Teachers can publish assignments, grade submissions and record attendance. Students can submit assignment file links and review grades and attendance. The API accepts existing HTTP(S) file URLs for submissions.

Better Auth owns the session cookie. The dashboards read the profile via `/api/users/me`, and the backend enforces permissions for every resource. Zustand tracks the mobile navigation state. The frontend relies on browser-managed credentials for authentication, so it does not need jwt-decode or a client-side cookie library.

```powershell
bun run lint
bun run typecheck
bun run build
```

The Husky pre-commit hook runs lint-staged when this directory is a Git checkout and dependencies have been installed.
