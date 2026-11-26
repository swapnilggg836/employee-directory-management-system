"""Multi-tenant isolation, cross-company security, and CSV export tests."""
from tests.conftest import (
    add_employee,
    auth_headers,
    create_admin_account,
    login_admin,
    login_employee,
    login_workspace,
    register_workspace,
)


def test_complete_two_company_isolation_and_csv_security(app, client):
    create_admin_account(app)
    register_workspace(client, company_name='Company A', company_email='a@co.com', owner_email='ownerA@co.com')
    register_workspace(client, company_name='Company B', company_email='b@co.com', owner_email='ownerB@co.com')

    tok_a = login_workspace(client, email='ownerA@co.com').get_json()['access_token']
    tok_b = login_workspace(client, email='ownerB@co.com').get_json()['access_token']

    emp_a = add_employee(client, tok_a, {'full_name': '=Alice Formula', 'email': 'alice@a.com'}).get_json()['employee']
    emp_b = add_employee(client, tok_b, {'full_name': 'Bob B', 'email': 'bob@b.com'}).get_json()['employee']

    # Dashboard stats & reports strictly isolated
    stats_a = client.get('/api/workspace/stats', headers=auth_headers(tok_a)).get_json()
    stats_b = client.get('/api/workspace/stats', headers=auth_headers(tok_b)).get_json()
    assert stats_a['total_employees'] == 1
    assert stats_b['total_employees'] == 1

    # Owner B cannot access Owner A's employee, accounts, or mutate them
    assert client.get(f"/api/workspace/employees/{emp_a['id']}", headers=auth_headers(tok_b)).status_code == 404
    assert client.put(f"/api/workspace/employees/{emp_a['id']}", json={'job_title': 'Hacked'}, headers=auth_headers(tok_b)).status_code == 404
    assert client.delete(f"/api/workspace/employees/{emp_a['id']}", headers=auth_headers(tok_b)).status_code == 404
    assert client.patch(f"/api/workspace/accounts/{emp_a['user_id']}/status", json={'is_active': False}, headers=auth_headers(tok_b)).status_code == 404

    # Employee accounts list isolated
    accts_b = client.get('/api/workspace/accounts', headers=auth_headers(tok_b)).get_json()
    assert len(accts_b['items']) == 1
    assert accts_b['items'][0]['employee_code'] == emp_b['employee_code']

    # CSV export isolated & protects against formula injection
    csv_a = client.get('/api/workspace/employees/export', headers=auth_headers(tok_a)).data.decode('utf-8-sig')
    assert "'=Alice Formula" in csv_a
    assert 'Bob B' not in csv_a

    # Workspace Owner cannot access Admin endpoints
    assert client.get('/api/admin/workspaces', headers=auth_headers(tok_a)).status_code == 403
    assert client.get('/api/admin/stats', headers=auth_headers(tok_a)).status_code == 403

    # Admin can see both workspaces
    admin_tok = login_admin(client).get_json()['access_token']
    assert client.get('/api/admin/workspaces', headers=auth_headers(admin_tok)).get_json()['total'] == 2


def test_employee_cannot_read_another_employee_profile(client):
    register_workspace(client)
    tok = login_workspace(client).get_json()['access_token']
    e1 = add_employee(client, tok, {'full_name': 'Emp One', 'email': 'e1@alpha.com'}).get_json()
    e2 = add_employee(client, tok, {'full_name': 'Emp Two', 'email': 'e2@alpha.com'}).get_json()

    e1_tok = login_employee(client, e1['employee']['email'], e1['onboarding']['temporary_password']).get_json()['access_token']
    client.post('/api/auth/change-password', json={
        'current_password': e1['onboarding']['temporary_password'],
        'new_password': 'Password123',
        'confirm_password': 'Password123',
    }, headers=auth_headers(e1_tok))

    # Employee portal /profile only serves the logged-in user's own profile
    prof = client.get('/api/employee/profile', headers=auth_headers(e1_tok)).get_json()
    assert prof['id'] == e1['employee']['id']
    assert prof['id'] != e2['employee']['id']
    assert client.get(f"/api/workspace/employees/{e2['employee']['id']}", headers=auth_headers(e1_tok)).status_code == 403
