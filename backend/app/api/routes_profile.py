from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.database_models import AnalysisRecord
from app.models.schemas import FinalAnalysis

router = APIRouter()


@router.get("/history")
def get_analysis_history(db: Session = Depends(get_db)):
    records = (
        db.query(AnalysisRecord)
        .order_by(AnalysisRecord.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": r.id,
            "name": r.student_name,
            "career_goal": r.career_goal,
            "readiness_score": r.readiness_score,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in records
    ]


@router.get("/{record_id}")
def get_analysis(record_id: int, db: Session = Depends(get_db)):
    record = db.query(AnalysisRecord).filter(AnalysisRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return {
        "id": record.id,
        "name": record.student_name,
        "profile": record.profile_data,
        "skill_analysis": record.skill_analysis_data,
        "career_recommendations": record.career_recommendations_data,
        "selected_career": record.selected_career_data,
        "learning_roadmap": record.learning_roadmap_data,
        "readiness_score": record.readiness_score,
        "created_at": record.created_at.isoformat() if record.created_at else None,
    }
