from fastapi import APIRouter, UploadFile, File, HTTPException
import pdfplumber
from langchain_core.messages import HumanMessage, SystemMessage
from app.agents.profile_agent import get_llm
from app.models.schemas import ResumeParseResult
import io
import json

router = APIRouter()

RESUME_PARSE_PROMPT = """You are an expert resume parser. Extract structured information from the resume text below. Be thorough and extract ALL available information.

Return ONLY valid JSON with these fields:
{
  "name": "Full name from resume",
  "education": "Education level (High School/B.Tech/B.Sc/M.Tech/etc)",
  "degree": "Field of study (Computer Science/etc)",
  "year": N (year of study 1-10, or 1 if unknown),
  "experience": "Beginner/Intermediate/Advanced based on experience",
  "interests": ["interest1", "interest2"],
  "skills": [{"name": "Skill Name", "level": N}],
  "projects": ["Project description 1", "Project description 2"],
  "certifications": ["Certification 1"],
  "career_goal": "Most likely career goal based on resume",
  "summary": "Brief 1-2 sentence summary of the candidate"
}

For skill levels (0-100):
- 0-20: Mentioned but no evidence of use
- 20-40: Basic/academic use
- 40-60: Some project experience
- 60-80: Professional/advanced use
- 80-100: Expert level

Extract skills from: technical skills section, tools mentioned, programming languages, frameworks, technologies in project descriptions.
Extract projects from: project sections, experience descriptions, portfolio links mentioned.
Extract interests from: hobbies, volunteer work, clubs, specializations mentioned.

Return ONLY valid JSON."""


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    text = ""

    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception:
        pass

    if not text.strip():
        try:
            with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
                for page in pdf.pages:
                    tables = page.extract_tables()
                    for table in tables:
                        for row in table:
                            if row:
                                row_text = " ".join(str(cell) for cell in row if cell)
                                if row_text.strip():
                                    text += row_text + "\n"
        except Exception:
            pass

    return text.strip()


@router.post("/upload-resume")
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")

    text = extract_text_from_pdf(content)

    if not text:
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from PDF. The file may be scanned or image-based."
        )

    try:
        llm = get_llm()
        response = llm.invoke([
            SystemMessage(content=RESUME_PARSE_PROMPT),
            HumanMessage(content=f"Parse this resume:\n\n{text[:4000]}"),
        ])

        resp_content = response.content
        if isinstance(resp_content, list):
            resp_content = resp_content[0].get("text", "") if isinstance(resp_content[0], dict) else str(resp_content[0])

        cleaned = resp_content.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        cleaned = cleaned.strip()

        parsed = json.loads(cleaned)

        return {
            "resume_text": text,
            "parsed_data": ResumeParseResult(
                name=parsed.get("name", ""),
                education=parsed.get("education", ""),
                degree=parsed.get("degree", ""),
                year=parsed.get("year", 1),
                experience=parsed.get("experience", "Beginner"),
                interests=parsed.get("interests", []),
                skills=[{"name": s.get("name", ""), "level": s.get("level", 50)} for s in parsed.get("skills", [])],
                projects=parsed.get("projects", []),
                certifications=parsed.get("certifications", []),
                career_goal=parsed.get("career_goal", ""),
                summary=parsed.get("summary", ""),
            ).model_dump(),
        }

    except json.JSONDecodeError:
        return {
            "resume_text": text,
            "parsed_data": None,
        }
    except Exception as e:
        return {
            "resume_text": text,
            "parsed_data": None,
        }
