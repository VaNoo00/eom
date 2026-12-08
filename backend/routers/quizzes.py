from pathlib import Path

from fastapi import APIRouter, HTTPException
from schemas.quiz import Quiz
from utils.json_loader import load_json


router = APIRouter(
    prefix="/api/quizzes",
    tags=["Quizzes"]
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "quizzes.json"


@router.get("/{quiz_id}", response_model=Quiz)
def get_quiz(quiz_id: int):
    quizzes = load_json(DATA_FILE)

    for quiz in quizzes:
        if quiz["id"] == quiz_id:
            return quiz

    raise HTTPException(
        status_code=404,
        detail="Quiz not found"
    )