"""
Unit tests for auth utilities.
"""
import pytest
from backend.utils.jwt_handler import create_access_token, decode_access_token
from backend.models.user import User


def test_create_and_decode_token():
    data = {"sub": "test@example.com", "role": "user"}
    token = create_access_token(data)
    assert token is not None
    decoded = decode_access_token(token)
    assert decoded is not None
    assert decoded["sub"] == "test@example.com"
    assert decoded["role"] == "user"


def test_invalid_token_returns_none():
    result = decode_access_token("invalid.token.here")
    assert result is None


def test_password_hashing():
    hashed = User.hash_password("SecurePass123!")
    assert hashed != "SecurePass123!"
    u = User(name="Test", email="t@t.com", hashed_password=hashed)
    assert u.verify_password("SecurePass123!") is True
    assert u.verify_password("WrongPass") is False
