async function request(path) {
    const response = await fetch(path);

    if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
    }

    return response.json();
}

export const api = {
    getHealth() {
        return request("/api/health");
    },

    getModules() {
        return request("/api/modules/");
    },

    getModule(moduleId) {
        return request(`/api/modules/${moduleId}`);
    },

    getModuleLessons(moduleId) {
        return request(`/api/modules/${moduleId}/lessons`);
    },

    getLesson(lessonId) {
        return request(`/api/lessons/${lessonId}`);
    },

    getModuleQuizzes(moduleId) {
    return request(
        `/api/quizzes/?module_id=${moduleId}`
    );
    },

    getQuiz(quizId) {
        return request(`/api/quizzes/${quizId}`);
    }
};
