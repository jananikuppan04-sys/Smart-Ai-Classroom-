import React, { useState, useRef } from 'react';
import { supabase } from '../services/supabase';
import { useAuth } from '../auth/AuthContext';
import { Navigate } from 'react-router-dom';
import { 
  Loader2, GraduationCap, Presentation, Sparkles, Brain, 
  AlertCircle, ArrowRight, Mail, Lock, Activity, 
  Eye, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AuthPage = () => {
  const { user, role } = useAuth();
  
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [selectedRole, setSelectedRole] = useState('student'); // 'student' | 'teacher'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const formRef = useRef(null);

  if (user) {
    if (role === 'teacher') return <Navigate to="/dashboard" replace />;
    return <Navigate to="/student/join" replace />;
  }

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { role: selectedRole, full_name: fullName }
          }
        });
        if (error) throw error;
        setSuccess('Account created! Please check your email to verify your identity before logging in.');
        setMode('login'); 
        setPassword('');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      if (err.message === 'Invalid login credentials') {
        setError('Invalid email or password.');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const scrollToForm = (requestedRole) => {
    setMode('signup');
    setSelectedRole(requestedRole);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0f] text-slate-600 dark:text-slate-400 font-sans selection:bg-indigo-500/30 overflow-x-hidden transition-colors duration-300">
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-[#0a0a0f]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-md">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black text-slate-900 dark:text-white tracking-tighter">SmartClass AI</span>
          </div>
          <button 
            onClick={() => {
              setMode('login');
              formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="text-sm font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 px-5 py-2.5 rounded-full transition-colors border border-slate-200 dark:border-white/10 shadow-sm"
          >
            Sign In
          </button>
        </div>
      </nav>

      {/* Global Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-indigo-400/20 dark:bg-indigo-500/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-purple-400/20 dark:bg-purple-500/10 blur-[120px] rounded-full mix-blend-multiply dark:mix-blend-screen" />
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-20 lg:pt-48 lg:pb-32 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-2 gap-16 xl:gap-8 items-center">
          
          {/* Left Hero Content */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="flex flex-col items-start text-left max-w-2xl mx-auto xl:mx-0"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-8 shadow-sm">
              <Sparkles className="w-4 h-4" />
              AI-Powered • Real-Time • Classroom Analytics
            </div>
            
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tighter leading-[1.05] mb-6 drop-shadow-sm">
              Real-Time AI <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-sky-500">
                Classroom Intelligence
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 font-medium leading-relaxed mb-10 max-w-xl">
              Monitor student focus, detect confusion, and optimize teaching with live AI insights without lifting a finger. Built for the modern educational lifecycle.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
              <button 
                onClick={() => scrollToForm('teacher')}
                className="w-full sm:w-auto px-8 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200 hover:scale-105 rounded-full font-black text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-slate-900/10 dark:shadow-white/10"
              >
                <Activity className="w-4 h-4" /> Start Session
              </button>
              <button 
                onClick={() => scrollToForm('student')}
                className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-[#13131a] hover:bg-slate-50 dark:hover:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 rounded-full font-black text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <GraduationCap className="w-4 h-4" /> Join as Student
              </button>
            </div>
          </motion.div>

          {/* Right Hero Interactive Block */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}
            className="relative w-full aspect-[4/5] sm:aspect-square xl:aspect-auto xl:h-[600px] flex items-center justify-center isolate"
          >
            {/* Dashboard Mockup Layer */}
            <div className="absolute inset-0 w-full h-full bg-white dark:bg-[#13131a] rounded-[2rem] border border-slate-200 dark:border-white/5 shadow-2xl overflow-hidden hidden sm:block opacity-80 scale-95 origin-right translate-x-8 translate-y-8">
              {/* Mockup Header */}
              <div className="h-12 border-b border-slate-100 dark:border-white/5 flex items-center px-4 gap-2 bg-slate-50 dark:bg-[#0a0a0f]">
                <div className="w-2 h-2 rounded-full bg-rose-400" />
                <div className="w-2 h-2 rounded-full bg-amber-400" />
                <div className="w-2 h-2 rounded-full bg-emerald-400" />
                <div className="ml-4 h-4 w-32 bg-slate-200 dark:bg-white/10 rounded-full" />
              </div>
              {/* Mockup Content */}
              <div className="p-6 grid grid-cols-3 gap-4">
                <div className="col-span-2 h-48 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5 flex items-end p-4 gap-2">
                   {[40, 60, 50, 80, 90, 70, 85].map((h, i) => (
                     <div key={i} className="w-full bg-indigo-500/20 rounded-t-sm" style={{ height: `${h}%` }} />
                   ))}
                </div>
                <div className="col-span-1 h-48 bg-slate-50 dark:bg-white/5 rounded-xl border border-slate-100 dark:border-white/5 flex flex-col items-center justify-center gap-2">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-400/30 flex items-center justify-center text-emerald-500 font-bold text-lg">92%</div>
                  <div className="h-2 w-12 bg-slate-200 dark:bg-white/10 rounded-full" />
                </div>
              </div>
            </div>

            {/* Floating Glass Authentication Form */}
            <div 
              ref={formRef}
              className="relative z-10 w-full max-w-md bg-white/80 dark:bg-slate-900/60 backdrop-blur-2xl border border-slate-200 dark:border-white/10 rounded-[2rem] shadow-2xl p-8 sm:p-10"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2">
                  {mode === 'login' ? 'Welcome back' : 'Create workspace'}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  {mode === 'login' ? 'Sign in to access your dashboard' : 'Setup your telemetry environment'}
                </p>
              </div>

              {error && (
                <div className="flex flex-col items-start gap-1 p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-medium mb-6">
                  <div className="flex items-center gap-2"><AlertCircle className="w-4 h-4" /> Error</div>
                  <span className="pl-6">{error}</span>
                </div>
              )}
              {success && (
                <div className="flex flex-col items-start gap-1 p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-medium mb-6">
                  <div className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> Success</div>
                  <span className="pl-6">{success}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <AnimatePresence mode="wait">
                  {mode === 'signup' && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-4 overflow-hidden mb-2">
                      <div className="grid grid-cols-2 gap-3 mb-2">
                        <button type="button" onClick={() => setSelectedRole('student')} className={`p-3 rounded-xl border transition-all flex items-center justify-center gap-2 shadow-sm ${selectedRole === 'student' ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/10'}`}>
                          <GraduationCap className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-widest">Student</span>
                        </button>
                        <button type="button" onClick={() => setSelectedRole('teacher')} className={`p-3 rounded-xl border transition-all flex items-center justify-center gap-2 shadow-sm ${selectedRole === 'teacher' ? 'bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/30 text-purple-600 dark:text-purple-400' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/10'}`}>
                          <Presentation className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-widest">Teacher</span>
                        </button>
                      </div>
                      
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                          <Brain className="h-4 w-4 text-slate-400" />
                        </div>
                        <input 
                          type="text" value={fullName} onChange={e => setFullName(e.target.value)} required={mode === 'signup'} placeholder="Full Name"
                          className="w-full bg-white dark:bg-[#13131a] border border-slate-200 dark:border-white/10 rounded-xl pl-11 pr-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-sm shadow-sm"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input 
                    type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="Email address"
                    className="w-full bg-white dark:bg-[#13131a] border border-slate-200 dark:border-white/10 rounded-xl pl-11 pr-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-sm shadow-sm"
                  />
                </div>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input 
                    type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Password"
                    className="w-full bg-white dark:bg-[#13131a] border border-slate-200 dark:border-white/10 rounded-xl pl-11 pr-4 py-3 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all font-medium text-sm shadow-sm"
                  />
                </div>

                <button
                  id="auth-submit-btn"
                  type="submit" disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 mt-4 shadow-lg shadow-indigo-600/20"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                  {!loading && <ArrowRight className="w-4 h-4 ml-1" />}
                </button>
              </form>

              <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6 font-medium">
                {mode === 'login' ? "New here? " : "Already an operator? "}
                <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-bold transition-colors">
                  {mode === 'login' ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>
          </motion.div>

        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative z-10 bg-white dark:bg-[#0a0a0f] border-y border-slate-200 dark:border-white/5 shadow-sm transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-4">Complete cognitive visibility.</h2>
            <p className="text-slate-500 dark:text-slate-400">Our deep learning pipeline converts micro-expressions into actionable telemetry over WebSockets instantly.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6">
            <FeatureCard 
              icon={<Eye className="w-6 h-6 text-emerald-500" />}
              title="Real-Time Tracking"
              text="Stream concurrent webcam inferences from every student simultaneously directly to your dashboard grid."
              color="emerald"
            />
            <FeatureCard 
              icon={<Zap className="w-6 h-6 text-indigo-500" />}
              title="Attention Analytics"
              text="Map raw emotion and head poses into high-level confidence scores showing precisely who is losing focus."
              color="indigo"
            />
            <FeatureCard 
              icon={<Activity className="w-6 h-6 text-amber-500" />}
              title="Drowsiness Detection"
              text="Identifies subtle eye-aspect contours and yawning thresholds to detect signs of sleepiness before it breaks the loop."
              color="amber"
            />
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight">How it works</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-12 relative isolate">
            <div className="hidden md:block absolute top-[28px] left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-indigo-200/0 via-indigo-200 dark:via-indigo-500/20 to-indigo-200/0 -z-10" />
            
            <StepCard number="1" title="Teacher Initiates" desc="Log in via the Teacher Portal and spin up a Secure Session instance in one click." />
            <StepCard number="2" title="Students Connect" desc="Students enter your shortcode, seamlessly binding their local camera feed to the active session payload." />
            <StepCard number="3" title="AI Analyzes" desc="The central engine actively tracks, smooths, and groups the entire class's cognitive data back to you." />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-200 dark:border-white/5 text-center text-xs font-medium text-slate-400 relative z-10 bg-slate-50 dark:bg-[#0a0a0f] transition-colors duration-300">
        <p>SmartClass AI Demo Environment • Version 2.0</p>
      </footer>
    </div>
  );
};

// Sub-components for cleaner markup
const FeatureCard = ({ icon, title, text, color }) => (
  <motion.div 
    whileInView={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 20 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
    className={`p-8 rounded-[2rem] bg-white dark:bg-[#13131a] border border-slate-200 dark:border-white/5 hover:border-${color}-300 dark:hover:border-${color}-500/30 transition-colors group relative overflow-hidden shadow-sm`}
  >
    <div className={`absolute top-0 right-0 w-32 h-32 bg-${color}-50 dark:bg-${color}-500/5 blur-[50px] -z-10 group-hover:bg-${color}-100 dark:group-hover:bg-${color}-500/10 transition-all`} />
    <div className={`w-12 h-12 rounded-xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 flex items-center justify-center shadow-sm mb-6 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <h3 className="text-xl font-black text-slate-900 dark:text-white mb-3">{title}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-medium">{text}</p>
  </motion.div>
);

const StepCard = ({ number, title, desc }) => (
  <motion.div 
    whileInView={{ opacity: 1, scale: 1 }} initial={{ opacity: 0, scale: 0.95 }} viewport={{ once: true }}
    className="flex flex-col items-center text-center"
  >
    <div className="w-14 h-14 rounded-2xl bg-indigo-500 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-6 border-4 border-white dark:border-[#0a0a0f] transition-colors">
      {number}
    </div>
    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{title}</h3>
    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium max-w-[250px]">{desc}</p>
  </motion.div>
);

export default AuthPage;
