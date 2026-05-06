# 🎓 Smart AI Classroom

<div align="center">

![Smart AI Classroom Banner](https://img.shields.io/badge/Smart%20AI%20Classroom-Engagement%20Monitoring-6366f1?style=for-the-badge&logo=graduation-cap&logoColor=white)

[![Python](https://img.shields.io/badge/Python-3.9%2B-3776AB?style=flat-square&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100%2B-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Face%20Mesh-FF6F00?style=flat-square&logo=google&logoColor=white)](https://mediapipe.dev)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

**A real-time, AI-powered classroom engagement monitoring system that helps teachers understand student attention, emotions, and focus — all without interrupting the class.**

[Features](#-features) • [Tech Stack](#-tech-stack) • [Architecture](#-system-architecture) • [Setup](#-setup-guide) • [API Docs](#-api-endpoints) • [Screenshots](#-screenshots)

</div>

---

## 📌 Overview

**Smart AI Classroom** is a full-stack web application that leverages computer vision and deep learning to provide teachers with real-time insights into student engagement during online or hybrid classes. The system streams video from each student's webcam, analyzes it frame-by-frame using a high-fidelity AI engine, and displays live metrics on a teacher dashboard — including emotion detection, attention levels, focus scores, and drowsiness indicators.

The platform supports multi-student session monitoring, real-time feedback collection, secure teacher authentication, and persistent session analytics — all built on a modern, scalable tech stack.

---

## ✨ Features

### 🧠 AI-Powered Engagement Analysis
- **Real-Time Emotion Detection** — Identifies dominant emotions (Happy, Sad, Surprised, Angry, Neutral, Fearful, Disgusted) using an ONNX-optimized deep learning model (HSEmotion).
- **Attention & Gaze Tracking** — Uses MediaPipe Face Mesh with 468 landmark points to calculate head pose, gaze direction, and attention state.
- **Drowsiness Detection** — Monitors eye aspect ratio (EAR) and blink frequency to detect drowsy or sleepy students.
- **Engagement Score** — A composite weighted score (0–100) combining emotion confidence, attention, and head pose metrics.
- **Status Classification** — Automatically classifies each student as `Focused`, `Distracted`, or `Drowsy`.

### 🖥️ Teacher Dashboard
- **Live Metrics Panel** — Displays real-time engagement score, emotion, attention status, and focus percentage per student.
- **Class-Wide Statistics** — Aggregated stats for the entire session: % focused, % distracted, % drowsy, and average engagement score.
- **Engagement Trend Charts** — Time-series line charts powered by Recharts showing engagement over the session duration.
- **Emotion Distribution** — Visual breakdown of detected emotions across all students.
- **Student Grid View** — Per-student cards showing individual AI-analyzed metrics in real time.
- **Smooth Animations** — Powered by Framer Motion for a polished, professional UI experience.

### 👩‍🎓 Student Portal
- **Easy Session Join** — Students enter a session ID and student ID to instantly join a monitored session.
- **Webcam Integration** — Live webcam feed captured via `react-webcam` and streamed to the backend over WebSockets.
- **Real-Time Feedback Buttons** — Students can send signals like `Understood ✅`, `Too Fast ⚡`, or `Confused 🤔` to the teacher.
- **Privacy-First Design** — Only processed AI metrics are stored; raw video frames are never saved.

### 🔐 Secure Authentication
- **Teacher Login** — Email/password authentication powered by Supabase Auth.
- **Protected Routes** — Dashboard accessible only after verified login.
- **Session Management** — Tokens managed securely with Supabase JWT.

### 📊 Persistent Analytics
- **Session Logging** — Engagement metrics and feedback events stored in Supabase PostgreSQL.
- **Long-Term Trend Analysis** — Review past sessions to track student improvement over time.
- **Supabase Real-Time** — Optional real-time database subscriptions for live updates.

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.x | Core UI framework |
| **Vite** | 8.x | Lightning-fast dev server & bundler |
| **Tailwind CSS** | 4.x | Utility-first styling |
| **Framer Motion** | 12.x | Smooth animations & transitions |
| **Recharts** | 3.x | Engagement trend charts |
| **Lucide React** | 1.x | Icon library |
| **React Webcam** | 7.x | Browser webcam access |
| **React Router DOM** | 7.x | Client-side routing |
| **Supabase JS** | 2.x | Auth & database client |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| **FastAPI** | Latest | Async REST + WebSocket server |
| **Uvicorn** | Latest | ASGI web server |
| **OpenCV** | Latest | Image decoding & preprocessing |
| **MediaPipe** | Latest | Face Mesh, Face Landmarker, Object Detection |
| **HSEmotion ONNX** | Latest | Emotion recognition model |
| **ONNX Runtime** | Latest | Optimized model inference |
| **NumPy** | Latest | Numerical processing |
| **Supabase Python** | Latest | Database & Auth integration |

### Infrastructure
| Service | Purpose |
|---|---|
| **Supabase** | PostgreSQL database + Auth + Real-time |
| **WebSockets** | Low-latency bidirectional communication |

---

## 🏗️ System Architecture

```
┌──────────────────────────────────────────────────────────┐
│                      FRONTEND (React + Vite)              │
│                                                          │
│  ┌─────────────┐   ┌──────────────┐   ┌──────────────┐  │
│  │  AuthPage   │   │  Teacher     │   │  Student     │  │
│  │  (Login)    │   │  Dashboard   │   │  Session     │  │
│  └──────┬──────┘   └──────┬───────┘   └──────┬───────┘  │
│         │                 │                   │          │
│         └─────────────────┼───────────────────┘          │
│                           │ WebSocket                    │
└───────────────────────────┼──────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────┐
│                   BACKEND (FastAPI)                       │
│                                                          │
│  /ws/engagement/{teacher_id}   ← Student video stream    │
│  /ws/teacher/{session_id}      ← Teacher metrics feed    │
│  /ws/student/{sid}/{uid}       ← Multi-student mode      │
│                                                          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              HIGH-FIDELITY AI ENGINE                │ │
│  │                                                     │ │
│  │  1. MediaPipe Face Landmarker  → Face Detection     │ │
│  │  2. HSEmotion ONNX Model       → Emotion Analysis   │ │
│  │  3. Gaze & Head Pose           → Attention Tracking │ │
│  │  4. EAR Calculator             → Drowsiness Check   │ │
│  │  5. Score Aggregator           → Engagement Score   │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                          │
│  SessionManager → Broadcasts metrics to teacher WS       │
└──────────────────────┬───────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────┐
│                    SUPABASE                               │
│                                                          │
│  ┌──────────────┐   ┌──────────────┐                    │
│  │  Auth (JWT)  │   │  PostgreSQL  │                    │
│  │  Teachers    │   │  metrics     │                    │
│  │  Login/Out   │   │  feedback    │                    │
│  └──────────────┘   └──────────────┘                    │
└──────────────────────────────────────────────────────────┘
```

---

## 📁 Folder Structure

```
SmartAI-Classroom/
│
├── 📁 backend/                    # FastAPI AI backend
│   ├── main.py                    # Entry point — WebSocket endpoints & session manager
│   ├── ai_engine.py               # High-fidelity AI engine (emotion, gaze, drowsiness)
│   ├── analyzer.py                # Supplementary frame analysis utilities
│   ├── database.py                # Supabase DB client & helpers
│   ├── download_model.py          # Script to download ML model files
│   ├── requirements.txt           # Python dependencies
│   ├── emotion_model.onnx         # HSEmotion ONNX model (35MB)
│   ├── face_landmarker.task       # MediaPipe Face Landmarker task file
│   └── efficientdet_lite0.tflite  # Object detection model
│
├── 📁 frontend/                   # React + Vite frontend
│   ├── 📁 src/
│   │   ├── 📁 pages/              # Route-level page components
│   │   │   ├── AuthPage.jsx       # Login / Register page
│   │   │   ├── TeacherDashboard.jsx # Live monitoring dashboard
│   │   │   ├── StudentSession.jsx # Student webcam session page
│   │   │   └── StudentJoin.jsx    # Session join form page
│   │   │
│   │   ├── 📁 components/         # Reusable UI components
│   │   │   ├── Login.jsx          # Auth form component
│   │   │   ├── StudentPortal.jsx  # Student UI component
│   │   │   ├── ThemeToggle.jsx    # Dark/light mode toggle
│   │   │   └── 📁 Dashboard/      # Dashboard sub-components
│   │   │
│   │   ├── 📁 auth/               # Auth context & hooks
│   │   ├── 📁 lib/                # Supabase client config
│   │   ├── 📁 services/           # API & WebSocket services
│   │   ├── 📁 theme/              # Theme configuration
│   │   ├── App.jsx                # Root app with router
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Global styles
│   │
│   ├── package.json               # NPM dependencies
│   ├── vite.config.js             # Vite build config
│   └── index.html                 # HTML shell
│
├── .gitignore                     # Git ignore rules
├── scratch_download_detector.py   # Utility: model downloader helper
└── README.md                      # This file
```

---

## 🚀 Setup Guide

### Prerequisites

Make sure you have the following installed:

| Requirement | Version | Download |
|---|---|---|
| Python | 3.9+ | [python.org](https://python.org) |
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | 8+ | Bundled with Node.js |
| Git | Latest | [git-scm.com](https://git-scm.com) |
| Supabase Account | — | [supabase.com](https://supabase.com) |

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/jananikuppan04-sys/Smart-Ai-Classroom.git
cd Smart-Ai-Classroom
```

---

### Step 2 — Supabase Project Setup

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Navigate to the **SQL Editor** and run the following to create the required tables:

```sql
-- Engagement Metrics Table
CREATE TABLE metrics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  student_id TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  engagement_score FLOAT,
  emotion TEXT,
  attention_level TEXT,
  status TEXT
);

-- Student Feedback Table
CREATE TABLE feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  student_id TEXT,
  type TEXT NOT NULL,         -- 'understood', 'too_fast', 'confused'
  timestamp TIMESTAMPTZ DEFAULT NOW()
);
```

3. From your Supabase project settings, note down:
   - **Project URL** (e.g., `https://xxxx.supabase.co`)
   - **Anon/Public API Key**

---

### Step 3 — Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Create a Python virtual environment (recommended)
python -m venv venv

# Activate the virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install all dependencies
pip install -r requirements.txt

# Download AI model files (if not already present)
python download_model.py
```

Create a `.env` file inside the `backend/` directory:

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-public-key
```

Start the backend server:

```bash
python main.py
```

> ✅ The backend will be running at **`http://localhost:8000`**  
> ✅ WebSocket endpoints available at **`ws://localhost:8000/ws/...`**

---

### Step 4 — Frontend Setup

```bash
# Open a new terminal and navigate to the frontend directory
cd frontend

# Install NPM dependencies
npm install
```

Create a `.env` file inside the `frontend/` directory:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
VITE_BACKEND_WS_URL=ws://localhost:8000
```

Start the frontend development server:

```bash
npm run dev
```

> ✅ The frontend will be running at **`http://localhost:5173`**

---

### Step 5 — Access the Application

| Role | URL | Description |
|---|---|---|
| Teacher Login | `http://localhost:5173/auth` | Sign up / Sign in as a teacher |
| Teacher Dashboard | `http://localhost:5173/dashboard` | Live monitoring view |
| Student Join | `http://localhost:5173/join` | Student session join page |
| Student Session | `http://localhost:5173/session` | Live webcam session |

---

## 🔌 API Endpoints

### WebSocket Endpoints

| Endpoint | Description |
|---|---|
| `ws://localhost:8000/ws/engagement/{teacher_id}` | Single-user engagement stream. Accepts raw JPEG binary frames, returns JSON metrics. |
| `ws://localhost:8000/ws/teacher/{session_id}` | Teacher listener socket. Receives aggregated class-wide metrics every 1.5 seconds. |
| `ws://localhost:8000/ws/student/{session_id}/{student_id}` | Multi-student session. Each student streams their video here; metrics are routed to the teacher. |

### WebSocket Message Format

**Client → Server (Video Frame):**
```
Binary JPEG frame data (raw bytes from canvas/webcam)
```

**Server → Client (Metrics Response):**
```json
{
  "type": "metrics",
  "data": {
    "emotion": "Happy",
    "emotion_confidence": 0.87,
    "attention": "Focused",
    "engagement_score": 82,
    "status": "Focused"
  }
}
```

**Server → Teacher (Class Metrics Broadcast):**
```json
{
  "type": "class_metrics",
  "students": {
    "student_001": {
      "emotion": "Neutral",
      "attention": "Focused",
      "engagement_score": 75,
      "status": "Focused"
    }
  },
  "stats": {
    "total_students": 15,
    "pct_focused": 73,
    "pct_distracted": 20,
    "pct_drowsy": 7,
    "avg_score": 0.712
  }
}
```

---

## 🤖 AI Engine Details

The **High-Fidelity AI Engine** (`ai_engine.py`) is the core of the system. It processes each video frame through a multi-stage pipeline:

| Stage | Component | Output |
|---|---|---|
| **1. Face Detection** | MediaPipe Face Landmarker | 468 facial landmarks |
| **2. Emotion Analysis** | HSEmotion ONNX Model | Emotion label + confidence |
| **3. Gaze Estimation** | Landmark geometry | Gaze direction vector |
| **4. Head Pose** | PnP solver (landmark-based) | Pitch, Yaw, Roll angles |
| **5. Drowsiness Check** | Eye Aspect Ratio (EAR) | Blink rate, drowsiness flag |
| **6. Score Calculation** | Weighted formula | Engagement score (0–100) |
| **7. Smoothing** | Temporal averaging | Stable, noise-free output |

**Engagement Score Formula:**
```
Score = (Attention Weight × 0.4) + (Emotion Weight × 0.35) + (Head Pose Weight × 0.25)
```

---

## 🔒 Privacy & Ethics

- **No Raw Video Storage** — Only numeric metrics (scores, emotion labels) are stored. Video frames are processed in-memory and immediately discarded.
- **Consent-Based** — Students knowingly join sessions and can leave at any time.
- **Data Minimization** — Only the minimum data needed for engagement analysis is transmitted.
- **Local Processing** — All AI inference runs on the backend server; no third-party AI APIs are used for video analysis.

---

## 🧩 Troubleshooting

| Problem | Solution |
|---|---|
| `ModuleNotFoundError: mediapipe` | Run `pip install mediapipe` in the backend venv |
| Camera not working in browser | Ensure the site is served over `localhost` (HTTPS not required for localhost) |
| WebSocket connection refused | Make sure the backend is running on port `8000` |
| Supabase auth error | Double-check your `.env` keys and Supabase project URL |
| ONNX model not found | Run `python download_model.py` inside the `backend/` folder |
| Windows encoding error | The backend auto-reconfigures stdout to UTF-8 — ensure Python 3.9+ |

---

## 🤝 Contributing

Contributions, bug reports, and feature requests are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👩‍💻 Author

**Janani Kuppan**  
GitHub: [@jananikuppan04-sys](https://github.com/jananikuppan04-sys)

---

<div align="center">

Made with ❤️ for smarter classrooms

⭐ If you found this project useful, please consider giving it a star!

</div>
