from collections import defaultdict
from datetime import date

from sqlalchemy.orm import Session

from app.models.session import LearningSession
from app.schemas.analytics_schema import AnalyticsResponse, CourseBreakdown, TopicBreakdown
from app.utils.productivity import calculate_productivity_score
from app.utils.time_utils import session_minutes


def get_user_analytics(db: Session, user_id: int) -> AnalyticsResponse:
    sessions = (
        db.query(LearningSession)
        .filter(LearningSession.user_id == user_id)
        .order_by(LearningSession.start_time.asc())
        .all()
    )

    completed_sessions = [session for session in sessions if session.end_time is not None]
    total_learning_minutes = sum(session_minutes(session.start_time, session.end_time) for session in completed_sessions)
    sessions_completed = len(completed_sessions)
    average_session_minutes = round(total_learning_minutes / sessions_completed, 2) if sessions_completed else 0.0

    topic_totals: dict[str, float] = defaultdict(float)
    course_totals: dict[str, float] = defaultdict(float)
    learning_days: set[date] = set()

    for session in completed_sessions:
        minutes = session_minutes(session.start_time, session.end_time)
        topic_totals[session.topic] += minutes
        course_totals[session.course] += minutes
        learning_days.add(session.start_time.date())

    top_topic = max(topic_totals, key=topic_totals.get) if topic_totals else None
    productivity_score = calculate_productivity_score(total_learning_minutes, sessions_completed)

    return AnalyticsResponse(
        user_id=user_id,
        total_learning_minutes=round(total_learning_minutes, 2),
        average_session_minutes=average_session_minutes,
        sessions_completed=sessions_completed,
        productivity_score=productivity_score,
        study_streak_days=len(learning_days),
        top_topic=top_topic,
        topic_breakdown=[
            TopicBreakdown(topic=topic, total_minutes=round(total_minutes, 2))
            for topic, total_minutes in sorted(topic_totals.items(), key=lambda item: item[1], reverse=True)
        ],
        course_breakdown=[
            CourseBreakdown(course=course, total_minutes=round(total_minutes, 2))
            for course, total_minutes in sorted(course_totals.items(), key=lambda item: item[1], reverse=True)
        ],
    )
