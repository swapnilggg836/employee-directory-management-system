"""Pytest fixtures and helpers for Multi-Role RBAC EmployeeHub tests."""
import os
import sys
import pytest
from sqlalchemy import event
from sqlalchemy.engine import Engine

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app
from app.extensions import db as _db
from app.models.department import Department
from app.services.auth_service import AuthService
from app.utils.rate_limiter import login_rate_limiter


@event.listens_for(Engine, 'connect')
def _set_sqlite_pragma(dbapi_connection, _connection_record):
    if 'sqlite3' in type(dbapi_connection).__module__:
        cursor = dbapi_connection.cursor()
        cursor.execute('PRAGMA foreign_keys=ON')
        cursor.close()


SEED_DEPARTMENTS = [
    ('Engineering', 'Software engineering and architecture'),
    ('Human Resources', 'People operations'),
    ('Finance', 'Accounting and budgeting'),
    ('Marketing', 'Marketing and growth'),
    ('Sales', 'Sales and business development'),
    ('Operations', 'Business operations'),
    ('Information Technology', 'IT support'),
    ('Customer Support', 'Customer service'),
    ('Administration', 'Office administration'),
    ('Research and Development', 'R&D and innovation'),
]


@pytest.fixture(scope='session')
def app():
    return create_app('testing')


@pytest.fixture(scope='function')
def client(app):
    login_rate_limiter.reset()
    with app.app_context():
        _db.create_all()
        for name, desc in SEED_DEPARTMENTS:
            _db.session.add(Department(name=name, description=desc))
        _db.session.commit()
        yield app.test_client()
        _db.session.remove()
        _db.drop_all()


def auth_headers(token):
    return {'Authorization': f'Bearer {token}'}


def create_admin_account(app, full_name='Root Admin', email='admin@test.com', password='AdminPassword1'):
    with app.app_context():
        user, _err, _code = AuthService.create_admin(full_name, email, password)
        return user.id


def register_workspace(
    client,
    company_name='Alpha Corp',
    company_email='alpha@corp.com',
    owner_email='owner@alpha.com',
    owner_name='Alpha Owner',
    password='OwnerPassword1',
):
    return client.post('/api/workspace/signup', json={
        'company_name': company_name,
        'company_email': company_email,
        'company_phone': '+91-9800000001',
        'industry': 'Software',
        'website': 'https://alpha.example.com',
        'address': '123 Tech Park, Pune',
        'owner_full_name': owner_name,
        'owner_email': owner_email,
        'owner_mobile': '+91-9800000002',
        'password': password,
        'confirm_password': password,
    })


def login_admin(client, email='admin@test.com', password='AdminPassword1'):
    return client.post('/api/auth/admin/login', json={'email': email, 'password': password})


def login_workspace(client, email='owner@alpha.com', password='OwnerPassword1'):
    return client.post('/api/auth/workspace/login', json={'email': email, 'password': password})


def login_employee(client, identifier, password):
    return client.post('/api/auth/employee/login', json={'identifier': identifier, 'password': password})


def add_employee(client, owner_token, overrides=None):
    payload = {
        'full_name': 'Rahul Sharma',
        'email': 'rahul@alpha.com',
        'mobile_number': '+91-9911111111',
        'job_title': 'Software Engineer',
        'department_id': 1,
        'joining_date': '2025-01-15',
        'employment_status': 'ACTIVE',
        'employee_type': 'Full-Time',
    }
    if overrides:
        payload.update(overrides)
    return client.post('/api/workspace/employees', json=payload, headers=auth_headers(owner_token))
