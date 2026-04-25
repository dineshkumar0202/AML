from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import requests
import os
from dotenv import load_dotenv
from datetime import datetime
from backend.database import get_db
from backend.models.base import SecurityAlert, NewsArticle, AwarenessItem
from backend.dependencies.auth import get_current_user
from backend.models.user import User, UserRole
from pydantic import BaseModel

load_dotenv()

router = APIRouter(prefix="/api/feeds", tags=["News Feeds"])

class AlertCreate(BaseModel):
    severity: str
    type: str
    message: str

class NewsCreate(BaseModel):
    title: str
    source: str
    summary: str
    url: str = "#"

class AwarenessCreate(BaseModel):
    title: str
    source: str
    description: str
    tags: str

NEWS_API_KEY = os.getenv("NEWS_API_KEY", "")

FALLBACK_NEWS = [
    {
        "id": 1,
        "title": "RBI Issues New AML Guidelines for Digital Payments",
        "source": "Reserve Bank of India",
        "date": "2024-02-08",
        "summary": "New guidelines require enhanced KYC for transactions above ₹50,000 via UPI and other digital payment systems.",
        "url": "https://rbi.org.in"
    },
    {
        "id": 2,
        "title": "FATF Updates Money Laundering Risk Indicators for 2024",
        "source": "Financial Action Task Force",
        "date": "2024-02-07",
        "summary": "Updated red flags for cryptocurrency transactions, cross-border payments, and structuring attempts.",
        "url": "https://fatf-gafi.org"
    },
    {
        "id": 3,
        "title": "Major Bank Fined ₹500 Crore for AML Compliance Failures",
        "source": "Financial Times",
        "date": "2024-02-06",
        "summary": "Penalty imposed for inadequate transaction monitoring systems and failure to report suspicious transactions.",
        "url": "#"
    },
    {
        "id": 4,
        "title": "AI in AML: Industry Adoption Reaches 65% in Indian Banks",
        "source": "Compliance Weekly",
        "date": "2024-02-05",
        "summary": "Financial institutions increasingly using ML for fraud detection, reducing false positives by 40%.",
        "url": "#"
    },
    {
        "id": 5,
        "title": "New Typologies: Mule Account Networks Evolving in India",
        "source": "Indian Financial Intelligence Unit",
        "date": "2024-02-04",
        "summary": "FIU-IND warns of sophisticated mule account rings using UPI to layer illicit funds across multiple accounts.",
        "url": "#"
    }
]

FALLBACK_ALERTS = [
    {
        "id": 101,
        "severity": "high",
        "type": "Pattern Detected",
        "message": "Surge in structuring attempts detected — multiple ₹49,000–₹49,500 transactions across accounts",
        "timestamp": datetime.utcnow().isoformat()
    },
    {
        "id": 102,
        "severity": "high",
        "type": "New Threat Vector",
        "message": "Cryptocurrency on-ramp abuse: funds funneled via P2P to crypto exchanges flagged",
        "timestamp": datetime.utcnow().isoformat()
    },
    {
        "id": 103,
        "severity": "medium",
        "type": "Emerging Pattern",
        "message": "Mule account cluster identified — 23 accounts showing coordinated layering behavior",
        "timestamp": datetime.utcnow().isoformat()
    }
]

@router.get("/news")
async def get_aml_news(db: Session = Depends(get_db)):
    """Fetch AML news. Uses DB + fallback."""
    db_news = db.query(NewsArticle).order_by(NewsArticle.date.desc()).all()
    
    news_list = []
    for n in db_news:
        news_list.append({
            "id": n.id,
            "title": n.title,
            "source": n.source,
            "date": n.date.strftime("%Y-%m-%d"),
            "summary": n.summary,
            "url": n.url
        })
    
    return {"news": news_list + FALLBACK_NEWS, "count": len(news_list) + len(FALLBACK_NEWS)}

@router.post("/news")
async def create_news(
    news_data: NewsCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new news article (Admin only)."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Only admins can add news")
    
    new_n = NewsArticle(
        title=news_data.title,
        source=news_data.source,
        summary=news_data.summary,
        url=news_data.url
    )
    db.add(new_n)
    db.commit()
    db.refresh(new_n)
    return new_n

@router.get("/awareness")
async def get_awareness(db: Session = Depends(get_db)):
    """Fetch scam awareness feed."""
    items = db.query(AwarenessItem).order_by(AwarenessItem.date.desc()).all()
    return {"items": items}

@router.post("/awareness")
async def create_awareness(
    item_data: AwarenessCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create awareness item (Admin only)."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Only admins can add awareness items")
    
    new_item = AwarenessItem(
        title=item_data.title,
        source=item_data.source,
        description=item_data.description,
        tags=item_data.tags
    )
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


@router.get("/alerts")
async def get_security_alerts(db: Session = Depends(get_db)):
    """Real-time security alerts and fraud patterns."""
    db_alerts = db.query(SecurityAlert).order_by(SecurityAlert.timestamp.desc()).all()
    
    formatted_alerts = []
    for alert in db_alerts:
        formatted_alerts.append({
            "id": alert.id,
            "severity": alert.severity,
            "type": alert.type,
            "message": alert.message,
            "timestamp": alert.timestamp.isoformat()
        })
    
    # Merge with fallback if db is empty or just add them
    all_alerts = formatted_alerts + FALLBACK_ALERTS
    return {"alerts": all_alerts}

@router.post("/alerts")
async def create_alert(
    alert_data: AlertCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new security alert (Admin only)."""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can create alerts"
        )
    
    new_alert = SecurityAlert(
        severity=alert_data.severity,
        type=alert_data.type,
        message=alert_data.message
    )
    db.add(new_alert)
    db.commit()
    db.refresh(new_alert)
    
    return new_alert
