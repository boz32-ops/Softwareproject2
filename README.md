# আমার এলাকা | Amar Elaka - Local Area Problem Reporting and Resolution Platform

[![Node.js](https://img.shields.io/badge/Node.js-v20%2B-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9-brightgreen.svg)](https://leafletjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248.svg)](https://mongoosejs.com/)

**Amar Elaka (আমার এলাকা)** is a modern, responsive, full-stack civic technology web application built to empower local residents in reporting municipal problems, tracking resolution progress transparently, engaging in community prioritization through upvoting and discussions, and assisting authorized local administrators and municipal departments in managing and resolving civic issues.

---

## 🌟 Key Highlights & Design

1. **Bengali-First Interface with English Toggle**: Seamless i18n support featuring *Hind Siliguri* typography, accessible contrast, and clean layout designed for municipal usability.
2. **Interactive OpenStreetMap with Leaflet**: Custom category/status color-coded SVG markers, popups with photos, and an interactive GPS pin picker with automatic browser location detection.
3. **Smart Duplicate Detection**: Analyzes nearby active reports using the Haversine formula (proximity within 250 meters) and title keyword matching to prevent clutter and encourage upvoting existing complaints.
4. **Transparent Status Lifecycle & Audit Trail**:
   - Statuses: `Submitted` ➔ `Under Review` ➔ `Accepted` ➔ `In Progress` ➔ `Resolved` (with photo & technical proof) or `Rejected`.
   - Every transition logs the timestamp, responsible account, role, and explanation.
   - Resident reopen mechanism if the issue persists after resolution.
5. **Community Engagement**:
   - 1-resident-1-vote atomic support mechanism.
   - Public comments with official verified badges for municipal authorities.
   - Follow feature with in-app notification alerts on status progression.
   - Shareable direct URLs and community abuse flagging queue.
6. **Role-Based Civic Administration**:
   - Roles: `resident`, `moderator`, `administrator`.
   - Privilege escalation prevention (users cannot self-promote to administrator).
   - Administrative review, department assignment, priority re-evaluation, and internal notes.
   - Analytics breakdown (by area, category, status), user management, and UTF-8 CSV data export.
7. **Trust, Safety & Privacy**:
   - Helmet security headers, CORS restrictions, and rate limiters for auth and submission.
   - Mimetype and magic byte verification on uploaded images (max 4 images, 5MB each).
   - Citizen phone numbers and emails are strictly private and never exposed publicly.
   - Prominent Emergency 999 notice disclaimer across the platform.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, React-Leaflet, Leaflet |
| **Backend** | Node.js, Express.js, TypeScript, TSX, Zod (Validation), Multer |
| **Security & Auth** | JSON Web Tokens (JWT), BCrypt.js, Helmet, Express Rate Limit, CORS |
| **Database** | MongoDB with Mongoose (with automated MongoMemoryServer fallback) |
| **Testing** | Node.js Test Runner (`node:test`, `node:assert`) |

---

## 🗄️ Database Schemas & Models

- **User**: Name, email (unique, indexed), password (hashed), phone (private), role (`resident` \| `moderator` \| `administrator`), area, ward, district.
- **Department**: Department name (English & Bengali), code, description, contact email, phone, responsible categories, and coverage areas.
- **Report**: Unique `reportId` (e.g. `AE-2026-1001`), title, description, category, status, priority, area, address, GeoJSON location (`Point`), uploaded photo paths, author reference, assigned department, upvotes count, followers array, resolution proof, status history array, and demo data indicator.
- **Vote**: Compound unique index `{ report: 1, user: 1 }` ensuring each user can support a report at most once.
- **Comment**: Report reference, author, author role, comment content, and `isOfficial` badge indicator.
- **Notification**: Recipient, notification type (`STATUS_CHANGE`, `NEW_COMMENT`, `ASSIGNMENT`, `MODERATION`), bilingual title and message, unread tracking.
- **Flag**: Moderation queue tracking report flags (`spam`, `offensive`, `inaccurate`, `duplicate`, `other`), reporter, review status, and notes.
- **AuditLog**: Comprehensive audit trail capturing actor, action, target type, target ID, metadata, and client IP address.

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **npm**: v9.0.0 or higher
- **MongoDB**: Optional (a local MongoDB instance on port 27017 or MongoDB Atlas connection string). If no local MongoDB is detected, the backend **automatically spins up an embedded Mongo instance**, enabling zero-friction local testing out of the box!

---

### Step 1: Clone and Navigate to Directory

```bash
cd "amar-elaka"
```

---

### Step 2: Configure Environment Variables

#### Backend Configuration:
Inspect or edit `backend/.env` (a `.env.example` is also provided):

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/amar_elaka
USE_MEMORY_DB=false
JWT_SECRET=amar_elaka_civic_super_secure_jwt_secret_2026
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

#### Connect with MongoDB Compass:
1. Make sure the MongoDB Community Server service is running.
2. Open MongoDB Compass and enter `mongodb://127.0.0.1:27017` in the connection field.
3. Click **Connect**. The `amar_elaka` database will appear after the backend or seeder writes data to it.
4. In `backend/.env`, keep `MONGODB_URI=mongodb://127.0.0.1:27017/amar_elaka` and `USE_MEMORY_DB=false` so the backend uses the same local database.

For MongoDB Atlas, use the Atlas connection string in `MONGODB_URI` and paste that same URI into Compass. If the backend cannot reach MongoDB, it may fall back to a temporary in-memory database; that database is not available at the local Compass address and its data is not persistent.

---

### Step 3: Run Database Seeder (Demo Data)

Populate the database with realistic **Bozra, Ulipur, Kurigram (বজরা, উলিপুর, কুড়িগ্রাম)** problem reports, local municipal/union departments, and pre-configured test accounts:

```bash
cd backend
npm run seed
```

#### Pre-configured Test Accounts:
| Role | Email | Password | Access Level | Area |
|---|---|---|---|---|
| **Administrator** | `admin@amarelaka.gov.bd` | `Admin@123456` | Full admin & moderation access | Bozra UP, Ulipur |
| **Moderator** | `moderator@amarelaka.gov.bd` | `Moderator@123456` | Report status & flag moderation | Bozra Bazar, Ulipur |
| **Resident 1** | `resident@gmail.com` | `Resident@123456` | Problem submission & voting | Bozra High School Rd |
| **Resident 2** | `tamim@gmail.com` | `Resident@123456` | Problem submission & voting | Bozra Ghat Road |

---

### Step 4: Start the Backend Server

```bash
cd backend
npm run dev
```

The backend server will start on `http://localhost:5000`.
- Health Check: `http://localhost:5000/api/health`

---

### Step 5: Start the Frontend Application

Open a second terminal window:

```bash
cd frontend
npm run dev
```

The Vite dev server will start at `http://localhost:5173`.
Open `http://localhost:5173` in your browser.

---

## 🧪 Running Automated Tests

The application includes an automated test suite covering:
- Authentication & JWT token issuance
- Prevention of privilege escalation
- Zod schema validation & unique reportId generation
- Duplicate detection algorithm
- Single-vote community enforcement
- Role-based authorization (blocking residents from admin endpoints)
- Administrative status progression and audit log recording

Run the test suite:

```bash
cd backend
npm test
```

---

## 📡 REST API Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create a citizen account.
- `POST /api/auth/login` - Sign in and receive JWT token.
- `GET /api/auth/me` - Retrieve current authenticated profile.
- `PUT /api/auth/profile` - Update profile information or change password.

### Reports (`/api/reports`)
- `GET /api/reports/home-summary` - Summary KPIs (total, unresolved, resolved, urgent), recent and trending reports.
- `POST /api/reports/check-duplicate` - Check for duplicate active reports in the same category/neighborhood.
- `GET /api/reports` - List reports with filtering (`category`, `status`, `priority`, `area`, `q`, `sort`, `page`, `limit`).
- `GET /api/reports/:id` - Fetch single report details with populated history and permissions.
- `POST /api/reports` - Submit new problem report (supports multipart/form-data with photo attachments).
- `PATCH /api/reports/:id/status` - Update status, assign department, record proof (Moderators/Admins only).
- `POST /api/reports/:id/reopen` - Request report reopen if issue persists (Author only).
- `GET /api/reports/my-reports` - Fetch reports submitted by the logged-in resident.
- `GET /api/reports/my-followed` - Fetch reports followed by the logged-in resident.

### Engagement & Moderation
- `POST /api/reports/:id/vote` - Upvote / remove upvote (toggle, 1 vote per citizen).
- `POST /api/reports/:id/follow` - Toggle notification updates for a report.
- `POST /api/reports/:id/flag` - Submit abuse/spam flag for moderator review.
- `GET /api/reports/:id/comments` - Retrieve discussion comments.
- `POST /api/reports/:id/comments` - Post comment (marked official if posted by staff).
- `DELETE /api/reports/comments/:commentId` - Delete comment.

### Administration (`/api/admin`)
- `GET /api/admin/analytics` - System metrics by category, area, status, and resolution rate.
- `GET /api/admin/audit-logs` - Paginated administrative audit log trails.
- `GET /api/admin/flagged-reports` - Moderation queue for flagged content.
- `POST /api/admin/flags/:flagId/moderate` - Resolve or dismiss flag.
- `GET /api/admin/users` - View registered users.
- `PATCH /api/admin/users/:userId/role` - Update user role (Administrator only).
- `GET /api/admin/export-csv` - Download complete civic reports in UTF-8 CSV format.

### Departments (`/api/departments`)
- `GET /api/departments` - List active municipal departments.
- `POST /api/departments` - Add new department (Administrator only).

---

## 🛡️ Troubleshooting & FAQs

1. **Missing MongoDB daemon on machine?**
   - No problem! The backend automatically detects whether a live MongoDB instance is reachable. If not, it transparently boots a high-performance local embedded MongoDB instance inside the backend directory, requiring zero installation or configuration.
2. **Leaflet map tiles not rendering?**
   - Ensure an active internet connection to load standard OpenStreetMap tiles (`https://tile.openstreetmap.org/`).
3. **Uploaded photos not appearing?**
   - Uploaded files are securely stored in `backend/uploads/` and statically served by Express at `/uploads/<filename>`. Ensure `uploads/` directory exists (it is created automatically upon startup).
4. **Excel shows corrupted Bengali characters in exported CSV?**
   - The CSV export automatically includes the UTF-8 Byte Order Mark (`\uFEFF`), ensuring full native compatibility with Microsoft Excel, Google Sheets, and LibreOffice Calc in both Bengali and English.

---

## 📜 License
Built for community empowerment and civic transparency under the MIT License.
#   A m a r _ e l a k a  
 