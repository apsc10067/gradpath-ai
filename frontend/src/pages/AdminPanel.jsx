import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  Building2, 
  Briefcase, 
  Download, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X,
  Search,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function AdminPanel() {
  const { token, apiFetch, API_URL } = useApp();
  
  // Tab control
  const [activeTab, setActiveTab] = useState('students'); // students, companies, placements
  
  // Datasets
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search filters
  const [studentSearch, setStudentSearch] = useState('');
  const [companySearch, setCompanySearch] = useState('');

  // Modals & Form states
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [studentForm, setStudentForm] = useState({ username: '', password: '', email: '', name: '', branch: 'Computer Science', cgpa: '7.5', communication_score: '7' });

  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [companyForm, setCompanyForm] = useState({ name: '', industry: 'Technology', job_role: '', min_cgpa: '7.0', min_projects: '1', min_internships: '0', required_skills: '', package_offered: '' });

  const [placementForm, setPlacementForm] = useState({ student_id: '', company_id: '', package_lpa: '', placed_year: new Date().getFullYear().toString() });
  
  // Feedback states
  const [alert, setAlert] = useState({ show: false, message: '', type: 'success' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const studRes = await apiFetch('/admin/students');
      const compRes = await apiFetch('/companies');
      const placeRes = await apiFetch('/admin/placements');

      if (studRes.ok && compRes.ok && placeRes.ok) {
        setStudents(await studRes.json());
        setCompanies(await compRes.json());
        setPlacements(await placeRes.json());
      }
    } catch (err) {
      console.error("Failed to load administrative records:", err);
    } finally {
      setLoading(false);
    }
  };

  const showAlert = (message, type = 'success') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert({ show: false, message: '', type: 'success' }), 4000);
  };

  // Student Actions
  const handleCreateStudent = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/admin/students', {
        method: 'POST',
        body: JSON.stringify({
          ...studentForm,
          cgpa: parseFloat(studentForm.cgpa),
          communication_score: parseInt(studentForm.communication_score)
        })
      });
      if (res.ok) {
        setShowStudentModal(false);
        setStudentForm({ username: '', password: '', email: '', name: '', branch: 'Computer Science', cgpa: '7.5', communication_score: '7' });
        showAlert("Student profile created successfully!");
        await fetchData();
      } else {
        const json = await res.json();
        showAlert(json.message || "Failed to create student.", "error");
      }
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Delete this student profile?")) return;
    try {
      const res = await apiFetch(`/admin/students/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showAlert("Student record deleted successfully!");
        await fetchData();
      }
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  // Company Actions
  const handleCreateCompany = async (e) => {
    e.preventDefault();
    try {
      const res = await apiFetch('/companies', {
        method: 'POST',
        body: JSON.stringify({
          ...companyForm,
          min_cgpa: parseFloat(companyForm.min_cgpa),
          min_projects: parseInt(companyForm.min_projects),
          min_internships: parseInt(companyForm.min_internships),
          package_offered: parseFloat(companyForm.package_offered)
        })
      });
      if (res.ok) {
        setShowCompanyModal(false);
        setCompanyForm({ name: '', industry: 'Technology', job_role: '', min_cgpa: '7.0', min_projects: '1', min_internships: '0', required_skills: '', package_offered: '' });
        showAlert("Company listing created successfully!");
        await fetchData();
      } else {
        const json = await res.json();
        showAlert(json.message || "Failed to create company.", "error");
      }
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  const handleDeleteCompany = async (id) => {
    if (!window.confirm("Delete this company listing?")) return;
    try {
      const res = await apiFetch(`/companies/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showAlert("Company deleted successfully!");
        await fetchData();
      }
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  // Placement Actions
  const handleLogPlacement = async (e) => {
    e.preventDefault();
    if (!placementForm.student_id || !placementForm.company_id || !placementForm.package_lpa) {
      showAlert("Please fill in all placement details.", "error");
      return;
    }

    try {
      const res = await apiFetch('/admin/placements', {
        method: 'POST',
        body: JSON.stringify({
          student_id: parseInt(placementForm.student_id),
          company_id: parseInt(placementForm.company_id),
          package_lpa: parseFloat(placementForm.package_lpa),
          placed_year: parseInt(placementForm.placed_year)
        })
      });
      if (res.ok) {
        setPlacementForm({ student_id: '', company_id: '', package_lpa: '', placed_year: new Date().getFullYear().toString() });
        showAlert("Placement log registered successfully!");
        await fetchData();
      } else {
        const json = await res.json();
        showAlert(json.message || "Failed to log placement.", "error");
      }
    } catch (err) {
      showAlert(err.message, "error");
    }
  };

  // Export CSV Action
  const handleExportCSV = () => {
    // Simply fetch the API endpoint which returns a CSV attachment download
    window.open(`${API_URL}/admin/export?token=${token}`, '_blank');
    // Note: since the browser handles downloading attachments directly, opening a new tab/window does the trick!
  };

  // Filters
  const filteredStudents = students.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase()));
  const filteredCompanies = companies.filter(c => c.name.toLowerCase().includes(companySearch.toLowerCase()));

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white">College Placement Registry</h2>
          <p className="text-sm text-slate-400 mt-1">Manage database records, upload hiring statistics, and export Excel-compatible summaries.</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-primary-500/10 transition-all"
        >
          <Download className="h-4 w-4" />
          Export Reports (CSV)
        </button>
      </div>

      {/* Alerts */}
      {alert.show && (
        <div className={`p-4 rounded-xl border flex items-center gap-2 text-xs transition-opacity duration-300
          ${alert.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200' : 'bg-rose-500/10 border-rose-500/20 text-rose-200'}
        `}>
          {alert.type === 'success' ? <CheckCircle className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          <span>{alert.message}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('students')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-semibold text-sm transition-all
            ${activeTab === 'students'
              ? 'border-primary-500 text-primary-500'
              : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-200'}
          `}
        >
          <Users className="h-4.5 w-4.5" />
          Students Manager
        </button>
        <button
          onClick={() => setActiveTab('companies')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-semibold text-sm transition-all
            ${activeTab === 'companies'
              ? 'border-primary-500 text-primary-500'
              : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-200'}
          `}
        >
          <Building2 className="h-4.5 w-4.5" />
          Companies Listing
        </button>
        <button
          onClick={() => setActiveTab('placements')}
          className={`flex items-center gap-2 px-6 py-3.5 border-b-2 font-semibold text-sm transition-all
            ${activeTab === 'placements'
              ? 'border-primary-500 text-primary-500'
              : 'border-transparent text-slate-450 hover:text-slate-700 dark:hover:text-slate-200'}
          `}
        >
          <Briefcase className="h-4.5 w-4.5" />
          Placement Registry
        </button>
      </div>

      {/* LOADING */}
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* TAB 1: STUDENTS MANAGER */}
          {activeTab === 'students' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="relative w-full sm:max-w-xs">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-1 focus:ring-primary-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => setShowStudentModal(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-primary-600 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
                >
                  <Plus className="h-4 w-4" />
                  Add Student
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-450 dark:text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                      <th className="px-6 py-3.5">ID</th>
                      <th className="px-6 py-3.5">Name</th>
                      <th className="px-6 py-3.5">Branch</th>
                      <th className="px-6 py-3.5">CGPA</th>
                      <th className="px-6 py-3.5">Resume Score</th>
                      <th className="px-6 py-3.5">Readiness Category</th>
                      <th className="px-6 py-3.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                    {filteredStudents.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                        <td className="px-6 py-3.5 font-semibold text-slate-500">#{s.id}</td>
                        <td className="px-6 py-3.5 font-bold capitalize text-slate-850 dark:text-white">{s.name}</td>
                        <td className="px-6 py-3.5">{s.branch}</td>
                        <td className="px-6 py-3.5">{s.cgpa}</td>
                        <td className="px-6 py-3.5">{s.resume_score || 'N/A'}</td>
                        <td className="px-6 py-3.5">
                          <span className={`px-2 py-0.5 rounded font-semibold text-[10px]
                            ${s.readiness_category === 'Excellent' ? 'bg-emerald-500/10 text-emerald-500' :
                              s.readiness_category === 'Good' ? 'bg-sky-500/10 text-sky-500' :
                              s.readiness_category === 'Average' ? 'bg-amber-500/10 text-amber-500' :
                              'bg-rose-500/10 text-rose-500'}
                          `}>
                            {s.readiness_category}
                          </span>
                        </td>
                        <td className="px-6 py-3.5">
                          <button
                            onClick={() => handleDeleteStudent(s.id)}
                            className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-955/20 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: COMPANIES LISTING */}
          {activeTab === 'companies' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="relative w-full sm:max-w-xs">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search companies..."
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:ring-1 focus:ring-primary-500 focus:outline-none"
                  />
                </div>
                <button
                  onClick={() => setShowCompanyModal(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 dark:bg-primary-600 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
                >
                  <Plus className="h-4 w-4" />
                  Add Company Listing
                </button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-450 dark:text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                      <th className="px-6 py-3.5">ID</th>
                      <th className="px-6 py-3.5">Company Name</th>
                      <th className="px-6 py-3.5">Job Role</th>
                      <th className="px-6 py-3.5">Package offered</th>
                      <th className="px-6 py-3.5">Min CGPA required</th>
                      <th className="px-6 py-3.5">Skills Required</th>
                      <th className="px-6 py-3.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                    {filteredCompanies.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                        <td className="px-6 py-3.5 font-semibold text-slate-500">#{c.id}</td>
                        <td className="px-6 py-3.5 font-bold text-slate-850 dark:text-white capitalize">{c.name}</td>
                        <td className="px-6 py-3.5">{c.job_role}</td>
                        <td className="px-6 py-3.5 font-semibold text-primary-500">{c.package_offered} LPA</td>
                        <td className="px-6 py-3.5">{c.min_cgpa}</td>
                        <td className="px-6 py-3.5 max-w-xs truncate">{c.required_skills.join(', ')}</td>
                        <td className="px-6 py-3.5">
                          <button
                            onClick={() => handleDeleteCompany(c.id)}
                            className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-955/20 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: PLACEMENT REGISTRY */}
          {activeTab === 'placements' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Form log placement */}
              <form onSubmit={handleLogPlacement} className="lg:col-span-1 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-800 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800/80">Log Placement Record</h3>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Select Student</label>
                  <select
                    value={placementForm.student_id}
                    onChange={(e) => setPlacementForm({ ...placementForm, student_id: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-1 focus:ring-primary-500 text-slate-800 dark:text-slate-350"
                  >
                    <option value="">-- Choose student --</option>
                    {students.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.branch})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Select Company</label>
                  <select
                    value={placementForm.company_id}
                    onChange={(e) => setPlacementForm({ ...placementForm, company_id: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-1 focus:ring-primary-500 text-slate-850 dark:text-slate-350"
                  >
                    <option value="">-- Choose company --</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.job_role})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Offered Package (LPA)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="e.g. 12.5"
                    value={placementForm.package_lpa}
                    onChange={(e) => setPlacementForm({ ...placementForm, package_lpa: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:ring-1 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Placement Year</label>
                  <input
                    type="number"
                    required
                    value={placementForm.placed_year}
                    onChange={(e) => setPlacementForm({ ...placementForm, placed_year: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:ring-1 focus:ring-primary-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg text-xs transition-all mt-2"
                >
                  Register Student as Placed
                </button>
              </form>

              {/* Placements historical table */}
              <div className="lg:col-span-2 space-y-4">
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-450 dark:text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                        <th className="px-6 py-3.5">Student</th>
                        <th className="px-6 py-3.5">Branch</th>
                        <th className="px-6 py-3.5">Placed Company</th>
                        <th className="px-6 py-3.5">Package</th>
                        <th className="px-6 py-3.5">Year</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-700 dark:text-slate-300">
                      {placements.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-6 py-8 text-center italic text-slate-400">No placements registered yet. Add records in the log form.</td>
                        </tr>
                      ) : (
                        placements.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                            <td className="px-6 py-3.5 font-bold text-slate-800 dark:text-white capitalize">{p.student_name}</td>
                            <td className="px-6 py-3.5">{p.student_branch}</td>
                            <td className="px-6 py-3.5 font-semibold capitalize text-emerald-600">{p.company_name}</td>
                            <td className="px-6 py-3.5 font-bold text-slate-800 dark:text-slate-300">{p.package_lpa} LPA</td>
                            <td className="px-6 py-3.5">{p.placed_year}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* ----------------- MODALS ----------------- */}

      {/* Student Modal */}
      {showStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Register Student</h3>
              <button onClick={() => setShowStudentModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCreateStudent} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John"
                    value={studentForm.name}
                    onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Branch</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Computer Science"
                    value={studentForm.branch}
                    onChange={(e) => setStudentForm({ ...studentForm, branch: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">CGPA (0-10)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="8.5"
                    value={studentForm.cgpa}
                    onChange={(e) => setStudentForm({ ...studentForm, cgpa: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Interview Score (1-10)</label>
                  <input
                    type="number"
                    required
                    placeholder="8"
                    value={studentForm.communication_score}
                    onChange={(e) => setStudentForm({ ...studentForm, communication_score: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-800/80" />

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="student@college.edu"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Username</label>
                <input
                  type="text"
                  required
                  placeholder="username"
                  value={studentForm.username}
                  onChange={(e) => setStudentForm({ ...studentForm, username: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-505 focus:ring-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Password</label>
                <input
                  type="password"
                  required
                  placeholder="password"
                  value={studentForm.password}
                  onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-primary-600 hover:bg-primary-550 text-white font-semibold rounded-lg text-xs transition-colors mt-2">
                Register Student
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Company Modal */}
      {showCompanyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-slate-800 dark:text-white">Add Company Listing</h3>
              <button onClick={() => setShowCompanyModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleCreateCompany} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Company Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Oracle"
                    value={companyForm.name}
                    onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Industry</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Technology"
                    value={companyForm.industry}
                    onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Job Role</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Software Developer"
                    value={companyForm.job_role}
                    onChange={(e) => setCompanyForm({ ...companyForm, job_role: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Offered Package (LPA)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="12.0"
                    value={companyForm.package_offered}
                    onChange={(e) => setCompanyForm({ ...companyForm, package_offered: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Min CGPA</label>
                  <input
                    type="number"
                    step="0.01"
                    value={companyForm.min_cgpa}
                    onChange={(e) => setCompanyForm({ ...companyForm, min_cgpa: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Min Projects</label>
                  <input
                    type="number"
                    value={companyForm.min_projects}
                    onChange={(e) => setCompanyForm({ ...companyForm, min_projects: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Min Intern</label>
                  <input
                    type="number"
                    value={companyForm.min_internships}
                    onChange={(e) => setCompanyForm({ ...companyForm, min_internships: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Required Skills (Comma-separated)</label>
                <textarea
                  rows="2"
                  placeholder="e.g. React, Node.js, SQL"
                  value={companyForm.required_skills}
                  onChange={(e) => setCompanyForm({ ...companyForm, required_skills: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:ring-1 focus:ring-primary-500"
                />
              </div>

              <button type="submit" className="w-full py-2.5 bg-primary-600 hover:bg-primary-550 text-white font-semibold rounded-lg text-xs transition-colors mt-2">
                Add Company Listing
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
