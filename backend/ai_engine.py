import cv2
import numpy as np
import time
from collections import deque, Counter
import math
import urllib.request

import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
from hsemotion_onnx.facial_emotions import HSEmotionRecognizer

class StabilityEngine:
    """Manages temporal smoothing to prevent flickering."""
    def __init__(self, window_size=5): # Reduced from 15 to 5 for instant feedback
        self.emotion_history = deque(maxlen=window_size)
        self.score_history = deque(maxlen=window_size)
        self.attention_history = deque(maxlen=window_size)
        
    def add_prediction(self, emotion, score, attention):
        self.emotion_history.append(emotion)
        self.score_history.append(score)
        self.attention_history.append(attention)
        
    def get_stable_output(self):
        if not self.emotion_history:
            return "none", 0.0, "absent"
            
        emotion_mode = Counter(self.emotion_history).most_common(1)[0][0]
        avg_score = sum(self.score_history) / len(self.score_history)
        attn_mode = Counter(self.attention_history).most_common(1)[0][0]
        
        return emotion_mode, round(avg_score, 3), attn_mode

class LivenessGuard:
    """Detects if the subject is a real person or a static photo/video."""
    def __init__(self):
        self.blink_count = 0
        self.last_blink_time = time.time()
        self.is_blinking = False
        self.pose_history = deque(maxlen=60) # ~2 seconds of data at 30fps
        self.is_live = True
        self.status = "Verifying"
        self.start_time = time.time()
        
    def update(self, ear, yaw, pitch):
        current_time = time.time()
        
        # 1. Natural Blink Detection (EAR-based)
        if ear < 0.18:
            if not self.is_blinking:
                self.blink_count += 1
                self.last_blink_time = current_time
                self.is_blinking = True
        else:
            self.is_blinking = False
            
        # 2. Micro-movement / Jitter Analysis
        self.pose_history.append((yaw, pitch))
        
        # 3. Liveness Decision Logic
        if current_time - self.start_time < 5.0:
            self.status = "Verifying"
            return True
            
        # Check for static photo (No blinks AND zero movement)
        time_since_blink = current_time - self.last_blink_time
        
        # Calculate variance in yaw/pitch (Natural humans always have micro-jitter)
        if len(self.pose_history) >= 30:
            yaw_var = np.var([p[0] for p in self.pose_history])
            pitch_var = np.var([p[1] for p in self.pose_history])
            total_var = yaw_var + pitch_var
            
            # Static Image Threshold: Extremely low variance + No blinks for 15s
            if total_var < 0.002 and time_since_blink > 15.0:
                self.is_live = False
                self.status = "STATIC PHOTO"
            elif total_var < 0.0001: # Absolute zero movement
                self.is_live = False
                self.status = "STATIC PHOTO"
            else:
                self.is_live = True
                self.status = "VERIFIED"
                
        return self.is_live

class HighFidelityEngine:
    def __init__(self):
        # 1. Initialize MediaPipe Face Landmarker
        try:
            base_options = python.BaseOptions(model_asset_path='face_landmarker.task')
            options = vision.FaceLandmarkerOptions(
                base_options=base_options,
                output_face_blendshapes=True,
                output_facial_transformation_matrixes=True,
                num_faces=1)
            self.mp_detector = vision.FaceLandmarker.create_from_options(options)
            print("MediaPipe Face Landmarker Active")
        except Exception as e:
            print(f"Error loading MediaPipe: {e}")
            self.mp_detector = None
            
        # 2. Initialize Ultra-fast HSEmotion CNN
        try:
            print("Loading ultra-fast HSEmotion model...")
            self.emotion_net = HSEmotionRecognizer(model_name='enet_b0_8_best_afew')
            print("Successfully loaded HSEmotion")
        except Exception as e:
            print(f"Warning: Could not load HSEmotion model. Error: {e}")
            self.emotion_net = None
            
        # 3. Initialize MediaPipe Object Detector (Phone Detection)
        try:
            obj_base_options = python.BaseOptions(model_asset_path='efficientdet_lite0.tflite')
            obj_options = vision.ObjectDetectorOptions(base_options=obj_base_options, score_threshold=0.35)
            self.obj_detector = vision.ObjectDetector.create_from_options(obj_options)
            print("MediaPipe Object Detector Active (Phone Search)")
        except Exception as e:
            print(f"Warning: Could not load Object Detector. Error: {e}")
            self.obj_detector = None
            
        # 4. Temporal Engine & State Management (Multi-user ready)
        self.stability_engines = {}
        self.liveness_guards = {}
        self.last_update_times = {}
        self.last_terminal_print = 0 # Throttling for clean terminal output
        self.current_metrics = {}
        self.DEBUG = True # Set to False to disable detailed landmark printing
        self.DEBUG_VISUAL = True # Set to True to enable on-screen overlays (landmarks + boxes)
        
        # 5. Window State
        self.win_name = "Smart Classroom AI Debug (High Fidelity)"
        self.is_fullscreen = False
        try:
            cv2.namedWindow(self.win_name, cv2.WINDOW_NORMAL)
            cv2.resizeWindow(self.win_name, 1280, 720)
        except: pass
        
        # 6. Professional Color Palette (BGR)
        self.CLR_CYAN = (255, 200, 0) # Slate Blueish
        self.CLR_EMERALD = (120, 200, 80)
        self.CLR_AMBER = (0, 160, 255)
        self.CLR_CRIMSON = (80, 80, 230)
        self.CLR_WHITE = (235, 235, 235)
        self.CLR_SLATE = (180, 180, 180)
        self.CLR_BG = (25, 25, 25)
        
        print("High-Fidelity AI Engine Initialized (Sleepy + Fast + Multi-User Mode)")

    def draw_rounded_rect(self, img, pt1, pt2, color, thickness=1, radius=10):
        """Draws a rectangle with rounded corners."""
        x1, y1 = pt1
        x2, y2 = pt2
        
        # Draw lines
        cv2.line(img, (x1 + radius, y1), (x2 - radius, y1), color, thickness, cv2.LINE_AA)
        cv2.line(img, (x1 + radius, y2), (x2 - radius, y2), color, thickness, cv2.LINE_AA)
        cv2.line(img, (x1, y1 + radius), (x1, y2 - radius), color, thickness, cv2.LINE_AA)
        cv2.line(img, (x2, y1 + radius), (x2, y2 - radius), color, thickness, cv2.LINE_AA)
        
        # Draw arcs
        cv2.ellipse(img, (x1 + radius, y1 + radius), (radius, radius), 180, 0, 90, color, thickness, cv2.LINE_AA)
        cv2.ellipse(img, (x2 - radius, y1 + radius), (radius, radius), 270, 0, 90, color, thickness, cv2.LINE_AA)
        cv2.ellipse(img, (x1 + radius, y2 - radius), (radius, radius), 90, 0, 90, color, thickness, cv2.LINE_AA)
        cv2.ellipse(img, (x2 - radius, y2 - radius), (radius, radius), 0, 0, 90, color, thickness, cv2.LINE_AA)

    def draw_glass_panel(self, img, x, y, w, h, alpha=0.6, radius=15):
        """Draws a professional semi-transparent panel with rounded corners."""
        overlay = img.copy()
        # Draw the main filled rounded rect on overlay
        self.draw_rounded_fill(overlay, (x, y), (x + w, y + h), self.CLR_BG, radius)
        cv2.addWeighted(overlay, alpha, img, 1 - alpha, 0, img)
        # Subtle border
        self.draw_rounded_rect(img, (x, y), (x + w, y + h), (80, 80, 80), 1, radius)

    def draw_rounded_fill(self, img, pt1, pt2, color, radius=10):
        """Helper to fill a rounded rectangle."""
        x1, y1 = pt1
        x2, y2 = pt2
        cv2.rectangle(img, (x1 + radius, y1), (x2 - radius, y2), color, -1)
        cv2.rectangle(img, (x1, y1 + radius), (x2, y2 - radius), color, -1)
        cv2.circle(img, (x1 + radius, y1 + radius), radius, color, -1)
        cv2.circle(img, (x2 - radius, y1 + radius), radius, color, -1)
        cv2.circle(img, (x1 + radius, y2 - radius), radius, color, -1)
        cv2.circle(img, (x2 - radius, y2 - radius), radius, color, -1)

    def draw_corner_rect(self, img, pt1, pt2, color, thickness=2, corner_len=20):
        """Draws a bounding box with thick corner accents."""
        x1, y1 = pt1
        x2, y2 = pt2
        
        # Draw thin full rectangle first (optional, for structure)
        cv2.rectangle(img, (x1, y1), (x2, y2), color, 1, cv2.LINE_AA)
        
        # Top Left
        cv2.line(img, (x1, y1), (x1 + corner_len, y1), color, thickness + 1, cv2.LINE_AA)
        cv2.line(img, (x1, y1), (x1, y1 + corner_len), color, thickness + 1, cv2.LINE_AA)
        
        # Top Right
        cv2.line(img, (x2, y1), (x2 - corner_len, y1), color, thickness + 1, cv2.LINE_AA)
        cv2.line(img, (x2, y1), (x2, y1 + corner_len), color, thickness + 1, cv2.LINE_AA)
        
        # Bottom Left
        cv2.line(img, (x1, y2), (x1 + corner_len, y2), color, thickness + 1, cv2.LINE_AA)
        cv2.line(img, (x1, y2), (x1, y2 - corner_len), color, thickness + 1, cv2.LINE_AA)
        
        # Bottom Right
        cv2.line(img, (x2, y2), (x2 - corner_len, y2), color, thickness + 1, cv2.LINE_AA)
        cv2.line(img, (x2, y2), (x2, y2 - corner_len), color, thickness + 1, cv2.LINE_AA)

    def draw_gauge(self, img, x, y, w, h, value, label, color):
        """Draws a minimalist professional horizontal gauge."""
        # Background bar (thinner)
        cv2.rectangle(img, (x, y), (x + w, y + h), (40, 40, 40), -1, cv2.LINE_AA)
        # Progress bar
        bar_w = int(w * max(0, min(1, value)))
        if bar_w > 0:
            cv2.rectangle(img, (x, y), (x + bar_w, y + h), color, -1, cv2.LINE_AA)
        # Label (Smaller, Uppercase)
        cv2.putText(img, label.upper(), (x, y - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.4, self.CLR_SLATE, 1, cv2.LINE_AA)
        # Value text (Aligned right)
        val_text = f"{int(value * 100)}%" if value <= 1.0 else f"{value:.2f}"
        cv2.putText(img, val_text, (x + w - 30, y - 6), cv2.FONT_HERSHEY_SIMPLEX, 0.4, color, 1, cv2.LINE_AA)

    def calculate_ear(self, landmarks):
        """Calculates Eye Aspect Ratio (EAR) using MediaPipe landmarks."""
        try:
            # Indices for eye vertical/horizontal points
            left_eye_indices = [362, 385, 387, 263, 373, 380]
            right_eye_indices = [33, 160, 158, 133, 153, 144]

            def get_ear(indices):
                # Vertical distances
                v1 = math.hypot(landmarks[indices[1]].x - landmarks[indices[5]].x, landmarks[indices[1]].y - landmarks[indices[5]].y)
                v2 = math.hypot(landmarks[indices[2]].x - landmarks[indices[4]].x, landmarks[indices[2]].y - landmarks[indices[4]].y)
                # Horizontal distance
                h = math.hypot(landmarks[indices[0]].x - landmarks[indices[3]].x, landmarks[indices[0]].y - landmarks[indices[3]].y)
                return (v1 + v2) / (2.0 * h) if h > 0 else 0

            return round((get_ear(left_eye_indices) + get_ear(right_eye_indices)) / 2.0, 3)
        except:
            return 0.3 # Default stable EAR

    def calculate_attention_pose(self, matrix):
        """Calculates attention based on head yaw and pitch."""
        yaw = math.atan2(matrix[0, 2], matrix[2, 2])
        pitch = math.asin(max(-1.0, min(1.0, -matrix[1, 2])))
        
        # Convert to degrees
        yaw_deg = abs(yaw * 180.0 / math.pi)
        pitch_deg = abs(pitch * 180.0 / math.pi)
        
        if yaw_deg < 15 and pitch_deg < 15:
            attn_label = "high"
            attn_score = 1.0
        elif yaw_deg < 30 and pitch_deg < 30:
            attn_label = "medium"
            attn_score = 0.6
        else:
            attn_label = "low"
            attn_score = 0.3
            
        return attn_label, attn_score, round(yaw_deg, 2), round(pitch, 2) # Returning degrees too

    def get_face_crop(self, img, landmarks):
        """Calculates bounding box from landmarks with a margin and crops."""
        h, w, _ = img.shape
        x_min = min([lm.x for lm in landmarks]) * w
        x_max = max([lm.x for lm in landmarks]) * w
        y_min = min([lm.y for lm in landmarks]) * h
        y_max = max([lm.y for lm in landmarks]) * h
        
        # Add 20% margin
        margin_x = (x_max - x_min) * 0.2
        margin_y = (y_max - y_min) * 0.2
        
        x1 = max(0, int(x_min - margin_x))
        y1 = max(0, int(y_min - margin_y))
        x2 = min(w, int(x_max + margin_x))
        y2 = min(h, int(y_max + margin_y))
        
        crop = img[y1:y2, x1:x2]
        return crop

    def process_frame(self, img, student_id="single_user"):
        if student_id not in self.current_metrics:
            self.stability_engines[student_id] = StabilityEngine(window_size=5)
            self.liveness_guards[student_id] = LivenessGuard()
            self.last_update_times[student_id] = 0
            self.current_metrics[student_id] = {
                "emotion": "waiting",
                "emotion_confidence": 0.0,
                "attention": "searching",
                "engagement_score": 0.0,
                "status": "Calibrating",
                "raw_status": "calibrating",
                "liveness": "Verifying"
            }
            
        if img is None or self.mp_detector is None:
            return self.current_metrics[student_id]

        try:
            # 1. Prepare for MediaPipe
            rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb_img)
            
            # 2. Detect Face & Objects
            detection = self.mp_detector.detect(mp_image)
            
            distraction_obj = None
            obj_conf = 0.0
            last_obj_detections = [] # To store for drawing
            FOOD_ITEMS = {'apple', 'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'banana'}
            DRINK_ITEMS = {'bottle', 'wine glass', 'cup'}
            OTHER_ACTIVITY_ITEMS = {'book', 'laptop', 'keyboard', 'mouse', 'remote', 'teddy bear', 'sports ball'}

            if self.obj_detector:
                obj_detection = self.obj_detector.detect(mp_image)
                last_obj_detections = obj_detection.detections
                for det in obj_detection.detections:
                    for cat in det.categories:
                        name = cat.category_name
                        if name == 'cell phone':
                            distraction_obj = 'using phone'
                            obj_conf = cat.score
                            break
                        elif name in FOOD_ITEMS:
                            if distraction_obj != 'using phone': # Phone takes supreme priority
                                distraction_obj = 'eating'
                                obj_conf = cat.score
                        elif name in DRINK_ITEMS:
                            if distraction_obj not in ('using phone', 'eating'):
                                distraction_obj = 'drinking'
                                obj_conf = cat.score
                        elif name in OTHER_ACTIVITY_ITEMS:
                            if not distraction_obj:
                                distraction_obj = 'doing something else'
                                obj_conf = cat.score
                    if distraction_obj == 'using phone': break
            
            raw_emotion = "none"
            raw_score = 0.0
            raw_attn = "absent"
            raw_conf = 0.0

            # --- NEW: Fallback Metrics from previous state for jitter-free display ---
            prev = self.current_metrics.get(student_id, {})
            ear_val = prev.get("ear", 0.0)
            yaw_deg = prev.get("yaw", 0.0)
            mapped_status = prev.get("status", "Scanning")
            stable_attn = prev.get("attention", "scanning")
            
            if distraction_obj and not detection.face_landmarks:
                raw_emotion = distraction_obj
                raw_conf = obj_conf
            
            if detection.face_landmarks:
                landmarks = detection.face_landmarks[0]
                blendshapes = detection.face_blendshapes[0]
                matrix = detection.facial_transformation_matrixes[0]
                
                # A. Attention Analysis
                raw_attn, attn_score, yaw_deg, pitch_val = self.calculate_attention_pose(matrix)
                
                # B. Liveness Check (CRITICAL)
                self.liveness_guards[student_id].update(ear_val, yaw_deg, pitch_val)
                liveness_status = self.liveness_guards[student_id].status
                is_live = self.liveness_guards[student_id].is_live
                
                # C. Eye Blink / EAR Analysis
                ear_val = self.calculate_ear(landmarks)
                eye_blink_left = next((c.score for c in blendshapes if c.category_name == 'eyeBlinkLeft'), 0)
                eye_blink_right = next((c.score for c in blendshapes if c.category_name == 'eyeBlinkRight'), 0)
                
                # C. Advanced Behavior Cascading
                jaw_open = next((c.score for c in blendshapes if c.category_name == 'jawOpen'), 0)
                
                if distraction_obj:
                    raw_emotion = distraction_obj
                    raw_conf = obj_conf
                elif ear_val < 0.20 or (eye_blink_left > 0.65 and eye_blink_right > 0.65):
                    raw_emotion = "sleepy"
                    raw_conf = 1.0 if ear_val < 0.2 else (eye_blink_left + eye_blink_right) / 2.0
                    if ear_val < 0.2:
                        print(">>> DROWSINESS DETECTED (EAR < 0.2) <<<")
                elif raw_attn == "low":
                    if jaw_open > 0.15:
                        raw_emotion = "talking to someone"
                        raw_conf = 0.85
                    else:
                        raw_emotion = "looking away"
                        raw_conf = 0.85
                else:
                    # D. Standard Emotion Recognition (HSEmotion)
                    if self.emotion_net:
                        try:
                            # We pass Standard BGR crop to HSEmotion
                            face_crop = self.get_face_crop(img, landmarks)
                            if face_crop.shape[0] > 10 and face_crop.shape[1] > 10:
                                emo_label, probs = self.emotion_net.predict_emotions(face_crop, logits=False)
                                raw_emotion = emo_label.lower()
                                raw_conf = float(max(probs))
                        except:
                            pass
                            
                if raw_emotion == "none":
                    raw_emotion = "neutral"
                    raw_conf = 0.5
                    
                # E. Engagement Score Math
                POSITIVE_EMOTIONS = {"happiness", "neutral", "surprise", "focused", "drinking"}
                
                if raw_emotion in ("using phone", "eating", "talking to someone", "doing something else"):
                    emo_weight = 0.0
                    attn_score = 0.0 # Force attention to 0
                elif raw_emotion in ("looking away", "sleepy"):
                    emo_weight = 0.1
                else:
                    emo_weight = 0.8 if raw_emotion in POSITIVE_EMOTIONS else 0.4
                
                final_score = (emo_weight * 0.3) + (attn_score * 0.5) + (1.0 * 0.2)
                raw_score = round(final_score, 3)

            # 3. Add to stability
            self.stability_engines[student_id].add_prediction(raw_emotion, raw_score, raw_attn)
            
            # 4. Throttled UI Output (.25 seconds for much faster feedback)
            current_time = time.time()
            if current_time - self.last_update_times[student_id] > 0.1: # Faster UI response for 5 FPS stream
                stable_emo, stable_score, stable_attn = self.stability_engines[student_id].get_stable_output()
                
                if raw_conf < 0.35 and stable_emo not in ("neutral", "none", "sleepy", "using phone", "looking away", "talking to someone", "eating", "drinking", "doing something else"):
                    stable_emo = "uncertain"
                    
                # Status Mapping Layer logic
                if stable_emo == "sleepy":
                    mapped_status = "Drowsy"
                elif not is_live:
                    mapped_status = "Static Image Detected"
                elif stable_emo == "confused":
                    mapped_status = "Confused"
                elif stable_emo in ("using phone", "eating", "talking to someone", "doing something else", "looking away", "uncertain", "none", "drinking"):
                    mapped_status = "Distracted"
                else: 
                    # "happiness", "neutral", "surprise", "focused"
                    mapped_status = "Focused"
                    
                self.current_metrics[student_id] = {
                    "emotion": stable_emo,
                    "emotion_confidence": round(raw_conf, 3), 
                    "attention": stable_attn,
                    "engagement_score": stable_score if is_live else 0.0,
                    "status": mapped_status,
                    "raw_status": "stable",
                    "ear": ear_val,
                    "yaw": yaw_deg,
                    "liveness": liveness_status
                }
                self.last_update_times[student_id] = current_time

                # 5. Structured Terminal Output (Throttled every 1.5 seconds)
                if current_time - self.last_terminal_print > 1.5:
                    if self.DEBUG and detection.face_landmarks:
                        h, w, _ = img.shape
                        lms = detection.face_landmarks[0]
                        # Normalized to Pixel Coordinates (Integers)
                        nx, ny = int(lms[1].x * w), int(lms[1].y * h)
                        lx, ly = int(lms[33].x * w), int(lms[33].y * h)
                        rx, ry = int(lms[263].x * w), int(lms[263].y * h)
                        
                        print(f"\n--- [DEBUG MODE] FACIAL LANDMARKS [{student_id}] ---")
                        print(f"Nose Point  : ({nx}, {ny})")
                        print(f"Left Center : ({lx}, {ly})")
                        print(f"Right Center: ({rx}, {ry})")
                        print(f"EAR (Avg)   : {ear_val:.2f}")
                        print(f"Yaw Angle   : {yaw_deg:.1f}°")
                        print(f"System State: {mapped_status.upper()}")
                        print("------------------------------------------")
                    else:
                        print(f"\n--- [INFO] AI Searching for Landmarks... [{student_id}] ---")
                        print(f"Current State: {mapped_status.upper()}")
                    
                    self.last_terminal_print = current_time
            # 6. Optimized UI Scaling & Rendering (Maintain Aspect Ratio)
            orig_h, orig_w = img.shape[:2]
            target_w, target_h = 1280, 720
            
            # Log resolution once
            if time.time() - self.last_terminal_print > 10:
                print(f"[SYSTEM] Incoming Feed Resolution: {orig_w}x{orig_h}")
                
            # Calculate scaling factor to fit within target while maintaining aspect ratio
            scale = min(target_w / orig_w, target_h / orig_h)
            new_w, new_h = int(orig_w * scale), int(orig_h * scale)
            
            # Resize using better interpolation
            interp = cv2.INTER_CUBIC if scale > 1 else cv2.INTER_AREA
            resized = cv2.resize(img, (new_w, new_h), interpolation=interp)
            
            # Center on black canvas
            display_img = np.zeros((target_h, target_w, 3), dtype=np.uint8)
            pad_x = (target_w - new_w) // 2
            pad_y = (target_h - new_h) // 2
            display_img[pad_y:pad_y+new_h, pad_x:pad_x+new_w] = resized

            if self.DEBUG_VISUAL:
                # A. Professional Side Panel (Smaller & Muted)
                self.draw_glass_panel(display_img, 15, 15, 260, 200, alpha=0.7, radius=12)
                
                # B. Header (Subtle)
                cv2.putText(display_img, "SMART CLASSROOM", (30, 40), cv2.FONT_HERSHEY_SIMPLEX, 0.45, self.CLR_SLATE, 1, cv2.LINE_AA)
                cv2.putText(display_img, "AI MONITORING", (30, 58), cv2.FONT_HERSHEY_SIMPLEX, 0.65, self.CLR_WHITE, 2, cv2.LINE_AA)

                # C. State Indicator (Professional Emerald/Amber/Crimson)
                status_color = self.CLR_EMERALD if mapped_status == "Focused" else self.CLR_AMBER
                if mapped_status == "Drowsy": status_color = self.CLR_CRIMSON
                if not is_live: status_color = self.CLR_CRIMSON
                
                # Dynamic Dot for "Live" status
                pulse = int(abs(math.sin(time.time() * 3)) * 4) + 2
                cv2.circle(display_img, (35, 90), pulse, status_color, -1, cv2.LINE_AA)
                cv2.putText(display_img, mapped_status.upper(), (50, 96), cv2.FONT_HERSHEY_SIMPLEX, 0.65, status_color, 2, cv2.LINE_AA)
                
                # Liveness Badge
                liveness_color = self.CLR_EMERALD if is_live else self.CLR_CRIMSON
                if liveness_status == "Verifying": liveness_color = self.CLR_AMBER
                cv2.putText(display_img, f"VITALITY: {liveness_status}", (30, 75), cv2.FONT_HERSHEY_SIMPLEX, 0.4, liveness_color, 1, cv2.LINE_AA)
                
                # D. Minimalist Gauges
                self.draw_gauge(display_img, 30, 135, 180, 6, ear_val / 0.45, "EAR Index", status_color)
                self.draw_gauge(display_img, 30, 175, 180, 6, stable_score, "Engagement Score", self.CLR_CYAN)
                
                # Raw EAR Value
                cv2.putText(display_img, f"RAW EAR: {ear_val:.3f}", (150, 96), cv2.FONT_HERSHEY_SIMPLEX, 0.4, self.CLR_SLATE, 1, cv2.LINE_AA)

                # E. Object Detection (Filtered for Professionalism)
                for det in last_obj_detections:
                    bbox = det.bounding_box
                    category = det.categories[0]
                    name = category.category_name.upper()
                    
                    # Ignore huge 'PERSON' boxes or redundant detections
                    if name == "PERSON" and (bbox.width * bbox.height) > (0.5 * orig_w * orig_h):
                        continue
                    
                    x1 = int(bbox.origin_x * scale) + pad_x
                    y1 = int(bbox.origin_y * scale) + pad_y
                    x2 = int((bbox.origin_x + bbox.width) * scale) + pad_x
                    y2 = int((bbox.origin_y + bbox.height) * scale) + pad_y
                    
                    self.draw_rounded_rect(display_img, (x1, y1), (x2, y2), self.CLR_AMBER, 1, 8)
                    cv2.putText(display_img, f" {name}", (x1, y1 + 15), cv2.FONT_HERSHEY_SIMPLEX, 0.4, self.CLR_AMBER, 1, cv2.LINE_AA)

                # F. Facial Landmarks & Mesh (Ultra-Subtle)
                if detection.face_landmarks:
                    lms = detection.face_landmarks[0]
                    
                    # Face Box (Rounded)
                    fx1 = int(min([lm.x for lm in lms]) * new_w) + pad_x
                    fy1 = int(min([lm.y for lm in lms]) * new_h) + pad_y
                    fx2 = int(max([lm.x for lm in lms]) * new_w) + pad_x
                    fy2 = int(max([lm.y for lm in lms]) * new_h) + pad_y
                    self.draw_rounded_rect(display_img, (fx1, fy1), (fx2, fy2), status_color, 1, 10)
                    
                    # High-visibility Eye landmarks
                    for group in [[133, 153, 144, 163, 7, 33], [362, 380, 373, 390, 249, 263]]:
                        points = []
                        for idx in group:
                            px = int(lms[idx].x * new_w) + pad_x
                            py = int(lms[idx].y * new_h) + pad_y
                            points.append((px, py))
                            # Add prominent pips for eye corners/verticals
                            cv2.circle(display_img, (px, py), 2, self.CLR_CYAN, -1, cv2.LINE_AA)
                        for i in range(len(points)-1):
                            cv2.line(display_img, points[i], points[i+1], self.CLR_CYAN, 1, cv2.LINE_AA)

                    # Central landmarks as small pips
                    for idx in [1, 33, 263, 61, 291]:
                        px = int(lms[idx].x * new_w) + pad_x
                        py = int(lms[idx].y * new_h) + pad_y
                        cv2.circle(display_img, (px, py), 1, self.CLR_WHITE, -1, cv2.LINE_AA)
            
            # 8. Display & Keyboard Handlers
            cv2.imshow(self.win_name, display_img)
            key = cv2.waitKey(1) & 0xFF
            if key == ord('f'): # Toggle Fullscreen
                self.is_fullscreen = not self.is_fullscreen
                prop = cv2.WINDOW_FULLSCREEN if self.is_fullscreen else cv2.WINDOW_NORMAL
                cv2.setWindowProperty(self.win_name, cv2.WND_PROP_FULLSCREEN, prop)
                
            return self.current_metrics[student_id]

        except Exception as e:
            print(f"Error in Engine: {e}")
            return self.current_metrics.get(student_id, {})

# Singleton Instance
hi_fi_engine = HighFidelityEngine()
