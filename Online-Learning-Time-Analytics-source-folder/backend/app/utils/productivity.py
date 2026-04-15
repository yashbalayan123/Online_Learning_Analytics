def calculate_productivity_score(total_learning_minutes: float, sessions_completed: int) -> float:
    if sessions_completed == 0:
        return 0.0

    average_minutes = total_learning_minutes / sessions_completed
    score = min((average_minutes / 60) * 100, 100)
    return round(score, 2)
