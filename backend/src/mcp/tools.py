"""
MCP Tools Implementation

5 stateless tools for AI-powered task management.
Each tool receives user_id from context (extracted from JWT) and performs
database operations via SQLModel.

Constitutional requirement: All tools MUST be stateless.
"""

from typing import Optional, List
from sqlmodel import Session, select, func
from datetime import datetime

from ..models import Task
from .schemas import (
    AddTaskInput, TaskOutput,
    ListTasksInput, ListTasksOutput,
    CompleteTaskInput, CompleteTaskOutput,
    UpdateTaskInput, UpdateTaskOutput,
    DeleteTaskInput, DeleteTaskOutput,
    DeleteAllTasksInput, DeleteAllTasksOutput
)


async def add_task(
    input_data: AddTaskInput,
    user_id: int,
    session: Session
) -> TaskOutput:
    """
    Create a new task with title and optional priority/tags.

    Args:
        input_data: Task creation parameters
        user_id: Owner user ID (injected from JWT context)
        session: Database session

    Returns:
        Created task with all fields
    """
    # Create new task
    new_task = Task(
        title=input_data.title,
        priority=input_data.priority or "medium",
        tags=input_data.tags or [],
        is_completed=False,
        owner_id=user_id
    )

    session.add(new_task)
    session.commit()
    session.refresh(new_task)

    # Return task output
    return TaskOutput(
        id=new_task.id,
        title=new_task.title,
        priority=new_task.priority or "medium",
        tags=new_task.tags or [],
        is_completed=new_task.is_completed,
        created_at=new_task.created_at.isoformat(),
        owner_id=new_task.owner_id
    )


async def list_tasks(
    input_data: ListTasksInput,
    user_id: int,
    session: Session
) -> ListTasksOutput:
    """
    List user's tasks with optional filtering by status, priority, or tags.

    Args:
        input_data: Filter parameters
        user_id: Owner user ID (injected from JWT context)
        session: Database session

    Returns:
        List of tasks matching filters
    """
    # Base query for user's tasks
    query = select(Task).where(Task.owner_id == user_id)

    # Apply status filter
    if input_data.status == "active":
        query = query.where(Task.is_completed == False)
    elif input_data.status == "completed":
        query = query.where(Task.is_completed == True)
    # "all" = no filter

    # Apply priority filter
    if input_data.priority:
        query = query.where(Task.priority == input_data.priority)

    # Apply tags filter (tasks must have ALL specified tags)
    if input_data.tags:
        for tag in input_data.tags:
            query = query.where(Task.tags.contains([tag]))

    # Order by creation date (most recent first)
    query = query.order_by(Task.created_at.desc())

    # Execute query
    results = session.exec(query).all()

    # Convert to output format
    task_outputs = [
        TaskOutput(
            id=task.id,
            title=task.title,
            priority=task.priority or "medium",
            tags=task.tags or [],
            is_completed=task.is_completed,
            created_at=task.created_at.isoformat(),
            owner_id=task.owner_id
        )
        for task in results
    ]

    return ListTasksOutput(tasks=task_outputs, total=len(task_outputs))


async def complete_task(
    input_data: CompleteTaskInput,
    user_id: int,
    session: Session
) -> CompleteTaskOutput:
    """
    Mark a specific task as completed by ID.

    Args:
        input_data: Task ID to complete
        user_id: Owner user ID (injected from JWT context)
        session: Database session

    Returns:
        Updated task with is_completed=True

    Raises:
        ValueError: If task not found or user doesn't own the task
    """
    # Find task with ownership validation
    task = session.exec(
        select(Task).where(
            Task.id == input_data.task_id,
            Task.owner_id == user_id
        )
    ).first()

    if not task:
        raise ValueError(f"Task {input_data.task_id} not found or you don't have permission to complete it")

    # Update completion status
    task.is_completed = True
    task.updated_at = datetime.utcnow()

    session.add(task)
    session.commit()
    session.refresh(task)

    return CompleteTaskOutput(
        id=task.id,
        title=task.title,
        is_completed=task.is_completed
    )


async def update_task(
    input_data: UpdateTaskInput,
    user_id: int,
    session: Session
) -> UpdateTaskOutput:
    """
    Update task title, priority, or tags by ID.

    Args:
        input_data: Task ID and fields to update
        user_id: Owner user ID (injected from JWT context)
        session: Database session

    Returns:
        Updated task with new field values

    Raises:
        ValueError: If task not found or user doesn't own the task
    """
    # Find task with ownership validation
    task = session.exec(
        select(Task).where(
            Task.id == input_data.task_id,
            Task.owner_id == user_id
        )
    ).first()

    if not task:
        raise ValueError(f"Task {input_data.task_id} not found or you don't have permission to update it")

    # Update fields (only if provided)
    if input_data.title is not None:
        task.title = input_data.title
    if input_data.priority is not None:
        task.priority = input_data.priority
    if input_data.tags is not None:
        task.tags = input_data.tags

    task.updated_at = datetime.utcnow()

    session.add(task)
    session.commit()
    session.refresh(task)

    return UpdateTaskOutput(
        id=task.id,
        title=task.title,
        priority=task.priority or "medium",
        tags=task.tags or [],
        updated_at=task.updated_at.isoformat()
    )


async def delete_task(
    input_data: DeleteTaskInput,
    user_id: int,
    session: Session
) -> DeleteTaskOutput:
    """
    Permanently delete a task by ID.

    Args:
        input_data: Task ID to delete
        user_id: Owner user ID (injected from JWT context)
        session: Database session

    Returns:
        Success status and confirmation message

    Raises:
        ValueError: If task not found or user doesn't own the task
    """
    # Find task with ownership validation
    task = session.exec(
        select(Task).where(
            Task.id == input_data.task_id,
            Task.owner_id == user_id
        )
    ).first()

    if not task:
        raise ValueError(f"Task {input_data.task_id} not found or you don't have permission to delete it")

    # Store task ID before deletion
    task_id = task.id

    # Delete task
    session.delete(task)
    session.commit()

    return DeleteTaskOutput(
        success=True,
        task_id=task_id,
        message=f"Task {task_id} deleted successfully"
    )


async def delete_all_tasks(
    input_data: DeleteAllTasksInput,
    user_id: int,
    session: Session
) -> DeleteAllTasksOutput:
    """
    Permanently delete all tasks for a user, optionally filtered by status.

    Args:
        input_data: Optional status filter (active, completed, or all)
        user_id: Owner user ID (injected from JWT context)
        session: Database session

    Returns:
        Success status, count of deleted tasks, and list of deleted IDs
    """
    # Build base query for user's tasks
    query = select(Task).where(Task.owner_id == user_id)

    # Apply status filter if provided
    if input_data.status == "active":
        query = query.where(Task.is_completed == False)
    elif input_data.status == "completed":
        query = query.where(Task.is_completed == True)
    # "all" = no filter

    # Fetch all matching tasks
    tasks = session.exec(query).all()

    # Store task IDs before deletion
    deleted_task_ids = [task.id for task in tasks]

    # Delete tasks one by one (as per requirement)
    for task in tasks:
        session.delete(task)

    session.commit()

    return DeleteAllTasksOutput(
        success=True,
        deleted_count=len(deleted_task_ids),
        message=f"Successfully deleted {len(deleted_task_ids)} task(s)",
        deleted_task_ids=deleted_task_ids
    )
