# SkillSwap — Learn Together. Exchange Skills. Grow Together.

SkillSwap is a full-stack **Peer-to-Peer Skill Exchange Marketplace** built for the **Web Development 3 University Capstone Project**. It connects students and lifelong learners so they can teach skills they already know in exchange for skills they want to learn—powered by an intelligent two-way matching engine, real-time Socket.IO messaging, conflict-aware session scheduling, an auditable skill-credit ledger, verified reviews, and a MongoDB aggregation-powered Admin Console.

> **Demo Video Walkthrough:** [`web dev capstone video.mp4`](web%20dev%20capstone%20video.mp4) (`102 MB`, stored via Git LFS) — [Download / View Raw Video](https://github.com/CoderSINGH12/WEB-DEV-III-CAPSTONE/raw/main/web%20dev%20capstone%20video.mp4)

---

## A. Problem Statement

### Problem Being Solved
Traditional online learning platforms and private tutoring marketplaces create high financial barriers for students and self-learners, while remaining largely one-way (passive video consumption without personalized mentorship). At the same time, university students often possess valuable practical skills—such as JavaScript, Python, UI/UX design, video editing, or spoken languages—that other peers desperately want to learn.

### Target Users
- **University Students & Self-Learners:** Seeking hands-on peer mentorship without paying expensive tutoring fees.
- **Peer Mentors & Hobbyists:** Wanting to reinforce their own mastery by teaching others while acquiring complementary skills.
- **Platform Administrators:** Moderating community safety, reviewing reports, curating skill categories, and tracking platform engagement.

### Real-World Use Case
- **Student A** knows **JavaScript & React.js** and wants to learn **UI/UX Design**.
- **Student B** knows **UI/UX Design & Figma** and wants to learn **JavaScript**.
- Instead of paying money, SkillSwap detects this **mutual two-way requirement**, assigns a deterministic compatibility score (0–100), lets them accept an exchange request, chat in real time, schedule a 1-on-1 session, earn skill credits upon dual-confirmed completion, and rate each other.

### Why the Platform Is Required
General social networks or chat groups lack structured skill discovery, mutual match scoring, conflict-free session booking, completion verification, and reputation tracking. SkillSwap unifies all of these into a secure, purpose-built learning ecosystem.

---

## B. Solution and Technology Stack

### Proposed Solution
A full-stack MERN + Socket.IO web application featuring role-based access control (`guest`, `user`, `admin`), an algorithmic matching engine, real-time chat & notifications, dual-confirmation session workflows, an immutable credit transaction ledger, and aggregation-backed analytics.

### Main Features
- **JWT Authentication & Security:** bcrypt password hashing, JWT middleware, role-based access control (`restrictTo`), Helmet security headers, `express-validator` input validation, centralized error handling, and `express-rate-limit` on auth endpoints.
- **Professional Profiles & 15-Category Marketplace:** Searchable by skill title, category, experience level, teaching mode, and username with sorting and pagination.
- **Intelligent Skill Matching Engine (0–100 Score):** Prioritizes genuine two-way mutual swaps using skill overlap, availability overlap, learning mode compatibility, experience alignment, and partner ratings.
- **Exchange Request Workflow:** `Pending → Accepted / Rejected / Cancelled → Completed` with duplicate-request and self-request prevention.
- **Session Booking & Calendar:** Conflict detection on overlapping times, reschedule/cancel support, monthly calendar view, and **dual-party completion confirmation**.
- **Real-Time Chat & Notifications (Socket.IO):** JWT-authenticated WebSocket connections, participant-only rooms, online/offline presence, typing indicators, read receipts, unread counts, and MongoDB persistence.
- **Skill Credit Ledger & Verified Reviews:** Idempotent `CreditTransaction` ledger preventing duplicate session rewards; one verified review per completed session per participant.
- **Administrator Dashboard:** Live Recharts visualizations powered by MongoDB aggregation pipelines, user suspension/activation, skill/review moderation, report resolution, and category management.

### Technologies Used & Purpose
| Layer | Technology | Usage in SkillSwap |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript | Component-based SPA UI across 22 pages |
| **Routing & State** | React Router DOM v6, Context API | Protected/Admin routes, `AuthContext`, `SocketContext` |
| **HTTP & Charts** | Axios, Recharts, Lucide React | API client with JWT interceptor, admin analytics charts, icons |
| **Backend** | Node.js, Express.js | Layered REST API (`routes`, `controllers`, `services`, `middleware`, `validators`) |
| **Real-Time** | Socket.IO & Socket.IO Client | Authenticated private chat, online status, typing indicators, live notifications |
| **Security** | JWT, bcryptjs, Helmet, Rate Limit | Password hashing, stateless auth, RBAC, brute-force protection |
| **Database** | MongoDB, Mongoose | 11 schemas, compound/text indexes, aggregation pipelines |
| **Media & Deploy** | Multer, Cloudinary, Vercel, Render, Atlas | Avatar uploads (with local base64 fallback) and cloud hosting |

### System Architecture

```mermaid
flowchart LR
    Client["React SPA (Vite + Context + Socket.IO Client)"] -->|HTTPS REST + JWT| API["Express.js REST API + Middleware"]
    Client -->|WSS + JWT Auth| Socket["Socket.IO Server"]
    API --> Services["Matching / Credit / Notification / Analytics Services"]
    Socket --> Services
    Services --> DB[("MongoDB + Mongoose Schemas & Aggregations")]
    API --> Cloud["Cloudinary (Avatar Uploads)"]
```

---

## C. How to Run the Application

### Prerequisites
- **Node.js** v18+ (tested on Node v24.19.0)
- **npm** v9+
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd "WEB dEV-III CAPSTONE"
```

### 2. Install Dependencies
```bash
npm run install:all
# or manually:
npm install --prefix server
npm install --prefix client
```

### 3. Configure Environment Variables
Create `server/.env` from `server/.env.example`:
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/skillswap
JWT_SECRET=replace_with_a_strong_random_secret_key_at_least_32_chars
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```
Create `client/.env` from `client/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
*(Note: If Cloudinary credentials are left blank during local development, profile image uploads gracefully fall back to stored base64 data URIs.)*

### 4. Seed Demo Data (Isolated `skillswap_demo` Database — Recommended for Faculty Demo)
SkillSwap includes a dedicated, **idempotent** demo seeding script ([server/scripts/seedDemo.js](server/scripts/seedDemo.js)) that targets **only** the separate `skillswap_demo` database without deleting existing accounts or touching your production database.

```bash
npm run seed:demo
```

Running `npm run seed:demo` populates `skillswap_demo` with:
- **15** curated skill categories
- **14** demo accounts (13 learners + 1 admin) with **6+ mutual two-way skill matching pairs**
- **35** marketplace skill listings across Web Development, Programming, UI/UX Design, Graphic Design, Data Science, AI, Video Editing, Marketing, Photography, Communication, App Development, Music, Languages, Business, and Academic Subjects
- **10** exchange requests (`Pending`, `Accepted`, `Rejected`, `Completed`)
- **6** active conversations with messages, **9** upcoming/completed sessions, **4** verified reviews, **18** ledger credit transactions, and **8** notifications

*(For minimal baseline seeding on a custom DB, `npm run seed` is also available in `server/config/seed.js`.)*

#### Switching Local Backend to the `skillswap_demo` Database
To run your local backend against `skillswap_demo` without changing your production deployment environment:
1. Open `server/.env`.
2. In `MONGO_URI`, change only the database name segment before `?` from `/skillswap` (or your current DB name) to `/skillswap_demo`:
   - Example: `mongodb+srv://<username>:<encoded_password>@<cluster-host>/skillswap_demo?retryWrites=true&w=majority`
3. Restart the backend server (`npm run dev:server`). Keep your production Render/Atlas `MONGO_URI` unchanged.

#### Demo Account Credentials
Shared demo password for all accounts below: **`DemoUser@2026`**

| Name | Email | Role | Teaches | Wants to Learn |
| :--- | :--- | :--- | :--- | :--- |
| Aarav Sharma | `aarav.demo@skillswap.dev` | User | JavaScript, Node.js, Express.js | UI/UX Design, Figma |
| Riya Verma | `riya.demo@skillswap.dev` | User | UI/UX Design, Figma, Design Systems | JavaScript, App Development |
| Aditya Singh | `aditya.demo@skillswap.dev` | User | Python, Algorithms, Backend | Graphic Design, Brand Identity |
| Priya Mehta | `priya.demo@skillswap.dev` | User | Graphic Design, Brand Identity, Illustrator | Python, Programming |
| Rahul Gupta | `rahul.demo@skillswap.dev` | User | React, Web Development, CSS | Data Science, SQL |
| Neha Joshi | `neha.demo@skillswap.dev` | User | Data Science, SQL, Data Visualization | React, Web Development |
| Ananya Kapoor | `ananya.demo@skillswap.dev` | User | Digital Marketing, SEO, Content | Video Editing, Photography |
| Karan Malhotra | `karan.demo@skillswap.dev` | User | Video Editing, Photography, Color Grading | Digital Marketing, Communication |
| Arjun Patel | `arjun.demo@skillswap.dev` | User | Artificial Intelligence, Prompt Eng., ML | Communication Skills, Public Speaking |
| Simran Kaur | `simran.demo@skillswap.dev` | User | Communication Skills, Public Speaking | Artificial Intelligence, Prompt Eng. |
| Ishita Roy | `ishita.demo@skillswap.dev` | User | App Development, Flutter, Firebase | UI/UX Design, Photography |
| Dev Khanna | `dev.demo@skillswap.dev` | User | Acoustic Guitar, Music Theory, Photography | React, JavaScript |
| Meera Nair | `meera.demo@skillswap.dev` | User | Linear Algebra, German, Product Strategy | Python, Artificial Intelligence |
| SkillSwap Demo Admin | `admin.demo@skillswap.dev` | Admin | System Architecture | Technical Writing |

#### How to Log In & Demonstrate a Complete Skill Exchange Workflow
1. Open `http://localhost:5173/login` and sign in as **Aarav Sharma** (`aarav.demo@skillswap.dev` / `DemoUser@2026`).
2. **Explore Marketplace (`/explore`):** Browse the 35 seeded skill listings, filter by category (e.g., *UI/UX Design*, *Data Science*), or search by keyword/username.
3. **Intelligent Matching (`/matches`):** Open **Find Matches** to see **Riya Verma** ranked at the top with a high mutual 2-way compatibility score (`JavaScript ↔ UI/UX Design`), along with experience and availability compatibility breakdowns.
4. **Requests & Real-Time Chat (`/requests/incoming`, `/requests/outgoing`, `/chat`):** Inspect Aarav's incoming request from Dev Khanna and outgoing completed swap with Riya Verma, or send a new exchange request to a matched partner, then log in as the recipient (e.g., in an incognito window as `riya.demo@skillswap.dev`) to accept it and exchange live Socket.IO messages.
5. **Sessions & Calendar (`/sessions`, `/sessions/calendar`):** View scheduled Online/Offline sessions, reschedule or confirm completion, and view monthly bookings on the calendar.
6. **Credits, Reviews & Notifications (`/credits`, `/reviews`, `/notifications`):** Show verified 4–5 star reviews, notification alerts, and the consistent `+5` welcome / `+2` teaching credit transaction ledger.
7. **Admin Analytics (`/admin`):** Sign in as `admin.demo@skillswap.dev` (`DemoUser@2026`) to demonstrate MongoDB aggregation charts, user management, skill moderation, and reports.

### 5. Start Backend & Frontend
In Terminal 1 (Backend API + Socket.IO):
```bash
npm run dev:server
```
In Terminal 2 (React Frontend):
```bash
npm run dev:client
```

### Localhost URLs
- **Frontend App:** `http://localhost:5173`
- **Backend API Base:** `http://localhost:5000/api`
- **Health Check:** `http://localhost:5000/api/health`

### Production Deployment Setup
- **Database (MongoDB Atlas):** Create an Atlas cluster, whitelist network access, and copy the SRV connection string into `MONGO_URI`.
- **Backend (Render):** Use the included [`render.yaml`](render.yaml) (`rootDir: server`, `buildCommand: npm install`, `startCommand: npm start`) and configure `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and Cloudinary env vars.
- **Frontend (Vercel):** Deploy the `client/` directory (includes [`client/vercel.json`](client/vercel.json) SPA rewrite rule) with `VITE_API_URL` and `VITE_SOCKET_URL` pointing to your Render backend URL.

---

## D. Actors / User Roles

| Actor | Capabilities & Permissions |
| :--- | :--- |
| **Guest** | View landing page & live platform stats, browse public skill categories, search/filter marketplace skills, view public user profiles, register, and log in. Cannot access protected routes. |
| **User / Learner** | Full profile management, avatar upload, publish/edit/delete own skill listings, view ranked compatibility matches, send/accept/reject/cancel exchange requests, real-time chat, book/reschedule/cancel/confirm sessions, earn/spend skill credits, submit ratings/reviews, receive notifications, report abusive users/skills/reviews. |
| **Administrator** | Access protected `/admin/*` console and `/api/admin/*` APIs, view MongoDB aggregation analytics, search and suspend/activate user accounts, audit/adjust skill credits, moderate skills and reviews, resolve/dismiss reports, and create/update skill categories. |

---

## E. Actor-Wise API Documentation

All endpoints return consistent JSON: `{ "success": true|false, "message": "...", "data": { ... }, "meta": { ... } }`.

### 1. Guest / Public Endpoints

#### `GET /api/stats/public`
- **Purpose:** Retrieve live platform metrics, top featured skills, and seeded reviews for the landing page.
- **Auth:** Public (None)
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Landing platform statistics fetched.",
  "data": {
    "stats": {
      "totalLearners": 6,
      "totalSkills": 9,
      "completedSessions": 1,
      "successfulExchanges": 2,
      "topCategories": [{ "category": "Programming", "count": 1 }]
    },
    "featuredSkills": [],
    "seededTestimonials": []
  }
}
```

#### `GET /api/skills`
- **Purpose:** Search, filter, sort, and paginate active skill listings.
- **Auth:** Public
- **Query Parameters:** `search`, `category`, `experience` (`Beginner|Intermediate|Advanced|Expert`), `mode` (`Online|Offline|Both`), `username`, `sort` (`newest|popular|oldest|title`), `page`, `limit`.
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Skills fetched successfully.",
  "data": { "skills": [] },
  "meta": { "page": 1, "limit": 12, "total": 9, "totalPages": 1 }
}
```

#### `POST /api/auth/register`
- **Purpose:** Register a new learner account (`role` forced to `'user'`, +5 welcome credits recorded in ledger).
- **Auth:** Public (Rate limited: 25 req / 15 min)
- **Request Body:**
```json
{
  "fullName": "Aarav Sharma",
  "username": "aarav_js",
  "email": "aarav@skillswap.dev",
  "password": "Password123!"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "token": "<jwt_token>",
    "user": { "_id": "...", "fullName": "Aarav Sharma", "username": "aarav_js", "role": "user", "skillCredits": 5 }
  }
}
```
- **Error Responses:** `400 Bad Request` (validation errors), `409 Conflict` (duplicate email or username).

#### `POST /api/auth/login`
- **Purpose:** Authenticate user and return signed JWT.
- **Auth:** Public (Rate limited)
- **Request Body:** `{ "email": "aarav@skillswap.dev", "password": "Password123!" }`
- **Error Responses:** `401 Unauthorized` (invalid credentials), `403 Forbidden` (account suspended).

---

### 2. User / Learner Endpoints (Requires `Authorization: Bearer <token>`)

#### `GET /api/auth/me`
- **Purpose:** Fetch authenticated user and profile completion percentage.
- **Error Responses:** `401 Unauthorized`.

#### `PUT /api/users/profile`
- **Purpose:** Update bio, location, education, `skillsToTeach`, `skillsToLearn`, availability, and social URLs. Server ignores attempts to modify `role`, `status`, or `skillCredits`.
- **Example Request:**
```json
{
  "bio": "CS student teaching JavaScript and learning Figma.",
  "skillsToTeach": [{ "name": "JavaScript", "level": "Advanced" }],
  "skillsToLearn": [{ "name": "UI/UX Design", "level": "Beginner" }],
  "preferredMode": "Online"
}
```

#### `POST /api/users/profile/avatar`
- **Purpose:** Upload profile picture (`multipart/form-data`, field `avatar`, max 2MB image).

#### `POST /api/skills` | `PUT /api/skills/:id` | `DELETE /api/skills/:id`
- **Purpose:** Create, update, or delete own skill listings (`403 Forbidden` if non-owner).
- **Example `POST /api/skills` Body:**
```json
{
  "title": "Modern JavaScript & Async Patterns",
  "category": "Programming",
  "description": "Hands-on ES6+, promises, async/await, and REST integration.",
  "experienceLevel": "Advanced",
  "teachingMode": "Online",
  "desiredExchangeSkills": ["UI/UX Design", "Figma"]
}
```

#### `GET /api/matches` & `GET /api/matches/:userId`
- **Purpose:** Calculate deterministic compatibility scores (0–100) against active learners.
- **Query Params:** `minScore`, `mutualOnly` (`true|false`), `skill`.

#### `POST /api/requests`
- **Purpose:** Send a skill exchange proposal. Blocks self-requests (`400`) and duplicate pending requests (`409`).
- **Example Body:**
```json
{
  "receiverId": "6749...",
  "requestedSkillTitle": "UI/UX Design",
  "offeredSkillTitle": "JavaScript",
  "message": "Would love to swap weekly 1-on-1 sessions!"
}
```

#### `GET /api/requests/incoming` | `GET /api/requests/outgoing` | `GET /api/requests/:id`
- **Purpose:** View incoming/outgoing requests or detailed exchange state (participants only).

#### `PUT /api/requests/:id/accept` | `reject` | `cancel`
- **Purpose:** Receiver accepts/rejects `Pending` requests; sender cancels `Pending` requests. Accepting automatically creates a `Conversation` and sends a real-time notification.

#### `POST /api/sessions` | `GET /api/sessions` | `PUT /api/sessions/:id` | `PUT /api/sessions/:id/cancel`
- **Purpose:** Book, view, reschedule, or cancel sessions for accepted exchanges. Detects overlapping booking conflicts (`409 Conflict`).

#### `PUT /api/sessions/:id/complete`
- **Purpose:** Dual-party completion confirmation. First participant's call records confirmation; second participant's call transitions status to `Completed`, increments `completedSessionsCount`, and awards `+2` skill credits to the teacher once.

#### `GET /api/messages/conversations` | `GET /api/messages/:conversationId` | `POST /api/messages`
- **Purpose:** Fetch conversations, load/mark-read message history, and send messages (`403` for non-participants).

#### `GET /api/notifications` | `PUT /api/notifications/:id/read` | `PUT /api/notifications/read-all`
- **Purpose:** Retrieve user notifications and unread badge count.

#### `POST /api/reviews` | `GET /api/reviews/my` | `GET /api/users/:id/reviews`
- **Purpose:** Rate (`1–5`) and review a partner after a `Completed` session (unique index enforces max 1 review per user per session; recalculates partner `ratingAverage`).

#### `GET /api/credits/balance` | `GET /api/credits/history`
- **Purpose:** Inspect skill credit balance, total earned/spent, and full `CreditTransaction` ledger.

#### `POST /api/reports` | `GET /api/reports/my`
- **Purpose:** Report a `User`, `Skill`, or `Review` to moderators.

---

### 3. Administrator Endpoints (Requires JWT + `role: 'admin'`)

All `/api/admin/*` and category mutation endpoints return `403 Forbidden` for regular users.
- `GET /api/admin/dashboard` & `GET /api/admin/analytics`: MongoDB aggregation analytics + suspicious credit detection.
- `GET /api/admin/users` & `PUT /api/admin/users/:id/status`: Search users and suspend/activate accounts (`{ "status": "suspended" }`).
- `POST /api/admin/users/:id/credits`: Manual audit credit adjustment (`{ "amount": 2, "reason": "..." }`).
- `GET /api/admin/skills` & `PUT /api/admin/skills/:id`: Activate/deactivate or flag listings.
- `GET /api/admin/exchanges`: Monitor exchange requests across the platform.
- `GET /api/admin/reports` & `PUT /api/admin/reports/:id`: Resolve/dismiss reports with optional actions (`suspend_user`, `deactivate_skill`, `hide_review`).
- `GET /api/admin/reviews` & `PUT /api/admin/reviews/:id`: Hide or restore reviews.
- `POST /api/categories` & `PUT /api/categories/:id`: Manage platform skill categories.

---

## Intelligent Skill Matching Formula (`server/services/matchingService.js`)

The backend computes a deterministic score from **0 to 100**:

1. **Mutual Skill Compatibility (0–50 pts):**
   - **Two-way mutual match** (A can teach what B wants AND B can teach what A wants): `35` base points + up to `15` points for exact/token similarity and multi-skill overlap.
   - **One-way match only:** Capped at `22` points so genuine mutual exchanges always rank higher.
2. **Availability Compatibility (0–20 pts):** Overlap in available weekdays (`0–12` pts) and preferred time slots (`0–8` pts).
3. **Learning Mode Preference (0–15 pts):** `15` pts for exact mode match, `13` pts if either user accepts `Both`, `6` pts otherwise.
4. **Experience Level Alignment (0–10 pts):** Evaluates whether mentor's skill level meets or exceeds learner's goal level.
5. **Reputation / Rating Bonus (0–5 pts):** Scaled from partner's verified `ratingAverage`.

---

## Skill Credit System Rules

- **Non-monetary learning incentive:** Credits cannot be edited directly by users.
- **Starter Balance:** `+5` credits (`WELCOME_BONUS`) on registration.
- **Teaching Reward:** `+2` credits (`SESSION_TAUGHT`) when both participants confirm session completion.
- **Credit-Based Learning:** `-1` credit (`SESSION_LEARNED`) when booking a `Credit` exchange instead of a `Mutual` swap.
- **Ledger Integrity:** Every balance change creates an immutable `CreditTransaction` with `balanceAfter` and a unique partial index on `{ relatedSession, user, type }` to prevent duplicate rewards.

---

## Socket.IO Real-Time Events

WebSocket connections require a valid JWT via `socket.handshake.auth.token`.
- **Server -> Client:** `users:online`, `message:new`, `typing:start`, `typing:stop`, `message:read`, `conversation:updated`, `notification:new`.
- **Client -> Server:** `join_conversation`, `leave_conversation`, `send_message`, `typing_start`, `typing_stop`, `mark_read`.

---

## Database Schemas, Indexing & Aggregations

See [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md) for the full ER diagram, all 11 Mongoose schemas, indexes, and relationships.
Key MongoDB aggregation pipelines in `server/services/analyticsService.js` and `server/controllers/reviewController.js`:
- Monthly user registration trends (`$match`, `$group` by year/month, `$sort`, `$project`)
- Weekly exchange request & acceptance activity (`$dateToString` grouping)
- Top skill categories and most viewed skills
- Session status & completion rate statistics
- Average user rating recalculation (`$avg` on visible reviews)
- High-velocity credit account audit detection

---

## Project Folder Structure

```text
WEB dEV-III CAPSTONE/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Reusable UI primitives, Modals, ProtectedRoute
│   │   ├── context/            # AuthContext, SocketContext
│   │   ├── layouts/            # AppLayout (sidebar + topbar)
│   │   ├── pages/              # All 22 application & admin pages
│   │   ├── services/           # Axios client & error helper
│   │   ├── styles/             # Dark SaaS CSS design system
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vercel.json
│   └── package.json
├── server/                     # Node.js + Express + Socket.IO backend
│   ├── config/                 # env, db, cloudinary, seed.js
│   ├── controllers/            # 14 modular controllers
│   ├── middleware/             # auth (JWT + RBAC), errorHandler, rateLimiter, upload, validate
│   ├── models/                 # 11 Mongoose models with indexes
│   ├── routes/                 # 14 Express route modules
│   ├── services/               # matchingService, creditService, notificationService, analyticsService
│   ├── sockets/                # Authenticated Socket.IO handlers
│   ├── tests/                  # End-to-end integration test suite
│   ├── utils/                  # AppError, asyncHandler, apiResponse, seedData
│   ├── validators/             # express-validator request rules
│   ├── app.js
│   └── server.js
├── docs/
│   ├── API_DOCUMENTATION.md
│   └── DATABASE_DESIGN.md
├── postman/
│   └── SkillSwap.postman_collection.json
├── .env.example
├── render.yaml
└── README.md
```

---

## Testing

### Automated Integration Suite (Backend + Real MongoDB + Socket.IO)
Run the full integration test suite (covers auth, duplicate/invalid checks, RBAC, profile tamper protection, marketplace search/ownership, mutual matching, requests, Socket.IO real-time chat & persistence, session conflicts, dual-party completion, idempotent credit ledger, reviews, and admin analytics):
```bash
npm run test:server
```

### Frontend Production Build Verification
```bash
npm run build:client
```

### Postman Collection
Import [`postman/SkillSwap.postman_collection.json`](postman/SkillSwap.postman_collection.json) into Postman, start the backend server (`npm run dev:server`), run `npm run seed`, and execute the requests in order.

---

## Future Scope
- Integrated WebRTC video/audio rooms directly inside Exchange Details.
- Automated email/calendar (`.ics`) reminders for upcoming sessions.
- Multi-language UI localization and skill badge certifications.

## Contributors
- **Web Development 3 Capstone Project Team** — Full-Stack Architecture, UI/UX, Backend Services, and Database Engineering.
