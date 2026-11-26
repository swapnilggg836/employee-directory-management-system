"""CSV export tests covering headers, filtering, isolation, and formula injection."""
from datetime import date
from tests.conftest import auth_headers, create_employee_record, login_user, register_user


def _auth(client, email='export@example.com'):
    register_user(client, email=email)
    return login_user(client, email=email)


def test_export_headers_and_content_type(client):
    token = _auth(client)
    create_employee_record(client, token, {'name': 'Rahul Sharma', 'email': 'rahul@c.com'})

    res = client.get('/api/employees/export', headers=auth_headers(token))
    assert res.status_code == 200
    assert 'text/csv' in res.content_type
    cd = res.headers.get('Content-Disposition', '')
    assert 'attachment' in cd
    assert f'employees_{date.today().isoformat()}.csv' in cd

    text = res.data.decode('utf-8-sig')
    first_line = text.splitlines()[0]
    assert 'ID,Name,Email,Job Title,Department,Joining Date,Status,Created At' == first_line


def test_export_honors_filters_and_exports_all_pages(client):
    token = _auth(client)
    for i in range(15):
        create_employee_record(client, token, {
            'name': f'Dev {i:02d}',
            'email': f'dev{i}@c.com',
            'department_id': 1 if i < 12 else 2,
            'is_active': i % 2 == 0,
        })

    res = client.get('/api/employees/export?department_id=1&status=active', headers=auth_headers(token))
    assert res.status_code == 200
    lines = res.data.decode('utf-8-sig').strip().splitlines()
    # 6 active in dept 1 (0,2,4,6,8,10) + 1 header row = 7
    assert len(lines) == 7


def test_export_formula_injection_protection(client):
    token = _auth(client)
    create_employee_record(client, token, {'name': '=CMD()', 'email': 'x1@c.com', 'job_title': '+SUM(A1)'})
    create_employee_record(client, token, {'name': '@RISK', 'email': 'x2@c.com', 'job_title': '-1+1'})

    res = client.get('/api/employees/export', headers=auth_headers(token))
    text = res.data.decode('utf-8-sig')
    assert "'=CMD()" in text
    assert "'+SUM(A1)" in text
    assert "'@RISK" in text
    assert "'-1+1" in text
