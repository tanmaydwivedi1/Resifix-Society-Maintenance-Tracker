# ResiFix - System Design Document

This document details the core design choices, architectural workflows, and database schemas powering the Society Maintenance Tracker application.

---

## 1. Complaint Lifecycle

Complaints in ResiFix follow a strict status-based state machine model:

```
[ OPEN ]  ──(Admin assigns / visits)──>  [ IN PROGRESS ]  ──(Admin fixes issue)──>  [ RESOLVED ]
                                                                                         │
                                                                                 (Locked: Read Only)
```

1. **OPEN**: Default state when a Resident files a ticket.
2. **IN PROGRESS**: Initiated when an Admin acknowledges the issue or logs an action note (e.g. plumber dispatched).
3. **RESOLVED**: Marked when the issue is fixed.
   - **Resolution Lock**: Once a complaint reaches the `RESOLVED` state, the ticket is finalized. No further changes to status, priority, or comments are permitted. This prevents post-resolution altering of logs and preserves audit integrity.

---

## 2. History Model (Audit Log)

Transparency is maintained through the `ComplaintHistory` ledger:
- **Immutability**: Once written, history records are read-only and cannot be updated or deleted.
- **Auto-logging**: Every state transition (e.g. `OPEN` to `IN_PROGRESS` or updates to the `priority`) automatically triggers a database transaction that updates the ticket and appends a detailed entry to the `ComplaintHistory` table.
- **Combined Timelines**: The timeline view consolidates status transitions and optional conversation comments (notes posted by residents or admins) into a single, unified chronologically sorted stream.

---

## 3. Overdue Detection

ResiFix computes ticket latency dynamically to identify neglected issues:
- **Configurable Limit**: Instead of hardcoding, a `Setting` key (`overdue_threshold_days`, defaulting to `7`) stores the threshold limit in the database.
- **Just-in-Time Sync**: Rather than relying on unreliable server crons, the overdue status sync is executed on-the-fly upon database query triggers (like loading the complaints panel or fetching the dashboard metrics).
- **Execution**: The system updates all unresolved tickets (`OPEN` or `IN_PROGRESS`) where `createdAt` is older than `now() - threshold_days` to `overdue = true` in a single query. It also clears the flag for resolved tickets or tickets inside the threshold limit.
- **UI Priority**: Tickets with `overdue = true` are visually highlighted with red badges and sorted to the top of the Admin's list.

---

## 4. Photo Handling

Images are supported to help identify maintenance issues:
- **Validation**: Strict client and server-side checks restrict uploads to image formats (`image/*`) and cap size at **5MB**.
- **Hosting Pipeline**: The system uploads files securely to Cloudinary from a server route to keep API keys hidden.
- **Local Fallback**: If Cloudinary credentials are not present in the environment variables, the system automatically switches to writing files locally in the `public/uploads/` directory, making development and demonstration fully functional out-of-the-box.
- **Safe Naming**: Local files are stored with sanitized, unique timestamps (`Date.now() + random_salt`) to prevent directory traversal and filename collisions.

---

## 5. Notification Flow

ResiFix coordinates automated SMTP alerts:

```
[ Status Change ] ──> Trigger Email ──> [ Send Alert to Resident ] ──> Log to NotificationLog (SENT/FAILED)
[ Urgent Notice ] ──> Trigger Email ──> [ Send Alert to All Residents ] ──> Log to NotificationLog (SENT/FAILED)
```

- **SMTP Fallback**: If email configurations are not provided in the environment variables, the system defaults to console logging in development to avoid errors during test evaluations.
- **Audit Trails**: Every notification dispatch is recorded in the `NotificationLog` table. This logs the recipient, subject, full HTML body, delivery status (`SENT` or `FAILED`), and the precise error stack if the SMTP handshake fails.

---

## 6. Database Design Decisions

- **Relational Integrity**: A PostgreSQL relational model enforces referential consistency:
  - Users have a one-to-many relationship with Complaints.
  - Complaints have a one-to-many relation with History entries.
  - A restrictive delete (`onDelete: Restrict`) is configured on `Category` to prevent deleting departments that have active complaints.
  - Cascade delete (`onDelete: Cascade`) is set on `User` and `Complaint` parent models to clean up related records when a user or complaint is removed.
- **Database Transactions**: Operations that update the ticket state and write history are wrapped in Prisma database transactions (`prisma.$transaction`) to guarantee atomic operations and prevent partial database updates.
