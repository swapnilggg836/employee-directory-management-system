-- EmployeeHub Database Schema (MySQL 8)

CREATE DATABASE IF NOT EXISTS employee_directory_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE employee_directory_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS departments (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    CONSTRAINT uq_departments_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS employees (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    department_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    job_title VARCHAR(120) NOT NULL,
    joining_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_employees_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    CONSTRAINT uq_employee_user_email UNIQUE (user_id, email),
    INDEX ix_employees_name (name),
    INDEX ix_employees_email (email),
    INDEX ix_employee_department_id (department_id),
    INDEX ix_employees_is_active (is_active),
    INDEX ix_employees_joining_date (joining_date),
    INDEX ix_employee_user_dept (user_id, department_id),
    INDEX ix_employee_user_active (user_id, is_active)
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
