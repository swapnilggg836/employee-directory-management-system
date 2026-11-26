"""Employee CRUD, validation, status, search, filter, sort, and pagination tests."""
from datetime import date, timedelta
from tests.conftest import auth_headers, create_employee_record, login_user, register_user


def _auth(client, email='empuser@example.com'):
    register_user(client, email=email)
    return login_user(client, email=email)


def test_create_employee_success(client):
    token = _auth(client)
    res = create_employee_record(client, token)
    assert res.status_code == 201
    data = res.get_json()
    assert data['name'] == 'Rahul Sharma'
    assert data['email'] == 'rahul@example.com'
    assert data['department']['name'] == 'Engineering'
    assert data['is_active'] is True


def test_create_employee_missing_name(client):
    token = _auth(client)
    res = create_employee_record(client, token, {'name': ''})
    assert res.status_code == 422
    assert 'name' in res.get_json()['fields']


def test_create_employee_missing_email(client):
    token = _auth(client)
    res = client.post('/api/employees', json={
        'name': 'Rahul',
        'job_title': 'Developer',
        'department_id': 1,
        'joining_date': '2025-06-15',
    }, headers=auth_headers(token))
    assert res.status_code == 422
    assert 'email' in res.get_json()['fields']


def test_create_employee_invalid_email(client):
    token = _auth(client)
    res = create_employee_record(client, token, {'email': 'bad-email'})
    assert res.status_code == 422
    assert 'email' in res.get_json()['fields']


def test_create_employee_duplicate_email_same_user(client):
    token = _auth(client)
    assert create_employee_record(client, token).status_code == 201
    res = create_employee_record(client, token)
    assert res.status_code == 409


def test_create_employee_invalid_department(client):
    token = _auth(client)
    res = create_employee_record(client, token, {'department_id': 99999})
    assert res.status_code == 404


def test_create_employee_future_joining_date(client):
    token = _auth(client)
    tomorrow = (date.today() + timedelta(days=1)).isoformat()
    res = create_employee_record(client, token, {'joining_date': tomorrow})
    assert res.status_code == 422
    assert 'joining_date' in res.get_json()['fields']


def test_create_employee_invalid_joining_date(client):
    token = _auth(client)
    res = create_employee_record(client, token, {'joining_date': 'not-a-date'})
    assert res.status_code == 422


def test_update_employee_success(client):
    token = _auth(client)
    emp_id = create_employee_record(client, token).get_json()['id']
    res = client.put(
        f'/api/employees/{emp_id}',
        json={'name': 'Rahul K. Sharma', 'job_title': 'Senior Developer'},
        headers=auth_headers(token),
    )
    assert res.status_code == 200
    assert res.get_json()['name'] == 'Rahul K. Sharma'
    assert res.get_json()['job_title'] == 'Senior Developer'


def test_get_employee_not_found(client):
    token = _auth(client)
    res = client.get('/api/employees/99999', headers=auth_headers(token))
    assert res.status_code == 404


def test_delete_employee_success(client):
    token = _auth(client)
    emp_id = create_employee_record(client, token).get_json()['id']
    res = client.delete(f'/api/employees/{emp_id}', headers=auth_headers(token))
    assert res.status_code == 204
    assert client.get(f'/api/employees/{emp_id}', headers=auth_headers(token)).status_code == 404


def test_status_activation_and_deactivation(client):
    token = _auth(client)
    emp_id = create_employee_record(client, token, {'is_active': True}).get_json()['id']

    deact = client.patch(
        f'/api/employees/{emp_id}/status',
        json={'is_active': False},
        headers=auth_headers(token),
    )
    assert deact.status_code == 200
    assert deact.get_json()['is_active'] is False

    act = client.patch(
        f'/api/employees/{emp_id}/status',
        json={'is_active': True},
        headers=auth_headers(token),
    )
    assert act.status_code == 200
    assert act.get_json()['is_active'] is True


def test_search_by_name_email_and_case_insensitive(client):
    token = _auth(client)
    create_employee_record(client, token, {
        'name': 'Alice Johnson', 'email': 'alice.j@company.com', 'joining_date': '2023-05-10'
    })
    create_employee_record(client, token, {
        'name': 'Bob Smith', 'email': 'bob.smith@company.com', 'joining_date': '2024-01-15'
    })

    by_name = client.get('/api/employees?search=ALICE', headers=auth_headers(token))
    assert by_name.status_code == 200
    assert by_name.get_json()['total'] == 1
    assert by_name.get_json()['items'][0]['name'] == 'Alice Johnson'

    by_email = client.get('/api/employees?search=bob.smith', headers=auth_headers(token))
    assert by_email.status_code == 200
    assert by_email.get_json()['total'] == 1
    assert by_email.get_json()['items'][0]['name'] == 'Bob Smith'


def test_filter_department_and_status(client):
    token = _auth(client)
    create_employee_record(client, token, {
        'name': 'Eng Active', 'email': 'e1@c.com', 'department_id': 1, 'is_active': True
    })
    create_employee_record(client, token, {
        'name': 'HR Inactive', 'email': 'e2@c.com', 'department_id': 2, 'is_active': False
    })

    dept_res = client.get('/api/employees?department_id=1', headers=auth_headers(token))
    assert dept_res.get_json()['total'] == 1
    assert dept_res.get_json()['items'][0]['name'] == 'Eng Active'

    active_res = client.get('/api/employees?status=active', headers=auth_headers(token))
    assert active_res.get_json()['total'] == 1

    inactive_res = client.get('/api/employees?status=inactive', headers=auth_headers(token))
    assert inactive_res.get_json()['total'] == 1

    all_res = client.get('/api/employees?status=all', headers=auth_headers(token))
    assert all_res.get_json()['total'] == 2


def test_sort_asc_desc_and_pagination(client):
    token = _auth(client)
    create_employee_record(client, token, {'name': 'Zara', 'email': 'z@c.com', 'joining_date': '2022-01-01'})
    create_employee_record(client, token, {'name': 'Aaron', 'email': 'a@c.com', 'joining_date': '2024-01-01'})
    create_employee_record(client, token, {'name': 'Maya', 'email': 'm@c.com', 'joining_date': '2023-01-01'})

    asc_res = client.get('/api/employees?sort_by=name&order=asc', headers=auth_headers(token))
    assert [i['name'] for i in asc_res.get_json()['items']] == ['Aaron', 'Maya', 'Zara']

    desc_res = client.get('/api/employees?sort_by=joining_date&order=desc', headers=auth_headers(token))
    assert [i['name'] for i in desc_res.get_json()['items']] == ['Aaron', 'Maya', 'Zara']

    page_res = client.get('/api/employees?page=2&per_page=2', headers=auth_headers(token))
    data = page_res.get_json()
    assert len(data['items']) == 1
    assert data['total'] == 3
    assert data['total_pages'] == 2


def test_empty_results_and_invalid_pagination(client):
    token = _auth(client)
    empty_res = client.get('/api/employees?search=nonexistent', headers=auth_headers(token))
    assert empty_res.status_code == 200
    assert empty_res.get_json()['total'] == 0
    assert empty_res.get_json()['items'] == []

    bad_page = client.get('/api/employees?page=0', headers=auth_headers(token))
    assert bad_page.status_code == 422

    bad_per_page = client.get('/api/employees?per_page=500', headers=auth_headers(token))
    assert bad_per_page.status_code == 422


def test_departments_endpoint(client):
    token = _auth(client)
    res = client.get('/api/departments', headers=auth_headers(token))
    assert res.status_code == 200
    depts = res.get_json()
    assert len(depts) == 10
