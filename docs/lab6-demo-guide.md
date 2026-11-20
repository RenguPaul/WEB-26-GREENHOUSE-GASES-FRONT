# Сценарий показа лабораторной работы №6

Скриншоты необходимо сделать в реальном браузере на своём компьютере. Ниже указано, что подготовить и что должно быть видно.

## Перед показом

1. Открыть терминал backend, запустить Docker Compose и FastAPI.
2. Убедиться, что PostgreSQL, Redis и MinIO доступны.
3. В отдельном терминале frontend выполнить `npm run dev`, открыть `http://localhost:3000`.
4. В Chrome открыть DevTools (F12), вкладки Network и Application.
5. Подготовить тестового пользователя и два файла для новой записи: изображение JPEG/PNG/WEBP и видео MP4/WEBM/MOV.

## Скриншоты 1–2 — mock без сервиса

**1. Лента в режиме гостя без backend.** Остановить FastAPI (Docker/БД можно оставить), открыть `/`. В Network показать ошибку запроса `/api/greenhouse-gases/published-gases`, при этом карточки отображаются из `GREENHOUSE_GASES_MOCK`. Вверху страницы подпись «Демонстрационные данные».

**2. Каталог в режиме гостя без backend.** Открыть `/catalog`, изменить положение слайдера концентрации или ввести название/формулу и нажать «Применить фильтр». Показать карточки mock и работу фильтра. Затем снова запустить FastAPI.

## Скриншоты 3–6 — четыре страницы с backend

**3. Лента `/`.** Network → Fetch/XHR: успешный GET `/api/greenhouse-gases/published-gases`, в Response видны поля газов, `likes_count`, `is_liked`; изображение/видео загружаются по `/s3/climate-media/...` или fallback `/static/media/...`.

**4. Каталог `/catalog`.** Показать список из БД, Redux-фильтр-слайдер и Network запрос GET `/api/greenhouse-gases?concentration=...`. Поиск по названию/формуле фильтрует полученный список на frontend.

**5. Добавление `/add`.** Войти, показать фото и видео по умолчанию; при желании выбрать свои файлы, заполнить название, формулу, описание, концентрацию и GWP100. Если файлы не выбраны, локальные fallback-файлы автоматически отправляются в multipart. Показать вычисленное ΔT и отправку POST `/api/greenhouse-gases` (multipart/form-data), затем PUT `/api/greenhouse-gases/{id}/publish`.

**6. Авторизация `/login`.** Показать вход с тестовой учётной записью. После успеха нижний пункт меню меняется на «Выход». Показать Application → Cookies → `http://localhost:3000`, cookie `greenhouse_session` с HttpOnly.

## Скриншоты 7–8 — изменение БД и отражение в UI

**7. База данных.** Через Adminer выполнить SELECT из `greenhouse_gases`, показать созданную запись и `status='опубликован'`. Отдельно показать `creator_id`.

```sql
SELECT id, name, formula, concentration_ppm, temperature_change_c,
       status, creator_id, image_url, video_url, published_at
FROM greenhouse_gases
ORDER BY id DESC LIMIT 10;
```

**8. Изменения во frontend.** Обновить `/catalog`, показать новую запись и маркер «Моя запись». Нажать «Удалить» на собственной записи, затем показать, что запись исчезла из каталога, а в БД её статус стал `удален` (строка физически сохранена). Для лайка показать актуальный `likes_count`.

## Скриншот 9 — F5 и cookie

Находясь в интерфейсе пользователя, нажать F5. Redux store инициализируется заново: в интерфейсе гость и кнопка «Войти». В Application → Cookies показать, что `greenhouse_session` осталась. Это ожидаемо: Redux не персистится, cookie HttpOnly хранится браузером независимо от Redux. Не пытайтесь читать HttpOnly cookie из JavaScript.

## Скриншот 10 — запрос из Postman/Insomnia

Скопировать значение `greenhouse_session` из Application → Cookies (не публиковать его в отчёте и не отправлять посторонним). В Postman/Insomnia создать GET:

`http://127.0.0.1:8000/api/greenhouse-gases`

В Headers добавить `Cookie: greenhouse_session=<значение>`. Ответ содержит `is_creator: 1` у собственной записи. Это и есть маркер для отображения возможности удаления. Альтернативно проверить `GET /api/greenhouse-gases/my-gas` для черновика. После демонстрации выполнить выход/удалить cookie.

## Скриншоты 11–12 — Redux и Axios

**11. Redux state.** Показать `src/app/store.ts`, `authSlice.ts`, `filterSlice.ts`, `gasesSlice.ts`. В Redux DevTools раскрыть `auth.user`, `filters`, `gases.feed/catalog/loading/error/source`.

**12. Axios и кодогенерация.** Показать `openapi/openapi.json`, `scripts/generate-api.mjs`, `src/shared/api/templates/greenhouseApi.template.txt` и сгенерированный `src/shared/api/generated/greenhouseApi.ts`. В нём видно `AxiosInstance`, `http.get/post/put/delete`. Показать `npm run api:generate`.

## Скриншоты 13–14 — generated API в thunk

**13. Thunk загрузки/фильтрации.** В `src/features/gases/gasesSlice.ts` показать `createAsyncThunk` и вызов `greenhouseApi.getGreenhouseGases({ concentration })` / `getPublishedGreenhouseGases()`.

**14. Thunk создания/лайка/удаления.** Показать `createAndPublishGas`, `toggleGasLike`, `removeGas`; имена функций предметные, с `greenhouseGas`/`Gas`, а не `fetchData` или `doRequest`.

## Скриншоты 15–16 — proxy и Silo/MinIO

**15. Network → Fetch/XHR.** Показать запросы на `http://localhost:3000/api/...`, хотя FastAPI работает на `127.0.0.1:8000`. В Network видно, что браузер обращается к Vite proxy, а не напрямую к другому origin.

**16. MinIO.** Открыть MinIO Console, bucket `climate-media`, показать объекты `image_...` и `video_...`. В Network показать загрузку медиа по адресу frontend `/s3/climate-media/<object>`. В `vite.config.ts` видны оба proxy: `/api` и `/s3`.
