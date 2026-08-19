from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    QuizGenerateRequest,
    QuizGenerateResponse,
    QuizSubmitRequest,
    QuizSubmitResponse,
)
from app.services.quiz_service import generate_quiz_questions, score_quiz

router = APIRouter(prefix="/quiz", tags=["quiz"])

_question_store: dict[int, dict] = {}
_next_quiz_id = 1


@router.post("/generate", response_model=QuizGenerateResponse)
def generate_quiz(request: QuizGenerateRequest):
    global _next_quiz_id

    if not request.skills:
        raise HTTPException(status_code=400, detail="At least one skill is required")

    try:
        questions = generate_quiz_questions(
            skills=request.skills,
            career_goal=request.career_goal,
            num_questions=request.num_questions,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate quiz: {str(e)}")

    if not questions:
        raise HTTPException(status_code=500, detail="No questions were generated")

    quiz_id = _next_quiz_id
    _next_quiz_id += 1
    _question_store[quiz_id] = {q.id: q for q in questions}

    return QuizGenerateResponse(
        questions=questions,
        total_skills=len(set(q.skill for q in questions)),
        skill_names=list(set(q.skill for q in questions)),
    )


@router.post("/submit", response_model=QuizSubmitResponse)
def submit_quiz(request: QuizSubmitRequest):
    if not request.answers:
        raise HTTPException(status_code=400, detail="No answers provided")

    all_questions = []
    for quiz_questions in _question_store.values():
        all_questions.extend(quiz_questions.values())

    if not all_questions:
        raise HTTPException(status_code=400, detail="No quiz questions found. Please generate a quiz first.")

    answer_map = {a.question_id: a.selected_answer for a in request.answers}

    result = score_quiz(all_questions, answer_map)

    return QuizSubmitResponse(
        results=result["results"],
        overall_score=result["overall_score"],
        overall_level=result["overall_level"],
        skills_assessed=result["skills_assessed"],
    )
