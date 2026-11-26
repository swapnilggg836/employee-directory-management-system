# EmployeeHub – Employee Directory Management System

EmployeeHub is a full-stack Employee Directory Management System built for small and medium-sized organizations. Each registered user manages a private, isolated employee directory while sharing standardized department reference data across the platform.

## Application Screenshots

| View | Path |
| :--- | :--- |
| Sign In | [docs/screenshots/signin.png](docs/screenshots/signin.png) |
| Sign Up | [docs/screenshots/signup.png](docs/screenshots/signup.png) |
| Dashboard (Desktop) | [docs/screenshots/dashboard-desktop.png](docs/screenshots/dashboard-desktop.png) |

## Features

- JWT authentication with bcrypt password hashing and persistent session restoration
- Strict per-user data isolation enforced server-side on all employee endpoints
- Shared read-only reference catalog of 10 organization departments
- Full employee lifecycle CRUD (create, view profile, update, activate/deactivate, delete)
- Live dashboard summary metrics (total, active, inactive employees, and departments)
- Case-insensitive debounced search (`400ms`) by name or email, department/status filters, sorting, and server-side pagination
- Formula-safe UTF-8 CSV export honoring active search, filter, and sort parameters
- Responsive interface (`320px`–`1440px`) with mobile card layout below `768px`

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript ES6+, React Router DOM, Axios, Plain CSS (CSS Variables), React Context API, Lucide React, React Hot Toast, date-fns |
| **Backend** | Python 3.11+, Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended, Flask-Bcrypt, Flask-CORS, Marshmallow, PyMySQL, python-dotenv |
| **Database** | MySQL 8, SQLAlchemy ORM, Alembic |
| **Testing** | Backend: pytest, pytest-cov · Frontend: Vitest, React Testing Library, jsdom |
| **DevOps** | Git, Docker Compose |

## System Architecture

```text
Browser (React 18 + Vite)
  -> Axios API Client (JWT Bearer + 401 Handler)
  -> Flask REST API (/api/auth, /api/employees, /api/departments)
  -> Marshmallow Validation & @auth_required Decorator
  -> Service Layer (AuthService, EmployeeService, ExportService)
  -> SQLAlchemy ORM
  -> MySQL 8 (employee_directory_db)
```

## Project Folder Structure

```text
EmployeeDirectory/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── config.py
│   │   ├── extensions.py
│   │   ├── models/          # user.py, department.py, employee.py
│   │   ├── schemas/         # auth_schema.py, employee_schema.py, department_schema.py
│   │   ├── routes/          # auth.py, employees.py, departments.py
│   │   ├── services/        # auth_service.py, employee_service.py, export_service.py
│   │   └── utils/           # decorators.py, validators.py, errors.py
│   ├── migrations/
│   ├── tests/               # conftest.py, test_auth.py, test_employees.py, test_isolation.py, test_export.py
│   ├── seed.py
│   ├── schema.sql
│   ├── requirements.txt
│   ├── .env.example
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── api/             # axios.js, authApi.js, employeeApi.js, departmentApi.js
│   │   ├── components/      # auth/, common/, employees/, layout/
│   │   ├── context/         # AuthContext.jsx
│   │   ├── hooks/           # useDebounce.js
│   │   ├── pages/           # SignIn.jsx, SignUp.jsx, DemoGuide.jsx, Dashboard.jsx, EmployeeForm.jsx, EmployeeDetails.jsx, NotFound.jsx
│   │   ├── routes/          # ProtectedRoute.jsx, PublicRoute.jsx
│   │   ├── styles/          # variables.css, global.css, auth.css, dashboard.css, responsive.css
│   │   ├── test/            # Vitest + React Testing Library specs
│   │   ├── utils/           # dateUtils.js, csvUtils.js, errorUtils.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── docs/screenshots/
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Prerequisites

- Python 3.11+
- Node.js 18+ and npm
- Docker & Docker Compose or MySQL 8.0+

## Database Design

```mermaid
erDiagram
    USERS ||--o{ EMPLOYEES : "owns"
    DEPARTMENTS ||--o{ EMPLOYEES : "categorizes"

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

**Constraints & Indexes:** `users.email` is globally unique. `employees` enforces `UNIQUE(user_id, email)`, `ON DELETE CASCADE` for `user_id`, `ON DELETE RESTRICT` for `department_id`, single-column indexes on `name`, `email`, `department_id`, `is_active`, and `joining_date`, and composite indexes on `(user_id, department_id)` and `(user_id, is_active)`.

## Docker MySQL Setup

```bash
docker compose up -d
docker compose ps
```

Exposes MySQL 8 on port `3306` (`employee_directory_db`) using persistent volume `mysql_data` and initializes schema and departments via `backend/schema.sql`.

## Manual MySQL Setup

```bash
mysql -u root -p < backend/schema.sql
```

## Backend Installation

```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1   # Windows PowerShell (source venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
```

## Environment Configuration

Copy `backend/.env.example` to `backend/.env`:

```env
FLASK_APP=run.py
FLASK_ENV=development
SECRET_KEY=change-this-secret
JWT_SECRET_KEY=change-this-jwt-secret
DB_HOST=localhost
DB_PORT=3306
DB_NAME=employee_directory_db
DB_USER=root
DB_PASSWORD=your_password
CORS_ORIGINS=http://localhost:5173
SQLALCHEMY_ECHO=false
```

## Database Migration

```bash
cd backend
flask db upgrade
```

## Database Seeding

Run the idempotent seed script explicitly (no demo account is created on startup):

```bash
cd backend
python seed.py
```

Seeds the 10 shared departments, the demo account, and 30 sample employees.

## Starting Flask

```bash
cd backend
python run.py
```

API base URL: `http://localhost:5000/api`

## Frontend Installation

```bash
cd frontend
npm install
```

## Frontend Environment Configuration

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Starting Vite

```bash
cd frontend
npm run dev
```

Application URL: `http://localhost:5173`

## Demo Login Credentials

Available after running `python seed.py` (also accessible via `/demo` in the UI):

| Field | Value |
| :--- | :--- |
| Email | `demo@example.com` |
| Password | `Demo@1234` |

## Complete API Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Auth | Params | Request Body | Success | Errors |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/signup` | Public | — | `full_name`, `email`, `password`, `confirm_password` | `201` | `400`, `409`, `422` |
| `POST` | `/auth/signin` | Public | — | `email`, `password`, `remember_me` (opt) | `200` | `400`, `401`, `422` |
| `GET` | `/auth/me` | Bearer | — | — | `200` | `401`, `404` |
| `GET` | `/departments` | Bearer | — | — | `200` | `401` |
| `GET` | `/employees` | Bearer | `search`, `department_id`, `status`, `sort_by`, `order`, `page`, `per_page` | — | `200` | `401`, `422` |
| `GET` | `/employees/:id` | Bearer | `id` | — | `200` | `401`, `404` |
| `POST` | `/employees` | Bearer | — | `name`, `email`, `job_title`, `department_id`, `joining_date`, `is_active` | `201` | `400`, `401`, `404`, `409`, `422` |
| `PUT` | `/employees/:id` | Bearer | `id` | Partial or full employee fields | `200` | `400`, `401`, `404`, `409`, `422` |
| `PATCH` | `/employees/:id/status` | Bearer | `id` | `is_active` | `200` | `400`, `401`, `404`, `422` |
| `DELETE` | `/employees/:id` | Bearer | `id` | — | `204` | `401`, `404` |
| `GET` | `/employees/export` | Bearer | `search`, `department_id`, `status`, `sort_by`, `order` | — | `200` (`text/csv`) | `401`, `422` |

### Request and Response Examples

`POST /api/auth/signin`
```json
// Request
{
  "email": "swapnil@example.com",
  "password": "Swapnil@123"
}

// Response (200)
{
  "access_token": "<JWT_TOKEN>",
  "user": {
    "id": 1,
    "full_name": "Swapnil Gaikwad",
    "email": "swapnil@example.com"
  }
}
```

`GET /api/employees?search=rahul&department_id=1&status=active&sort_by=name&order=asc&page=1&per_page=10`
```json
{
  "items": [
    {
      "id": 1,
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "job_title": "Software Developer",
      "department": { "id": 1, "name": "Engineering" },
      "joining_date": "2025-06-15",
      "is_active": true,
      "created_at": "2025-06-15T10:30:00",
      "updated_at": "2025-06-15T10:30:00"
    }
  ],
  "page": 1,
  "per_page": 10,
  "total": 1,
  "total_pages": 1
}
```

Standard error response (`422`):
```json
{
  "error": "Validation failed",
  "fields": {
    "email": "Not a valid email address."
  }
}
```

## Validation Rules

- **Sign Up:** `full_name` required (min 2 chars), `email` valid and globally unique (lowercased), `password` min 8 chars with at least 1 letter and 1 number, `confirm_password` must match.
- **Employee:** `name` min 2 chars, valid `email` unique within the user's directory, `job_title` min 2 chars, valid `department_id`, `joining_date` ISO date not in the future.
- **Query Params:** `status` in `active | inactive | all`, `sort_by` in `name | joining_date`, `order` in `asc | desc`, `page >= 1`, `per_page` between `1` and `100`.

## Authentication Flow

1. User registers via `POST /api/auth/signup` and logs in via `POST /api/auth/signin`.
2. Backend validates bcrypt credentials and issues a signed JWT (`24h` default, `7d` with Remember Me).
3. Frontend stores the token in `localStorage`, attaches `Authorization: Bearer <token>` via Axios interceptor, validates sessions on reload via `GET /api/auth/me`, and clears auth state + redirects to `/signin` on `401`.

## Data Isolation Explanation

All protected routes extract `user_id` exclusively from the validated JWT identity via `@auth_required` and ignore any `user_id` supplied by clients. `EmployeeService` filters every query and mutation by `user_id`, returning `404` when a user attempts to access or modify another user's employee.

## CSV Export Functionality

`GET /api/employees/export` exports all matching records (across all pages) for the authenticated user, preserving `search`, `department_id`, `status`, `sort_by`, and `order`. Responses use UTF-8 (`text/csv; charset=utf-8`), `Content-Disposition: attachment; filename="employees_YYYY-MM-DD.csv"`, and prefix cells beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'` to prevent CSV formula injection.

## Backend Testing

```bash
cd backend
pytest -v
pytest --cov=app --cov-report=term-missing
```

## Frontend Testing

```bash
cd frontend
npm test
```

## Troubleshooting

- **Database connection errors (`503`):** Verify MySQL is running (`docker compose ps`) and `backend/.env` credentials match.
- **CORS errors:** Confirm `CORS_ORIGINS` in `backend/.env` matches the active Vite origin (e.g., `http://localhost:5173`).
- **401 after restart:** Clear `token` and `user` from browser `localStorage` if `JWT_SECRET_KEY` changed.

## Security Considerations

- **JWT in `localStorage`:** Used for development simplicity; because `localStorage` is readable by JavaScript, it is susceptible to XSS. Use `HttpOnly`, `Secure`, `SameSite` cookies with CSRF protection in production.
- **Passwords & Queries:** Bcrypt hashes passwords (`password_hash` is never serialized), SQLAlchemy ORM parameterizes all queries, and Marshmallow validates all payloads.

## Future Enhancements

- HttpOnly cookie-based authentication with refresh token rotation
- Role-based access control and department administration UI
- Bulk CSV employee import and audit activity logs
