"""Organization (Company Workspace) model."""
from datetime import datetime, timezone
from ..extensions import db

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')


class Organization(db.Model):
    __tablename__ = 'organizations'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    company_name = db.Column(db.String(150), nullable=False, index=True)
    company_email = db.Column(db.String(150), unique=True, nullable=False)
    company_phone = db.Column(db.String(30), nullable=False)
    industry = db.Column(db.String(100), nullable=False)
    website = db.Column(db.String(255), nullable=True)
    address = db.Column(db.String(255), nullable=False)
    logo = db.Column(db.Text, nullable=True)
    status = db.Column(db.String(30), nullable=False, default='ACTIVE', index=True)
    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    users = db.relationship(
        'User',
        back_populates='organization',
        cascade='all, delete-orphan',
        passive_deletes=True,
        lazy='dynamic',
    )
    employees = db.relationship(
        'Employee',
        back_populates='organization',
        cascade='all, delete-orphan',
        passive_deletes=True,
        lazy='dynamic',
    )
    audit_logs = db.relationship(
        'AuditLog',
        back_populates='organization',
        cascade='all, delete-orphan',
        passive_deletes=True,
        lazy='dynamic',
    )

    def to_dict(self):
        return {
            'id': self.id,
            'company_name': self.company_name,
            'company_email': self.company_email,
            'company_phone': self.company_phone,
            'industry': self.industry,
            'website': self.website,
            'address': self.address,
            'logo': self.logo,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f'<Organization {self.company_name}>'
