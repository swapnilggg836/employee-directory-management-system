"""Workspace Owner registration, employee provisioning, CRUD, and account management tests."""
from tests.conftest import (
    add_employee,
    auth_headers,
    login_employee,
    login_workspace,
    register_workspace,
)


def test_workspace_registration_and_login(client):
    res = register_workspace(client)
    assert res.status_code == 201
    data = res.get_json()
    assert data['organization']['company_name'] == 'Alpha Corp'
    assert data['owner']['role'] == 'WORKSPACE_OWNER'
    assert data['owner']['workspace_id'] == data['organization']['id']

    login_res = login_workspace(client)
    assert login_res.status_code == 200
    assert login_res.get_json()['user']['role'] == 'WORKSPACE_OWNER'


def test_owner_adds_employee_generates_id_and_login_account(client):
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']

    res = add_employee(client, owner_token)
    assert res.status_code == 201
    data = res.get_json()
    emp = data['employee']
    onboarding = data['onboarding']

    assert emp['employee_code'].startswith('EMP-')
    assert onboarding['employee_code'] == emp['employee_code']
    assert onboarding['login_email'] == 'rahul@alpha.com'
    assert len(onboarding['temporary_password']) >= 8
    assert emp['must_change_password'] is True


def test_owner_crud_status_search_and_delete_employee(client):
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']
    emp_id = add_employee(client, owner_token).get_json()['employee']['id']

    upd = client.put(
        f'/api/workspace/employees/{emp_id}',
        json={'job_title': 'Lead Engineer'},
        headers=auth_headers(owner_token),
    )
    assert upd.status_code == 200
    assert upd.get_json()['job_title'] == 'Lead Engineer'

    deact = client.patch(
        f'/api/workspace/employees/{emp_id}/status',
        json={'employment_status': 'INACTIVE'},
        headers=auth_headers(owner_token),
    )
    assert deact.status_code == 200
    assert deact.get_json()['employment_status'] == 'INACTIVE'

    search_res = client.get('/api/workspace/employees?search=EMP-', headers=auth_headers(owner_token))
    assert search_res.status_code == 200
    assert search_res.get_json()['total'] == 1

    deleted = client.delete(f'/api/workspace/employees/{emp_id}', headers=auth_headers(owner_token))
    assert deleted.status_code == 204
    assert client.get(f'/api/workspace/employees/{emp_id}', headers=auth_headers(owner_token)).status_code == 404


def test_owner_cannot_view_password_but_can_suspend_and_reset_employee_account(client):
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']
    created = add_employee(client, owner_token).get_json()
    emp_user_id = created['employee']['user_id']
    emp_code = created['employee']['employee_code']

    accounts = client.get('/api/workspace/accounts', headers=auth_headers(owner_token))
    assert accounts.status_code == 200
    assert 'password' not in str(accounts.get_json()).replace('password_reset_status', '').replace('must_change_password', '')

    # Suspend employee login access
    susp = client.patch(
        f'/api/workspace/accounts/{emp_user_id}/status',
        json={'is_active': False},
        headers=auth_headers(owner_token),
    )
    assert susp.status_code == 200
    assert login_employee(client, emp_code, created['onboarding']['temporary_password']).status_code == 403

    # Reactivate & reset password
    client.patch(
        f'/api/workspace/accounts/{emp_user_id}/status',
        json={'is_active': True},
        headers=auth_headers(owner_token),
    )
    reset = client.post(
        f'/api/workspace/accounts/{emp_user_id}/reset-password',
        headers=auth_headers(owner_token),
    )
    assert reset.status_code == 200
    new_temp_pw = reset.get_json()['onboarding']['temporary_password']
    assert login_employee(client, emp_code, new_temp_pw).status_code == 200
