from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os

# SQLite database URL
# In serverless/production environments like Vercel, the filesystem is read-only
# except for the /tmp directory. Use /tmp there, and a local file in development.
if os.getenv("NODE_ENV") == "production" or os.getenv("VERCEL_ENV"):
    # Four leading slashes: sqlite:////tmp/path (absolute path)
    SQLALCHEMY_DATABASE_URL = "sqlite:////tmp/interview_questions.db"
else:
    # Local development: create DB file in project directory
    SQLALCHEMY_DATABASE_URL = "sqlite:///./interview_questions.db"

# Create engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# Create SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create Base class for models
Base = declarative_base()


def get_db():
    """Dependency to get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

