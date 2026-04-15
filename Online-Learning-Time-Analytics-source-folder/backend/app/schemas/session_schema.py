from datetime import datetime

from pydantic import BaseModel


class SessionCreate(BaseModel):
    user_id: int
    topic: str
    course: str
    activity_type: str


class SessionEnd(BaseModel):
    end_time: datetime | None = None


class SessionRead(BaseModel):
    id: int
    user_id: int
    topic: str
    course: str
    activity_type: str
    start_time: datetime
    end_time: datetime | None
    status: str

    model_config = {"from_attributes": True}
