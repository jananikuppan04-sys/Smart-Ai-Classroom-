import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, ReferenceDot } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-3 rounded-xl border border-slate-200 dark:border-white/10 shadow-lg dark:shadow-2xl">
        <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">{label}</p>
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          Score: <span className="text-sky-500 dark:text-sky-400">{payload[0].value}%</span>
        </p>
      </div>
    );
  }
  return null;
};

const EngagementCharts = ({ history, emotions, mode }) => {
  const COLORS = ['#0ea5e9', '#818cf8', '#f472b6', '#22d3ee', '#fbbf24'];

  return (
    <div className={`grid grid-cols-1 ${mode === 'Self-Mode' ? '' : 'lg:grid-cols-2'} gap-8 min-h-[400px]`}>
      {/* Engagement Trend */}
      <div className={`bg-white dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-4xl border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-2xl overflow-hidden relative group min-h-[450px] transition-all duration-500 ${mode === 'Self-Mode' ? 'dark:shadow-[0_0_50px_-12px_rgba(99,102,241,0.15)]' : ''}`}>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-slate-900 dark:text-white text-lg font-bold tracking-tight">
              {mode === 'Self-Mode' ? 'Performance Timeline' : 'Timeline Analytics'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
              {mode === 'Self-Mode' ? 'Review engagement peaks and drops' : 'Real-time engagement variance'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Peaks</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Drops</span>
              </div>
            </div>
            <div className="p-2.5 bg-sky-50 dark:bg-sky-500/10 rounded-xl border border-sky-100 dark:border-transparent">
               <div className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
            </div>
          </div>
        </div>

        <div className="h-[350px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.3} className="dark:stroke-slate-700" vertical={false} />
              <XAxis 
                dataKey="time" 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#64748b" 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                dx={-10}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="score" 
                stroke="#0ea5e9" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorScore)" 
                animationDuration={1500}
                isAnimationActive={true}
              />
              
              {/* Highlight Peaks and Drops */}
              {history.map((entry, index) => {
                const isPeak = entry.score > 85;
                const isDrop = entry.score < 30;
                if (isPeak || isDrop) {
                  return (
                    <ReferenceDot 
                      key={index}
                      x={entry.time} 
                      y={entry.score} 
                      r={isPeak ? 6 : 4} 
                      fill={isPeak ? '#10b981' : '#f43f5e'} 
                      stroke="white" 
                      strokeWidth={2}
                    />
                  );
                }
                return null;
              })}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Emotion Distribution */}
      {mode !== 'Self-Mode' && (
        <div className="bg-white dark:bg-slate-900/40 backdrop-blur-xl p-8 rounded-4xl border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-2xl relative group transition-colors duration-300">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-slate-900 dark:text-white text-lg font-bold tracking-tight">Sentiment Mix</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">Aggregated emotional states</p>
            </div>
          </div>

          <div className="h-[280px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={emotions}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {emotions.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Legend Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center mt-4">
                <span className="text-2xl font-black text-slate-900 dark:text-white block">AI</span>
                <span className="text-[9px] uppercase tracking-widest text-slate-500 dark:text-slate-400 font-bold">Inference</span>
              </div>
            </div>
          </div>
          
          {/* Simple Legend */}
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {emotions.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tighter">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EngagementCharts;
