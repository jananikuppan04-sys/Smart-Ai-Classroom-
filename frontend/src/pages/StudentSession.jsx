import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { Activity, LogOut, Loader2, ArrowLeft, Camera, CameraOff, Mic, MicOff, Maximize2, Share2, Sparkles, Brain, AlertCircle, Monitor } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StudentSession = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const sessionId = location.state?.sessionId;
  
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState(null);
  
  // Media states
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [isMicActive, setIsMicActive] = useState(false); // Default muted
  const [simulatedFeedback, setSimulatedFeedback] = useState(null);
  const [statusBadge, setStatusBadge] = useState('Focused');

  const videoRef = useRef(null);
  const wsRef = useRef(null);
  const streamRef = useRef(null);
  const cameraEnabledRef = useRef(true);

  useEffect(() => {
    if (!sessionId) {
      navigate('/student/join');
    }
  }, [sessionId, navigate]);

  const studentName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Student';
  const safeId = encodeURIComponent(studentName);


  // Connect automatically on mount
  useEffect(() => {
    if (!sessionId) return;
    
    let isSubscribed = true;
    let intervalId = null;

    const establishLink = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: 1280, height: 720, frameRate: { ideal: 30 } },
          audio: true 
        });
        
        if (!isSubscribed) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        
        // Setup initial mic mute
        stream.getAudioTracks().forEach(t => {
          t.enabled = false;
        });

        streamRef.current = stream;

        const ws = new WebSocket(`ws://localhost:8000/ws/student/${sessionId}/${safeId}`);
        ws.onopen = () => {
          if (isSubscribed) setConnected(true);
        };
        ws.onclose = () => {
          if (isSubscribed) {
            setConnected(false);
            setError("Session connection lost.");
          }
        };
        ws.onerror = (e) => {
          if (isSubscribed) {
            setError("Fatal connection error to telemetry backend.");
            setConnected(false);
          }
        };
        wsRef.current = ws;

        const captureFrame = () => {
          if (ws.readyState === WebSocket.OPEN && videoRef.current && cameraEnabledRef.current) {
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

        intervalId = setInterval(captureFrame, 200);
      } catch (err) {
        if (isSubscribed) setError("Camera permission denied or camera not found.");
      }
    };

    establishLink();

    return () => {
      isSubscribed = false;
      if (intervalId) clearInterval(intervalId);
      if (wsRef.current) wsRef.current.close();
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, [sessionId, safeId]);

  // Mock random AI Hinting
  useEffect(() => {
    if (!connected) return;
    const hints = [
      { msg: 'You seem distracted. Refocus on the screen.', type: 'Distracted' },
      { msg: 'Stay focused! You are doing great.', type: 'Focused' }
    ];
    const timer = setInterval(() => {
      if (!cameraEnabledRef.current) return;
      if (Math.random() > 0.7) {
        const h = hints[Math.floor(Math.random() * hints.length)];
        setStatusBadge(h.type);
        setSimulatedFeedback(h.msg);
        setTimeout(() => setSimulatedFeedback(null), 5000); // clear after 5s
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [connected]);

  const toggleCamera = () => {
    const newState = !isCameraActive;
    setIsCameraActive(newState);
    cameraEnabledRef.current = newState;
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach(t => t.enabled = newState);
    }
  };

  const toggleMic = () => {
    const newState = !isMicActive;
    setIsMicActive(newState);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach(t => t.enabled = newState);
    }
  };

  const sendFeedback = (level) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'feedback', value: level }));
    }
    // Visual pop
    setSimulatedFeedback(`Feedback Sent: ${level}`);
    setTimeout(() => setSimulatedFeedback(null), 2000);
  };

  if (!sessionId) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] flex flex-col relative overflow-hidden font-sans text-slate-900 dark:text-slate-100 border-t-4 border-indigo-600 transition-colors duration-300">
      
      {/* Top Header */}
      <header className="relative z-50 p-4 px-6 flex justify-between items-center bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-md border-b border-slate-200 dark:border-white/5 shadow-sm transition-colors duration-300">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/student/join')}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-500" /> Interactive Classroom
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold tracking-widest uppercase">ID: <span className="text-indigo-600 dark:text-indigo-400 font-mono">{sessionId}</span></p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-full shadow-sm hidden sm:flex">
             <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
             <span className={`text-[10px] font-black uppercase tracking-widest ${connected ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
               {connected ? 'AI Telemetry Linked' : 'Connecting'}
             </span>
          </div>
          
          <div className="flex items-center gap-3 border-l border-slate-200 dark:border-white/10 pl-6">
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300 hidden sm:block">{studentName}</span>
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-500/30 shadow-sm">
              {studentName.charAt(0)}
            </div>
          </div>
        </div>
      </header>

      {/* Main Classroom Layout */}
      <main className="flex-1 p-4 lg:p-6 flex flex-col lg:flex-row gap-6 relative z-10 w-full max-w-[1800px] mx-auto">
        
        {/* Loading / Error Overlays */}
        {!connected && !error && (
          <div className="absolute inset-0 z-50 bg-slate-50/90 dark:bg-[#0a0a0f]/90 backdrop-blur-sm flex flex-col items-center justify-center gap-6">
            <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
            <p className="text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest text-sm animate-pulse">Establishing Neural Link...</p>
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 z-50 bg-slate-50/90 dark:bg-[#0a0a0f]/90 backdrop-blur-sm flex items-center justify-center">
            <div className="bg-white dark:bg-[#13131a] p-10 rounded-3xl shadow-2xl border border-slate-200 dark:border-white/10 flex flex-col items-center text-center max-w-md w-full">
              <div className="w-16 h-16 bg-rose-50 dark:bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-500 dark:text-rose-400 mb-6 border border-rose-100 dark:border-rose-500/20">
                <LogOut className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-black mb-3 text-slate-900 dark:text-white tracking-tight">Connection Localized</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 font-medium">{error}</p>
              <button onClick={() => navigate('/student/join')} className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-colors w-full shadow-lg shadow-indigo-500/20">
                Return to Lobby
              </button>
            </div>
          </div>
        )}

        {/* Center Stage: Teacher Presenter */}
        <div className="flex-1 bg-white dark:bg-[#13131a] rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm flex flex-col overflow-hidden group relative transition-colors duration-300">
          <div className="absolute top-4 left-4 z-10 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            <span className="text-white text-xs font-bold tracking-widest uppercase">Instructor Screen</span>
          </div>

          <div className="flex-1 w-full relative bg-slate-100 dark:bg-slate-950 flex items-center justify-center overflow-hidden">
             {/* Abstract Teacher Screen Visual */}
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 dark:from-indigo-900/20 to-slate-100/50 dark:to-slate-950/50" />
             <div className="relative flex flex-col items-center opacity-40">
               <Monitor className="w-32 h-32 text-indigo-300 dark:text-indigo-700 drop-shadow-xl mb-6" />
               <div className="w-64 h-4 bg-indigo-200 dark:bg-indigo-800 rounded-full mb-3" />
               <div className="w-48 h-4 bg-indigo-200 dark:bg-indigo-800 rounded-full" />
             </div>
          </div>
          
          {/* Reaction Bar (Teacher view overlay) */}
          <div className="h-16 bg-white dark:bg-[#13131a] border-t border-slate-100 dark:border-white/5 flex items-center justify-center gap-2 md:gap-4 px-4 overflow-x-auto transition-colors duration-300">
            <button onClick={() => sendFeedback('Understood')} className="px-4 py-2 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full border border-emerald-100 dark:border-emerald-500/20 text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm">
              ✨ Understood
            </button>
            <button onClick={() => sendFeedback('Too Fast')} className="px-4 py-2 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 rounded-full border border-rose-100 dark:border-rose-500/20 text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm">
              ⚡ Too Fast
            </button>
            <button onClick={() => sendFeedback('Confused')} className="px-4 py-2 hover:bg-amber-50 dark:hover:bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-full border border-amber-100 dark:border-amber-500/20 text-sm font-bold flex items-center gap-2 transition-colors whitespace-nowrap shadow-sm">
              🤔 Confused
            </button>
          </div>
        </div>

        {/* Right Sidebar: Participants Rail */}
        <div className="w-full lg:w-72 flex flex-col gap-4">
          
          {/* Main User Camera */}
          <div className="bg-white dark:bg-[#13131a] p-3 rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm relative overflow-hidden group transition-colors duration-300">
            <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 mb-2">My Camera</h3>
            
            <div className="aspect-video w-full bg-slate-900 rounded-2xl overflow-hidden relative shadow-inner">
               <AnimatePresence mode="wait">
                 {isCameraActive ? (
                   <motion.div key="cam" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full relative">
                     <video 
                       ref={(el) => {
                         videoRef.current = el;
                         if (el && streamRef.current) {
                           el.srcObject = streamRef.current;
                         }
                       }} 
                       autoPlay 
                       playsInline 
                       muted 
                       className="w-full h-full object-cover transform -scale-x-100" 
                     />
                     {/* Feedback Toast */}
                     <AnimatePresence>
                       {simulatedFeedback && (
                         <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="absolute top-2 left-2 right-2 bg-slate-900/80 backdrop-blur-sm border border-white/10 px-3 py-2 rounded-xl flex items-center gap-2 shadow-lg z-20">
                           <Brain className="w-4 h-4 text-indigo-400" />
                           <span className="text-white text-[10px] font-bold tracking-wide leading-tight">{simulatedFeedback}</span>
                         </motion.div>
                       )}
                     </AnimatePresence>
                     {/* Status Badge */}
                     <div className={`absolute bottom-2 left-2 px-2 py-1 rounded-md text-[9px] font-black uppercase tracking-widest backdrop-blur-md border shadow-lg z-10 ${statusBadge === 'Focused' ? 'bg-emerald-500/80 border-emerald-400 text-white' : 'bg-amber-500/80 border-amber-400 text-white'}`}>
                       {statusBadge}
                     </div>
                   </motion.div>
                 ) : (
                   <motion.div key="off" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full flex flex-col items-center justify-center bg-slate-800 relative shadow-inner">
                     <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center text-slate-400 font-bold border border-slate-600 mb-2">
                       {studentName.charAt(0)}
                     </div>
                     <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">Camera Off</span>
                     
                     {/* Alert badge over avatar */}
                     <div className="absolute top-2 left-2 bg-rose-500/80 backdrop-blur-sm px-2 py-1 rounded-md border border-rose-400 flex items-center gap-1 shadow-lg">
                       <AlertCircle className="w-3 h-3 text-white" />
                       <span className="text-[9px] text-white font-black uppercase tracking-widest">Telemetry Disabled</span>
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
            </div>
            
            {/* Local Device Controls */}
            <div className="flex gap-2 mt-3">
              <button 
                onClick={toggleCamera} 
                className={`flex-1 flex justify-center p-2 rounded-xl border transition-colors ${isCameraActive ? 'bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-300' : 'bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border-rose-200 dark:border-transparent text-rose-600 dark:text-rose-400'}`}
              >
                {isCameraActive ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
              </button>
              <button 
                onClick={toggleMic} 
                className={`flex-1 flex justify-center p-2 rounded-xl border transition-colors ${isMicActive ? 'bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border-slate-200 dark:border-transparent text-slate-700 dark:text-slate-300' : 'bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border-rose-200 dark:border-transparent text-rose-600 dark:text-rose-400'}`}
              >
                {isMicActive ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Simulated Peers Row */}
          <div className="bg-white dark:bg-[#13131a] p-3 rounded-3xl border border-slate-200 dark:border-white/5 shadow-sm flex-1 transition-colors duration-300">
             <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1 mb-2">Class Peers</h3>
             <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 max-h-[300px] lg:max-h-none overflow-y-auto pr-1 custom-scrollbar">
                {['Eleanor', 'Marcus', 'Sophia'].map((peer, i) => (
                  <div key={peer} className="aspect-video bg-slate-100 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col items-center justify-center relative overflow-hidden group">
                    <div className="w-10 h-10 bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-white/5 text-slate-400 font-bold rounded-full flex items-center justify-center z-10 mb-2">
                       {peer.charAt(0)}
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold z-10">{peer}</span>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-200/50 dark:from-slate-950/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute bottom-1 right-1 bg-slate-900/60 backdrop-blur-sm p-1 rounded border border-white/10">
                      <MicOff className="w-3 h-3 text-white/80" />
                    </div>
                  </div>
                ))}
             </div>
          </div>

        </div>
      </main>

    </div>
  );
};

export default StudentSession;
