"""Authentication request validation schemas."""
import re
from marshmallow import Schema, fields, pre_load, validates, validates_schema, ValidationError


class SignupSchema(Schema):
    full_name = fields.Str(required=True)
    email = fields.Email(required=True)
    password = fields.Str(required=True)
    confirm_password = fields.Str(required=True)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        if isinstance(data, dict):
            cleaned = dict(data)
            if isinstance(cleaned.get('full_name'), str):
                cleaned['full_name'] = cleaned['full_name'].strip()
            if isinstance(cleaned.get('email'), str):
                cleaned['email'] = cleaned['email'].strip().lower()
            return cleaned
        return data

    @validates('full_name')
    def validate_full_name(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Full name must contain at least 2 characters')

    @validates('password')
    def validate_password(self, value):
        if not value or len(value) < 8:
            raise ValidationError('Password must contain at least 8 characters')
        if not re.search(r'[a-zA-Z]', value):
            raise ValidationError('Password must contain at least one letter')
        if not re.search(r'[0-9]', value):
            raise ValidationError('Password must contain at least one number')

    @validates_schema
    def validate_passwords_match(self, data, **kwargs):
        password = data.get('password')
        confirm_password = data.get('confirm_password')
        if password is not None and confirm_password is not None and password != confirm_password:
            raise ValidationError('Passwords do not match', field_name='confirm_password')


class SigninSchema(Schema):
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
