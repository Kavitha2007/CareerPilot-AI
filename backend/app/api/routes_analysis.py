from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.schemas import StudentInput, FinalAnalysis
from app.services.analysis_service import run_career_analysis
from app.models.database_models import AnalysisRecord
import traceback

router = APIRouter()


@router.post("/analyze", response_model=FinalAnalysis)
async def analyze_student(student: StudentInput, db: Session = Depends(get_db)):
    try:
        result = await run_career_analysis(student)

        try:
            record = AnalysisRecord(
                student_name=student.name,
                education=student.education,
                degree=student.degree,
                year=student.year,
                career_goal=student.career_goal,
                profile_data=result.profile.model_dump() if result.profile else {},
                skill_analysis_data=result.skill_analysis.model_dump() if result.skill_analysis else {},
                career_recommendations_data=[c.model_dump() for c in result.career_recommendations] if result.career_recommendations else [],
                selected_career_data=result.selected_career.model_dump() if result.selected_career else {},
                learning_roadmap_data=result.learning_roadmap.model_dump() if result.learning_roadmap else {},
                readiness_score=result.skill_analysis.readiness_score if result.skill_analysis else 0,
            )
            db.add(record)
            db.commit()
        except Exception:
            traceback.print_exc()

        return result

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
