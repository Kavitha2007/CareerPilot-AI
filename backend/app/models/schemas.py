from pydantic import BaseModel, Field
from typing import Optional


class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., min_length=5, max_length=200)
    password: str = Field(..., min_length=6, max_length=100)
    phone: Optional[str] = Field(default=None, max_length=20)


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    phone: Optional[str] = None

    class Config:
        from_attributes = True


class SkillLevel(BaseModel):
    name: str
    level: int = Field(ge=0, le=100)


class StudentInput(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    education: str = Field(..., min_length=1, max_length=100)
    degree: str = Field(..., min_length=1, max_length=100)
    year: int = Field(ge=1, le=10)
    experience: str = Field(default="Beginner")
    interests: list[str] = Field(default_factory=list)
    skills: list[SkillLevel] = Field(default_factory=list)
    projects: list[str] = Field(default_factory=list)
    certifications: list[str] = Field(default_factory=list)
    career_goal: str = Field(..., min_length=1, max_length=200)
    resume_text: Optional[str] = Field(default=None)


class SkillInfo(BaseModel):
    name: str
    level: int


class ProfileResult(BaseModel):
    summary: str = ""
    education: str = ""
    experience_level: str = ""
    interests: list[str] = []
    skills: list[SkillInfo] = []
    projects: list[str] = []
    career_goal: str = ""
    profile_strengths: list[str] = []


class SkillToAcquire(BaseModel):
    skill: str
    description: str = ""
    why_needed: str = ""
    difficulty: str = "Intermediate"
    estimated_hours: int = 0
    resources: list[str] = []


class SkillGapItem(BaseModel):
    skill: str
    current_level: int = 0
    required_level: int = 0
    gap: int = 0
    priority: str = "medium"


class SkillAnalysis(BaseModel):
    readiness_score: int = 0
    strengths: list[str] = []
    skill_gaps: list[SkillGapItem] = []
    skills_to_acquire: list[SkillToAcquire] = []
    recommendations: list[str] = []
    covered_skills: list[str] = []
    total_required: int = 0


class CareerGuideline(BaseModel):
    step: int = 0
    title: str = ""
    description: str = ""
    timeline: str = ""
    focus_areas: list[str] = []


class CareerRecommendation(BaseModel):
    title: str
    match_percentage: int = 0
    reason: str = ""
    required_skills: list[str] = []
    student_matching_skills: list[str] = []
    missing_skills: list[str] = []
    career_outlook: str = ""
    recommended: bool = False
    salary_range: str = ""
    industry_demand: str = ""
    career_guidelines: list[CareerGuideline] = []


class LearningResource(BaseModel):
    title: str = ""
    type: str = ""
    url: str = ""
    description: str = ""


class LearningWeek(BaseModel):
    week: int
    title: str
    topics: list[str] = []
    exercises: list[str] = []
    project: str = ""
    milestone: str = ""
    expected_outcome: str = ""
    estimated_hours: int = 0
    difficulty: str = "Intermediate"
    resources: list[LearningResource] = []


class LearningRoadmap(BaseModel):
    duration: str = ""
    weekly_goals: list[LearningWeek] = []
    overall_outcome: str = ""
    total_estimated_hours: int = 0


class FinalAnalysis(BaseModel):
    profile: ProfileResult
    skill_analysis: SkillAnalysis
    career_recommendations: list[CareerRecommendation] = []
    selected_career: Optional[CareerRecommendation] = None
    learning_roadmap: Optional[LearningRoadmap] = None
    agent_status: dict = {}
    errors: list[str] = []


class ResumeParseResult(BaseModel):
    name: str = ""
    education: str = ""
    degree: str = ""
    year: int = 1
    experience: str = "Beginner"
    interests: list[str] = []
    skills: list[SkillLevel] = []
    projects: list[str] = []
    certifications: list[str] = []
    career_goal: str = ""
    summary: str = ""


class QuizQuestion(BaseModel):
    id: int
    skill: str
    question: str
    options: list[str]
    correct_answer: int
    difficulty: str = "medium"
    explanation: str = ""


class QuizGenerateRequest(BaseModel):
    skills: list[str]
    career_goal: str = ""
    num_questions: int = Field(default=3, ge=1, le=5)


class QuizGenerateResponse(BaseModel):
    questions: list[QuizQuestion]
    total_skills: int
    skill_names: list[str]


class QuizAnswer(BaseModel):
    question_id: int
    selected_answer: int


class QuizSubmitRequest(BaseModel):
    answers: list[QuizAnswer]


class SkillQuizResult(BaseModel):
    skill: str
    correct: int
    total: int
    percentage: int
    level: int
    difficulty_breakdown: dict = {}


class QuizSubmitResponse(BaseModel):
    results: list[SkillQuizResult]
    overall_score: int
    overall_level: int
    skills_assessed: int
