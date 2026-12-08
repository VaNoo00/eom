import pytest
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
        
def test_get_module_quizzes():
    response = client.get(
        "/api/quizzes/",
        params={"module_id": 1}
    )

    assert response.status_code == 200

    quizzes = response.json()

    assert isinstance(quizzes, list)
    assert len(quizzes) > 0

    for quiz in quizzes:
        assert quiz["module_id"] == 1
        assert "id" in quiz
        assert "title" in quiz
        assert "questions" not in quiz
        
@pytest.mark.parametrize("module_id", [1, 2, 3])
def test_each_module_has_quizzes(module_id):
    response = client.get(
        "/api/quizzes/",
        params={"module_id": module_id}
    )

    assert response.status_code == 200

    quizzes = response.json()

    assert isinstance(quizzes, list)
    assert len(quizzes) > 0

    for quiz in quizzes:
        assert quiz["module_id"] == module_id

        quiz_response = client.get(
            f"/api/quizzes/{quiz['id']}"
        )

        assert quiz_response.status_code == 200

        quiz_data = quiz_response.json()

        assert quiz_data["module_id"] == module_id
        assert len(quiz_data["questions"]) > 0

        for question in quiz_data["questions"]:
            assert "correct_answer" not in question
            
@pytest.mark.parametrize(
    "url, expected_status",
    [
        ("/api/lessons/9999", 404),
        ("/api/quizzes/9999", 404),
        ("/api/modules/9999/lessons", 404),
        ("/api/modules/abc", 422),
        ("/api/quizzes/", 422),
    ]
)
def test_invalid_requests(url, expected_status):
    response = client.get(url)

    assert response.status_code == expected_status

def test_get_quizzes_for_unknown_module():
    response = client.get(
        "/api/quizzes/",
        params={"module_id": 9999}
    )

    assert response.status_code == 200
    assert response.json() == []
    
@pytest.mark.parametrize(
    "url, content_type",
    [
        ("/", "text/html"),
        ("/assets/css/style.css", "text/css"),
        ("/assets/js/api.js", "javascript"),
        ("/assets/js/app.js", "javascript"),
    ]
)
def test_frontend_resources(url, content_type):
    response = client.get(url)

    assert response.status_code == 200
    assert content_type in response.headers["content-type"]
    
@pytest.mark.parametrize(
    "url",
    [
        "/backend/data/quizzes.json",
        "/data/quizzes.json",
    ]
)
def test_private_data_not_accessible(url):
    response = client.get(url)

    assert response.status_code == 404