# Codexus LMS Architecture

## Overview

Codexus LMS is a monorepo with two npm workspaces:

* **server**: a Node.js 22 application built on Express that exposes a JSON API and, in production, also delivers the compiled web app.
* **client**: a React 18 single page application built with Vite.

In development Vite runs on port 5173 and forwards every `/api` request to the API on port 4000. In production a single Node process serves both, so there is only one address to deploy and secure.

```mermaid
sequenceDiagram
    participant L as Learner browser
    participant A as Express API
    participant E as Engagement service
    participant D as SQLite
    L->>A: POST /api/learn/lessons/42/complete
    A->>A: Verify JWT and enrollment
    A->>D: Insert lesson progress
    A->>E: recordActivity(lesson_completed)
    E->>D: Add XP, update streak, check badges
    E->>D: All lessons done? Issue certificate
    A-->>L: { xp, progress, certificate }
```

## Server modules

| File | Responsibility |
| :--- | :--- |
| `src/config.js` | Reads environment variables and protects production from a default secret |
| `src/db/schema.sql` | Complete database schema with indexes, created automatically at start |
| `src/db/index.js` | Opens the database and provides small `all`, `get`, `run` and `transaction` helpers |
| `src/middleware/auth.js` | Token signing, optional and required authentication, role checks |
| `src/services/engagement.js` | XP rules, streaks, badges, notifications, progress and certificates |
| `src/routes/*.js` | One router per domain: auth, courses, learning, me, discussions, instructor, admin |
| `src/app.js` | Security headers, CORS, compression, logging, rate limiting and route mounting |
| `src/seed.js` | Deterministic demo academy so every install looks the same |

## Data model

```mermaid
erDiagram
    USERS ||--o{ COURSES : teaches
    USERS ||--o{ ENROLLMENTS : has
    COURSES ||--o{ ENROLLMENTS : receives
    CATEGORIES ||--o{ COURSES : groups
    COURSES ||--o{ SECTIONS : contains
    SECTIONS ||--o{ LESSONS : contains
    LESSONS ||--o{ QUIZ_QUESTIONS : asks
    USERS ||--o{ QUIZ_ATTEMPTS : makes
    USERS ||--o{ LESSON_PROGRESS : records
    USERS ||--o{ SUBMISSIONS : sends
    USERS ||--o{ CERTIFICATES : earns
    USERS ||--o{ USER_BADGES : unlocks
    BADGES ||--o{ USER_BADGES : awarded
    COURSES ||--o{ REVIEWS : rated
    COURSES ||--o{ DISCUSSIONS : hosts
    DISCUSSIONS ||--o{ REPLIES : has
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ NOTES : writes
    USERS ||--o{ ACTIVITY : generates
```

The `activity` table is the event log behind XP, weekly charts, daily active users and the weekly leaderboard.

## Client structure

| Folder | Responsibility |
| :--- | :--- |
| `src/lib` | API client with token storage, auth context, theme context, data hook and formatters |
| `src/components/ui.jsx` | Logo, avatars, ratings, progress bars and rings, course covers, cards, modal, tabs, toasts, Markdown renderer |
| `src/components/Charts.jsx` | Area, bar, horizontal bar and donut charts in plain SVG |
| `src/components/Layout.jsx` | Signed in application shell and public website layout |
| `src/pages` | Every screen. Instructor and admin screens are loaded on demand to keep the first load small |
| `src/styles/global.css` | The design system: tokens, light and dark themes, components and responsive rules |

Guests browsing the catalog see the public website layout, while signed in users see the same pages inside the application shell.

## Course covers

Covers are generated from a color hue and an icon chosen in the course builder, so every course looks polished without image uploads, storage costs or copyright concerns.

## Scaling notes

SQLite in WAL mode comfortably serves thousands of daily learners on a single server. For very large deployments the query helpers in `src/db/index.js` are the single place to adapt for PostgreSQL, which is on the roadmap.
