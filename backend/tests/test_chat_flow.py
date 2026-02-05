import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession

from app.main import create_app
from app.db import Base, get_db_session

@pytest.mark.asyncio
async def test_session_message_history(tmp_path):
    """Минимальный e2e-тест: регистрация -> логин -> новая сессия -> сообщение -> история."""
    db_file = tmp_path / "test.db"
    database_url = f"sqlite+aiosqlite:///{db_file}"

    engine = create_async_engine(database_url, echo=False)
    SessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

    async def override_get_db():
        async with SessionLocal() as session:
            yield session

    app = create_app()
    app.dependency_overrides[get_db_session] = override_get_db

    # создаём таблицы (в тестах не гоняем alembic, но миграции в проекте присутствуют)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncClient(app=app, base_url="http://test") as client:
        # register
        r = await client.post("/auth/register", json={"email": "u1@example.com", "password": "secret123"})
        assert r.status_code == 201

        # login
        r = await client.post("/auth/login", json={"email": "u1@example.com", "password": "secret123"})
        assert r.status_code == 200
        token = r.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # create session
        r = await client.post("/chat/session", headers=headers)
        assert r.status_code == 200
        session_id = r.json()["session_id"]

        # send message
        r = await client.post("/chat/message", headers=headers, json={"session_id": session_id, "text": "Привет"})
        assert r.status_code == 200
        assert "бот поддержки" in r.json()["reply"].lower() or "здравствуйте" in r.json()["reply"].lower()

        # get history
        r = await client.get(f"/chat/history/{session_id}", headers=headers)
        assert r.status_code == 200
        data = r.json()
        assert data["session_id"] == session_id
        assert len(data["messages"]) >= 2
