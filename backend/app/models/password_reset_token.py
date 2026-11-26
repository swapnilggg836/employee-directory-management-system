"""Password reset token model storing SHA-256 token hashes with expiry."""
from datetime import datetime, timezone
from ..extensions import db

BigIntPK = db.BigInteger().with_variant(db.Integer, 'sqlite')


class PasswordResetToken(db.Model):
    __tablename__ = 'password_reset_tokens'

    id = db.Column(BigIntPK, primary_key=True, autoincrement=True)
    user_id = db.Column(
        BigIntPK,
        db.ForeignKey('users.id', ondelete='CASCADE'),
        nullable=False,
        index=True,
    )
    token_hash = db.Column(db.String(255), unique=True, nullable=False, index=True)
    expires_at = db.Column(db.DateTime, nullable=False)
    used_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = db.relationship('User', back_populates='reset_tokens')
