# SkillSwap — REST API & Socket.IO Reference

Base URL: `http://localhost:5000/api`  
Authentication Header: `Authorization: Bearer <JWT_TOKEN>`

For full actor-wise request/response JSON examples, see the root [README.md](../README.md) and importable Postman collection in [postman/SkillSwap.postman_collection.json](../postman/SkillSwap.postman_collection.json).

## Summary of Endpoints

### Public / Guest Endpoints
- `GET /api/health` — API health check
- `GET /api/stats/public` — Live platform statistics, featured skills, seeded testimonials
- `GET /api/categories` — List active skill categories with listing counts
- `GET /api/skills` — Search, filter, sort, and paginate skill listings
- `GET /api/skills/:id` — View skill listing details (increments viewsCount)
- `GET /api/users` — Browse/search public user profiles
- `GET /api/users/:id` — View user profile, listings, and reviews
- `GET /api/users/:id/reviews` — View user reviews
- `POST /api/auth/register` — Register new learner (`role: 'user'`)
- `POST /api/auth/login` — Authenticate and receive JWT

### User / Learner Endpoints (Requires JWT)
- `POST /api/auth/logout` — Logout confirmation
- `GET /api/auth/me` — Fetch authenticated user profile
- `PUT /api/auth/password` — Change password
- `GET /api/users/dashboard` — Personalized dashboard stats, matches, upcoming sessions
- `PUT /api/users/profile` — Update own profile, skills, availability
- `POST /api/users/profile/avatar` — Upload profile picture (Cloudinary or base64 fallback)
- `GET /api/skills/my` — Own skill listings
- `POST /api/skills` — Publish new skill listing
- `PUT /api/skills/:id` — Update own skill listing
- `DELETE /api/skills/:id` — Delete own skill listing
- `GET /api/matches` — Ranked compatible partners (0–100 score)
- `GET /api/matches/:userId` — Compatibility breakdown with specific user
- `POST /api/requests` — Send exchange request
- `GET /api/requests/incoming` — Incoming requests
- `GET /api/requests/outgoing` — Outgoing requests
- `GET /api/requests/:id` — Exchange details + conversation + sessions
- `PUT /api/requests/:id/accept` — Accept pending request & unlock conversation
- `PUT /api/requests/:id/reject` — Reject pending request
- `PUT /api/requests/:id/cancel` — Cancel own pending request
- `POST /api/sessions` — Schedule session (with conflict detection)
- `GET /api/sessions` — List upcoming/past/all sessions
- `GET /api/sessions/:id` — Get session details
- `PUT /api/sessions/:id` — Reschedule or update session
- `PUT /api/sessions/:id/complete` — Confirm session completion (dual-party workflow)
- `PUT /api/sessions/:id/cancel` — Cancel scheduled session
- `GET /api/messages/conversations` — List user's conversations
- `GET /api/messages/:conversationId` — Load messages & mark as read
- `POST /api/messages` — Send message (REST fallback)
- `GET /api/notifications` — List notifications & unread count
- `PUT /api/notifications/read-all` — Mark all notifications read
- `PUT /api/notifications/:id/read` — Mark single notification read
- `POST /api/reviews` — Submit rating (1–5) and comment for completed session
- `GET /api/reviews/my` — Received, given, and pending-review sessions
- `GET /api/credits/balance` — Current credit balance, earned, spent
- `GET /api/credits/history` — Full credit ledger history
- `POST /api/reports` — Submit moderation report (User / Skill / Review)
- `GET /api/reports/my` — List own submitted reports

### Administrator Endpoints (Requires JWT + `role === 'admin'`)
- `GET /api/admin/dashboard` — Aggregation analytics overview
- `GET /api/admin/analytics` — Full charts + suspicious credit activity detection
- `GET /api/admin/users` — Search & filter all accounts
- `PUT /api/admin/users/:id/status` — Suspend or activate user account
- `POST /api/admin/users/:id/credits` — Adjust user credits with ledger audit trail
- `GET /api/admin/skills` — List/filter all skills for moderation
- `PUT /api/admin/skills/:id` — Activate/deactivate or flag skill listing
- `GET /api/admin/exchanges` — Monitor exchange requests
- `GET /api/admin/reports` — View moderation reports
- `PUT /api/admin/reports/:id` — Update report status and apply moderation actions
- `GET /api/admin/reviews` — View reviews for moderation
- `PUT /api/admin/reviews/:id` — Hide or restore review
- `POST /api/categories` — Create new skill category
- `PUT /api/categories/:id` — Update existing skill category
