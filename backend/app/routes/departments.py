"""Departments API routes (read-only shared reference data)."""
from flask import Blueprint, jsonify
from ..models.department import Department
from ..schemas.department_schema import DepartmentSchema
from ..utils.decorators import auth_required

departments_bp = Blueprint('departments', __name__)
departments_schema = DepartmentSchema(many=True)


@departments_bp.route('', methods=['GET'])
@auth_required
def get_departments():
    """Retrieve all shared departments ordered alphabetically."""
    departments = Department.query.order_by(Department.name.asc()).all()
    return jsonify(departments_schema.dump(departments)), 200
