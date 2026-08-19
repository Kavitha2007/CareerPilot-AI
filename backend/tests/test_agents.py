import pytest
from app.models.schemas import (
    StudentInput,
    SkillLevel,
    ProfileResult,
    SkillAnalysis,
    SkillGapItem,
    CareerRecommendation,
    LearningRoadmap,
    LearningWeek,
    FinalAnalysis,
)
from app.utils.helpers import calculate_readiness_score, clamp


def test_student_input_validation():
    student = StudentInput(
        name="Test Student",
        education="B.Tech",
        degree="Computer Science",
        year=3,
        experience="Beginner",
        interests=["AI"],
        skills=[SkillLevel(name="Python", level=75)],
        projects=["Test project"],
        certifications=[],
        career_goal="ML Engineer",
    )
    assert student.name == "Test Student"
    assert student.year == 3
    assert len(student.skills) == 1


def test_student_input_rejects_empty_name():
    with pytest.raises(Exception):
        StudentInput(
            name="",
            education="B.Tech",
            degree="CS",
            year=3,
            career_goal="ML Engineer",
        )


def test_student_input_rejects_invalid_level():
    with pytest.raises(Exception):
        SkillLevel(name="Python", level=150)


def test_skill_level_constraints():
    s1 = SkillLevel(name="Python", level=0)
    s2 = SkillLevel(name="Python", level=100)
    assert s1.level == 0
    assert s2.level == 100


def test_clamp():
    assert clamp(50) == 50
    assert clamp(-10) == 0
    assert clamp(150) == 100
    assert clamp(50, 20, 80) == 50


def test_calculate_readiness_score_basic():
    current = [{"name": "Python", "level": 80}]
    required = [{"name": "Python", "level": 80}]
    score = calculate_readiness_score(current, required)
    assert score == 100


def test_calculate_readiness_score_partial():
    current = [{"name": "Python", "level": 40}]
    required = [{"name": "Python", "level": 80}]
    score = calculate_readiness_score(current, required)
    assert score == 50


def test_calculate_readiness_score_no_match():
    current = [{"name": "Java", "level": 80}]
    required = [{"name": "Python", "level": 80}]
    score = calculate_readiness_score(current, required)
    assert score == 0


def test_calculate_readiness_score_empty():
    assert calculate_readiness_score([], []) == 0
    assert calculate_readiness_score([], [{"name": "Python", "level": 80}]) == 0


def test_calculate_readiness_score_multiple_skills():
    current = [
        {"name": "Python", "level": 80},
        {"name": "SQL", "level": 60},
    ]
    required = [
        {"name": "Python", "level": 80},
        {"name": "SQL", "level": 80},
    ]
    score = calculate_readiness_score(current, required)
    expected = int(((80 / 80) + (60 / 80)) / 2 * 100)
    assert score == expected


def test_skill_gap_item_schema():
    gap = SkillGapItem(
        skill="Deep Learning",
        current_level=20,
        required_level=70,
        gap=50,
        priority="high",
    )
    assert gap.skill == "Deep Learning"
    assert gap.gap == 50


def test_skill_analysis_schema():
    analysis = SkillAnalysis(
        readiness_score=65,
        strengths=["Python"],
        skill_gaps=[
            SkillGapItem(skill="ML", current_level=30, required_level=70, gap=40, priority="high")
        ],
        recommendations=["Practice ML"],
        covered_skills=["Python"],
        total_required=1,
    )
    assert analysis.readiness_score == 65
    assert len(analysis.skill_gaps) == 1


def test_career_recommendation_schema():
    rec = CareerRecommendation(
        title="ML Engineer",
        match_percentage=85,
        reason="Good fit",
        required_skills=["Python", "ML"],
        student_matching_skills=["Python"],
        missing_skills=["ML"],
        career_outlook="Growing",
        recommended=True,
    )
    assert rec.title == "ML Engineer"
    assert rec.recommended is True


def test_learning_roadmap_schema():
    roadmap = LearningRoadmap(
        duration="4 weeks",
        weekly_goals=[
            LearningWeek(
                week=1,
                title="Fundamentals",
                topics=["Python basics"],
                exercises=["Exercise 1"],
                project="Build app",
                milestone="Complete basics",
                expected_outcome="Know Python",
            )
        ],
        overall_outcome="Be career ready",
    )
    assert roadmap.duration == "4 weeks"
    assert len(roadmap.weekly_goals) == 1


def test_final_analysis_schema():
    analysis = FinalAnalysis(
        profile=ProfileResult(summary="Test", education="B.Tech"),
        skill_analysis=SkillAnalysis(readiness_score=50),
        career_recommendations=[],
        selected_career=None,
        learning_roadmap=None,
        agent_status={},
        errors=[],
    )
    assert analysis.skill_analysis.readiness_score == 50
    assert analysis.errors == []
