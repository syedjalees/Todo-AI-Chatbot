from typing import List, Optional
from sqlmodel import Field, Relationship, SQLModel, Column, JSON
from sqlalchemy import Text
import datetime

class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    
    tasks: List["Task"] = Relationship(back_populates="owner")

class UserCreate(UserBase):
    password: str

class UserRead(UserBase):
    id: int

class TaskBase(SQLModel):
    title: str = Field(index=True)
    description: Optional[str] = None
    is_completed: bool = Field(default=False)

class Task(TaskBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime.datetime = Field(default_factory=datetime.datetime.utcnow, nullable=False)
    priority: Optional[str] = Field(default="medium")
    tags: List[str] = Field(default_factory=list, sa_column=Column(JSON))
    updated_at: datetime.datetime = Field(default_factory=datetime.datetime.utcnow, nullable=False)

    owner_id: Optional[int] = Field(default=None, foreign_key="user.id")
    owner: Optional[User] = Relationship(back_populates="tasks")

class TaskCreate(TaskBase):
    pass

class TaskRead(TaskBase):
    id: int
    created_at: datetime.datetime
    owner_id: int

class TaskUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    is_completed: Optional[bool] = None
    priority: Optional[str] = None
    tags: Optional[List[str]] = None
    
class Token(SQLModel):
    access_token: str
    token_type: str

class TokenData(SQLModel):
    email: Optional[str] = None


# Phase III: AI Chatbot Integration Models

class ConversationBase(SQLModel):
    title: Optional[str] = None
    language: str = Field(default="en")

class Conversation(ConversationBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    created_at: datetime.datetime = Field(default_factory=datetime.datetime.utcnow, nullable=False)
    updated_at: datetime.datetime = Field(default_factory=datetime.datetime.utcnow, nullable=False)

    messages: List["Message"] = Relationship(back_populates="conversation")

class ConversationRead(ConversationBase):
    id: int
    user_id: int
    created_at: datetime.datetime
    updated_at: datetime.datetime

class MessageBase(SQLModel):
    content: str = Field(sa_column=Column(Text))
    sender_type: str  # 'user' or 'assistant'
    language: str = Field(default="en")

class Message(MessageBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    conversation_id: int = Field(foreign_key="conversation.id", index=True)
    timestamp: datetime.datetime = Field(default_factory=datetime.datetime.utcnow, nullable=False)
    message_metadata: Optional[dict] = Field(default=None, sa_column=Column(JSON, name="metadata"))

    conversation: Optional[Conversation] = Relationship(back_populates="messages")

class MessageRead(MessageBase):
    id: int
    conversation_id: int
    timestamp: datetime.datetime
    message_metadata: Optional[dict] = None

class MessageCreate(MessageBase):
    conversation_id: Optional[int] = None

class LanguagePreference(SQLModel, table=True):
    __tablename__ = "languagepreference"

    user_id: int = Field(primary_key=True, foreign_key="user.id")
    language_code: str = Field(default="en")
    updated_at: datetime.datetime = Field(default_factory=datetime.datetime.utcnow, nullable=False)

class LanguagePreferenceRead(SQLModel):
    user_id: int
    language_code: str
    updated_at: datetime.datetime

class LanguagePreferenceUpdate(SQLModel):
    language_code: str
