# Backend patch для ЛР6

Патч рассчитан на backend `WEB-26-GREENHOUSE-GASES-BACK-lab4-fixed` из ЛР4. Это полные версии четырёх файлов, а не фрагменты.

Скопируйте файлы с заменой в одноимённые пути проекта backend:

- `api/api_handlers.py`
- `repositories/greenhouse_gas.py`
- `schemas/greenhouse_gas.py`
- `core/minio.py`

Изменения:

1. `GET /api/greenhouse-gases` теперь принимает фильтры `name`, `min_concentration`, `date_from`, `date_to`; старый `concentration` (верхняя граница) сохранён.
2. Ответ каталога содержит `published_at`.
3. Имена MinIO-объектов из БД преобразуются в полные MinIO URL при сериализации каталога и ленты.
4. Для bucket задаётся политика публичного чтения объектов, чтобы браузер мог получать их через Vite `/s3` proxy. Загрузка файлов остаётся только на backend.

Миграция БД не требуется: новые поля таблиц не добавляются.

После замены:

```bash
alembic upgrade head
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Проверка фильтра:

`GET http://127.0.0.1:8000/api/greenhouse-gases?name=CO2&min_concentration=100&date_from=2026-01-01&date_to=2026-12-31`

Примечание: backend ЛР4 использует серверную Redis-сессию `greenhouse_session` с HttpOnly cookie. Это не JWT. Frontend не читает cookie из JavaScript и не кладёт секрет в localStorage.
