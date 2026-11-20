# Greenhouse Gases — лабораторная работа № 6

React + TypeScript SPA для проекта «Прогноз температуры на Земле в зависимости от содержания парниковых газов в атмосфере».

## Запуск

1. Запустите существующую инфраструктуру backend из корня `WEB-26-GREENHOUSE-GASES-BACK`:

```powershell
docker-compose up -d
```

2. В отдельном терминале запустите существующий FastAPI backend:

```powershell
.\.venv\Scripts\Activate.ps1
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Миграции `alembic upgrade head` выполняются при первом развёртывании или после изменения схемы БД, а не при каждом запуске.

3. В третьем терминале запустите frontend:

```powershell
cd frontend6
npm install
npm run dev
```

Откройте `http://localhost:3000`.

## Что исправлено в интерфейсе

- Лента различает загрузку, ошибку API и пустой результат. Если опубликованных записей ещё нет, больше не показывает бесконечное «Загружаем…».
- У изображения в ленте и карточках каталога есть локальный fallback `public/media/default-greenhouse.jpg`; для видео — `public/media/default-greenhouse.mp4`.
- Каталог использует настоящий ползунок концентрации. Он отправляет в существующий API параметр `concentration`, который означает верхнюю границу: `concentration_ppm <= concentration`.
- Поиск по названию/формуле дополнительно фильтрует полученный список на frontend, поскольку исходный backend ЛР4 принимает только фильтр `concentration`.
- На странице добавления фото и видео по умолчанию видны сразу. Пользователь может выбрать свои файлы; если не выбрал — локальные файлы-заглушки автоматически отправляются как multipart-файлы, поскольку существующий backend требует оба файла.
- Backend из ЛР4 не заменяется. При `403 AccessDenied` от MinIO можно применить единственный небольшой патч `backend_patch/core/minio.py`; подробности — в `backend_patch/README_BACKEND_LR6.md`.

## Архитектура

- Redux Toolkit: `auth`, `filters`, `gases`.
- Redux Thunk (`createAsyncThunk`) для запросов ленты, каталога, лайков, удаления и создания/публикации.
- Axios-клиент предметной области: `src/shared/api/generated/greenhouseApi.ts`.
- Вход/регистрация/выход выполняются обычными Axios-запросами и синхронными Redux actions.
- Vite proxy: `/api` → FastAPI `127.0.0.1:8000`; `/s3` → MinIO `127.0.0.1:9000`.
- Cookie `greenhouse_session` остаётся HttpOnly; frontend не читает её из JavaScript.
- Mock-данные используются только для гостя, когда API недоступно.

## Codegen

OpenAPI-контракт находится в `openapi/openapi.json`. Для проверки и обновления Axios-клиента:

```powershell
npm run api:generate
```

Генератор проверяет обязательные operationId и собирает клиент из шаблона `src/shared/api/templates/greenhouseApi.template.txt`.

## Основные адреса

- Frontend: `http://localhost:3000`
- FastAPI Swagger: `http://127.0.0.1:8000/docs`
- Adminer: `http://localhost:8081`
- MinIO Console: `http://localhost:9001`
