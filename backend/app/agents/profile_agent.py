from langchain_core.messages import HumanMessage, SystemMessage
from langchain_groq import ChatGroq
from app.config import get_settings
from app.models.schemas import ProfileResult, SkillInfo
import json
import re


def get_llm():
    settings = get_settings()
    return ChatGroq(
        model=settings.GROQ_MODEL,
        groq_api_key=settings.GROQ_API_KEY,
        temperature=0.3,
    )


def strip_thinking_tags(content):
    if isinstance(content, list):
        content = content[0].get("text", "") if isinstance(content[0], dict) else str(content[0])
    content = re.sub(r'<think>.*?</think>', '', content, flags=re.DOTALL)
    return content.strip()


def extract_json(content):
    content = strip_thinking_tags(content)

    cleaned = content.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[1]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    cleaned = cleaned.strip()

    try:
        return json.loads(cleaned)
    except (json.JSONDecodeError, ValueError):
        pass

    start = cleaned.find("{")
    if start == -1:
        raise ValueError("No JSON found in response")

    depth = 0
    in_string = False
    escape_next = False
    best_end = -1
    for i in range(start, len(cleaned)):
        c = cleaned[i]
        if escape_next:
            escape_next = False
            continue
        if c == '\\' and in_string:
            escape_next = True
            continue
        if c == '"':
            in_string = not in_string
            continue
        if in_string:
            continue
        if c in "{[":
            depth += 1
        elif c in "}]":
            depth -= 1
            if depth == 0:
                best_end = i
                break

    if best_end > 0:
        candidate = cleaned[start:best_end + 1]
        try:
            return json.loads(candidate)
        except (json.JSONDecodeError, ValueError):
            pass

    truncated = cleaned[start:]
    if in_string:
        truncated = truncated + '"'

    truncated = re.sub(r',\s*([}\]])', r'\1', truncated)
    truncated = re.sub(r',\s*$', '', truncated)

    depth = 0
    for c in truncated:
        if c == '"':
            continue
        if c in "{[": depth += 1
        elif c in "}]": depth -= 1
    while depth > 0:
        truncated += "}"
        depth -= 1

    try:
        return json.loads(truncated)
    except (json.JSONDecodeError, ValueError):
        pass

    raise ValueError("Failed to parse JSON from LLM response")


PROFILE_SYSTEM_PROMPT = """You are an expert student profile analysis specialist. Your job is to thoroughly analyze ALL information provided by the student, INCLUDING their resume content. Extract every detail possible from the resume to build the most accurate and comprehensive profile.

CRITICAL: When resume content is provided, you MUST extract and include:
- All technical skills with proficiency levels (0-100 scale)
- All soft skills mentioned
- All projects with descriptions
- Education details (institution, degree, year, GPA if mentioned)
- Work experience (roles, companies, duration)
- Certifications and courses
- Internships or volunteer work
- Any other qualifications

Given the student's raw input AND resume content, produce a structured JSON profile with:
- summary: A 2-3 sentence professional summary highlighting key qualifications
- education: Normalized education string (e.g., "B.Tech in Computer Science, Year 3")
- experience_level: One of "Beginner", "Intermediate", "Advanced" based on actual experience
- interests: List of normalized interest strings (combine stated interests with inferred ones from resume)
- skills: List of {"name": "...", "level": N} objects - include ALL skills from resume with realistic levels
- projects: List of project descriptions (include ALL projects from resume and user input)
- career_goal: The student's target career
- profile_strengths: List of 2-4 key strengths based on the provided information

For skill levels, use this guide:
- 0-20: Just started learning
- 20-40: Basic understanding
- 40-60: Intermediate/working knowledge
- 60-80: Proficient/advanced
- 80-100: Expert/master level

Return ONLY valid JSON. Never invent information not present in the input or resume."""


def profile_agent(state: dict) -> dict:
    student_input = state.get("student_input", {})
    state["agent_status"]["profile"] = "running"
    state["errors"] = state.get("errors", [])

    try:
        llm = get_llm()

        resume_text = student_input.get("resume_text", "")
        resume_section = ""
        if resume_text:
            resume_section = f"""

=== RESUME CONTENT (ANALYZE THIS CAREFULLY) ===
{resume_text[:4000]}
=== END RESUME CONTENT ==="""

        input_text = f"""Student Information:
Name: {student_input.get('name', 'Unknown')}
Education: {student_input.get('education', 'Unknown')}
Degree: {student_input.get('degree', 'Unknown')}
Year: {student_input.get('year', 'Unknown')}
Experience: {student_input.get('experience', 'Unknown')}
Interests: {', '.join(student_input.get('interests', []))}
Skills: {json.dumps(student_input.get('skills', []))}
Projects: {', '.join(student_input.get('projects', []))}
Certifications: {', '.join(student_input.get('certifications', []))}
Career Goal: {student_input.get('career_goal', 'Unknown')}{resume_section}"""

        response = llm.invoke([
            SystemMessage(content=PROFILE_SYSTEM_PROMPT),
            HumanMessage(content=input_text),
        ])

        content = strip_thinking_tags(response.content)
        profile_data = extract_json(content)

        skills = []
        for s in profile_data.get("skills", student_input.get("skills", [])):
            if isinstance(s, dict):
                skills.append({"name": s.get("name", ""), "level": s.get("level", 0)})

        experience_map = {"Beginner": "Beginner", "Intermediate": "Intermediate", "Advanced": "Advanced"}
        exp_level = profile_data.get("experience_level", student_input.get("experience", "Beginner"))
        if exp_level not in experience_map:
            exp_level = "Beginner"

        profile_result = ProfileResult(
            summary=profile_data.get("summary", "Student profile analyzed."),
            education=profile_data.get("education", f"{student_input.get('education', '')} in {student_input.get('degree', '')}"),
            experience_level=exp_level,
            interests=profile_data.get("interests", student_input.get("interests", [])),
            skills=skills,
            projects=profile_data.get("projects", student_input.get("projects", [])),
            career_goal=profile_data.get("career_goal", student_input.get("career_goal", "")),
            profile_strengths=profile_data.get("profile_strengths", []),
        )

        state["profile"] = profile_result.model_dump()
        state["agent_status"]["profile"] = "completed"

    except Exception as e:
        state["errors"].append(f"Profile Agent error: {str(e)}")
        state["agent_status"]["profile"] = "error"
        skills = [{"name": s["name"], "level": s["level"]} for s in student_input.get("skills", [])]
        state["profile"] = ProfileResult(
            summary="Profile analysis encountered an error. Using input data directly.",
            education=f"{student_input.get('education', '')} in {student_input.get('degree', '')}",
            experience_level=student_input.get("experience", "Beginner"),
            interests=student_input.get("interests", []),
            skills=skills,
            projects=student_input.get("projects", []),
            career_goal=student_input.get("career_goal", ""),
            profile_strengths=[],
        ).model_dump()

    return state
