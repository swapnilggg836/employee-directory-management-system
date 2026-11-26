"""Employee lifecycle, automatic account provisioning, and workspace-isolated queries."""
from datetime import datetime, timedelta, timezone
from flask import current_app
from sqlalchemy import asc, desc, func
from ..extensions import db
from ..models.department import Department
from ..models.employee import Employee
from ..models.user import User
from .audit_service import AuditService
from .auth_service import generate_temp_password


def _generate_employee_code():
    """Generate unique EMP-YYYY-XXXX sequential code across the platform."""
    year = datetime.now(timezone.utc).year
    prefix = f'EMP-{year}-'
    existing_codes = (
        db.session.query(Employee.employee_code)
        .filter(Employee.employee_code.like(f'{prefix}%'))
        .all()
    )
    max_seq = 0
    for (code,) in existing_codes:
        try:
            seq = int(code.rsplit('-', 1)[-1])
            if seq > max_seq:
                max_seq = seq
        except (ValueError, IndexError):
            continue
    return f'{prefix}{max_seq + 1:04d}'


class EmployeeService:

    @staticmethod
    def _base_query(workspace_id):
        """Scope every workspace owner query strictly by workspace_id."""
        return Employee.query.filter_by(workspace_id=workspace_id)

    @staticmethod
    def _apply_filters(query, search=None, department_id=None, status='all',
                       joining_date_from=None, joining_date_to=None):
        if search:
            term = f'%{search.lower()}%'
            query = query.filter(
                db.or_(
                    func.lower(Employee.full_name).like(term),
                    func.lower(Employee.email).like(term),
                    func.lower(Employee.employee_code).like(term),
                    func.lower(Employee.mobile_number).like(term),
                )
            )
        if department_id is not None:
            query = query.filter_by(department_id=department_id)
        if status and status.lower() == 'active':
            query = query.filter_by(employment_status='ACTIVE')
        elif status and status.lower() == 'inactive':
            query = query.filter_by(employment_status='INACTIVE')
        if joining_date_from:
            query = query.filter(Employee.joining_date >= joining_date_from)
        if joining_date_to:
            query = query.filter(Employee.joining_date <= joining_date_to)
        return query

    @staticmethod
    def _apply_sort(query, sort_by='full_name', order='asc'):
        if sort_by == 'joining_date':
            col = Employee.joining_date
        elif sort_by == 'employee_code':
            col = Employee.employee_code
        else:
            col = Employee.full_name
        direction = asc(col) if order == 'asc' else desc(col)
        return query.order_by(direction, Employee.id.asc())

    @staticmethod
    def get_workspace_stats(workspace_id):
        base = EmployeeService._base_query(workspace_id)
        total = base.count()
        active = base.filter_by(employment_status='ACTIVE').count()
        inactive = base.filter_by(employment_status='INACTIVE').count()
        total_departments = Department.query.count()
        recent = base.order_by(Employee.created_at.desc()).limit(5).all()
        return {
            'total_employees': total,
            'active_employees': active,
            'inactive_employees': inactive,
            'total_departments': total_departments,
            'recently_added_count': len(recent),
            'recent_employees': [e.to_dict() for e in recent],
        }

    @staticmethod
    def get_workspace_reports(workspace_id):
        by_dept_rows = (
            db.session.query(Department.name, func.count(Employee.id))
            .outerjoin(
                Employee,
                db.and_(
                    Employee.department_id == Department.id,
                    Employee.workspace_id == workspace_id,
                ),
            )
            .group_by(Department.id, Department.name)
            .order_by(Department.name.asc())
            .all()
        )
        by_type_rows = (
            db.session.query(Employee.employee_type, func.count(Employee.id))
            .filter(Employee.workspace_id == workspace_id)
            .group_by(Employee.employee_type)
            .all()
        )
        stats = EmployeeService.get_workspace_stats(workspace_id)
        return {
            'summary': {
                'total_employees': stats['total_employees'],
                'active_employees': stats['active_employees'],
                'inactive_employees': stats['inactive_employees'],
                'total_departments': stats['total_departments'],
            },
            'by_department': [
                {'department': name, 'count': count} for name, count in by_dept_rows
            ],
            'by_employment_type': [
                {'type': emp_type or 'Full-Time', 'count': count}
                for emp_type, count in by_type_rows
            ],
        }

    @staticmethod
    def list_employees(workspace_id, search=None, department_id=None, status='all',
                       joining_date_from=None, joining_date_to=None,
                       sort_by='full_name', order='asc', page=1, per_page=10):
        query = EmployeeService._base_query(workspace_id)
        query = EmployeeService._apply_filters(
            query, search, department_id, status, joining_date_from, joining_date_to
        )
        query = EmployeeService._apply_sort(query, sort_by, order)
        pagination = query.paginate(page=page, per_page=per_page, error_out=False)
        return {
            'items': [e.to_dict() for e in pagination.items],
            'page': pagination.page,
            'per_page': pagination.per_page,
            'total': pagination.total,
            'total_pages': pagination.pages,
        }

    @staticmethod
    def get_all_for_export(workspace_id, search=None, department_id=None, status='all',
                           joining_date_from=None, joining_date_to=None,
                           sort_by='full_name', order='asc'):
        query = EmployeeService._base_query(workspace_id)
        query = EmployeeService._apply_filters(
            query, search, department_id, status, joining_date_from, joining_date_to
        )
        query = EmployeeService._apply_sort(query, sort_by, order)
        return query.all()

    @staticmethod
    def get_employee(workspace_id, employee_id):
        return Employee.query.filter_by(id=employee_id, workspace_id=workspace_id).first()

    @staticmethod
    def create_employee(workspace_id, actor_user_id, data):
        """
        Atomically create Employee record + linked EMPLOYEE login account with
        unique EMP-YYYY-XXXX ID and temporary bcrypt-hashed password.
        """
        dept = db.session.get(Department, data['department_id'])
        if not dept:
            return None, None, 'Department not found', 404

        if Employee.query.filter_by(workspace_id=workspace_id, email=data['email']).first():
            return None, None, 'An employee with this email already exists in your workspace', 409

        if User.query.filter_by(email=data['email']).first():
            return None, None, 'This email is already associated with another user account', 409

        temp_password = generate_temp_password()
        ttl_hours = current_app.config.get('TEMP_PASSWORD_TTL_HOURS', 168)
        expires_at = datetime.now(timezone.utc) + timedelta(hours=ttl_hours)

        try:
            emp_code = _generate_employee_code()

            emp_user = User(
                full_name=data['full_name'],
                email=data['email'],
                mobile_number=data['mobile_number'],
                role='EMPLOYEE',
                workspace_id=workspace_id,
                is_active=True,
                must_change_password=True,
                temp_password_expires_at=expires_at,
                first_login_completed=False,
                password_reset_status='NONE',
            )
            emp_user.set_password(temp_password)
            db.session.add(emp_user)
            db.session.flush()

            employee = Employee(
                employee_code=emp_code,
                user_id=emp_user.id,
                workspace_id=workspace_id,
                department_id=data['department_id'],
                full_name=data['full_name'],
                email=data['email'],
                mobile_number=data['mobile_number'],
                date_of_birth=data.get('date_of_birth'),
                gender=data.get('gender'),
                address=data.get('address'),
                job_title=data['job_title'],
                employee_type=data.get('employee_type') or 'Full-Time',
                joining_date=data['joining_date'],
                employment_status=data.get('employment_status', 'ACTIVE'),
            )
            db.session.add(employee)
            db.session.flush()

            AuditService.log(
                action='EMPLOYEE_ACCOUNT_CREATED',
                entity_type='Employee',
                entity_id=employee.id,
                user_id=actor_user_id,
                workspace_id=workspace_id,
                description=f'Created employee {emp_code} ({employee.email}) with auto-generated login account',
            )
            db.session.commit()

            onboarding = {
                'employee_code': emp_code,
                'login_email': employee.email,
                'temporary_password': temp_password,
                'expires_at': expires_at.isoformat(),
                'login_url': '/employee/login',
                'must_change_password': True,
                'delivery_mode': 'development_inline',
            }
            return employee, onboarding, None, None
        except Exception:
            db.session.rollback()
            raise

    @staticmethod
    def update_employee(workspace_id, actor_user_id, employee_id, data):
        employee = EmployeeService.get_employee(workspace_id, employee_id)
        if not employee:
            return None, 'Employee not found', 404

        if 'department_id' in data:
            dept = db.session.get(Department, data['department_id'])
            if not dept:
                return None, 'Department not found', 404

        if 'email' in data and data['email'] != employee.email:
            if Employee.query.filter_by(workspace_id=workspace_id, email=data['email']).first():
                return None, 'An employee with this email already exists in your workspace', 409
            if User.query.filter_by(email=data['email']).first():
                return None, 'This email is already associated with another user account', 409
            if employee.user:
                employee.user.email = data['email']

        for field in (
            'full_name',
            'email',
            'mobile_number',
            'date_of_birth',
            'gender',
            'address',
            'job_title',
            'department_id',
            'employee_type',
            'joining_date',
            'employment_status',
        ):
            if field in data:
                setattr(employee, field, data[field])

        if employee.user:
            if 'full_name' in data:
                employee.user.full_name = data['full_name']
            if 'mobile_number' in data:
                employee.user.mobile_number = data['mobile_number']

        employee.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action='EMPLOYEE_UPDATED',
            entity_type='Employee',
            entity_id=employee.id,
            user_id=actor_user_id,
            workspace_id=workspace_id,
            description=f'Updated employee record {employee.employee_code}',
        )
        db.session.commit()
        return employee, None, None

    @staticmethod
    def update_status(workspace_id, actor_user_id, employee_id, employment_status):
        employee = EmployeeService.get_employee(workspace_id, employee_id)
        if not employee:
            return None, 'Employee not found', 404

        employee.employment_status = employment_status
        employee.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action='EMPLOYEE_STATUS_CHANGED',
            entity_type='Employee',
            entity_id=employee.id,
            user_id=actor_user_id,
            workspace_id=workspace_id,
            description=f'Set employment status of {employee.employee_code} to {employment_status}',
        )
        db.session.commit()
        return employee, None, None

    @staticmethod
    def delete_employee(workspace_id, actor_user_id, employee_id):
        employee = EmployeeService.get_employee(workspace_id, employee_id)
        if not employee:
            return False, 'Employee not found', 404

        emp_code = employee.employee_code
        linked_user = employee.user
        AuditService.log(
            action='EMPLOYEE_DELETED',
            entity_type='Employee',
            entity_id=employee.id,
            user_id=actor_user_id,
            workspace_id=workspace_id,
            description=f'Deleted employee {emp_code} and linked login account',
        )
        db.session.delete(employee)
        if linked_user:
            db.session.delete(linked_user)
        db.session.commit()
        return True, None, None

    @staticmethod
    def list_employee_accounts(workspace_id):
        employees = (
            Employee.query.filter_by(workspace_id=workspace_id)
            .order_by(Employee.employee_code.asc())
            .all()
        )
        return [
            {
                'employee_id': emp.id,
                'employee_code': emp.employee_code,
                'full_name': emp.full_name,
                'login_email': emp.email,
                'user_id': emp.user_id,
                'account_active': bool(emp.user.is_active) if emp.user else False,
                'first_login_completed': bool(emp.user.first_login_completed) if emp.user else False,
                'must_change_password': bool(emp.user.must_change_password) if emp.user else False,
                'last_login_at': (
                    emp.user.last_login_at.isoformat()
                    if emp.user and emp.user.last_login_at
                    else None
                ),
                'password_reset_status': emp.user.password_reset_status if emp.user else 'NONE',
                'employment_status': emp.employment_status,
            }
            for emp in employees
        ]

    @staticmethod
    def toggle_employee_account_status(workspace_id, actor_user_id, target_user_id, is_active):
        employee = Employee.query.filter_by(
            workspace_id=workspace_id, user_id=target_user_id
        ).first()
        if not employee or not employee.user:
            return None, 'Employee account not found', 404

        employee.user.is_active = is_active
        employee.user.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action='EMPLOYEE_ACCOUNT_STATUS_CHANGED',
            entity_type='User',
            entity_id=employee.user.id,
            user_id=actor_user_id,
            workspace_id=workspace_id,
            description=f'{"Activated" if is_active else "Suspended"} login account for {employee.employee_code}',
        )
        db.session.commit()
        return employee.user, None, None

    @staticmethod
    def reset_employee_password_by_owner(workspace_id, actor_user_id, target_user_id):
        """Generate a new temporary password for an employee (never exposes old password)."""
        employee = Employee.query.filter_by(
            workspace_id=workspace_id, user_id=target_user_id
        ).first()
        if not employee or not employee.user:
            return None, 'Employee account not found', 404

        temp_password = generate_temp_password()
        ttl_hours = current_app.config.get('TEMP_PASSWORD_TTL_HOURS', 168)
        expires_at = datetime.now(timezone.utc) + timedelta(hours=ttl_hours)

        employee.user.set_password(temp_password)
        employee.user.must_change_password = True
        employee.user.temp_password_expires_at = expires_at
        employee.user.password_reset_status = 'PENDING'
        employee.user.updated_at = datetime.now(timezone.utc)

        AuditService.log(
            action='EMPLOYEE_PASSWORD_RESET_INITIATED',
            entity_type='User',
            entity_id=employee.user.id,
            user_id=actor_user_id,
            workspace_id=workspace_id,
            description=f'Workspace Owner initiated password reset for {employee.employee_code}',
        )
        db.session.commit()
        return {
            'employee_code': employee.employee_code,
            'login_email': employee.email,
            'temporary_password': temp_password,
            'expires_at': expires_at.isoformat(),
            'login_url': '/employee/login',
            'delivery_mode': 'development_inline',
        }, None, None

    @staticmethod
    def update_own_employee_profile(user, data):
        """Allow an employee to update only permitted personal fields."""
        employee = Employee.query.filter_by(user_id=user.id).first()
        if not employee:
            return None, 'Employee profile not found', 404

        for field in ('mobile_number', 'date_of_birth', 'gender', 'address'):
            if field in data:
                setattr(employee, field, data[field])

        if 'mobile_number' in data:
            user.mobile_number = data['mobile_number']

        employee.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action='EMPLOYEE_SELF_PROFILE_UPDATED',
            entity_type='Employee',
            entity_id=employee.id,
            user_id=user.id,
            workspace_id=employee.workspace_id,
            description=f'Employee {employee.employee_code} updated personal contact details',
        )
        db.session.commit()
        return employee, None, None
