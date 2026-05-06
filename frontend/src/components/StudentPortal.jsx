import React, { useState, useEffect, useRef } from 'react';
import { Video, User, Hash, Play, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const StudentPortal = ({ onBack }) => {
  const [sessionId, setSessionId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  
  const videoRef = useRef(null);
  const wsRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    if (connected && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [connected]);

  const startSession = async (e) => {
    e.preventDefault();
    if (!sessionId || !studentId) {
      setError("Please fill all fields");
      return;
    }
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720, frameRate: { ideal: 30 } } 
      });
      streamRef.current = stream;

      const ws = new WebSocket(`ws://localhost:8000/ws/student/${sessionId}/${studentId}`);
      ws.onopen = () => setConnected(true);
      ws.onclose = () => setConnected(false);
      ws.onerror = (e) => {
        setError("Connection failed");
        setConnected(false);
      };
      wsRef.current = ws;

      const captureFrame = () => {
        if (ws.readyState === WebSocket.OPEN && videoRef.current) {
          const canvas = document.createElement('canvas');
          canvas.width = 1280;
          canvas.height = 720;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          canvas.toBlob((blob) => {
            if (blob && ws.readyState === WebSocket.OPEN) {
              ws.send(blob);
            }
          }, 'image/jpeg', 0.9);
        }
      };

      const interval = setInterval(captureFrame, 200); // Send frame every 200ms (5 FPS)
      
      return () => clearInterval(interval);
    } catch (err) {
      setError("Camera permission denied or not found.");
    }
  };

  const handleDisconnect = () => {
    if (wsRef.current) wsRef.current.close();
    if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    setConnected(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden font-sans p-6 text-white">
      <div className="blob left-[-10%] top-[-10%] animate-pulse-slow opacity-30" />
      
      <motion.button 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onBack}
        className="absolute top-6 left-6 text-slate-400 hover:text-white font-bold text-xs uppercase tracking-widest transition-colors z-20"
      >
        ← Back to Access Panel
      </motion.button>

      {!connected ? (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-10 max-w-sm w-full rounded-[2rem] z-10">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center brand-glow">
              <Video className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-black text-center mb-8 tracking-tighter">Student Terminal</h2>
          
          <form onSubmit={startSession} className="space-y-5">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-slate-400 mb-2 font-bold flex items-center gap-2"><Hash className="w-3 h-3"/> Session ID</label>
              <input type="text" value={sessionId} onChange={e => setSessionId(e.target.value)} placeholder="e.g. 5x9p2q" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-medium focus:border-indigo-500 focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-slate-400 mb-2 font-bold flex items-center gap-2"><User className="w-3 h-3"/> Student Name / ID</label>
              <input type="text" value={studentId} onChange={e => setStudentId(e.target.value)} placeholder="John D." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white font-medium focus:border-indigo-500 focus:outline-none transition-all" />
            </div>
            
            {error && <div className="text-rose-400 text-xs font-medium text-center bg-rose-400/10 p-3 rounded-xl">{error}</div>}
            
            <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-xl py-4 flex items-center justify-center gap-2 transition-all mt-4">
              <Play className="w-4 h-4 fill-current"/> Join Live Session
            </button>
          </form>
        </motion.div>
      ) : (
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-6 w-full max-w-2xl rounded-[2rem] z-10 flex flex-col items-center">
          <div className="flex w-full items-center justify-between mb-6 px-4">
            <div>
              <h2 className="text-xl font-black tracking-tight flex items-center gap-2">Live Session <Activity className="w-5 h-5 text-emerald-400" /></h2>
              <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">ID: {sessionId} | Student: {studentId}</p>
            </div>
            <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-black text-[10px] uppercase tracking-widest rounded-full flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Transmitting
            </div>
          </div>
          
          <div className="w-full aspect-video bg-black rounded-xl overflow-hidden relative border border-white/10 shadow-2xl mb-6">
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100 filter contrast-125" />
            <div className="absolute inset-0 ring-1 ring-inset ring-white/10 pointer-events-none rounded-xl" />
          </div>

          <button onClick={handleDisconnect} className="bg-white/5 hover:bg-rose-500/10 text-slate-300 hover:text-rose-400 border border-white/10 hover:border-rose-500/30 px-8 py-3 rounded-full font-bold text-xs uppercase tracking-widest transition-all">
            Disconnect
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default StudentPortal;
