from datetime import datetime


def session_minutes(start_time: datetime, end_time: datetime | None) -> float:
    if end_time is None:
        return 0.0
    return max((end_time - start_time).total_seconds() / 60, 0.0)
