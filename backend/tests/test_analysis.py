from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app
from app.models.schemas import (
    ProfileResult,
    SkillAnalysis,
    CareerRecommendation,
    LearningRoadmap,
    LearningWeek,
)

client = TestClient(app)


def mock_graph_invoke(state):
    return {
        **state,
        "profile": ProfileResult(
            summary="Test student profile",
            education="B.Tech in Computer Science",
            experience_level="Beginner",
            interests=["AI"],
            skills=[{"name": "Python", "level": 75}],
            projects=["Test project"],
            career_goal="ML Engineer",
            profile_strengths=["Python"],
        ).model_dump(),
        "skill_analysis": SkillAnalysis(
            readiness_score=65,
            strengths=["Python"],
            skill_gaps=[],
            recommendations=["Learn ML"],
            covered_skills=["Python"],
            total_required=1,
        ).model_dump(),
        "career_recommendations": [
            CareerRecommendation(
                title="ML Engineer",
                match_percentage=85,
                reason="Good fit",
                required_skills=["Python", "ML"],
                student_matching_skills=["Python"],
                missing_skills=["ML"],
                career_outlook="Growing",
                recommended=True,
            ).model_dump()
        ],
        "selected_career": CareerRecommendation(
            title="ML Engineer",
            match_percentage=85,
            reason="Good fit",
            required_skills=["Python", "ML"],
            student_matching_skills=["Python"],
            missing_skills=["ML"],
            career_outlook="Growing",
            recommended=True,
        ).model_dump(),
        "learning_roadmap": LearningRoadmap(
            duration="4 weeks",
            weekly_goals=[
                LearningWeek(
                    week=1,
                    title="Fundamentals",
                    topics=["ML basics"],
                    exercises=["Exercise 1"],
                    project="Build model",
                    milestone="Done",
                    expected_outcome="Know ML",
                )
            ],
            overall_outcome="Career ready",
        ).model_dump(),
        "agent_status": {
            "profile": "completed",
            "skill_gap": "completed",
            "career": "completed",
            "learning": "completed",
        },
        "errors": [],
    }


@patch("app.services.analysis_service.career_graph")
def test_analyze_endpoint(mock_graph):
    mock_graph.invoke = mock_graph_invoke

    payload = {
        "name": "Test Student",
        "education": "B.Tech",
        "degree": "Computer Science",
        "year": 3,
        "experience": "Beginner",
        "interests": ["AI"],
        "skills": [{"name": "Python", "level": 75}],
        "projects": ["Test project"],
        "certifications": [],
        "career_goal": "ML Engineer",
    }

    response = client.post("/api/analyze", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "profile" in data
    assert "skill_analysis" in data
    assert "career_recommendations" in data
    assert "learning_roadmap" in data
    assert data["skill_analysis"]["readiness_score"] == 65


def test_analyze_endpoint_invalid_input():
    response = client.post("/api/analyze", json={"name": ""})
    assert response.status_code == 422


def test_analyze_endpoint_missing_fields():
    response = client.post("/api/analyze", json={})
    assert response.status_code == 422
