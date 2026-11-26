"""
Idempotent database seed script for EmployeeHub Multi-Role SaaS.
Run manually: python seed.py
Never executed automatically on application startup.
"""
import os
import sys
from datetime import date
from dotenv import load_dotenv

load_dotenv()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from app.extensions import db
from app.models.audit_log import AuditLog
from app.models.department import Department
from app.models.employee import Employee
from app.models.organization import Organization
from app.models.user import User

DEPARTMENTS = [
    ('Engineering', 'Software engineering, architecture, and platform development'),
    ('Human Resources', 'Talent acquisition, employee relations, and people operations'),
    ('Finance', 'Accounting, financial planning, budgeting, and compliance'),
    ('Marketing', 'Brand strategy, digital marketing, and demand generation'),
    ('Sales', 'Business development, enterprise sales, and account management'),
    ('Operations', 'Business operations, logistics, and process excellence'),
    ('Information Technology', 'IT infrastructure, security, and internal support'),
    ('Customer Support', 'Customer service, onboarding, and technical assistance'),
    ('Administration', 'Office administration, facilities, and executive support'),
    ('Research and Development', 'Applied research, prototyping, and product innovation'),
]

DEMO_ADMIN_EMAIL = 'admin@employeehub.com'
DEMO_ADMIN_PASSWORD = 'Admin@1234'

DEMO_COMPANY_EMAIL = 'contact@acmetech.com'
DEMO_OWNER_EMAIL = 'owner@acmetech.com'
DEMO_OWNER_PASSWORD = 'Owner@1234'

DEMO_EMP_PASSWORD = 'Employee@1234'

SAMPLE_EMPLOYEES = [
    ('EMP-2026-0001', 'Rahul Sharma', 'rahul.sharma@acmetech.com', '+91-9820000001', 'Software Engineer', 'Engineering', 'Full-Time', date(2024, 1, 15), 'ACTIVE'),
    ('EMP-2026-0002', 'Priya Patel', 'priya.patel@acmetech.com', '+91-9820000002', 'HR Executive', 'Human Resources', 'Full-Time', date(2023, 6, 20), 'ACTIVE'),
    ('EMP-2026-0003', 'Amit Verma', 'amit.verma@acmetech.com', '+91-9820000003', 'Accountant', 'Finance', 'Full-Time', date(2023, 8, 10), 'ACTIVE'),
    ('EMP-2026-0004', 'Sneha Joshi', 'sneha.joshi@acmetech.com', '+91-9820000004', 'Marketing Specialist', 'Marketing', 'Full-Time', date(2022, 11, 5), 'INACTIVE'),
    ('EMP-2026-0005', 'Karan Mehta', 'karan.mehta@acmetech.com', '+91-9820000005', 'Sales Executive', 'Sales', 'Full-Time', date(2024, 3, 22), 'ACTIVE'),
    ('EMP-2026-0006', 'Neha Kulkarni', 'neha.kulkarni@acmetech.com', '+91-9820000006', 'Operations Manager', 'Operations', 'Full-Time', date(2023, 1, 30), 'ACTIVE'),
    ('EMP-2026-0007', 'Rohan Deshmukh', 'rohan.deshmukh@acmetech.com', '+91-9820000007', 'Backend Developer', 'Engineering', 'Contract', date(2022, 7, 14), 'INACTIVE'),
    ('EMP-2026-0008', 'Anjali Singh', 'anjali.singh@acmetech.com', '+91-9820000008', 'UI/UX Designer', 'Engineering', 'Full-Time', date(2024, 2, 28), 'ACTIVE'),
    ('EMP-2026-0009', 'Vikram Shah', 'vikram.shah@acmetech.com', '+91-9820000009', 'IT Support Engineer', 'Information Technology', 'Full-Time', date(2023, 9, 15), 'ACTIVE'),
    ('EMP-2026-0010', 'Pooja Nair', 'pooja.nair@acmetech.com', '+91-9820000010', 'Customer Support Executive', 'Customer Support', 'Part-Time', date(2023, 4, 10), 'INACTIVE'),
    ('EMP-2026-0011', 'Ravi Teja', 'ravi.teja@acmetech.com', '+91-9820000011', 'Executive Assistant', 'Administration', 'Full-Time', date(2023, 10, 22), 'ACTIVE'),
    ('EMP-2026-0012', 'Bhavna Mehta', 'bhavna.mehta@acmetech.com', '+91-9820000012', 'Research Scientist', 'Research and Development', 'Full-Time', date(2022, 3, 11), 'ACTIVE'),
]


def seed_departments(session):
    created = 0
    for name, desc in DEPARTMENTS:
        if not Department.query.filter_by(name=name).first():
            session.add(Department(name=name, description=desc))
            created += 1
    session.commit()
    print(f'Departments: {created} created, {len(DEPARTMENTS) - created} existed.')


def seed_demo_admin(session):
    admin = User.query.filter_by(email=DEMO_ADMIN_EMAIL).first()
    if not admin:
        admin = User(
            full_name='Platform System Admin',
            email=DEMO_ADMIN_EMAIL,
            mobile_number='+91-9800000000',
            role='ADMIN',
            workspace_id=None,
            is_active=True,
            must_change_password=False,
            first_login_completed=True,
        )
        admin.set_password(DEMO_ADMIN_PASSWORD)
        session.add(admin)
        session.commit()
        print(f'Demo Admin created: {DEMO_ADMIN_EMAIL}')
    else:
        print(f'Demo Admin already exists: {DEMO_ADMIN_EMAIL}')
    return admin


def seed_demo_workspace_and_employees(session):
    org = Organization.query.filter_by(company_email=DEMO_COMPANY_EMAIL).first()
    if not org:
        org = Organization(
            company_name='Acme Technologies Pvt Ltd',
            company_email=DEMO_COMPANY_EMAIL,
            company_phone='+91-20-55550100',
            industry='Information Technology',
            website='https://acmetech.example.com',
            address='Baner Road, Pune, Maharashtra 411045',
            status='ACTIVE',
        )
        session.add(org)
        session.flush()

    owner = User.query.filter_by(email=DEMO_OWNER_EMAIL).first()
    if not owner:
        owner = User(
            full_name='Swapnil Gaikwad',
            email=DEMO_OWNER_EMAIL,
            mobile_number='+91-9811111111',
            role='WORKSPACE_OWNER',
            workspace_id=org.id,
            is_active=True,
            must_change_password=False,
            first_login_completed=True,
        )
        owner.set_password(DEMO_OWNER_PASSWORD)
        session.add(owner)
        session.flush()
        session.add(AuditLog(
            user_id=owner.id,
            workspace_id=org.id,
            action='WORKSPACE_REGISTERED',
            entity_type='Organization',
            entity_id=org.id,
            description=f'Workspace "{org.company_name}" seeded with owner {owner.email}',
        ))

    dept_map = {d.name: d.id for d in Department.query.all()}
    created = 0
    for code, name, email, mobile, title, dept_name, emp_type, join_date, status in SAMPLE_EMPLOYEES:
        if Employee.query.filter_by(employee_code=code).first() or User.query.filter_by(email=email).first():
            continue

        emp_user = User(
            full_name=name,
            email=email,
            mobile_number=mobile,
            role='EMPLOYEE',
            workspace_id=org.id,
            is_active=True,
            must_change_password=False,
            first_login_completed=True,
        )
        emp_user.set_password(DEMO_EMP_PASSWORD)
        session.add(emp_user)
        session.flush()

        session.add(Employee(
            employee_code=code,
            user_id=emp_user.id,
            workspace_id=org.id,
            department_id=dept_map[dept_name],
            full_name=name,
            email=email,
            mobile_number=mobile,
            job_title=title,
            employee_type=emp_type,
            joining_date=join_date,
            employment_status=status,
        ))
        created += 1

    session.commit()
    print(f'Demo Workspace employees: {created} created, {len(SAMPLE_EMPLOYEES) - created} existed.')


def run_seed():
    app = create_app(os.getenv('FLASK_ENV', 'development'))
    with app.app_context():
        db.create_all()
        seed_departments(db.session)
        seed_demo_admin(db.session)
        seed_demo_workspace_and_employees(db.session)
        print('Seed complete!')
        print(f'  Admin Login:           {DEMO_ADMIN_EMAIL} / {DEMO_ADMIN_PASSWORD}')
        print(f'  Workspace Owner Login: {DEMO_OWNER_EMAIL} / {DEMO_OWNER_PASSWORD}')
        print(f'  Employee Login:        rahul.sharma@acmetech.com (or EMP-2026-0001) / {DEMO_EMP_PASSWORD}')


if __name__ == '__main__':
    run_seed()
