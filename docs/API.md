# Codexus LMS API Reference

All endpoints live under `/api` and exchange JSON. Protected endpoints expect a header:

```http
Authorization: Bearer <token>
```

Tokens are returned by the sign in and registration endpoints. Errors always look like:

```json
{ "error": "Readable message", "details": [] }
```

| Status | Meaning |
| :--- | :--- |
| 400 | Invalid input |
| 401 | Missing or invalid token |
| 403 | Signed in but not allowed |
| 404 | Not found |
| 409 | Conflict, for example a duplicate email |

Access levels used below: **Public** (anyone), **User** (any signed in account), **Enrolled** (enrolled learner, the course owner or an admin), **Instructor** (instructor or admin), **Admin**.

## Health

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/health` | Public | Service status and time |

## Authentication

| Method | Path | Access | Body | Description |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/auth/register` | Public | `name, email, password, role?` | Create a learner or instructor account. Returns `token` and `user` |
| POST | `/auth/login` | Public | `email, password` | Sign in. Returns `token` and `user` |
| GET | `/auth/me` | User | | Current profile |
| PATCH | `/auth/me` | User | `name?, headline?, bio?, avatarColor?` | Update profile |
| POST | `/auth/me/password` | User | `currentPassword, newPassword` | Change password |

## Catalog

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/categories` | Public | Categories with published course counts |
| GET | `/stats` | Public | Platform totals for the landing page |
| GET | `/courses` | Public | Published courses. Query: `search, category, level, price (free or paid), featured, sort (popular, rating, newest, price_low, price_high)` |
| GET | `/courses/:slug` | Public | Course detail with curriculum, instructor, ratings and reviews. Includes `enrollment` and `myReview` when signed in |
| POST | `/courses/:id/enroll` | User | Enroll in a published course |
| POST | `/courses/:id/reviews` | Enrolled | Create or update a review: `rating (1 to 5), comment` |

## Learning

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/learn/:slug` | Enrolled | Curriculum, completed lesson IDs, progress, certificate code and announcements |
| GET | `/learn/lessons/:id` | Enrolled | Lesson content. Quizzes include questions without answers. Assignments include the latest submission |
| POST | `/learn/lessons/:id/complete` | Enrolled | Complete a video or article lesson. Returns `xp, progress, certificate` |
| POST | `/learn/lessons/:id/quiz` | Enrolled | Submit `answers` (array of option indexes). Returns score, pass state, per question results and explanations |
| POST | `/learn/lessons/:id/submission` | Enrolled | Submit an assignment: `content` |
| PUT | `/learn/lessons/:id/note` | Enrolled | Save the private note: `body` |

When the last lesson of a course is completed the response contains a `certificate` code and the learner is notified.

## Learner account

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/me/dashboard` | User | Stats, weekly XP, courses, activity, recommendations, announcements, badges and pending work |
| GET | `/me/courses` | User | Enrolled courses with progress |
| GET | `/me/badges` | User | All badges with `earnedAt` when earned |
| GET | `/me/certificates` | User | Earned certificates |
| GET | `/certificates/:code` | Public | Verify a certificate |
| GET | `/leaderboard` | Public | Top learners. Query: `period (all or week)` |
| GET | `/notifications` | User | Latest notifications and unread count |
| POST | `/notifications/read-all` | User | Mark all as read |

## Discussions

| Method | Path | Access | Description |
| :--- | :--- | :--- | :--- |
| GET | `/courses/:id/discussions` | Enrolled | Threads with replies |
| POST | `/courses/:id/discussions` | Enrolled | Ask a question: `title, body` |
| POST | `/discussions/:id/replies` | Enrolled | Reply: `body` |
| POST | `/discussions/:id/resolve` | Author or instructor | Toggle resolved |

## Instructor

| Method | Path | Description |
| :--- | :--- | :--- |
| GET | `/instructor/overview` | Teaching analytics, enrollment trend, courses and reviews |
| POST | `/instructor/courses` | Create a course: `title, subtitle?, description?, categoryId?, level?, language?, price?, coverHue?, coverIcon?, outcomes?, requirements?` |
| GET | `/instructor/courses/:id` | Full course with lessons and quiz answers for editing |
| PUT | `/instructor/courses/:id` | Update details |
| POST | `/instructor/courses/:id/status` | `status`: draft, published or archived. Publishing requires at least one lesson |
| DELETE | `/instructor/courses/:id` | Delete a course |
| POST | `/instructor/courses/:id/sections` | Add a section: `title` |
| PUT | `/instructor/sections/:id` | Rename a section |
| DELETE | `/instructor/sections/:id` | Delete a section and its lessons |
| POST | `/instructor/sections/:id/move` | `direction`: up or down |
| POST | `/instructor/sections/:id/lessons` | Add a lesson: `title, type, content, videoUrl, durationMin, isPreview, passMark, questions[]` |
| PUT | `/instructor/lessons/:id` | Update a lesson (questions are replaced when provided) |
| DELETE | `/instructor/lessons/:id` | Delete a lesson |
| POST | `/instructor/lessons/:id/move` | `direction`: up or down |
| GET | `/instructor/courses/:id/students` | Learners with progress and quiz averages |
| POST | `/instructor/courses/:id/announcements` | Notify every enrolled learner: `title, body` |
| GET | `/instructor/submissions` | Query `status`: submitted or graded |
| POST | `/instructor/submissions/:id/grade` | `grade (0 to 100), feedback` |

A quiz question has the shape:

```json
{ "question": "Which join keeps only matching rows?", "options": ["LEFT JOIN", "INNER JOIN"], "answerIndex": 1, "explanation": "INNER JOIN keeps matches only." }
```

## Admin

| Method | Path | Description |
| :--- | :--- | :--- |
| GET | `/admin/overview` | Platform totals, 30 day trends, category performance, top courses and newest users |
| GET | `/admin/users` | Query `search, role` |
| PATCH | `/admin/users/:id` | `role?, status? (active or suspended)` |
| GET | `/admin/courses` | Every course in any status |
| POST | `/admin/courses/:id/feature` | Toggle featured |
| POST | `/admin/categories` | `name, icon?` |
| DELETE | `/admin/categories/:id` | Remove a category |
| POST | `/admin/announcements` | Platform broadcast: `title, body` |

## XP rules

| Event | XP |
| :--- | :--- |
| Lesson completed | 10 |
| Quiz passed for the first time | 25 |
| Perfect quiz score | 15 bonus |
| Assignment submitted | 20 |
| Course completed | 100 |
| Review posted | 5 |
| Question posted | 5 |

Badges add their own XP reward when unlocked. Levels follow the curve `level = floor(sqrt(xp / 50)) + 1`.
