from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.profile_agent import get_llm, strip_thinking_tags
from app.models.schemas import CareerRecommendation, CareerGuideline
import json


CAREER_SYSTEM_PROMPT = """You are a career guidance specialist with deep industry knowledge. Recommend suitable career roles based on the student's profile, interests, skills, experience, and gaps. Provide comprehensive guidance for each career path.

Given the student profile, skill analysis, and target career, provide 3-5 career recommendations as JSON:

{
  "recommendations": [
    {
      "title": "Career Title",
      "match_percentage": N,
      "reason": "Why this fits the student (2-3 sentences)",
      "required_skills": ["skill1", "skill2", "skill3"],
      "student_matching_skills": ["skill1"],
      "missing_skills": ["skill2", "skill3"],
      "career_outlook": "Industry outlook and growth prospects",
      "recommended": true/false,
      "salary_range": "Entry: $X-Y, Mid: $X-Y, Senior: $X-Y",
      "industry_demand": "High/Medium/Low demand with brief explanation",
      "career_guidelines": [
        {
          "step": 1,
          "title": "Step Title",
          "description": "What this step involves and why it's important",
          "timeline": "e.g., 0-3 months",
          "focus_areas": ["Focus area 1", "Focus area 2"]
        }
      ]
    }
  ]
}

Each career MUST have 3-5 career_guidelines with clear steps:
- Step 1: Foundation building (learn core skills)
- Step 2: Practical experience (projects, internships)
- Step 3: Portfolio and networking
- Step 4: Job preparation (interviews, applications)
- Step 5: Career growth (continuous learning)

Mark exactly ONE as "recommended": true (the best fit).
Match percentages should be realistic (30-95 range).
Return ONLY valid JSON."""


def career_agent(state: dict) -> dict:
    state["agent_status"]["career"] = "running"
    profile = state.get("profile", {})
    skill_analysis = state.get("skill_analysis", {})
    student_input = state.get("student_input", {})

    try:
        llm = get_llm()

        input_text = f"""Student Profile:
Education: {profile.get('education', 'Unknown')}
Experience Level: {profile.get('experience_level', 'Unknown')}
Skills: {json.dumps(profile.get('skills', []))}
Interests: {', '.join(profile.get('interests', []))}
Projects: {', '.join(profile.get('projects', []))}
Career Goal: {profile.get('career_goal', student_input.get('career_goal', 'Unknown'))}

Skill Analysis:
Readiness Score: {skill_analysis.get('readiness_score', 0)}
Strengths: {', '.join(skill_analysis.get('strengths', []))}
Skill Gaps: {json.dumps([{"skill": g.get("skill"), "priority": g.get("priority")} for g in skill_analysis.get("skill_gaps", [])])}
Covered Skills: {', '.join(skill_analysis.get('covered_skills', []))}

IMPORTANT: For each career recommendation, provide detailed career_guidelines with actionable steps, timelines, and focus areas."""

        response = llm.invoke([
            SystemMessage(content=CAREER_SYSTEM_PROMPT),
            HumanMessage(content=input_text),
        ])

        content = strip_thinking_tags(response.content)

        cleaned = content.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()

        data = json.loads(cleaned)
        recs = []
        recommended_found = False

        for r in data.get("recommendations", []):
            match_pct = r.get("match_percentage", 50)
            match_pct = max(20, min(95, match_pct))

            is_recommended = r.get("recommended", False)
            if recommended_found:
                is_recommended = False
            if is_recommended:
                recommended_found = True

            guidelines = []
            for g in r.get("career_guidelines", []):
                guidelines.append(CareerGuideline(
                    step=g.get("step", 0),
                    title=g.get("title", ""),
                    description=g.get("description", ""),
                    timeline=g.get("timeline", ""),
                    focus_areas=g.get("focus_areas", []),
                ))

            recs.append(CareerRecommendation(
                title=r.get("title", "Unknown"),
                match_percentage=match_pct,
                reason=r.get("reason", ""),
                required_skills=r.get("required_skills", []),
                student_matching_skills=r.get("student_matching_skills", []),
                missing_skills=r.get("missing_skills", []),
                career_outlook=r.get("career_outlook", "Stable"),
                recommended=is_recommended,
                salary_range=r.get("salary_range", ""),
                industry_demand=r.get("industry_demand", ""),
                career_guidelines=guidelines,
            ))

        if not recs:
            recs.append(CareerRecommendation(
                title=student_input.get("career_goal", "Software Developer"),
                match_percentage=60,
                reason="Based on your stated career goal.",
                required_skills=[],
                student_matching_skills=[],
                missing_skills=[],
                career_outlook="Growing demand",
                recommended=True,
            ))

        state["career_recommendations"] = [r.model_dump() for r in recs]

        selected = None
        for r in recs:
            if r.recommended:
                selected = r
                break
        if not selected and recs:
            selected = recs[0]

        state["selected_career"] = selected.model_dump() if selected else {}
        state["agent_status"]["career"] = "completed"

    except Exception as e:
        state["errors"].append(f"Career Agent error: {str(e)}")
        state["agent_status"]["career"] = "error"
        fallback = CareerRecommendation(
            title=student_input.get("career_goal", "Software Developer"),
            match_percentage=50,
            reason="Unable to complete career analysis. Default recommendation based on career goal.",
            required_skills=[],
            student_matching_skills=[],
            missing_skills=[],
            career_outlook="Unknown",
            recommended=True,
        )
        state["career_recommendations"] = [fallback.model_dump()]
        state["selected_career"] = fallback.model_dump()

    return state
