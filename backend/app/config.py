"""Environment-based application configuration."""
import os
from datetime import timedelta
from urllib.parse import quote_plus
from dotenv import load_dotenv

load_dotenv()


def _build_mysql_uri():
    user = quote_plus(os.getenv('DB_USER', 'root'))
    password = quote_plus(os.getenv('DB_PASSWORD', ''))
    host = os.getenv('DB_HOST', 'localhost')
    port = os.getenv('DB_PORT', '3306')
    name = os.getenv('DB_NAME', 'employee_directory_db')
    return f"mysql+pymysql://{user}:{password}@{host}:{port}/{name}?charset=utf8mb4"


class BaseConfig:
    SECRET_KEY = os.getenv('SECRET_KEY', '')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', '')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=24)
    JWT_REMEMBER_TOKEN_EXPIRES = timedelta(days=7)
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ECHO = os.getenv('SQLALCHEMY_ECHO', 'false').lower() == 'true'
    WORKSPACE_APPROVAL_POLICY = os.getenv('WORKSPACE_APPROVAL_POLICY', 'ACTIVE')
    TEMP_PASSWORD_TTL_HOURS = int(os.getenv('TEMP_PASSWORD_TTL_HOURS', '168'))
    RESET_TOKEN_TTL_MINUTES = int(os.getenv('RESET_TOKEN_TTL_MINUTES', '30'))
    LOGIN_RATE_LIMIT_MAX = int(os.getenv('LOGIN_RATE_LIMIT_MAX', '10'))
    LOGIN_RATE_LIMIT_WINDOW = int(os.getenv('LOGIN_RATE_LIMIT_WINDOW', '60'))
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv('CORS_ORIGINS', 'http://localhost:5173').split(',')
        if origin.strip()
    ]


class DevelopmentConfig(BaseConfig):
    DEBUG = True
    SECRET_KEY = os.getenv('SECRET_KEY') or 'dev-secret-key-employeehub-32bytes-min'
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY') or 'dev-jwt-secret-key-employeehub-32bytes'
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL') or _build_mysql_uri()


class TestingConfig(BaseConfig):
    TESTING = True
    DEBUG = True
    SECRET_KEY = 'test-secret-key-employeehub-32bytes-min'
    JWT_SECRET_KEY = 'test-jwt-secret-key-employeehub-32bytes'
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    BCRYPT_LOG_ROUNDS = 4
    LOGIN_RATE_LIMIT_MAX = 100


class ProductionConfig(BaseConfig):
    DEBUG = False
    SQLALCHEMY_DATABASE_URI = os.getenv('DATABASE_URL') or _build_mysql_uri()


config_map = {
    'development': DevelopmentConfig,
    'testing': TestingConfig,
    'production': ProductionConfig,
}


def validate_config(app, config_name):
    required = ['SECRET_KEY', 'JWT_SECRET_KEY', 'SQLALCHEMY_DATABASE_URI']
    missing = [key for key in required if not app.config.get(key)]
    if config_name == 'production':
        for env_key in ('DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'):
            if not os.getenv('DATABASE_URL') and not os.getenv(env_key):
                missing.append(env_key)
    if missing:
        raise RuntimeError(
            f"Missing required configuration for '{config_name}': {', '.join(missing)}"
        )
