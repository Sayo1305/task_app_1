from uuid import UUID
from typing import Optional
from pydantic import BaseModel, Field

class TaskCreate(BaseModel):
    task: str = Field(..., example="Buy groceries")

class TaskUpdate(BaseModel):
    task: Optional[str] = None
    is_done: Optional[bool] = None

class TaskRead(BaseModel):
    id: UUID
    task: str
    is_done: bool

    class Config:
        orm_mode = True
