# EduVision Portal

The React (Vite) front end that every user signs in to: admin, teacher, parent and student dashboards.

- **Port:** 5173 (`npm run dev`), started automatically by `start-eduvision.bat`.
- **Talks to:** the Platform API on port 4000 for login, classes, assignments, scores and story videos.
- **Launches:** the Activity Center (5000) and Story Studio (3001) with a signed launch token.
- **Main code:** `src/App.jsx` (screens and routing), `src/logger.js` (client logging), `src/index.css` / `src/App.css` (styles; the shared theme comes from `platform/shared-ui`).

Build for production with `npm run build`. Lint with `npm run lint`.
