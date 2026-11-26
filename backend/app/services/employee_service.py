"""Employee business logic service enforcing strict per-user data isolation."""
from datetime import datetime, timezone
from sqlalchemy import func, asc, desc
from ..models.employee import Employee
from ..models.department import Department
from ..extensions import db


class EmployeeService:

    @staticmethod
    def _base_query(user_id):
        """Return base employee query scoped strictly to the authenticated user."""
        return Employee.query.filter_by(user_id=user_id)

    @staticmethod
    def _apply_filters(query, search=None, department_id=None, status='all'):
        if search:
            term = f'%{search.lower()}%'
            query = query.filter(
                db.or_(
                    func.lower(Employee.name).like(term),
                    func.lower(Employee.email).like(term),
                )
            )
        if department_id is not None:
            query = query.filter_by(department_id=department_id)
        if status == 'active':
            query = query.filter_by(is_active=True)
        elif status == 'inactive':
            query = query.filter_by(is_active=False)
        return query

    @staticmethod
    def _apply_sort(query, sort_by='name', order='asc'):
        col = Employee.name if sort_by == 'name' else Employee.joining_date
        direction = asc(col) if order == 'asc' else desc(col)
        return query.order_by(direction, Employee.id.asc())

    @staticmethod
    def list_employees(user_id, search=None, department_id=None, status='all',
                       sort_by='name', order='asc', page=1, per_page=10):
        """List paginated employees owned by user_id."""
        query = EmployeeService._base_query(user_id)
        query = EmployeeService._apply_filters(query, search, department_id, status)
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
    def get_all_for_export(user_id, search=None, department_id=None, status='all',
                           sort_by='name', order='asc'):
        """Return all matching employees owned by user_id for CSV export."""
        query = EmployeeService._base_query(user_id)
        query = EmployeeService._apply_filters(query, search, department_id, status)
        query = EmployeeService._apply_sort(query, sort_by, order)
        return query.all()

    @staticmethod
    def get_employee(user_id, employee_id):
        """Return employee only if owned by user_id, else None."""
        return Employee.query.filter_by(id=employee_id, user_id=user_id).first()

    @staticmethod
    def create_employee(user_id, data):
        """Create a new employee under user_id after validating department and uniqueness."""
        dept = db.session.get(Department, data['department_id'])
        if not dept:
            return None, 'Department not found', 404

        existing = Employee.query.filter_by(user_id=user_id, email=data['email']).first()
        if existing:
            return None, 'An employee with this email already exists in your directory', 409

        employee = Employee(
            user_id=user_id,
            department_id=data['department_id'],
            name=data['name'],
            email=data['email'],
            job_title=data['job_title'],
            joining_date=data['joining_date'],
            is_active=data.get('is_active', True),
        )
        db.session.add(employee)
        db.session.commit()
        return employee, None, None

    @staticmethod
    def update_employee(user_id, employee_id, data):
        """Update an existing employee owned by user_id."""
        employee = EmployeeService.get_employee(user_id, employee_id)
        if not employee:
            return None, 'Employee not found', 404

        if 'department_id' in data:
            dept = db.session.get(Department, data['department_id'])
            if not dept:
                return None, 'Department not found', 404

        if 'email' in data and data['email'] != employee.email:
            existing = Employee.query.filter_by(user_id=user_id, email=data['email']).first()
            if existing:
                return None, 'An employee with this email already exists in your directory', 409

        for field in ('name', 'email', 'job_title', 'department_id', 'joining_date', 'is_active'):
            if field in data:
                setattr(employee, field, data[field])

        employee.updated_at = datetime.now(timezone.utc)
        db.session.commit()
        return employee, None, None

    @staticmethod
    def update_status(user_id, employee_id, is_active):
        """Activate or deactivate an employee owned by user_id."""
        employee = EmployeeService.get_employee(user_id, employee_id)
        if not employee:
            return None, 'Employee not found', 404

        employee.is_active = is_active
        employee.updated_at = datetime.now(timezone.utc)
        db.session.commit()
        return employee, None, None

    @staticmethod
    def delete_employee(user_id, employee_id):
        """Delete an employee owned by user_id."""
        employee = EmployeeService.get_employee(user_id, employee_id)
        if not employee:
            return False, 'Employee not found', 404

        db.session.delete(employee)
        db.session.commit()
        return True, None, None
