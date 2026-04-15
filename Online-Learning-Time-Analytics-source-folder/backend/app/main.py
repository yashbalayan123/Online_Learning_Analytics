from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.db import base  # noqa: F401
from app.db.database import Base, engine
from app.routes.analytics_routes import router as analytics_router
from app.routes.session_routes import router as session_router
from app.routes.user_routes import router as user_router

Base.metadata.create_all(bind=engine)
static_dir = Path(__file__).parent / "static"

app = FastAPI(
    title="Online Learning Time Analytics",
    description="EdTech analytics API for learning session integration and reporting.",
    version="1.0.0",
)

app.include_router(user_router, prefix="/users", tags=["Users"])
app.include_router(session_router, prefix="/sessions", tags=["Sessions"])
app.include_router(analytics_router, prefix="/analytics", tags=["Analytics"])
app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/", tags=["Health"])
def root() -> FileResponse:
    return FileResponse(static_dir / "index.html")


@app.get("/health", tags=["Health"])
def health() -> dict[str, str]:
    return {"message": "Online Learning Time Analytics API is running"}

"""cd backend
source .venv/bin/activate
python -m uvicorn app.main:app --reload --reload-dir app"""