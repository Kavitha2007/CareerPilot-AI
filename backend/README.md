# Backend

AI-powered career analysis backend using FastAPI + LangGraph + Gemini.

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # Mac/Linux
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your GEMINI_API_KEY
```

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

## Test

```bash
pytest tests/ -v
```
