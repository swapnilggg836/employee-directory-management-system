"""Application factory for EmployeeHub Multi-Role SaaS backend."""
from flask import Flask
from .cli import register_cli_commands
from .config import config_map, validate_config
from .extensions import bcrypt, cors, db, jwt, migrate
from .utils.errors import register_error_handlers


def create_app(config_name='development'):
    """Create and configure the Flask application instance."""
    if config_name not in config_map:
        raise ValueError(f"Unknown configuration name: {config_name}")

    app = Flask(__name__)
    app.config.from_object(config_map[config_name])
    validate_config(app, config_name)
    app.url_map.strict_slashes = False

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    bcrypt.init_app(app)
    cors.init_app(
        app,
        resources={r'/api/*': {'origins': app.config.get('CORS_ORIGINS', ['*'])}},
        supports_credentials=True,
    )

    from . import models  # noqa: F401

    from .routes.admin import admin_bp
    from .routes.auth import auth_bp
    from .routes.departments import departments_bp
    from .routes.employee_portal import employee_portal_bp
    from .routes.workspace import workspace_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(departments_bp, url_prefix='/api/departments')
    app.register_blueprint(workspace_bp, url_prefix='/api/workspace')
    app.register_blueprint(admin_bp, url_prefix='/api/admin')
    app.register_blueprint(employee_portal_bp, url_prefix='/api/employee')

    register_error_handlers(app, db, jwt)
    register_cli_commands(app)

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return {'status': 'ok', 'service': 'EmployeeHub Multi-Role SaaS API'}, 200

    return app
