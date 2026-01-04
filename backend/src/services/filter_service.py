"""
Filter Service

Handles multi-filter query logic for task filtering by priority, status, and tags.
"""

from typing import Optional, List
from sqlmodel import Session, select
from ..models import Task


class FilterService:
    """Service for filtering tasks with multiple criteria."""

    async def get_filtered_tasks(
        self,
        user_id: int,
        priority: Optional[str],
        status: Optional[str],
        tags: Optional[List[str]],
        session: Session
    ) -> List[Task]:
        """
        Get user's tasks with optional filters applied.

        Args:
            user_id: User ID
            priority: Optional priority filter (high, medium, low)
            status: Optional status filter (active, completed, all)
            tags: Optional tags to filter by (tasks must have ALL specified tags)
            session: Database session

        Returns:
            List of tasks matching all filter criteria
        """
        # Base query for user's tasks
        query = select(Task).where(Task.owner_id == user_id)

        # Apply priority filter
        if priority and priority in ["high", "medium", "low"]:
            query = query.where(Task.priority == priority)

        # Apply status filter
        if status == "active":
            query = query.where(Task.is_completed == False)
        elif status == "completed":
            query = query.where(Task.is_completed == True)
        # "all" or None = no status filter

        # Apply tags filter (task must have ALL specified tags)
        if tags and len(tags) > 0:
            for tag in tags:
                # PostgreSQL JSONB array containment check
                query = query.where(Task.tags.contains([tag]))

        # Order by creation date (most recent first)
        query = query.order_by(Task.created_at.desc())

        # Execute query
        results = session.exec(query).all()

        return results


# Global filter service instance
filter_service = FilterService()
