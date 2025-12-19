from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_
from pydantic import BaseModel
from database import get_db
from models.user import User
from models.question_set import QuestionSet
from models.question import Question
from utils.auth import get_current_user
import csv
import io

router = APIRouter(prefix="/question-sets", tags=["question-sets"])


class QuestionCreate(BaseModel):
    question: str
    model_answer: str
    tags: list


class QuestionSetCreate(BaseModel):
    role: str
    difficulty: str
    questions: List[QuestionCreate]


class QuestionResponse(BaseModel):
    id: int
    question: str
    model_answer: str
    tags: list

    class Config:
        from_attributes = True


class QuestionSetResponse(BaseModel):
    id: int
    role: str
    difficulty: str
    created_at: str
    questions: List[QuestionResponse]

    class Config:
        from_attributes = True


class QuestionSetListItem(BaseModel):
    id: int
    role: str
    difficulty: str
    created_at: str
    question_count: int

    class Config:
        from_attributes = True


@router.post("", status_code=status.HTTP_201_CREATED, response_model=QuestionSetResponse)
def create_question_set(
    question_set_data: QuestionSetCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Save a generated question set"""
    # Create question set
    new_question_set = QuestionSet(
        user_id=current_user.id,
        role=question_set_data.role,
        difficulty=question_set_data.difficulty
    )
    db.add(new_question_set)
    db.commit()
    db.refresh(new_question_set)
    
    # Create questions
    for q_data in question_set_data.questions:
        new_question = Question(
            question_set_id=new_question_set.id,
            question=q_data.question,
            model_answer=q_data.model_answer,
            tags=q_data.tags
        )
        db.add(new_question)
    
    db.commit()
    db.refresh(new_question_set)
    
    # Load questions for response
    questions = db.query(Question).filter(
        Question.question_set_id == new_question_set.id
    ).all()
    
    return QuestionSetResponse(
        id=new_question_set.id,
        role=new_question_set.role,
        difficulty=new_question_set.difficulty,
        created_at=new_question_set.created_at.isoformat(),
        questions=[
            QuestionResponse(
                id=q.id,
                question=q.question,
                model_answer=q.model_answer,
                tags=q.tags
            )
            for q in questions
        ]
    )


@router.get("", response_model=List[QuestionSetListItem])
def list_question_sets(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """List all question sets for the current user"""
    question_sets = db.query(QuestionSet).filter(
        QuestionSet.user_id == current_user.id
    ).order_by(QuestionSet.created_at.desc()).all()
    
    result = []
    for qs in question_sets:
        question_count = db.query(Question).filter(
            Question.question_set_id == qs.id
        ).count()
        
        result.append(QuestionSetListItem(
            id=qs.id,
            role=qs.role,
            difficulty=qs.difficulty,
            created_at=qs.created_at.isoformat(),
            question_count=question_count
        ))
    
    return result


@router.get("/{question_set_id}", response_model=QuestionSetResponse)
def get_question_set(
    question_set_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific question set by ID"""
    question_set = db.query(QuestionSet).filter(
        QuestionSet.id == question_set_id,
        QuestionSet.user_id == current_user.id
    ).first()
    
    if not question_set:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question set not found"
        )
    
    questions = db.query(Question).filter(
        Question.question_set_id == question_set_id
    ).all()
    
    return QuestionSetResponse(
        id=question_set.id,
        role=question_set.role,
        difficulty=question_set.difficulty,
        created_at=question_set.created_at.isoformat(),
        questions=[
            QuestionResponse(
                id=q.id,
                question=q.question,
                model_answer=q.model_answer,
                tags=q.tags
            )
            for q in questions
        ]
    )


@router.get("/search", response_model=List[QuestionSetListItem])
def search_question_sets(
    q: str = Query(..., description="Search query"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Search question sets by role, difficulty, question text, or tags"""
    search_term = f"%{q.lower()}%"
    
    # Search in question sets (role, difficulty) and questions (question text, tags)
    question_sets = db.query(QuestionSet).join(Question).filter(
        QuestionSet.user_id == current_user.id,
        or_(
            QuestionSet.role.ilike(search_term),
            QuestionSet.difficulty.ilike(search_term),
            Question.question.ilike(search_term),
            Question.tags.cast(str).ilike(search_term)
        )
    ).distinct().order_by(QuestionSet.created_at.desc()).all()
    
    result = []
    for qs in question_sets:
        question_count = db.query(Question).filter(
            Question.question_set_id == qs.id
        ).count()
        
        result.append(QuestionSetListItem(
            id=qs.id,
            role=qs.role,
            difficulty=qs.difficulty,
            created_at=qs.created_at.isoformat(),
            question_count=question_count
        ))
    
    return result


@router.get("/{question_set_id}/export/csv")
def export_question_set_csv(
    question_set_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Export a question set as CSV"""
    question_set = db.query(QuestionSet).filter(
        QuestionSet.id == question_set_id,
        QuestionSet.user_id == current_user.id
    ).first()
    
    if not question_set:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question set not found"
        )
    
    questions = db.query(Question).filter(
        Question.question_set_id == question_set_id
    ).all()
    
    # Create CSV in memory
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Write header
    writer.writerow(["Question", "Model Answer", "Tags", "Role", "Difficulty"])
    
    # Write rows
    for q in questions:
        tags_str = ", ".join(q.tags) if q.tags else ""
        writer.writerow([
            q.question,
            q.model_answer,
            tags_str,
            question_set.role,
            question_set.difficulty
        ])
    
    output.seek(0)
    
    # Return as streaming response
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": f'attachment; filename="questions_{question_set_id}.csv"'
        }
    )

