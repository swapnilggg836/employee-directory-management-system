"""Authentication and authorization tests."""
from tests.conftest import register_user, login_user, auth_headers


def test_signup_success(client):
    res = register_user(client, full_name='Swapnil Gaikwad', email='Swapnil@Example.com')
    assert res.status_code == 201
    data = res.get_json()
    assert data['user']['email'] == 'swapnil@example.com'
    assert data['user']['full_name'] == 'Swapnil Gaikwad'
    assert 'password_hash' not in data['user']


def test_signup_missing_full_name(client):
    res = client.post('/api/auth/signup', json={
        'email': 'a@example.com',
        'password': 'Password1',
        'confirm_password': 'Password1',
    })
    assert res.status_code == 422
    data = res.get_json()
    assert data['error'] == 'Validation failed'
    assert 'full_name' in data['fields']


def test_signup_invalid_email(client):
    res = client.post('/api/auth/signup', json={
        'full_name': 'Swapnil',
        'email': 'invalid-email',
        'password': 'Password1',
        'confirm_password': 'Password1',
    })
    assert res.status_code == 422
    assert 'email' in res.get_json()['fields']


def test_signup_weak_password_short(client):
    res = client.post('/api/auth/signup', json={
        'full_name': 'Swapnil',
        'email': 'b@example.com',
        'password': 'Ab1',
        'confirm_password': 'Ab1',
    })
    assert res.status_code == 422
    assert 'password' in res.get_json()['fields']


def test_signup_weak_password_missing_number(client):
    res = client.post('/api/auth/signup', json={
        'full_name': 'Swapnil',
        'email': 'c@example.com',
        'password': 'PasswordOnly',
        'confirm_password': 'PasswordOnly',
    })
    assert res.status_code == 422
    assert 'password' in res.get_json()['fields']


def test_signup_password_mismatch(client):
    res = client.post('/api/auth/signup', json={
        'full_name': 'Swapnil',
        'email': 'd@example.com',
        'password': 'Password1',
        'confirm_password': 'Password2',
    })
    assert res.status_code == 422
    assert 'confirm_password' in res.get_json()['fields']


def test_signup_duplicate_email(client):
    register_user(client, email='dup@example.com')
    res = register_user(client, email='DUP@example.com')
    assert res.status_code == 409


def test_signin_success(client):
    register_user(client, full_name='Swapnil', email='swapnil@example.com', password='Password1')
    res = client.post('/api/auth/signin', json={
        'email': 'swapnil@example.com',
        'password': 'Password1',
    })
    assert res.status_code == 200
    data = res.get_json()
    assert 'access_token' in data
    assert data['user']['email'] == 'swapnil@example.com'


def test_signin_incorrect_password(client):
    register_user(client, email='user@example.com', password='Password1')
    res = client.post('/api/auth/signin', json={
        'email': 'user@example.com',
        'password': 'WrongPassword1',
    })
    assert res.status_code == 401


def test_signin_missing_credentials(client):
    res = client.post('/api/auth/signin', json={})
    assert res.status_code == 422
    assert 'fields' in res.get_json()


def test_protected_endpoint_without_jwt(client):
    assert client.get('/api/auth/me').status_code == 401
    assert client.get('/api/departments').status_code == 401
    assert client.get('/api/employees').status_code == 401


def test_current_user_endpoint(client):
    register_user(client, full_name='Swapnil Gaikwad', email='me@example.com')
    token = login_user(client, email='me@example.com')
    res = client.get('/api/auth/me', headers=auth_headers(token))
    assert res.status_code == 200
    data = res.get_json()
    assert data['email'] == 'me@example.com'
    assert data['full_name'] == 'Swapnil Gaikwad'
    assert 'password_hash' not in data
