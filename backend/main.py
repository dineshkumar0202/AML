from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import data_input, search, analyze, admin, feedback, feeds, auth
from backend.routers import dashboard
from backend.database import engine, Base
from backend.models.user import User  # Import to create table

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AML-Guard AI",
    description="Risk-Aware Anti-Money Laundering Compliance System",
    version="2.0.0"
)

# CORS Setup
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5175",
    "http://127.0.0.1:5175",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(data_input.router)
app.include_router(search.router)
app.include_router(analyze.router)
app.include_router(admin.router)
app.include_router(feedback.router)
app.include_router(feeds.router)
app.include_router(dashboard.router)

@app.get("/")
def read_root():
    return {"message": "AML-Guard AI API v2.0", "docs": "/docs"}

@app.get("/health")
def health_check():
    return {"status": "ok", "version": "2.0.0"}
