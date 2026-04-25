from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
import pandas as pd
import io
from backend.database import get_db
from backend.models.base import Transaction

router = APIRouter(prefix="/api/input", tags=["Data Input"])

@router.post("/upload")
async def upload_transactions(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Invalid file format. Please upload a CSV.")
    
    content = await file.read()
    df = pd.read_csv(io.StringIO(content.decode('utf-8')))
    
    # Basic validation and insertion
    required_cols = ['transaction_id', 'sender_upi', 'receiver_upi', 'amount', 'timestamp']
    if not all(col in df.columns for col in required_cols):
         raise HTTPException(status_code=400, detail=f"Missing columns. Required: {required_cols}")

    transactions = []
    for _, row in df.iterrows():
        # Check if transaction exists
        existing = db.query(Transaction).filter(Transaction.transaction_id == str(row['transaction_id'])).first()
        if existing:
            continue
            
        txn = Transaction(
            transaction_id=str(row['transaction_id']),
            sender_upi=row['sender_upi'],
            receiver_upi=row['receiver_upi'],
            amount=row['amount'],
            # timestamp parsing might be needed depending on CSV format
            status="PENDING"
        )
        db.add(txn)
        transactions.append(txn)
    
    db.commit()
    return {"message": f"Successfully processed {len(transactions)} transactions.", "total_rows": len(df)}
