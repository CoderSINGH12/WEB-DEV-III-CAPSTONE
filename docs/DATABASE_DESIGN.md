# SkillSwap — MongoDB Database Design

## 1. Entity Relationship Overview

```mermaid
erDiagram
    User ||--o{ Skill : "owns"
    SkillCategory ||--o{ Skill : "categorizes"
    User ||--o{ ExchangeRequest : "sends / receives"
    ExchangeRequest ||--o| Conversation : "unlocks"
    Conversation ||--o{ Message : "contains"
    ExchangeRequest ||--o{ Session : "schedules"
    Session ||--o{ Review : "receives"
    Session ||--o{ CreditTransaction : "awards"
    User ||--o{ Notification : "receives"
    User ||--o{ Report : "submits"
```

## 2. Collections & Schemas

1. **User (`users`)**: Profile identity, bcrypt password hash (`select: false`), `role` (`user | admin`), `status` (`active | suspended`), `skillsToTeach`, `skillsToLearn`, `availability`, `preferredMode`, `ratingAverage`, `ratingCount`, `completedSessionsCount`, `skillCredits`.
2. **SkillCategory (`skillcategories`)**: 15 curated marketplace categories (`name`, `slug`, `description`, `icon`, `isActive`).
3. **Skill (`skills`)**: Public skill listings (`title`, `category`, `categoryName`, `description`, `experienceLevel`, `teachingMode`, `availability`, `owner`, `desiredExchangeSkills`, `tags`, `isActive`, `isFlagged`, `viewsCount`).
4. **ExchangeRequest (`exchangerequests`)**: Peer swap proposals (`sender`, `receiver`, `requestedSkill`, `requestedSkillTitle`, `offeredSkill`, `offeredSkillTitle`, `message`, `status`, `respondedAt`, `completedAt`).
5. **Conversation (`conversations`)**: Private 2-participant chat rooms tied to accepted `ExchangeRequest` records, with `lastMessage` and `unreadCounts`.
6. **Message (`messages`)**: Persisted chat messages (`conversation`, `sender`, `content`, `readBy`).
7. **Session (`sessions`)**: Scheduled sessions (`exchangeRequest`, `conversation`, `teacher`, `learner`, `scheduledDate`, `durationMinutes`, `mode`, `meetingDetails`, `status`, `completionConfirmations`, `creditsAwarded`).
8. **CreditTransaction (`credittransactions`)**: Immutable credit audit ledger (`user`, `type`, `amount`, `balanceAfter`, `description`, `relatedSession`, `createdBy`).
9. **Review (`reviews`)**: Post-session partner reviews (`session`, `reviewer`, `reviewee`, `rating`, `comment`, `isHidden`).
10. **Notification (`notifications`)**: Persistent activity & real-time alert items (`recipient`, `sender`, `type`, `title`, `message`, `link`, `isRead`).
11. **Report (`reports`)**: User/Skill/Review moderation reports (`reporter`, `targetType`, `targetUser/Skill/Review`, `reason`, `description`, `status`, `adminNotes`, `reviewedBy`).

## 3. Indexes Implemented

- `User`: unique indexes on `email` and `username`; compound `{ role: 1, status: 1 }`; skill array indexes `{ 'skillsToTeach.name': 1 }`, `{ 'skillsToLearn.name': 1 }`; `{ createdAt: -1 }`.
- `Skill`: text index on `{ title, description, tags }`; `{ category: 1, isActive: 1 }`; `{ owner: 1, isActive: 1 }`; `{ categoryName: 1, experienceLevel: 1 }`.
- `ExchangeRequest`: `{ sender: 1, status: 1, createdAt: -1 }`; `{ receiver: 1, status: 1, createdAt: -1 }`.
- `Conversation`: `{ participants: 1 }`, unique sparse `exchangeRequest`.
- `Message`: `{ conversation: 1, createdAt: 1 }`.
- `Session`: `{ scheduledDate: 1, status: 1 }`, `{ teacher: 1, scheduledDate: 1 }`, `{ learner: 1, scheduledDate: 1 }`.
- `Review`: unique compound `{ session: 1, reviewer: 1 }` preventing duplicate session reviews.
- `CreditTransaction`: unique partial index `{ relatedSession: 1, user: 1, type: 1 }` preventing duplicate session credit rewards.
- `Notification`: `{ recipient: 1, isRead: 1, createdAt: -1 }`.
