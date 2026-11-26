"""Authentication, password reset, and contact validation schemas."""
import re
from marshmallow import Schema, fields, pre_load, validates, validates_schema, ValidationError


def validate_password_complexity(value):
    if not value or len(value) < 8:
        raise ValidationError('Password must contain at least 8 characters')
    if not re.search(r'[a-zA-Z]', value):
        raise ValidationError('Password must contain at least one letter')
    if not re.search(r'[0-9]', value):
        raise ValidationError('Password must contain at least one number')


class RoleLoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True)
    remember_me = fields.Bool(load_default=False)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        if isinstance(data, dict):
            cleaned = dict(data)
            if isinstance(cleaned.get('email'), str):
                cleaned['email'] = cleaned['email'].strip().lower()
            return cleaned
        return data

    @validates('password')
    def validate_password_non_empty(self, value):
        if not value:
            raise ValidationError('Password is required')


class EmployeeLoginSchema(Schema):
    identifier = fields.Str(required=True)
    password = fields.Str(required=True)
    remember_me = fields.Bool(load_default=False)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        if isinstance(data, dict):
            cleaned = dict(data)
            # Support either 'identifier' or legacy 'email' key cleanly
            raw_id = cleaned.get('identifier') or cleaned.get('email')
            if isinstance(raw_id, str):
                cleaned['identifier'] = raw_id.strip()
            cleaned.pop('email', None)
            return cleaned
        return data

    @validates('identifier')
    def validate_identifier(self, value):
        if not value or len(value.strip()) < 3:
            raise ValidationError('Registered email or Employee ID is required')

    @validates('password')
    def validate_password_non_empty(self, value):
        if not value:
            raise ValidationError('Password is required')


class ChangePasswordSchema(Schema):
    current_password = fields.Str(required=True)
    new_password = fields.Str(required=True)
    confirm_password = fields.Str(required=True)

    @validates('current_password')
    def validate_current(self, value):
        if not value:
            raise ValidationError('Current password is required')

    @validates('new_password')
    def validate_new(self, value):
        validate_password_complexity(value)

    @validates_schema
    def validate_match(self, data, **kwargs):
        new_pw = data.get('new_password')
        confirm = data.get('confirm_password')
        if new_pw is not None and confirm is not None and new_pw != confirm:
            raise ValidationError('Passwords do not match', field_name='confirm_password')
        if data.get('current_password') and new_pw and data['current_password'] == new_pw:
            raise ValidationError(
                'New password must be different from your current password',
                field_name='new_password',
            )


class ForgotPasswordSchema(Schema):
    email = fields.Email(required=True)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        if isinstance(data, dict) and isinstance(data.get('email'), str):
            return {**data, 'email': data['email'].strip().lower()}
        return data


class ResetPasswordSchema(Schema):
    token = fields.Str(required=True)
    new_password = fields.Str(required=True)
    confirm_password = fields.Str(required=True)

    @validates('token')
    def validate_token(self, value):
        if not value or len(value.strip()) < 16:
            raise ValidationError('Valid reset token is required')

    @validates('new_password')
    def validate_new(self, value):
        validate_password_complexity(value)

    @validates_schema
    def validate_match(self, data, **kwargs):
        if data.get('new_password') != data.get('confirm_password'):
            raise ValidationError('Passwords do not match', field_name='confirm_password')
