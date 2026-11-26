"""Reusable authentication and authorization decorators."""
from functools import wraps
from flask import g
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from ..services.auth_service import AuthService
from .errors import error_response


def auth_required(fn):
    """Verify JWT token, load authenticated user onto flask.g, and inject nothing from request body."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        identity = get_jwt_identity()
        try:
            user_id = int(identity)
        except (TypeError, ValueError):
            return error_response('Invalid authentication token', 401)

        user = AuthService.get_user_by_id(user_id)
        if not user:
            return error_response('User account no longer exists', 401)

        g.current_user = user
        g.current_user_id = user.id
        return fn(*args, **kwargs)

    return wrapper
