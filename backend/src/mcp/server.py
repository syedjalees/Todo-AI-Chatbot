"""
MCP Server Implementation

Initializes the MCP server using the Official MCP SDK and registers
the 5 stateless tools for task management.

Note: This implementation provides a bridge between OpenAI function calling
and the MCP tools. The actual MCP SDK integration may require adjustments
based on the SDK's API.
"""

from typing import Dict, Any, Callable, List
from sqlmodel import Session

from .tools import add_task, list_tasks, complete_task, update_task, delete_task, delete_all_tasks
from .schemas import (
    AddTaskInput, ListTasksInput, CompleteTaskInput,
    UpdateTaskInput, DeleteTaskInput, DeleteAllTasksInput
)


class MCPToolRegistry:
    """
    Registry for MCP tools that provides OpenAI function definitions
    and executes tools with database session and user context.
    """

    def __init__(self):
        self.tools: Dict[str, Dict[str, Any]] = {}
        self._register_tools()

    def _register_tools(self):
        """Register all 6 stateless tools with their schemas."""

        # Tool 1: add_task
        self.tools["add_task"] = {
            "name": "add_task",
            "description": "Create a new task with a title and optional priority/tags",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {
                        "type": "string",
                        "description": "Task title (required, 1-255 characters)"
                    },
                    "priority": {
                        "type": "string",
                        "enum": ["high", "medium", "low"],
                        "description": "Task priority (optional, default: medium)"
                    },
                    "tags": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Task tags for categorization (optional)"
                    }
                },
                "required": ["title"]
            },
            "handler": add_task,
            "input_schema": AddTaskInput
        }

        # Tool 2: list_tasks
        self.tools["list_tasks"] = {
            "name": "list_tasks",
            "description": "List user's tasks with optional filtering by status, priority, or tags",
            "parameters": {
                "type": "object",
                "properties": {
                    "status": {
                        "type": "string",
                        "enum": ["active", "completed", "all"],
                        "description": "Filter by completion status (optional, default: all)"
                    },
                    "priority": {
                        "type": "string",
                        "enum": ["high", "medium", "low"],
                        "description": "Filter by priority level (optional)"
                    },
                    "tags": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "Filter by tags (tasks must have ALL specified tags)"
                    }
                },
                "required": []
            },
            "handler": list_tasks,
            "input_schema": ListTasksInput
        }

        # Tool 3: complete_task
        self.tools["complete_task"] = {
            "name": "complete_task",
            "description": "Mark a specific task as completed by ID",
            "parameters": {
                "type": "object",
                "properties": {
                    "task_id": {
                        "type": "integer",
                        "description": "ID of the task to complete"
                    }
                },
                "required": ["task_id"]
            },
            "handler": complete_task,
            "input_schema": CompleteTaskInput
        }

        # Tool 4: update_task
        self.tools["update_task"] = {
            "name": "update_task",
            "description": "Update task title, priority, or tags by ID",
            "parameters": {
                "type": "object",
                "properties": {
                    "task_id": {
                        "type": "integer",
                        "description": "ID of the task to update"
                    },
                    "title": {
                        "type": "string",
                        "description": "New task title"
                    },
                    "priority": {
                        "type": "string",
                        "enum": ["high", "medium", "low"],
                        "description": "New priority level"
                    },
                    "tags": {
                        "type": "array",
                        "items": {"type": "string"},
                        "description": "New tags list"
                    }
                },
                "required": ["task_id"]
            },
            "handler": update_task,
            "input_schema": UpdateTaskInput
        }

        # Tool 5: delete_task
        self.tools["delete_task"] = {
            "name": "delete_task",
            "description": "Permanently delete a task by ID",
            "parameters": {
                "type": "object",
                "properties": {
                    "task_id": {
                        "type": "integer",
                        "description": "ID of the task to delete"
                    }
                },
                "required": ["task_id"]
            },
            "handler": delete_task,
            "input_schema": DeleteTaskInput
        }

        # Tool 6: delete_all_tasks
        self.tools["delete_all_tasks"] = {
            "name": "delete_all_tasks",
            "description": "Permanently delete all tasks for the user. Use this when user says 'delete everything', 'delete all tasks', 'saare kaam delete kar do', 'saare tasks khatam kar do', or similar phrases in any language. Can optionally filter by completion status (active, completed, or all).",
            "parameters": {
                "type": "object",
                "properties": {
                    "status": {
                        "type": "string",
                        "enum": ["active", "completed", "all"],
                        "description": "Filter by completion status before deleting (optional, default: all)"
                    }
                },
                "required": []
            },
            "handler": delete_all_tasks,
            "input_schema": DeleteAllTasksInput
        }

    def get_openai_functions(self) -> List[Dict[str, Any]]:
        """
        Get OpenAI function definitions for all registered tools.

        Returns:
            List of function definitions compatible with OpenAI API
        """
        return [
            {
                "type": "function",
                "function": {
                    "name": tool["name"],
                    "description": tool["description"],
                    "parameters": tool["parameters"]
                }
            }
            for tool in self.tools.values()
        ]

    async def execute_tool(
        self,
        tool_name: str,
        arguments: Dict[str, Any],
        user_id: int,
        session: Session
    ) -> Any:
        """
        Execute a tool with the provided arguments and context.

        Args:
            tool_name: Name of the tool to execute
            arguments: Tool input arguments
            user_id: User ID from JWT context
            session: Database session

        Returns:
            Tool output (schema depends on tool)

        Raises:
            ValueError: If tool not found or execution fails
        """
        if tool_name not in self.tools:
            raise ValueError(f"Tool '{tool_name}' not found")

        tool = self.tools[tool_name]
        handler = tool["handler"]
        input_schema = tool["input_schema"]

        # Validate and parse input
        try:
            input_data = input_schema(**arguments)
        except Exception as e:
            raise ValueError(f"Invalid input for tool '{tool_name}': {str(e)}")

        # Execute tool with context
        try:
            result = await handler(input_data, user_id, session)
            return result
        except ValueError as e:
            # Re-raise validation errors
            raise
        except Exception as e:
            raise ValueError(f"Tool execution failed: {str(e)}")


# Global MCP tool registry instance
mcp_registry = MCPToolRegistry()
