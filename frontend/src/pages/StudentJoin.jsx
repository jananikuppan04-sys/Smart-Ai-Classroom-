import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { supabase } from '../services/supabase';
import { LogOut, Video, ArrowRight, Hash } from 'lucide-react';
import { motion } from 'framer-motion';

const StudentJoin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sessionId, setSessionId] = useState('');
  
  const handleJoin = (e) => {
    e.preventDefault();
    if (sessionId.trim().length > 0) {
      // Redirect to the actual session
      navigate('/student/session', { state: { sessionId: sessionId.trim() } });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 font-sans relative overflow-hidden transition-colors duration-300">
      {/* Background Orbs */}
      <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      {/* Header */}
      <header className="absolute top-0 w-full z-50 p-6 flex justify-between items-center bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-white/5 transition-colors duration-300">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center shadow-md dark:brand-glow">
            <Video className="w-4 h-4 text-white" />
          </div>
          <span className="text-slate-900 dark:text-white font-black tracking-tight flex items-center gap-2">
            SmartClass <span className="text-indigo-600 dark:text-indigo-400">Portal</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-transparent flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm">
              {user.user_metadata?.full_name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{user.user_metadata?.full_name || 'Student'}</span>
          </div>
          <button 
            onClick={() => supabase.auth.signOut()}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-600 dark:text-rose-400 hover:text-rose-500 dark:hover:text-rose-300 transition-colors bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 px-4 py-2 rounded-lg border border-rose-100 dark:border-transparent"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-6 relative z-10 pt-24">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg bg-white/90 dark:bg-slate-900/40 backdrop-blur-xl p-10 md:p-14 rounded-[2.5rem] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden relative transition-colors duration-300"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 dark:from-indigo-500/5 to-transparent pointer-events-none" />
          
          <div className="text-center mb-10 relative z-10">
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter mb-3">Join a Session</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Enter the code provided by your instructor to establish your telemetry link.</p>
          </div>

          <form onSubmit={handleJoin} className="relative z-10 space-y-6">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 ml-2 flex items-center gap-2">
                <Hash className="w-3 h-3" /> Session Key
              </label>
              <input 
                type="text" 
                required
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                placeholder="e.g. sess_xyz123"
                className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-indigo-500/30 rounded-2xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-mono font-bold text-lg text-center tracking-widest shadow-sm dark:shadow-inner"
              />
            </div>
            
            <button 
              type="submit" 
              className="w-full py-4 bg-indigo-600 dark:bg-white hover:bg-indigo-500 dark:hover:bg-slate-200 text-white dark:text-slate-950 font-black rounded-2xl shadow-xl shadow-indigo-600/20 dark:shadow-white/5 flex items-center justify-center gap-3 transition-all active:scale-[0.98] mt-4"
            >
              Connect to Classroom
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      </main>
    </div>
  );
};

export default StudentJoin;
