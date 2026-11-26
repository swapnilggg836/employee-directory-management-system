"""Workspace registration, owner dashboard, employee CRUD, accounts, and reports routes."""
from datetime import date
from flask import Blueprint, g, jsonify, make_response, request
from marshmallow import ValidationError
from ..schemas.employee_schema import (
    EmployeeCreateSchema,
    EmployeeQuerySchema,
    EmployeeStatusSchema,
    EmployeeUpdateSchema,
)
from ..schemas.workspace_schema import (
    OwnerProfileUpdateSchema,
    WorkspaceSettingsUpdateSchema,
    WorkspaceSignupSchema,
)
from ..schemas.admin_schema import UserAccountStatusSchema
from ..services.employee_service import EmployeeService
from ..services.export_service import ExportService
from ..services.workspace_service import WorkspaceService
from ..utils.decorators import role_required
from ..utils.errors import error_response, validation_error

workspace_bp = Blueprint('workspace', __name__)

signup_schema = WorkspaceSignupSchema()
settings_schema = WorkspaceSettingsUpdateSchema()
owner_profile_schema = OwnerProfileUpdateSchema()
emp_create_schema = EmployeeCreateSchema()
emp_update_schema = EmployeeUpdateSchema()
emp_status_schema = EmployeeStatusSchema()
emp_query_schema = EmployeeQuerySchema()
account_status_schema = UserAccountStatusSchema()


@workspace_bp.route('/signup', methods=['POST'])
def register_workspace():
    """Public company workspace registration creating Organization + WORKSPACE_OWNER."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = signup_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    org, owner, err_msg, status_code = WorkspaceService.register_workspace(data)
    if err_msg:
        return error_response(err_msg, status_code)

    return jsonify({
        'message': (
            'Workspace registered successfully.'
            if org.status == 'ACTIVE'
            else 'Workspace registered and is pending administrator approval.'
        ),
        'organization': org.to_dict(),
        'owner': owner.to_dict(),
    }), 201


@workspace_bp.route('/stats', methods=['GET'])
@role_required('WORKSPACE_OWNER')
def workspace_stats():
    stats = EmployeeService.get_workspace_stats(g.current_workspace_id)
    org = WorkspaceService.get_workspace(g.current_workspace_id)
    return jsonify({
        **stats,
        'organization': org.to_dict() if org else None,
    }), 200


@workspace_bp.route('/reports', methods=['GET'])
@role_required('WORKSPACE_OWNER')
def workspace_reports():
    return jsonify(EmployeeService.get_workspace_reports(g.current_workspace_id)), 200


@workspace_bp.route('/settings', methods=['GET', 'PUT'])
@role_required('WORKSPACE_OWNER')
def workspace_settings():
    if request.method == 'GET':
        org = WorkspaceService.get_workspace(g.current_workspace_id)
        if not org:
            return error_response('Workspace not found', 404)
        return jsonify(org.to_dict()), 200

    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = settings_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    org, err_msg, status_code = WorkspaceService.update_workspace_settings(
        g.current_workspace_id, g.current_user_id, data
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(org.to_dict()), 200


@workspace_bp.route('/profile', methods=['GET', 'PUT'])
@role_required('WORKSPACE_OWNER')
def owner_profile():
    if request.method == 'GET':
        return jsonify(g.current_user.to_dict()), 200

    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = owner_profile_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    user = WorkspaceService.update_owner_profile(g.current_user, data)
    return jsonify(user.to_dict()), 200


@workspace_bp.route('/employees/export', methods=['GET'])
@role_required('WORKSPACE_OWNER')
def export_workspace_employees():
    try:
        params = emp_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return validation_error(err.messages)

    employees = EmployeeService.get_all_for_export(
        workspace_id=g.current_workspace_id,
        search=params.get('search'),
        department_id=params.get('department_id'),
        status=params.get('status', 'all'),
        joining_date_from=params.get('joining_date_from'),
        joining_date_to=params.get('joining_date_to'),
        sort_by=params.get('sort_by', 'full_name'),
        order=params.get('order', 'asc'),
    )
    csv_content = ExportService.generate_csv(employees)
    filename = f'employees_{date.today().isoformat()}.csv'
    response = make_response(csv_content.encode('utf-8'))
    response.headers['Content-Type'] = 'text/csv; charset=utf-8'
    response.headers['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response


@workspace_bp.route('/employees', methods=['GET'])
@role_required('WORKSPACE_OWNER')
def list_workspace_employees():
    try:
        params = emp_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return validation_error(err.messages)

    result = EmployeeService.list_employees(
        workspace_id=g.current_workspace_id,
        search=params.get('search'),
        department_id=params.get('department_id'),
        status=params.get('status', 'all'),
        joining_date_from=params.get('joining_date_from'),
        joining_date_to=params.get('joining_date_to'),
        sort_by=params.get('sort_by', 'full_name'),
        order=params.get('order', 'asc'),
        page=params.get('page', 1),
        per_page=params.get('per_page', 10),
    )
    return jsonify(result), 200


@workspace_bp.route('/employees', methods=['POST'])
@role_required('WORKSPACE_OWNER')
def create_workspace_employee():
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = emp_create_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    employee, onboarding, err_msg, status_code = EmployeeService.create_employee(
        g.current_workspace_id, g.current_user_id, data
    )
    if err_msg:
        return error_response(err_msg, status_code)

    return jsonify({
        'employee': employee.to_dict(),
        'onboarding': onboarding,
    }), 201


@workspace_bp.route('/employees/<int:employee_id>', methods=['GET'])
@role_required('WORKSPACE_OWNER')
def get_workspace_employee(employee_id):
    employee = EmployeeService.get_employee(g.current_workspace_id, employee_id)
    if not employee:
        return error_response('Employee not found', 404)
    return jsonify(employee.to_dict()), 200


@workspace_bp.route('/employees/<int:employee_id>', methods=['PUT'])
@role_required('WORKSPACE_OWNER')
def update_workspace_employee(employee_id):
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = emp_update_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    employee, err_msg, status_code = EmployeeService.update_employee(
        g.current_workspace_id, g.current_user_id, employee_id, data
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(employee.to_dict()), 200


@workspace_bp.route('/employees/<int:employee_id>/status', methods=['PATCH'])
@role_required('WORKSPACE_OWNER')
def update_workspace_employee_status(employee_id):
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = emp_status_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    employee, err_msg, status_code = EmployeeService.update_status(
        g.current_workspace_id,
        g.current_user_id,
        employee_id,
        data['employment_status'],
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(employee.to_dict()), 200


@workspace_bp.route('/employees/<int:employee_id>', methods=['DELETE'])
@role_required('WORKSPACE_OWNER')
def delete_workspace_employee(employee_id):
    _ok, err_msg, status_code = EmployeeService.delete_employee(
        g.current_workspace_id, g.current_user_id, employee_id
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return '', 204


@workspace_bp.route('/accounts', methods=['GET'])
@role_required('WORKSPACE_OWNER')
def list_workspace_accounts():
    accounts = EmployeeService.list_employee_accounts(g.current_workspace_id)
    return jsonify({'items': accounts, 'total': len(accounts)}), 200


@workspace_bp.route('/accounts/<int:user_id>/status', methods=['PATCH'])
@role_required('WORKSPACE_OWNER')
def toggle_account_status(user_id):
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = account_status_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    user, err_msg, status_code = EmployeeService.toggle_employee_account_status(
        g.current_workspace_id, g.current_user_id, user_id, data['is_active']
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(user.to_dict()), 200


@workspace_bp.route('/accounts/<int:user_id>/reset-password', methods=['POST'])
@role_required('WORKSPACE_OWNER')
def reset_employee_account_password(user_id):
    onboarding, err_msg, status_code = EmployeeService.reset_employee_password_by_owner(
        g.current_workspace_id, g.current_user_id, user_id
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify({
        'message': 'Temporary password generated and reset initiated.',
        'onboarding': onboarding,
    }), 200


@workspace_bp.route('/accounts/<int:user_id>/resend-activation', methods=['POST'])
@role_required('WORKSPACE_OWNER')
def resend_employee_activation(user_id):
    onboarding, err_msg, status_code = EmployeeService.reset_employee_password_by_owner(
        g.current_workspace_id, g.current_user_id, user_id
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify({
        'message': 'Fresh activation credentials generated (email delivery is not configured in dev).',
        'onboarding': onboarding,
    }), 200
