"""
Statistics Router

API endpoints for dashboard task statistics.
"""

from typing import Annotated
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session
from pydantic import BaseModel

from ..database import get_session
from ..dependencies import get_current_user
from ..models import User
from ..services.stats_service import stats_service


router = APIRouter()


class DashboardStatsResponse(BaseModel):
    total: int
    active: int
    completed: int


@router.get("", response_model=DashboardStatsResponse)
async def get_dashboard_stats(
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)]
):
    """
    Get dashboard statistics for the authenticated user.

    Returns counts for total tasks, active tasks, and completed tasks.
    """
    try:
        stats = await stats_service.get_dashboard_stats(
            user_id=current_user.id,
            session=session
        )
        return DashboardStatsResponse(**stats)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve statistics: {str(e)}"
        )
