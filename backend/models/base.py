from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.database import Base

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String, unique=True, index=True)
    sender_upi = Column(String, index=True)
    receiver_upi = Column(String, index=True)
    amount = Column(Float)
    currency = Column(String, default="INR")
    timestamp = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="PENDING") # PENDING, FLAGGED, CLEARED
    
    # Risk Analysis
    risk_score = Column(Float, default=0.0)
    is_suspicious = Column(Boolean, default=False)
    flagged_reason = Column(String, nullable=True)
    
    # Relationships
    # user_id = Column(Integer, ForeignKey("users.id")) ... (if we implement users table)

class AMLRule(Base):
    __tablename__ = "aml_rules"

    id = Column(Integer, primary_key=True, index=True)
    rule_id = Column(String, unique=True, index=True)
    description = Column(String)
    source = Column(String) # e.g., "RBI", "FATF"
    category = Column(String) # e.g., "Structuring", "High Risk Country"
    created_at = Column(DateTime, default=datetime.utcnow)

class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String, ForeignKey("transactions.transaction_id"))
    is_true_positive = Column(Boolean)
    comments = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class SecurityAlert(Base):
    __tablename__ = "security_alerts"

    id = Column(Integer, primary_key=True, index=True)
    severity = Column(String) # high, medium, low
    type = Column(String)
    message = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

class LoginHistory(Base):
    __tablename__ = "login_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    user_name = Column(String)
    email = Column(String)
    ip_address = Column(String, nullable=True)
    user_agent = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    status = Column(String, default="SUCCESS") # SUCCESS, FAILED

class NewsArticle(Base):
    __tablename__ = "news_articles"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    source = Column(String)
    summary = Column(String)
    url = Column(String, default="#")
    date = Column(DateTime, default=datetime.utcnow)

class AwarenessItem(Base):
    __tablename__ = "awareness_items"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    source = Column(String)
    description = Column(String)
    tags = Column(String) # Comma separated tags
    date = Column(DateTime, default=datetime.utcnow)
