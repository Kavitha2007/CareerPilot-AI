from app.models.schemas import StudentInput, FinalAnalysis
from app.agents.graph import career_graph


async def run_career_analysis(student_input: StudentInput) -> FinalAnalysis:
    initial_state = {
        "student_input": student_input.model_dump(),
        "profile": None,
        "skill_analysis": None,
        "career_recommendations": None,
        "selected_career": None,
        "learning_roadmap": None,
        "agent_status": {
            "profile": "pending",
            "skill_gap": "pending",
            "career": "pending",
            "learning": "pending",
        },
        "errors": [],
    }

    result = career_graph.invoke(initial_state)

    final = FinalAnalysis(
        profile=result.get("profile"),
        skill_analysis=result.get("skill_analysis"),
        career_recommendations=result.get("career_recommendations", []),
        selected_career=result.get("selected_career"),
        learning_roadmap=result.get("learning_roadmap"),
        agent_status=result.get("agent_status", {}),
        errors=result.get("errors", []),
    )

    return final
