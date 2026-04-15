from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.session_schema import SessionCreate, SessionEnd, SessionRead
from app.services.session_service import end_session, list_sessions, start_session

router = APIRouter()


@router.post("/start", response_model=SessionRead)
def start_session_endpoint(payload: SessionCreate, db: Session = Depends(get_db)) -> SessionRead:
    return start_session(db, payload)


@router.post("/{session_id}/end", response_model=SessionRead)
def end_session_endpoint(
    session_id: int,
    payload: SessionEnd,
    db: Session = Depends(get_db),
) -> SessionRead:
    return end_session(db, session_id, payload.end_time)


@router.get("/", response_model=list[SessionRead])
def list_sessions_endpoint(user_id: int | None = None, db: Session = Depends(get_db)) -> list[SessionRead]:
    return list_sessions(db, user_id)
