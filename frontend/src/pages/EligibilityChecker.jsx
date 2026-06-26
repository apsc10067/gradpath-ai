import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Building2, CheckCircle2, XCircle, AlertCircle, Search } from 'lucide-react';

export default function EligibilityChecker() {
  const { apiFetch } = useApp();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEligible, setFilterEligible] = useState('all'); // all, eligible, ineligible

  useEffect(() => {
    fetchEligibility();
  }, []);

  const fetchEligibility = async () => {
    try {
      const res = await apiFetch('/companies/eligibility');
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } catch (err) {
      console.error("Failed to load company eligibility details:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = data.filter(item => {
    const matchesSearch = item.company.name.toLowerCase().includes(search.toLowerCase()) ||
                          item.company.job_role.toLowerCase().includes(search.toLowerCase());
    
    if (filterEligible === 'eligible') {
      return matchesSearch && item.eligible;
    } else if (filterEligible === 'ineligible') {
      return matchesSearch && !item.eligible;
    }
    return matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <Building2 className="h-6 w-6 text-primary-500" />
          Company Eligibility Checker
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Review placement requirements of registered companies and verify if your current profile matches their cutoffs.
        </p>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-905 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm w-full">
        <div className="relative w-full sm:max-w-xs">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="Search by company or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setFilterEligible('all')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold border transition-all
              ${filterEligible === 'all'
                ? 'bg-slate-900 dark:bg-primary-600 text-white border-transparent'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-850 hover:bg-slate-50'}
            `}
          >
            Show All
          </button>
          <button
            onClick={() => setFilterEligible('eligible')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold border transition-all
              ${filterEligible === 'eligible'
                ? 'bg-emerald-600 text-white border-transparent shadow-md shadow-emerald-500/10'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-850 hover:bg-slate-50'}
            `}
          >
            Eligible
          </button>
          <button
            onClick={() => setFilterEligible('ineligible')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-semibold border transition-all
              ${filterEligible === 'ineligible'
                ? 'bg-rose-600 text-white border-transparent shadow-md shadow-rose-500/10'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-850 hover:bg-slate-50'}
            `}
          >
            Not Eligible
          </button>
        </div>
      </div>

      {/* Grid of Listings */}
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
        </div>
      ) : filteredData.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-850 rounded-2xl bg-white dark:bg-slate-900">
          <Building2 className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <h4 className="font-bold text-slate-800 dark:text-white">No Companies Found</h4>
          <p className="text-xs text-slate-400 mt-1">Try modifying your search query or criteria filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredData.map((item) => {
            const comp = item.company;
            return (
              <div 
                key={comp.id} 
                className={`p-6 rounded-2xl border bg-white dark:bg-slate-900 shadow-sm flex flex-col justify-between relative overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md
                  ${item.eligible 
                    ? 'border-slate-200 dark:border-slate-800' 
                    : 'border-slate-200 dark:border-slate-800'
                  }
                `}
              >
                {/* Status indicator pill */}
                <div className="absolute top-4 right-4">
                  {item.eligible ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Eligible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                      <XCircle className="h-3.5 w-3.5" />
                      Not Eligible
                    </span>
                  )}
                </div>

                <div>
                  {/* Industry and Company Name */}
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{comp.industry}</span>
                  <h3 className="text-lg font-bold text-slate-850 dark:text-white mt-1 pr-24 leading-snug">{comp.name}</h3>
                  <p className="text-sm font-semibold text-primary-500 dark:text-primary-400 mt-1">{comp.job_role}</p>

                  <hr className="border-slate-100 dark:border-slate-800/80 my-4" />

                  {/* Cutoff Details */}
                  <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 text-xs mb-4">
                    <div>
                      <span className="text-slate-400 block font-medium">Min CGPA</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{comp.min_cgpa}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Package (LPA)</span>
                      <span className="font-bold text-slate-850 dark:text-white">{comp.package_offered} LPA</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Min Projects</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{comp.min_projects} required</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Min Internships</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">{comp.min_internships} required</span>
                    </div>
                  </div>

                  {/* Required Skills list */}
                  <div className="mb-4">
                    <span className="text-xs text-slate-400 block font-medium mb-1.5">Required Skills:</span>
                    <div className="flex flex-wrap gap-1">
                      {comp.required_skills.map((s, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Missing Requirements List */}
                {!item.eligible && item.missing_requirements.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 bg-rose-500/5 -mx-6 -mb-6 px-6 py-4">
                    <span className="text-[10px] text-rose-500 font-bold uppercase tracking-wider flex items-center gap-1 mb-1.5">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      Gaps to fill:
                    </span>
                    <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1 pl-1">
                      {item.missing_requirements.map((req, idx) => (
                        <li key={idx} className="list-disc list-inside leading-snug">{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
