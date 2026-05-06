from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import json
import base64
import cv2
import numpy as np
import time
import sys
import os

# Force UTF-8 output to avoid emoji encoding errors on Windows
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

from ai_engine import hi_fi_engine
import asyncio

app = FastAPI()

class SessionManager:
    def __init__(self):
        self.teachers = {}
        self.session_data = {}
        self.broadcast_task = None

    async def connect_teacher(self, session_id: str, websocket: WebSocket):
        await websocket.accept()
        if session_id not in self.teachers:
            self.teachers[session_id] = []
        self.teachers[session_id].append(websocket)
        
        if session_id not in self.session_data:
            self.session_data[session_id] = {}

        if self.broadcast_task is None:
            self.broadcast_task = asyncio.create_task(self.broadcast_loop())

    def disconnect_teacher(self, session_id: str, websocket: WebSocket):
        if session_id in self.teachers and websocket in self.teachers[session_id]:
            self.teachers[session_id].remove(websocket)

    async def broadcast_loop(self):
        while True:
            await asyncio.sleep(1.5)
            for session_id, teacher_list in list(self.teachers.items()):
                if not teacher_list:
                    continue
                data = self.session_data.get(session_id, {})
                total = len(data)
                if total > 0:
                    focused = sum(1 for s in data.values() if s.get("status") == "Focused")
                    distracted = sum(1 for s in data.values() if s.get("status") == "Distracted")
                    drowsy = sum(1 for s in data.values() if s.get("status") == "Drowsy")
                    avg_score = sum(s.get("engagement_score", 0) for s in data.values()) / total
                    
                    stats = {
                        "total_students": total,
                        "pct_focused": round((focused / total) * 100),
                        "pct_distracted": round((distracted / total) * 100),
                        "pct_drowsy": round((drowsy / total) * 100),
                        "avg_score": round(avg_score, 3)
                    }
                else:
                    stats = {"total_students": 0, "pct_focused": 0, "pct_distracted": 0, "pct_drowsy": 0, "avg_score": 0.0}

                payload = {
                    "type": "class_metrics",
                    "students": data,
                    "stats": stats
                }
                
                for ws in list(teacher_list):
                    try:
                        await ws.send_json(payload)
                    except:
                        self.disconnect_teacher(session_id, ws)

    async def update_student(self, session_id: str, student_id: str, metrics: dict):
        if session_id not in self.session_data:
            self.session_data[session_id] = {}
        self.session_data[session_id][student_id] = metrics

manager = SessionManager()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.websocket("/ws/engagement/{teacher_id}")
async def websocket_endpoint(websocket: WebSocket, teacher_id: str):
    await websocket.accept()
    print(f"--- [CONNECTED] High-Fidelity AI Link Established: {teacher_id} ---")
    
    # 1. Immediate Heartbeat (Calibrating)
    await websocket.send_json({
        "type": "metrics",
        "data": {
            "emotion": "calibrating",
            "emotion_confidence": 0.0,
            "attention": "scanning",
            "engagement_score": 0,
            "status": "initializing"
        }
    })

    try:
        while True:
            # Receive raw websocket data
            message = await websocket.receive()
            
            # CASE A: Processing Binary Frame
            if "bytes" in message:
                nparr = np.frombuffer(message["bytes"], np.uint8)
                img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                
                if img is not None:
                    # ✅ USE THE HIGH-FIDELITY ENGINE
                    # This handles smoothing, confidence, and weighted scoring
                    results = hi_fi_engine.process_frame(img)
                    
                    # Send results to frontend
                    # Note: engine handles the throttling internally to keep it stable
                    await websocket.send_json({
                        "type": "metrics",
                        "data": results
                    })

            # CASE B: Processing Text
            elif "text" in message:
                msg_data = json.loads(message["text"])
                print(f"Control Panel: {msg_data.get('type')}")

    except (WebSocketDisconnect, RuntimeError):
        pass # Ignore silent disconnections
    except Exception as e:
        print(f"[ERROR] Session Error: {e}")
    finally:
        print("--- [SHUTDOWN] Powering Down AI Engine ---")

@app.websocket("/ws/teacher/{session_id}")
async def teacher_endpoint(websocket: WebSocket, session_id: str):
    await manager.connect_teacher(session_id, websocket)
    try:
        while True:
            await websocket.receive()
    except (WebSocketDisconnect, RuntimeError):
        manager.disconnect_teacher(session_id, websocket)

@app.websocket("/ws/student/{session_id}/{student_id}")
async def student_endpoint(websocket: WebSocket, session_id: str, student_id: str):
    await websocket.accept()
    print(f"--- [CONNECTED] Student {student_id} joined Session {session_id} ---")
    try:
        while True:
            message = await websocket.receive()
            if "bytes" in message:
                nparr = np.frombuffer(message["bytes"], np.uint8)
                img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                if img is not None:
                    results = hi_fi_engine.process_frame(img, student_id)
                    await manager.update_student(session_id, student_id, results)
    except (WebSocketDisconnect, RuntimeError):
        print(f"[INFO] Student {student_id} left session.")
    except Exception as e:
        print(f"[ERROR] Student {student_id} error: {e}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, ws_ping_interval=20, ws_ping_timeout=20)
