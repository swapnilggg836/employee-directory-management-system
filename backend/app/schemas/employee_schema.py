"""Employee creation, update, personal profile update, and query schemas."""
from datetime import date
from marshmallow import Schema, fields, pre_load, validate, validates, ValidationError


def _clean_employee_payload(data):
    if not isinstance(data, dict):
        return data
    cleaned = dict(data)
    # Normalize full_name / name aliases safely
    if 'name' in cleaned and 'full_name' not in cleaned:
        cleaned['full_name'] = cleaned.pop('name')
    if 'is_active' in cleaned and 'employment_status' not in cleaned:
        cleaned['employment_status'] = 'ACTIVE' if cleaned.pop('is_active') else 'INACTIVE'

    for str_field in ('full_name', 'mobile_number', 'job_title', 'address', 'gender', 'employee_type'):
        if isinstance(cleaned.get(str_field), str):
            cleaned[str_field] = cleaned[str_field].strip()

    if isinstance(cleaned.get('email'), str):
        cleaned['email'] = cleaned['email'].strip().lower()

    for opt_field in ('date_of_birth', 'gender', 'address', 'employee_type'):
        if cleaned.get(opt_field) == '':
            cleaned[opt_field] = None

    return cleaned


class EmployeeCreateSchema(Schema):
    full_name = fields.Str(required=True)
    email = fields.Email(required=True)
    mobile_number = fields.Str(required=True)
    date_of_birth = fields.Date(load_default=None, allow_none=True)
    gender = fields.Str(load_default=None, allow_none=True)
    address = fields.Str(load_default=None, allow_none=True)
    job_title = fields.Str(required=True)
    department_id = fields.Int(required=True, validate=validate.Range(min=1))
    joining_date = fields.Date(required=True)
    employment_status = fields.Str(
        load_default='ACTIVE',
        validate=validate.OneOf(['ACTIVE', 'INACTIVE']),
    )
    employee_type = fields.Str(
        load_default='Full-Time',
        allow_none=True,
        validate=validate.OneOf(['Full-Time', 'Part-Time', 'Contract']),
    )

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        return _clean_employee_payload(data)

    @validates('full_name')
    def validate_full_name(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Employee name must contain at least 2 characters')

    @validates('mobile_number')
    def validate_mobile(self, value):
        if not value or len(value.strip()) < 7:
            raise ValidationError('Mobile number must be at least 7 digits')

    @validates('job_title')
    def validate_job_title(self, value):
        if not value or len(value.strip()) < 2:
            raise ValidationError('Job title must contain at least 2 characters')

    @validates('joining_date')
    def validate_joining_date(self, value):
        if value > date.today():
            raise ValidationError('Joining date cannot be in the future')

    @validates('date_of_birth')
    def validate_dob(self, value):
        if value and value >= date.today():
            raise ValidationError('Date of birth must be in the past')


class EmployeeUpdateSchema(Schema):
    full_name = fields.Str()
    email = fields.Email()
    mobile_number = fields.Str()
    date_of_birth = fields.Date(allow_none=True)
    gender = fields.Str(allow_none=True)
    address = fields.Str(allow_none=True)
    job_title = fields.Str()
    department_id = fields.Int(validate=validate.Range(min=1))
    joining_date = fields.Date()
    employment_status = fields.Str(validate=validate.OneOf(['ACTIVE', 'INACTIVE']))
    employee_type = fields.Str(
        allow_none=True,
        validate=validate.OneOf(['Full-Time', 'Part-Time', 'Contract']),
    )

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        return _clean_employee_payload(data)

    @validates('full_name')
    def validate_full_name(self, value):
        if value is not None and len(value.strip()) < 2:
            raise ValidationError('Employee name must contain at least 2 characters')

    @validates('mobile_number')
    def validate_mobile(self, value):
        if value is not None and len(value.strip()) < 7:
            raise ValidationError('Mobile number must be at least 7 digits')

    @validates('job_title')
    def validate_job_title(self, value):
        if value is not None and len(value.strip()) < 2:
            raise ValidationError('Job title must contain at least 2 characters')

    @validates('joining_date')
    def validate_joining_date(self, value):
        if value and value > date.today():
            raise ValidationError('Joining date cannot be in the future')

    @validates('date_of_birth')
    def validate_dob(self, value):
        if value and value >= date.today():
            raise ValidationError('Date of birth must be in the past')


class EmployeeStatusSchema(Schema):
    employment_status = fields.Str(
        required=True,
        validate=validate.OneOf(['ACTIVE', 'INACTIVE']),
    )

    @pre_load
    def normalize_status(self, data, **kwargs):
        if isinstance(data, dict) and 'is_active' in data and 'employment_status' not in data:
            return {'employment_status': 'ACTIVE' if data['is_active'] else 'INACTIVE'}
        return data


class EmployeeSelfProfileUpdateSchema(Schema):
    """Permitted personal fields only — employees cannot alter role, salary, job title, or department."""
    mobile_number = fields.Str()
    date_of_birth = fields.Date(allow_none=True)
    gender = fields.Str(allow_none=True)
    address = fields.Str(allow_none=True)

    @pre_load
    def normalize_inputs(self, data, **kwargs):
        return _clean_employee_payload(data)

    @validates('mobile_number')
    def validate_mobile(self, value):
        if value is not None and len(value.strip()) < 7:
            raise ValidationError('Mobile number must be at least 7 digits')

    @validates('date_of_birth')
    def validate_dob(self, value):
        if value and value >= date.today():
            raise ValidationError('Date of birth must be in the past')


class EmployeeQuerySchema(Schema):
    search = fields.Str(load_default=None, allow_none=True)
    department_id = fields.Int(load_default=None, allow_none=True, validate=validate.Range(min=1))
    workspace_id = fields.Int(load_default=None, allow_none=True, validate=validate.Range(min=1))
    status = fields.Str(
        load_default='all',
        validate=validate.OneOf(['active', 'inactive', 'all', 'ACTIVE', 'INACTIVE']),
    )
    joining_date_from = fields.Date(load_default=None, allow_none=True)
    joining_date_to = fields.Date(load_default=None, allow_none=True)
    sort_by = fields.Str(
        load_default='full_name',
        validate=validate.OneOf(['full_name', 'name', 'joining_date', 'employee_code']),
    )
    order = fields.Str(load_default='asc', validate=validate.OneOf(['asc', 'desc']))
    page = fields.Int(load_default=1, validate=validate.Range(min=1))
    per_page = fields.Int(load_default=10, validate=validate.Range(min=1, max=100))

    @pre_load
    def normalize_query(self, data, **kwargs):
        cleaned = dict(data)
        for key in ('department_id', 'workspace_id', 'joining_date_from', 'joining_date_to'):
            if cleaned.get(key) == '':
                cleaned[key] = None
        if isinstance(cleaned.get('search'), str):
            cleaned['search'] = cleaned['search'].strip() or None
        return cleaned
