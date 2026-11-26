"""Workspace registration, settings, and owner profile service."""
from datetime import datetime, timezone
from flask import current_app
from ..extensions import db
from ..models.organization import Organization
from ..models.user import User
from .audit_service import AuditService


class WorkspaceService:

    @staticmethod
    def register_workspace(data):
        """Atomically create Organization + WORKSPACE_OWNER user in one transaction."""
        if Organization.query.filter_by(company_email=data['company_email']).first():
            return None, None, 'A company with this email is already registered', 409

        if User.query.filter_by(email=data['owner_email']).first():
            return None, None, 'An account with this owner email already exists', 409

        policy = current_app.config.get('WORKSPACE_APPROVAL_POLICY', 'ACTIVE')
        initial_status = 'PENDING_APPROVAL' if policy == 'PENDING_APPROVAL' else 'ACTIVE'

        try:
            org = Organization(
                company_name=data['company_name'],
                company_email=data['company_email'],
                company_phone=data['company_phone'],
                industry=data['industry'],
                website=data.get('website'),
                address=data['address'],
                logo=data.get('logo'),
                status=initial_status,
            )
            db.session.add(org)
            db.session.flush()

            owner = User(
                full_name=data['owner_full_name'],
                email=data['owner_email'],
                mobile_number=data['owner_mobile'],
                role='WORKSPACE_OWNER',
                workspace_id=org.id,
                is_active=True,
                must_change_password=False,
                first_login_completed=True,
            )
            owner.set_password(data['password'])
            db.session.add(owner)
            db.session.flush()

            AuditService.log(
                action='WORKSPACE_REGISTERED',
                entity_type='Organization',
                entity_id=org.id,
                user_id=owner.id,
                workspace_id=org.id,
                description=f'Workspace "{org.company_name}" registered by {owner.email} ({initial_status})',
            )
            db.session.commit()
            return org, owner, None, None
        except Exception:
            db.session.rollback()
            raise

    @staticmethod
    def get_workspace(workspace_id):
        return db.session.get(Organization, workspace_id)

    @staticmethod
    def update_workspace_settings(workspace_id, actor_user_id, data):
        org = db.session.get(Organization, workspace_id)
        if not org:
            return None, 'Workspace not found', 404

        for field in ('company_name', 'company_phone', 'industry', 'website', 'address', 'logo'):
            if field in data:
                setattr(org, field, data[field])

        org.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action='WORKSPACE_SETTINGS_UPDATED',
            entity_type='Organization',
            entity_id=org.id,
            user_id=actor_user_id,
            workspace_id=org.id,
            description=f'Workspace settings updated for "{org.company_name}"',
        )
        db.session.commit()
        return org, None, None

    @staticmethod
    def update_owner_profile(user, data):
        for field in ('full_name', 'mobile_number'):
            if field in data:
                setattr(user, field, data[field])

        user.updated_at = datetime.now(timezone.utc)
        db.session.commit()
        return user
