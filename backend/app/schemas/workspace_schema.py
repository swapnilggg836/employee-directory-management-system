"""Workspace registration, settings, and owner profile schemas."""
from marshmallow import Schema, fields, pre_load, validates, validates_schema, ValidationError
from .auth_schema import validate_password_complexity


def _strip_dict(data, lower_fields=()):
    if not isinstance(data, dict):
        return data
    cleaned = {}
    for k, v in data.items():
        if isinstance(v, str):
            val = v.strip()
            if k in lower_fields:
                val = val.lower()
            cleaned[k] = val
        else:
            cleaned[k] = v
    return cleaned


class WorkspaceSignupSchema(Schema):
    # Company Information
    company_name = fields.Str(required=True)
    company_email = fields.Email(required=True)
    company_phone = fields.Str(required=True)
    industry = fields.Str(required=True)
    website = fields.Str(load_default=None, allow_none=True)
    address = fields.Str(required=True)
    logo = fields.Str(load_default=None, allow_none=True)

    # Workspace Owner Information
    owner_full_name = fields.Str(required=True)
    owner_email = fields.Email(required=True)
    owner_mobile = fields.Str(required=True)
    password = fields.Str(required=True)
    confirm_password = fields.Str(required=True)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        cleaned = _strip_dict(data, lower_fields=('company_email', 'owner_email'))
        if isinstance(cleaned, dict):
            if cleaned.get('website') == '':
                cleaned['website'] = None
            if cleaned.get('logo') == '':
                cleaned['logo'] = None
        return cleaned

    @validates('company_name')
    def validate_company_name(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Company name must contain at least 2 characters')

    @validates('company_phone')
    def validate_company_phone(self, value):
        if not value or len(value.strip()) < 7:
            raise ValidationError('Company phone number must be at least 7 digits')

    @validates('industry')
    def validate_industry(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Industry is required')

    @validates('address')
    def validate_address(self, value):
        if not value or len(value.strip()) < 5:
            raise ValidationError('Company address must contain at least 5 characters')

    @validates('owner_full_name')
    def validate_owner_name(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Owner full name must contain at least 2 characters')

    @validates('owner_mobile')
    def validate_owner_mobile(self, value):
        if not value or len(value.strip()) < 7:
            raise ValidationError('Owner mobile number must be at least 7 digits')

    @validates('password')
    def validate_password(self, value):
        validate_password_complexity(value)

    @validates_schema
    def validate_passwords_match(self, data, **kwargs):
        if data.get('password') != data.get('confirm_password'):
            raise ValidationError('Passwords do not match', field_name='confirm_password')


class WorkspaceSettingsUpdateSchema(Schema):
    company_name = fields.Str()
    company_phone = fields.Str()
    industry = fields.Str()
    website = fields.Str(allow_none=True)
    address = fields.Str()
    logo = fields.Str(allow_none=True)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        cleaned = _strip_dict(data)
        if isinstance(cleaned, dict):
            if cleaned.get('website') == '':
                cleaned['website'] = None
            if cleaned.get('logo') == '':
                cleaned['logo'] = None
        return cleaned

    @validates('company_name')
    def validate_company_name(self, value):
        if value is not None and len(value.strip()) < 2:
            raise ValidationError('Company name must contain at least 2 characters')

    @validates('company_phone')
    def validate_phone(self, value):
        if value is not None and len(value.strip()) < 7:
            raise ValidationError('Company phone number must be at least 7 digits')

    @validates('address')
    def validate_address(self, value):
        if value is not None and len(value.strip()) < 5:
            raise ValidationError('Company address must contain at least 5 characters')


class OwnerProfileUpdateSchema(Schema):
    full_name = fields.Str()
    mobile_number = fields.Str()

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        return _strip_dict(data)

    @validates('full_name')
    def validate_full_name(self, value):
        if value is not None and len(value.strip()) < 2:
            raise ValidationError('Full name must contain at least 2 characters')

    @validates('mobile_number')
    def validate_mobile(self, value):
        if value is not None and len(value.strip()) < 7:
            raise ValidationError('Mobile number must be at least 7 digits')
