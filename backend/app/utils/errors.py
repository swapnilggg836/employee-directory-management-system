"""Standardized API error responses and global error handler registration."""
from flask import jsonify
from marshmallow import ValidationError
from sqlalchemy.exc import IntegrityError, OperationalError
from werkzeug.exceptions import HTTPException


def format_marshmallow_errors(messages):
    """Convert Marshmallow error dict values to clean user-friendly strings."""
    formatted = {}
    if isinstance(messages, dict):
        for field, err in messages.items():
            if isinstance(err, list):
                formatted[field] = str(err[0]) if err else 'Invalid value'
            elif isinstance(err, dict):
                formatted[field] = format_marshmallow_errors(err)
            else:
                formatted[field] = str(err)
    return formatted


def error_response(message, status_code, fields=None):
    """Build a standardized JSON error response."""
    body = {'error': message}
    if fields:
        body['fields'] = fields
    return jsonify(body), status_code


def validation_error(errors_dict):
    """Build a standardized 422 validation error response."""
    return error_response('Validation failed', 422, format_marshmallow_errors(errors_dict))


def register_error_handlers(app, db, jwt):
    """Register global HTTP, database, validation, and JWT error handlers."""

    @app.errorhandler(ValidationError)
    def handle_validation_error(err):
        return validation_error(err.messages)

    @app.errorhandler(IntegrityError)
    def handle_integrity_error(_err):
        db.session.rollback()
        return error_response('Resource already exists or violates a constraint', 409)

    @app.errorhandler(OperationalError)
    def handle_db_operational_error(_err):
        db.session.rollback()
        return error_response('Database service is temporarily unavailable', 503)

    @app.errorhandler(HTTPException)
    def handle_http_exception(err):
        if err.code == 400:
            return error_response(err.description or 'Bad request', 400)
        if err.code == 401:
            return error_response('Unauthorized', 401)
        if err.code == 404:
            return error_response('Resource not found', 404)
        if err.code == 405:
            return error_response('Method not allowed', 405)
        if err.code == 409:
            return error_response(err.description or 'Duplicate resource', 409)
        if err.code == 422:
            return error_response(err.description or 'Validation failed', 422)
        return error_response(err.description or 'Request failed', err.code or 500)

    @app.errorhandler(Exception)
    def handle_unexpected_error(_err):
        db.session.rollback()
        return error_response('Internal server error', 500)

    @jwt.expired_token_loader
    def expired_token_callback(_jwt_header, _jwt_payload):
        return error_response('Token has expired', 401)

    @jwt.invalid_token_loader
    def invalid_token_callback(_error):
        return error_response('Invalid authentication token', 401)

    @jwt.unauthorized_loader
    def missing_token_callback(_error):
        return error_response('Authorization token is required', 401)

    @jwt.revoked_token_loader
    def revoked_token_callback(_jwt_header, _jwt_payload):
        return error_response('Token has been revoked', 401)
