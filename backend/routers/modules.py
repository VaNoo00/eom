from pathlib import Path

from fastapi import APIRouter, HTTPException, Depends
from schemas.module import Module
from schemas.lesson import Lesson
from utils.json_loader import load_json


router = APIRouter(
    prefix="/api/modules",
    tags=["Modules"]
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "modules.json"


def get_modules_data():
    return load_json(DATA_FILE)


@router.get("/", response_model=list[Module])
def get_modules(modules: list = Depends(get_modules_data)):
    return modules


@router.get("/{module_id}", response_model=Module)
def get_module(
    module_id: int,
    modules: list = Depends(get_modules_data)
):
    for module in modules:
        if module["id"] == module_id:
            return module

    raise HTTPException(
        status_code=404,
        detail="Module not found"
    )


@router.get("/{module_id}/lessons", response_model=list[Lesson])
def get_module_lessons(
    module_id: int,
    modules: list = Depends(get_modules_data)
):
    module_exists = False

    for module in modules:
        if module["id"] == module_id:
            module_exists = True
            break

    if not module_exists:
        raise HTTPException(
            status_code=404,
            detail="Module not found"
        )

    lessons = load_json(DATA_FILE.parent / "lessons.json")

    module_lessons = []

    for lesson in lessons:
        if lesson["module_id"] == module_id:
            module_lessons.append(lesson)

    return module_lessons