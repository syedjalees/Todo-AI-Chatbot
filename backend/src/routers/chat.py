"""
Chat Router

API endpoints for conversational AI interactions.
"""

from typing import Annotated, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session
from pydantic import BaseModel

from ..database import get_session
from ..dependencies import get_current_user
from ..models import User, LanguagePreference
from ..services.chat_service import chat_service
from sqlmodel import select


router = APIRouter()


class ChatMessageRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None


class ChatMessageResponse(BaseModel):
    conversation_id: int
    user_message_id: int
    assistant_message_id: int
    assistant_response: str
    tools_executed: list[str]
    timestamp: str


@router.post("/message", response_model=ChatMessageResponse)
async def send_chat_message(
    request: ChatMessageRequest,
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)]
):
    """
    Send a chat message and receive AI assistant response.

    The AI processes the message, executes MCP tools if needed (add_task, list_tasks, etc.),
    and returns a natural language response. Both user message and AI response are persisted.
    """
    try:
        # Get user's language preference
        language_pref = session.exec(
            select(LanguagePreference).where(LanguagePreference.user_id == current_user.id)
        ).first()

        language = language_pref.language_code if language_pref else "en"

        # Handle chat message with AI service
        result = await chat_service.handle_chat_message(
            user_message=request.message,
            user_id=current_user.id,
            language=language,
            conversation_id=request.conversation_id,
            session=session
        )

        return ChatMessageResponse(**result)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat processing failed: {str(e)}")


@router.get("/history")
async def get_chat_history(
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
    conversation_id: int,
    limit: int = 50,
    offset: int = 0
):
    """
    Retrieve paginated chat history for a specific conversation.

    Returns messages in chronological order (oldest first) with sender information.
    """
    try:
        history = await chat_service.get_chat_history(
            conversation_id=conversation_id,
            user_id=current_user.id,
            limit=limit,
            offset=offset,
            session=session
        )
        return history

    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to retrieve chat history: {str(e)}")


@router.get("/conversations")
async def list_conversations(
    current_user: Annotated[User, Depends(get_current_user)],
    session: Annotated[Session, Depends(get_session)],
    limit: int = 20,
    offset: int = 0
):
    """
    List user's conversations ordered by most recent activity.

    Useful for displaying conversation history sidebar.
    """
    try:
        conversations = await chat_service.list_conversations(
            user_id=current_user.id,
            limit=limit,
            offset=offset,
            session=session
        )
        return conversations

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list conversations: {str(e)}")
