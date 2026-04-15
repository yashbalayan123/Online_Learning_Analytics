from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.session import LearningSession
from app.models.user import User
from app.schemas.session_schema import SessionCreate


def start_session(db: Session, payload: SessionCreate) -> LearningSession:
    user = db.query(User).filter(User.id == payload.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found.",
        )

    session = LearningSession(
        user_id=payload.user_id,
        topic=payload.topic,
        course=payload.course,
        activity_type=payload.activity_type,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session


def end_session(db: Session, session_id: int, end_time: datetime | None = None) -> LearningSession:
    session = db.query(LearningSession).filter(LearningSession.id == session_id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found.",
        )

    if session.end_time is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Session is already closed.",
        )

    session.end_time = end_time or datetime.utcnow()
    session.status = "completed"
    db.commit()
    db.refresh(session)
    return session


def list_sessions(db: Session, user_id: int | None = None) -> list[LearningSession]:
    query = db.query(LearningSession)
    if user_id is not None:
        query = query.filter(LearningSession.user_id == user_id)
    return query.order_by(LearningSession.start_time.desc()).all()
