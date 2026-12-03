# 🤖 Funobotz Nova — AI Learning Platform v3.0

A hands-on STEM learning platform with AI-powered chatbot guidance for paper robotics kits.

## 📦 Kits Supported

| Kit ID | Robot | Type | Level |
|--------|-------|------|-------|
| QK101 | 🦆 Quacky Duck | Duck Robot | Beginner |
| TK201 | 🦂 Tiko Scorpion | Scorpion Robot | Intermediate |
| HT301 | 🦉 Hoot Owl | Owl Robot | Beginner |
| HX401 | 🌀 Hexi Spinner | Rotating Robot | Intermediate |

## 🚀 Setup

### Backend
```bash
cd backend
cp .env.example .env
# Add your API keys to .env:
#   GROQ_API_KEY=your_groq_key   (recommended — free tier available)
#   GEMINI_API_KEY=your_gemini_key
#   OPENROUTER_API_KEY=your_key  (for vision/image analysis)
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # dev mode (http://localhost:5173)
npm run build      # production build → dist/
```

### Deploy Together
After `npm run build` in frontend:
```bash
cp -r frontend/dist backend/public
cd backend && npm start
# Visit http://localhost:4000
```

## ✨ Features (v3.0 — Fully PDF-Aligned)

### Core Features
- **Kit ID Identification** — Enter QK101/TK201/HT301/HX401 to load robot-specific guide
- **12-Stage Learning Flow** — Introduction → Parts → Cutting → Assembly → Mechanism → Circuit → Sensors → Testing → Troubleshoot → Decorate → Story End → Explore
- **Story-Based Learning** — Each kit has a mission story that drives engagement
- **Design Thinking** — Observe → Imagine → Create → Test → Improve
- **Step-by-Step AI Guidance** — One instruction at a time, child-friendly language
- **Progress Tracking** — Completed stages, confidence level, errors encountered
- **Troubleshooting System** — All known problems with diagnostic responses per kit

### AI Features
- **Text Chat** — Ask questions in plain English
- **Voice Input/Output** — Hands-free mode with speech recognition + synthesis
- **Photo Analysis** — Upload build photos for visual feedback
- **Context-Aware Prompts** — System prompt includes current build stage, progress, and kit story
- **Guiding Questions** — AI asks questions instead of giving direct answers (PDF behavior rule)

### AI Behavior Rules (per PDF Section 6)
- Never gives direct answers — always guides with questions
- One instruction at a time — max 3 short sentences
- Simple language — explains technical terms in everyday words
- Story-based — constantly references the robot's mission
- Celebrates every small win
- Never blames student for mistakes
- Adjusts tone per learning stage (exciting → patient → calm → energetic)

## 🔌 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/health | Server health check |
| GET | /api/kits | All 4 kits metadata |
| GET | /api/kits/:kitId | Specific kit full data |
| GET | /api/stages | All 12 learning stage definitions |
| POST | /api/chat | Main AI chat (Groq/Gemini) |
| POST | /api/chat/vision | Vision AI (image + text) |
| POST | /api/progress | Log student progress |

## 🛠 Tech Stack
- **Frontend**: React + Vite + React Router + CSS Variables
- **Backend**: Node.js + Express
- **AI**: Groq (llama-3.3-70b) → Gemini 2.0 Flash (fallback) → OpenRouter (vision)
- **Cache**: node-cache (in-memory session management)
