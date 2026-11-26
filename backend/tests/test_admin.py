"""System Admin RBAC and platform management tests."""
from tests.conftest import (
    add_employee,
    auth_headers,
    create_admin_account,
    login_admin,
    login_workspace,
    register_workspace,
)


def test_admin_platform_stats_and_workspace_management(app, client):
    create_admin_account(app)
    register_workspace(client, company_name='Alpha Corp', company_email='a@c.com', owner_email='o1@c.com')
    owner_token = login_workspace(client, email='o1@c.com').get_json()['access_token']
    add_employee(client, owner_token)

    admin_token = login_admin(client).get_json()['access_token']

    stats = client.get('/api/admin/stats', headers=auth_headers(admin_token))
    assert stats.status_code == 200
    s = stats.get_json()
    assert s['total_workspaces'] == 1
    assert s['active_workspaces'] == 1
    assert s['total_workspace_owners'] == 1
    assert s['total_employees'] == 1

    ws_list = client.get('/api/admin/workspaces', headers=auth_headers(admin_token))
    assert ws_list.status_code == 200
    ws_id = ws_list.get_json()['items'][0]['id']

    # Suspend workspace -> owner cannot sign in or use existing token
    susp = client.patch(
        f'/api/admin/workspaces/{ws_id}/status',
        json={'status': 'SUSPENDED'},
        headers=auth_headers(admin_token),
    )
    assert susp.status_code == 200
    assert susp.get_json()['status'] == 'SUSPENDED'
    assert login_workspace(client, email='o1@c.com').status_code == 403
    assert client.get('/api/workspace/stats', headers=auth_headers(owner_token)).status_code == 403

    # Reactivate workspace
    act = client.patch(
        f'/api/admin/workspaces/{ws_id}/status',
        json={'status': 'ACTIVE'},
        headers=auth_headers(admin_token),
    )
    assert act.status_code == 200
    assert login_workspace(client, email='o1@c.com').status_code == 200


def test_admin_department_management_and_delete_protection(app, client):
    create_admin_account(app)
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']
    add_employee(client, owner_token, {'department_id': 1})

    admin_token = login_admin(client).get_json()['access_token']

    # Cannot delete Engineering (id=1) because an employee is assigned
    blocked = client.delete('/api/admin/departments/1', headers=auth_headers(admin_token))
    assert blocked.status_code == 409

    # Create new unused department and delete it cleanly
    created = client.post(
        '/api/admin/departments',
        json={'name': 'Legal', 'description': 'Corporate legal team'},
        headers=auth_headers(admin_token),
    )
    assert created.status_code == 201
    new_id = created.get_json()['id']

    deleted = client.delete(f'/api/admin/departments/{new_id}', headers=auth_headers(admin_token))
    assert deleted.status_code == 204


def test_admin_audit_logs_and_workspace_counts_only_no_employee_pii(app, client):
    create_admin_account(app)
    register_workspace(client)
    owner_token = login_workspace(client).get_json()['access_token']
    add_employee(client, owner_token)

    admin_token = login_admin(client).get_json()['access_token']

    # Admin sees workspace metadata & aggregate employee counts only
    ws_id = client.get('/api/admin/workspaces', headers=auth_headers(admin_token)).get_json()['items'][0]['id']
    ws_detail = client.get(f'/api/admin/workspaces/{ws_id}', headers=auth_headers(admin_token))
    assert ws_detail.status_code == 200
    detail_json = ws_detail.get_json()
    assert detail_json['employee_count'] == 1
    assert detail_json['active_employee_count'] == 1
    assert detail_json['inactive_employee_count'] == 0
    assert detail_json['department_counts'] == [{'department': 'Engineering', 'count': 1}]

    # Admin cannot inspect individual private employee records
    assert client.get('/api/admin/employees', headers=auth_headers(admin_token)).status_code == 404
    assert client.get('/api/workspace/employees', headers=auth_headers(admin_token)).status_code == 403

    logs = client.get('/api/admin/audit-logs', headers=auth_headers(admin_token))
    assert logs.status_code == 200
    actions = [l['action'] for l in logs.get_json()['items']]
    assert 'WORKSPACE_REGISTERED' in actions
    assert 'EMPLOYEE_ACCOUNT_CREATED' in actions
