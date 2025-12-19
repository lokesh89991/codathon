from sqlalchemy import Column, Integer, String, ForeignKey, JSON
from database import Base


class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    question_set_id = Column(Integer, ForeignKey("question_sets.id"), nullable=False)
    question = Column(String, nullable=False)
    model_answer = Column(String, nullable=False)
    tags = Column(JSON, nullable=False)  # Stored as JSON array

    # Relationship to question_set
    question_set = relationship("QuestionSet", back_populates="questions")

