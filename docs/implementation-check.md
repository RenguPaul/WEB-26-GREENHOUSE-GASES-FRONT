# Проверка реализации ЛР6

## Соответствие заданию

| Требование | Реализация |
|---|---|
| Redux Toolkit для фильтров | `features/filters/filterSlice.ts`, значения фильтра в Redux store |
| Redux состояние авторизации | `features/auth/authSlice.ts`, `user=null` означает гостя |
| Авторизация только через Axios | `features/auth/authApi.ts` + ручной `dispatch(loginSuccess/logoutSuccess)` |
| Cookie/session после F5 | Backend устанавливает HttpOnly `greenhouse_session`; Redux намеренно не восстанавливается из cookie |
| CRUD домена через Axios + thunk | `features/gases/gasesSlice.ts`, методы в `shared/api/generated/greenhouseApi.ts` |
| Redux Thunk middleware | Подключён `configureStore` по умолчанию, асинхронные операции через `createAsyncThunk` |
| Mock только для гостя | `loadFeed` и `loadCatalog` используют mock при сетевой ошибке только если `auth.user === null` |
| Фильтр концентрации | Слайдер отправляет параметр `concentration`; backend ЛР4 выбирает записи с `concentration_ppm <= concentration`. Поиск по названию/формуле выполняется на frontend. |
| Создание услуги | POST multipart для черновика, затем PUT для публикации; если пользователь не выбрал медиа, отправляются локальные файлы по умолчанию. |
| Лайк | POST `/api/greenhouse-gases/{id}/like` |
| Удаление | DELETE `/api/greenhouse-gases/{id}`, backend меняет статус на `удален` |
| Блокировка интерфейса | `BusyOverlay` показывается при выполнении thunk и auth-запросов |
| Proxy backend | Vite `/api` → FastAPI |
| Proxy S3 | Vite `/s3` → MinIO |
| Диаграмма прецедентов | `docs/use-case-lab6.drawio` |

## Что проверено в подготовленном архиве

- JSON OpenAPI и Postman collection разбираются без ошибок.
- XML draw.io корректен.
- Python backend-файлы проходят `compileall`.
- Проверены наличие fallback-медиа, маршрутов frontend и обязательных OpenAPI operationId.
- Полный `npm run build` в среде подготовки не запускался: установка npm-зависимостей не завершилась из-за ограничения доступа/времени на скачивание пакетов.

На локальном компьютере выполните `npm install`, затем `npm run build` перед сдачей. Для интеграционного теста необходимы реально запущенные PostgreSQL, Redis и MinIO.
