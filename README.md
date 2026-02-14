# 🧠 Vakilix++ — Multilingual Contract Intelligence Engine

> **AI-powered contract analysis** with risk heatmaps, multi-agent negotiation simulation, and voice Q&A in Indian languages.

![Python](https://img.shields.io/badge/Python-3.11+-blue) ![React](https://img.shields.io/badge/React-18-61dafb) ![FastAPI](https://img.shields.io/badge/FastAPI-0.104-009688) ![Gemini](https://img.shields.io/badge/Gemini-2.0_Flash-orange)

---

## ⚡ Quick Start (5 commands)

```bash
# 1. Clone
git clone <repo-url> && cd legal-saathi

# 2. Backend setup
cd backend
pip install -r requirements.txt
cp .env.example .env          # Add your API keys

# 3. Start backend
uvicorn app.main:app --reload --port 8000

# 4. Frontend setup (new terminal)
cd frontend
npm install

# 5. Start frontend
npm run dev
```

Open **http://localhost:5173** — you're live! 🚀

---

## 🔑 API Keys Required

| Service | Get Key | Purpose |
|---------|---------|---------|
| Google Gemini | [aistudio.google.com](https://aistudio.google.com/app/apikey) | AI engine |

Add to `backend/.env`:
```
GEMINI_API_KEY=your_key_here
```

---

## 🎯 Core Features

### 1. 📄 Smart Document Analysis
Upload PDF/image → AI extracts & analyzes every clause → Color-coded risk cards

### 2. 🔥 Risk Heatmap
Visual risk meter (0-100) + color-coded clause cards (green/yellow/red)

### 3. 🤝 Multi-Agent Negotiation (Unique!)
Click any clause → See 3 AI perspectives:
- 🏠 **Your Agent** — your concerns & leverage
- 🏢 **Their Agent** — their justification
- ⚖️ **Mediator** — balanced compromise + rewritten clause

### 4. 🎤 Voice Q&A (Multilingual)
Ask questions by voice in Hindi, Tamil, Telugu, Kannada, or English

### 5. 📊 Contract Comparison
Upload your contract vs standard template → see what's missing, extra, or different

### 6. 🌐 Language Toggle
Switch entire analysis between EN, HI, TA, TE, KN instantly

---

## 🎬 Demo Mode

Add `?demo=true` to URL for presentation mode with keyboard shortcuts:
- `1` — Load sample risky rent agreement
- `2` — Open negotiation for worst clause
- `3` — Switch to Hindi
- `4` — Show comparison view

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, Python 3.11+ |
| AI | Google Gemini |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS + Framer Motion |
| State | Zustand |
| Charts | Recharts |
| Database | SQLite |

---

## 📁 Project Structure

```
legal-saathi/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI routes
│   │   ├── config.py            # Environment config
│   │   ├── models.py            # Pydantic schemas
│   │   ├── database.py          # SQLite setup
│   │   ├── services/            # Core logic
│   │   │   ├── gemini_service.py
│   │   │   ├── document_processor.py
│   │   │   ├── analysis_engine.py
│   │   │   ├── negotiation_engine.py
│   │   │   └── translation_service.py
│   │   └── prompts/             # AI prompts
│   │       ├── analysis.py
│   │       ├── negotiation.py
│   │       ├── qa.py
│   │       └── comparison.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/          # UI components
│   │   ├── pages/               # Page views
│   │   ├── store/               # Zustand state
│   │   ├── utils/               # API client, helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

---

## 🐳 Docker Deployment

```bash
# Set environment
cp backend/.env.example backend/.env
# Edit .env with your API keys

# Launch
docker-compose up --build

# Backend: http://localhost:8000
# Frontend: http://localhost:3000
```

---

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Upload & analyze contract |
| POST | `/api/negotiate` | Multi-agent negotiation |
| POST | `/api/voice-qa` | Voice question answering |
| POST | `/api/compare` | Contract comparison |
| POST | `/api/translate` | Switch analysis language |
| GET | `/api/health` | Health check |

---

## ⚠️ Disclaimer

Vakilix++ provides **analytical insights only**, not legal advice. All analysis is neutral and focuses on clause balance and risk assessment. Always consult qualified professionals for legal decisions.

---

## 📄 License

Apache 2.0 — See [LICENSE](LICENSE)

Built with ❤️ for the hackathon
