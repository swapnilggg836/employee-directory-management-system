"""Employee validation and query parameter schemas."""
from datetime import date
from marshmallow import Schema, fields, pre_load, validates, ValidationError, validate


def _clean_employee_payload(data):
    if not isinstance(data, dict):
        return data
    cleaned = dict(data)
    if isinstance(cleaned.get('name'), str):
        cleaned['name'] = cleaned['name'].strip()
    if isinstance(cleaned.get('email'), str):
        cleaned['email'] = cleaned['email'].strip().lower()
    if isinstance(cleaned.get('job_title'), str):
        cleaned['job_title'] = cleaned['job_title'].strip()
    return cleaned


class EmployeeCreateSchema(Schema):
    name = fields.Str(required=True)
    email = fields.Email(required=True)
    job_title = fields.Str(required=True)
    department_id = fields.Int(required=True, validate=validate.Range(min=1))
    joining_date = fields.Date(required=True)
    is_active = fields.Bool(load_default=True)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        return _clean_employee_payload(data)

    @validates('name')
    def validate_name(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Employee name must contain at least 2 characters')

    @validates('job_title')
    def validate_job_title(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Job title is required and must be at least 2 characters')

    @validates('joining_date')
    def validate_joining_date(self, value):
        if value > date.today():
            raise ValidationError('Joining date cannot be in the future')


class EmployeeUpdateSchema(Schema):
    name = fields.Str()
    email = fields.Email()
    job_title = fields.Str()
    department_id = fields.Int(validate=validate.Range(min=1))
    joining_date = fields.Date()
    is_active = fields.Bool()

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        return _clean_employee_payload(data)

    @validates('name')
    def validate_name(self, value):
        if value is not None and len(value.strip()) < 2:
            raise ValidationError('Employee name must contain at least 2 characters')

    @validates('job_title')
    def validate_job_title(self, value):
        if value is not None and len(value.strip()) < 2:
            raise ValidationError('Job title is required and must be at least 2 characters')

    @validates('joining_date')
    def validate_joining_date(self, value):
        if value and value > date.today():
            raise ValidationError('Joining date cannot be in the future')


class EmployeeStatusSchema(Schema):
    is_active = fields.Bool(required=True)


class EmployeeQuerySchema(Schema):
    search = fields.Str(load_default=None, allow_none=True)
    department_id = fields.Int(load_default=None, allow_none=True, validate=validate.Range(min=1))
    status = fields.Str(load_default='all', validate=validate.OneOf(['active', 'inactive', 'all']))
    sort_by = fields.Str(load_default='name', validate=validate.OneOf(['name', 'joining_date']))
    order = fields.Str(load_default='asc', validate=validate.OneOf(['asc', 'desc']))
    page = fields.Int(load_default=1, validate=validate.Range(min=1))
    per_page = fields.Int(load_default=10, validate=validate.Range(min=1, max=100))

    @pre_load
    def normalize_query(self, data, **kwargs):
        cleaned = dict(data)
        if cleaned.get('department_id') == '':
            cleaned['department_id'] = None
        if isinstance(cleaned.get('search'), str):
            cleaned['search'] = cleaned['search'].strip() or None
        return cleaned
