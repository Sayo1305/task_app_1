from typing import List
from uuid import UUID
from schema import TaskCreate, TaskUpdate, TaskRead
from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from db import get_db
from model import Task
from fastapi.middleware.cors import CORSMiddleware

# -----------------------
# FastAPI app
# -----------------------
app = FastAPI(title="Tasks API")

origins = [
    "http://localhost:5173",  # Vite dev server URL
    "http://localhost:3000",  # React dev server (if used)
    "*"  # Optional: allow all origins
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,      # or ["*"] to allow all
    allow_credentials=True,
    allow_methods=["*"],        # allow all HTTP methods
    allow_headers=["*"],        # allow all headers
)

@app.post("/tasks/", response_model=TaskRead, status_code=status.HTTP_201_CREATED)
def create_task(payload: TaskCreate, db: Session = Depends(get_db)):
    db_task = Task(task=payload.task, is_done=False)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@app.get("/tasks/", response_model=List[TaskRead])
def list_tasks(db: Session = Depends(get_db)):
    return db.query(Task).all()

@app.get("/tasks/{task_id}", response_model=TaskRead)
def get_task(task_id: UUID, db: Session = Depends(get_db)):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
    return db_task

@app.put("/tasks/{task_id}", response_model=TaskRead)
def update_task(task_id: UUID, updates: TaskUpdate, db: Session = Depends(get_db)):
    db_task = db.query(Task).filter(Task.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")

    if updates.task is not None:
        db_task.task = updates.task
    if updates.is_done is not None:
        db_task.is_done = updates.is_done

    db.commit()
    db.refresh(db_task)
    return db_task

