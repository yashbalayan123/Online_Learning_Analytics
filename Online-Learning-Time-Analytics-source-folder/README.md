# Online Learning Time Analytics

An EdTech project that integrates learning session data and turns it into actionable learning analytics through a FastAPI backend and a browser-based dashboard.

## Objective

- Integrate student learning session data
- Track course, topic, and activity-level time usage
- Generate analytics for students, mentors, and educators

## Tech Stack

- Python
- FastAPI
- SQLAlchemy
- Vanilla HTML, CSS, and JavaScript frontend
- SQLite for local development
- Pandas for future analytics extensions

## Project Structure

```text
backend/
  app/
    config.py
    main.py
    db/
    models/
    routes/
    schemas/
    services/
    static/
    utils/
  requirements.txt
README.md
```

## Features Included

- User creation and listing
- Learning session start and end tracking
- Interactive dashboard served from the FastAPI app
- Analytics endpoint for:
  - total learning time
  - average session duration
  - topic breakdown
  - course breakdown
  - productivity score
  - study streak day count

## Run Locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Open the dashboard at [http://127.0.0.1:8000/](http://127.0.0.1:8000/) and the API docs at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

## Suggested Next Steps

1. Add PostgreSQL and Alembic migrations.
2. Build a React dashboard with charts for daily and weekly trends.
3. Add idle-time detection and recommendation rules.
4. Store analytics snapshots for historical comparisons.
