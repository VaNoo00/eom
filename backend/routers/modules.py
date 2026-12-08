import json
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi import APIRouter
from schemas.lesson import Lesson
from schemas.module import Module

router = APIRouter(
    prefix="/api/modules",
    tags=["Modules"]
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_FILE = BASE_DIR / "data" / "modules.json"


@router.get("/", response_model=list[Module])
def get_modules():
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        modules = json.load(file)

    return modules


@router.get("/{module_id}", response_model=Module)
def get_module(module_id: int):
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        modules = json.load(file)

    for module in modules:
        if module["id"] == module_id:
            return module

    raise HTTPException(status_code=404, detail="Module not found")


@router.get("/{module_id}/lessons", response_model=list[Lesson])
def get_module_lessons(module_id: int):
    with open(DATA_FILE, "r", encoding="utf-8") as file:
        modules = json.load(file)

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

    with open(DATA_FILE.parent / "lessons.json", "r", encoding="utf-8") as file:
        lessons = json.load(file)

    module_lessons = []

    for lesson in lessons:
        if lesson["module_id"] == module_id:
            module_lessons.append(lesson)

    return module_lessons
