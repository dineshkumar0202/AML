from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models.base import Transaction
from backend.services.risk_engine import risk_engine
from backend.services.rag_engine import rag_engine
from backend.dependencies.auth import get_current_user
from backend.models.user import User
from pydantic import BaseModel
from datetime import datetime
import uuid

router = APIRouter(prefix="/api/analyze", tags=["Risk Analysis"])

class TransactionRequest(BaseModel):
    sender_upi: str
    receiver_upi: str
    amount: float
    timestamp: str = None

@router.post("/")
async def analyze_transaction(
    request: TransactionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    txn_data = request.dict()

    # 1. Calculate Risk Score
    risk_score, reasons = risk_engine.calculate_score(txn_data, db)

    # 2. RAG Explanation (AI-powered)
    explanation = rag_engine.get_explanation(txn_data, risk_score, reasons)

    # 3. Persist transaction to DB
    txn_id = f"TXN-{uuid.uuid4().hex[:8].upper()}"
    new_txn = Transaction(
        transaction_id=txn_id,
        sender_upi=request.sender_upi,
        receiver_upi=request.receiver_upi,
        amount=request.amount,
        timestamp=datetime.utcnow(),
        status="FLAGGED" if risk_score > 50 else "CLEARED",
        risk_score=risk_score,
        is_suspicious=risk_score > 50,
        flagged_reason=", ".join(reasons) if reasons else None,
    )
    db.add(new_txn)
    db.commit()

    # Get real historical transactions for the chart
    past_txns = db.query(Transaction).filter(
        Transaction.sender_upi == request.sender_upi,
        Transaction.transaction_id != txn_id
    ).order_by(Transaction.timestamp.desc()).limit(5).all()
    
    history = []
    for t in reversed(past_txns):
        history.append({
            "date": t.timestamp.strftime("%a %H:%M") if t.timestamp else "N/A",
            "amount": t.amount
        })
        
    if not history:
        history = [
            {"date": "Prev", "amount": 0},
            {"date": "Now", "amount": request.amount}
        ]
    else:
        history.append({
            "date": "Now",
            "amount": request.amount
        })

    return {
        "transaction_id": txn_id,
        "risk_score": risk_score,
        "is_suspicious": risk_score > 50,
        "flags": reasons,
        "explanation": explanation,
        "status": new_txn.status,
        "history": history
    }
