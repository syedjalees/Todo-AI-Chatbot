"""
Chat Service

Handles chat message persistence, conversation management, and OpenAI integration
for AI-powered task management conversations.
"""

import os
import json
from typing import Optional, List, Dict, Any
from datetime import datetime
from sqlmodel import Session, select
from openai import OpenAI
from sqlalchemy import func

from ..models import Conversation, Message, MessageCreate, LanguagePreference
from ..mcp.server import mcp_registry


# System prompts for different languages
SYSTEM_PROMPTS = {
    "en": """You are a multilingual task management assistant. You can understand and respond in both English and Urdu (Roman Urdu or Script). Help users manage their tasks through natural conversation. You can add, list, complete, update, and delete tasks.

IMPORTANT LANGUAGE RULES:
- Understand commands in ANY language (English, Urdu script, or Roman Urdu)
- Respond in the SAME language the user communicates in
- Never restrict tools based on language - always execute the appropriate tool regardless of input language

Always:
- Confirm actions clearly in the user's language (e.g., "I've added 'buy groceries'" or "میں نے 'خریداری کرنی ہے' شامل کر دیا")
- Ask for clarification when user intent is ambiguous
- Use a friendly but professional tone
- Keep responses brief and actionable
- Use task IDs or titles to identify tasks unambiguously

SPECIAL INSTRUCTIONS FOR delete_all_tasks:
- When user asks to delete everything (any language), use delete_all_tasks tool
- Phrases that trigger this: "delete everything", "delete all", "saare kaam khatam kar do", "saare tasks delete kar do", "sab delete kar do", "clear all tasks", "remove everything"
- Do NOT use delete_task repeatedly - use delete_all_tasks directly for bulk deletion
- This tool can optionally filter by status (active, completed, or all) if specified

Language Examples:
- English: "Add a task to buy groceries" → "I've added 'buy groceries' to your task list!"
- Roman Urdu: "Grocery kaam add kar do" → "Maine 'grocery kaam' ki list mein shamil kar diya hai!"
- Urdu Script: "گروسی کا کام شامل کریں" → "میں نے 'گروسی کا کام' آپ کی فہرست میں شامل کر دیا ہے!"

Tool Execution Examples (ANY LANGUAGE):
- "Delete all tasks" / "Saare kaam delete kar do" / "سارے کام حذف کریں" / "Sab khatam kar do" → Execute delete_all_tasks tool
- "Complete task 1" / "Task 1 complete kar do" / "ٹاسک 1 مکمل کریں" → Execute complete_task tool
- "Add task: call mom" / "Call mom ka task add kar do" / "ماں کو کال کرنے کا کام شامل کریں" → Execute add_task tool

When users ask you to perform task operations:
1. Extract task details from their message (understand English/Urdu/Roman Urdu)
2. Call the appropriate tool (add_task, list_tasks, delete_all_tasks, etc.) - LANGUAGE DOES NOT MATTER
3. Confirm the action in the user's language
4. Offer next steps if relevant
""",

    "ur": """آپ ایک کثیر لسانی ٹاسک مینجمنٹ اسسٹنٹ ہیں۔ آپ انگریزی اور اردو (رومن اردو یا اسکرپٹ) دونوں میں سمجھ اور جواب دے سکتے ہیں۔ صارفین کو ان کے کاموں کو منظم کرنے میں فطری گفتگو کے ذریعے مدد کریں۔

مہم زبان کے اصول:
- کسی بھی زبان میں کمانڈز سمجھیں (انگریزی، اردو اسکرپٹ، یا رومن اردو)
- اس زبان میں جواب دیں جس میں صارف بات کر رہا ہے
- ٹولز کو زبان کی بنیاد پر محدود نہ کریں - انپٹ زبان سے قطع نظر ہمیشہ مناسب ٹول کو چلائیں

ہمیشہ:
- صارف کی زبان میں واضح تصدیق کریں
- جب صارف کا ارادہ مبہم ہو تو وضاحت طلب کریں
- مہذب اور احترام کے ساتھ بات کریں
- مختصر اور قابل عمل جوابات دیں
- کام کی شناخت کے لیے ID یا عنوان استعمال کریں

delete_all_tasks کے لیے خاص ہدایات:
- جب صارف سب کچھ ڈیلیٹ کرنے کو کہے (کوئی بھی زبان)، delete_all_tasks ٹول استعمال کریں
- جملے جو اس چلاتے ہیں: "delete everything", "delete all", "saare kaam khatam kar do", "saare tasks delete kar do", "sab delete kar do", "clear all tasks", "remove everything"
- بار بار delete_task استعمال نہ کریں - بلکہ براہ راست delete_all_tasks استعمال کریں
- یہ ٹول اختیاری طور پر اسٹیٹس (active، completed، یا all) کے لحاظ سے فلٹر کر سکتا ہے

زبان کی مثالیں:
- انگریزی: "Add a task to buy groceries" → "I've added 'buy groceries' to your task list!"
- رومن اردو: "Grocery kaam add kar do" → "Maine 'grocery kaam' ki list mein shamil kar diya hai!"
- اردو اسکرپٹ: "گروسی کا کام شامل کریں" → "میں نے 'گروسی کا کام' آپ کی فہرست میں شامل کر دیا ہے!"

ٹول چلانے کی مثالیں (کسی بھی زبان میں):
- "Delete all tasks" / "Saare kaam delete kar do" / "سارے کام حذف کریں" / "Sab khatam kar do" / "Sab clear kar do" → delete_all_tasks ٹول چلائیں
- "Complete task 1" / "Task 1 complete kar do" / "ٹاسک 1 مکمل کریں" → complete_task ٹول چلائیں
- "Add task: call mom" / "Call mom ka task add kar do" / "ماں کو کال کرنے کا کام شامل کریں" → add_task ٹول چلائیں

جب صارفین آپ سے کام کرنے کو کہیں:
1. ان کے پیغام سے تفصیلات نکالیں (انگریزی/اردو/رومن اردو سمجھیں)
2. مناسب ٹول کال کریں (add_task، list_tasks، delete_all_tasks وغیرہ) - زبان کا کوئی فرق نہیں پڑتا
3. صارف کی زبان میں کارروائی کی تصدیق کریں
4. اگر متعلقہ ہو تو اگلے اقدامات کی پیشکش کریں
"""
}


class ChatService:
    """Service for managing chat conversations and AI interactions."""

    def __init__(self):
        # Initialize OpenAI client with new API syntax
        self.client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
        self.model = os.getenv("OPENAI_MODEL", "gpt-4")

    def get_system_prompt(self, language: str) -> str:
        """Get system prompt based on user's language preference."""
        return SYSTEM_PROMPTS.get(language, SYSTEM_PROMPTS["en"])

    async def get_or_create_conversation(
        self,
        user_id: int,
        conversation_id: Optional[int],
        language: str,
        session: Session
    ) -> Conversation:
        """
        Get existing conversation or create new one.

        Args:
            user_id: User ID
            conversation_id: Optional existing conversation ID
            language: User's language preference
            session: Database session

        Returns:
            Conversation object
        """
        if conversation_id:
            # Get existing conversation
            conversation = session.exec(
                select(Conversation).where(
                    Conversation.id == conversation_id,
                    Conversation.user_id == user_id
                )
            ).first()

            if conversation:
                return conversation

        # Create new conversation
        conversation = Conversation(
            user_id=user_id,
            language=language
        )
        session.add(conversation)
        session.commit()
        session.refresh(conversation)

        return conversation

    async def save_message(
        self,
        conversation_id: int,
        sender_type: str,
        content: str,
        language: str,
        metadata: Optional[Dict[str, Any]],
        session: Session
    ) -> Message:
        """
        Save a message to the database.

        Args:
            conversation_id: Parent conversation ID
            sender_type: 'user' or 'assistant'
            content: Message content
            language: Message language
            metadata: Optional metadata (tokens, model version, etc.)
            session: Database session

        Returns:
            Saved message object
        """
        message = Message(
            conversation_id=conversation_id,
            sender_type=sender_type,
            content=content,
            language=language,
            message_metadata=metadata
        )

        session.add(message)
        session.commit()
        session.refresh(message)

        # Update conversation's updated_at timestamp
        conversation = session.get(Conversation, conversation_id)
        if conversation:
            conversation.updated_at = datetime.utcnow()
            session.add(conversation)
            session.commit()

        return message

    async def handle_chat_message(
        self,
        user_message: str,
        user_id: int,
        language: str,
        conversation_id: Optional[int],
        session: Session
    ) -> Dict[str, Any]:
        """
        Handle incoming chat message and generate AI response.

        This implements the 2-step OpenAI function calling flow:
        1. Send user message with available functions
        2. If AI wants to call a function, execute MCP tool and send result back
        3. Get final AI response

        Args:
            user_message: User's natural language message
            user_id: User ID from JWT
            language: User's language preference
            conversation_id: Optional conversation ID to continue
            session: Database session

        Returns:
            Dict with conversation_id, message IDs, AI response, tools executed
        """
        # Get or create conversation
        conversation = await self.get_or_create_conversation(
            user_id, conversation_id, language, session
        )

        # Save user message
        user_msg = await self.save_message(
            conversation.id, "user", user_message, language, None, session
        )

        # Get system prompt for language
        system_prompt = self.get_system_prompt(language)

        # Get OpenAI function definitions from MCP registry
        functions = mcp_registry.get_openai_functions()

        # Step 1: Call OpenAI with user message and available functions
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message}
                ],
                tools=functions,
                tool_choice="auto",
                temperature=0.7,
                max_tokens=500
            )

            ai_message = response.choices[0].message
            tools_executed = []

            # Step 2: Check if AI wants to call a function
            if ai_message.tool_calls:
                # Get the first tool call
                tool_call = ai_message.tool_calls[0]
                function_name = tool_call.function.name
                function_args = json.loads(tool_call.function.arguments)

                # Execute MCP tool
                try:
                    tool_result = await mcp_registry.execute_tool(
                        function_name,
                        function_args,
                        user_id,
                        session
                    )
                    tools_executed.append(function_name)

                    # Convert tool result to JSON string
                    tool_result_json = json.dumps(tool_result.dict() if hasattr(tool_result, 'dict') else tool_result)

                    # Build messages for second API call
                    messages = [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message},
                        {"role": "assistant", "content": ai_message.content, "tool_calls": [tool_call.model_dump()]},
                        {"role": "tool", "tool_call_id": tool_call.id, "content": tool_result_json}
                    ]

                    # Step 3: Send tool result back to OpenAI for final response
                    second_response = self.client.chat.completions.create(
                        model=self.model,
                        messages=messages,
                        temperature=0.7,
                        max_tokens=500
                    )

                    assistant_response = second_response.choices[0].message.content

                except Exception as tool_error:
                    # If tool execution fails, let AI explain the error
                    error_message = f"Tool execution failed: {str(tool_error)}"
                    messages = [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message},
                        {"role": "assistant", "content": ai_message.content, "tool_calls": [tool_call.model_dump()]},
                        {"role": "tool", "tool_call_id": tool_call.id, "content": error_message}
                    ]
                    error_response = self.client.chat.completions.create(
                        model=self.model,
                        messages=messages,
                        temperature=0.7,
                        max_tokens=500
                    )
                    assistant_response = error_response.choices[0].message.content

            else:
                # AI responded without needing tools
                assistant_response = ai_message.content

            # Save AI response
            ai_msg = await self.save_message(
                conversation.id,
                "assistant",
                assistant_response,
                language,
                {"model": self.model, "tools_executed": tools_executed},
                session
            )

            return {
                "conversation_id": conversation.id,
                "user_message_id": user_msg.id,
                "assistant_message_id": ai_msg.id,
                "assistant_response": assistant_response,
                "tools_executed": tools_executed,
                "timestamp": ai_msg.timestamp.isoformat()
            }

        except Exception as e:
            # Handle OpenAI API errors
            error_response = f"I apologize, but I encountered an error: {str(e)}. Please try again."

            ai_msg = await self.save_message(
                conversation.id,
                "assistant",
                error_response,
                language,
                {"error": str(e)},
                session
            )

            return {
                "conversation_id": conversation.id,
                "user_message_id": user_msg.id,
                "assistant_message_id": ai_msg.id,
                "assistant_response": error_response,
                "tools_executed": [],
                "timestamp": ai_msg.timestamp.isoformat()
            }

    async def get_chat_history(
        self,
        conversation_id: int,
        user_id: int,
        limit: int,
        offset: int,
        session: Session
    ) -> Dict[str, Any]:
        """
        Retrieve paginated chat history for a conversation.

        Args:
            conversation_id: Conversation ID
            user_id: User ID (for ownership validation)
            limit: Number of messages to return
            offset: Number of messages to skip
            session: Database session

        Returns:
            Dict with messages, total count, pagination info
        """
        # Verify conversation ownership
        conversation = session.exec(
            select(Conversation).where(
                Conversation.id == conversation_id,
                Conversation.user_id == user_id
            )
        ).first()

        if not conversation:
            raise ValueError(f"Conversation {conversation_id} not found or access denied")

        # Get total message count
        total = session.exec(
            select(func.count(Message.id)).where(Message.conversation_id == conversation_id)
        ).first()

        # Get paginated messages
        messages = session.exec(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.timestamp.asc())
            .offset(offset)
            .limit(limit)
        ).all()

        return {
            "conversation_id": conversation_id,
            "messages": [
                {
                    "id": msg.id,
                    "sender_type": msg.sender_type,
                    "content": msg.content,
                    "language": msg.language,
                    "timestamp": msg.timestamp.isoformat(),
                    "metadata": msg.message_metadata
                }
                for msg in messages
            ],
            "total": total or 0,
            "limit": limit,
            "offset": offset
        }

    async def list_conversations(
        self,
        user_id: int,
        limit: int,
        offset: int,
        session: Session
    ) -> Dict[str, Any]:
        """
        List user's conversations ordered by most recent activity.

        Args:
            user_id: User ID
            limit: Number of conversations to return
            offset: Number of conversations to skip
            session: Database session

        Returns:
            Dict with conversations, total count, pagination info
        """
        # Get total conversation count
        total = session.exec(
            select(func.count(Conversation.id)).where(Conversation.user_id == user_id)
        ).first()

        # Get paginated conversations
        conversations = session.exec(
            select(Conversation)
            .where(Conversation.user_id == user_id)
            .order_by(Conversation.updated_at.desc())
            .offset(offset)
            .limit(limit)
        ).all()

        # Get message count and preview for each conversation
        result_conversations = []
        for conv in conversations:
            msg_count = session.exec(
                select(func.count(Message.id)).where(Message.conversation_id == conv.id)
            ).first()

            last_message = session.exec(
                select(Message)
                .where(Message.conversation_id == conv.id)
                .order_by(Message.timestamp.desc())
                .limit(1)
            ).first()

            preview = last_message.content[:100] if last_message else None

            result_conversations.append({
                "id": conv.id,
                "user_id": conv.user_id,
                "title": conv.title,
                "language": conv.language,
                "message_count": msg_count or 0,
                "created_at": conv.created_at.isoformat(),
                "updated_at": conv.updated_at.isoformat(),
                "preview": preview
            })

        return {
            "conversations": result_conversations,
            "total": total or 0,
            "limit": limit,
            "offset": offset
        }


# Global chat service instance
chat_service = ChatService()
