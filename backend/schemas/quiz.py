
from pydantic import BaseModel


class QuizQuestion(BaseModel):
    id: int
    question: str
    options: list[str]


class Quiz(BaseModel):
    id: int
    module_id: int
    title: str
    questions: list[QuizQuestion]

class QuizSummary(BaseModel):
    id: int
    module_id: int
    title: str