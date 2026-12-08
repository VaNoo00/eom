from pydantic import BaseModel


class Module(BaseModel):
    id: int
    title: str
    description: str
    lessons_count: int