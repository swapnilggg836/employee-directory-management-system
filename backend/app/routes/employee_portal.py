"""Employee self-service portal API routes protected by EMPLOYEE role check."""
from flask import Blueprint, g, jsonify, request
from marshmallow import ValidationError
from ..models.employee import Employee
from ..schemas.employee_schema import EmployeeSelfProfileUpdateSchema
from ..services.employee_service import EmployeeService
from ..utils.decorators import role_required
from ..utils.errors import error_response, validation_error

employee_portal_bp = Blueprint('employee_portal', __name__)
self_update_schema = EmployeeSelfProfileUpdateSchema()


@employee_portal_bp.route('/dashboard', methods=['GET'])
@role_required('EMPLOYEE')
def employee_dashboard():
    employee = Employee.query.filter_by(user_id=g.current_user_id).first()
    if not employee:
        return error_response('Employee profile not found', 404)
    return jsonify({
        'employee': employee.to_dict(),
        'company': employee.organization.to_dict() if employee.organization else None,
        'department': employee.department.to_dict() if employee.department else None,
    }), 200


@employee_portal_bp.route('/profile', methods=['GET', 'PUT'])
@role_required('EMPLOYEE')
def employee_profile():
    if request.method == 'GET':
        employee = Employee.query.filter_by(user_id=g.current_user_id).first()
        if not employee:
            return error_response('Employee profile not found', 404)
        return jsonify(employee.to_dict()), 200

    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = self_update_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    employee, err_msg, status_code = EmployeeService.update_own_employee_profile(
        g.current_user, data
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(employee.to_dict()), 200


@employee_portal_bp.route('/department', methods=['GET'])
@role_required('EMPLOYEE')
def employee_department():
    employee = Employee.query.filter_by(user_id=g.current_user_id).first()
    if not employee or not employee.department:
        return error_response('Department information not found', 404)
    return jsonify({
        'department': employee.department.to_dict(),
        'company_name': employee.organization.company_name if employee.organization else None,
        'job_title': employee.job_title,
        'employee_code': employee.employee_code,
    }), 200
