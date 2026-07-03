# ResiFix - Society Maintenance Tracker

ResiFix is a full-stack production-ready web application built to streamline maintenance complaints management in apartment societies. It enables residents to submit complaints, upload photos, and track the resolution progress in real time via an immutable activity timeline. Admins can view analytics, update priority/status, publish announcements, customize settings, and audit notifications.

---

## Architecture Diagram

```mermaid
graph TD
  Resident[Resident Client] -->|Fetch/Raise Complaints| NextJS[Next.js App Router]
  Admin[Admin Client] -->|Admin Panel / Notices| NextJS
  NextJS -->|Verify Cookies/Auth| Middleware[Custom JWT Middleware]
  NextJS -->|Prisma ORM| DB[(Neon PostgreSQL Database)]
  NextJS -->|Multipart Upload| Cloudinary[(Cloudinary SDK)]
  NextJS -->|Nodemailer| SMTP[SMTP Server / console logger]
  SMTP -->|Sends Alerts| Resident
```

---

## Entity Relationship (ER) Diagram

```mermaid
erDiagram
    USER {
        string id PK
        string email UK
        string password
        string name
        enum role "RESIDENT | ADMIN"
        datetime createdAt
        datetime updatedAt
    }

    CATEGORY {
        string id PK
        string name UK
        datetime createdAt
        datetime updatedAt
    }

    COMPLAINT {
        string id PK
        string description
        string image "Optional URL"
        enum priority "LOW | MEDIUM | HIGH"
        enum status "OPEN | IN_PROGRESS | RESOLVED"
        string residentId FK
        string categoryId FK
        datetime createdAt
        datetime updatedAt
        datetime resolvedAt
        boolean overdue
    }

    COMPLAINT_HISTORY {
        string id PK
        string complaintId FK
        enum oldStatus
        enum newStatus
        string changedById FK
        string note "Optional"
        datetime timestamp
    }

    NOTICE {
        string id PK
        string title
        string content
        boolean pinned
        boolean important
        string adminId FK
        datetime createdAt
        datetime updatedAt
    }

    SETTING {
        string key PK
        string value
        string description
        datetime updatedAt
    }

    NOTIFICATION_LOG {
        string id PK
        string recipientEmail
        string subject
        string content
        enum status "SENT | FAILED"
        string error "Optional"
        datetime createdAt
    }

    USER ||--o{ COMPLAINT : "files"
    USER ||--o{ COMPLAINT_HISTORY : "updates"
    USER ||--o{ NOTICE : "posts"
    CATEGORY ||--o{ COMPLAINT : "classifies"
    COMPLAINT ||--o{ COMPLAINT_HISTORY : "tracks"
```

---

## Installation Guide

### Prerequisites
- Node.js (v18.x or above)
- npm (v10.x or above)
- A running PostgreSQL instance (or Neon Cloud DB connection)

### Steps

1. **Clone & Navigate**
   ```bash
   cd "Society maintenance tracker"
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Copy the template and fill in your database, JWT, Cloudinary, and SMTP credentials:
   ```bash
   cp .env.example .env
   ```

4. **Initialize Database Schema**
   Deploy the tables directly to your database:
   ```bash
   npx prisma db push
   ```

5. **Generate Prisma Client**
   ```bash
   npx prisma generate
   ```

6. **Seed Database**
   Populate categories, default settings, notices, and test accounts:
   ```bash
   npx prisma db seed
   ```

7. **Run Tests**
   Validate authentication token algorithms, overdue limits, and email configurations:
   ```bash
   npm test
   ```

8. **Start Application**
   Run the development server locally:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## Folder Structure

```
├── prisma/
│   ├── schema.prisma       # Database schema models
│   └── seed.ts             # Seeding categories, settings, and users
├── public/                 # Static assets & local upload folder
├── src/
│   ├── app/
│   │   ├── api/            # API Route Handlers (Back-end)
│   │   │   ├── auth/       # register, login, logout, me endpoints
│   │   │   ├── complaints/ # GET lists, POST ticket, status/priority actions
│   │   │   ├── notices/    # announcements collection & CRUD actions
│   │   │   ├── settings/   # GET/PUT settings configurations
│   │   │   ├── upload/     # image uploader endpoint
│   │   │   └── admin/      # email notifications log
│   │   ├── admin/          # Admin Portal Views (front-end)
│   │   ├── dashboard/      # Resident Portal Views (front-end)
│   │   ├── login/          # Login View
│   │   ├── register/       # Registration View
│   │   ├── globals.css     # Global styles and Tailwind v4 theme
│   │   └── layout.tsx      # App wrapper with Context Providers
│   ├── components/
│   │   ├── DashboardLayout.tsx # Side navigation with theme switcher
│   │   ├── ComplaintDetailsView.tsx # Timeline details sheet
│   │   └── Providers.tsx   # Toast alerts and Dark/Light Mode state
│   ├── hooks/
│   │   └── useAuth.ts      # Auth status hook
│   ├── lib/
│   │   ├── auth.ts         # JWT helper and password hashers
│   │   ├── db.ts           # Prisma Client global instance exporter
│   │   ├── email.ts        # Nodemailer service and audit logger
│   │   └── test-runner.ts  # Standard local tests runner
│   └── middleware.ts       # Secure Edge routing interceptor
```

---

## Environment Variables

| Variable | Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | Neon or local PostgreSQL database connection string | `postgresql://user:pass@host:5432/db` |
| `JWT_SECRET` | Secret key used for signing session tokens | `your_secret_key_here` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary name for image hosting | `your_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary API Key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API Secret | `your_api_secret` |
| `SMTP_HOST` | Host address of SMTP server | `smtp.ethereal.email` |
| `SMTP_PORT` | Port of SMTP server | `587` |
| `SMTP_USER` | SMTP Username | `username@example.com` |
| `SMTP_PASS` | SMTP Password | `password` |
| `SMTP_FROM` | Sender identity header | `Society Tracker <noreply@society.com>` |

---

## API Documentation

### Authentication
- `POST /api/auth/register` - Create Resident account. Returns user info.
- `POST /api/auth/login` - Authenticate credentials. Issues JWT cookie.
- `POST /api/auth/logout` - Clear JWT cookie.
- `GET /api/auth/me` - Fetch profile details of logged-in user.

### Complaints
- `GET /api/complaints` - Fetch complaints. Residents see their own. Admins see all with query filters (`status`, `priority`, `categoryId`, `overdue`, `search`, `startDate`, `endDate`).
- `POST /api/complaints` - Submit new complaint. (Resident only).
- `GET /api/complaints/:id` - Fetch complaint detail and status history.
- `PATCH /api/complaints/:id/status` - Update complaint status. Triggers email. (Admin only).
- `PATCH /api/complaints/:id/priority` - Update complaint priority. (Admin only).
- `POST /api/complaints/:id/notes` - Post a comment to the complaint timeline.

### Notice Board
- `GET /api/notices` - Fetch notice board. Pinned items first.
- `POST /api/notices` - Create new notice. Broadcasts email if `important`. (Admin only).
- `PUT /api/notices/:id` - Edit notice details. (Admin only).
- `DELETE /api/notices/:id` - Delete notice. (Admin only).

### System & Audit
- `GET /api/settings` - Retrieve all configurations.
- `PUT /api/settings` - Modify setting key (e.g. overdue threshold). (Admin only).
- `POST /api/upload` - Secure image parser. Returns storage URL.
- `GET /api/admin/notification-logs` - Retrieve email audit log history. (Admin only).

---

## Deployment Guide

### Database (Neon PostgreSQL)
1. Register on [Neon.tech](https://neon.tech) and create a free PostgreSQL project.
2. Copy the Connection string (Transactional Mode pooler recommended).
3. Assign this string to `DATABASE_URL` in environment configurations.

### Application (Vercel)
1. Connect your GitHub repository to [Vercel](https://vercel.com).
2. Configure settings:
   - Framework Preset: **Next.js**
   - Root Directory: `./` (or leave default)
3. Enter Environment Variables under project settings:
   - `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_*`, `SMTP_*`.
4. Deploy. Vercel automatically builds, compiles, and optimizes the Next.js production bundle.
