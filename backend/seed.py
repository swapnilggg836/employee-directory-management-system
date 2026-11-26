"""
Idempotent database seed script for EmployeeHub.
Run manually: python seed.py
Never invoked automatically on application startup.
"""
import os
import sys
from datetime import date
from dotenv import load_dotenv

load_dotenv()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from app.extensions import db
from app.models.user import User
from app.models.department import Department
from app.models.employee import Employee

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

DEMO_EMAIL = 'demo@example.com'
DEMO_PASSWORD = 'Demo@1234'
DEMO_NAME = 'Demo User'

SAMPLE_EMPLOYEES = [
    ('Rahul Sharma', 'rahul.sharma@company.com', 'Software Engineer', 'Engineering', date(2024, 1, 15), True),
    ('Priya Patel', 'priya.patel@company.com', 'HR Executive', 'Human Resources', date(2023, 6, 20), True),
    ('Amit Verma', 'amit.verma@company.com', 'Accountant', 'Finance', date(2023, 8, 10), True),
    ('Sneha Joshi', 'sneha.joshi@company.com', 'Marketing Specialist', 'Marketing', date(2022, 11, 5), False),
    ('Karan Mehta', 'karan.mehta@company.com', 'Sales Executive', 'Sales', date(2024, 3, 22), True),
    ('Neha Kulkarni', 'neha.kulkarni@company.com', 'Operations Manager', 'Operations', date(2023, 1, 30), True),
    ('Rohan Deshmukh', 'rohan.deshmukh@company.com', 'Backend Developer', 'Engineering', date(2022, 7, 14), False),
    ('Anjali Singh', 'anjali.singh@company.com', 'UI/UX Designer', 'Engineering', date(2024, 2, 28), True),
    ('Vikram Shah', 'vikram.shah@company.com', 'IT Support Engineer', 'Information Technology', date(2023, 9, 15), True),
    ('Pooja Nair', 'pooja.nair@company.com', 'Customer Support Executive', 'Customer Support', date(2023, 4, 10), False),
    ('Suresh Kumar', 'suresh.kumar@company.com', 'Senior Software Engineer', 'Engineering', date(2021, 5, 20), True),
    ('Deepika Gupta', 'deepika.gupta@company.com', 'Recruitment Specialist', 'Human Resources', date(2022, 9, 5), True),
    ('Arun Krishnan', 'arun.krishnan@company.com', 'Financial Analyst', 'Finance', date(2023, 2, 14), True),
    ('Meera Iyer', 'meera.iyer@company.com', 'Digital Marketing Manager', 'Marketing', date(2022, 4, 18), True),
    ('Rajesh Pandey', 'rajesh.pandey@company.com', 'Business Development Manager', 'Sales', date(2021, 11, 8), True),
    ('Sunita Reddy', 'sunita.reddy@company.com', 'Supply Chain Manager', 'Operations', date(2022, 6, 25), False),
    ('Nikhil Jain', 'nikhil.jain@company.com', 'Network Administrator', 'Information Technology', date(2023, 7, 19), True),
    ('Kavya Sharma', 'kavya.sharma@company.com', 'Customer Success Manager', 'Customer Support', date(2024, 1, 5), True),
    ('Ravi Teja', 'ravi.teja@company.com', 'Executive Assistant', 'Administration', date(2023, 10, 22), True),
    ('Bhavna Mehta', 'bhavna.mehta@company.com', 'Research Scientist', 'Research and Development', date(2022, 3, 11), True),
    ('Sanjay Thakur', 'sanjay.thakur@company.com', 'DevOps Engineer', 'Engineering', date(2023, 11, 30), True),
    ('Ananya Mishra', 'ananya.mishra@company.com', 'HR Manager', 'Human Resources', date(2021, 8, 15), True),
    ('Lokesh Rao', 'lokesh.rao@company.com', 'Tax Analyst', 'Finance', date(2022, 12, 1), False),
    ('Tanvi Kapoor', 'tanvi.kapoor@company.com', 'SEO Specialist', 'Marketing', date(2024, 4, 10), True),
    ('Dinesh Singh', 'dinesh.singh@company.com', 'Account Executive', 'Sales', date(2023, 5, 17), True),
    ('Rashmi Pillai', 'rashmi.pillai@company.com', 'Logistics Coordinator', 'Operations', date(2022, 8, 28), True),
    ('Mohit Agarwal', 'mohit.agarwal@company.com', 'System Administrator', 'Information Technology', date(2021, 10, 14), False),
    ('Nandini Roy', 'nandini.roy@company.com', 'Help Desk Analyst', 'Customer Support', date(2024, 5, 20), True),
    ('Prakash Nair', 'prakash.nair@company.com', 'Office Manager', 'Administration', date(2023, 3, 8), True),
    ('Kritika Sen', 'kritika.sen@company.com', 'Data Analyst', 'Research and Development', date(2022, 1, 25), True),
]


def seed_departments(session):
    created = 0
    for name, description in DEPARTMENTS:
        if not Department.query.filter_by(name=name).first():
            session.add(Department(name=name, description=description))
            created += 1
    session.commit()
    print(f'Departments seeded: {created} created, {len(DEPARTMENTS) - created} already existed.')


def seed_demo_user(session):
    user = User.query.filter_by(email=DEMO_EMAIL).first()
    if not user:
        user = User(full_name=DEMO_NAME, email=DEMO_EMAIL)
        user.set_password(DEMO_PASSWORD)
        session.add(user)
        session.commit()
        print(f'Demo user created: {DEMO_EMAIL}')
    else:
        print(f'Demo user already exists: {DEMO_EMAIL}')
    return user


def seed_employees(session, demo_user):
    dept_map = {d.name: d.id for d in Department.query.all()}
    created = 0
    for name, email, job_title, dept_name, joining_date, is_active in SAMPLE_EMPLOYEES:
        if not Employee.query.filter_by(user_id=demo_user.id, email=email).first():
            dept_id = dept_map.get(dept_name)
            if dept_id:
                session.add(Employee(
                    user_id=demo_user.id,
                    department_id=dept_id,
                    name=name,
                    email=email,
                    job_title=job_title,
                    joining_date=joining_date,
                    is_active=is_active,
                ))
                created += 1
    session.commit()
    print(f'Employees seeded: {created} created, {len(SAMPLE_EMPLOYEES) - created} already existed.')


def run_seed():
    app = create_app(os.getenv('FLASK_ENV', 'development'))
    with app.app_context():
        db.create_all()
        seed_departments(db.session)
        demo_user = seed_demo_user(db.session)
        seed_employees(db.session, demo_user)
        print(f'Seed complete! Demo login: {DEMO_EMAIL} / {DEMO_PASSWORD}')


if __name__ == '__main__':
    run_seed()
