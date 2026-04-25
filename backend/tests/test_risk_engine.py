"""
Unit tests for the AML-Guard Risk Engine.
Run with: pytest backend/tests/ -v
"""
import pytest
from unittest.mock import MagicMock
from backend.services.risk_engine import RiskEngine

@pytest.fixture
def engine():
    return RiskEngine()

@pytest.fixture
def mock_db():
    db = MagicMock()
    db.query.return_value.filter.return_value.filter.return_value.count.return_value = 0
    db.query.return_value.filter.return_value.all.return_value = []
    return db


def test_low_risk_transaction(engine, mock_db):
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "shop@ybl", "amount": 500}
    score, reasons = engine.calculate_score(txn, mock_db)
    assert score == 0
    assert len(reasons) == 0


def test_high_amount_triggers_flag(engine, mock_db):
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "shop@ybl", "amount": 150000}
    score, reasons = engine.calculate_score(txn, mock_db)
    assert score >= 40
    assert any("High Transaction Value" in r for r in reasons)


def test_very_high_amount(engine, mock_db):
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "shop@ybl", "amount": 1500000}
    score, reasons = engine.calculate_score(txn, mock_db)
    assert score >= 60
    assert any("10L" in r or "Extremely" in r for r in reasons)


def test_structuring_detection(engine, mock_db):
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "bob@paytm", "amount": 49000}
    score, reasons = engine.calculate_score(txn, mock_db)
    assert any("Structuring" in r for r in reasons)


def test_blacklisted_receiver(engine, mock_db):
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "suspicious@upi", "amount": 1000}
    score, reasons = engine.calculate_score(txn, mock_db)
    assert score >= 80
    assert any("Blacklisted" in r for r in reasons)


def test_velocity_high(engine, mock_db):
    mock_db.query.return_value.filter.return_value.filter.return_value.count.return_value = 12
    mock_db.query.return_value.filter.return_value.all.return_value = []
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "bob@paytm", "amount": 1000}
    score, reasons = engine.calculate_score(txn, mock_db)
    assert any("Velocity" in r for r in reasons)


def test_round_number_suspicion(engine, mock_db):
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "bob@paytm", "amount": 50000}
    score, reasons = engine.calculate_score(txn, mock_db)
    assert any("round" in r.lower() for r in reasons)


def test_score_capped_at_100(engine, mock_db):
    # Blacklisted + very high amount + structuring
    txn = {"sender_upi": "alice@okhdfc", "receiver_upi": "suspicious@upi", "amount": 2000000}
    score, _ = engine.calculate_score(txn, mock_db)
    assert score <= 100
