from backend.database import SessionLocal
from backend.models.base import AwarenessItem
from datetime import datetime, timedelta

def seed_awareness():
    db = SessionLocal()
    try:
        # Check if already seeded or just add more
        items = [
            AwarenessItem(
                title="Romance Scam via Matrimonial Sites",
                source="Cyber Crime Cell",
                description="Fraudsters creating fake profiles on matrimonial apps to gain trust and later ask for money citing emergencies or 'gift custom clearance fees'.",
                tags="romance scam, matrimonial, social engineering",
                date=datetime.utcnow() - timedelta(minutes=5)
            ),
            AwarenessItem(
                title="Electricity Bill Payment Scam",
                source="Utility Board Alert",
                description="SMS alerts claiming your electricity will be disconnected tonight due to non-payment. Clicking the link leads to a phishing page designed to steal banking credentials.",
                tags="phishing, utility scam, sms",
                date=datetime.utcnow() - timedelta(minutes=10)
            ),
            AwarenessItem(
                title="Fake Customer Care Numbers on Google Maps",
                source="Consumer Forum",
                description="Scammers are editing business details on Google Maps to replace legitimate customer care numbers with their own. Always verify numbers on official websites.",
                tags="vishing, search scam, fraud",
                date=datetime.utcnow() - timedelta(minutes=15)
            ),
            AwarenessItem(
                title="Work from Home 'Like and Earn' Fraud",
                source="Employment Exchange",
                description="Victims are asked to like YouTube videos or rate products for small payments, then lured into 'VIP tasks' requiring high-value deposits that are never returned.",
                tags="job scam, task fraud, social media",
                date=datetime.utcnow() - timedelta(minutes=20)
            ),
            AwarenessItem(
                title="SIM Swap Fraud Awareness",
                source="Telecom Authority",
                description="If your phone loses signal unexpectedly for a long duration, your SIM might have been swapped. Scammers use this to bypass 2FA for banking apps.",
                tags="sim swap, banking fraud, 2fa",
                date=datetime.utcnow() - timedelta(minutes=25)
            )
        ]
        
        db.add_all(items)
        db.commit()
        print(f"Successfully added {len(items)} dummy awareness items.")
    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_awareness()
