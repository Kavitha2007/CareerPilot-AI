# CareerPilot AI

AI-powered career guidance platform that helps students understand their profile, identify skill gaps, discover suitable careers, and receive personalized learning roadmaps.

## Architecture

```
React Frontend → FastAPI Backend → LangGraph Agents → Gemini LLM
                                      ↓
                              SQLite Database
```

## Agent Architecture

Four specialized AI agents work in sequence via LangGraph:

1. **Profile Agent** - Analyzes and normalizes student information
2. **Skill Gap Agent** - Compares current skills against career requirements
3. **Career Agent** - Recommends suitable career paths
4. **Learning Agent** - Creates personalized learning roadmaps

All agents share structured state via LangGraph. Numeric calculations use deterministic Python logic, not LLM outputs.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, TypeScript, Vite, Tailwind CSS, Recharts |
| Backend | Python, FastAPI, Pydantic |
| AI | LangGraph, LangChain, Gemini API |
| Database | SQLite + SQLAlchemy |

## Folder Structure

```
careerpilot-ai/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app
│   │   ├── config.py         # Environment settings
│   │   ├── database.py       # SQLAlchemy setup
│   │   ├── api/              # API routes
│   │   ├── agents/           # LangGraph agents
│   │   ├── models/           # Pydantic schemas + DB models
│   │   ├── services/         # Business logic
│   │   └── utils/            # Helpers
│   ├── tests/                # Backend tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API client
│   │   └── types/            # TypeScript types
│   └── package.json
└── README.md
```

## Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- Gemini API key (get from Google AI Studio)

### Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate

pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### Frontend

```bash
cd frontend
npm install
```

## Running

### Terminal 1 - Backend

```bash
cd backend
# Activate venv first
uvicorn app.main:app --reload --port 8000
```

### Terminal 2 - Frontend

```bash
cd frontend
npm run dev
```

Open http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Health check |
| POST | /api/analyze | Run career analysis |
| GET | /api/history | Get analysis history |
| GET | /api/history/{id} | Get specific analysis |

### POST /api/analyze

Request:
```json
{
  "name": "Student",
  "education": "B.Tech",
  "degree": "Computer Science",
  "year": 3,
  "experience": "Beginner",
  "interests": ["AI", "Data Science"],
  "skills": [{"name": "Python", "level": 75}],
  "projects": ["Project 1"],
  "certifications": [],
  "career_goal": "ML Engineer"
}
```

Response:
```json
{
  "profile": {...},
  "skill_analysis": {...},
  "career_recommendations": [...],
  "selected_career": {...},
  "learning_roadmap": {...},
  "agent_status": {...},
  "errors": []
}
```

## Testing

```bash
cd backend
pytest tests/ -v
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| GEMINI_API_KEY | Google Gemini API key | Required |
| GEMINI_MODEL | Gemini model name | gemini-2.0-flash |
| DATABASE_URL | Database connection string | sqlite:///./careerpilot.db |
| CORS_ORIGINS | Allowed CORS origins | http://localhost:5173 |

## Troubleshooting

- **CORS errors**: Ensure frontend runs on port 5173
- **API key errors**: Check .env file has valid GEMINI_API_KEY
- **Database errors**: Delete .db file and restart backend
- **Import errors**: Ensure venv is activated and requirements installed

## Demo Flow

1. Open landing page
2. Click "View Demo" (pre-fills realistic student data)
3. Review pre-filled form or modify
4. Click "Analyze My Career Path"
5. Watch four AI agents process sequentially
6. View readiness score, skill gaps, career recommendations
7. Select a career path
8. View personalized 4-week learning roadmap
