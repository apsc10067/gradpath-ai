import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Compass, CheckCircle, HelpCircle, ArrowRight, Award, FolderHeart } from 'lucide-react';

export default function SkillGapAnalyzer() {
  const { student, apiFetch } = useApp();
  const [selectedPath, setSelectedPath] = useState('Software Engineer');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const careerPaths = [
    'Software Engineer',
    'Data Analyst',
    'Data Scientist',
    'AI Engineer',
    'Business Analyst',
    'Cloud Engineer'
  ];

  useEffect(() => {
    fetchSkillGap();
  }, [selectedPath]);

  const fetchSkillGap = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch(`/student/skill-gap/${encodeURIComponent(selectedPath)}`);
      const json = await res.json();
      if (res.ok) {
        setData(json);
      } else {
        setError(json.message || "Failed to load skill gap details.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <Compass className="h-6 w-6 text-primary-500" />
          Skill Gap Analyzer & Roadmap
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Select a career path to assess your skill alignment, discover gaps, and explore suggested certifications and roadmaps.
        </p>
      </div>

      {/* Select Career Path */}
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <label className="block text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider mb-2">Target Career Path</label>
        <div className="flex flex-wrap gap-2">
          {careerPaths.map((path) => (
            <button
              key={path}
              onClick={() => setSelectedPath(path)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all
                ${selectedPath === path
                  ? 'bg-primary-600 border-transparent text-white shadow-md shadow-primary-500/10'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-500 border-slate-200 dark:border-slate-850 hover:bg-slate-100'}
              `}
            >
              {path}
            </button>
          ))}
        </div>
      </div>

      {/* Main Results Grid */}
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : error ? (
        <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-200 text-sm rounded-xl">
          {error}
        </div>
      ) : data ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Panel: Skill matching stats */}
          <div className="lg:col-span-1 space-y-6">
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm text-center">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Skill Alignment</span>
              <h3 className="text-4xl font-extrabold text-slate-850 dark:text-white mt-2">{data.match_percentage}%</h3>
              
              {/* Progress Bar */}
              <div className="w-full bg-slate-100 dark:bg-slate-805 h-2.5 rounded-full overflow-hidden mt-4 bg-slate-200 dark:bg-slate-800">
                <div 
                  className="bg-primary-600 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${data.match_percentage}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Matched against {data.matching_skills.length + data.missing_skills.length} core requirements</p>
            </div>

            {/* Matching & Missing Skills */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-5">
              <div>
                <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-2.5">Matching Skills ({data.matching_skills.length})</h4>
                {data.matching_skills.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">None of your listed skills match this path.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {data.matching_skills.map(s => (
                      <span key={s} className="px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <hr className="border-slate-100 dark:border-slate-800/80" />

              <div>
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-2.5">Missing Skills ({data.missing_skills.length})</h4>
                {data.missing_skills.length === 0 ? (
                  <p className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" />
                    Profile fully aligned!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {data.missing_skills.map(s => (
                      <span key={s} className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-305 border border-slate-200 dark:border-slate-850 text-xs font-medium text-slate-600 dark:text-slate-350">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel: Certifications, Projects, Roadmap */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step-by-Step Roadmap */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                <ArrowRight className="h-5 w-5 text-primary-500" />
                Suggested Learning Roadmap
              </h3>
              
              <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-slate-105 dark:before:bg-slate-800 before:bg-slate-200">
                {data.roadmap.map((step, idx) => (
                  <div key={idx} className="flex gap-4 relative">
                    <div className="h-6 w-6 rounded-full bg-slate-900 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-bold text-[10px] text-slate-300 z-10 shrink-0">
                      {idx + 1}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-350 leading-relaxed pt-0.5">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications and Projects Suggestions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Certifications */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                  <Award className="h-4.5 w-4.5 text-amber-500" />
                  Certifications
                </h4>
                <ul className="space-y-3">
                  {data.suggested_certifications.map((cert, idx) => (
                    <li key={idx} className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 text-xs font-semibold text-slate-700 dark:text-slate-300 leading-snug">
                      {cert}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Projects */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <h4 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                  <FolderHeart className="h-4.5 w-4.5 text-rose-500" />
                  Portfolio Projects
                </h4>
                <div className="space-y-3">
                  {data.suggested_projects.map((proj, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 text-xs space-y-1">
                      <p className="font-bold text-slate-800 dark:text-slate-250 leading-snug">{proj.title}</p>
                      <p className="text-slate-400 leading-relaxed font-normal">{proj.description}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>

        </div>
      ) : null}
    </div>
  );
}
