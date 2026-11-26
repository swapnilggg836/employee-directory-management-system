"""Authentication, portal-role verification, password change, and reset service."""
import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from flask import current_app
from ..extensions import db
from ..models.employee import Employee
from ..models.password_reset_token import PasswordResetToken
from ..models.user import User
from .audit_service import AuditService


def _ensure_utc(dt):
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt


def _hash_token(raw_token):
    return hashlib.sha256(raw_token.encode('utf-8')).hexdigest()


def generate_temp_password(length=12):
    """Generate a cryptographically random temporary password meeting complexity rules."""
    letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz'
    digits = '23456789'
    symbols = '@#$%!'
    all_chars = letters + digits + symbols
    chars = [
        secrets.choice('ABCDEFGHJKLMNPQRSTUVWXYZ'),
        secrets.choice('abcdefghjkmnpqrstuvwxyz'),
        secrets.choice(digits),
        secrets.choice(symbols),
    ] + [secrets.choice(all_chars) for _ in range(max(4, length - 4))]
    secrets.SystemRandom().shuffle(chars)
    return ''.join(chars)


class AuthService:

    @staticmethod
    def get_user_by_id(user_id):
        return db.session.get(User, user_id)

    @staticmethod
    def get_user_by_email(email):
        return User.query.filter_by(email=email.strip().lower()).first()

    @staticmethod
    def create_admin(full_name, email, password, actor_user_id=None):
        """Create a System Admin account (CLI or authorized admin action only)."""
        normalized_email = email.strip().lower()
        if AuthService.get_user_by_email(normalized_email):
            return None, 'An account with this email already exists', 409

        user = User(
            full_name=full_name.strip(),
            email=normalized_email,
            role='ADMIN',
            workspace_id=None,
            is_active=True,
            must_change_password=False,
            first_login_completed=True,
        )
        user.set_password(password)
        db.session.add(user)
        db.session.flush()
        AuditService.log(
            action='ADMIN_CREATED',
            entity_type='User',
            entity_id=user.id,
            user_id=actor_user_id or user.id,
            description=f'System Admin account created for {normalized_email}',
        )
        db.session.commit()
        return user, None, None

    @staticmethod
    def authenticate_for_portal(identifier, password, expected_role):
        """Authenticate against unified users table while enforcing portal role & account status."""
        raw_id = (identifier or '').strip()
        user = None

        if expected_role == 'EMPLOYEE':
            user = User.query.filter_by(email=raw_id.lower()).first()
            if not user:
                emp = Employee.query.filter_by(employee_code=raw_id.upper()).first()
                if emp:
                    user = emp.user
        else:
            user = User.query.filter_by(email=raw_id.lower()).first()

        if not user or not user.check_password(password):
            return None, 'Invalid credentials', 401, None

        if user.role != expected_role:
            portal_names = {
                'ADMIN': 'System Admin Login (/admin/login)',
                'WORKSPACE_OWNER': 'Workspace Owner Login (/workspace/login)',
                'EMPLOYEE': 'Employee Login (/employee/login)',
            }
            return (
                None,
                f'This account cannot sign in here. Please use the {portal_names.get(user.role, "correct")} portal.',
                403,
                'WRONG_PORTAL',
            )

        if not user.is_active:
            return (
                None,
                'Your account is suspended. Please contact your administrator.',
                403,
                'ACCOUNT_SUSPENDED',
            )

        if user.role != 'ADMIN':
            if not user.organization:
                return None, 'Associated company workspace not found', 403, None
            if user.organization.status == 'SUSPENDED':
                return (
                    None,
                    'Your company workspace has been suspended by the platform administrator.',
                    403,
                    'WORKSPACE_SUSPENDED',
                )
            if user.organization.status == 'PENDING_APPROVAL':
                return (
                    None,
                    'Your company workspace is awaiting platform administrator approval.',
                    403,
                    'WORKSPACE_PENDING',
                )

        if user.must_change_password and user.temp_password_expires_at:
            if _ensure_utc(user.temp_password_expires_at) < datetime.now(timezone.utc):
                return (
                    None,
                    'Your temporary password has expired. Ask your Workspace Owner to reset it.',
                    401,
                    'TEMP_PASSWORD_EXPIRED',
                )

        user.last_login_at = datetime.now(timezone.utc)
        db.session.commit()
        return user, None, 200, None

    @staticmethod
    def change_password(user, current_password, new_password):
        """Change user password and clear mandatory temporary-password flag."""
        if not user.check_password(current_password):
            return False, 'Current password is incorrect', 401

        user.set_password(new_password)
        user.must_change_password = False
        user.first_login_completed = True
        user.temp_password_expires_at = None
        user.password_reset_status = 'COMPLETED'
        user.updated_at = datetime.now(timezone.utc)
        AuditService.log(
            action='PASSWORD_CHANGED',
            entity_type='User',
            entity_id=user.id,
            user_id=user.id,
            workspace_id=user.workspace_id,
            description=f'{user.email} updated their account password',
        )
        db.session.commit()
        return True, None, 200

    @staticmethod
    def request_password_reset(email):
        """
        Create a hashed single-use password reset token.
        In development (no SMTP configured), returns the reset token for local testing
        while never pretending an external email was sent.
        """
        user = AuthService.get_user_by_email(email)
        if not user:
            return None

        raw_token = secrets.token_urlsafe(32)
        ttl_minutes = current_app.config.get('RESET_TOKEN_TTL_MINUTES', 30)
        expires_at = datetime.now(timezone.utc) + timedelta(minutes=ttl_minutes)

        token_record = PasswordResetToken(
            user_id=user.id,
            token_hash=_hash_token(raw_token),
            expires_at=expires_at,
        )
        user.password_reset_status = 'PENDING'
        db.session.add(token_record)
        AuditService.log(
            action='PASSWORD_RESET_REQUESTED',
            entity_type='User',
            entity_id=user.id,
            user_id=user.id,
            workspace_id=user.workspace_id,
            description=f'Password reset requested for {user.email}',
        )
        db.session.commit()
        return raw_token

    @staticmethod
    def reset_password(raw_token, new_password):
        """Validate reset token hash + expiration, set new password, and mark token used."""
        token_hash = _hash_token(raw_token.strip())
        record = PasswordResetToken.query.filter_by(token_hash=token_hash).first()

        if not record or record.used_at is not None:
            return False, 'Invalid or already used password reset token', 400

        if _ensure_utc(record.expires_at) < datetime.now(timezone.utc):
            return False, 'Password reset token has expired', 400

        user = db.session.get(User, record.user_id)
        if not user:
            return False, 'Account not found', 404

        now = datetime.now(timezone.utc)
        user.set_password(new_password)
        user.must_change_password = False
        user.first_login_completed = True
        user.temp_password_expires_at = None
        user.password_reset_status = 'COMPLETED'
        user.updated_at = now
        record.used_at = now

        AuditService.log(
            action='PASSWORD_RESET_COMPLETED',
            entity_type='User',
            entity_id=user.id,
            user_id=user.id,
            workspace_id=user.workspace_id,
            description=f'Password reset completed for {user.email}',
        )
        db.session.commit()
        return True, None, 200
