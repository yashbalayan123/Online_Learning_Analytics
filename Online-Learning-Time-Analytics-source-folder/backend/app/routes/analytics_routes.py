from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.dependencies import get_db
from app.schemas.analytics_schema import AnalyticsResponse
from app.services.analytics_service import get_user_analytics

router = APIRouter()


@router.get("/{user_id}", response_model=AnalyticsResponse)
def get_analytics_endpoint(user_id: int, db: Session = Depends(get_db)) -> AnalyticsResponse:
    return get_user_analytics(db, user_id)
