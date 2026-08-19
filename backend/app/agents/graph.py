from langgraph.graph import StateGraph, END
from app.agents.state import StudentState
from app.agents.profile_agent import profile_agent
from app.agents.skill_gap_agent import skill_gap_agent
from app.agents.career_agent import career_agent
from app.agents.learning_agent import learning_agent


def build_graph() -> StateGraph:
    graph = StateGraph(StudentState)

    graph.add_node("profile_agent", profile_agent)
    graph.add_node("skill_gap_agent", skill_gap_agent)
    graph.add_node("career_agent", career_agent)
    graph.add_node("learning_agent", learning_agent)

    graph.set_entry_point("profile_agent")

    graph.add_edge("profile_agent", "skill_gap_agent")
    graph.add_edge("skill_gap_agent", "career_agent")
    graph.add_edge("career_agent", "learning_agent")
    graph.add_edge("learning_agent", END)

    return graph.compile()


career_graph = build_graph()
