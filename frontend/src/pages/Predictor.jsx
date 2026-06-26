import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BrainCircuit, Sparkles, HelpCircle, CheckCircle, ShieldAlert } from 'lucide-react';

export default function Predictor() {
  const { student, apiFetch, refreshStudentProfile } = useApp();
  const [formData, setFormData] = useState({
    cgpa: student ? student.cgpa.toString() : '7.5',
    projects: student ? student.projects.length.toString() : '2',
    internships: student ? student.internships.length.toString() : '1',
    skills_count: student ? student.skills.length.toString() : '5',
    communication_score: student ? student.communication_score.toString() : '7'
  });
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAutofill = () => {
    if (!student) return;
    setFormData({
      cgpa: student.cgpa.toString(),
      projects: student.projects.length.toString(),
      internships: student.internships.length.toString(),
      skills_count: student.skills.length.toString(),
      communication_score: student.communication_score.toString()
    });
  };

  const handleSliderChange = (name, val) => {
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    const cgpaVal = parseFloat(formData.cgpa);
    const projectsVal = parseInt(formData.projects);
    const internshipsVal = parseInt(formData.internships);
    const skillsVal = parseInt(formData.skills_count);
    const commVal = parseInt(formData.communication_score);

    // Validate
    if (cgpaVal < 5.0 || cgpaVal > 10.0) {
      setError("CGPA must be between 5.0 and 10.0");
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch('/prediction/predict', {
        method: 'POST',
        body: JSON.stringify({
          cgpa: cgpaVal,
          projects: projectsVal,
          internships: internshipsVal,
          skills_count: skillsVal,
          communication_score: commVal
        })
      });

      const data = await res.json();
      if (res.ok) {
        setResult(data);
        await refreshStudentProfile(); // Sync profile updates
      } else {
        setError(data.message || "Failed to calculate prediction.");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryBadgeClass = (cat) => {
    switch (cat) {
      case 'Excellent': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25';
      case 'Good': return 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/25';
      case 'Average': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25';
      default: return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25';
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <BrainCircuit className="h-6 w-6 text-primary-500" />
          Placement Prediction Module
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Evaluate your profile against our Machine Learning Random Forest Classifier trained on 5500+ past placement datasets.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Sliders Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-3 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <h3 className="font-bold text-slate-800 dark:text-white">Profile Parameters</h3>
            {student && (
              <button 
                type="button" 
                onClick={handleAutofill}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-primary-200 dark:border-primary-900/60 rounded-xl text-xs font-semibold text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/20 transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Autofill from Profile
              </button>
            )}
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 text-xs">
              {error}
            </div>
          )}

          {/* CGPA Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400 uppercase">Cumulative CGPA</span>
              <span className="text-slate-800 dark:text-white">{parseFloat(formData.cgpa).toFixed(2)} / 10.0</span>
            </div>
            <input
              type="range"
              min="5.0"
              max="10.0"
              step="0.05"
              value={formData.cgpa}
              onChange={(e) => handleSliderChange('cgpa', e.target.value)}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          {/* Projects Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400 uppercase">Number of Key Projects</span>
              <span className="text-slate-800 dark:text-white">{formData.projects} Project(s)</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="1"
              value={formData.projects}
              onChange={(e) => handleSliderChange('projects', e.target.value)}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          {/* Internships Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400 uppercase">Completed Internships</span>
              <span className="text-slate-800 dark:text-white">{formData.internships} Internship(s)</span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="1"
              value={formData.internships}
              onChange={(e) => handleSliderChange('internships', e.target.value)}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          {/* Skills Count Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400 uppercase">Technical Skills Count</span>
              <span className="text-slate-800 dark:text-white">{formData.skills_count} Skill(s)</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="1"
              value={formData.skills_count}
              onChange={(e) => handleSliderChange('skills_count', e.target.value)}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          {/* Communication Score Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-400 uppercase">Communication/Interview Score</span>
              <span className="text-slate-800 dark:text-white">{formData.communication_score} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={formData.communication_score}
              onChange={(e) => handleSliderChange('communication_score', e.target.value)}
              className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-550 hover:to-indigo-550 text-white font-semibold rounded-xl text-sm transition-all"
          >
            {loading ? 'Evaluating Model...' : 'Assess Placement Probability'}
          </button>
        </form>

        {/* Prediction Results Gauge */}
        <div className="lg:col-span-2 space-y-6">
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm h-full flex flex-col justify-center items-center text-center">
            {loading ? (
              <div className="flex flex-col items-center py-20">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
                <p className="text-xs font-semibold text-slate-400 mt-4 animate-pulse">Running Random Forest Estimator...</p>
              </div>
            ) : result ? (
              <div className="space-y-6 w-full">
                <h3 className="font-bold text-slate-850 dark:text-white">Analysis Results</h3>

                {/* Circular Gauge */}
                <div className="relative flex justify-center py-4">
                  <svg className="w-36 h-36 transform -rotate-90">
                    {/* Background circle */}
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      strokeWidth="10"
                      stroke="currentColor"
                      className="text-slate-100 dark:text-slate-800"
                      fill="transparent"
                    />
                    {/* Foreground progress */}
                    <circle
                      cx="72"
                      cy="72"
                      r="64"
                      strokeWidth="10"
                      strokeDasharray={2 * Math.PI * 64}
                      strokeDashoffset={2 * Math.PI * 64 * (1 - result.placement_probability / 100)}
                      strokeLinecap="round"
                      stroke="currentColor"
                      className="text-primary-500 transition-all duration-1000 ease-out"
                      fill="transparent"
                    />
                  </svg>
                  {/* Text overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-extrabold text-slate-800 dark:text-white">{result.placement_probability}%</span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">Probability</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-slate-400 font-semibold uppercase">Readiness Category</span>
                    <div className="mt-1.5 flex justify-center">
                      <span className={`px-4 py-1.5 rounded-full font-bold text-xs capitalize ${getCategoryBadgeClass(result.readiness_category)}`}>
                        {result.readiness_category}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 text-xs text-slate-400 leading-relaxed text-left">
                    <p className="font-semibold text-slate-700 dark:text-slate-350 mb-1">Key Factors & Insights:</p>
                    {result.cgpa < 6.0 ? (
                      <p className="text-red-400 font-medium">• A CGPA below 6.0 heavily constraints placement options, overriding other positive factors in our random forest constraints.</p>
                    ) : result.placement_probability >= 80 ? (
                      <p className="text-emerald-400 font-medium">• Excellent profile metrics. You meet criteria for major high-tier technical recruitments. Focus on high-package DSA and system design questions.</p>
                    ) : (
                      <p className="text-slate-450">• Your probability is moderate. Adding 1 more internship or increasing your skills catalog count by 3 will lift your placement chance by approximately 15%.</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-20 flex flex-col items-center text-slate-400">
                <div className="h-16 w-16 rounded-full bg-slate-50 dark:bg-slate-850 flex items-center justify-center mb-4 text-slate-300 dark:text-slate-700">
                  <HelpCircle className="h-8 w-8" />
                </div>
                <h4 className="font-bold text-sm">Awaiting Assessment</h4>
                <p className="text-xs mt-1 max-w-xs mx-auto">Adjust sliders and hit the assess button to see model prediction output.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
