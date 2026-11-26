"""Authentication, portal login, password change, and password reset routes."""
from flask import Blueprint, current_app, g, jsonify, request
from flask_jwt_extended import create_access_token
from marshmallow import ValidationError
from ..schemas.auth_schema import (
    ChangePasswordSchema,
    EmployeeLoginSchema,
    ForgotPasswordSchema,
    ResetPasswordSchema,
    RoleLoginSchema,
)
from ..services.auth_service import AuthService
from ..utils.decorators import auth_required
from ..utils.errors import error_response, validation_error
from ..utils.rate_limiter import login_rate_limiter

auth_bp = Blueprint('auth', __name__)
role_login_schema = RoleLoginSchema()
employee_login_schema = EmployeeLoginSchema()
change_password_schema = ChangePasswordSchema()
forgot_password_schema = ForgotPasswordSchema()
reset_password_schema = ResetPasswordSchema()


def _check_rate_limit(portal_name):
    ip = request.remote_addr or 'unknown'
    max_req = current_app.config.get('LOGIN_RATE_LIMIT_MAX', 10)
    window = current_app.config.get('LOGIN_RATE_LIMIT_WINDOW', 60)
    return login_rate_limiter.allow(f'{portal_name}:{ip}', max_req, window)


def _issue_login_response(user, remember_me=False):
    expires_delta = (
        current_app.config.get('JWT_REMEMBER_TOKEN_EXPIRES')
        if remember_me
        else current_app.config.get('JWT_ACCESS_TOKEN_EXPIRES')
    )
    access_token = create_access_token(
        identity=str(user.id),
        additional_claims={
            'role': user.role,
            'workspace_id': user.workspace_id,
        },
        expires_delta=expires_delta,
    )
    return jsonify({
        'access_token': access_token,
        'user': user.to_dict(),
        'must_change_password': bool(user.must_change_password),
    }), 200


@auth_bp.route('/signup', methods=['POST'])
def blocked_public_signup():
    """Public signup for Admin or Employee accounts is disabled."""
    return error_response(
        'Direct signup is disabled. Companies must register via Workspace Registration (/workspace/signup).',
        403,
    )


@auth_bp.route('/admin/login', methods=['POST'])
def admin_login():
    """System Admin portal login endpoint."""
    if not _check_rate_limit('admin'):
        return error_response('Too many login attempts. Please wait and try again.', 429)

    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = role_login_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    user, err_msg, status_code, code = AuthService.authenticate_for_portal(
        data['email'], data['password'], expected_role='ADMIN'
    )
    if err_msg:
        return error_response(err_msg, status_code, fields={'code': code} if code else None)
    return _issue_login_response(user, data.get('remember_me', False))


@auth_bp.route('/workspace/login', methods=['POST'])
def workspace_login():
    """Workspace Owner portal login endpoint."""
    if not _check_rate_limit('workspace'):
        return error_response('Too many login attempts. Please wait and try again.', 429)

    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = role_login_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    user, err_msg, status_code, code = AuthService.authenticate_for_portal(
        data['email'], data['password'], expected_role='WORKSPACE_OWNER'
    )
    if err_msg:
        return error_response(err_msg, status_code, fields={'code': code} if code else None)
    return _issue_login_response(user, data.get('remember_me', False))


@auth_bp.route('/employee/login', methods=['POST'])
def employee_login():
    """Employee portal login endpoint supporting email or Employee ID."""
    if not _check_rate_limit('employee'):
        return error_response('Too many login attempts. Please wait and try again.', 429)

    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = employee_login_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    user, err_msg, status_code, code = AuthService.authenticate_for_portal(
        data['identifier'], data['password'], expected_role='EMPLOYEE'
    )
    if err_msg:
        return error_response(err_msg, status_code, fields={'code': code} if code else None)
    return _issue_login_response(user, data.get('remember_me', False))


@auth_bp.route('/me', methods=['GET'])
@auth_required
def me():
    """Return currently authenticated user profile and role context."""
    return jsonify(g.current_user.to_dict()), 200


@auth_bp.route('/change-password', methods=['POST'])
@auth_required
def change_password():
    """Change own password (used for first-login onboarding and profile password updates)."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = change_password_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    ok, err_msg, status_code = AuthService.change_password(
        g.current_user, data['current_password'], data['new_password']
    )
    if not ok:
        return error_response(err_msg, status_code)
    return jsonify({
        'message': 'Password updated successfully',
        'user': g.current_user.to_dict(),
    }), 200


@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    """Create a time-limited reset token without leaking account existence."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = forgot_password_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    raw_token = AuthService.request_password_reset(data['email'])
    payload = {
        'message': 'If an account matches this email, a password reset link has been generated.',
        'email_delivery_configured': False,
    }
    if raw_token and (current_app.debug or current_app.testing):
        payload['dev_reset_token'] = raw_token
        payload['dev_reset_url'] = f'/reset-password?token={raw_token}'
    return jsonify(payload), 200


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """Reset account password using a valid one-time token."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = reset_password_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    ok, err_msg, status_code = AuthService.reset_password(
        data['token'], data['new_password']
    )
    if not ok:
        return error_response(err_msg, status_code)
    return jsonify({'message': 'Password has been reset. You may now sign in.'}), 200
