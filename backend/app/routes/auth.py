"""Authentication API routes."""
from flask import Blueprint, current_app, g, jsonify, request
from flask_jwt_extended import create_access_token
from marshmallow import ValidationError
from ..schemas.auth_schema import SignupSchema, SigninSchema
from ..services.auth_service import AuthService
from ..utils.decorators import auth_required
from ..utils.errors import error_response, validation_error

auth_bp = Blueprint('auth', __name__)
signup_schema = SignupSchema()
signin_schema = SigninSchema()


@auth_bp.route('/signup', methods=['POST'])
def signup():
    """Register a new user account."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = signup_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    if AuthService.get_user_by_email(data['email']):
        return error_response('An account with this email already exists', 409)

    user = AuthService.create_user(
        full_name=data['full_name'],
        email=data['email'],
        password=data['password'],
    )
    return jsonify({
        'message': 'Account created successfully',
        'user': user.to_dict(),
    }), 201


@auth_bp.route('/signin', methods=['POST'])
def signin():
    """Authenticate user credentials and issue JWT access token."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = signin_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    user = AuthService.authenticate(data['email'], data['password'])
    if not user:
        return error_response('Invalid email or password', 401)

    expires_delta = (
        current_app.config.get('JWT_REMEMBER_TOKEN_EXPIRES')
        if data.get('remember_me')
        else current_app.config.get('JWT_ACCESS_TOKEN_EXPIRES')
    )
    access_token = create_access_token(
        identity=str(user.id),
        expires_delta=expires_delta,
    )
    return jsonify({
        'access_token': access_token,
        'user': {
            'id': user.id,
            'full_name': user.full_name,
            'email': user.email,
        },
    }), 200


@auth_bp.route('/me', methods=['GET'])
@auth_required
def me():
    """Return currently authenticated user profile."""
    return jsonify(g.current_user.to_dict()), 200
