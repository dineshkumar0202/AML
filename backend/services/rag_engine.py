import os
import requests
from backend.services.vector_store import vector_store
from dotenv import load_dotenv

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
CLAUDE_MODEL = "claude-haiku-4-5-20251001"  # Fast and cheap for explanations

class RAGEngine:
    def get_explanation(self, transaction_details: dict, risk_score: float, flags: list) -> str:
        """
        Generate a RAG-based AML explanation using:
        1. Vector store for relevant rules context
        2. Claude API for natural language explanation
        """
        # 1. Retrieve relevant AML rules from vector store
        query = (
            f"Transaction of amount {transaction_details.get('amount')} "
            f"from {transaction_details.get('sender_upi')} "
            f"to {transaction_details.get('receiver_upi')}"
        )
        try:
            rules_result = vector_store.search_rules(query, n_results=3)
            rules_context = "\n".join(rules_result['documents'][0]) if rules_result.get('documents') else ""
        except Exception:
            rules_context = ""

        flags_text = "\n".join(f"- {f}" for f in flags) if flags else "- No flags triggered"

        prompt = f"""You are an AML (Anti-Money Laundering) Compliance Officer AI for an Indian financial institution.

Analyze this UPI transaction and explain the risk assessment clearly and concisely.

Transaction Details:
- Sender UPI: {transaction_details.get('sender_upi')}
- Receiver UPI: {transaction_details.get('receiver_upi')}
- Amount: ₹{transaction_details.get('amount'):,.2f}
- Risk Score: {risk_score}/100

Triggered Risk Flags:
{flags_text}

Relevant AML Rules/Context:
{rules_context if rules_context else "Standard RBI/FATF guidelines apply."}

Write a 2-3 sentence professional explanation of why this transaction received this risk score. 
Reference the specific flags. Be direct, factual, and actionable for a compliance officer.
Do not use bullet points — write in clear prose."""

        # 2. Call Claude API
        if not ANTHROPIC_API_KEY:
            return self._fallback_explanation(risk_score, flags)

        try:
            response = requests.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": ANTHROPIC_API_KEY,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json"
                },
                json={
                    "model": CLAUDE_MODEL,
                    "max_tokens": 300,
                    "messages": [{"role": "user", "content": prompt}]
                },
                timeout=15
            )
            if response.status_code == 200:
                data = response.json()
                return data["content"][0]["text"].strip()
            else:
                return self._fallback_explanation(risk_score, flags)
        except Exception:
            return self._fallback_explanation(risk_score, flags)

    def _fallback_explanation(self, risk_score: float, flags: list) -> str:
        if not flags:
            return (
                f"This transaction received a risk score of {risk_score}/100. "
                "No specific AML rule violations were detected and the transaction "
                "appears to fall within normal compliance parameters."
            )
        primary = flags[0] if flags else "anomalous pattern"
        return (
            f"This transaction received a risk score of {risk_score}/100, "
            f"primarily due to: {primary}. "
            f"A total of {len(flags)} risk indicator(s) were triggered. "
            "Manual review by a compliance officer is recommended."
        )

rag_engine = RAGEngine()
