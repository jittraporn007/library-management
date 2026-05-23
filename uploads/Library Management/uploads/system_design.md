# Library Management System with AI Assistance
## System Design Documentation

## 1. Project Overview

A Library Management System focused on **state management over time**, supporting:

- Book search and availability tracking
- Borrow and return workflows
- Reservation queue management
- Due date and fine calculation
- Librarian dashboard
- AI Assistant for members and librarians
- Future real-time updates

Core system challenge:

Managing changing states of books and reservations.

Example state lifecycle:

```text
Available
↓
Borrowed
↓
Overdue
↓
Returned
↓
Available
```

With reservation:

```text
Borrowed
↓
Returned
↓
Reserved for next member
↓
Picked up
↓
Borrowed
```

---

# 2. Actors

## Member

Responsibilities:

- Search books
- View availability
- Reserve books
- Cancel reservation
- View borrow history
- View due dates
- View fines
- Ask AI assistant

---

## Librarian

Responsibilities:

- Manage books
- Manage book copies
- Approve borrow actions
- Process returns
- Manage reservation queue
- View dashboard
- Handle overdue books

---

## Admin

Responsibilities:

- Manage users and roles
- Configure borrowing rules
- Configure fine rules
- Configure reservation expiration rules
- Manage system-level settings
- View audit logs
- Monitor overall system usage
- Support librarian operations when needed

Admin should focus on system configuration and governance, while Librarian should focus on daily library operations.

---

## AI Assistant

Responsibilities:

- Answer questions
- Recommend books
- Summarize dashboard information
- Explain member status
- Explain fines
- Help search books

---

## Scheduler / Background Jobs

Responsibilities:

- Check overdue books
- Expire reservations
- Send notifications
- Update statuses automatically

---

# 3. Functional Requirements

## Authentication

Features:

- Login
- Register
- Role management

Roles:

```text
Member
Librarian
Admin
```

Role purpose:

```text
Member = End user who searches, reserves, and borrows books
Librarian = Operator who manages books, borrow, return, and reservations
Admin = System configurator who manages users, rules, permissions, and audit logs
```

---

## Book Management

Features:

- Create book
- Update book
- Delete book
- Upload cover image
- Categorize books
- Search books
- Filter books
- Manage copies

Book statuses:

```text
Available
Borrowed
Reserved
Lost
Damaged
Overdue
```

---

## Borrow Management

Features:

- Borrow book
- Return book
- Calculate due date
- Calculate overdue fine
- Borrow limit validation

Example rules:

```text
Max borrow = 5 books
Borrow duration = 7 days
Fine = $1/day overdue
```

---

## Reservation Queue

Features:

- Reserve unavailable book
- Queue ordering
- Queue expiration
- Reservation cancellation
- Pickup confirmation

Queue strategy:

```text
First Come First Serve (FCFS)
```

Example:

```text
Book:
Clean Code

Queue:

1 User A
2 User B
3 User C
```

---

## Admin Management

Admin features should focus on system configuration, access control, and governance.

Features:

- Manage users
- Assign roles
- Activate / deactivate users
- Configure borrowing rules
- Configure fine rules
- Configure reservation pickup expiry
- Configure maximum borrowed books
- View audit logs
- View system usage overview
- Manage global system settings

Admin should not replace Librarian in daily operations.

Design principle:

```text
Librarian = Daily operation
Admin = System policy and configuration
```

---

## Dashboard

Librarian dashboard should include:

Metrics:

- Total books
- Available books
- Borrowed books
- Reserved books
- Overdue books
- Active reservations
- Total fines
- Popular books
- Most active members

Charts:

- Borrow trend
- Monthly usage
- Overdue trend

---

# 4. Non-Functional Requirements

Requirements:

### Performance

Search response:

```text
< 1 second
```

Borrow process:

```text
< 2 seconds
```

---

### Availability

Target:

```text
99%
```

---

### Scalability

Support:

```text
Multiple libraries
Multiple branches
Thousands of books
Thousands of users
```

---

### Security

Implement:

- JWT Authentication
- Role authorization
- Audit logs

---

# 5. High Level Architecture

```text
Frontend (React)

├── Public Landing Page
├── Authentication Pages
│   ├── Sign In
│   └── Sign Up
├── Member Portal
│   ├── Book Search
│   ├── Book Detail
│   ├── Reservation
│   ├── Borrow History
│   ├── Fine Status
│   └── AI Assistant Chat
├── Librarian Console
│   ├── Book Management
│   ├── Book Copy Management
│   ├── Borrow / Return Operation
│   ├── Reservation Queue Management
│   ├── Fine Management
│   └── Dashboard
└── Admin Console
    ├── User Management
    ├── Role Management
    ├── Library Rule Settings
    ├── System Settings
    └── Audit Logs

↓

Backend API

├── Auth Service
│   ├── Login / Register
│   ├── JWT Authentication
│   └── Profile Management
├── User Service
│   ├── User Management
│   └── Role Assignment
├── Book Service
│   ├── Book Catalog
│   ├── Category Management
│   └── Book Copy Management
├── Borrow Service
│   ├── Borrow Validation
│   ├── Borrow Transaction
│   ├── Return Transaction
│   └── Due Date Calculation
├── Reservation Service
│   ├── Queue Management
│   ├── Pickup Expiration
│   └── Reservation Status Update
├── Fine Service
│   ├── Fine Calculation
│   ├── Fine Payment Status
│   └── Fine Waiver
├── Rule Service
│   ├── Borrow Duration Rules
│   ├── Fine Rules
│   ├── Borrow Limit Rules
│   └── Reservation Expiry Rules
├── Dashboard Service
│   ├── Summary Metrics
│   ├── Borrow Trends
│   ├── Overdue Reports
│   └── Popular Books
├── Notification Service
│   ├── In-App Notifications
│   ├── Email Notifications
│   └── Reminder Events
├── Audit Log Service
│   ├── User Actions
│   ├── Admin Changes
│   └── Borrow / Return Events
└── AI Service
    ├── AI Chat
    ├── Book Recommendation
    ├── Dashboard Summary
    └── Fine / Due Date Explanation

↓

Database

PostgreSQL

Core tables:
users, roles, user_roles, books, book_copies, categories,
borrow_records, reservations, fines, library_rules,
notifications, audit_logs

↓

Background Jobs

Cron Jobs / Queue Workers

Scheduled tasks:
├── Check overdue books
├── Update overdue status
├── Expire reservation pickup
├── Notify next reservation queue member
├── Send return reminders
└── Generate scheduled reports

↓

Optional Realtime Layer

WebSocket / SSE

Realtime events:
├── book.status.updated
├── reservation.queue.updated
├── reservation.ready_for_pickup
├── notification.created
└── dashboard.updated
```

Architecture decision:

```text
MVP can use a modular monolith backend.

Each service can be implemented as a module inside one backend application first.
If the system grows, each module can later be separated into microservices.
```

---

# 6. Suggested Database Design

## users

Stores account information for members, librarians, and admins.

```text
id
name
email
passwordHash
status: Active | Inactive | Suspended
createdAt
updatedAt
```

---

## roles

Stores available system roles.

```text
id
code: MEMBER | LIBRARIAN | ADMIN
name
description
createdAt
updatedAt
```

---

## user_roles

Maps users to roles.

```text
id
userId
roleId
assignedBy
assignedAt
```

---

## categories

Stores book categories.

```text
id
name
description
createdAt
updatedAt
```

---

## books

Stores main book catalog information.

```text
id
title
author
isbn
categoryId
description
coverImage
publisher
publishedYear
createdAt
updatedAt
```

---

## book_copies

Tracks physical copies of each book.

```text
id
bookId
barcode
status
currentBorrowerId
location
createdAt
updatedAt
```

Status:

```text
Available
Borrowed
Reserved
Lost
Damaged
Maintenance
```

Note:

```text
books = book title / catalog
book_copies = actual physical book copy
```

---

## borrow_records

Tracks borrow and return lifecycle.

```text
id
memberId
bookCopyId
borrowedAt
dueDate
returnedAt
status
fineAmount
createdBy
returnedBy
createdAt
updatedAt
```

Status:

```text
Borrowed
Returned
Overdue
Lost
Damaged
```

---

## reservations

Tracks reservation queue for unavailable books.

```text
id
bookId
memberId
queueNumber
status
reservedAt
readyAt
pickupExpiresAt
completedAt
cancelledAt
createdAt
updatedAt
```

Status:

```text
Waiting
ReadyForPickup
Expired
Cancelled
Completed
```

---

## fines

Tracks fine records.

```text
id
borrowRecordId
memberId
amount
reason
status
createdAt
paidAt
waivedAt
waivedBy
```

Status:

```text
Unpaid
Paid
Waived
Cancelled
```

---

## library_rules

Stores configurable business rules.

```text
id
borrowDays
finePerDay
gracePeriod
maxBorrowBooks
maxFineAmount
reservationExpireHours
allowBorrowWithUnpaidFine
updatedBy
updatedAt
```

Example:

```text
borrowDays = 7
finePerDay = 10
gracePeriod = 1
maxBorrowBooks = 5
maxFineAmount = 300
reservationExpireHours = 24
```

---

## notifications

Stores user notifications.

```text
id
userId
type
title
message
status: Unread | Read
createdAt
readAt
```

Notification types:

```text
ReservationReady
ReservationExpired
BookOverdue
FineGenerated
ReturnReminder
SystemAnnouncement
```

---

## audit_logs

Tracks important system actions.

```text
id
actorUserId
action
entityType
entityId
description
metadata
createdAt
```

Example actions:

```text
BOOK_CREATED
BOOK_BORROWED
BOOK_RETURNED
RULE_UPDATED
USER_ROLE_UPDATED
FINE_WAIVED
```

---

## system_settings

Stores global application settings.

```text
id
key
value
description
updatedBy
updatedAt
```

---

## Database Relationship Summary

```text
users 1---N borrow_records
users 1---N reservations
users 1---N fines
users N---N roles through user_roles

categories 1---N books
books 1---N book_copies
books 1---N reservations

book_copies 1---N borrow_records
borrow_records 1---0..1 fines

users 1---N notifications
users 1---N audit_logs
```

---

# 7. Core Workflows

## Borrow Flow

```text
Member walks in

↓

Librarian scans member

↓

Librarian scans book

↓

Validate:

- available?
- unpaid fine?
- borrow limit?

↓

Create borrow record

↓

Set due date

↓

Update status:

Available
→
Borrowed
```

---

## Return Flow

```text
Return book

↓

Check due date

↓

Calculate fine

↓

Update borrow record

↓

Check reservation queue

↓

Queue exists?

YES:

Returned
→
Reserved

NO:

Returned
→
Available
```

---

## Reservation Flow

```text
Reserve unavailable book

↓

Add queue

↓

Book returned

↓

Notify first queue member

↓

Pickup within 24h?

YES

Borrow

NO

Expire reservation

↓

Move next queue
```

---

# 8. API Design

## Auth

```http
POST /auth/register
POST /auth/login
POST /auth/logout
GET  /auth/profile
PATCH /auth/profile
```

---

## Users

```http
GET   /users
GET   /users/:id
PATCH /users/:id
PATCH /users/:id/status
```

---

## Roles

```http
GET   /roles
POST  /users/:id/roles
DELETE /users/:id/roles/:roleId
```

---

## Books

```http
GET    /books
GET    /books/:id
POST   /books
PATCH  /books/:id
DELETE /books/:id
```

Query examples:

```http
GET /books?search=react&category=programming&status=Available
GET /books?author=Robert%20Martin
```

---

## Categories

```http
GET    /categories
POST   /categories
PATCH  /categories/:id
DELETE /categories/:id
```

---

## Book Copies

```http
GET    /books/:bookId/copies
POST   /books/:bookId/copies
GET    /book-copies/:id
PATCH  /book-copies/:id
PATCH  /book-copies/:id/status
```

---

## Borrow

```http
POST /borrows
GET  /borrows
GET  /borrows/:id
POST /borrows/:id/return
GET  /members/:id/borrows
GET  /borrows/overdue
```

Borrow request example:

```json
{
  "memberId": "user-001",
  "bookCopyId": "copy-001"
}
```

Return request example:

```json
{
  "returnedAt": "2026-05-18T10:00:00Z"
}
```

---

## Reservation

```http
POST  /reservations
GET   /reservations
GET   /reservations/:id
GET   /members/:id/reservations
GET   /books/:id/reservations
PATCH /reservations/:id/cancel
POST  /reservations/:id/confirm-pickup
POST  /reservations/:id/expire
```

---

## Fines

```http
GET   /fines
GET   /fines/:id
GET   /members/:id/fines
POST  /fines/:id/pay
PATCH /fines/:id/waive
```

---

## Library Rules

```http
GET   /library-rules
PATCH /library-rules
```

Only Admin should be allowed to update library rules.

---

## Notifications

```http
GET   /notifications
GET   /notifications/unread-count
PATCH /notifications/:id/read
PATCH /notifications/read-all
```

---

## Dashboard

```http
GET /dashboard/summary
GET /dashboard/overdue
GET /dashboard/popular-books
GET /dashboard/borrow-trends
GET /dashboard/reservation-queue
GET /dashboard/fines-summary
```

---

## Admin

```http
GET   /admin/users
PATCH /admin/users/:id/role
PATCH /admin/users/:id/status
GET   /admin/rules
PATCH /admin/rules
GET   /admin/audit-logs
GET   /admin/system-settings
PATCH /admin/system-settings
```

---

## Audit Logs

```http
GET /audit-logs
GET /audit-logs/:id
```

---

## AI

```http
POST /ai/chat
POST /ai/recommend
POST /ai/dashboard-summary
POST /ai/explain-fine
POST /ai/explain-book-status
```

---

## API Design Notes

```text
Member APIs should be restricted to the current authenticated user.
Librarian APIs should support daily operations such as borrow, return, and reservation queue.
Admin APIs should support system configuration, user management, rules, and audit logs.
```

---

# 9. AI Assistant Use Cases

## Member Questions

Examples:

```text
What books about React are available?

When should I return my books?

How much fine do I owe?

Recommend books similar to Clean Code.
```

---

## Librarian Questions

Examples:

```text
Summarize overdue books.

Which members have unpaid fines?

What are today's popular books?

Summarize dashboard metrics.
```

---

# 10. Realtime Enhancement (Optional)

Realtime events:

```text
book.status.updated

reservation.queue.updated

reservation.ready_for_pickup

notification.created

dashboard.updated
```

Technology:

```text
WebSocket
Server Sent Events
Socket.IO
```

Not required for MVP.

---

# 11. Suggested Tech Stack

Frontend:

```text
React
TypeScript
MUI
React Query
Zustand
React Hook Form
Zod
```

Backend:

```text
NodeJS
Elysia
PostgreSQL
Drizzle ORM
```

Realtime:

```text
WebSocket
Socket.IO
```

Queue:

```text
BullMQ
Cron Job
```

AI:

```text
OpenAI API
Claude API
RAG
```

Deployment:

```text
Docker
Cloud Run
Railway
Azure
```

---

# 12. Future Enhancements

Phase 1 — MVP

Focus on core library operation.

- Login
- Role-based access control
- Member role
- Librarian role
- Basic Admin role
- Search books
- Borrow
- Return
- Fine calculation
- Reservation queue
- Librarian dashboard
- Basic rule settings:
  - Borrow duration
  - Fine per overdue day
  - Reservation pickup expiry
  - Maximum borrowed books

Admin scope in Phase 1:

```text
Admin can configure basic rules.
Admin can manage users at a simple level.
Advanced permission management is not required yet.
```

---

Phase 2 — Better UX

Focus on making the system easier to use.

- Barcode scanner
- Email notification
- QR code
- Report export
- User status management
- Fine payment status
- Better Admin settings page

Admin scope in Phase 2:

```text
Admin can activate/deactivate users.
Admin can view basic audit logs.
Admin can update system settings from UI.
```

---

Phase 3 — Realtime

Focus on live updates.

- Live dashboard
- Live reservation updates
- Notifications
- Realtime queue updates
- Realtime book status updates

Admin scope in Phase 3:

```text
Admin can monitor system events and notifications.
```

---

Phase 4 — AI

Focus on intelligent assistance.

- AI recommendation
- AI search
- AI summary
- AI reporting
- AI assistant for Admin insights

Admin scope in Phase 4:

```text
Admin can ask AI to summarize system usage, overdue trends, and fine statistics.
```

---

Phase 5 — Enterprise

Focus on large-scale system support.

- Multi-library support
- Multiple branches
- Full audit logs
- Digital books
- Advanced permissions
- Role and permission customization
- Branch-level Admin
- System-wide reporting

Admin scope in Phase 5:

```text
Admin becomes a full system governance role.
Supports advanced permissions, branch configuration, and enterprise reporting.
```

---

# 13. Key Design Focus

This project should emphasize:

```text
State Management
+
Reservation Queue
+
Borrow Lifecycle
+
Time-based Events
+
AI Assistance
+
Scalable Architecture
```

The system is not only CRUD for books.

The main complexity is managing **book lifecycle and reservation states over time.**

---

## Fine Rule Management

Fine rules should not be hardcoded.

Libraries may define different borrowing durations, fine amounts, and reservation policies.

The system should allow Admin or Librarian to configure rules dynamically.

### Configurable Rules

```text
Borrow duration = 7 days
Fine per overdue day = 10 THB
Grace period = 1 day
Maximum borrowed books = 5
Maximum fine amount = 300 THB
Reservation pickup expiry = 24 hours
```

### Suggested Database Table

## library_rules

```text
id
borrowDays
finePerDay
gracePeriod
maxBorrowBooks
maxFineAmount
reservationExpireHours
updatedBy
updatedAt
```

### Rule Workflow

```text
Admin updates rules
↓
Save library_rules
↓
Borrow flow uses borrowDays
↓
Return flow uses finePerDay
↓
Generate fine record
```

---

# 14. Notification System

Notifications:
- Reservation ready for pickup
- Reservation expired
- Book overdue
- Fine generated
- Return reminder

Channels:
- In-app notification
- Email
- Push notification (Future)

---

# 15. Permission Matrix

| Feature | Member | Librarian | Admin |
|---|---|---|---|
| Search Books | ✓ | ✓ | ✓ |
| Borrow Book | × | ✓ | ✓ |
| Return Book | × | ✓ | ✓ |
| Reserve Book | ✓ | ✓ | ✓ |
| Manage Books | × | ✓ | ✓ |
| Configure Rules | × | × | ✓ |
| View Dashboard | × | ✓ | ✓ |
| Manage Users | × | × | ✓ |
| View Audit Logs | × | × | ✓ |

---

# 16. Edge Cases

System should handle:

- Borrow unavailable book
- Duplicate reservation
- Borrow limit exceeded
- Unpaid fine exists
- Lost book
- Damaged book
- Reservation timeout
- Return without borrow record

---

# 17. Lost / Damaged Book Flow

```text
Borrowed
↓
Member reports lost
↓
Librarian verifies
↓
Generate compensation
↓
Update status = Lost
```

---

# 18. Required Diagrams

Generate:
- ER Diagram
- Borrow Sequence Diagram
- Return Sequence Diagram
- Reservation Queue Sequence Diagram
- Fine Calculation Sequence Diagram
- Use Case Diagram
- Activity Diagram
