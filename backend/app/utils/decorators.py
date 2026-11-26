"""Role-based access control and workspace isolation decorators."""
from functools import wraps
from flask import g
from flask_jwt_extended import get_jwt, get_jwt_identity, verify_jwt_in_request
from ..services.auth_service import AuthService
from .errors import error_response


def role_required(*allowed_roles, allow_password_change=False):
    """
    Verify JWT, ensure user exists and is active, enforce workspace status for
    non-admins, enforce role membership, and block forced-password-change accounts
    from accessing regular endpoints until password is updated.
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            identity = get_jwt_identity()
            claims = get_jwt()

            try:
                user_id = int(identity)
            except (TypeError, ValueError):
                return error_response('Invalid authentication token', 401)

            user = AuthService.get_user_by_id(user_id)
            if not user:
                return error_response('User account no longer exists', 401)

            token_role = claims.get('role')
            if token_role and token_role != user.role:
                return error_response('Session role mismatch. Please sign in again.', 401)

            if not user.is_active:
                return error_response(
                    'Your account has been suspended. Please contact support or your workspace administrator.',
                    403,
                    fields={'code': 'ACCOUNT_SUSPENDED'},
                )

            if user.role != 'ADMIN':
                if not user.organization:
                    return error_response('Associated workspace was not found', 403)
                if user.organization.status == 'SUSPENDED':
                    return error_response(
                        'Your company workspace is currently suspended.',
                        403,
                        fields={'code': 'WORKSPACE_SUSPENDED'},
                    )
                if user.organization.status == 'PENDING_APPROVAL':
                    return error_response(
                        'Your company workspace is pending administrator approval.',
                        403,
                        fields={'code': 'WORKSPACE_PENDING'},
                    )

            if allowed_roles and user.role not in allowed_roles:
                return error_response(
                    'You do not have permission to access this resource.',
                    403,
                    fields={'code': 'FORBIDDEN_ROLE'},
                )

            if user.must_change_password and not allow_password_change:
                return error_response(
                    'You must change your temporary password before continuing.',
                    403,
                    fields={'code': 'MUST_CHANGE_PASSWORD'},
                )

            g.current_user = user
            g.current_user_id = user.id
            g.current_role = user.role
            g.current_workspace_id = user.workspace_id
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def auth_required(fn):
    """Verify authenticated user across any valid role."""
    return role_required(allow_password_change=True)(fn)
