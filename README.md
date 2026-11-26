# EmployeeHub – Multi-Role Employee Management SaaS

EmployeeHub is a multi-tenant, role-based Employee Management SaaS platform supporting **System Admin**, **Workspace Owner**, and **Employee** portals inside one unified React + Flask + MySQL application.

## Roles & Access Overview

| Role | Portal Route | Account Creation | Capabilities |
| :--- | :--- | :--- | :--- |
| **System Admin** (`ADMIN`) | `/admin/login` | `flask create-admin` CLI only (no public signup) | Platform analytics, workspace activation/suspension & aggregate employee counts, owner management, shared department CRUD, audit logs (no access to private employee details) |
| **Workspace Owner** (`WORKSPACE_OWNER`) | `/workspace/login` | Public company registration (`/workspace/signup`) | Isolated company workspace, employee CRUD, automatic `EMP-YYYY-XXXX` ID & account generation, login suspension/reset, reports, CSV export |
| **Employee** (`EMPLOYEE`) | `/employee/login` | Auto-generated when Workspace Owner adds an employee | Sign in with email or `EMP-YYYY-XXXX`, mandatory first-login password change, view job/department details, edit permitted personal fields |

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router DOM, Axios, Plain CSS (CSS Variables), Lucide React, React Hot Toast, date-fns |
| **Backend** | Python 3.11+, Flask, Flask-SQLAlchemy, Flask-Migrate, Flask-JWT-Extended, Flask-Bcrypt, Flask-CORS, Marshmallow, PyMySQL, python-dotenv |
| **Database** | MySQL 8, SQLAlchemy ORM, Alembic |
| **Testing** | Backend: pytest, pytest-cov · Frontend: Vitest, React Testing Library, jsdom |
| **DevOps** | Git, Docker Compose |

## Database Design

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ USERS : "contains"
    ORGANIZATIONS ||--o{ EMPLOYEES : "isolates"
    DEPARTMENTS ||--o{ EMPLOYEES : "categorizes"
    USERS ||--o| EMPLOYEES : "authenticates"
    ORGANIZATIONS ||--o{ AUDIT_LOGS : "records"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests"

    ORGANIZATIONS {
        bigint id PK
        varchar company_name
        varchar company_email UK
        varchar company_phone
        varchar industry
        varchar status
    }

    USERS {
        bigint id PK
        varchar full_name
        varchar email UK
        varchar role
        bigint workspace_id FK
        boolean is_active
        boolean must_change_password
    }

    DEPARTMENTS {
        bigint id PK
        varchar name UK
        varchar description
    }

    EMPLOYEES {
        bigint id PK
        varchar employee_code UK
        bigint user_id FK
        bigint workspace_id FK
        bigint department_id FK
        varchar full_name
        varchar email
        varchar job_title
        date joining_date
        varchar employment_status
    }
```

## Setup & Running

### 1. MySQL Database

```bash
docker compose up -d
```

Or manually:
```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend

```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
flask db upgrade
python seed.py
python run.py
```

Create an additional System Admin manually via CLI:
```bash
flask create-admin
```

### 3. Frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Demo Credentials (After Running `python seed.py`)

| Portal | Route | Login Identifier | Password |
| :--- | :--- | :--- | :--- |
| **System Admin** | `/admin/login` | `admin@employeehub.com` | `Admin@1234` |
| **Workspace Owner** | `/workspace/login` | `owner@acmetech.com` | `Owner@1234` |
| **Employee** | `/employee/login` | `rahul.sharma@acmetech.com` or `EMP-2026-0001` | `Employee@1234` |

## Key API Endpoints

| Group | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/admin/login`, `POST /api/auth/workspace/login`, `POST /api/auth/employee/login`, `GET /api/auth/me`, `POST /api/auth/change-password`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` |
| **System Admin** | `GET /api/admin/stats`, `GET /api/admin/workspaces`, `GET /api/admin/workspaces/:id`, `PATCH /api/admin/workspaces/:id/status`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/status`, `POST/PUT/DELETE /api/admin/departments`, `GET /api/admin/audit-logs`, `GET/PATCH /api/admin/settings` |
| **Workspace Owner** | `POST /api/workspace/signup`, `GET /api/workspace/stats`, `GET/POST/PUT/PATCH/DELETE /api/workspace/employees`, `GET /api/workspace/employees/export`, `GET /api/workspace/accounts`, `PATCH /api/workspace/accounts/:user_id/status`, `POST /api/workspace/accounts/:user_id/reset-password`, `GET /api/workspace/reports`, `GET/PUT /api/workspace/settings`, `GET/PUT /api/workspace/profile` |
| **Employee** | `GET /api/employee/dashboard`, `GET/PUT /api/employee/profile`, `GET /api/employee/department` |

## Testing

```bash
# Backend
cd backend
pytest -v --cov=app --cov-report=term-missing

# Frontend
cd frontend
npm test
npm run build
```

## Security Notes

- **Onboarding Delivery:** When email delivery is not configured, newly created employee temporary passwords are displayed once in the UI onboarding modal and never stored in plaintext or retrievable later.
- **Token Storage:** JWTs are stored in `localStorage` for local development; migrate to `HttpOnly`, `Secure`, `SameSite` cookies in production deployments.
