"""Application factory for EmployeeHub backend."""
from flask import Flask
from .config import config_map, validate_config
from .extensions import db, migrate, jwt, bcrypt, cors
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

    from .routes.auth import auth_bp
    from .routes.employees import employees_bp
    from .routes.departments import departments_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(employees_bp, url_prefix='/api/employees')
    app.register_blueprint(departments_bp, url_prefix='/api/departments')

    register_error_handlers(app, db, jwt)

    @app.route('/api/health', methods=['GET'])
    def health_check():
        return {'status': 'ok', 'service': 'EmployeeHub API'}, 200

    return app
