"""Employee model linked to both Organization workspace and User login account."""
from datetime import datetime, timezone
from ..extensions import db

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')


class Employee(db.Model):
    __tablename__ = 'employees'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    employee_code = db.Column(db.String(30), unique=True, nullable=False, index=True)
    user_id = db.Column(
        BigIntPK,
        db.ForeignKey('users.id', ondelete='CASCADE'),
        unique=True,
        nullable=False,
    )
    workspace_id = db.Column(
        BigIntPK,
        db.ForeignKey('organizations.id', ondelete='CASCADE'),
        nullable=False,
        index=True,
    )
    department_id = db.Column(
        BigIntPK,
        db.ForeignKey('departments.id', ondelete='RESTRICT'),
        nullable=False,
        index=True,
    )
    full_name = db.Column(db.String(120), nullable=False, index=True)
    email = db.Column(db.String(150), nullable=False, index=True)
    mobile_number = db.Column(db.String(30), nullable=False)
    date_of_birth = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(30), nullable=True)
    address = db.Column(db.String(255), nullable=True)
    job_title = db.Column(db.String(120), nullable=False)
    employee_type = db.Column(db.String(30), nullable=True, default='Full-Time')
    joining_date = db.Column(db.Date, nullable=False, index=True)
    employment_status = db.Column(db.String(30), nullable=False, default='ACTIVE', index=True)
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

    __table_args__ = (
        db.UniqueConstraint('workspace_id', 'email', name='uq_employee_workspace_email'),
        db.Index('ix_employee_ws_dept', 'workspace_id', 'department_id'),
        db.Index('ix_employee_ws_status', 'workspace_id', 'employment_status'),
    )

    user = db.relationship('User', back_populates='employee_profile')
    organization = db.relationship('Organization', back_populates='employees')
    department = db.relationship('Department', back_populates='employees')

    def to_dict(self):
        is_active = self.employment_status == 'ACTIVE'
        return {
            'id': self.id,
            'employee_code': self.employee_code,
            'user_id': self.user_id,
            'workspace_id': self.workspace_id,
            'company_name': self.organization.company_name if self.organization else None,
            'full_name': self.full_name,
            'name': self.full_name,
            'email': self.email,
            'mobile_number': self.mobile_number,
            'date_of_birth': self.date_of_birth.isoformat() if self.date_of_birth else None,
            'gender': self.gender,
            'address': self.address,
            'job_title': self.job_title,
            'employee_type': self.employee_type,
            'department': {
                'id': self.department.id,
                'name': self.department.name,
            } if self.department else None,
            'joining_date': self.joining_date.isoformat() if self.joining_date else None,
            'employment_status': self.employment_status,
            'is_active': is_active,
            'account_active': bool(self.user.is_active) if self.user else False,
            'first_login_completed': bool(self.user.first_login_completed) if self.user else False,
            'must_change_password': bool(self.user.must_change_password) if self.user else False,
            'last_login_at': (
                self.user.last_login_at.isoformat()
                if self.user and self.user.last_login_at
                else None
            ),
            'password_reset_status': self.user.password_reset_status if self.user else 'NONE',
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f'<Employee {self.employee_code} {self.full_name}>'
