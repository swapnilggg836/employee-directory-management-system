"""System Admin management validation schemas."""
from marshmallow import Schema, fields, pre_load, validate, validates, ValidationError


class WorkspaceStatusUpdateSchema(Schema):
    status = fields.Str(
        required=True,
        validate=validate.OneOf(['ACTIVE', 'SUSPENDED', 'PENDING_APPROVAL']),
    )


class UserAccountStatusSchema(Schema):
    is_active = fields.Bool(required=True)


class DepartmentCreateUpdateSchema(Schema):
    name = fields.Str(required=True)
    description = fields.Str(load_default=None, allow_none=True)

    @pre_load
    def normalize(self, data, **kwargs):
        if isinstance(data, dict):
            cleaned = dict(data)
            if isinstance(cleaned.get('name'), str):
                cleaned['name'] = cleaned['name'].strip()
            if isinstance(cleaned.get('description'), str):
                cleaned['description'] = cleaned['description'].strip() or None
            return cleaned
        return data

    @validates('name')
    def validate_name(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Department name must contain at least 2 characters')


class AdminSettingsUpdateSchema(Schema):
    workspace_approval_policy = fields.Str(
        required=True,
        validate=validate.OneOf(['ACTIVE', 'PENDING_APPROVAL']),
    )
