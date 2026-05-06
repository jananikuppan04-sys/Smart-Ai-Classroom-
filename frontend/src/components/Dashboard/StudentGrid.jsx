import React from 'react';
import { User, Activity, AlertTriangle, Coffee, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StatusBadge = ({ status }) => {
  const config = {
    Focused: { color: 'text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20', icon: Activity },
    Distracted: { color: 'text-rose-500 dark:text-rose-400 bg-rose-500/10 border-rose-500/20', icon: AlertTriangle },
    Drowsy: { color: 'text-amber-500 dark:text-amber-400 bg-amber-500/10 border-amber-500/20', icon: Coffee },
    Confused: { color: 'text-indigo-500 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20', icon: BrainCircuit },
  };

  const item = config[status] || { color: 'text-slate-500 dark:text-slate-400 bg-slate-500/10 border-slate-500/20', icon: User };
  const Icon = item.icon;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border ${item.color}`}>
      <Icon className="w-3 h-3" />
      <span className="text-[10px] font-black uppercase tracking-widest">{status || "Unknown"}</span>
    </div>
  );
};

const StudentCard = ({ studentId, data }) => {
  const score = Math.round((data.engagement_score || 0) * 100);
  const displayName = studentId.charAt(0).toUpperCase() + studentId.slice(1).toLowerCase();
  
  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ scale: 1.01 }}
      className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200/50 dark:border-white/5 shadow-sm hover:shadow-xl dark:hover:shadow-none hover:border-indigo-500/30 p-4 rounded-[1.5rem] relative group transition-all duration-300 flex items-center justify-between gap-4 sm:gap-8"
    >
      {/* 1. Student Identity & Emotion */}
      <div className="flex items-center gap-4 flex-[2] min-w-0">
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 bg-gradient-to-br from-slate-100 to-white dark:from-slate-800 dark:to-slate-700/50 rounded-xl flex items-center justify-center font-black text-slate-600 dark:text-indigo-400 text-lg border border-slate-200 dark:border-white/5 shadow-inner">
            {studentId.substring(0, 1).toUpperCase()}
          </div>
          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 shadow-md ${
            data.status === 'Focused' ? 'bg-emerald-500' : 
            data.status === 'Drowsy' ? 'bg-amber-500' : 'bg-rose-500'
          }`} />
        </div>
        
        <div className="min-w-0">
          <h4 className="text-slate-900 dark:text-white font-black text-base tracking-tight truncate leading-none mb-1.5 transition-colors group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
            {displayName}
          </h4>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
              {data.emotion || "Scanning"}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Engagement Score (Horizontal variant) */}
      <div className="hidden sm:flex flex-col items-center px-8 border-x border-slate-200/50 dark:border-white/5 min-w-[120px]">
        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1 text-center">Engagement</p>
        <div className="flex items-baseline gap-1">
          <span className={`text-2xl font-black tracking-tighter ${score < 40 ? 'text-rose-500' : 'text-emerald-500'}`}>{score}</span>
          <span className="text-xs font-bold text-slate-400">%</span>
        </div>
      </div>

      {/* 3. AI Status Indicators */}
      <div className="flex items-center gap-4 sm:gap-10 flex-shrink-0">
        <div className="hidden lg:block text-right">
           <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">AI Stability</p>
           <p className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tighter">
             {(data.emotion_confidence * 100).toFixed(0)}% Match
           </p>
        </div>
        <div className="flex items-center">
          <StatusBadge status={data.status} />
        </div>
      </div>
    </motion.div>
  );
};

const StudentGrid = ({ students, stats }) => {
  const studentEntries = Object.entries(students || {});
  
  return (
    <div className="space-y-6 w-full">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-slate-900/40 p-4 rounded-2xl flex flex-col justify-center border-t-2 border-t-emerald-500 border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300">
          <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest">Focused</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats?.pct_focused || 0}%</span>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-4 rounded-2xl flex flex-col justify-center border-t-2 border-t-rose-500 border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300">
          <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest">Distracted</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats?.pct_distracted || 0}%</span>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-4 rounded-2xl flex flex-col justify-center border-t-2 border-t-amber-500 border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300">
          <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest">Drowsy</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{stats?.pct_drowsy || 0}%</span>
        </div>
        <div className="bg-white dark:bg-slate-900/40 p-4 rounded-2xl flex flex-col justify-center border-t-2 border-t-sky-500 border border-slate-200 dark:border-white/10 shadow-sm dark:shadow-none transition-colors duration-300">
          <span className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest">Class Avg</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white">{Math.round((stats?.avg_score || 0) * 100)} Avg</span>
        </div>
      </div>

      {studentEntries.length === 0 ? (
        <div className="w-full h-48 border border-dashed border-slate-300 dark:border-white/10 rounded-[2rem] flex flex-col items-center justify-center text-slate-500 transition-colors duration-300">
          <User className="w-8 h-8 mb-3 opacity-50" />
          <p className="text-xs font-bold uppercase tracking-widest">Waiting for students</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <AnimatePresence>
            {studentEntries.map(([id, data]) => (
              <StudentCard key={id} studentId={id} data={data} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default StudentGrid;
