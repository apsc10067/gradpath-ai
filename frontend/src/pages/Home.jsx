import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  TrendingUp, 
  BrainCircuit, 
  FileText, 
  Compass, 
  Building2, 
  GraduationCap, 
  ShieldAlert,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle,
  BarChart3
} from 'lucide-react';

export default function Home() {
  const { theme, toggleTheme } = useApp();
  const navigate = useNavigate();

  const features = [
    {
      icon: BrainCircuit,
      title: "Placement Chance Predictor",
      desc: "Analyze your metrics (CGPA, projects, internships, and communication) against a Random Forest model trained on 5,500+ records to calculate hiring probability.",
      color: "text-primary-500 bg-primary-500/10"
    },
    {
      icon: FileText,
      title: "ATS Resume Analyzer",
      desc: "Upload your resume PDF for instant keyword checks, header integrity scans, and specific formatting suggestions to bypass applicant filters.",
      color: "text-emerald-500 bg-emerald-500/10"
    },
    {
      icon: Compass,
      title: "Skill Gap & Career Roadmaps",
      desc: "Map your skill profile against 6 target career paths. Discover missing skills and explore custom learning paths, certifications, and portfolio projects.",
      color: "text-violet-500 bg-violet-500/10"
    },
    {
      icon: Building2,
      title: "Company Eligibility Matcher",
      desc: "Compare your active CGPA, project, and internship stats with corporate job cutoffs to view eligible openings and gap checklists.",
      color: "text-amber-500 bg-amber-500/10"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-50 transition-colors duration-300">
      
      {/* Glow effects */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-40 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <nav className="h-20 border-b border-slate-200/60 dark:border-slate-850/60 bg-white/70 dark:bg-slate-900/70 backdrop-blur-md sticky top-0 z-50 transition-colors duration-200">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-primary-500/20">
              <TrendingUp className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-slate-800 dark:text-white leading-none">GradPath AI</h1>
              <span className="text-[9px] font-semibold text-primary-500 tracking-wider uppercase">Readiness & Analytics</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={toggleTheme} 
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-855 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-500 dark:text-slate-400"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            >
              Log In
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 text-center space-y-6 relative">
        <span className="px-4 py-1.5 rounded-full bg-primary-500/10 text-primary-600 dark:text-primary-400 text-xs font-bold uppercase tracking-wider">
          Empowering Engineering Placements
        </span>
        <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto bg-gradient-to-r from-slate-900 via-primary-950 to-indigo-900 dark:from-white dark:via-primary-200 dark:to-indigo-200 bg-clip-text text-transparent">
          Bridges Education, Skills & Employability with AI
        </h2>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto text-base leading-relaxed">
          GradPath AI evaluates student readiness parameters, maps skills, parses resumes, and delivers real-time college-wide placement dashboards for administrators.
        </p>

        {/* Portal access cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto pt-8">
          
          {/* Student Card */}
          <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-100 dark:shadow-none hover:shadow-2xl transition-all text-left flex flex-col justify-between group">
            <div>
              <div className="h-12 w-12 rounded-2xl bg-primary-500/10 dark:bg-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 mb-6">
                <GraduationCap className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-850 dark:text-white">Student Portal</h3>
              <p className="text-slate-450 dark:text-slate-400 text-xs mt-2 leading-relaxed">
                Test your placement probabilities, assess ATS resume formats, and follow custom roadmap guides to build skills.
              </p>
            </div>
            <button 
              onClick={() => navigate('/login')}
              className="mt-8 flex items-center justify-between w-full py-3 px-4 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white font-semibold text-xs shadow-md shadow-primary-500/10 active:scale-[0.98] transition-all group-hover:shadow-lg"
            >
              Access Student Portal
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Admin Card */}
          <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl shadow-slate-100 dark:shadow-none hover:shadow-2xl transition-all text-left flex flex-col justify-between group">
            <div>
              <div className="h-12 w-12 rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-6">
                <ShieldAlert className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-850 dark:text-white">Admin & T&P Portal</h3>
              <p className="text-slate-450 dark:text-slate-400 text-xs mt-2 leading-relaxed">
                Publish company listings, update student registries, examine recruitment charts, and download CSV reports.
              </p>
            </div>
            <button 
              onClick={() => navigate('/login')}
              className="mt-8 flex items-center justify-between w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-850 dark:bg-slate-800 dark:hover:bg-slate-750 text-white font-semibold text-xs shadow-md active:scale-[0.98] transition-all"
            >
              Access Admin Portal
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </div>
      </section>

      {/* Feature Sections */}
      <section className="max-w-7xl mx-auto px-6 py-12 border-t border-slate-200/50 dark:border-slate-850/50">
        <h3 className="text-2xl font-black text-center mb-12 text-slate-800 dark:text-white">Core Pillars of GradPath AI</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="p-6 rounded-2xl border border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${feat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-850 dark:text-slate-200">{feat.title}</h4>
                <p className="text-xs text-slate-450 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* T&P Analytics Preview info */}
      <section className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-200/50 dark:border-slate-850/50 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-5">
          <h3 className="text-2xl font-black text-slate-800 dark:text-white">Institutional Insights for T&P Cells</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            GradPath AI transforms how training and placement cells compile statistics. The platform automates reporting and feeds direct graphical analytics in real-time, displaying branch hiring success rates, company hiring distribution, average packages, and skill gap correlations.
          </p>
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
              <span>Real-Time branch hiring rate analytics (Bar / Line)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
              <span>Dynamic student placement log registry</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-500" />
              <span>One-click Excel-compatible CSV exports for T&P officers</span>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-3xl shadow-lg relative overflow-hidden flex flex-col items-center justify-center text-center py-12">
          <BarChart3 className="h-16 w-16 text-primary-500/20 mb-4 animate-pulse" />
          <h4 className="font-bold text-slate-850 dark:text-white">Interactive Chart Dashboard</h4>
          <p className="text-[11px] text-slate-450 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
            Gain full institutional oversight of student qualifications and historical corporate placements.
          </p>
          <button 
            onClick={() => navigate('/login')}
            className="mt-6 px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all"
          >
            Preview Analytics
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-250 dark:border-slate-900 bg-slate-100 dark:bg-slate-950 py-8 transition-colors">
        <div className="max-w-7xl mx-auto px-6 text-center text-xs text-slate-400 dark:text-slate-650">
          <p>© {new Date().getFullYear()} GradPath AI. Engineered for colleges and placement readiness.</p>
        </div>
      </footer>

    </div>
  );
}
