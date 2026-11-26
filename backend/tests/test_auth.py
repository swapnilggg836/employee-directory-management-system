"""Tests for three-portal auth, CLI admin bootstrap, wrong-portal errors, and password reset."""
from datetime import datetime, timedelta, timezone
from app.extensions import db
from app.models.password_reset_token import PasswordResetToken
from tests.conftest import (
    add_employee,
    auth_headers,
    create_admin_account,
    login_admin,
    login_employee,
    login_workspace,
    register_workspace,
)


def test_public_signup_is_disabled(client):
    res = client.post('/api/auth/signup', json={
        'full_name': 'Rogue', 'email': 'rogue@test.com', 'password': 'Password1'
    })
    assert res.status_code == 403


def test_cli_create_admin_command(app, client):
    runner = app.test_cli_runner()
    result = runner.invoke(
        args=[
            'create-admin',
            '--full-name', 'CLI Admin',
            '--email', 'cliadmin@test.com',
            '--password', 'CliAdmin123',
        ]
    )
    assert result.exit_code == 0
    assert 'System Admin created successfully' in result.output

    res = login_admin(client, email='cliadmin@test.com', password='CliAdmin123')
    assert res.status_code == 200
    assert res.get_json()['user']['role'] == 'ADMIN'


def test_wrong_portal_login_rejected(app, client):
    create_admin_account(app)
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']
    emp_res = add_employee(client, owner_token).get_json()
    emp_email = emp_res['employee']['email']
    emp_pw = emp_res['onboarding']['temporary_password']

    # Workspace owner cannot use Admin or Employee portals
    assert login_admin(client, email='owner@alpha.com', password='OwnerPassword1').status_code == 403
    assert login_employee(client, 'owner@alpha.com', 'OwnerPassword1').status_code == 403

    # Employee cannot use Admin or Workspace portals
    assert login_admin(client, email=emp_email, password=emp_pw).status_code == 403
    assert login_workspace(client, email=emp_email, password=emp_pw).status_code == 403

    # Admin cannot use Workspace or Employee portals
    assert login_workspace(client, email='admin@test.com', password='AdminPassword1').status_code == 403
    assert login_employee(client, 'admin@test.com', 'AdminPassword1').status_code == 403


def test_invalid_jwt_and_missing_jwt(client):
    assert client.get('/api/auth/me').status_code == 401
    assert client.get('/api/admin/stats', headers=auth_headers('not-a-valid-jwt')).status_code == 401
    assert client.get('/api/workspace/stats').status_code == 401
    assert client.get('/api/employee/dashboard').status_code == 401


def test_forgot_and_reset_password_flow_and_expiration(app, client):
    register_workspace(client)

    forgot = client.post('/api/auth/forgot-password', json={'email': 'owner@alpha.com'})
    assert forgot.status_code == 200
    token = forgot.get_json()['dev_reset_token']

    reset = client.post('/api/auth/reset-password', json={
        'token': token,
        'new_password': 'NewOwnerPassword1',
        'confirm_password': 'NewOwnerPassword1',
    })
    assert reset.status_code == 200

    # Reuse of consumed token fails
    reuse = client.post('/api/auth/reset-password', json={
        'token': token,
        'new_password': 'AnotherPassword1',
        'confirm_password': 'AnotherPassword1',
    })
    assert reuse.status_code == 400

    # New password works
    assert login_workspace(client, email='owner@alpha.com', password='NewOwnerPassword1').status_code == 200

    # Expired token rejected
    forgot2 = client.post('/api/auth/forgot-password', json={'email': 'owner@alpha.com'})
    expired_token = forgot2.get_json()['dev_reset_token']
    with app.app_context():
        rec = PasswordResetToken.query.order_by(PasswordResetToken.id.desc()).first()
        rec.expires_at = datetime.now(timezone.utc) - timedelta(minutes=5)
        db.session.commit()

    exp_res = client.post('/api/auth/reset-password', json={
        'token': expired_token,
        'new_password': 'ExpiredAttempt1',
        'confirm_password': 'ExpiredAttempt1',
    })
    assert exp_res.status_code == 400
