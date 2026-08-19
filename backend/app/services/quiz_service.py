from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.profile_agent import get_llm
from app.models.schemas import QuizQuestion
import json


QUIZ_GENERATION_PROMPT = """You are a technical skill assessment expert. Generate quiz questions to accurately assess a candidate's proficiency level in specific skills.

For each skill provided, generate exactly {num_questions} multiple-choice questions that test REAL knowledge at different difficulty levels:
- Easy questions (basic concepts) - worth 20 points each
- Medium questions (practical application) - worth 40 points each  
- Hard questions (advanced/expert topics) - worth 60 points each

Generate questions that:
1. Test conceptual understanding, not just definitions
2. Include practical scenarios and real-world applications
3. Have 4 options each with exactly ONE correct answer
4. Include an explanation for the correct answer
5. Are specific enough that someone who truly knows the skill would get it right

Skills to assess: {skills}
{career_context}

Return ONLY valid JSON as:
{{
  "questions": [
    {{
      "id": 1,
      "skill": "Skill Name",
      "question": "The question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": 0,
      "difficulty": "easy/medium/hard",
      "explanation": "Why this answer is correct"
    }}
  ]
}}

Questions should be ordered by skill, then by difficulty (easy first).
Each question id must be unique starting from 1.
correct_answer is the 0-based index of the correct option.
Return ONLY valid JSON."""


def generate_quiz_questions(skills: list[str], career_goal: str = "", num_questions: int = 3) -> list[QuizQuestion]:
    llm = get_llm()

    skills_text = ", ".join(skills)
    career_context = ""
    if career_goal:
        career_context = f"Career goal: {career_goal}\nFocus questions toward real-world application in this career path."

    response = llm.invoke([
        SystemMessage(content=QUIZ_GENERATION_PROMPT.format(
            num_questions=num_questions,
            skills=skills_text,
            career_context=career_context,
        )),
        HumanMessage(content=f"Generate assessment quiz for skills: {skills_text}"),
    ])

    content = response.content
    if isinstance(content, list):
        content = content[0].get("text", "") if isinstance(content[0], dict) else str(content[0])

    cleaned = content.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[1]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    cleaned = cleaned.strip()

    data = json.loads(cleaned)

    questions = []
    for q in data.get("questions", []):
        options = q.get("options", [])
        if len(options) < 2:
            continue

        correct = q.get("correct_answer", 0)
        if correct < 0 or correct >= len(options):
            correct = 0

        questions.append(QuizQuestion(
            id=q.get("id", len(questions) + 1),
            skill=q.get("skill", "Unknown"),
            question=q.get("question", ""),
            options=options,
            correct_answer=correct,
            difficulty=q.get("difficulty", "medium"),
            explanation=q.get("explanation", ""),
        ))

    return questions


DIFFICULTY_POINTS = {
    "easy": 20,
    "medium": 40,
    "hard": 60,
}

SKILL_LEVEL_THRESHOLDS = [
    (90, 95),
    (75, 85),
    (60, 70),
    (40, 55),
    (20, 40),
    (0, 25),
]


def score_quiz(questions: list[QuizQuestion], answers: dict[int, int]) -> dict:
    skill_results = {}

    for q in questions:
        skill = q.skill
        if skill not in skill_results:
            skill_results[skill] = {
                "correct": 0,
                "total": 0,
                "total_points": 0,
                "earned_points": 0,
                "difficulties": {},
            }

        sr = skill_results[skill]
        sr["total"] += 1
        points = DIFFICULTY_POINTS.get(q.difficulty, 40)
        sr["total_points"] += points

        diff_key = q.difficulty
        if diff_key not in sr["difficulties"]:
            sr["difficulties"][diff_key] = {"correct": 0, "total": 0}
        sr["difficulties"][diff_key]["total"] += 1

        selected = answers.get(q.id, -1)
        if selected == q.correct_answer:
            sr["correct"] += 1
            sr["earned_points"] += points
            sr["difficulties"][diff_key]["correct"] += 1

    results = []
    total_score = 0
    for skill, sr in skill_results.items():
        if sr["total_points"] > 0:
            percentage = int((sr["earned_points"] / sr["total_points"]) * 100)
        else:
            percentage = 0

        level = _percentage_to_level(percentage)
        total_score += percentage

        results.append({
            "skill": skill,
            "correct": sr["correct"],
            "total": sr["total"],
            "percentage": percentage,
            "level": level,
            "difficulty_breakdown": sr["difficulties"],
        })

    num_skills = len(results) if results else 1
    overall_score = total_score // num_skills
    overall_level = _percentage_to_level(overall_score)

    return {
        "results": results,
        "overall_score": overall_score,
        "overall_level": overall_level,
        "skills_assessed": len(results),
    }


def _percentage_to_level(percentage: int) -> int:
    for threshold, level in SKILL_LEVEL_THRESHOLDS:
        if percentage >= threshold:
            return level
    return 0
