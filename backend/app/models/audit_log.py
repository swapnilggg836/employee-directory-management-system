"""Audit log model tracking platform, workspace, and account events."""
from datetime import datetime, timezone
from ..extensions import db

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')


class AuditLog(db.Model):
    __tablename__ = 'audit_logs'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    user_id = db.Column(
        BigIntPK,
        db.ForeignKey('users.id', ondelete='SET NULL'),
        nullable=True,
        index=True,
    )
    workspace_id = db.Column(
        BigIntPK,
        db.ForeignKey('organizations.id', ondelete='CASCADE'),
        nullable=True,
        index=True,
    )
    action = db.Column(db.String(100), nullable=False, index=True)
    entity_type = db.Column(db.String(60), nullable=False)
    entity_id = db.Column(BigIntPK, nullable=True)
    description = db.Column(db.String(500), nullable=False)
    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )

    actor = db.relationship('User', foreign_keys=[user_id])
    organization = db.relationship('Organization', back_populates='audit_logs')

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'actor_name': self.actor.full_name if self.actor else 'System',
            'actor_email': self.actor.email if self.actor else None,
            'actor_role': self.actor.role if self.actor else None,
            'workspace_id': self.workspace_id,
            'company_name': self.organization.company_name if self.organization else None,
            'action': self.action,
            'entity_type': self.entity_type,
            'entity_id': self.entity_id,
            'description': self.description,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
