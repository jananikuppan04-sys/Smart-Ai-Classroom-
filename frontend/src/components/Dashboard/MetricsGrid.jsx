import React from 'react';
import { Target, Smile, Eye, ArrowUpRight, Activity } from 'lucide-react';
import { motion } from 'framer-motion';

const MetricCard = ({ title, value, icon: Icon, color, percentage, detail, confidence }) => (
  <motion.div 
    whileHover={{ y: -5, scale: 1.02 }}
    className="bg-white dark:bg-slate-900/40 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-2xl glass-card-hover p-6 rounded-3xl relative overflow-hidden group transition-colors duration-300"
  >
    <div className={`absolute -right-4 -top-4 w-24 h-24 bg-${color}-500/10 dark:bg-${color}-500/20 blur-3xl group-hover:bg-${color}-500/30 transition-all duration-700`} />
    <div className={`absolute -left-10 -bottom-10 w-32 h-32 bg-${color}-500/5 dark:bg-${color}-500/10 blur-[80px] group-hover:bg-${color}-500/20 transition-all duration-1000`} />
    
    <div className="flex items-start justify-between relative z-10">
      <div className={`p-4 rounded-2xl bg-${color}-50 dark:bg-${color}-500/10 border border-${color}-100 dark:border-${color}-500/20 shadow-sm dark:shadow-inner`}>
        <Icon className={`w-7 h-7 text-${color}-500 dark:text-${color}-400`} />
      </div>
      <div className="flex flex-col items-end">
        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-xs font-bold bg-emerald-50 dark:bg-emerald-400/10 px-2 py-1 rounded-full border border-emerald-100 dark:border-emerald-400/20">
          <ArrowUpRight className="w-3 h-3" />
          {detail}
        </span>
      </div>
    </div>

    <div className="mt-8 relative z-10">
      <h3 className="text-slate-500 dark:text-slate-400 text-sm font-semibold tracking-wide uppercase mb-1">{title}</h3>
      <div className="flex items-baseline gap-2">
        <p className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight capitalize">{value}</p>
        {confidence !== undefined && (
          <span className="text-slate-400 dark:text-slate-500 text-xs font-bold italic">({Math.round(confidence * 100)}% Conf)</span>
        )}
      </div>
    </div>

    {percentage !== undefined && (
      <div className="mt-6">
        <div className="flex justify-between text-xs text-slate-500 mb-2 font-medium">
          <span>AI Stability</span>
          <span>{percentage}%</span>
        </div>
        <div className="h-2 w-full bg-slate-100 dark:bg-slate-800/80 rounded-full overflow-hidden border border-slate-200 dark:border-white/5 relative">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            className={`h-full bg-gradient-to-r from-${color}-500 via-${color}-400 to-${color}-500 shadow-lg dark:shadow-glow relative z-10`}
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.3),transparent)] animate-shimmer" />
          </motion.div>
        </div>
      </div>
    )}
  </motion.div>
);

const MetricsGrid = ({ metrics, mode, classStats }) => {
  const { 
    engagement_score = 0, 
    emotion = '...', 
    emotion_confidence = 0, 
    attention = '...',
    orientation = { pitch: 0, yaw: 0, roll: 0 }
  } = metrics || {};
  
  const scorePct = Math.round((mode === 'Self-Mode' ? engagement_score : (classStats?.avg_score || 0)) * 100);
  
  if (mode === 'Self-Mode') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <MetricCard 
          title="Engagement Score" 
          value={scorePct} 
          icon={Target} 
          color="sky"
          percentage={scorePct}
          detail="Combined Metric"
        />
        <MetricCard 
          title="Attention Stability" 
          value={attention === 'high' ? 'Stable' : attention === 'medium' ? 'Wandering' : 'Low'} 
          icon={Eye} 
          color={attention === 'high' ? 'emerald' : attention === 'low' ? 'rose' : 'amber'}
          detail="Head Pose tracked"
        />
        <MetricCard 
          title="Energy Level" 
          value={emotion === 'happy' || emotion === 'surprised' ? 'High' : emotion === 'sad' || emotion === 'neutral' ? 'Low' : 'Medium'} 
          icon={Activity} 
          color={emotion === 'happy' ? 'emerald' : 'amber'}
          detail="CNN Emotion"
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <MetricCard 
        title="Engagement Index" 
        value={scorePct} 
        icon={Target} 
        color="sky"
        percentage={scorePct}
        detail="Mathematical"
      />
      <MetricCard 
        title="CNN Emotion" 
        value={emotion || 'neutral'} 
        icon={Smile} 
        color="indigo"
        confidence={emotion_confidence}
        detail="Deep Learning"
      />
      <MetricCard 
        title="Attention Area" 
        value={attention || 'focus'} 
        icon={Activity} 
        color={attention === 'high' ? 'emerald' : attention === 'low' ? 'rose' : 'amber'}
        detail={`${orientation.yaw}° Yaw`}
      />
    </div>
  );
};

export default MetricsGrid;
