"""Authentication service layer."""
from ..models.user import User
from ..extensions import db


class AuthService:

    @staticmethod
    def create_user(full_name, email, password):
        """Create and persist a new user with bcrypt-hashed password."""
        user = User(full_name=full_name.strip(), email=email.strip().lower())
        user.set_password(password)
        db.session.add(user)
        db.session.commit()
        return user

    @staticmethod
    def authenticate(email, password):
        """Return User if email and password are valid, otherwise None."""
        user = User.query.filter_by(email=email.strip().lower()).first()
        if user and user.check_password(password):
            return user
        return None

    @staticmethod
    def get_user_by_id(user_id):
        """Fetch user by primary key."""
        return db.session.get(User, user_id)

    @staticmethod
    def get_user_by_email(email):
        """Fetch user by normalized email."""
        return User.query.filter_by(email=email.strip().lower()).first()
