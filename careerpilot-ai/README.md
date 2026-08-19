# CareerPilot AI

"From your current skills to your career-ready future."

## Quick Start

### 1. Setup Backend

```bash
cd careerpilot-ai/backend

python -m venv .venv

# Windows
.venv\Scripts\activate

# Mac/Linux
source .venv/bin/activate

pip install -r requirements.txt

# Configure API key
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here
```

### 2. Run Backend

```bash
uvicorn app.main:app --reload --port 8000
```

Backend runs at http://localhost:8000

### 3. Setup Frontend

```bash
cd careerpilot-ai/frontend
npm install
```

### 4. Run Frontend

```bash
npm run dev
```

Frontend runs at http://localhost:5173

### 5. Open Browser

Navigate to http://localhost:5173 and click "View Demo" or "Start Assessment".

## What It Does

- Analyzes student profiles using AI
- Identifies skill gaps against career requirements
- Recommends 3-5 suitable career paths
- Creates personalized 4-week learning roadmaps
- Visualizes data with charts and progress tracking

## Requirements

- Python 3.11+
- Node.js 18+
- Gemini API key from Google AI Studio
