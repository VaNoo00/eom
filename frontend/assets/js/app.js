import { api } from "./api.js";

const catalogPage = document.getElementById("catalog-page");
const modulePage = document.getElementById("module-page");
const breadcrumbs = document.getElementById("breadcrumbs");

const modulesContainer = document.getElementById("modules-container");
const modulesCount = document.getElementById("modules-count");

const moduleDetails = document.getElementById("module-details");
const lessonsContainer = document.getElementById("lessons-container");
const lessonsCount = document.getElementById("lessons-count");

const themeToggle = document.getElementById("theme-toggle");
const serverStatus = document.getElementById("server-status");
const statusDot = document.getElementById("status-dot");

const lessonPage = document.getElementById("lesson-page");
const lessonDetails = document.getElementById("lesson-details");
const lessonBackLink = document.getElementById("lesson-back-link");

const lessonPosition = document.getElementById("lesson-position");
const lessonProgressBar = document.getElementById("lesson-progress-bar");

const previousLesson = document.getElementById("previous-lesson");
const nextLesson = document.getElementById("next-lesson");

const moduleQuizzesSection = document.getElementById(
    "module-quizzes-section"
);

const moduleQuizzesContainer = document.getElementById(
    "module-quizzes-container"
);

const quizPage = document.getElementById("quiz-page");
const quizDetails = document.getElementById("quiz-details");
const quizBackLink = document.getElementById("quiz-back-link");

let navigationId = 0;


// ==========================
// Управление цветовой темой
// ==========================

function setTheme(theme) {
    document.documentElement.dataset.theme = theme;

    localStorage.setItem("theme", theme);

    themeToggle.textContent =
        theme === "dark" ? "☀ Светлая тема" : "☾ Тёмная тема";
}

function initTheme() {
    const savedTheme = localStorage.getItem("theme");

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    ).matches ? "dark" : "light";

    setTheme(savedTheme || systemTheme);
}

themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme;

    setTheme(currentTheme === "dark" ? "light" : "dark");
});


// ==========================
// Проверка состояния backend
// ==========================

async function checkBackend() {
    try {
        const data = await api.getHealth();

        if (data.status !== "healthy") {
            throw new Error("Backend is unhealthy");
        }

        serverStatus.textContent = "Сервер работает";
        statusDot.className = "status-dot online";

    } catch (error) {
        serverStatus.textContent = "Сервер недоступен";
        statusDot.className = "status-dot offline";
    }
}


// ==========================
// Отображение ошибок
// ==========================

function showError(container, text) {
    const message = document.createElement("p");

    message.className = "error";
    message.textContent = text;

    container.replaceChildren(message);
}


// ==========================
// Карточка учебного модуля
// ==========================

function createModuleCard(module) {
    const card = document.createElement("a");

    card.className = "module-card";
    card.href = `#/modules/${module.id}`;

    const number = document.createElement("span");
    number.className = "module-number";
    number.textContent = `МОДУЛЬ ${module.id}`;

    const title = document.createElement("h3");
    title.textContent = module.title;

    const description = document.createElement("p");
    description.textContent = module.description;

    const meta = document.createElement("div");
    meta.className = "module-meta";
    meta.textContent = `Количество уроков: ${module.lessons_count}`;

    card.append(number, title, description, meta);

    return card;
}


// ==========================
// Загрузка каталога
// ==========================

async function loadModules(requestId) {
    modulesContainer.textContent = "Загрузка модулей...";
    modulesCount.textContent = "";

    try {
        const modules = await api.getModules();

        if (requestId !== navigationId) {
            return;
        }

        modulesContainer.replaceChildren();

        modulesCount.textContent = `Всего: ${modules.length}`;

        if (modules.length === 0) {
            modulesContainer.textContent =
                "Учебных модулей пока нет.";

            return;
        }

        for (const module of modules) {
            modulesContainer.appendChild(
                createModuleCard(module)
            );
        }

    } catch (error) {
        if (requestId !== navigationId) {
            return;
        }

        showError(
            modulesContainer,
            "Не удалось загрузить учебные модули."
        );

        console.error(error);
    }
}


// ==========================
// Информация о модуле
// ==========================

function renderModule(module) {
    const number = document.createElement("div");

    number.className = "eyebrow";
    number.textContent = `МОДУЛЬ ${module.id}`;

    const title = document.createElement("h1");
    title.textContent = module.title;

    const description = document.createElement("p");

    description.className = "module-description";
    description.textContent = module.description;

    const info = document.createElement("span");

    info.className = "module-info";
    info.textContent = `Количество уроков: ${module.lessons_count}`;

    moduleDetails.replaceChildren(
        number,
        title,
        description,
        info
    );
}


// ==========================
// Карточка урока
// ==========================

function createLessonCard(lesson, index) {
    const card = document.createElement("a");

    card.className = "lesson-card";
    card.href = `#/lessons/${lesson.id}`;

    const number = document.createElement("div");
    number.className = "lesson-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const body = document.createElement("div");
    body.className = "lesson-body";

    const title = document.createElement("h3");
    title.className = "lesson-title";
    title.textContent = lesson.title;

    const type = document.createElement("span");
    type.className = "lesson-type";
    type.textContent = "Учебный материал";

    body.append(title, type);
    card.append(number, body);

    return card;
}

// ==========================
// Загрузка тестов модуля
// ==========================

async function loadModuleQuizzes(moduleId, requestId) {
    moduleQuizzesSection.hidden = false;

    moduleQuizzesContainer.textContent =
        "Загрузка тестов...";

    try {
        const quizzes = await api.getModuleQuizzes(moduleId);

        if (requestId !== navigationId) {
            return;
        }

        moduleQuizzesContainer.replaceChildren();

        if (quizzes.length === 0) {
            moduleQuizzesContainer.textContent =
                "Для этого модуля пока нет тестов.";

            return;
        }

        for (const quiz of quizzes) {
            const card = document.createElement("a");

            card.className = "lesson-card";
            card.href = `#/quizzes/${quiz.id}`;

            const icon = document.createElement("div");
            icon.className = "lesson-number";
            icon.textContent = "?";

            const body = document.createElement("div");
            body.className = "lesson-body";

            const title = document.createElement("h3");
            title.className = "lesson-title";
            title.textContent = quiz.title;

            const type = document.createElement("span");
            type.className = "lesson-type";
            type.textContent = "Проверка знаний";

            body.append(title, type);
            card.append(icon, body);

            moduleQuizzesContainer.appendChild(card);
        }

    } catch (error) {
        if (requestId !== navigationId) {
            return;
        }

        showError(
            moduleQuizzesContainer,
            "Не удалось загрузить тесты."
        );

        console.error(error);
    }
}

// ==========================
// Загрузка страницы модуля
// ==========================

async function loadModule(moduleId, requestId) {
    moduleQuizzesSection.hidden = true;
    moduleQuizzesContainer.replaceChildren();
    moduleDetails.textContent = "Загрузка модуля...";
    lessonsContainer.textContent = "Загрузка уроков...";
    lessonsCount.textContent = "";

    try {
        const [module, lessons] = await Promise.all([
            api.getModule(moduleId),
            api.getModuleLessons(moduleId)
        ]);

        if (requestId !== navigationId) {
            return;
        }

        renderModule(module);
        loadModuleQuizzes(moduleId, requestId);

        breadcrumbs.textContent =
            `Обучение / Каталог / ${module.title}`;

        lessonsContainer.replaceChildren();

        lessonsCount.textContent = `Всего: ${lessons.length}`;

        if (lessons.length === 0) {
            lessonsContainer.textContent =
                "В этом модуле пока нет уроков.";

            return;
        }

        lessons.forEach((lesson, index) => {
            lessonsContainer.appendChild(
                createLessonCard(lesson, index)
            );
        });

    } catch (error) {
        if (requestId !== navigationId) {
            return;
        }

        showError(
            moduleDetails,
            "Не удалось загрузить учебный модуль."
        );

        lessonsContainer.replaceChildren();

        console.error(error);
    }
}

// ==========================
// Отображение урока
// ==========================

function renderLesson(lesson, module) {
    const title = document.createElement("h1");
    title.textContent = lesson.title;

    const moduleName = document.createElement("p");
    moduleName.className = "lesson-module-name";
    moduleName.textContent = module.title;

    const content = document.createElement("article");
    content.className = "lesson-content";
    content.textContent = lesson.content;

    lessonDetails.replaceChildren(
        title,
        moduleName,
        content
    );
}

// ==========================
// Загрузка страницы урока
// ==========================

async function loadLesson(lessonId, requestId) {
    lessonDetails.textContent = "Загрузка урока...";
    lessonPosition.textContent = "";
    lessonProgressBar.value = 0;

    lessonBackLink.href = "#/";

    previousLesson.hidden = true;
    nextLesson.hidden = true;

    try {
        const lesson = await api.getLesson(lessonId);

        if (requestId !== navigationId) {
            return;
        }

        lessonBackLink.href = `#/modules/${lesson.module_id}`;

        const [module, lessons] = await Promise.all([
            api.getModule(lesson.module_id),
            api.getModuleLessons(lesson.module_id)
        ]);

        if (requestId !== navigationId) {
            return;
        }

        const currentIndex = lessons.findIndex(
            item => item.id === lesson.id
        );

        if (currentIndex === -1) {
            throw new Error("Lesson not found in module");
        }

        renderLesson(lesson, module);

        breadcrumbs.textContent =
            `Обучение / ${module.title} / ${lesson.title}`;

        lessonPosition.textContent =
            `УРОК ${currentIndex + 1} ИЗ ${lessons.length}`;

        lessonProgressBar.value =
            ((currentIndex + 1) / lessons.length) * 100;

        if (currentIndex > 0) {
            const previous = lessons[currentIndex - 1];

            previousLesson.href = `#/lessons/${previous.id}`;
            previousLesson.hidden = false;
        }

        if (currentIndex < lessons.length - 1) {
            const next = lessons[currentIndex + 1];

            nextLesson.href = `#/lessons/${next.id}`;
            nextLesson.hidden = false;
        }

    } catch (error) {
        if (requestId !== navigationId) {
            return;
        }

        showError(
            lessonDetails,
            "Не удалось загрузить учебный материал."
        );

        console.error(error);
    }
}

// ==========================
// Создание карточки вопроса
// ==========================

function createQuestionCard(question, index) {
    const card = document.createElement("fieldset");
    card.className = "quiz-question";

    const title = document.createElement("legend");
    title.className = "quiz-question-title";

    title.textContent =
        `${index + 1}. ${question.question}`;

    card.appendChild(title);

    question.options.forEach((option, optionIndex) => {
        const label = document.createElement("label");
        label.className = "quiz-option";

        const input = document.createElement("input");

        input.type = "radio";
        input.name = `question-${question.id}`;
        input.value = String(optionIndex);

        const text = document.createElement("span");
        text.textContent = option;

        label.append(input, text);
        card.appendChild(label);
    });

    return card;
}

// ==========================
// Отображение теста
// ==========================

function renderQuiz(quiz) {
    const title = document.createElement("h1");
    title.textContent = quiz.title;

    const description = document.createElement("p");
    description.className = "quiz-description";

    description.textContent =
        `Количество вопросов: ${quiz.questions.length}`;

    quizDetails.replaceChildren(title, description);

    const total = quiz.questions.length;

    if (total === 0) {
        const message = document.createElement("p");

        message.textContent =
            "В этом тесте пока нет вопросов.";

        quizDetails.appendChild(message);
        return;
    }

    // Индикатор заполнения

    const progressContainer = document.createElement("div");
    progressContainer.className = "quiz-progress";

    const progressText = document.createElement("div");
    progressText.className = "quiz-progress-text";

    const progressBar = document.createElement("progress");

    progressBar.className = "progress-bar";
    progressBar.max = total;
    progressBar.value = 0;

    progressBar.setAttribute(
        "aria-label",
        "Количество заполненных вопросов"
    );

    progressContainer.append(progressText, progressBar);

    // Форма с вопросами

    const form = document.createElement("form");

    quiz.questions.forEach((question, index) => {
        form.appendChild(
            createQuestionCard(question, index)
        );
    });

    // Кнопки управления

    const actions = document.createElement("div");
    actions.className = "quiz-actions";

    const resetButton = document.createElement("button");

    resetButton.type = "button";
    resetButton.className = "lesson-nav-button";
    resetButton.textContent = "Начать заново";

    const finishButton = document.createElement("button");

    finishButton.type = "submit";
    finishButton.className =
        "lesson-nav-button primary-button";

    finishButton.textContent = "Завершить тест";

    actions.append(resetButton, finishButton);

    // Сообщение о завершении

    const result = document.createElement("div");
    result.className = "quiz-result";
    result.hidden = true;
    result.setAttribute("role", "status");

    function updateProgress() {
        const answered = form.querySelectorAll(
            'input[type="radio"]:checked'
        ).length;

        progressText.textContent =
            `Выбрано ответов: ${answered} из ${total}`;

        progressBar.value = answered;

        finishButton.disabled = answered !== total;

        result.hidden = true;
    }

    form.addEventListener("change", updateProgress);

    resetButton.addEventListener("click", () => {
        form.reset();
        updateProgress();
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const answered = form.querySelectorAll(
            'input[type="radio"]:checked'
        ).length;

        if (answered !== total) {
            return;
        }

        result.textContent =
            `Тест завершён. Вы ответили на ${answered} ` +
            `из ${total} вопросов. ` +
            `Проверка правильности ответов пока недоступна.`;

        result.hidden = false;
    });

    form.append(actions, result);

    quizDetails.append(progressContainer, form);

    updateProgress();
}

// ==========================
// Загрузка страницы теста
// ==========================

async function loadQuiz(quizId, requestId) {
    quizDetails.textContent = "Загрузка теста...";

    quizBackLink.href = "#/";
    quizBackLink.textContent = "← Все модули";

    try {
        const quiz = await api.getQuiz(quizId);

        if (requestId !== navigationId) {
            return;
        }

        quizBackLink.href = `#/modules/${quiz.module_id}`;
        quizBackLink.textContent = "← Вернуться к модулю";

        breadcrumbs.textContent =
            `Обучение / Тестирование / ${quiz.title}`;

        renderQuiz(quiz);

    } catch (error) {
        if (requestId !== navigationId) {
            return;
        }

        showError(
            quizDetails,
            "Не удалось загрузить учебный тест."
        );

        console.error(error);
    }
}

// ==========================
// Навигация внутри SPA
// ==========================

function showPage(page) {
    catalogPage.hidden = page !== catalogPage;
    modulePage.hidden = page !== modulePage;
    lessonPage.hidden = page !== lessonPage;
    quizPage.hidden = page !== quizPage;
}

function showCatalog() {
    const requestId = ++navigationId;

    showPage(catalogPage);

    breadcrumbs.textContent =
        "Обучение / Каталог модулей";

    loadModules(requestId);
}

function showModule(moduleId) {
    const requestId = ++navigationId;

    showPage(modulePage);

    breadcrumbs.textContent =
        `Обучение / Каталог / Модуль ${moduleId}`;

    loadModule(moduleId, requestId);
}

function showLesson(lessonId) {
    const requestId = ++navigationId;

    showPage(lessonPage);

    breadcrumbs.textContent =
        `Обучение / Урок ${lessonId}`;

    loadLesson(lessonId, requestId);
}

function showQuiz(quizId) {
    const requestId = ++navigationId;

    showPage(quizPage);

    breadcrumbs.textContent =
        `Обучение / Тест ${quizId}`;

    loadQuiz(quizId, requestId);
}

function handleRoute() {
    const hash = window.location.hash;

    const moduleMatch = hash.match(
        /^#\/modules\/(\d+)$/
    );

    const lessonMatch = hash.match(
        /^#\/lessons\/(\d+)$/
    );

    const quizMatch = hash.match(
        /^#\/quizzes\/(\d+)$/
    );

    if (quizMatch) {
        showQuiz(Number(quizMatch[1]));

    } else if (lessonMatch) {
        showLesson(Number(lessonMatch[1]));

    } else if (moduleMatch) {
        showModule(Number(moduleMatch[1]));

    } else {
        showCatalog();
    }

    window.scrollTo(0, 0);
}
window.addEventListener("hashchange", handleRoute);


// ==========================
// Запуск приложения
// ==========================

initTheme();
checkBackend();
handleRoute();