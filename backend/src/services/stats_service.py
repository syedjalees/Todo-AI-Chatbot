"""
Statistics Service

Computes dashboard statistics for task management.
"""

from typing import Dict, Any
from sqlmodel import Session, select, func
from ..models import Task


class StatsService:
    """Service for computing dashboard task statistics."""

    async def get_dashboard_stats(
        self,
        user_id: int,
        session: Session
    ) -> Dict[str, int]:
        """
        Compute dashboard statistics for a user.

        Args:
            user_id: User ID
            session: Database session

        Returns:
            Dict with total, active, and completed task counts
        """
        # Single optimized query with COUNT FILTER
        result = session.exec(
            select(
                func.count(Task.id).label('total'),
                func.count(Task.id).filter(Task.is_completed == False).label('active'),
                func.count(Task.id).filter(Task.is_completed == True).label('completed')
            ).where(Task.owner_id == user_id)
        ).first()

        return {
            "total": result.total if result else 0,
            "active": result.active if result else 0,
            "completed": result.completed if result else 0
        }


# Global stats service instance
stats_service = StatsService()
