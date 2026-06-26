import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { FileText, Upload, AlertCircle, CheckCircle, HelpCircle, Trophy, Sparkles } from 'lucide-react';

export default function ResumeAnalyzer() {
  const { token, API_URL, refreshStudentProfile } = useApp();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/resume/history`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const json = await res.json();
        setHistory(json);
        if (json.length > 0 && !result) {
          // Default display the latest result in history
          setResult(json[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load resume history:", err);
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type === 'application/pdf') {
      setFile(selected);
      setError('');
    } else {
      setError('Please select a valid PDF file.');
      setFile(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_URL}/resume/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setResult(data);
        setFile(null);
        await refreshStudentProfile();
        await fetchHistory();
      } else {
        setError(data.message || 'Failed to upload and parse resume.');
      }
    } catch (err) {
      setError('Connection to backend failed. Try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Score color helper
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 60) return 'text-sky-500 bg-sky-500/10 border-sky-500/20';
    if (score >= 40) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  const getScoreBarColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 60) return 'bg-sky-500';
    if (score >= 40) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  // Normalizing historical item format
  const activeResult = result?.analysis ? result.analysis : result;
  const activeScore = result?.score;

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <FileText className="h-6 w-6 text-primary-500" />
          ATS Resume Analyzer
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Upload your resume PDF to calculate score, detect sections, evaluate formatting, and extract matching keywords.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Upload panel & history */}
        <div className="space-y-6 lg:col-span-1">
          
          {/* Upload card */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">Upload PDF</h3>
            
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-200 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-850/50 transition-colors relative">
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={loading}
                />
                <Upload className="h-10 w-10 text-slate-350 dark:text-slate-700 mb-2" />
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {file ? file.name : 'Select Resume PDF'}
                </span>
                <span className="text-xs text-slate-400 mt-1">PDF format only (Max 16MB)</span>
              </div>

              <button
                type="submit"
                disabled={!file || loading}
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-550 text-white font-semibold rounded-lg text-sm transition-all disabled:opacity-50"
              >
                {loading ? 'Analyzing ATS parameters...' : 'Analyze Resume'}
              </button>
            </form>
          </div>

          {/* History card */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <h3 className="font-bold text-slate-850 dark:text-white mb-4">Analysis History</h3>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No past reports available.</p>
            ) : (
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
                {history.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => setResult(h)}
                    className={`w-full p-3 rounded-xl border text-left flex justify-between items-center transition-all
                      ${result?.id === h.id 
                        ? 'border-primary-500 bg-primary-500/5' 
                        : 'border-slate-100 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-950/20 hover:bg-slate-50'}
                    `}
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-300">Analysis Report #{h.id}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{new Date(h.created_at).toLocaleString()}</p>
                    </div>
                    <span className={`h-8 w-8 rounded-lg flex items-center justify-center font-bold text-xs ${getScoreColor(h.score)}`}>
                      {h.score}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right column: Results display */}
        <div className="lg:col-span-2 space-y-6">
          {result && activeResult ? (
            <div className="space-y-6">
              
              {/* Score Display Card */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col sm:flex-row items-center gap-6 justify-between">
                <div className="space-y-2 text-center sm:text-left">
                  <span className="text-[10px] text-slate-450 dark:text-slate-400 font-bold uppercase tracking-widest">ATS Evaluated Score</span>
                  <h3 className="text-2xl font-extrabold text-slate-850 dark:text-white">Your Resume Score</h3>
                  <div className="w-48 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden mt-2 bg-slate-200 dark:bg-slate-800 mx-auto sm:mx-0">
                    <div 
                      className={`h-full rounded-full ${getScoreBarColor(activeScore)}`}
                      style={{ width: `${activeScore}%` }}
                    />
                  </div>
                </div>

                <div className={`h-20 w-20 rounded-2xl flex flex-col items-center justify-center shrink-0 border ${getScoreColor(activeScore)}`}>
                  <Trophy className="h-6 w-6" />
                  <span className="text-xl font-black mt-1">{activeScore}</span>
                </div>
              </div>

              {/* Suggestions Panel */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary-500" />
                  ATS Recommendations
                </h3>
                {activeResult.suggestions && activeResult.suggestions.length === 0 ? (
                  <p className="text-xs text-emerald-500 font-semibold flex items-center gap-1.5 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle className="h-4 w-4" />
                    Excellent work! Your resume covers all key formatting and information checkpoints.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {activeResult.suggestions && activeResult.suggestions.map((s, idx) => (
                      <li key={idx} className="flex gap-2 text-xs text-slate-450 text-slate-500 dark:text-slate-400 leading-relaxed">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Meta Checklist Details (formatting, sections) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Contact checklist */}
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                  <h4 className="font-bold text-sm text-slate-850 dark:text-white mb-3">Header Integrity Check</h4>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Email Address</span>
                      {activeResult.contact_details?.email_found ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Phone Number</span>
                      {activeResult.contact_details?.phone_found ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">LinkedIn Link</span>
                      {activeResult.contact_details?.linkedin_found ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">GitHub Profile</span>
                      {activeResult.contact_details?.github_found ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sections checklist */}
                <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                  <h4 className="font-bold text-sm text-slate-850 dark:text-white mb-3">Required Sections Check</h4>
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Skills Catalog</span>
                      {activeResult.sections_detected?.skills ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Projects Section</span>
                      {activeResult.sections_detected?.projects ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Work Experience/Internships</span>
                      {activeResult.sections_detected?.experience ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Certifications</span>
                      {activeResult.sections_detected?.certifications ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wider text-[10px]">Found</span>
                      ) : (
                        <span className="text-red-500 font-bold uppercase tracking-wider text-[10px]">Missing</span>
                      )}
                    </div>
                  </div>
                </div>

              </div>

              {/* Keywords Identified */}
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <h4 className="font-bold text-sm text-slate-850 dark:text-white mb-3">Keywords & Skills Extracted ({activeResult.skills_found?.length})</h4>
                {activeResult.skills_found?.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No matching keywords found. Make sure skills are typed clearly.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {activeResult.skills_found?.map((s, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded bg-primary-500/5 text-primary-600 dark:text-primary-400 text-xs font-semibold">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl flex flex-col justify-center items-center py-24">
              <FileText className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-3" />
              <h4 className="font-bold text-slate-800 dark:text-white">Awaiting Analysis Report</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">Upload your resume PDF in the sidebar panel to calculate ATS score.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
