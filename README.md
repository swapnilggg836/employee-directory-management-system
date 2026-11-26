# EmployeeHub – Employee Directory Management System

**EmployeeHub** is a full-stack, multi-tenant Employee Directory Management System built for small and medium-sized organizations. Each registered user receives a private, isolated workspace to manage their employee records while sharing standardized department reference data across the platform.

---

## Table of Contents

- [Application Screenshots](#application-screenshots)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Folder Structure](#project-folder-structure)
- [Prerequisites](#prerequisites)
- [Database Design](#database-design)
- [Docker MySQL Setup](#docker-mysql-setup)
- [Manual MySQL Setup](#manual-mysql-setup)
- [Backend Installation](#backend-installation)
- [Environment Configuration](#environment-configuration)
- [Database Migration](#database-migration)
- [Database Seeding](#database-seeding)
- [Starting Flask](#starting-flask)
- [Frontend Installation](#frontend-installation)
- [Frontend Environment Configuration](#frontend-environment-configuration)
- [Starting Vite](#starting-vite)
- [Demo Login Credentials](#demo-login-credentials)
- [Complete API Documentation](#complete-api-documentation)
- [Validation Rules](#validation-rules)
- [Authentication Flow](#authentication-flow)
- [Data Isolation Explanation](#data-isolation-explanation)
- [CSV Export Functionality](#csv-export-functionality)
- [Backend Testing](#backend-testing)
- [Frontend Testing](#frontend-testing)
- [Troubleshooting](#troubleshooting)
- [Security Considerations](#security-considerations)
- [Future Enhancements](#future-enhancements)

---

## Application Screenshots

Screenshots should be stored in `docs/screenshots/`:

| View | File | Description |
| :--- | :--- | :--- |
| Sign In | [signin.png](docs/screenshots/signin.png) | Split-screen orange-branded Sign In page |
| Sign Up | [signup.png](docs/screenshots/signup.png) | Registration page with inline password rules |
| Desktop Dashboard | [dashboard-desktop.png](docs/screenshots/dashboard-desktop.png) | Summary KPI cards, filters, and employee table |

---

## Features

- **User Registration & Authentication**: Bcrypt password hashing, Marshmallow validation, and JWT Bearer token sessions (24h default, 7-day Remember Me).
- **Private User Workspaces**: Strict server-side ownership enforcement ensuring User A can never read, edit, deactivate, delete, or export User B's employees.
- **Shared Reference Departments**: 10 pre-seeded organization departments accessible read-only to all authenticated users.
- **Full Employee Lifecycle CRUD**: Create, view profile details, edit, activate/deactivate, and delete employees with confirmation dialogs.
- **Real-Time Summary Metrics**: Live Total, Active, Inactive employee counts and Department count fetched from the API.
- **Debounced Search & Multi-Criteria Filtering**: Case-insensitive search by name or email (400ms debounce), department filter, status filter (`all`, `active`, `inactive`), and sorting (`name`, `joining_date`, `asc`/`desc`).
- **Server-Side Pagination**: Configurable page sizes (`5`, `10`, `25`, `50`; backend max `100`).
- **Formula-Safe CSV Export**: Exports all matching records across pages with UTF-8 encoding and CSV formula injection neutralization.
- **Responsive UI**: Orange SaaS theme verified across `320px`–`1440px` breakpoints with table-to-card adaptation below `768px`.

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript ES6+, React Router DOM, Axios, Plain CSS (CSS Variables), React Context API, React Hooks, Lucide React, React Hot Toast, date-fns |
| **Backend** | Python 3.11+, Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended, Flask-Bcrypt, Flask-CORS, Marshmallow, PyMySQL, python-dotenv |
| **Database** | MySQL 8, SQLAlchemy ORM, Alembic Migrations |
| **Testing** | Backend: pytest, pytest-cov · Frontend: Vitest, React Testing Library, jsdom |
| **DevOps** | Git, Docker Compose, Postman-compatible JSON REST APIs |

---

## System Architecture

```text
Browser (React 18 + Vite SPA)
   │
   ▼  HTTP/JSON + Authorization: Bearer <JWT>
Axios API Client (Request & 401 Response Interceptors)
   │
   ▼
Flask REST API (Application Factory + Blueprints: /api/auth, /api/employees, /api/departments)
   │
   ▼
Marshmallow Schemas & @auth_required Decorator (Validation + JWT Identity Extraction)
   │
   ▼
Service Layer (AuthService, EmployeeService, ExportService — enforces user_id scoping)
   │
   ▼
SQLAlchemy ORM (User, Department, Employee models + Indexes + Foreign Keys)
   │
   ▼
MySQL 8 Database (employee_directory_db)
```

---

## Project Folder Structure

```text
EmployeeDirectory/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── extensions.py
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── department.py
│   │   │   └── employee.py
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── auth_schema.py
│   │   │   ├── employee_schema.py
│   │   │   └── department_schema.py
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── employees.py
│   │   │   └── departments.py
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── auth_service.py
│   │   │   ├── employee_service.py
│   │   │   └── export_service.py
│   │   └── utils/
│   │       ├── __init__.py
│   │       ├── decorators.py
│   │       ├── validators.py
│   │       └── errors.py
│   ├── migrations/
│   │   ├── alembic.ini
│   │   ├── env.py
│   │   ├── script.py.mako
│   │   └── versions/
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── conftest.py
│   │   ├── test_auth.py
│   │   ├── test_employees.py
│   │   ├── test_isolation.py
│   │   └── test_export.py
│   ├── seed.py
│   ├── schema.sql
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   ├── employees/
│   │   │   └── layout/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── styles/
│   │   ├── test/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   └── screenshots/
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Python**: 3.11 or higher
- **Node.js**: 18 or higher (with `npm`)
- **Database**: Docker & Docker Compose (recommended) or local MySQL 8.0+
- **Git**: 2.x

---

## Database Design

### ER Diagram

```mermaid
erDiagram
    USERS ||--o{ EMPLOYEES : "owns (1:N)"
    DEPARTMENTS ||--o{ EMPLOYEES : "categorizes (1:N)"

    USERS {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        datetime created_at
    }

    DEPARTMENTS {
        bigint id PK
        varchar name UK
        varchar description
    }

    EMPLOYEES {
        bigint id PK
        bigint user_id FK
        bigint department_id FK
        varchar name
        varchar email
        varchar job_title
        date joining_date
        boolean is_active
        datetime created_at
        datetime updated_at
    }
```

### Key Constraints & Indexes
- `users.email` is globally `UNIQUE`.
- `employees` enforces `UNIQUE(user_id, email)` so two different workspace users can manage employees with the same corporate email without colliding, while preventing duplicates within one user's directory.
- `ON DELETE CASCADE` on `employees.user_id` and `ON DELETE RESTRICT` on `employees.department_id`.
- Indexes on `name`, `email`, `department_id`, `is_active`, `joining_date`, `(user_id, department_id)`, and `(user_id, is_active)`.

---

## Docker MySQL Setup

```bash
docker compose up -d
docker compose ps
```

MySQL 8 initializes `employee_directory_db` automatically using `backend/schema.sql` and exposes port `3306` with persistent volume `mysql_data`.

---

## Manual MySQL Setup

If not using Docker, connect to MySQL 8 and execute:

```bash
mysql -u root -p < backend/schema.sql
```

This creates `employee_directory_db`, all tables, constraints, indexes, and seeds the 10 shared departments.

---

## Backend Installation

```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
```

---

## Environment Configuration

Copy `backend/.env.example` to `backend/.env` and update your credentials:

```env
FLASK_APP=run.py
FLASK_ENV=development
SECRET_KEY=replace-with-strong-secret
JWT_SECRET_KEY=replace-with-strong-jwt-secret
DB_HOST=localhost
DB_PORT=3306
DB_NAME=employee_directory_db
DB_USER=root
DB_PASSWORD=your_password
CORS_ORIGINS=http://localhost:5173
SQLALCHEMY_ECHO=false
```

---

## Database Migration

Apply Alembic migrations with Flask-Migrate:

```bash
cd backend
flask db upgrade
```

To generate a new migration after model changes:

```bash
flask db migrate -m "Describe schema change"
flask db upgrade
```

---

## Database Seeding

Run the idempotent seed script explicitly (no demo account is created on app startup):

```bash
cd backend
python seed.py
```

This seeds the 10 departments, creates the demo user (`demo@example.com`), and inserts 30 realistic sample employees across all departments.

---

## Starting Flask

```bash
cd backend
python run.py
```

The API runs at `http://localhost:5000/api`.

---

## Frontend Installation

```bash
cd frontend
npm install
```

---

## Frontend Environment Configuration

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## Starting Vite

```bash
cd frontend
npm run dev
```

The React app runs at `http://localhost:5173`.

---

## Demo Login Credentials

Available only after running `python seed.py`:

| Field | Credential |
| :--- | :--- |
| **Email** | `demo@example.com` |
| **Password** | `Demo@1234` |

---

## Complete API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth | Query / Path Params | Request Body | Success Response | Error Responses |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Public | — | `full_name`, `email`, `password`, `confirm_password` | `201 Created` (`message`, `user`) | `400`, `409`, `422` |
| `POST` | `/auth/signin` | Public | — | `email`, `password`, `remember_me` (opt) | `200 OK` (`access_token`, `user`) | `400`, `401`, `422` |
| `GET` | `/auth/me` | Bearer JWT | — | — | `200 OK` (`id`, `full_name`, `email`, `created_at`) | `401`, `404` |
| `GET` | `/departments` | Bearer JWT | — | — | `200 OK` (`[{id, name, description}]`) | `401` |
| `GET` | `/employees` | Bearer JWT | `search`, `department_id`, `status`, `sort_by`, `order`, `page`, `per_page` | — | `200 OK` (`items`, `page`, `per_page`, `total`, `total_pages`) | `401`, `422` |
| `GET` | `/employees/:id` | Bearer JWT | `id` (path) | — | `200 OK` (employee object) | `401`, `404` |
| `POST` | `/employees` | Bearer JWT | — | `name`, `email`, `job_title`, `department_id`, `joining_date`, `is_active` | `201 Created` (employee object) | `400`, `401`, `404`, `409`, `422` |
| `PUT` | `/employees/:id` | Bearer JWT | `id` (path) | Any subset of employee fields | `200 OK` (updated employee) | `400`, `401`, `404`, `409`, `422` |
| `PATCH` | `/employees/:id/status` | Bearer JWT | `id` (path) | `{ "is_active": boolean }` | `200 OK` (updated employee) | `400`, `401`, `404`, `422` |
| `DELETE` | `/employees/:id` | Bearer JWT | `id` (path) | — | `204 No Content` | `401`, `404` |
| `GET` | `/employees/export` | Bearer JWT | `search`, `department_id`, `status`, `sort_by`, `order` | — | `200 OK` (`text/csv` attachment) | `401`, `422` |

### Request & Response Examples

**Sign Up (`POST /api/auth/signup`)**
```json
{
  "full_name": "Swapnil Gaikwad",
  "email": "swapnil@example.com",
  "password": "Swapnil@123",
  "confirm_password": "Swapnil@123"
}
```
Response (`201`):
```json
{
  "message": "Account created successfully",
  "user": {
    "id": 1,
    "full_name": "Swapnil Gaikwad",
    "email": "swapnil@example.com",
    "created_at": "2026-11-26T10:00:00+00:00"
  }
}
```

**Create Employee (`POST /api/employees`)**
```json
{
  "name": "Rahul Sharma",
  "email": "rahul@example.com",
  "job_title": "Software Developer",
  "department_id": 1,
  "joining_date": "2025-06-15",
  "is_active": true
}
```

**Standard Error Format (`422`)**
```json
{
  "error": "Validation failed",
  "fields": {
    "email": "Not a valid email address."
  }
}
```

---

## Validation Rules

- **Sign Up**: `full_name` required & min 2 chars; `email` valid & globally unique (normalized lowercase); `password` min 8 chars with ≥1 letter and ≥1 number; `confirm_password` must match.
- **Employee Create / Update**: `name` ≥2 chars; valid `email` unique per user; `job_title` ≥2 chars; valid `department_id`; `joining_date` valid ISO date (`YYYY-MM-DD`) and not in the future.
- **Query Params**: `status` in `active | inactive | all`; `sort_by` in `name | joining_date`; `order` in `asc | desc`; `page >= 1`; `1 <= per_page <= 100`.

---

## Authentication Flow

1. User registers via `POST /api/auth/signup` and signs in via `POST /api/auth/signin`.
2. Backend verifies bcrypt hash and returns a signed JWT (`access_token`).
3. Frontend stores the token in `localStorage` and attaches `Authorization: Bearer <token>` on every Axios request.
4. On page reload, `AuthContext` validates the session via `GET /api/auth/me` before rendering protected routes.
5. Any `401` response clears `localStorage` and redirects to `/signin`.

---

## Data Isolation Explanation

- Backend endpoints **never** accept or trust `user_id` from request payloads or query parameters.
- The `@auth_required` decorator extracts `user_id` strictly from the verified JWT identity (`get_jwt_identity()`).
- Every query in `EmployeeService` filters by `Employee.user_id == g.current_user_id`.
- Attempting to read, update, toggle status, or delete another user's employee returns `404 Resource not found` to avoid leaking record existence.

---

## CSV Export Functionality

`GET /api/employees/export` applies the same `user_id`, `search`, `department_id`, `status`, `sort_by`, and `order` filters across all matching records (not just one page). Output is UTF-8 with BOM (`text/csv; charset=utf-8`), served with `Content-Disposition: attachment; filename="employees_YYYY-MM-DD.csv"`, and escapes cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a leading single quote to neutralize spreadsheet formula injection.

---

## Backend Testing

Tests use an isolated in-memory SQLite database (no live MySQL required):

```bash
cd backend
pytest -v
pytest --cov=app --cov-report=term-missing
```

---

## Frontend Testing

Tests run with Vitest, React Testing Library, and jsdom:

```bash
cd frontend
npm test
```

---

## Troubleshooting

- **Database Connection Error (`503`)**: Ensure MySQL (`docker compose up -d` or local MySQL service) is running and `.env` matches credentials.
- **CORS Blocked**: Verify `CORS_ORIGINS` in `backend/.env` matches the Vite dev URL (`http://localhost:5173`).
- **401 Redirect Loop**: Clear browser `localStorage` (`token`, `user`) if using a stale token signed with a rotated `JWT_SECRET_KEY`.

---

## Security Considerations

- **JWT Storage Trade-off**: This development-oriented implementation stores JWTs in `localStorage` for simplicity. Because `localStorage` is readable by JavaScript, it is vulnerable to XSS attacks. **For production**, move tokens into `HttpOnly`, `Secure`, `SameSite=Lax/Strict` cookies paired with CSRF protection.
- Passwords are hashed using bcrypt (`Flask-Bcrypt`) and `password_hash` is never serialized.
- SQLAlchemy ORM parameterized queries prevent SQL injection.
- CSV exports sanitize leading formula characters.

---

## Future Enhancements

- HttpOnly cookie-based JWT + refresh token rotation
- Role-based access control (Workspace Admin vs. Member)
- Department management UI for admins
- Bulk employee CSV import with preview & validation
- Audit trail logging for employee updates and deletions
