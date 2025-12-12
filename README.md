# 🧠 LLMSCouncil

![llmcouncil](header.jpg)

> **AI meetings instead of AI chats.**

LLMSCouncil is a platform where you assemble AI personas based on real thinkers and archetypes, make them interact like a council, and get deeper, multi-perspective answers than a single AI.

## ✨ What Makes It Special

| ChatGPT | LLMSCouncil |
|---------|-------------|
| One voice | Many perspectives |
| One perspective | Disagreement & debate |
| Linear thinking | Structured reasoning |
| Single answer | Synthesized wisdom |

This is **collective intelligence**, not chat.

## 🎭 Personas

### Archetypal Personas (Universal Thinking Roles)

| Persona | Role | Thinking Style |
|---------|------|----------------|
| 🔮 **The Visionary** | Possibility Expander | Blue-sky thinking, ignores constraints |
| 🔍 **The Skeptic** | Critical Analyst | Questions assumptions, finds flaws |
| ⚡ **The Optimizer** | Efficiency Expert | Execution-focused, systematic |
| 💰 **The Investor** | Risk & Returns | Long-term value, risk analysis |
| 🔧 **The Engineer** | Systems Builder | Feasibility, technical constraints |
| ⚖️ **The Ethical Guardian** | Values Steward | Ethics, long-term impact |

### Real People Inspired Personas

| Persona | Inspiration | Focus |
|---------|-------------|-------|
| 🍎 **Steve Jobs-style** | Product Visionary | Design, UX, simplicity |
| 🚀 **Elon Musk-style** | First Principles | Engineering, ambitious goals |
| 🏛️ **Socrates-style** | Questioning Philosopher | Dialectic method, inquiry |
| 📜 **Aristotle-style** | Systematic Thinker | Logic, categorization |
| ♟️ **Chanakya-style** | Political Strategist | Strategy, power dynamics |
| ☸️ **Buddha-style** | Ethical Thinker | Middle way, compassion |
| 📈 **Warren Buffett-style** | Value Investor | Long-term value, patience |
| 🧠 **Charlie Munger-style** | Mental Models | Multidisciplinary thinking |

> ⚠️ All personas are clearly labeled as "AI simulations inspired by" - no impersonation.

## 🏛️ Pre-Built Councils

| Council | Focus | Default Personas |
|---------|-------|------------------|
| 🚀 **Startup Council** | Business decisions | Visionary, Investor, Engineer, Skeptic, Optimizer |
| 📜 **History Council** | Historical parallels | Chanakya, Marcus Aurelius, Aristotle, Socrates, Skeptic |
| 🏛️ **Philosophy Council** | Ethics & meaning | Socrates, Aristotle, Buddha, Marcus Aurelius, Ethical Guardian |
| 💰 **Investment Council** | Financial analysis | Warren Buffett, Charlie Munger, Investor, Skeptic |
| 💡 **Innovation Council** | Breakthrough ideas | Steve Jobs, Elon Musk, Visionary, Engineer, Skeptic |
| ⚖️ **Ethics Council** | Moral reasoning | Buddha, Aristotle, Marcus Aurelius, Ethical Guardian |

## 🔄 Interaction Modes

| Mode | Icon | How It Works | Best For |
|------|------|--------------|----------|
| **Star** | ⭐ | All respond → Chairman synthesizes | Quick diverse opinions |
| **Mesh** | 🔗 | All respond → Debate → Synthesis | Complex debates |
| **Chain** | ⛓️ | Sequential refinement | Iterative improvement |
| **Tree** | 🌳 | Chairman delegates → Specialists → Synthesis | Multi-faceted problems |

## 🚀 Setup

### 1. Install Dependencies

The project uses [uv](https://docs.astral.sh/uv/) for Python and npm for JavaScript.

**Backend:**
```bash
uv sync
```

**Frontend:**
```bash
cd frontend
npm install
cd ..
```

### 2. Configure API Key

Create a `.env` file in the project root:

```bash
OPENROUTER_API_KEY=sk-or-v1-...
DEFAULT_MODEL=anthropic/claude-sonnet-4
```

Get your API key at [openrouter.ai](https://openrouter.ai/).

### 3. Run the Application

**Option 1: Use the start script**
```bash
./start.sh
```

**Option 2: Run manually**

Terminal 1 (Backend):
```bash
uv run python -m backend.main
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

Then open http://localhost:5173 in your browser.

## 🎯 User Experience

1. **Choose a Council type** (Startup / History / Philosophy / Custom)
2. **See pre-built personas** (real + archetypes)
3. **Choose interaction mode** (Star / Mesh / Chain / Tree)
4. **Ask a question / give a problem**
5. **Watch the council discuss, disagree, and converge**
6. **Get a final synthesized output from the Chairman**

This feels like chairing a board, running a think tank, or hosting a debate — **not chatting**.

## 🏗️ Tech Stack

- **Backend:** FastAPI (Python 3.10+), async httpx, OpenRouter API
- **Frontend:** React + Vite, react-markdown for rendering
- **Storage:** JSON files in `data/councils/`
- **Package Management:** uv for Python, npm for JavaScript

## 📁 Architecture

```
llmscouncil/
├── backend/
│   ├── main.py         # FastAPI endpoints
│   ├── council.py      # Council orchestration (4 modes)
│   ├── personas.py     # Persona definitions
│   ├── councils.py     # Council templates
│   ├── openrouter.py   # LLM API client
│   ├── storage.py      # JSON persistence
│   └── config.py       # Configuration
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main app
│   │   ├── api.js            # API client
│   │   └── components/
│   │       ├── Sidebar.jsx       # Council list
│   │       ├── CouncilSetup.jsx  # Council creation wizard
│   │       └── CouncilView.jsx   # Council interaction
└── data/
    └── councils/       # Stored council sessions
```

## 🔑 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/personas` | GET | List all personas |
| `/api/templates` | GET | List council templates |
| `/api/modes` | GET | List interaction modes |
| `/api/councils` | GET | List all councils |
| `/api/councils` | POST | Create a council |
| `/api/councils/{id}` | GET | Get council details |
| `/api/councils/{id}/message/stream` | POST | Send message (streaming) |

## 💡 Philosophy

> "If ChatGPT is a calculator for words, LLMSCouncil is a meeting room for minds."

You don't ask one AI. You ask a **room full of minds**.

## ⚠️ Boundaries

- ❌ No pretending to be the real person
- ❌ No claiming accuracy of historical personalities
- ❌ No deceptive impersonation
- ✅ Everything is "AI persona inspired by X's writings, ideas, and worldview"

---

Built with 🧠 for collective intelligence.
