from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.profile_agent import get_llm, strip_thinking_tags
from app.models.schemas import SkillAnalysis, SkillGapItem, SkillToAcquire
from app.utils.helpers import clamp, calculate_readiness_score
import json


SKILL_GAP_SYSTEM_PROMPT = """You are a workforce skill-gap analyst and career readiness expert. Compare the student's demonstrated capabilities with the skills normally expected for the target role. Be thorough, realistic, and provide actionable guidance.

Given the student profile and their target career, provide a structured JSON analysis with:

1. strengths: List of skills where the student is already strong (strings)

2. skill_gaps: List of objects for EACH gap skill:
   {"skill": "...", "current_level": N, "required_level": N, "gap": N, "priority": "high"/"medium"/"low"}
   - current_level: What the student currently has (0-100)
   - required_level: What the industry expects (0-100)
   - gap: required_level - current_level
   - priority: "high" if gap > 40, "medium" if gap > 20, "low" otherwise

3. skills_to_acquire: List of DETAILED objects for each skill the student needs to develop:
   {
     "skill": "Skill Name",
     "description": "What this skill is and why it matters for the target role",
     "why_needed": "Specific reason this skill is needed for this career",
     "difficulty": "Beginner"/"Intermediate"/"Advanced",
     "estimated_hours": N (realistic hours to reach basic proficiency),
     "resources": ["Free online resource or course name", "Book or documentation", "Practice platform"]
   }
   Include ALL skills that have a gap, especially high-priority ones.

4. recommendations: List of 3-4 specific, actionable recommendations the student should follow

5. covered_skills: List of skills the student already covers well

For skill levels, use 0-100 scale. Be realistic about industry requirements.
Return ONLY valid JSON."""


def _deterministic_skill_gap_calculation(
    current_skills: list[dict], llm_gaps: list[dict]
) -> tuple[int, list[dict]]:
    current_map = {s["name"].lower(): s.get("level", 0) for s in current_skills}

    for gap in llm_gaps:
        skill_name = gap.get("skill", "").lower()
        current_level = current_map.get(skill_name, 0)
        gap["current_level"] = current_level
        gap["gap"] = max(0, gap.get("required_level", 70) - current_level)

        if gap["gap"] > 40:
            gap["priority"] = "high"
        elif gap["gap"] > 20:
            gap["priority"] = "medium"
        else:
            gap["priority"] = "low"

    required_skills = [
        {"name": g.get("skill", ""), "level": g.get("required_level", 70)}
        for g in llm_gaps
    ]
    score = calculate_readiness_score(current_skills, required_skills)

    return score, llm_gaps


def skill_gap_agent(state: dict) -> dict:
    state["agent_status"]["skill_gap"] = "running"
    profile = state.get("profile", {})
    student_input = state.get("student_input", {})

    try:
        llm = get_llm()

        input_text = f"""Student Profile:
Education: {profile.get('education', 'Unknown')}
Experience Level: {profile.get('experience_level', 'Unknown')}
Skills: {json.dumps(profile.get('skills', []))}
Career Goal: {profile.get('career_goal', student_input.get('career_goal', 'Unknown'))}
Interests: {', '.join(profile.get('interests', []))}
Projects: {', '.join(profile.get('projects', []))}

IMPORTANT: Provide detailed skills_to_acquire entries for every skill gap identified. Include practical resources like free courses, documentation, and practice platforms."""

        response = llm.invoke([
            SystemMessage(content=SKILL_GAP_SYSTEM_PROMPT),
            HumanMessage(content=input_text),
        ])

        content = strip_thinking_tags(response.content)

        cleaned = content.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()

        analysis_data = json.loads(cleaned)

        gaps = []
        for g in analysis_data.get("skill_gaps", []):
            gaps.append({
                "skill": g.get("skill", ""),
                "current_level": 0,
                "required_level": g.get("required_level", 70),
                "gap": 0,
                "priority": "medium",
            })

        current_skills = profile.get("skills", [])
        readiness_score, gaps = _deterministic_skill_gap_calculation(current_skills, gaps)

        covered = analysis_data.get("covered_skills", [])
        current_map = {s["name"].lower(): s.get("level", 0) for s in current_skills}
        if not covered:
            for skill_name, level in current_map.items():
                matching = [g for g in gaps if g["skill"].lower() == skill_name]
                if not matching or (matching and matching[0]["current_level"] >= matching[0]["required_level"] * 0.7):
                    covered.append(skill_name.title())

        skills_to_acquire = []
        for s in analysis_data.get("skills_to_acquire", []):
            skills_to_acquire.append(SkillToAcquire(
                skill=s.get("skill", ""),
                description=s.get("description", ""),
                why_needed=s.get("why_needed", ""),
                difficulty=s.get("difficulty", "Intermediate"),
                estimated_hours=s.get("estimated_hours", 20),
                resources=s.get("resources", []),
            ))

        gap_skills = {g["skill"].lower() for g in gaps if g.get("gap", 0) > 0}
        existing_skills = {s.get("skill", "").lower() for s in skills_to_acquire}
        for gap in gaps:
            if gap["skill"].lower() in gap_skills and gap["skill"].lower() not in existing_skills:
                if gap["priority"] == "high":
                    difficulty = "Intermediate"
                    hours = 40
                elif gap["priority"] == "medium":
                    difficulty = "Beginner"
                    hours = 25
                else:
                    difficulty = "Beginner"
                    hours = 15
                skills_to_acquire.append(SkillToAcquire(
                    skill=gap["skill"],
                    description=f"Key skill needed for your target career with a {gap['priority']} priority gap.",
                    why_needed=f"Required at {gap['required_level']}% level, currently at {gap['current_level']}%.",
                    difficulty=difficulty,
                    estimated_hours=hours,
                    resources=["Online courses on Coursera/Udemy", "Official documentation", "Practice projects"],
                ))

        skill_analysis = SkillAnalysis(
            readiness_score=readiness_score,
            strengths=analysis_data.get("strengths", []),
            skill_gaps=[SkillGapItem(**g) for g in gaps],
            skills_to_acquire=skills_to_acquire,
            recommendations=analysis_data.get("recommendations", []),
            covered_skills=covered,
            total_required=len(gaps),
        )

        state["skill_analysis"] = skill_analysis.model_dump()
        state["agent_status"]["skill_gap"] = "completed"

    except Exception as e:
        state["errors"].append(f"Skill Gap Agent error: {str(e)}")
        state["agent_status"]["skill_gap"] = "error"
        state["skill_analysis"] = SkillAnalysis(
            readiness_score=0,
            strengths=[],
            skill_gaps=[],
            skills_to_acquire=[],
            recommendations=["Unable to complete skill gap analysis."],
            covered_skills=[],
            total_required=0,
        ).model_dump()

    return state
