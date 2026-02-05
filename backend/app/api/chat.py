from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.db import get_db_session
from app.models.session import ChatSession
from app.models.message import Message
from app.schemas.chat import (
    SessionCreateResponse,
    ChatMessageRequest,
    ChatMessageResponse,
    HistoryResponse,
    MessageOut,
)
from app.services.bot import generate_reply

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/session", response_model=SessionCreateResponse)
async def create_session(
    db: AsyncSession = Depends(get_db_session),
    user=Depends(get_current_user),
) -> SessionCreateResponse:
    """Создать новую сессию диалога."""
    s = ChatSession(user_id=user.id)
    db.add(s)
    await db.commit()
    await db.refresh(s)
    return SessionCreateResponse(session_id=s.id)


@router.post("/message", response_model=ChatMessageResponse)
async def send_message(
    payload: ChatMessageRequest,
    db: AsyncSession = Depends(get_db_session),
    user=Depends(get_current_user),
) -> ChatMessageResponse:
    """Принять сообщение пользователя, вернуть ответ бота, сохранить оба сообщения."""
    # Проверяем, что сессия существует и принадлежит текущему пользователю
    res = await db.execute(
        select(ChatSession).where(ChatSession.id == payload.session_id, ChatSession.user_id == user.id)
    )
    session = res.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    user_text = payload.text.strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="Empty message")

    # 1) сохраняем сообщение пользователя
    m_user = Message(session_id=session.id, sender="user", text=user_text)
    db.add(m_user)

    # 2) генерируем ответ бота
    reply = generate_reply(user_text)

    # 3) сохраняем ответ бота
    m_bot = Message(session_id=session.id, sender="bot", text=reply)
    db.add(m_bot)

    await db.commit()
    return ChatMessageResponse(reply=reply)


@router.get("/history/{session_id}", response_model=HistoryResponse)
async def get_history(
    session_id: int,
    db: AsyncSession = Depends(get_db_session),
    user=Depends(get_current_user),
) -> HistoryResponse:
    """Вернуть историю диалога по session_id (только владельцу)."""
    res = await db.execute(
        select(ChatSession).where(ChatSession.id == session_id, ChatSession.user_id == user.id)
    )
    session = res.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    res = await db.execute(
        select(Message).where(Message.session_id == session_id).order_by(Message.created_at.asc())
    )
    messages = res.scalars().all()

    return HistoryResponse(
        session_id=session_id,
        messages=[
            MessageOut(id=m.id, sender=m.sender, text=m.text, created_at=m.created_at) for m in messages
        ],
    )
