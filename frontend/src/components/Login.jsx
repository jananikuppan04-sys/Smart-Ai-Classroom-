import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { LogIn, UserPlus, AlertCircle, Loader2, Brain, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const Login = ({ onAuthSuccess, onStudentClick }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mode, setMode] = useState('login');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuthSuccess(data.user);
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          setError("Signup successful! Please check your email for verification.");
          setMode('login');
        }
      }
    } catch (err) {
      console.error('Auth error:', err);
      if (err.message === 'Invalid login credentials') {
        setError('Invalid email or password. Did you sign up first?');
      } else if (err.message.includes('Email not confirmed')) {
        setError('Please check your email and confirm your account before logging in.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent px-4 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="blob left-[-10%] top-[-10%] animate-pulse-slow opacity-30" />
      <div className="blob right-[-10%] bottom-[-10%] animate-pulse-slow opacity-20" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 20, stiffness: 100 }}
        className="w-full max-w-md p-10 glass-card rounded-[2.5rem] relative overflow-hidden shadow-brand-glow/10"
      >
        <div className="absolute -right-12 -top-12 w-48 h-48 bg-brand/10 blur-[80px] -z-10 rounded-full" />
        
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-brand/10 rounded-2xl mb-6 border border-brand/20 brand-glow">
            <Brain className="w-10 h-10 text-brand" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-2 flex items-center justify-center gap-2">
            SmartClass <Sparkles className="w-6 h-6 text-indigo-400" />
          </h1>
          <p className="text-slate-400 font-medium uppercase tracking-[0.2em] text-[10px]">AI Monitoring Terminal</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 px-1">Identity (Email)</label>
            <input 
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand/50 transition-all font-medium"
              placeholder="teacher@school.ai"
            />
          </div>

          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-slate-500 mb-3 px-1">Access Phrase</label>
            <input 
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand/50 transition-all font-medium"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-300 text-xs font-medium leading-relaxed"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-brand hover:bg-brand-light text-white font-black rounded-2xl shadow-xl shadow-brand/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-xs"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : mode === 'login' ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            {mode === 'login' ? 'Establish Link' : 'Initialize Profile'}
          </button>
        </form>

        <div className="mt-8 text-center pt-8 border-t border-white/5 space-y-4">
          <button
            type="button"
            onClick={onStudentClick}
            className="w-full py-4 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 font-black rounded-2xl border border-indigo-500/20 flex items-center justify-center gap-2 transition-all uppercase tracking-widest text-[10px]"
          >
            Join as Student
          </button>
          <button
            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
            className="text-slate-500 hover:text-brand transition-colors text-xs font-bold uppercase tracking-widest block w-full"
          >
            {mode === 'login' ? "New Operator? Request Access" : "Existing Operator? Log In"}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
