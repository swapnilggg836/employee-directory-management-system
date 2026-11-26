"""Audit logging service for recording platform and workspace activity."""
from ..extensions import db
from ..models.audit_log import AuditLog


class AuditService:

    @staticmethod
    def log(action, entity_type, description, user_id=None, workspace_id=None,
            entity_id=None, commit=False):
        entry = AuditLog(
            user_id=user_id,
            workspace_id=workspace_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            description=description,
        )
        db.session.add(entry)
        if commit:
            db.session.commit()
        return entry
