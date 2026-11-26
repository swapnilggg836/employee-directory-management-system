"""Flask CLI commands including secure System Admin creation."""
import click
from flask.cli import with_appcontext
from .services.auth_service import AuthService
from .utils.validators import validate_email_format, validate_password_strength


def register_cli_commands(app):
    """Register custom management CLI commands on the Flask application."""

    @app.cli.command('create-admin')
    @click.option('--full-name', prompt='Full Name', help='System Admin full name')
    @click.option('--email', prompt='Email', help='System Admin email address')
    @click.option(
        '--password',
        prompt='Password',
        hide_input=True,
        confirmation_prompt='Confirm Password',
        help='System Admin password (min 8 chars, letter + number)',
    )
    @with_appcontext
    def create_admin_command(full_name, email, password):
        """Create a System Admin user securely via CLI."""
        clean_name = (full_name or '').strip()
        clean_email = (email or '').strip().lower()

        if len(clean_name) < 2:
            raise click.ClickException('Full name must contain at least 2 characters.')
        if not validate_email_format(clean_email):
            raise click.ClickException('Invalid email address.')

        ok, msg = validate_password_strength(password)
        if not ok:
            raise click.ClickException(msg)

        user, err_msg, _code = AuthService.create_admin(clean_name, clean_email, password)
        if err_msg:
            raise click.ClickException(err_msg)

        click.echo(f'System Admin created successfully: {user.email} (id={user.id})')
