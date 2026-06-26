import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  GraduationCap, 
  Code, 
  FileCheck2, 
  TrendingUp, 
  Plus, 
  Trash2, 
  Briefcase, 
  Milestone, 
  Lightbulb, 
  Edit3, 
  Save, 
  X, 
  CheckCircle,
  HelpCircle,
  FileBadge
} from 'lucide-react';

export default function StudentDashboard() {
  const { student, apiFetch, refreshStudentProfile } = useApp();
  
  // States for toggling edit modes
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', branch: '', cgpa: '', communication_score: '' });
  
  // Skills adding state
  const [newSkill, setNewSkill] = useState('');
  
  // Lists modal/forms states
  const [showProjModal, setShowProjModal] = useState(false);
  const [projForm, setProjForm] = useState({ title: '', technologies: '', description: '' });
  
  const [showInternModal, setShowInternModal] = useState(false);
  const [internForm, setInternForm] = useState({ company_name: '', role: '', duration_months: 3, description: '' });
  
  const [showCertModal, setShowCertModal] = useState(false);
  const [certForm, setCertForm] = useState({ title: '', issuing_org: '', issue_date: '' });

  // Dynamic Placement Insights
  const [insights, setInsights] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(true);

  useEffect(() => {
    if (student) {
      setProfileForm({
        name: student.name,
        branch: student.branch,
        cgpa: student.cgpa.toString(),
        communication_score: student.communication_score.toString()
      });
      fetchInsights();
    }
  }, [student]);

  const fetchInsights = async () => {
    try {
      const res = await apiFetch('/student/insights');
      if (res.ok) {
        const data = await res.json();
        setInsights(data);
      }
    } catch (err) {
      console.error("Failed to load insights:", err);
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/student/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: profileForm.name,
          branch: profileForm.branch,
          cgpa: parseFloat(profileForm.cgpa),
          communication_score: parseInt(profileForm.communication_score)
        })
      });
      if (res.ok) {
        setEditingProfile(false);
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    try {
      const res = await apiFetch('/student/skills', {
        method: 'POST',
        body: JSON.stringify({ skills: [newSkill] })
      });
      if (res.ok) {
        setNewSkill('');
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteSkill = async (skillName) => {
    try {
      const res = await apiFetch(`/student/skills/${encodeURIComponent(skillName)}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/student/projects', {
        method: 'POST',
        body: JSON.stringify(projForm)
      });
      if (res.ok) {
        setShowProjModal(false);
        setProjForm({ title: '', technologies: '', description: '' });
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;
    try {
      const res = await apiFetch(`/student/projects/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddInternship = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/student/internships', {
        method: 'POST',
        body: JSON.stringify(internForm)
      });
      if (res.ok) {
        setShowInternModal(false);
        setInternForm({ company_name: '', role: '', duration_months: 3, description: '' });
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteInternship = async (id) => {
    if (!window.confirm("Delete this internship?")) return;
    try {
      const res = await apiFetch(`/student/internships/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddCert = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/student/certifications', {
        method: 'POST',
        body: JSON.stringify(certForm)
      });
      if (res.ok) {
        setShowCertModal(false);
        setCertForm({ title: '', issuing_org: '', issue_date: '' });
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteCert = async (id) => {
    if (!window.confirm("Delete this certification?")) return;
    try {
      const res = await apiFetch(`/student/certifications/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        await refreshStudentProfile();
      }
    } catch (err) {
      alert(err.message);
    }
  };

  if (!student) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  // Color mapping for readiness status
  const getReadinessColor = (cat) => {
    switch (cat) {
      case 'Excellent': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'Good': return 'text-sky-500 bg-sky-500/10 border-sky-500/20';
      case 'Average': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      default: return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-primary-600 to-indigo-600 text-white shadow-xl shadow-primary-500/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10">
          <span className="text-xs font-bold uppercase tracking-widest text-primary-200">Welcome Back</span>
          <h2 className="text-2xl md:text-3xl font-extrabold mt-1">{student.name}</h2>
          <p className="text-sm text-primary-100 mt-2 max-w-xl">
            {student.branch} Department • Keep your projects and skills updated to evaluate company eligibility and prediction chances.
          </p>
        </div>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-primary-500/10 dark:bg-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold tracking-wide uppercase">Academic GPA</p>
            <h4 className="text-xl font-bold mt-1 text-slate-800 dark:text-white">{student.cgpa} / 10</h4>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <Code className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold tracking-wide uppercase">Technical Skills</p>
            <h4 className="text-xl font-bold mt-1 text-slate-800 dark:text-white">{student.skills.length} Added</h4>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-violet-500/10 dark:bg-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400">
            <FileCheck2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold tracking-wide uppercase">Resume Score</p>
            <h4 className="text-xl font-bold mt-1 text-slate-800 dark:text-white">
              {student.resume_score > 0 ? `${student.resume_score} / 100` : 'Not Scored'}
            </h4>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold tracking-wide uppercase">Placement Readiness</p>
            <h4 className="text-lg font-extrabold mt-1 text-slate-800 dark:text-white">
              {student.placement_probability > 0 ? `${student.placement_probability}%` : 'Predict now'}
            </h4>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns - Student details inputs */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Profile Card / Editor */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary-500" />
                Profile Information
              </h3>
              {!editingProfile ? (
                <button 
                  onClick={() => setEditingProfile(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Profile
                </button>
              ) : (
                <button 
                  onClick={() => setEditingProfile(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            {!editingProfile ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Full Name</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1 capitalize">{student.name}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Branch</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">{student.branch}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">CGPA</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">{student.cgpa}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-semibold uppercase">Interview Score</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-white mt-1">{student.communication_score} / 10</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Name</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Branch</label>
                    <input
                      type="text"
                      value={profileForm.branch}
                      onChange={(e) => setProfileForm({ ...profileForm, branch: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">CGPA (0 - 10)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={profileForm.cgpa}
                      onChange={(e) => setProfileForm({ ...profileForm, cgpa: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Comm/Interview Score (1 - 10)</label>
                    <input
                      type="number"
                      value={profileForm.communication_score}
                      onChange={(e) => setProfileForm({ ...profileForm, communication_score: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:ring-1 focus:ring-primary-500"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setEditingProfile(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary-600 text-white text-xs font-semibold hover:bg-primary-500"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Technical Skills Section */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2 mb-4">
              <Code className="h-5 w-5 text-emerald-500" />
              Technical Skills Catalog
            </h3>
            
            {/* Add skill form */}
            <form onSubmit={handleAddSkill} className="flex gap-2 mb-6">
              <input
                type="text"
                placeholder="e.g. Node.js, Python, AWS"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:ring-1 focus:ring-primary-500 text-sm"
              />
              <button 
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-primary-600 text-white rounded-lg text-xs font-semibold hover:bg-slate-850 dark:hover:bg-primary-500"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </button>
            </form>

            {/* List skills */}
            {student.skills.length === 0 ? (
              <p className="text-sm text-slate-450 italic text-slate-400">No skills added yet. Add skills to compute career roadmap match.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {student.skills.map((s) => (
                  <span 
                    key={s} 
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 text-slate-650 dark:text-slate-300"
                  >
                    {s}
                    <button 
                      onClick={() => handleDeleteSkill(s)}
                      className="p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Projects and Experiences Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Projects List */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base text-slate-850 dark:text-white flex items-center gap-2">
                    <Milestone className="h-5 w-5 text-indigo-500" />
                    Projects
                  </h3>
                  <button 
                    onClick={() => setShowProjModal(true)}
                    className="p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {student.projects.length === 0 ? (
                  <p className="text-xs text-slate-450 italic py-4 text-slate-400">No projects listed. Add projects to improve your resume score.</p>
                ) : (
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {student.projects.map((proj) => (
                      <div key={proj.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 flex justify-between items-start gap-4">
                        <div>
                          <h4 className="font-semibold text-sm text-slate-850 dark:text-slate-200">{proj.title}</h4>
                          <span className="text-[10px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded font-medium mt-1 inline-block">{proj.technologies}</span>
                          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{proj.description}</p>
                        </div>
                        <button 
                          onClick={() => handleDeleteProject(proj.id)}
                          className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Internships List */}
            <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-base text-slate-850 dark:text-white flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-violet-500" />
                    Internships
                  </h3>
                  <button 
                    onClick={() => setShowInternModal(true)}
                    className="p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-855"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {student.internships.length === 0 ? (
                  <p className="text-xs text-slate-450 italic py-4 text-slate-405 text-slate-400">No internships listed. Internships boost prediction probability.</p>
                ) : (
                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
                    {student.internships.map((intern) => (
                      <div key={intern.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 flex justify-between items-start gap-4">
                        <div>
                          <h4 className="font-semibold text-sm text-slate-850 dark:text-slate-200">{intern.role}</h4>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{intern.company_name} • {intern.duration_months} month(s)</p>
                          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{intern.description}</p>
                        </div>
                        <button 
                          onClick={() => handleDeleteInternship(intern.id)}
                          className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Certifications List */}
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-850 dark:text-white flex items-center gap-2">
                <FileBadge className="h-5 w-5 text-amber-500" />
                Certifications
              </h3>
              <button 
                onClick={() => setShowCertModal(true)}
                className="p-1 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {student.certifications.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4">No certifications added. Add certificates to display on your profile.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {student.certifications.map((cert) => (
                  <div key={cert.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 flex justify-between items-center gap-4">
                    <div>
                      <h4 className="font-semibold text-sm text-slate-850 dark:text-slate-200 leading-snug">{cert.title}</h4>
                      <p className="text-xs text-slate-400 mt-1">{cert.issuing_org} {cert.issue_date && `• ${cert.issue_date}`}</p>
                    </div>
                    <button 
                      onClick={() => handleDeleteCert(cert.id)}
                      className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition-colors shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column - AI Recommendations / Placement Insights */}
        <div>
          <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm h-full flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2 mb-4">
                <Lightbulb className="h-5 w-5 text-primary-500 animate-pulse" />
                Placement Insights
              </h3>

              {loadingInsights ? (
                <div className="flex h-40 items-center justify-center">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent"></div>
                </div>
              ) : !insights || insights.detailed_insights.length === 0 ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-450 text-xs flex gap-2">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">All checks complete!</p>
                    <p className="mt-1">Your profile meets standard criteria. Focus on predictive assessment and coding rounds.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Readiness Summary Banner */}
                  <div className="p-4 rounded-xl bg-primary-50 dark:bg-slate-950/60 border border-primary-100 dark:border-slate-800">
                    <p className="text-xs text-slate-400 font-semibold uppercase">Model Summary</p>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">{insights.readiness_summary}</p>
                  </div>

                  {/* List of Insights */}
                  <div className="space-y-3">
                    {insights.detailed_insights.map((item, idx) => (
                      <div 
                        key={idx} 
                        className={`p-4 rounded-xl border text-xs space-y-2
                          ${item.severity === 'high' 
                            ? 'bg-red-500/5 border-red-500/10 text-slate-800 dark:text-slate-200' 
                            : item.severity === 'medium'
                            ? 'bg-amber-500/5 border-amber-500/10 text-slate-800 dark:text-slate-200'
                            : 'bg-indigo-500/5 border-indigo-500/10 text-slate-800 dark:text-slate-200'
                          }
                        `}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold uppercase tracking-wider text-[10px] text-slate-400">{item.category}</span>
                          <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase tracking-widest
                            ${item.severity === 'high' 
                              ? 'bg-red-500/10 text-red-500' 
                              : item.severity === 'medium'
                              ? 'bg-amber-500/10 text-amber-500'
                              : 'bg-indigo-500/10 text-indigo-500'
                            }
                          `}>
                            {item.severity} action
                          </span>
                        </div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">{item.insight}</p>
                        <p className="text-slate-500 dark:text-slate-400 leading-relaxed border-l-2 border-slate-200 dark:border-slate-800 pl-2 italic">{item.actionable}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-400 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-slate-400" />
              <span>Insights are recalculated based on active profile details and ML prediction.</span>
            </div>
          </div>
        </div>
      </div>

      {/* ----------------- MODALS ----------------- */}

      {/* Projects Modal */}
      {showProjModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Add Project</h3>
              <button onClick={() => setShowProjModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleAddProject} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Portfolio Website"
                  value={projForm.title}
                  onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Technologies Used</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. React, Node.js, TailwindCSS"
                  value={projForm.technologies}
                  onChange={(e) => setProjForm({ ...projForm, technologies: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Description</label>
                <textarea
                  rows="3"
                  placeholder="Briefly describe what you built..."
                  value={projForm.description}
                  onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-primary-600 hover:bg-primary-550 text-white font-semibold rounded-lg text-sm mt-2 transition-colors">
                Add Project
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Internships Modal */}
      {showInternModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Add Internship</h3>
              <button onClick={() => setShowInternModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleAddInternship} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Infosys, TCS"
                  value={internForm.company_name}
                  onChange={(e) => setInternForm({ ...internForm, company_name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Job Role</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Web Development Intern"
                  value={internForm.role}
                  onChange={(e) => setInternForm({ ...internForm, role: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Duration (Months)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="12"
                  value={internForm.duration_months}
                  onChange={(e) => setInternForm({ ...internForm, duration_months: parseInt(e.target.value) || 1 })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Responsibilities / Learnings</label>
                <textarea
                  rows="3"
                  placeholder="Describe your role and key tasks..."
                  value={internForm.description}
                  onChange={(e) => setInternForm({ ...internForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-primary-600 hover:bg-primary-550 text-white font-semibold rounded-lg text-sm mt-2 transition-colors">
                Add Internship
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Certifications Modal */}
      {showCertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Add Certification</h3>
              <button onClick={() => setShowCertModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleAddCert} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Certification Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Certified Cloud Practitioner"
                  value={certForm.title}
                  onChange={(e) => setCertForm({ ...certForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Issuing Organization</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amazon Web Services, Coursera"
                  value={certForm.issuing_org}
                  onChange={(e) => setCertForm({ ...certForm, issuing_org: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Issue Date</label>
                <input
                  type="date"
                  required
                  value={certForm.issue_date}
                  onChange={(e) => setCertForm({ ...certForm, issue_date: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:ring-1 focus:ring-primary-500"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-primary-600 hover:bg-primary-550 text-white font-semibold rounded-lg text-sm mt-2 transition-colors">
                Add Certification
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
