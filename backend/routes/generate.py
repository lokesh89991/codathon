from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models.user import User
from models.question_set import QuestionSet
from models.question import Question
from utils.auth import get_current_user
from services.llm_service import generate_questions

router = APIRouter(prefix="/generate", tags=["generate"])


class GenerateRequest(BaseModel):
    role: str
    difficulty: str


class QuestionResponse(BaseModel):
    question: str
    model_answer: str
    tags: list


class GenerateResponse(BaseModel):
    questions: list[QuestionResponse]


@router.post("", response_model=GenerateResponse)
def generate_question_set(
    request: GenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generate interview questions using LLM"""
    # Validate difficulty
    valid_difficulties = ["Junior", "Mid", "Senior"]
    if request.difficulty not in valid_difficulties:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Difficulty must be one of: {', '.join(valid_difficulties)}"
        )
    
    try:
        # Generate questions using LLM
        llm_questions = generate_questions(request.role, request.difficulty)
        
        # Format response
        questions = [
            QuestionResponse(
                question=q["question"],
                model_answer=q["model_answer"],
                tags=q.get("tags", [])
            )
            for q in llm_questions
        ]
        
        return GenerateResponse(questions=questions)
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LLM generation error: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate questions: {str(e)}"
        )

