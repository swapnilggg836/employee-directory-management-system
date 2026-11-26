"""System Admin API routes protected by ADMIN role check."""
from flask import Blueprint, current_app, g, jsonify, request
from marshmallow import ValidationError
from ..schemas.admin_schema import (
    AdminSettingsUpdateSchema,
    DepartmentCreateUpdateSchema,
    UserAccountStatusSchema,
    WorkspaceStatusUpdateSchema,
)
from ..services.admin_service import AdminService
from ..utils.decorators import role_required
from ..utils.errors import error_response, validation_error

admin_bp = Blueprint('admin', __name__)

ws_status_schema = WorkspaceStatusUpdateSchema()
user_status_schema = UserAccountStatusSchema()
dept_schema = DepartmentCreateUpdateSchema()
settings_schema = AdminSettingsUpdateSchema()


@admin_bp.route('/stats', methods=['GET'])
@role_required('ADMIN')
def platform_stats():
    return jsonify(AdminService.get_platform_stats()), 200


@admin_bp.route('/workspaces', methods=['GET'])
@role_required('ADMIN')
def list_workspaces():
    search = request.args.get('search', '').strip() or None
    status = request.args.get('status', 'ALL').strip()
    page = max(1, request.args.get('page', default=1, type=int) or 1)
    per_page = min(100, max(1, request.args.get('per_page', default=10, type=int) or 10))
    return jsonify(AdminService.list_workspaces(search, status, page, per_page)), 200


@admin_bp.route('/workspaces/<int:workspace_id>', methods=['GET'])
@role_required('ADMIN')
def get_workspace(workspace_id):
    data = AdminService.get_workspace_details(workspace_id)
    if not data:
        return error_response('Workspace not found', 404)
    return jsonify(data), 200


@admin_bp.route('/workspaces/<int:workspace_id>/status', methods=['PATCH'])
@role_required('ADMIN')
def update_workspace_status(workspace_id):
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = ws_status_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    org, err_msg, status_code = AdminService.update_workspace_status(
        workspace_id, g.current_user_id, data['status']
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(org.to_dict()), 200


@admin_bp.route('/users', methods=['GET'])
@role_required('ADMIN')
def list_workspace_owners():
    search = request.args.get('search', '').strip() or None
    status = request.args.get('status', 'all').strip()
    page = max(1, request.args.get('page', default=1, type=int) or 1)
    per_page = min(100, max(1, request.args.get('per_page', default=10, type=int) or 10))
    return jsonify(AdminService.list_workspace_owners(search, status, page, per_page)), 200


@admin_bp.route('/users/<int:user_id>/status', methods=['PATCH'])
@role_required('ADMIN')
def update_user_status(user_id):
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = user_status_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    user, err_msg, status_code = AdminService.update_user_account_status(
        user_id, g.current_user_id, data['is_active']
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(user.to_dict()), 200


@admin_bp.route('/employees', methods=['GET'])
@role_required('ADMIN')
def list_platform_employees():
    search = request.args.get('search', '').strip() or None
    workspace_id = request.args.get('workspace_id', type=int)
    department_id = request.args.get('department_id', type=int)
    page = max(1, request.args.get('page', default=1, type=int) or 1)
    per_page = min(100, max(1, request.args.get('per_page', default=10, type=int) or 10))
    return jsonify(
        AdminService.list_platform_employees(search, workspace_id, department_id, page, per_page)
    ), 200


@admin_bp.route('/departments', methods=['POST'])
@role_required('ADMIN')
def create_department():
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = dept_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    dept, err_msg, status_code = AdminService.create_department(
        g.current_user_id, data['name'], data.get('description')
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(dept.to_dict()), 201


@admin_bp.route('/departments/<int:dept_id>', methods=['PUT'])
@role_required('ADMIN')
def update_department(dept_id):
    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = dept_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    dept, err_msg, status_code = AdminService.update_department(
        g.current_user_id, dept_id, data['name'], data.get('description')
    )
    if err_msg:
        return error_response(err_msg, status_code)
    return jsonify(dept.to_dict()), 200


@admin_bp.route('/departments/<int:dept_id>', methods=['DELETE'])
@role_required('ADMIN')
def delete_department(dept_id):
    _ok, err_msg, status_code = AdminService.delete_department(g.current_user_id, dept_id)
    if err_msg:
        return error_response(err_msg, status_code)
    return '', 204


@admin_bp.route('/audit-logs', methods=['GET'])
@role_required('ADMIN')
def list_audit_logs():
    workspace_id = request.args.get('workspace_id', type=int)
    action = request.args.get('action', '').strip() or None
    page = max(1, request.args.get('page', default=1, type=int) or 1)
    per_page = min(100, max(1, request.args.get('per_page', default=20, type=int) or 20))
    return jsonify(AdminService.list_audit_logs(workspace_id, action, page, per_page)), 200


@admin_bp.route('/settings', methods=['GET', 'PATCH'])
@role_required('ADMIN')
def admin_settings():
    if request.method == 'GET':
        return jsonify(AdminService.get_settings()), 200

    json_data = request.get_json(silent=True)
    if not isinstance(json_data, dict):
        return error_response('Request body must be valid JSON', 400)

    try:
        data = settings_schema.load(json_data)
    except ValidationError as err:
        return validation_error(err.messages)

    current_app.config['WORKSPACE_APPROVAL_POLICY'] = data['workspace_approval_policy']
    return jsonify(AdminService.get_settings()), 200
