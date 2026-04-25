from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from backend.database import get_db
from backend.models.base import Transaction, Feedback
from backend.dependencies.auth import get_current_user
from backend.models.user import User
from datetime import datetime, timedelta

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/stats")
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total = db.query(Transaction).count()
    flagged = db.query(Transaction).filter(Transaction.is_suspicious == True).count()
    suspicious_volume = db.query(func.sum(Transaction.amount)).filter(
        Transaction.is_suspicious == True
    ).scalar() or 0.0
    total_rules = 0  # Could query AMLRule table

    # Last 7 days trend
    trend = []
    for i in range(6, -1, -1):
        day = datetime.utcnow() - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day.replace(hour=23, minute=59, second=59)
        count = db.query(Transaction).filter(
            Transaction.timestamp >= day_start,
            Transaction.timestamp <= day_end
        ).count()
        flagged_day = db.query(Transaction).filter(
            Transaction.timestamp >= day_start,
            Transaction.timestamp <= day_end,
            Transaction.is_suspicious == True
        ).count()
        trend.append({
            "date": day.strftime("%a"),
            "total": count,
            "flagged": flagged_day
        })

    # Recent alerts
    recent_flagged = db.query(Transaction).filter(
        Transaction.is_suspicious == True
    ).order_by(Transaction.timestamp.desc()).limit(5).all()

    alerts = [
        {
            "id": t.transaction_id,
            "upi": t.sender_upi,
            "reason": t.flagged_reason.split(",")[0] if t.flagged_reason else "Unknown",
            "time": t.timestamp.isoformat() if t.timestamp else ""
        }
        for t in recent_flagged
    ]

    # Feedback stats
    total_feedback = db.query(Feedback).count()
    true_pos = db.query(Feedback).filter(Feedback.is_true_positive == True).count()
    accuracy = round((true_pos / total_feedback * 100), 1) if total_feedback > 0 else 0

    return {
        "total_scanned": total,
        "high_risk_alerts": flagged,
        "suspicious_volume": suspicious_volume,
        "trend": trend,
        "recent_alerts": alerts,
        "accuracy": accuracy,
        "total_feedback": total_feedback
    }
