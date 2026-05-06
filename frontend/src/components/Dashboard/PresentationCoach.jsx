import React, { useRef, useEffect, useState } from 'react';
import { Camera, CameraOff, Monitor, Video, Square, Download, Share2, StopCircle, RefreshCw, AlertCircle, Cast, CastIcon, MonitorOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const PresentationCoach = ({ onFrame, metrics, onRecordingComplete }) => {
  const [streamState, setStreamState] = useState('idle'); // idle | preview | recording | finished
  const [recordedBlobUrl, setRecordedBlobUrl] = useState(null);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const [coachingAlert, setCoachingAlert] = useState(null);
  
  const camVideoRef = useRef(null);
  const screenVideoRef = useRef(null);
  const compositeCanvasRef = useRef(null);
  const containerRef = useRef(null);
  
  const cameraStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const animationFrameRef = useRef(null);
  const telemetryIntervalRef = useRef(null);
  
  const cameraEnabledRef = useRef(true);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [isScreenShared, setIsScreenShared] = useState(false);

  const toggleCamera = () => {
    const newState = !isCameraActive;
    setIsCameraActive(newState);
    cameraEnabledRef.current = newState;
    
    // Disable/Enable the physical video track
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getVideoTracks().forEach(track => {
        track.enabled = newState;
      });
    }
  };

  const toggleScreenShare = async () => {
    if (isScreenShared) {
      // Stop
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach(t => t.stop());
        screenStreamRef.current = null;
      }
      setIsScreenShared(false);
    } else {
      // Start
      try {
        const scrStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
        screenStreamRef.current = scrStream;
        
        // Listen for native browser "Stop sharing" button
        scrStream.getVideoTracks()[0].onended = () => {
          setIsScreenShared(false);
          screenStreamRef.current = null;
        };

        if (screenVideoRef.current) {
          screenVideoRef.current.srcObject = scrStream;
        }
        setIsScreenShared(true);
      } catch (err) {
        console.warn("Screen share cancelled", err);
      }
    }
  };

  // Analyze metrics to trigger coaching alerts
  useEffect(() => {
    if (streamState !== 'recording') {
      setCoachingAlert(null);
      return;
    }
    
    if (metrics) {
      if (metrics.attention === 'low') {
        setCoachingAlert("Look at the camera");
      } else if (metrics.engagement_score < 0.4) {
        setCoachingAlert("Increase your energy");
      } else if (metrics.emotion === 'confused' || metrics.emotion === 'low energy') {
        setCoachingAlert("Try a more confident tone");
      } else {
        setCoachingAlert(null);
      }
    }
  }, [metrics, streamState]);

  const cleanupStreams = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach(t => t.stop());
      cameraStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(t => t.stop());
      screenStreamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (telemetryIntervalRef.current) {
      clearInterval(telemetryIntervalRef.current);
    }
  };

  useEffect(() => {
    return cleanupStreams;
  }, []);

  const initializeStreams = async () => {
    try {
      // 1. Get Camera ONLY initially
      const camStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720 }, audio: true 
      });
      cameraStreamRef.current = camStream;

      setStreamState('preview');
      startCompositing();
      startTelemetryLoop(camStream);
      
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const startTelemetryLoop = (camStream) => {
    // Hidden video for extracting low-res frames for AI
    const rawVideo = document.createElement('video');
    rawVideo.srcObject = camStream;
    rawVideo.play();
    
    const analysisCanvas = document.createElement('canvas');
    analysisCanvas.width = 320;
    analysisCanvas.height = 240;
    const ctx = analysisCanvas.getContext('2d');

    telemetryIntervalRef.current = setInterval(() => {
      if (rawVideo.readyState >= 2 && cameraEnabledRef.current) {
        ctx.drawImage(rawVideo, 0, 0, 320, 240);
        analysisCanvas.toBlob(blob => {
          if (blob) onFrame(blob);
        }, 'image/jpeg', 0.6);
      }
    }, 1000);
  };

  const startCompositing = () => {
    const canvas = compositeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Create hidden videos to route frames to the raw Canvas (for recording)
    const camV = document.createElement('video');
    camV.srcObject = cameraStreamRef.current;
    camV.muted = true;
    camV.play();

    const drawFrame = () => {
      // Background: Camera Full Size
      if (camV && camV.readyState >= 2) {
        ctx.drawImage(camV, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // PiP: Screen Share (Fixed bottom-right for the recording specifically)
      const currentScreenStream = screenStreamRef.current;
      if (currentScreenStream && currentScreenStream.active) {
        // We dynamically attach it if it exists
        let scrV = document.getElementById('hidden-screen-recorder-vid');
        if (!scrV) {
          scrV = document.createElement('video');
          scrV.id = 'hidden-screen-recorder-vid';
          scrV.srcObject = currentScreenStream;
          scrV.muted = true;
          scrV.play();
        } else if (scrV.srcObject !== currentScreenStream) {
          scrV.srcObject = currentScreenStream;
          scrV.play();
        }

        if (scrV.readyState >= 2) {
          const pipWidth = 320;
          const pipHeight = 180;
          const padding = 20;
          ctx.drawImage(scrV, canvas.width - pipWidth - padding, canvas.height - pipHeight - padding, pipWidth, pipHeight);
          ctx.strokeStyle = "rgba(255,255,255,0.2)";
          ctx.lineWidth = 4;
          ctx.strokeRect(canvas.width - pipWidth - padding, canvas.height - pipHeight - padding, pipWidth, pipHeight);
        }
      }

      animationFrameRef.current = requestAnimationFrame(drawFrame);
    };
    
    drawFrame();
  };

  // Callback ref to attach stream immediately on mount
  const handleCamVideoRef = (el) => {
    camVideoRef.current = el;
    if (el && cameraStreamRef.current) {
      el.srcObject = cameraStreamRef.current;
    }
  };

  // Attach srcObject to dynamically appearing PiP window
  useEffect(() => {
    if (isScreenShared && screenVideoRef.current && screenStreamRef.current) {
      screenVideoRef.current.srcObject = screenStreamRef.current;
    }
  }, [isScreenShared]);

  const startRecording = () => {
    const canvas = compositeCanvasRef.current;
    const combinedStream = canvas.captureStream(30);
    // add audio map
    if (cameraStreamRef.current && cameraStreamRef.current.getAudioTracks().length > 0) {
      combinedStream.addTrack(cameraStreamRef.current.getAudioTracks()[0]);
    }

    let options = { mimeType: 'video/webm;codecs=vp9,opus' };
    if (!MediaRecorder.isTypeSupported(options.mimeType)) {
      options = { mimeType: 'video/webm;codecs=vp8,opus' };
    }
    
    const recorder = new MediaRecorder(combinedStream, options);
    const chunks = [];
    recorder.ondataavailable = e => { if(e.data.size > 0) chunks.push(e.data) };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      setRecordedBlobUrl(URL.createObjectURL(blob));
      if (onRecordingComplete) onRecordingComplete(); // Trigger timeline render!
    };
    
    mediaRecorderRef.current = recorder;
    setRecordedChunks([]);
    recorder.start(1000);
    setStreamState('recording');
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setStreamState('finished');
    cleanupStreams();
  };

  const downloadRecording = () => {
    if (!recordedBlobUrl) return;
    const a = document.createElement('a');
    a.href = recordedBlobUrl;
    a.download = `Coaching_Session_${Date.now()}.webm`;
    a.click();
  };

  const resetFlow = () => {
    setStreamState('idle');
    setRecordedBlobUrl(null);
    setCoachingAlert(null);
    setIsScreenShared(false);
  };

  return (
    <div 
      className={`relative group rounded-[2.5rem] overflow-hidden bg-white dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/10 transition-all duration-500
      ${streamState === 'recording' ? 'shadow-[0_0_50px_-12px_rgba(244,63,94,0.3)] border-rose-500/30 dark:border-rose-500/30' : 
        isScreenShared ? 'shadow-[0_0_50px_-12px_rgba(99,102,241,0.3)] border-indigo-500/30 dark:border-indigo-500/30' : 'shadow-xl dark:shadow-2xl'}`}
    >
      {/* Hidden processing canvas strictly for generating .webm files */}
      <canvas ref={compositeCanvasRef} width={1280} height={720} className="hidden" />

      {/* Top Overlay: Recording Indicator */}
      <div className="absolute top-6 left-6 right-6 z-40 flex items-center justify-between pointer-events-none">
        <div className="flex gap-4">
          {streamState === 'recording' && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex items-center gap-3 px-4 py-2 bg-rose-500/90 backdrop-blur-md rounded-2xl border border-rose-400 shadow-lg shadow-rose-500/20 pointer-events-auto"
            >
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-white" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
              </div>
              <span className="text-[10px] uppercase tracking-[0.2em] font-black text-rose-50">
                Recording Active
              </span>
            </motion.div>
          )}
        </div>
      </div>

      {/* Primary Setup/Video Box */}
      <div ref={containerRef} className="aspect-video bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center relative transition-colors duration-300">
        <AnimatePresence mode="wait">
          
          {streamState === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center z-10">
               <div className="w-20 h-20 bg-indigo-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-indigo-500/20">
                 <Camera className="w-10 h-10 text-indigo-400" />
               </div>
               <h2 className="text-xl font-black text-slate-900 dark:text-white mb-2">Webcam Workspace</h2>
               <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 max-w-md mx-auto">Launch your primary camera feed to receive live AI delivery coaching, with optional Picture-in-Picture screen sharing.</p>
               <button 
                 onClick={initializeStreams}
                 className="px-8 py-3 bg-indigo-500 hover:bg-indigo-400 text-white rounded-full font-bold flex items-center gap-2 transition-colors mx-auto shadow-md"
               >
                 <Video className="w-4 h-4" /> Start Camera
               </button>
            </motion.div>
          )}

          {(streamState === 'preview' || streamState === 'recording') && (
            <motion.div key="video" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full relative overflow-hidden">
              
              {/* PRIMARY CAMERA BACKGROUND LAYER */}
              <video 
                ref={handleCamVideoRef} 
                autoPlay 
                playsInline
                muted={true} // local playback muted to avoid mic echo
                className="w-full h-full object-cover transition-opacity duration-300 pointer-events-none" 
                style={{ opacity: isCameraActive ? 1 : 0 }}
              />

              {!isCameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 z-0">
                  <CameraOff className="w-16 h-16 text-slate-700 mb-4" />
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Camera Disabled</span>
                </div>
              )}

              {/* FLOATING DRAGGABLE SCREEN SHARE LAYER */}
              <AnimatePresence>
                {isScreenShared && (
                  <motion.div
                    drag
                    dragConstraints={containerRef}
                    dragElastic={0.1}
                    initial={{ scale: 0, opacity: 0, x: 20, y: 20 }}
                    animate={{ scale: 1, opacity: 1, x: 0, y: 0 }}
                    exit={{ scale: 0, opacity: 0 }}
                    className="absolute bottom-24 right-6 w-72 aspect-video bg-slate-950 rounded-2xl overflow-hidden border-2 border-indigo-500/50 shadow-2xl cursor-grab active:cursor-grabbing z-20"
                    style={{ originX: 1, originY: 1 }}
                  >
                    <video 
                      ref={screenVideoRef}
                      autoPlay 
                      playsInline
                      muted={true} 
                      className="w-full h-full object-cover pointer-events-none"
                    />
                    <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded text-[8px] font-black tracking-widest text-white uppercase flex items-center gap-1">
                      <Cast className="w-3 h-3 text-indigo-400" /> Casting
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Dynamic Telemetry Box (Coaching Hint overlay) */}
              <AnimatePresence>
                {streamState === 'recording' && coachingAlert && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20, scale: 0.9 }} 
                    animate={{ opacity: 1, y: 0, scale: 1 }} 
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute top-6 left-1/2 transform -translate-x-1/2 px-6 py-3 bg-amber-500/90 backdrop-blur-xl border border-amber-400 text-white font-black uppercase text-xs tracking-widest rounded-full shadow-2xl z-30 flex items-center gap-2 pointer-events-none"
                  >
                    <AlertCircle className="w-4 h-4" /> {coachingAlert}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bottom Control Dock */}
              <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex items-center gap-2 p-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl z-30 shadow-lg dark:shadow-xl transition-colors duration-300">
                
                {/* Camera Toggle */}
                <button
                  onClick={toggleCamera}
                  className={`p-3 rounded-xl transition-colors flex items-center gap-2 ${isCameraActive ? 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10' : 'bg-rose-500/10 text-rose-500 hover:bg-rose-500/20'}`}
                  title="Toggle Camera"
                >
                  {isCameraActive ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
                </button>

                {/* Screen Share Toggle */}
                <button
                  onClick={toggleScreenShare}
                  className={`p-3 rounded-xl transition-colors flex items-center gap-2 ${isScreenShared ? 'bg-indigo-500 text-white hover:bg-indigo-400 shadow-md' : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'}`}
                  title="Toggle Screen Share"
                >
                  {isScreenShared ? <MonitorOff className="w-5 h-5" /> : <CastIcon className="w-5 h-5" />}
                </button>

                <div className="w-px h-8 bg-slate-200 dark:bg-white/10 mx-2" />

                {/* Record Toggle */}
                {streamState === 'preview' ? (
                  <button 
                    onClick={startRecording}
                    className="px-6 py-3 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-950 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 transition-colors shadow-md"
                  >
                    <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" /> Record
                  </button>
                ) : (
                  <button 
                    onClick={stopRecording}
                    className="px-6 py-3 bg-rose-500 hover:bg-rose-400 text-white rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2 transition-colors shadow-md"
                  >
                    <Square className="w-3 h-3 fill-current" /> Stop
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {streamState === 'finished' && (
            <motion.div key="finished" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-[#13131a] w-full h-full border border-slate-200 dark:border-white/5 transition-colors duration-300 z-10">
              <div className="w-16 h-16 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 border border-emerald-100 dark:border-emerald-500/20 shadow-sm dark:shadow-none">
                <Download className="w-8 h-8 text-emerald-500 dark:text-emerald-400" />
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Session Complete</h2>
              <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-sm">Your presentation has been recorded and processed. Analyze the timeline below or download the file directly.</p>
              
              <div className="flex gap-4">
                <button onClick={downloadRecording} className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white rounded-xl font-bold flex gap-2 shadow-md">
                  <Download className="w-5 h-5"/> Download .webm
                </button>
                <button onClick={resetFlow} className="px-6 py-3 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-transparent rounded-xl font-bold flex gap-2 transition-colors shadow-sm dark:shadow-none">
                  <RefreshCw className="w-5 h-5"/> New Session
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default PresentationCoach;
