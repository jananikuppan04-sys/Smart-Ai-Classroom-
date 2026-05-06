import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { Camera, CameraOff, Radio, ScanLine, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const WebcamFeed = ({ onFrame, metrics }) => {
  const webcamRef = useRef(null);
  const [isActive, setIsActive] = useState(true);
  const [frameInterval, setFrameInterval] = useState(null);

  useEffect(() => {
    if (!isActive) return;
    
    const interval = setInterval(async () => {
      if (webcamRef.current) {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          // Convert Base64 to Binary Blob for stability
          const res = await fetch(imageSrc);
          const blob = await res.blob();
          onFrame(blob);
        }
      }
    }, 500);
    
    return () => clearInterval(interval);
  }, [isActive, onFrame]);

  return (
    <div className="relative group rounded-[2.5rem] overflow-hidden glass-card shadow-2xl border-white/5">
      {/* Dynamic Glow based on Attention */}
      <div className={`absolute inset-0 transition-opacity duration-1000 ${
        metrics?.attention === 'high' ? 'opacity-30' : 'opacity-0'
      } bg-gradient-to-t from-emerald-500/20 to-transparent pointer-events-none`} />

      {/* Top Controls Overlay */}
      <div className="absolute top-6 left-6 right-6 z-20 flex items-center justify-between">
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-900/60 backdrop-blur-md rounded-2xl border border-white/10 shadow-lg">
          <div className="relative flex h-3 w-3">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isActive ? 'bg-rose-500' : 'bg-slate-500'}`} />
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isActive ? 'bg-rose-500' : 'bg-slate-500'}`} />
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white/90">
            {isActive ? 'AI Focus Active' : 'Feed Paused'}
          </span>
        </div>
        
        <button
          onClick={() => setIsActive(!isActive)}
          className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-2xl border border-white/10 transition-all shadow-xl group-hover:scale-105 active:scale-95"
        >
          {isActive ? <CameraOff className="w-5 h-5" /> : <Camera className="w-5 h-5" />}
        </button>
      </div>

      {/* Main Feed Section */}
      <div className="aspect-video bg-slate-950 flex items-center justify-center relative">
        <AnimatePresence mode="wait">
          {isActive ? (
            <motion.div
              key="active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full relative"
            >
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-cover scale-[1.02]"
                videoConstraints={{
                  width: 1280,
                  height: 720,
                  facingMode: "user"
                }}
              />
              {/* Scanning Effect Overlay */}
              <motion.div 
                animate={{ top: ['0%', '100%', '0%'] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-[2px] bg-sky-400/30 blur-sm pointer-events-none z-10"
              />
              <div className="absolute inset-0 pointer-events-none border-[32px] border-transparent p-4">
                <div className="w-full h-full border border-white/5 rounded-2xl" />
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="inactive"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/10">
                <CameraOff className="w-10 h-10 text-slate-500" />
              </div>
              <p className="text-slate-400 font-semibold text-lg">Input Stream Offline</p>
              <p className="text-slate-600 text-sm mt-1">Enable camera to restart analysis</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* HUD Elements */}
        {isActive && (
          <div className="absolute inset-x-8 bottom-8 z-20 flex justify-between items-end pointer-events-none">
            <div className="space-y-1">
              <div className="text-[10px] text-sky-400 font-black uppercase tracking-widest opacity-60">Session Identity</div>
              <div className="text-white/80 font-mono text-xs">TRK-2940-X92</div>
            </div>
            <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-xl">
               <ScanLine className="w-5 h-5 text-sky-400 animate-pulse" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebcamFeed;
