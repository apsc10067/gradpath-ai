import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from './context/AppContext';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';

// Dashboard / Pages
import StudentDashboard from './pages/StudentDashboard';
import Predictor from './pages/Predictor';
import EligibilityChecker from './pages/EligibilityChecker';
import SkillGapAnalyzer from './pages/SkillGapAnalyzer';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import PlacementAnalytics from './pages/PlacementAnalytics';
import AdminPanel from './pages/AdminPanel';

// Icons
import { 
  LayoutDashboard, 
  BrainCircuit, 
  Building2, 
  FileText, 
  BarChart3, 
  ShieldAlert, 
  LogOut, 
  Menu, 
  X, 
  Sun, 
  Moon,
  ChevronRight,
  TrendingUp,
  Compass
} from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { token, user, loading } = useApp();
  
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }
  
  return children;
};

const DashboardLayout = ({ children }) => {
  const { user, logout, theme, toggleTheme } = useApp();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isStudent = user?.role === 'student';

  const menuItems = isStudent ? [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Predict Placement', path: '/predict', icon: BrainCircuit },
    { name: 'Company Eligibility', path: '/eligibility', icon: Building2 },
    { name: 'Skill Gap Analyzer', path: '/roadmap', icon: Compass },
    { name: 'Resume Analyzer', path: '/resume', icon: FileText },
    { name: 'Placement Analytics', path: '/analytics', icon: BarChart3 }
  ] : [
    { name: 'Admin Panel', path: '/admin', icon: ShieldAlert },
    { name: 'Placement Analytics', path: '/analytics', icon: BarChart3 }
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 dark:border-slate-800 
        bg-white dark:bg-slate-900 p-5 flex flex-col justify-between transition-transform duration-300 lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          {/* Logo */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-primary-500/20">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="font-extrabold text-sm tracking-tight text-slate-800 dark:text-white leading-none">GradPath AI</h1>
                <span className="text-[10px] font-semibold text-primary-500 tracking-widest uppercase">College Portal</span>
              </div>
            </div>
            <button className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-850" onClick={() => setSidebarOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-150 group
                    ${isActive 
                      ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10' 
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-800 dark:hover:text-white'}
                  `}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-200'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="border-t border-slate-150 dark:border-slate-800 pt-4 mt-6">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300">
              {user?.username?.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate text-slate-800 dark:text-white capitalize">{user?.username}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500 truncate capitalize">{user?.role}</p>
            </div>
          </div>

          <button 
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl font-medium text-sm transition-colors duration-150"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md flex items-center justify-between px-6 z-30">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-semibold text-slate-800 dark:text-white capitalize hidden sm:block">
              {location.pathname.replace('/', '').replace('-', ' ') || 'Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            
            {/* Welcome text */}
            <div className="text-right hidden md:block">
              <p className="text-xs text-slate-400">Log-in Session</p>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 capitalize">{user?.username}</p>
            </div>
          </div>
        </header>

        {/* Content view */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default function App() {
  const { user } = useApp();

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Student Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout><StudentDashboard /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/predict" element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout><Predictor /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/eligibility" element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout><EligibilityChecker /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/roadmap" element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout><SkillGapAnalyzer /></DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/resume" element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout><ResumeAnalyzer /></DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Shared analytics page */}
        <Route path="/analytics" element={
          <ProtectedRoute allowedRoles={['student', 'admin']}>
            <DashboardLayout><PlacementAnalytics /></DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout><AdminPanel /></DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Default route routing based on role */}
        <Route path="*" element={
          user?.role === 'admin' ? <Navigate to="/admin" replace /> : <Navigate to="/dashboard" replace />
        } />
      </Routes>
    </Router>
  );
}
