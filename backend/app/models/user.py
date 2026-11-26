"""User database model."""
from datetime import datetime, timezone
from ..extensions import db, bcrypt

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')


class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    employees = db.relationship(
        'Employee',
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
        """Serialize user safely without password_hash."""
        return {
            'id': self.id,
            'full_name': self.full_name,
            'email': self.email,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f'<User {self.email}>'
