"""
MCP Tool Schemas

Defines input and output schemas for the 5 MCP tools using Pydantic.
These schemas are used by the MCP server and mapped to OpenAI function definitions.
"""

from typing import Optional, List
from pydantic import BaseModel, Field


# Tool 1: add_task
class AddTaskInput(BaseModel):
    title: str = Field(..., description="Task title (required, 1-255 characters)")
    priority: Optional[str] = Field(
        default="medium",
        description="Task priority (optional, default: medium)",
        pattern="^(high|medium|low)$"
    )
    tags: Optional[List[str]] = Field(
        default=None,
        description="Task tags for categorization (optional)"
    )


class TaskOutput(BaseModel):
    id: int
    title: str
    priority: str
    tags: List[str]
    is_completed: bool
    created_at: str
    owner_id: int


# Tool 2: list_tasks
class ListTasksInput(BaseModel):
    status: Optional[str] = Field(
        default="all",
        description="Filter by completion status (optional, default: all)",
        pattern="^(active|completed|all)$"
    )
    priority: Optional[str] = Field(
        default=None,
        description="Filter by priority level (optional)",
        pattern="^(high|medium|low)$"
    )
    tags: Optional[List[str]] = Field(
        default=None,
        description="Filter by tags (tasks must have ALL specified tags)"
    )


class ListTasksOutput(BaseModel):
    tasks: List[TaskOutput]
    total: int


# Tool 3: complete_task
class CompleteTaskInput(BaseModel):
    task_id: int = Field(..., description="ID of the task to complete")


class CompleteTaskOutput(BaseModel):
    id: int
    title: str
    is_completed: bool


# Tool 4: update_task
class UpdateTaskInput(BaseModel):
    task_id: int = Field(..., description="ID of the task to update")
    title: Optional[str] = Field(default=None, description="New task title")
    priority: Optional[str] = Field(
        default=None,
        description="New priority level",
        pattern="^(high|medium|low)$"
    )
    tags: Optional[List[str]] = Field(default=None, description="New tags list")


class UpdateTaskOutput(BaseModel):
    id: int
    title: str
    priority: str
    tags: List[str]
    updated_at: str


# Tool 5: delete_task
class DeleteTaskInput(BaseModel):
    task_id: int = Field(..., description="ID of the task to delete")


class DeleteTaskOutput(BaseModel):
    success: bool
    task_id: int
    message: str


# Tool 6: delete_all_tasks
class DeleteAllTasksInput(BaseModel):
    status: Optional[str] = Field(
        default="all",
        description="Filter by completion status before deleting (optional, default: all)",
        pattern="^(active|completed|all)$"
    )


class DeleteAllTasksOutput(BaseModel):
    success: bool
    deleted_count: int
    message: str
    deleted_task_ids: List[int]
