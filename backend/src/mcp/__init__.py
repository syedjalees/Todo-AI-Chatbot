"""
MCP (Model Context Protocol) Module

This module implements the MCP server and tools for AI-powered task management.
Tools are stateless and connect to the database via SQLModel.

Components:
- server.py: MCP server initialization using Official MCP SDK
- tools.py: 5 stateless tools (add_task, list_tasks, complete_task, update_task, delete_task)
- schemas.py: MCP tool input/output schemas
"""

__all__ = ["server", "tools", "schemas"]
