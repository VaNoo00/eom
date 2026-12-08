from fastapi.testclient import TestClient
from routers.modules import get_modules_data
from main import app

client = TestClient(app)


def test_health():
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy"}

def test_get_modules():
    response = client.get("/api/modules/")

    assert response.status_code == 200

    modules = response.json()

    assert isinstance(modules, list)
    assert len(modules) > 0
    assert "id" in modules[0]
    assert "title" in modules[0]
    assert "description" in modules[0]
    assert "lessons_count" in modules[0]
    
def test_get_module():
    response = client.get("/api/modules/1")
    
    assert response.status_code == 200
    module = response.json()
    assert isinstance(module, dict)
    assert module["id"] == 1
    
def test_module_not_found():
    response = client.get("/api/modules/9999")

    assert response.status_code == 404
    assert response.json() == {"detail": "Module not found"}
    
def test_get_module_lessons():
    response = client.get("/api/modules/1/lessons")

    assert response.status_code == 200

    lessons = response.json()

    assert isinstance(lessons, list)
    assert len(lessons) > 0

    for lesson in lessons:
        assert lesson["module_id"] == 1
        
def test_get_lesson():
    response = client.get("/api/lessons/1")

    assert response.status_code == 200

    lessons = response.json()

    assert isinstance(lessons, dict)
    assert lessons["id"] == 1
    assert "title" in lessons
    assert "content" in lessons
    
def test_get_quiz():
    response = client.get("/api/quizzes/1")

    assert response.status_code == 200

    quiz = response.json()

    assert isinstance(quiz, dict)
    assert quiz["id"] == 1
    assert "title" in quiz
    assert "questions" in quiz
    assert isinstance(quiz["questions"], list)
    assert len(quiz["questions"]) > 0
    
def test_quiz_hides_correct_answers():
    response = client.get("/api/quizzes/1")

    assert response.status_code == 200

    quiz = response.json()
    questions = quiz["questions"]

    assert len(questions) > 0

    for question in questions:
        assert "correct_answer" not in question

def test_get_empty_modules():
    def override_modules_data():
        return []

    app.dependency_overrides[get_modules_data] = override_modules_data

    try:
        response = client.get("/api/modules/")

        assert response.status_code == 200
        assert response.json() == []
    finally:
        app.dependency_overrides.pop(get_modules_data)