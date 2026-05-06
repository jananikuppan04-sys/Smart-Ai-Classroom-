import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabase';
import { 
  LogOut, LayoutDashboard, Brain, MessageSquare, Menu, X, 
  Bell, ChevronRight, Settings, Command, Sparkles, Filter 
} from 'lucide-react';
import PresentationCoach from '../components/dashboard/PresentationCoach';
import MetricsGrid from '../components/dashboard/MetricsGrid';
import EngagementCharts from '../components/dashboard/EngagementCharts';
import StudentGrid from '../components/dashboard/StudentGrid';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../auth/AuthContext';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState('Self-Mode'); // 'Self-Mode' | 'Class-Mode'
  const [metrics, setMetrics] = useState(null);
  const [classStats, setClassStats] = useState(null);
  const [classStudents, setClassStudents] = useState({});
  const [history, setHistory] = useState([]);
  const [emotionDist, setEmotionDist] = useState([
    { name: 'Focused', value: 45 },
    { name: 'Curious', value: 25 },
    { name: 'Confused', value: 15 },
    { name: 'Bored', value: 15 },
  ]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [socket, setSocket] = useState(null);
  const [sessionId] = useState(`sess_${Math.random().toString(36).substr(2, 9)}`);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

    useEffect(() => {
      let isSubscribed = true;
      const wsUrl = viewMode === 'Class-Mode' 
        ? `ws://localhost:8000/ws/teacher/${sessionId}`
        : `ws://localhost:8000/ws/engagement/${user.id}`;
        
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        if (isSubscribed) console.log(`✅ AI Link Established (${viewMode})`);
      };

      ws.onmessage = (event) => {
        if (!isSubscribed) return;
        try {
          const message = JSON.parse(event.data);
          if (viewMode === 'Self-Mode' && message.type === 'metrics') {
            setMetrics(message.data);
            setHistory(prev => [...prev, { 
              time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
              score: Math.round(message.data.engagement_score * 100) 
            }].slice(-30));
          } else if (viewMode === 'Class-Mode' && message.type === 'class_metrics') {
            setClassStats(message.stats);
            setClassStudents(message.students);
            
            // Dummy historical logic for class
            if (message.stats && message.stats.avg_score >= 0) {
              setHistory(prev => [...prev, { 
                time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }), 
                score: Math.round(message.stats.avg_score * 100) 
              }].slice(-30));
            }
          }
        } catch (e) {
          console.error("Malformed message:", e);
        }
      };

      ws.onclose = () => {
        if (isSubscribed) console.log('❌ AI Link Disconnected');
      };

      setSocket(ws);
      return () => {
        isSubscribed = false;
        ws.close();
      };
    }, [user.id, viewMode, sessionId]);

  const sendFrame = useCallback((blob) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(blob);
    }
  }, [socket]);

  const sendFeedback = (type) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ type: 'feedback', session_id: sessionId, feedback_type: type }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex overflow-hidden font-sans transition-colors duration-300">
      <div className="hidden dark:block blob left-[-10%] top-[-10%] animate-pulse-slow" />
      <div className="hidden dark:block blob right-[-10%] bottom-[-10%] animate-pulse-slow opacity-50" />

      {/* Premium Sidebar */}
      <AnimatePresence mode="wait">
        {sidebarOpen && (
          <motion.aside 
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
            className="fixed lg:relative z-50 w-72 h-screen bg-white/90 dark:bg-slate-900/60 backdrop-blur-2xl border-r border-slate-200 dark:border-white/5 flex flex-col p-8 transition-colors duration-300 shadow-2xl dark:shadow-none"
          >
            <div className="flex items-center gap-4 mb-12 px-2">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg dark:brand-glow">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight block">SmartClass</span>
                <span className="text-[10px] text-indigo-600 dark:text-sky-400 font-bold uppercase tracking-widest leading-none">AI Monitoring</span>
              </div>
            </div>

            <nav className="flex-1 space-y-2">
              <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mb-4 px-2">Workspace</div>
              <button className="w-full flex items-center justify-between group px-4 py-3.5 bg-indigo-50 dark:bg-sky-500/10 text-indigo-700 dark:text-white rounded-2xl border border-indigo-100 dark:border-sky-500/20 shadow-sm dark:shadow-lg dark:shadow-sky-500/5 transition-all">
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="w-5 h-5 text-indigo-600 dark:text-sky-400" />
                  <span className="font-semibold text-sm">Live Focus</span>
                </div>
                <ChevronRight className="w-4 h-4 text-indigo-400 dark:text-sky-400/50" />
              </button>
              {viewMode !== 'Self-Mode' && (
                <>
                  <button className="w-full flex items-center gap-3 px-4 py-3.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 rounded-2xl transition-all group">
                    <MessageSquare className="w-5 h-5 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                    <span className="font-semibold text-sm">Session Logs</span>
                  </button>
                  <button className="w-full flex items-center gap-3 px-4 py-3.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 rounded-2xl transition-all group">
                    <Settings className="w-5 h-5 group-hover:text-purple-600 dark:group-hover:text-purple-400" />
                    <span className="font-semibold text-sm">AI Config</span>
                  </button>
                </>
              )}
            </nav>

            <div className="mt-auto pt-8 border-t border-slate-200 dark:border-white/5 space-y-6">
              <div className="flex items-center gap-4 p-3 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer group">
                <div className="w-10 h-10 rounded-xl bg-slate-900 dark:bg-gradient-to-tr dark:from-slate-700 dark:to-slate-600 flex items-center justify-center font-bold text-white shadow-sm dark:shadow-lg">
                  {user.email?.[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-black text-slate-900 dark:text-white truncate uppercase tracking-tighter">{user.email?.split('@')[0]}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">Standard Account</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3.5 text-rose-500 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-400/10 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all border border-transparent hover:border-rose-100 dark:hover:border-rose-400/20"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Experience */}
      <main className="flex-1 h-screen overflow-y-auto relative scroll-smooth bg-slate-50/50 dark:bg-slate-950/20 transition-colors duration-300">
        <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/20 backdrop-blur-md border-b border-slate-200 dark:border-white/5 px-8 py-6 flex items-center justify-between transition-colors duration-300">
          <div className="flex items-center gap-6">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2.5 hover:bg-slate-100 dark:hover:bg-white/5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 lg:hidden transition-colors">
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter flex items-center gap-2">
                Live Monitoring <Sparkles className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <div className={`w-1.5 h-1.5 rounded-full ${metrics ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'} shadow-sm dark:shadow-lg dark:shadow-emerald-500/20`} />
                <span className={`text-[10px] font-bold uppercase tracking-widest ${metrics ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`}>
                  {metrics ? `AI Link: ${metrics.status}` : 'Waiting for AI Link...'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1 p-1 bg-slate-100 dark:bg-white/5 rounded-xl border border-slate-200 dark:border-white/5">
              <button onClick={() => setViewMode('Self-Mode')} className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg transition-colors ${viewMode === 'Self-Mode' ? 'bg-white dark:bg-white/10 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}>Self-Mode</button>
              <button onClick={() => setViewMode('Class-Mode')} className={`px-3 py-1.5 text-[10px] font-black uppercase rounded-lg transition-colors ${viewMode === 'Class-Mode' ? 'bg-indigo-500 text-white shadow-sm' : 'text-slate-500 dark:text-slate-500 hover:text-slate-800 dark:hover:text-white'}`}>Class-Mode</button>
            </div>
            <button className="p-3 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 transition-all relative shadow-sm dark:shadow-none">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white dark:border-slate-900" />
            </button>
          </div>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 lg:p-12 max-w-[1600px] mx-auto space-y-12"
        >
          {viewMode === 'Class-Mode' && (
            <div className="mb-4 flex items-center justify-between bg-white dark:bg-indigo-500/5 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-500/30 shadow-sm dark:shadow-none transition-colors duration-300">
              <div className="flex items-center gap-3">
                <Command className="text-indigo-500 dark:text-indigo-400 w-5 h-5"/>
                <span className="text-slate-900 dark:text-white font-bold text-sm tracking-tight">Active Class Session</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase font-bold tracking-widest">Share this ID with students:</span>
                <span className="px-4 py-2 bg-indigo-500 dark:bg-indigo-500/80 text-white rounded-lg font-mono font-black tracking-widest text-lg shadow-md">{sessionId}</span>
              </div>
            </div>
          )}

          {/* Top Metrics Grid */}
          <MetricsGrid metrics={metrics} mode={viewMode} classStats={classStats} />

          {/* Main Focus Area */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
            <div className="xl:col-span-8 space-y-10">
              {viewMode === 'Self-Mode' ? (
                <PresentationCoach onFrame={sendFrame} metrics={metrics} onRecordingComplete={() => { console.log('Timeline Ready'); }} />
              ) : (
                <StudentGrid students={classStudents} stats={classStats} />
              )}
              
              {viewMode !== 'Self-Mode' && (
                <div className="bg-white dark:bg-slate-900/40 p-10 rounded-[2.5rem] border border-slate-200 dark:border-white/5 relative overflow-hidden group shadow-sm dark:shadow-xl transition-colors duration-300">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] -z-10" />
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
                      <Command className="w-6 h-6 text-indigo-500 dark:text-indigo-400" /> System Control
                    </h3>
                    <div className="flex gap-2">
                      <button className="p-2 border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/5 rounded-lg text-slate-500 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors">
                        <Filter className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Understood', color: 'emerald', icon: '✨' },
                      { label: 'Too Fast', color: 'rose', icon: '⚡' },
                      { label: 'Confused', color: 'amber', icon: '🤔' },
                      { label: 'Re-explain', color: 'indigo', icon: '🔄' }
                    ].map((btn) => (
                      <button 
                        key={btn.label}
                        onClick={() => sendFeedback(btn.label)} 
                        className={`group flex items-center justify-between p-4 bg-${btn.color}-50 dark:bg-${btn.color}-500/5 hover:bg-${btn.color}-100 dark:hover:bg-${btn.color}-500/10 border border-${btn.color}-100 dark:border-${btn.color}-500/10 hover:border-${btn.color}-200 dark:hover:border-${btn.color}-500/30 rounded-2xl transition-all active:scale-95 shadow-sm dark:shadow-none`}
                      >
                        <span className={`text-[10px] font-black uppercase tracking-widest text-${btn.color}-600 dark:text-${btn.color}-400 group-hover:text-${btn.color}-700 dark:group-hover:text-${btn.color}-300`}>{btn.label}</span>
                        <span className="text-lg">{btn.icon}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Stats */}
            <div className="xl:col-span-4 space-y-10">
              {/* AI Insight Card (Context Aware) */}
              <div className="bg-indigo-50 dark:bg-indigo-500/5 p-8 rounded-[2.5rem] border border-indigo-100 dark:border-indigo-500/20 relative overflow-hidden shadow-sm dark:shadow-none transition-colors duration-300">
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-indigo-500/10 dark:bg-indigo-500/20 blur-[80px] -z-10 rounded-full" />
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-md dark:shadow-lg dark:shadow-indigo-500/20">
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-slate-900 dark:text-white font-black tracking-tight leading-none uppercase text-xs">
                      {viewMode === 'Self-Mode' ? 'Live Feedback Panel' : 'AI Insight Engine'}
                    </h3>
                    <p className="text-indigo-600 dark:text-indigo-400/80 text-[10px] font-bold uppercase tracking-widest mt-1">Active Processing</p>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {viewMode === 'Self-Mode' ? (
                    <>
                      {metrics?.attention === 'low' ? (
                        <div className="flex gap-4 p-4 bg-rose-50 dark:bg-rose-500/10 rounded-2xl border border-rose-100 dark:border-rose-500/20 shadow-sm dark:shadow-none">
                          <p className="text-sm font-medium text-rose-700 dark:text-rose-200 leading-relaxed">⚠️ Eye contact dropping. Look directly at the camera.</p>
                        </div>
                      ) : (
                        <div className="flex gap-4 p-4 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl border border-emerald-100 dark:border-emerald-500/20 shadow-sm dark:shadow-none">
                          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-200 leading-relaxed">✅ Stable delivery and eye contact.</p>
                        </div>
                      )}
                      {metrics?.engagement_score < 0.4 ? (
                        <div className="flex gap-4 p-4 bg-amber-50 dark:bg-amber-500/10 rounded-2xl border border-amber-100 dark:border-amber-500/20 shadow-sm dark:shadow-none">
                          <p className="text-sm font-medium text-amber-700 dark:text-amber-200 leading-relaxed">📉 Low engagement detected. Increase your energy and vocal dynamics.</p>
                        </div>
                      ) : null}
                    </>
                  ) : (
                    <>
                      {classStats?.avg_score < 0.3 ? (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 p-4 bg-rose-50 dark:bg-rose-500/10 rounded-2xl border border-rose-100 dark:border-rose-500/20 shadow-sm dark:shadow-none">
                          <p className="text-sm font-medium text-rose-700 dark:text-rose-200 leading-relaxed">Critical engagement drop detected. We suggest an immediate interactive Q&A.</p>
                        </motion.div>
                      ) : (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 p-4 bg-white dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5 leading-relaxed shadow-sm dark:shadow-none">
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Overall stability is optimal. Current pace matches the collective attention trend.</p>
                        </motion.div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Status Update List */}
              {viewMode !== 'Self-Mode' && (
                <div className="bg-white dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-none transition-colors duration-300">
                  <h3 className="text-slate-900 dark:text-white text-xs font-black uppercase tracking-widest mb-6">Live Stream Events</h3>
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center gap-4 group cursor-default">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 group-hover:bg-indigo-500 dark:group-hover:bg-sky-400 transition-colors" />
                        <div className="flex-1">
                          <div className="h-2 w-24 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                             <div className="h-full bg-slate-300 dark:bg-slate-700 w-1/2" />
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-600">0.0{i}s</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <EngagementCharts history={history} emotions={emotionDist} mode={viewMode} />
        </motion.div>
      </main>
    </div>
  );
};

export default TeacherDashboard;
