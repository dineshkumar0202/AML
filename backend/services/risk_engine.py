from backend.models.base import Transaction
from sqlalchemy.orm import Session
from datetime import datetime, timedelta

# High-risk UPI patterns and known blacklisted IDs
BLACKLISTED_UPIS = {
    "suspicious@upi", "fraud@paytm", "mule@okhdfc", "shell@ybl"
}

# High-risk receiver keywords
HIGH_RISK_KEYWORDS = ["casino", "crypto", "forex", "offshore", "unknown"]

class RiskEngine:
    def calculate_score(self, transaction: dict, db: Session):
        score = 0
        reasons = []

        amount = float(transaction.get('amount', 0))
        sender = transaction.get('sender_upi', '')
        receiver = transaction.get('receiver_upi', '')

        # Give a small non-zero deterministic base score for unknown users/numbers
        import hashlib
        sender_hash = int(hashlib.md5(sender.encode()).hexdigest(), 16)
        score = 5 + (sender_hash % 20)  # Baseline 5-24 points


        # 1. Amount thresholds (RBI guidelines)
        if amount >= 1000000:  # 10 Lakh
            score += 60
            reasons.append("Extremely High Value (>=₹10L) — Enhanced Due Diligence Required")
        elif amount >= 100000:  # 1 Lakh
            score += 40
            reasons.append("High Transaction Value (>=₹1L)")
        elif amount >= 50000:
            score += 20
            reasons.append("Medium-High Value (>=₹50K)")

        # 2. Structuring detection — just-below threshold amounts
        structuring_amounts = [49000, 49500, 99000, 99500, 499000, 499500]
        if any(abs(amount - sa) < 500 for sa in structuring_amounts):
            score += 35
            reasons.append("Potential Structuring — Amount just below reporting threshold")

        # 3. Velocity check — transactions in last 1 hour
        one_hour_ago = datetime.utcnow() - timedelta(hours=1)
        recent_count = db.query(Transaction).filter(
            Transaction.sender_upi == sender,
            Transaction.timestamp >= one_hour_ago
        ).count()

        if recent_count >= 10:
            score += 40
            reasons.append(f"Very High Velocity — {recent_count} transactions in last hour")
        elif recent_count >= 5:
            score += 25
            reasons.append(f"High Velocity — {recent_count} transactions in last hour")
        elif recent_count >= 3:
            score += 10
            reasons.append(f"Moderate Velocity — {recent_count} transactions in last hour")

        # 4. Daily volume check
        today_start = datetime.utcnow().replace(hour=0, minute=0, second=0)
        daily_txns = db.query(Transaction).filter(
            Transaction.sender_upi == sender,
            Transaction.timestamp >= today_start
        ).all()
        daily_volume = sum(t.amount for t in daily_txns)

        if daily_volume >= 500000:
            score += 30
            reasons.append(f"Extreme Daily Volume — ₹{daily_volume:,.0f} sent today")
        elif daily_volume >= 200000:
            score += 15
            reasons.append(f"High Daily Volume — ₹{daily_volume:,.0f} sent today")

        # 5. Blacklisted receiver
        if receiver.lower() in BLACKLISTED_UPIS:
            score += 80
            reasons.append(f"Blacklisted Receiver: {receiver}")

        # 6. High-risk keyword in UPI handle
        receiver_lower = receiver.lower()
        for keyword in HIGH_RISK_KEYWORDS:
            if keyword in receiver_lower or keyword in sender.lower():
                score += 20
                reasons.append(f"High-risk keyword detected in UPI handle: '{keyword}'")
                break

        # 7. Round number suspicion (money laundering often uses round sums)
        if amount >= 10000 and amount % 10000 == 0:
            score += 10
            reasons.append("Suspiciously round amount — common in layering schemes")

        # 8. Self-transfer pattern check
        if sender.split('@')[0] == receiver.split('@')[0]:
            score += 15
            reasons.append("Potential self-transfer pattern detected")

        return min(score, 100), reasons

risk_engine = RiskEngine()
