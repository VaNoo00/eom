
import json
from pathlib import Path

from fastapi import APIRouter, HTTPException
from schemas.lesson import Lesson

router = APIRouter(
    prefix="/api/lessons",
    tags=["Lessons"]
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "lessons.json"


@router.get("/{lesson_id}", response_model=Lesson)
def get_lesson(lesson_id: int):
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        lessons = json.load(file)

    for lesson in lessons:
        if lesson["id"] == lesson_id:
            return lesson

    raise HTTPException(
        status_code=404,
        detail="Lesson not found"
    )
