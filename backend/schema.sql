-- EmployeeHub Multi-Role SaaS Database Schema (MySQL 8.0)

CREATE DATABASE IF NOT EXISTS employee_directory_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE employee_directory_db;

CREATE TABLE IF NOT EXISTS organizations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    company_name VARCHAR(150) NOT NULL,
    company_email VARCHAR(150) NOT NULL,
    company_phone VARCHAR(30) NOT NULL,
    industry VARCHAR(100) NOT NULL,
    website VARCHAR(255) NULL,
    address VARCHAR(255) NOT NULL,
    logo TEXT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_organizations_email UNIQUE (company_email),
    INDEX ix_organizations_name (company_name),
    INDEX ix_organizations_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    mobile_number VARCHAR(30) NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL,
    workspace_id BIGINT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
    temp_password_expires_at DATETIME NULL,
    first_login_completed BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at DATETIME NULL,
    password_reset_status VARCHAR(30) NOT NULL DEFAULT 'NONE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_users_email UNIQUE (email),
    CONSTRAINT fk_users_workspace FOREIGN KEY (workspace_id) REFERENCES organizations(id) ON DELETE CASCADE,
    INDEX ix_users_role (role),
    INDEX ix_users_workspace_id (workspace_id),
    INDEX ix_users_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS departments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    CONSTRAINT uq_departments_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS employees (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    employee_code VARCHAR(30) NOT NULL,
    user_id BIGINT NOT NULL,
    workspace_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    mobile_number VARCHAR(30) NOT NULL,
    date_of_birth DATE NULL,
    gender VARCHAR(30) NULL,
    address VARCHAR(255) NULL,
    job_title VARCHAR(120) NOT NULL,
    employee_type VARCHAR(30) NULL DEFAULT 'Full-Time',
    joining_date DATE NOT NULL,
    employment_status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uq_employees_code UNIQUE (employee_code),
    CONSTRAINT uq_employees_user_id UNIQUE (user_id),
    CONSTRAINT uq_employee_workspace_email UNIQUE (workspace_id, email),
    CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_employees_workspace FOREIGN KEY (workspace_id) REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    INDEX ix_employees_full_name (full_name),
    INDEX ix_employees_email (email),
    INDEX ix_employees_workspace_id (workspace_id),
    INDEX ix_employees_department_id (department_id),
    INDEX ix_employees_joining_date (joining_date),
    INDEX ix_employees_status (employment_status),
    INDEX ix_employee_ws_dept (workspace_id, department_id),
    INDEX ix_employee_ws_status (workspace_id, employment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NULL,
    workspace_id BIGINT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id BIGINT NULL,
    description VARCHAR(500) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT fk_audit_workspace FOREIGN KEY (workspace_id) REFERENCES organizations(id) ON DELETE CASCADE,
    INDEX ix_audit_action (action),
    INDEX ix_audit_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_reset_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_reset_token_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO departments (name, description) VALUES
('Engineering', 'Software engineering, architecture, and platform development'),
('Human Resources', 'Talent acquisition, employee relations, and people operations'),
('Finance', 'Accounting, financial planning, budgeting, and compliance'),
('Marketing', 'Brand strategy, digital marketing, and demand generation'),
('Sales', 'Business development, enterprise sales, and account management'),
('Operations', 'Business operations, logistics, and process excellence'),
('Information Technology', 'IT infrastructure, security, and internal support'),
('Customer Support', 'Customer service, onboarding, and technical assistance'),
('Administration', 'Office administration, facilities, and executive support'),
('Research and Development', 'Applied research, prototyping, and product innovation');
