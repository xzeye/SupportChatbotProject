from datetime import datetime
from pydantic import BaseModel, Field


class SessionCreateResponse(BaseModel):
    session_id: int


class ChatMessageRequest(BaseModel):
    session_id: int
    text: str = Field(min_length=1, max_length=2000)


class ChatMessageResponse(BaseModel):
    reply: str


class MessageOut(BaseModel):
    id: int
    sender: str
    text: str
    created_at: datetime


class HistoryResponse(BaseModel):
    session_id: int
    messages: list[MessageOut]
