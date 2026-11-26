"""Strict per-user data isolation tests."""
from tests.conftest import auth_headers, create_employee_record, login_user, register_user


def _setup_two_users(client):
    register_user(client, full_name='User A', email='usera@example.com')
    register_user(client, full_name='User B', email='userb@example.com')
    token_a = login_user(client, email='usera@example.com')
    token_b = login_user(client, email='userb@example.com')

    emp_a = create_employee_record(client, token_a, {
        'name': 'Employee A', 'email': 'shared@company.com'
    }).get_json()
    emp_b = create_employee_record(client, token_b, {
        'name': 'Employee B', 'email': 'shared@company.com'
    }).get_json()
    return token_a, token_b, emp_a, emp_b


def test_list_isolation_and_same_employee_email_across_users(client):
    token_a, token_b, emp_a, emp_b = _setup_two_users(client)

    list_a = client.get('/api/employees', headers=auth_headers(token_a)).get_json()
    list_b = client.get('/api/employees', headers=auth_headers(token_b)).get_json()

    assert list_a['total'] == 1
    assert list_a['items'][0]['id'] == emp_a['id']
    assert list_b['total'] == 1
    assert list_b['items'][0]['id'] == emp_b['id']


def test_user_b_cannot_read_edit_deactivate_or_delete_user_a_employee(client):
    token_a, token_b, emp_a, _emp_b = _setup_two_users(client)
    emp_a_id = emp_a['id']

    assert client.get(f'/api/employees/{emp_a_id}', headers=auth_headers(token_b)).status_code == 404
    assert client.put(
        f'/api/employees/{emp_a_id}',
        json={'name': 'Tampered'},
        headers=auth_headers(token_b),
    ).status_code == 404
    assert client.patch(
        f'/api/employees/{emp_a_id}/status',
        json={'is_active': False},
        headers=auth_headers(token_b),
    ).status_code == 404
    assert client.delete(f'/api/employees/{emp_a_id}', headers=auth_headers(token_b)).status_code == 404

    # Employee A remains intact for User A
    still_there = client.get(f'/api/employees/{emp_a_id}', headers=auth_headers(token_a))
    assert still_there.status_code == 200
    assert still_there.get_json()['name'] == 'Employee A'
    assert still_there.get_json()['is_active'] is True


def test_csv_export_user_isolation(client):
    token_a, token_b, _emp_a, _emp_b = _setup_two_users(client)

    res_a = client.get('/api/employees/export', headers=auth_headers(token_a))
    text_a = res_a.data.decode('utf-8-sig')
    assert 'Employee A' in text_a
    assert 'Employee B' not in text_a

    res_b = client.get('/api/employees/export', headers=auth_headers(token_b))
    text_b = res_b.data.decode('utf-8-sig')
    assert 'Employee B' in text_b
    assert 'Employee A' not in text_b
