# ЭОМ — электронный обучающий модуль

Учебный проект по теме **«Архитектура ЭОМ и настройка среды разработки»**.

Цель проекта — спроектировать клиент-серверное веб-приложение, настроить воспроизводимую среду разработки и продемонстрировать взаимодействие его компонентов. Дополнительное внимание уделено backend-разработке на Python: REST API, валидации данных, внедрению зависимостей и автоматическому тестированию.

Frontend и учебные материалы служат демонстрацией работоспособности архитектуры, а не полноценной образовательной платформой.

## Возможности

- Просмотр каталога учебных модулей и списка уроков.
- Чтение уроков и переход между ними.
- Получение учебных тестов и выбор вариантов ответа.
- Индикатор заполнения теста и сброс выбранных ответов.
- Светлая и тёмная темы с сохранением выбора в `localStorage`.
- Навигация внутри SPA без полной перезагрузки страницы.
- Проверка состояния backend и обработка ошибок запросов.
- Интерактивная документация API (Swagger UI, ReDoc).

Демонстрационные данные: 3 модуля, 9 уроков, 3 учебных теста (12 вопросов).

## Технологии

| Компонент | Технологии |
| --- | --- |
| Среда разработки | Windows 11, WSL Ubuntu, Python 3.14, Git, venv, pip |
| Backend | FastAPI, Pydantic, Uvicorn |
| Frontend | HTML5, CSS, JavaScript, Fetch API |
| Хранилище | JSON-файлы |
| Тестирование | Pytest, FastAPI TestClient |
| Документация API | OpenAPI, Swagger UI, ReDoc |

Версии Python-библиотек зафиксированы в `backend/requirements.txt`.

## Архитектура

Приложение имеет клиент-серверную архитектуру с модульной организацией backend. FastAPI раздаёт HTML и статические ресурсы, а также предоставляет HTTP API. В браузере работает SPA на JavaScript. Отдельный сервер frontend и база данных для демонстрационной версии не требуются.

### 1. Компоненты системы

```mermaid
flowchart TD
    U[Пользователь] --> F
    subgraph F[Frontend в браузере]
        HTML[index.html и style.css]
        APP[app.js — интерфейс и навигация]
        API[api.js — HTTP-клиент]
        HTML --- APP
        APP --> API
    end
    API -->|HTTP GET| MAIN
    MAIN -->|JSON-ответ| API
    subgraph B[Backend — FastAPI]
        MAIN[main.py — приложение и маршрутизация]
        M[routers/modules.py]
        L[routers/lessons.py]
        Q[routers/quizzes.py]
        D[Depends — get_modules_data]
        S[schemas — Pydantic]
        J[utils/json_loader.py]
        MAIN --> M & L & Q
        M --> D --> J
        M --> J
        L --> J
        Q --> J
        M -. модели ответа .-> S
        L -. модели ответа .-> S
        Q -. модели ответа .-> S
    end
    J --> DATA[(JSON-файлы в backend/data)]
    MAIN -. HTML и статические ресурсы .-> HTML
    T[Pytest и TestClient] -. HTTP-проверки .-> MAIN
```

### 2. Последовательность получения урока

```mermaid
sequenceDiagram
    actor U as Пользователь
    participant F as Frontend
    participant A as FastAPI
    participant R as routers/lessons.py
    participant D as JSON-хранилище
    U->>F: Открывает урок 1
    F->>A: GET /api/lessons/1
    A->>R: get_lesson(1)
    R->>D: load_json(lessons.json)
    D-->>R: Список уроков
    R-->>A: Найденный урок
    A-->>F: 200 OK, JSON по модели Lesson
    par Информация о модуле
        F->>A: GET /api/modules/1
        A-->>F: JSON модуля
    and Список уроков модуля
        F->>A: GET /api/modules/1/lessons
        A-->>F: JSON списка уроков
    end
    F-->>U: Материал и навигация между уроками
```

### 3. Логическая модель данных

```mermaid
erDiagram
    MODULE ||--o{ LESSON : contains
    MODULE ||--o{ QUIZ : contains
    QUIZ ||--o{ QUIZ_QUESTION : contains
    MODULE {
        int id
        string title
        string description
        int lessons_count
    }
    LESSON {
        int id
        int module_id
        string title
        string content
    }
    QUIZ {
        int id
        int module_id
        string title
        list questions
    }
    QUIZ_QUESTION {
        int id
        string question
        list options
        int correct_answer
    }
```

Это логическая модель содержимого JSON, а не схема реляционной БД. Связи модуля с уроками и тестами задаются полем `module_id`. Вопросы вложены в соответствующий тест. Поле `correct_answer` хранится на сервере и исключается из публичной модели ответа `QuizQuestion`.

### 4. Организация среды разработки

```mermaid
flowchart TD
    W[Windows 11] --> U[WSL Ubuntu]
    U --> P[Python 3.14]
    U --> G[Git]
    P --> V[.venv-linux — виртуальное окружение]
    R[backend/requirements.txt] --> I[pip install]
    I --> V
    V --> A[Uvicorn — запуск FastAPI]
    V --> T[Pytest — запуск тестов]
    A --> B[Браузер — localhost:8000]
```

## Структура проекта

Основные рабочие файлы:

```text
eom/
├── backend/
│   ├── main.py                 # Создание приложения, CORS, статические файлы
│   ├── requirements.txt        # Зафиксированные зависимости
│   ├── data/
│   │   ├── modules.json
│   │   ├── lessons.json
│   │   └── quizzes.json
│   ├── routers/
│   │   ├── modules.py
│   │   ├── lessons.py
│   │   └── quizzes.py
│   ├── schemas/
│   │   ├── module.py
│   │   ├── lesson.py
│   │   └── quiz.py
│   ├── utils/
│   │   ├── __init__.py
│   │   └── json_loader.py
│   └── tests/
│       ├── __init__.py
│       └── test_api.py
├── frontend/
│   ├── index.html
│   └── assets/
│       ├── css/style.css
│       └── js/
│           ├── api.js
│           └── app.js
├── .gitignore
├── LICENSE
└── README.md
```

## Установка и запуск

Рекомендуемая среда — WSL Ubuntu с доступным Python 3.14, модулем `venv` и Git. Команды ниже выполняются в Bash из корня скачанного или клонированного репозитория.

### 1. Создание виртуального окружения

```bash
python3.14 -m venv .venv-linux
source .venv-linux/bin/activate
```

Если Python 3.14 доступен под командой `python` или `python3`, можно использовать её после проверки версии.

### 2. Установка зависимостей

```bash
python -m pip install -r backend/requirements.txt
python -m pip check
```

### 3. Запуск приложения

```bash
cd backend
python -m uvicorn main:app --reload --port 8000
```

Открыть в браузере:

- Приложение: <http://localhost:8000/>
- Swagger UI: <http://localhost:8000/docs>
- ReDoc: <http://localhost:8000/redoc>
- OpenAPI: <http://localhost:8000/openapi.json>
- Проверка состояния: <http://localhost:8000/api/health>

`--reload` предназначен для разработки: сервер автоматически перезапускается при изменении Python-кода. Для остановки сервера нажать `Ctrl+C`.

## REST API

Все реализованные прикладные API-маршруты используют метод `GET`.

| Метод | Маршрут | Назначение |
| --- | --- | --- |
| GET | `/api/health` | Проверка доступности backend |
| GET | `/api/modules/` | Каталог модулей |
| GET | `/api/modules/{module_id}` | Информация о модуле |
| GET | `/api/modules/{module_id}/lessons` | Список уроков модуля |
| GET | `/api/lessons/{lesson_id}` | Содержание урока |
| GET | `/api/quizzes/?module_id=1` | Краткие сведения о тестах выбранного модуля |
| GET | `/api/quizzes/{quiz_id}` | Вопросы и варианты ответов теста |

`module_id`, `lesson_id`, `quiz_id` — числовые идентификаторы. Для списка тестов `module_id` является обязательным query-параметром.

Пример запроса:

```bash
curl http://localhost:8000/api/modules/1
```

Пример ответа:

```json
{
  "id": 1,
  "title": "Основы клиент-серверной архитектуры",
  "description": "Знакомство с клиент-серверной моделью взаимодействия.",
  "lessons_count": 3
}
```

Коды ответа: `200` — успешная обработка; `404` — конкретный ресурс или модуль для списка уроков не найден; `422` — ошибка валидации параметров запроса. Для списка тестов без совпадений возвращается `200` и пустой массив `[]`, в том числе при неизвестном `module_id`.

## Технические решения

- **APIRouter:** разделение API по предметным областям (модули, уроки, тесты).
- **Pydantic:** описание структуры ответов, валидация и исключение полей, не входящих в публичную модель.
- **DRY:** общий загрузчик JSON вместо повторения файловых операций в маршрутах.
- **Dependency Injection:** `Depends(get_modules_data)` передаёт данные модулей обработчикам без непосредственного вызова загрузчика внутри каждого из них.
- **Dependency overrides:** подмена источника данных в тесте пустого каталога с последующим восстановлением зависимости.
- **SPA:** навигация по URL-фрагментам (`#/modules/1`, `#/lessons/1`, `#/quizzes/1`), управление интерфейсом через JavaScript.
- **Асинхронный frontend:** `fetch`, `async/await`, `Promise.all` для получения данных; проверка актуальности запроса при смене страницы.
- **Переносимость:** пути к данным и статическим файлам вычисляются относительно исходных файлов, а не привязаны к конкретному компьютеру.
- **CORS:** разрешён дополнительный origin `http://localhost:5500`; штатный запуск через FastAPI использует один origin для интерфейса и API.

## Автоматическое тестирование

В активированном окружении, из директории `backend`:

```bash
python -m pytest -v
```

Проверяются успешные ответы API, несуществующие ресурсы, ошибки параметров, фильтрация данных, пустой каталог, исключение правильных ответов из публичных моделей, доступность frontend-ресурсов и отсутствие прямого доступа к серверным JSON по проверенным URL.

В тестах используются `TestClient`, `assert`, параметризация `pytest.mark.parametrize` и `app.dependency_overrides`.

Сервер Uvicorn для запуска этих тестов отдельно поднимать не требуется. По итогам финальной локальной проверки проекта: 25 тестовых случаев пройдены, установка зависимостей в чистом виртуальном окружении проверена.

## Ограничения демонстрационной версии

- Учебный контент представлен минимальными примерами для демонстрации архитектуры.
- Ответы учебных тестов не отправляются на сервер, не оцениваются и не сохраняются после выхода со страницы.
- Авторизация, база данных и постоянное хранение прогресса не реализованы.
- Автоматические тесты раздачи frontend не заменяют браузерное тестирование интерфейса.
- Приложение предназначено для локального учебного использования; производственное развёртывание не входит в текущий объём работ.

## Лицензия

MIT — см. [LICENSE](LICENSE).
