import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ThemeProvider } from './theme/ThemeContext';
import ProtectedRoute from './auth/ProtectedRoute';
import ThemeToggle from './components/ThemeToggle';

import AuthPage from './pages/AuthPage';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentJoin from './pages/StudentJoin';
import StudentSession from './pages/StudentSession';

import { Loader2 } from 'lucide-react';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <ThemeToggle />
        <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-950"><Loader2 className="w-8 h-8 text-indigo-500 animate-spin" /></div>}>
          <Routes>
            {/* Public Auth Route */}
            <Route path="/auth" element={<AuthPage />} />

            {/* Protected Teacher Routes */}
            <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
              <Route path="/dashboard" element={<TeacherDashboard />} />
            </Route>

            {/* Protected Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/student/join" element={<StudentJoin />} />
              <Route path="/student/session" element={<StudentSession />} />
            </Route>

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/auth" replace />} />
          </Routes>
        </React.Suspense>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
