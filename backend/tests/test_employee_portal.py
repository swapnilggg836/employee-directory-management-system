"""Employee login (email or Employee ID), mandatory password change, and permission tests."""
from tests.conftest import (
    add_employee,
    auth_headers,
    login_employee,
    login_workspace,
    register_workspace,
)


def test_employee_login_with_email_or_code_and_mandatory_password_change(client):
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']
    created = add_employee(client, owner_token).get_json()
    emp_code = created['employee']['employee_code']
    emp_email = created['employee']['email']
    temp_pw = created['onboarding']['temporary_password']

    # Sign in with Employee ID
    res = login_employee(client, emp_code, temp_pw)
    assert res.status_code == 200
    data = res.get_json()
    assert data['must_change_password'] is True
    emp_token = data['access_token']

    # Blocked from dashboard until password is changed
    blocked = client.get('/api/employee/dashboard', headers=auth_headers(emp_token))
    assert blocked.status_code == 403
    assert blocked.get_json()['fields']['code'] == 'MUST_CHANGE_PASSWORD'

    # Change temporary password
    chg = client.post('/api/auth/change-password', json={
        'current_password': temp_pw,
        'new_password': 'MyNewPassword1',
        'confirm_password': 'MyNewPassword1',
    }, headers=auth_headers(emp_token))
    assert chg.status_code == 200

    # Sign in with email and new password
    res2 = login_employee(client, emp_email, 'MyNewPassword1')
    assert res2.status_code == 200
    assert res2.get_json()['must_change_password'] is False
    fresh_token = res2.get_json()['access_token']

    dash = client.get('/api/employee/dashboard', headers=auth_headers(fresh_token))
    assert dash.status_code == 200
    assert dash.get_json()['employee']['employee_code'] == emp_code
    assert dash.get_json()['company']['company_name'] == 'Alpha Corp'

    # Permitted self profile update (mobile & address)
    upd = client.put('/api/employee/profile', json={
        'mobile_number': '+91-9888888888',
        'address': 'Flat 12, Baner, Pune',
    }, headers=auth_headers(fresh_token))
    assert upd.status_code == 200
    assert upd.get_json()['mobile_number'] == '+91-9888888888'
    assert upd.get_json()['address'] == 'Flat 12, Baner, Pune'


def test_employee_cannot_access_workspace_or_admin_routes_or_restricted_fields(client):
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']
    created = add_employee(client, owner_token).get_json()
    temp_pw = created['onboarding']['temporary_password']
    emp_token = login_employee(client, created['employee']['email'], temp_pw).get_json()['access_token']

    client.post('/api/auth/change-password', json={
        'current_password': temp_pw,
        'new_password': 'EmployeePass1',
        'confirm_password': 'EmployeePass1',
    }, headers=auth_headers(emp_token))

    # Blocked from Workspace Owner and System Admin endpoints
    assert client.get('/api/workspace/employees', headers=auth_headers(emp_token)).status_code == 403
    assert client.post('/api/workspace/employees', json={}, headers=auth_headers(emp_token)).status_code == 403
    assert client.get('/api/workspace/employees/export', headers=auth_headers(emp_token)).status_code == 403
    assert client.get('/api/admin/stats', headers=auth_headers(emp_token)).status_code == 403
    assert client.get('/api/admin/workspaces', headers=auth_headers(emp_token)).status_code == 403

    # Restricted fields rejected by EmployeeSelfProfileUpdateSchema
    bad_upd = client.put('/api/employee/profile', json={
        'job_title': 'CEO',
        'department_id': 2,
    }, headers=auth_headers(emp_token))
    assert bad_upd.status_code == 422
