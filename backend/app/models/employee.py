"""Employee database model with ownership, department relationship, and indexes."""
from datetime import datetime, timezone
from ..extensions import db

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')


class Employee(db.Model):
    __tablename__ = 'employees'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    user_id = db.Column(
        BigIntPK,
        db.ForeignKey('users.id', ondelete='CASCADE'),
        nullable=False,
    )
    department_id = db.Column(
        BigIntPK,
        db.ForeignKey('departments.id', ondelete='RESTRICT'),
        nullable=False,
    )
    name = db.Column(db.String(120), nullable=False, index=True)
    email = db.Column(db.String(150), nullable=False, index=True)
    job_title = db.Column(db.String(120), nullable=False)
    joining_date = db.Column(db.Date, nullable=False, index=True)
    is_active = db.Column(db.Boolean, default=True, nullable=False, index=True)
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
        db.UniqueConstraint('user_id', 'email', name='uq_employee_user_email'),
        db.Index('ix_employee_department_id', 'department_id'),
        db.Index('ix_employee_user_dept', 'user_id', 'department_id'),
        db.Index('ix_employee_user_active', 'user_id', 'is_active'),
    )

    user = db.relationship('User', back_populates='employees')
    department = db.relationship('Department', back_populates='employees')

    def to_dict(self):
        """Serialize employee details with nested department object."""
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'job_title': self.job_title,
            'department': {
                'id': self.department.id,
                'name': self.department.name,
            } if self.department else None,
            'joining_date': self.joining_date.isoformat() if self.joining_date else None,
            'is_active': bool(self.is_active),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f'<Employee {self.name}>'
