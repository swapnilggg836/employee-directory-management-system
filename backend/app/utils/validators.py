"""Shared validation helper functions."""
import re
from datetime import date


EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$')


def validate_email_format(email):
    """Return True if email matches standard format."""
    if not email or not isinstance(email, str):
        return False
    return bool(EMAIL_REGEX.match(email.strip()))


def validate_password_strength(password):
    """Validate minimum password complexity rules."""
    if not password or len(password) < 8:
        return False, 'Password must be at least 8 characters'
    if not re.search(r'[a-zA-Z]', password):
        return False, 'Password must contain at least one letter'
    if not re.search(r'[0-9]', password):
        return False, 'Password must contain at least one number'
    return True, ''


def is_future_date(value):
    """Return True if a date is strictly in the future."""
    return value > date.today()
