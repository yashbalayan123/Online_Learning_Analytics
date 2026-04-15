from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String

from app.db.database import Base


class AnalyticsSnapshot(Base):
    __tablename__ = "analytics_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True, nullable=False)
    total_learning_minutes = Column(Float, nullable=False, default=0.0)
    average_session_minutes = Column(Float, nullable=False, default=0.0)
    productivity_score = Column(Float, nullable=False, default=0.0)
    top_topic = Column(String(150), nullable=True)
    generated_at = Column(DateTime, default=datetime.utcnow, nullable=False)
