"""System Admin platform management service."""
from datetime import datetime, timezone
from flask import current_app
from sqlalchemy import func
from ..extensions import db
from ..models.audit_log import AuditLog
from ..models.department import Department
from ..models.employee import Employee
from ..models.organization import Organization
from ..models.user import User
from .audit_service import AuditService


class AdminService:

    @staticmethod
    def get_platform_stats():
        total_workspaces = Organization.query.count()
        active_workspaces = Organization.query.filter_by(status='ACTIVE').count()
        suspended_workspaces = Organization.query.filter_by(status='SUSPENDED').count()
        pending_workspaces = Organization.query.filter_by(status='PENDING_APPROVAL').count()
        total_owners = User.query.filter_by(role='WORKSPACE_OWNER').count()
        total_employees = Employee.query.count()
        total_users = User.query.count()
        total_departments = Department.query.count()
        return {
            'total_workspaces': total_workspaces,
            'active_workspaces': active_workspaces,
            'suspended_workspaces': suspended_workspaces,
            'pending_workspaces': pending_workspaces,
            'total_workspace_owners': total_owners,
            'total_employees': total_employees,
            'total_registered_users': total_users,
            'total_departments': total_departments,
        }

    @staticmethod
    def list_workspaces(search=None, status=None, page=1, per_page=10):
        query = Organization.query
        if search:
            term = f'%{search.lower()}%'
            query = query.filter(
                db.or_(
                    func.lower(Organization.company_name).like(term),
                    func.lower(Organization.company_email).like(term),
                    func.lower(Organization.industry).like(term),
                )
            )
        if status and status != 'ALL':
            query = query.filter_by(status=status)

        pagination = query.order_by(Organization.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        items = []
        for org in pagination.items:
            owner = User.query.filter_by(workspace_id=org.id, role='WORKSPACE_OWNER').first()
            emp_count = Employee.query.filter_by(workspace_id=org.id).count()
            data = org.to_dict()
            data['employee_count'] = emp_count
            data['owner'] = owner.to_dict() if owner else None
            items.append(data)

        return {
            'items': items,
            'page': pagination.page,
            'per_page': pagination.per_page,
            'total': pagination.total,
            'total_pages': pagination.pages,
        }

    @staticmethod
    def get_workspace_details(workspace_id):
        org = db.session.get(Organization, workspace_id)
        if not org:
            return None
        owner = User.query.filter_by(workspace_id=org.id, role='WORKSPACE_OWNER').first()
        emp_count = Employee.query.filter_by(workspace_id=org.id).count()
        active_emp_count = Employee.query.filter_by(
            workspace_id=org.id, employment_status='ACTIVE'
        ).count()
        logs = (
            AuditLog.query.filter_by(workspace_id=org.id)
            .order_by(AuditLog.created_at.desc())
            .limit(10)
            .all()
        )
        data = org.to_dict()
        data['owner'] = owner.to_dict() if owner else None
        data['employee_count'] = emp_count
        data['active_employee_count'] = active_emp_count
        data['recent_logs'] = [l.to_dict() for l in logs]
        return data

    @staticmethod
    def update_workspace_status(workspace_id, actor_user_id, new_status):
        org = db.session.get(Organization, workspace_id)
        if not org:
            return None, 'Workspace not found', 404

        old_status = org.status
        org.status = new_status
        org.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action=f'WORKSPACE_{new_status}',
            entity_type='Organization',
            entity_id=org.id,
            user_id=actor_user_id,
            workspace_id=org.id,
            description=f'Admin changed workspace "{org.company_name}" status from {old_status} to {new_status}',
        )
        db.session.commit()
        return org, None, None

    @staticmethod
    def list_workspace_owners(search=None, status=None, page=1, per_page=10):
        query = User.query.filter_by(role='WORKSPACE_OWNER')
        if search:
            term = f'%{search.lower()}%'
            query = query.filter(
                db.or_(
                    func.lower(User.full_name).like(term),
                    func.lower(User.email).like(term),
                )
            )
        if status == 'active':
            query = query.filter_by(is_active=True)
        elif status == 'suspended':
            query = query.filter_by(is_active=False)

        pagination = query.order_by(User.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        items = []
        for owner in pagination.items:
            row = owner.to_dict()
            row['organization'] = owner.organization.to_dict() if owner.organization else None
            row['employee_count'] = (
                Employee.query.filter_by(workspace_id=owner.workspace_id).count()
                if owner.workspace_id
                else 0
            )
            items.append(row)
        return {
            'items': items,
            'page': pagination.page,
            'per_page': pagination.per_page,
            'total': pagination.total,
            'total_pages': pagination.pages,
        }

    @staticmethod
    def update_user_account_status(target_user_id, actor_user_id, is_active):
        target = db.session.get(User, target_user_id)
        if not target:
            return None, 'User not found', 404
        if target.id == actor_user_id:
            return None, 'You cannot suspend your own System Admin account', 400

        target.is_active = is_active
        target.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action='USER_ACCOUNT_STATUS_CHANGED',
            entity_type='User',
            entity_id=target.id,
            user_id=actor_user_id,
            workspace_id=target.workspace_id,
            description=f'Admin {"activated" if is_active else "suspended"} account {target.email} ({target.role})',
        )
        db.session.commit()
        return target, None, None

    @staticmethod
    def list_platform_employees(search=None, workspace_id=None, department_id=None,
                                page=1, per_page=10):
        query = Employee.query
        if search:
            term = f'%{search.lower()}%'
            query = query.filter(
                db.or_(
                    func.lower(Employee.full_name).like(term),
                    func.lower(Employee.email).like(term),
                    func.lower(Employee.employee_code).like(term),
                )
            )
        if workspace_id:
            query = query.filter_by(workspace_id=workspace_id)
        if department_id:
            query = query.filter_by(department_id=department_id)

        pagination = query.order_by(Employee.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        return {
            'items': [e.to_dict() for e in pagination.items],
            'page': pagination.page,
            'per_page': pagination.per_page,
            'total': pagination.total,
            'total_pages': pagination.pages,
        }

    @staticmethod
    def create_department(actor_user_id, name, description=None):
        if Department.query.filter(func.lower(Department.name) == name.lower()).first():
            return None, 'A department with this name already exists', 409

        dept = Department(name=name, description=description)
        db.session.add(dept)
        db.session.flush()
        AuditService.log(
            action='DEPARTMENT_CREATED',
            entity_type='Department',
            entity_id=dept.id,
            user_id=actor_user_id,
            description=f'Admin created department "{dept.name}"',
        )
        db.session.commit()
        return dept, None, None

    @staticmethod
    def update_department(actor_user_id, dept_id, name, description=None):
        dept = db.session.get(Department, dept_id)
        if not dept:
            return None, 'Department not found', 404

        existing = Department.query.filter(
            func.lower(Department.name) == name.lower(),
            Department.id != dept_id,
        ).first()
        if existing:
            return None, 'A department with this name already exists', 409

        dept.name = name
        dept.description = description
        AuditService.log(
            action='DEPARTMENT_UPDATED',
            entity_type='Department',
            entity_id=dept.id,
            user_id=actor_user_id,
            description=f'Admin updated department "{dept.name}"',
        )
        db.session.commit()
        return dept, None, None

    @staticmethod
    def delete_department(actor_user_id, dept_id):
        dept = db.session.get(Department, dept_id)
        if not dept:
            return False, 'Department not found', 404

        assigned_count = Employee.query.filter_by(department_id=dept_id).count()
        if assigned_count > 0:
            return (
                False,
                f'Cannot delete department "{dept.name}" because {assigned_count} employee(s) are assigned to it.',
                409,
            )

        dept_name = dept.name
        AuditService.log(
            action='DEPARTMENT_DELETED',
            entity_type='Department',
            entity_id=dept.id,
            user_id=actor_user_id,
            description=f'Admin deleted department "{dept_name}"',
        )
        db.session.delete(dept)
        db.session.commit()
        return True, None, None

    @staticmethod
    def list_audit_logs(workspace_id=None, action=None, page=1, per_page=20):
        query = AuditLog.query
        if workspace_id:
            query = query.filter_by(workspace_id=workspace_id)
        if action:
            query = query.filter_by(action=action)
        pagination = query.order_by(AuditLog.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )
        return {
            'items': [l.to_dict() for l in pagination.items],
            'page': pagination.page,
            'per_page': pagination.per_page,
            'total': pagination.total,
            'total_pages': pagination.pages,
        }

    @staticmethod
    def get_settings():
        return {
            'workspace_approval_policy': current_app.config.get(
                'WORKSPACE_APPROVAL_POLICY', 'ACTIVE'
            ),
            'temp_password_ttl_hours': current_app.config.get('TEMP_PASSWORD_TTL_HOURS', 168),
            'reset_token_ttl_minutes': current_app.config.get('RESET_TOKEN_TTL_MINUTES', 30),
            'login_rate_limit_max': current_app.config.get('LOGIN_RATE_LIMIT_MAX', 10),
        }
