from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.profile_agent import get_llm, strip_thinking_tags
from app.models.schemas import LearningRoadmap, LearningWeek, LearningResource
import json


LEARNING_SYSTEM_PROMPT = """You are a personalized learning-path designer. Create a realistic, progressive roadmap that directly addresses the student's highest-priority skill gaps for the selected career. Focus on practical, project-based learning.

Given the student profile, selected career, skill gaps, and readiness score, create a detailed 4-week learning roadmap as JSON:

{
  "duration": "4 weeks",
  "overall_outcome": "What the student will achieve by the end",
  "total_estimated_hours": N,
  "weekly_goals": [
    {
      "week": 1,
      "title": "Week Title",
      "topics": ["topic1", "topic2"],
      "exercises": ["exercise1", "exercise2"],
      "project": "Brief project description",
      "milestone": "What should be completed by end of week",
      "expected_outcome": "What the student should know/do after this week",
      "estimated_hours": N,
      "difficulty": "Beginner"/"Intermediate"/"Advanced",
      "resources": [
        {
          "title": "Resource Name",
          "type": "course"/"documentation"/"tutorial"/"book"/"practice",
          "url": "https://...",
          "description": "Brief description of what this resource covers"
        }
      ]
    }
  ]
}

Week 1: Fundamentals - Address the most critical skill gaps
Week 2: Core Skills - Build practical competencies
Week 3: Advanced Topics - Deep dive into specialized areas
Week 4: Portfolio Project - Apply everything in a real project

Each week MUST have:
- estimated_hours: Realistic study hours (15-25 per week)
- difficulty: Difficulty level of the week's content
- resources: At least 2-3 practical resources (free courses, docs, tutorials)

Return ONLY valid JSON."""


def learning_agent(state: dict) -> dict:
    state["agent_status"]["learning"] = "running"
    profile = state.get("profile", {})
    skill_analysis = state.get("skill_analysis", {})
    selected_career = state.get("selected_career", {})
    student_input = state.get("student_input", {})

    try:
        llm = get_llm()

        high_priority_gaps = [
            g for g in skill_analysis.get("skill_gaps", [])
            if g.get("priority") == "high"
        ]

        skills_to_acquire = skill_analysis.get("skills_to_acquire", [])

        input_text = f"""Student Profile:
Education: {profile.get('education', 'Unknown')}
Experience Level: {profile.get('experience_level', 'Unknown')}
Skills: {json.dumps(profile.get('skills', []))}

Selected Career: {selected_career.get('title', 'Unknown')}
Career Reason: {selected_career.get('reason', '')}
Required Skills: {', '.join(selected_career.get('required_skills', []))}
Missing Skills: {', '.join(selected_career.get('missing_skills', []))}

Skill Analysis:
Readiness Score: {skill_analysis.get('readiness_score', 0)}
High Priority Gaps: {json.dumps(high_priority_gaps)}
Skills to Acquire: {json.dumps([{"skill": s.get("skill"), "difficulty": s.get("difficulty"), "estimated_hours": s.get("estimated_hours")} for s in skills_to_acquire])}
Recommendations: {', '.join(skill_analysis.get('recommendations', []))}

IMPORTANT: Include specific learning resources (free courses, documentation links, practice platforms) for each week. Estimate realistic hours."""

        response = llm.invoke([
            SystemMessage(content=LEARNING_SYSTEM_PROMPT),
            HumanMessage(content=input_text),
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

        weeks = []
        total_hours = 0
        for w in data.get("weekly_goals", []):
            resources = []
            for r in w.get("resources", []):
                resources.append(LearningResource(
                    title=r.get("title", ""),
                    type=r.get("type", ""),
                    url=r.get("url", ""),
                    description=r.get("description", ""),
                ))

            week_hours = w.get("estimated_hours", 20)
            total_hours += week_hours

            weeks.append(LearningWeek(
                week=w.get("week", 0),
                title=w.get("title", ""),
                topics=w.get("topics", []),
                exercises=w.get("exercises", []),
                project=w.get("project", ""),
                milestone=w.get("milestone", ""),
                expected_outcome=w.get("expected_outcome", ""),
                estimated_hours=week_hours,
                difficulty=w.get("difficulty", "Intermediate"),
                resources=resources,
            ))

        roadmap = LearningRoadmap(
            duration=data.get("duration", "4 weeks"),
            weekly_goals=weeks,
            overall_outcome=data.get("overall_outcome", ""),
            total_estimated_hours=total_hours,
        )

        state["learning_roadmap"] = roadmap.model_dump()
        state["agent_status"]["learning"] = "completed"

    except Exception as e:
        state["errors"].append(f"Learning Agent error: {str(e)}")
        state["agent_status"]["learning"] = "error"
        state["learning_roadmap"] = LearningRoadmap(
            duration="4 weeks",
            weekly_goals=[
                LearningWeek(week=1, title="Foundations", topics=["Review fundamentals"], milestone="Complete setup", estimated_hours=20, difficulty="Beginner"),
                LearningWeek(week=2, title="Core Skills", topics=["Build core competencies"], milestone="Practice exercises", estimated_hours=20, difficulty="Intermediate"),
                LearningWeek(week=3, title="Advanced Topics", topics=["Deep dive into missing skills"], milestone="Complete advanced exercises", estimated_hours=22, difficulty="Intermediate"),
                LearningWeek(week=4, title="Portfolio Project", topics=["Build a project"], milestone="Portfolio ready", estimated_hours=25, difficulty="Advanced"),
            ],
            overall_outcome="Develop key skills for career readiness.",
            total_estimated_hours=87,
        ).model_dump()

    return state
