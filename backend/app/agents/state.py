from typing import TypedDict, Optional, Any


class SkillLevelTyped(TypedDict):
    name: str
    level: int


class StudentState(TypedDict):
    student_input: dict
    profile: Optional[dict]
    skill_analysis: Optional[dict]
    career_recommendations: Optional[list]
    selected_career: Optional[dict]
    learning_roadmap: Optional[dict]
    agent_status: dict
    errors: list[str]
