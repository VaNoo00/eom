from pydantic import BaseModel


class Lesson(BaseModel):
    id: int
    module_id: int
    title: str
    content: str