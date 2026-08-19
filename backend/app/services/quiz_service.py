from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.profile_agent import get_llm, strip_thinking_tags, extract_json
from app.models.schemas import QuizQuestion
import json


SKILL_QUIZ_PROMPT = """Generate 1 quiz question for the skill "{skill}" at difficulty "{difficulty}".
{career_context}
Rules: 4 options, one correct answer, short explanation.
Return ONLY valid JSON:
{{"id":1,"skill":"{skill}","question":"Q?","options":["A","B","C","D"],"correct_answer":0,"difficulty":"{difficulty}","explanation":"Why"}}"""


def _parse_question(data: dict, fallback_skill: str) -> QuizQuestion | None:
    options = data.get("options", [])
    if len(options) < 2:
        return None
    correct = data.get("correct_answer", 0)
    if correct < 0 or correct >= len(options):
        correct = 0
    return QuizQuestion(
        id=data.get("id", 1),
        skill=data.get("skill", fallback_skill),
        question=data.get("question", ""),
        options=options,
        correct_answer=correct,
        difficulty=data.get("difficulty", "medium"),
        explanation=data.get("explanation", ""),
    )


def generate_quiz_questions(skills: list[str], career_goal: str = "", num_questions: int = 3) -> list[QuizQuestion]:
    llm = get_llm()
    difficulties = ["easy", "medium", "hard"]
    career_context = ""
    if career_goal:
        career_context = f"Career goal: {career_goal}."

    questions = []
    qid = 1
    for skill in skills:
        for diff in difficulties[:num_questions]:
            try:
                response = llm.invoke([
                    SystemMessage(content=SKILL_QUIZ_PROMPT.format(
                        skill=skill, difficulty=diff, career_context=career_context,
                    )),
                    HumanMessage(content=f"Generate a {diff} question for {skill}"),
                ])
                content = strip_thinking_tags(response.content)
                data = extract_json(content)
                q = _parse_question(data, skill)
                if q:
                    q.id = qid
                    qid += 1
                    questions.append(q)
            except Exception:
                continue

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
