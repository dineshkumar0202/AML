# AML-Guard AI 🛡️

An AI-powered Anti-Money Laundering compliance system for Indian financial institutions. Analyzes UPI transactions in real-time, detects suspicious patterns, and provides AI-generated explanations via RAG.

## Tech Stack

**Backend:** FastAPI · SQLAlchemy · SQLite · ChromaDB · Sentence Transformers · Claude API (Anthropic)  
**Frontend:** React 19 · TypeScript · Tailwind CSS · Recharts · Framer Motion

## Features

- 🔍 **Real-time Transaction Analysis** — Risk scoring with 8+ detection patterns
- 🤖 **AI Explanations** — RAG pipeline using ChromaDB + Claude for compliance-grade reasoning
- 👮 **Role-Based Access** — JWT auth with admin/user roles
- 📊 **Live Dashboard** — Transaction trends, flagged alerts, model accuracy
- 🔎 **UPI Profile Search** — Full transaction history and risk profile per UPI ID
- 📋 **AML Rule Manager** — Add/delete compliance rules (admin only, auth-protected)
- 📰 **News & Alerts** — Live AML news via NewsAPI + curated security alerts
- 🔄 **Analyst Feedback Loop** — True/false positive feedback to track model accuracy

## Risk Detection Patterns

| Pattern | Trigger |
|---|---|
| High Value | >= ₹1L (40 pts), >= ₹10L (60 pts) |
| Structuring | Amounts just below ₹50K/₹1L/₹5L thresholds |
| Velocity | >3 transactions/hour from same sender |
| Daily Volume | >₹2L in one day from same sender |
| Blacklisted UPI | Match against known fraud UPIs |
| Round Number | Suspiciously round amounts (common in layering) |
| High-risk Keywords | UPI handles containing casino, crypto, offshore, etc. |
| Self-Transfer | Same user prefix on sender and receiver |

## Setup

### Backend

```bash
cd backend
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env: add ANTHROPIC_API_KEY, change JWT_SECRET_KEY

# Create admin account
python create_admin.py

# Start server
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit `http://localhost:5173` — API runs on `http://localhost:8000`  
Swagger docs: `http://localhost:8000/docs`

## Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite or PostgreSQL URL |
| `CHROMA_DB_PATH` | Path for vector DB persistence |
| `ANTHROPIC_API_KEY` | For AI-powered explanations (optional, has fallback) |
| `JWT_SECRET_KEY` | **Change this in production** — use `openssl rand -hex 32` |
| `NEWS_API_KEY` | NewsAPI.org key (optional, has curated fallback) |

## Running Tests

```bash
cd backend
pytest tests/ -v
```

## Security Notes

- Never commit `.env` — it's in `.gitignore`
- Admin endpoints (`/api/admin/*`) require `role=admin` JWT
- Rotate `JWT_SECRET_KEY` periodically in production
- Use PostgreSQL in production (not SQLite)
