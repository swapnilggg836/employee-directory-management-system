"""Employee CRUD, status management, search/filter, and CSV export routes."""
from datetime import date
from flask import Blueprint, g, jsonify, make_response, request
from marshmallow import ValidationError
from ..schemas.employee_schema import (
    EmployeeCreateSchema,
    EmployeeQuerySchema,
    EmployeeStatusSchema,
    EmployeeUpdateSchema,
)
from ..services.employee_service import EmployeeService
from ..services.export_service import ExportService
from ..utils.decorators import auth_required
from ..utils.errors import error_response, validation_error

employees_bp = Blueprint('employees', __name__)

create_schema = EmployeeCreateSchema()
update_schema = EmployeeUpdateSchema()
status_schema = EmployeeStatusSchema()
query_schema = EmployeeQuerySchema()


@employees_bp.route('/export', methods=['GET'])
@auth_required
def export_employees():
    """Export all matching employees for the authenticated user as CSV."""
    try:
        params = query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return validation_error(err.messages)

    employees = EmployeeService.get_all_for_export(
        user_id=g.current_user_id,
        search=params.get('search'),
        department_id=params.get('department_id'),
        status=params.get('status', 'all'),
        sort_by=params.get('sort_by', 'name'),
        order=params.get('order', 'asc'),
    )
    csv_content = ExportService.generate_csv(employees)
    filename = f"employees_{date.today().isoformat()}.csv"
    response = make_response(csv_content.encode('utf-8'))
    response.headers['Content-Type'] = 'text/csv; charset=utf-8'
    response.headers['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response


@employees_bp.route('', methods=['GET'])
@auth_required
def list_employees():
    """List paginated employees for the authenticated user."""
    try:
        params = query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return validation_error(err.messages)

    result = EmployeeService.list_employees(
        user_id=g.current_user_id,
        search=params.get('search'),
        department_id=params.get('department_id'),
        status=params.get('status', 'all'),
        sort_by=params.get('sort_by', 'name'),
        order=params.get('order', 'asc'),
        page=params.get('page', 1),
        per_page=params.get('per_page', 10),
    )
    return jsonify(result), 200


@employees_bp.route('/<int:employee_id>', methods=['GET'])
@auth_required
def get_employee(employee_id):
    """Retrieve a single employee owned by the authenticated user."""
    employee = EmployeeService.get_employee(g.current_user_id, employee_id)
    if not employee:
        return error_response('Employee not found', 404)
    return jsonify(employee.to_dict()), 200


@employees_bp.route('', methods=['POST'])
@auth_required
def create_employee():
    """Create a new employee in the authenticated user's directory."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = create_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    employee, err_msg, status_code = EmployeeService.create_employee(g.current_user_id, data)
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(employee.to_dict()), 201


@employees_bp.route('/<int:employee_id>', methods=['PUT'])
@auth_required
def update_employee(employee_id):
    """Update an existing employee owned by the authenticated user."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = update_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    employee, err_msg, status_code = EmployeeService.update_employee(
        g.current_user_id, employee_id, data
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(employee.to_dict()), 200


@employees_bp.route('/<int:employee_id>/status', methods=['PATCH'])
@auth_required
def update_status(employee_id):
    """Activate or deactivate an employee owned by the authenticated user."""
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = status_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    employee, err_msg, status_code = EmployeeService.update_status(
        g.current_user_id, employee_id, data['is_active']
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(employee.to_dict()), 200


@employees_bp.route('/<int:employee_id>', methods=['DELETE'])
@auth_required
def delete_employee(employee_id):
    """Delete an employee owned by the authenticated user."""
    _ok, err_msg, status_code = EmployeeService.delete_employee(g.current_user_id, employee_id)
    if err_msg:
        return error_response(err_msg, status_code)
    return '', 204
