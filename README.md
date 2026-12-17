# Кадровый ассистент (Отпуска)

Веб-приложение для управления отпусками сотрудников отдела кадров.
Состоит из MCP-сервера на Python (SQLite) и веб-интерфейса на Next.js (TypeScript + Tailwind).
В качестве языковой модели используется Ollama (qwen3:4b-instruct).

## Требования

- Python 3.13 или выше
- Node.js 20 или выше
- Ollama (локальная модель)
- Git

## Запуск

### 1. Клонировать репозиторий

git clone https://github.com/veyng67/hr-leave-assistant.git
cd hr-leave-assistant

### 2. Запустить MCP-сервер (Python)

cd mcp-server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python db.py
python server.py

Ожидаемый результат: строка "Uvicorn running on http://127.0.0.1:8000".
Терминал оставить открытым.

### 3. Запустить веб-приложение (Next.js)

Открыть ВТОРОЙ терминал.

cd web
npm install

Создать файл web/.env.local с содержимым:

MCP_URL=http://127.0.0.1:8000/mcp
MCP_TOKEN=secret-token-12345
LLM_PROVIDER=ollama
LLM_MODEL=qwen3:4b-instruct

Затем выполнить:

npm run dev

Ожидаемый результат: строка "Local: http://localhost:3000".

### 4. Скачать модель Ollama (один раз)

ollama pull qwen3:4b-instruct

### 5. Открыть в браузере

http://localhost:3000

## Структура проекта

- mcp-server/ — MCP-сервер на Python, SQLite, инструменты, ресурсы, промпт
- web/ — Next.js приложение (панель и чат)
- docs/ — схема базы данных и проектирование
- JOURNAL.md — журнал проверки (10 сценариев)
- README.md — этот файл

## Инструменты MCP-сервера

1. list_leave_requests — список заявок
2. get_leave_balance — остаток дней отпуска
3. submit_leave_request — создание заявки
4. cancel_leave_request — отмена заявки (требует подтверждения)
5. get_currency_rate — курс валют (внешний API)
6. get_weather_for_leave — прогноз погоды (внешний API)

## Внешний сервис

https://mocks.academy.sharapov.biz — курсы валют и погода.

## Модель

Ollama, qwen3:4b-instruct (локальная, порт 11434).

## Примечание для проверки

После запуска откройте:
- http://localhost:3000 — главная
- http://localhost:3000/requests — список заявок (панель без ИИ)
- http://localhost:3000/chat — чат с ассистентом