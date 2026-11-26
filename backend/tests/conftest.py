"""Pytest fixtures and test helpers using isolated SQLite in-memory database."""
import os
import sys
import pytest
from sqlalchemy import event
from sqlalchemy.engine import Engine

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import create_app
from app.extensions import db as _db
from app.models.department import Department


@event.listens_for(Engine, 'connect')
def _set_sqlite_pragma(dbapi_connection, _connection_record):
    module_name = type(dbapi_connection).__module__
    if 'sqlite3' in module_name:
        cursor = dbapi_connection.cursor()
        cursor.execute('PRAGMA foreign_keys=ON')
        cursor.close()


SEED_DEPARTMENTS = [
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


@pytest.fixture(scope='session')
def app():
    return create_app('testing')


@pytest.fixture(scope='function')
def client(app):
    with app.app_context():
        _db.create_all()
        for name, desc in SEED_DEPARTMENTS:
            _db.session.add(Department(name=name, description=desc))
        _db.session.commit()
        yield app.test_client()
        _db.session.remove()
        _db.drop_all()


def register_user(client, full_name='Test User', email='test@example.com', password='Password1'):
    return client.post('/api/auth/signup', json={
        'full_name': full_name,
        'email': email,
        'password': password,
        'confirm_password': password,
    })


def login_user(client, email='test@example.com', password='Password1'):
    res = client.post('/api/auth/signin', json={'email': email, 'password': password})
    return res.get_json()['access_token']


def auth_headers(token):
    return {'Authorization': f'Bearer {token}'}


def create_employee_record(client, token, overrides=None):
    payload = {
        'name': 'Rahul Sharma',
        'email': 'rahul@example.com',
        'job_title': 'Software Developer',
        'department_id': 1,
        'joining_date': '2025-06-15',
        'is_active': True,
    }
    if overrides:
        payload.update(overrides)
    return client.post('/api/employees', json=payload, headers=auth_headers(token))
