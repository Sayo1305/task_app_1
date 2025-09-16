import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from model import Base  # make sure models.py is correct
from dotenv import load_dotenv


load_dotenv()  # take environment variables from .env file
# -----------------------
# Read environment variables
# -----------------------
POSTGRES_USER = os.getenv("POSTGRES_USER", "postgres")
POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD", "postgres")
POSTGRES_DB = os.getenv("POSTGRES_DB", "postgres")
POSTGRES_HOST = os.getenv("POSTGRES_HOST", "localhost")
POSTGRES_PORT = os.getenv("POSTGRES_PORT", "5432")

# Build DATABASE_URL from env vars
DATABASE_URL = f"postgresql://{POSTGRES_USER}:{POSTGRES_PASSWORD}@{POSTGRES_HOST}:{POSTGRES_PORT}/{POSTGRES_DB}"
print("DATABASE_URL:", DATABASE_URL)

# -----------------------
# Database setup
# -----------------------
engine = create_engine(DATABASE_URL, echo=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)

# Create tables (dev only; use Alembic in prod)
Base.metadata.create_all(bind=engine)

# -----------------------
# Dependency for FastAPI
# -----------------------
def get_db():
    db: Session = SessionLocal()
    try:
        yield db
    finally:
        db.close()
