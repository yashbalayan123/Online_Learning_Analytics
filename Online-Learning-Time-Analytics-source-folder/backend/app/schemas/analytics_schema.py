from pydantic import BaseModel


class TopicBreakdown(BaseModel):
    topic: str
    total_minutes: float


class CourseBreakdown(BaseModel):
    course: str
    total_minutes: float


class AnalyticsResponse(BaseModel):
    user_id: int
    total_learning_minutes: float
    average_session_minutes: float
    sessions_completed: int
    productivity_score: float
    study_streak_days: int
    top_topic: str | None
    topic_breakdown: list[TopicBreakdown]
    course_breakdown: list[CourseBreakdown]
