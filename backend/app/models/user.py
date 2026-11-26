"""User model supporting ADMIN, WORKSPACE_OWNER, and EMPLOYEE roles."""
from datetime import datetime, timezone
from ..extensions import db, bcrypt

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')

VALID_ROLES = ('ADMIN', 'WORKSPACE_OWNER', 'EMPLOYEE')


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    mobile_number = db.Column(db.String(30), nullable=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(30), nullable=False, index=True)
    workspace_id = db.Column(
        BigIntPK,
        db.ForeignKey('organizations.id', ondelete='CASCADE'),
        nullable=True,
        index=True,
    )
    is_active = db.Column(db.Boolean, default=True, nullable=False, index=True)
    must_change_password = db.Column(db.Boolean, default=False, nullable=False)
    temp_password_expires_at = db.Column(db.DateTime, nullable=True)
    first_login_completed = db.Column(db.Boolean, default=False, nullable=False)
    last_login_at = db.Column(db.DateTime, nullable=True)
    password_reset_status = db.Column(db.String(30), default='NONE', nullable=False)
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

    organization = db.relationship('Organization', back_populates='users')
    employee_profile = db.relationship(
        'Employee',
        back_populates='user',
        uselist=False,
        cascade='all, delete-orphan',
        passive_deletes=True,
    )
    reset_tokens = db.relationship(
        'PasswordResetToken',
        back_populates='user',
        cascade='all, delete-orphan',
        passive_deletes=True,
        lazy='dynamic',
    )

    def set_password(self, password):
        """Hash and store password using Flask-Bcrypt."""
        self.password_hash = bcrypt.generate_password_hash(password).decode('utf-8')

    def check_password(self, password):
        """Verify plaintext password against stored bcrypt hash."""
        return bcrypt.check_password_hash(self.password_hash, password)

    def to_dict(self):
        """Serialize user safely without sensitive hashes or tokens."""
        return {
            'id': self.id,
            'full_name': self.full_name,
            'email': self.email,
            'mobile_number': self.mobile_number,
            'role': self.role,
            'workspace_id': self.workspace_id,
            'is_active': bool(self.is_active),
            'must_change_password': bool(self.must_change_password),
            'first_login_completed': bool(self.first_login_completed),
            'last_login_at': self.last_login_at.isoformat() if self.last_login_at else None,
            'password_reset_status': self.password_reset_status,
            'company_name': self.organization.company_name if self.organization else None,
            'workspace_status': self.organization.status if self.organization else None,
            'employee_code': self.employee_profile.employee_code if self.employee_profile else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f'<User {self.email} ({self.role})>'
