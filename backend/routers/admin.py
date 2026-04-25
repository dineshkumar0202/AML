from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models.base import AMLRule, LoginHistory
from backend.services.vector_store import vector_store
from backend.dependencies.auth import get_current_admin
from pydantic import BaseModel
from typing import List
import uuid

router = APIRouter(prefix="/api/admin", tags=["Admin"])

class RuleCreate(BaseModel):
    description: str
    source: str
    category: str

@router.post("/rules", dependencies=[Depends(get_current_admin)])
async def add_rule(rule: RuleCreate, db: Session = Depends(get_db)):
    rule_id = f"RULE-{uuid.uuid4().hex[:8].upper()}"
    db_rule = AMLRule(
        rule_id=rule_id,
        description=rule.description,
        source=rule.source,
        category=rule.category
    )
    db.add(db_rule)
    db.commit()
    vector_store.add_rule(
        rule_text=rule.description,
        rule_id=rule_id,
        metadata={"source": rule.source, "category": rule.category}
    )
    return {"message": "Rule added successfully", "rule_id": rule_id}

@router.get("/rules", dependencies=[Depends(get_current_admin)])
async def list_rules(db: Session = Depends(get_db)):
    rules = db.query(AMLRule).all()
    return {"rules": rules, "count": len(rules)}

@router.delete("/rules/{rule_id}", dependencies=[Depends(get_current_admin)])
async def delete_rule(rule_id: str, db: Session = Depends(get_db)):
    rule = db.query(AMLRule).filter(AMLRule.rule_id == rule_id).first()
    if not rule:
        raise HTTPException(status_code=404, detail="Rule not found")
    db.delete(rule)
    db.commit()
    return {"message": "Rule deleted successfully"}

@router.get("/logins", dependencies=[Depends(get_current_admin)])
async def get_login_history(db: Session = Depends(get_db)):
    logins = db.query(LoginHistory).order_by(LoginHistory.timestamp.desc()).limit(100).all()
    return {"logins": logins}
