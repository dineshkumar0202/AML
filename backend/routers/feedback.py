from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models.base import Feedback, Transaction
from pydantic import BaseModel

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])

class FeedbackSubmit(BaseModel):
    transaction_id: str
    is_true_positive: bool
    comments: str = None

@router.post("/")
async def submit_feedback(feedback: FeedbackSubmit, db: Session = Depends(get_db)):
    # Verify transaction exists
    txn = db.query(Transaction).filter(Transaction.transaction_id == feedback.transaction_id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # Store feedback
    db_feedback = Feedback(
        transaction_id=feedback.transaction_id,
        is_true_positive=feedback.is_true_positive,
        comments=feedback.comments
    )
    db.add(db_feedback)
    db.commit()
    
    return {"message": "Feedback recorded successfully"}

@router.get("/stats")
async def get_feedback_stats(db: Session = Depends(get_db)):
    total = db.query(Feedback).count()
    true_positives = db.query(Feedback).filter(Feedback.is_true_positive == True).count()
    false_positives = db.query(Feedback).filter(Feedback.is_true_positive == False).count()
    
    return {
        "total_feedback": total,
        "true_positives": true_positives,
        "false_positives": false_positives,
        "accuracy": (true_positives / total * 100) if total > 0 else 0
    }
