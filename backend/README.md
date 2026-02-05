# Чат-бот JAGIK (Backend)

## Стек
- FastAPI (async эндпойнты)
- SQLAlchemy 2.0 (async)
- Alembic (миграции)
- JWT (python-jose)
- Хэширование паролей (passlib + bcrypt)
- Pytest + httpx (тесты)

## Быстрый старт

### 1 терминал, бэк
```bash
cd ..
```

```bash
Remove-Item -Recurse -Force .\.venv
```

```bash
py -m venv .venv
```

```bash
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

```bash
.\.venv\Scripts\Activate.ps1
```

```bash
python -m pip install --upgrade pip
```

```bash
cd "backend"
```

```bash
python -m pip install -r requirements.txt
```

```bash
python -m alembic -c alembic.ini upgrade head
```

```bash
python -m uvicorn app.main:app --reload --port 8000
```

### 2 терминал, фронт
```bash
cd ..
```

```bash
cd "frontend"
```

```bash
python -m http.server 5500
```

### Запущенный сайт
http://localhost:5500/index.html

## Основные запросы

### Регистрация
`POST /auth/register`
```json
{"email":"user@example.com","password":"secret123"}
```

### Логин
`POST /auth/login` -> вернёт `access_token`

### Создать сессию
`POST /chat/session` (Authorization: Bearer <token>)

### Отправить сообщение
`POST /chat/message`
```json
{"session_id": 1, "text":"Привет"}
```

### История
`GET /chat/history/1`

## Тесты
```bash
pytest -q
```

### Совместимость с Python 3.13