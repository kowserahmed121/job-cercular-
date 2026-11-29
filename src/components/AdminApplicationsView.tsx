import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownUp,
  Award,
  Briefcase,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Eye,
  FileText,
  Filter,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { api } from '../api';
import type {
  ApplicationStatus,
  Circular,
  JobApplication,
  MasterData,
} from '../types';
import { ApplicationStatusBadge } from './StatusBadge';

interface AdminApplicationsViewProps {
  circulars: Circular[];
  masterData: MasterData;
  onEditInForm: (app: JobApplication) => void;
}

const STATUS_TABS: Array<ApplicationStatus | 'All'> = [
  'All',
  'Pending',
  'Processing',
  'Shortlisted',
  'Approved',
  'Rejected',
];

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Pending',
  'Processing',
  'Shortlisted',
  'Approved',
  'Rejected',
];

function calcMeritIndex(app: JobApplication): string {
  const ssc = app.ssc?.gpa ? (app.ssc.gpa / (app.ssc.scale || 5)) * 25 : 0;
  const hsc = app.hsc?.gpa ? (app.hsc.gpa / (app.hsc.scale || 5)) * 25 : 0;
  const bach = app.bachelorCgpa ? (app.bachelorCgpa / 4) * 30 : 0;
  const mast = app.masterCgpa ? (app.masterCgpa / 4) * 10 : 0;
  const exp = Math.min(app.experienceYears || 0, 5) * 2;
  return (ssc + hsc + bach + mast + exp).toFixed(1);
}

function calcAge(dob: string): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export function AdminApplicationsView({
  circulars,
  masterData,
  onEditInForm,
}: AdminApplicationsViewProps) {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [countsByStatus, setCountsByStatus] = useState<Record<ApplicationStatus | 'All', number>>({
    All: 0,
    Pending: 0,
    Processing: 0,
    Shortlisted: 0,
    Approved: 0,
    Rejected: 0,
  });
  const [loading, setLoading] = useState(true);

  // Core Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'All'>('All');
  const [circularId, setCircularId] = useState('all');
  const [branch, setBranch] = useState('all');
  const [postId, setPostId] = useState('all');
  const [universityBoard, setUniversityBoard] = useState('all');
  const [institutionName, setInstitutionName] = useState('all');
  const [department, setDepartment] = useState('all');
  const [gender, setGender] = useState('all');

  // High-Volume Shortlisting Cutoffs
  const [minSscGpa, setMinSscGpa] = useState('');
  const [minHscGpa, setMinHscGpa] = useState('');
  const [minBachelorCgpa, setMinBachelorCgpa] = useState('');
  const [minMasterCgpa, setMinMasterCgpa] = useState('');
  const [minExpYears, setMinExpYears] = useState('');
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [maxExpectedSalary, setMaxExpectedSalary] = useState('');
  const [homeDistrict, setHomeDistrict] = useState('all');
  const [noticePeriod, setNoticePeriod] = useState('all');
  const [skill, setSkill] = useState('all');
  const [sscBoard, setSscBoard] = useState('all');
  const [minJobsCount, setMinJobsCount] = useState('');
  const [hasAchievement, setHasAchievement] = useState('all');
  const [achievementType, setAchievementType] = useState('all');
  const [responsibilityTag, setResponsibilityTag] = useState('all');

  const [sortBy, setSortBy] = useState('meritScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(true);

  // Bulk Shortlist Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkBusy, setBulkBusy] = useState(false);

  // Detail Drawer
  const [selectedApp, setSelectedApp] = useState<JobApplication | null>(null);
  const [drawerStatus, setDrawerStatus] = useState<ApplicationStatus>('Pending');
  const [drawerNote, setDrawerNote] = useState('');
  const [drawerAllowEdit, setDrawerAllowEdit] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.queryApplications({
        search,
        status: statusFilter,
        circularId,
        branch,
        postId,
        universityBoard,
        institutionName,
        department,
        gender,
        homeDistrict,
        noticePeriod,
        skill,
        sscBoard,
        minSscGpa,
        minHscGpa,
        minBachelorCgpa,
        minMasterCgpa,
        minExpYears,
        minAge,
        maxAge,
        maxExpectedSalary,
        minJobsCount,
        hasAchievement,
        achievementType,
        responsibilityTag,
        sortBy,
        sortOrder,
      });
      setApplications(res.applications);
      setCountsByStatus(res.countsByStatus);
      setSelectedIds((prev) => prev.filter((id) => res.applications.some((a) => a.id === id)));
    } finally {
      setLoading(false);
    }
  }, [
    search,
    statusFilter,
    circularId,
    branch,
    postId,
    universityBoard,
    institutionName,
    department,
    gender,
    homeDistrict,
    noticePeriod,
    skill,
    sscBoard,
    minSscGpa,
    minHscGpa,
    minBachelorCgpa,
    minMasterCgpa,
    minExpYears,
    minAge,
    maxAge,
    maxExpectedSalary,
    minJobsCount,
    hasAchievement,
    achievementType,
    responsibilityTag,
    sortBy,
    sortOrder,
  ]);

  useEffect(() => {
    const t = setTimeout(() => {
      loadApplications();
    }, 120);
    return () => clearTimeout(t);
  }, [loadApplications]);

  const allPosts = useMemo(() => {
    const targetCirculars =
      circularId === 'all' ? circulars : circulars.filter((c) => c.id === circularId);
    const map = new Map<
      string,
      { id: string; name: string; minSscGpa?: number | null; minHscGpa?: number | null; minBachelorCgpa?: number | null }
    >();
    targetCirculars.forEach((c) =>
      c.posts.forEach((p) =>
        map.set(p.id, {
          id: p.id,
          name: p.name,
          minSscGpa: p.minSscGpa,
          minHscGpa: p.minHscGpa,
          minBachelorCgpa: p.minBachelorCgpa,
        })
      )
    );
    return Array.from(map.values());
  }, [circulars, circularId]);

  const selectedPostMeta = useMemo(
    () => (postId === 'all' ? null : allPosts.find((p) => p.id === postId) || null),
    [allPosts, postId]
  );

  const allBranches = useMemo(() => {
    const set = new Set<string>(masterData.allBranches);
    circulars.forEach((c) => c.branches.forEach((b) => set.add(b)));
    return Array.from(set);
  }, [circulars, masterData.allBranches]);

  const filterInstitutions = useMemo(() => {
    const list =
      universityBoard === 'all'
        ? masterData.institutions
        : masterData.institutions.filter((i) => i.boardType === universityBoard);
    return list.map((i) => i.name);
  }, [masterData.institutions, universityBoard]);

  const filterDepartments = useMemo(() => {
    const set = new Set<string>();
    const insts =
      institutionName !== 'all'
        ? masterData.institutions.filter((i) => i.name === institutionName)
        : masterData.institutions;
    insts.forEach((i) => i.departments.forEach((d) => set.add(d)));
    applications.forEach((a) => {
      if (a.department && a.department !== 'N/A') set.add(a.department);
    });
    return Array.from(set).sort();
  }, [masterData.institutions, institutionName, applications]);

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCircularId('all');
    setBranch('all');
    setPostId('all');
    setUniversityBoard('all');
    setInstitutionName('all');
    setDepartment('all');
    setGender('all');
    setMinSscGpa('');
    setMinHscGpa('');
    setMinBachelorCgpa('');
    setMinMasterCgpa('');
    setMinExpYears('');
    setMinAge('');
    setMaxAge('');
    setMaxExpectedSalary('');
    setHomeDistrict('all');
    setNoticePeriod('all');
    setSkill('all');
    setSscBoard('all');
    setMinJobsCount('');
    setHasAchievement('all');
    setAchievementType('all');
    setResponsibilityTag('all');
    setSortBy('meritScore');
    setSortOrder('desc');
  };

  const applyPostBenchmarks = () => {
    if (!selectedPostMeta) return;
    if (selectedPostMeta.minSscGpa != null) setMinSscGpa(String(selectedPostMeta.minSscGpa));
    if (selectedPostMeta.minHscGpa != null) setMinHscGpa(String(selectedPostMeta.minHscGpa));
    if (selectedPostMeta.minBachelorCgpa != null) {
      setMinBachelorCgpa(String(selectedPostMeta.minBachelorCgpa));
    }
    setSortBy('meritScore');
    setSortOrder('desc');
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectTopN = (n: number) => {
    setSelectedIds(applications.slice(0, n).map((a) => a.id));
  };

  const handleBulkStatus = async (status: ApplicationStatus) => {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      await api.bulkUpdateApplicationStatus(selectedIds, status);
      setSelectedIds([]);
      await loadApplications();
    } finally {
      setBulkBusy(false);
    }
  };

  const handleQuickStatusChange = async (app: JobApplication, newStatus: ApplicationStatus) => {
    const updated = await api.updateApplicationStatus(app.id, newStatus);
    setApplications((prev) => prev.map((a) => (a.id === app.id ? updated : a)));
    if (selectedApp?.id === app.id) {
      setSelectedApp(updated);
      setDrawerStatus(updated.status);
    }
    loadApplications();
  };

  const openDrawer = (app: JobApplication) => {
    setSelectedApp(app);
    setDrawerStatus(app.status);
    setDrawerNote(app.adminNote || '');
    setDrawerAllowEdit(app.allowApplicantEdit);
  };

  const handleSaveDrawerStatus = async () => {
    if (!selectedApp) return;
    setSavingStatus(true);
    try {
      const updated = await api.updateApplicationStatus(
        selectedApp.id,
        drawerStatus,
        drawerNote,
        drawerAllowEdit
      );
      setSelectedApp(updated);
      await loadApplications();
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDeleteApp = async (id: string) => {
    await api.deleteApplication(id);
    if (selectedApp?.id === id) setSelectedApp(null);
    await loadApplications();
  };

  const exportCsv = () => {
    const headers = [
      'Tracking ID',
      'Merit Index',
      'Circular',
      'Branch',
      'Post',
      'Name',
      'Gender',
      'DOB',
      'Home District',
      'SSC Exam/Board/Year/GPA',
      'HSC Exam/Board/Year/GPA',
      'University/Board',
      'Institution',
      'Department',
      'Bachelor Subject',
      'Bachelor CGPA',
      'Master Subject',
      'Master CGPA',
      'Skills',
      'Experience Years',
      'Jobs Count',
      'Achievements Count',
      'Work Experience & Achievements Summary',
      'Expected Salary',
      'Notice Period',
      'Contact',
      'Email',
      'Status',
      'Applied At',
    ];
    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = applications.map((a) => {
      const workExps = a.workExperiences || [];
      const achCount = workExps.filter((w) => w.hasAchievement).length;
      const expSummary = workExps
        .map(
          (w, i) =>
            `#${i + 1} ${w.designation} @ ${w.organization} (${w.durationYears}y)${
              w.hasAchievement ? ` [Achievement: ${w.achievementType || ''} - ${w.achievementDetails || ''}]` : ''
            }`
        )
        .join(' | ');
      return [
        a.trackingId,
        calcMeritIndex(a),
        a.circularTitle,
        a.branch,
        a.postName,
        a.applicantName,
        a.gender,
        a.dateOfBirth,
        a.homeDistrict,
        `${a.ssc?.examType || ''} ${a.ssc?.board || ''} (${a.ssc?.passingYear || ''}) GPA ${a.ssc?.gpa ?? ''}`,
        `${a.hsc?.examType || ''} ${a.hsc?.board || ''} (${a.hsc?.passingYear || ''}) GPA ${a.hsc?.gpa ?? ''}`,
        a.universityBoard,
        a.institutionName,
        a.department,
        a.bachelorSubject,
        a.bachelorCgpa ?? '',
        a.masterSubject,
        a.masterCgpa ?? '',
        (a.skills || []).join('; '),
        a.experienceYears,
        workExps.length,
        achCount,
        expSummary,
        a.expectedSalary ?? '',
        a.noticePeriod,
        a.contactNumber,
        a.email,
        a.status,
        a.createdAt,
      ]
        .map(escape)
        .join(',');
    });
    const csv = [headers.map(escape).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `shortlisted-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const toggleColumnSort = (col: string) => {
    if (sortBy === col) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  const selectedIndex = selectedApp
    ? applications.findIndex((a) => a.id === selectedApp.id)
    : -1;

  const navigateDrawer = (offset: -1 | 1) => {
    if (selectedIndex === -1) return;
    const next = applications[selectedIndex + offset];
    if (next) openDrawer(next);
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 space-y-5">
      {/* Executive 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs px-4 py-3.5">
          <div className="text-xs text-slate-500">Total Applications</div>
          <div className="text-2xl font-bold font-mono-tabular text-slate-900 mt-1">
            {countsByStatus.All}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs px-4 py-3.5">
          <div className="text-xs text-slate-500">Pending Review</div>
          <div className="text-2xl font-bold font-mono-tabular text-amber-700 mt-1">
            {countsByStatus.Pending}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs px-4 py-3.5">
          <div className="text-xs text-slate-500">Processing & Shortlisted</div>
          <div className="text-2xl font-bold font-mono-tabular text-[#00796B] mt-1">
            {countsByStatus.Processing + countsByStatus.Shortlisted}
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs px-4 py-3.5">
          <div className="text-xs text-slate-500">Approved / Selected</div>
          <div className="text-2xl font-bold font-mono-tabular text-emerald-700 mt-1">
            {countsByStatus.Approved}
          </div>
        </div>
      </div>

      {/* Header + Filter Console */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-base font-bold text-slate-900">
              High-Volume Shortlisting, Cutoff Filtering & Sorting
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Narrow down thousands of applications to your top candidates using SSC/HSC GPA, Honours/Masters CGPA, Experience, Salary, Skills, and Merit Ranking.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedPostMeta && (
              <button
                type="button"
                onClick={applyPostBenchmarks}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#00796B] bg-[#00897B]/10 border border-[#00897B]/30 hover:bg-[#00897B]/15 rounded-md"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Apply Post Cutoffs
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              <Filter className="w-3.5 h-3.5" />
              {showAdvancedFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
            <button
              type="button"
              onClick={exportCsv}
              disabled={applications.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] disabled:opacity-50 rounded-md"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV ({applications.length})
            </button>
          </div>
        </div>

        {/* Status Segmented Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
          {STATUS_TABS.map((st) => {
            const active = statusFilter === st;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{st}</span>
                <span className="font-mono-tabular text-[11px] text-slate-500">
                  ({countsByStatus[st] ?? 0})
                </span>
              </button>
            );
          })}
        </div>

        {/* Quick HR Shortlist Presets */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-medium">Quick Presets:</span>
          <button
            type="button"
            onClick={() => {
              setMinSscGpa('5.0');
              setMinHscGpa('5.0');
              setSortBy('meritScore');
              setSortOrder('desc');
            }}
            className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium"
          >
            Golden GPA (SSC+HSC 5.00)
          </button>
          <button
            type="button"
            onClick={() => {
              setUniversityBoard('Public University');
              setMinBachelorCgpa('3.50');
              setSortBy('bachelorCgpa');
              setSortOrder('desc');
            }}
            className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium"
          >
            Public Univ + CGPA 3.50+
          </button>
          <button
            type="button"
            onClick={() => {
              setMinExpYears('2');
              setSortBy('experienceYears');
              setSortOrder('desc');
            }}
            className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium"
          >
            2+ Years Experienced
          </button>
          <button
            type="button"
            onClick={() => {
              setNoticePeriod('Immediate');
            }}
            className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium"
          >
            Immediate Joiners
          </button>
          <button
            type="button"
            onClick={() => {
              setHasAchievement('yes');
              setSortBy('achievementsCount');
              setSortOrder('desc');
            }}
            className="px-2.5 py-1 rounded-md border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 font-medium"
          >
            With Special Achievements
          </button>
        </div>

        {/* Multi-Criteria Filter & Cutoff Grid */}
        {showAdvancedFilters && (
          <div className="pt-2 space-y-4">
            {/* Row A: Primary Scope & University Filters */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, ID, phone, email, district, subject, skill..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                />
              </div>

              <select
                value={circularId}
                onChange={(e) => {
                  setCircularId(e.target.value);
                  setPostId('all');
                }}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Circulars</option>
                {circulars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>

              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Branches</option>
                {allBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>

              <select
                value={postId}
                onChange={(e) => setPostId(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Posts</option>
                {allPosts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                value={universityBoard}
                onChange={(e) => {
                  setUniversityBoard(e.target.value);
                  setInstitutionName('all');
                }}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All University / Board Types</option>
                {masterData.defaultUniversityBoardOptions.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>

              <select
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Universities / Institutions</option>
                {filterInstitutions.map((inst) => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
              </select>

              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
              >
                <option value="all">All Departments</option>
                {filterDepartments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Row B: Academic GPA Cutoffs, Experience, Age, Salary, District & Skills */}
            <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Academic Cutoffs & Screening Criteria
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset All Filters
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Min SSC GPA (5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={minSscGpa}
                    onChange={(e) => setMinSscGpa(e.target.value)}
                    placeholder="e.g. 4.5"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Min HSC GPA (5.0)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={minHscGpa}
                    onChange={(e) => setMinHscGpa(e.target.value)}
                    placeholder="e.g. 4.5"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Min Bach CGPA (4.0)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="4"
                    value={minBachelorCgpa}
                    onChange={(e) => setMinBachelorCgpa(e.target.value)}
                    placeholder="e.g. 3.25"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Min Mast CGPA (4.0)</label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    max="4"
                    value={minMasterCgpa}
                    onChange={(e) => setMinMasterCgpa(e.target.value)}
                    placeholder="e.g. 3.50"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Min Experience (Yrs)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={minExpYears}
                    onChange={(e) => setMinExpYears(e.target.value)}
                    placeholder="e.g. 2"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Max Salary (BDT)</label>
                  <input
                    type="number"
                    step="1000"
                    min="0"
                    value={maxExpectedSalary}
                    onChange={(e) => setMaxExpectedSalary(e.target.value)}
                    placeholder="e.g. 35000"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Min Age</label>
                  <input
                    type="number"
                    min="18"
                    max="65"
                    value={minAge}
                    onChange={(e) => setMinAge(e.target.value)}
                    placeholder="22"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Max Age</label>
                  <input
                    type="number"
                    min="18"
                    max="65"
                    value={maxAge}
                    onChange={(e) => setMaxAge(e.target.value)}
                    placeholder="35"
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Home District</label>
                  <select
                    value={homeDistrict}
                    onChange={(e) => setHomeDistrict(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="all">All Districts</option>
                    {masterData.districts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Required Skill</label>
                  <select
                    value={skill}
                    onChange={(e) => setSkill(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="all">Any Skill</option>
                    {masterData.defaultSkillOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Notice Period</label>
                  <select
                    value={noticePeriod}
                    onChange={(e) => setNoticePeriod(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="all">Any</option>
                    <option value="Immediate">Immediate</option>
                    <option value="15 Days">15 Days</option>
                    <option value="1 Month">1 Month</option>
                    <option value="2 Months+">2 Months+</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Gender & SSC Board</label>
                  <div className="flex gap-1">
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-1/2 px-1.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="all">Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                    <select
                      value={sscBoard}
                      onChange={(e) => setSscBoard(e.target.value)}
                      className="w-1/2 px-1.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      <option value="all">Board</option>
                      {masterData.educationBoards.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Previous Jobs Count</label>
                  <select
                    value={minJobsCount}
                    onChange={(e) => setMinJobsCount(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="">Any Jobs</option>
                    <option value="1">1+ Jobs</option>
                    <option value="2">2+ Jobs</option>
                    <option value="3">3+ Jobs</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 mb-1">Special Achievement</label>
                  <select
                    value={hasAchievement}
                    onChange={(e) => setHasAchievement(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="all">Any</option>
                    <option value="yes">With Achievement Only</option>
                    <option value="no">Without Achievement</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-600 mb-1">Achievement Category</label>
                  <select
                    value={achievementType}
                    onChange={(e) => {
                      setAchievementType(e.target.value);
                      if (e.target.value !== 'all') setHasAchievement('yes');
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="all">All Achievement Types</option>
                    {masterData.defaultAchievementTypes.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-600 mb-1">Job Responsibility Area</label>
                  <select
                    value={responsibilityTag}
                    onChange={(e) => setResponsibilityTag(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md"
                  >
                    <option value="all">All Responsibility Areas</option>
                    {masterData.defaultResponsibilityTags.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Row C: Ranking & Top-N Bulk Shortlisting Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-700">Rank / Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md font-medium"
                >
                  <option value="meritScore">Academic Merit Index (SSC+HSC+CGPA+Exp)</option>
                  <option value="achievementsCount">Special Achievements Count</option>
                  <option value="jobsCount">Previous Jobs Count</option>
                  <option value="bachelorCgpa">Bachelor CGPA</option>
                  <option value="masterCgpa">Master CGPA</option>
                  <option value="sscGpa">SSC GPA</option>
                  <option value="hscGpa">HSC GPA</option>
                  <option value="experienceYears">Experience (Years)</option>
                  <option value="expectedSalary">Expected Salary</option>
                  <option value="createdAt">Applied Date</option>
                  <option value="applicantName">Applicant Name</option>
                </select>
                <button
                  type="button"
                  onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-md hover:bg-slate-50 inline-flex items-center gap-1"
                >
                  <ArrowDownUp className="w-3.5 h-3.5 text-slate-600" />
                  <span className="uppercase font-mono-tabular">{sortOrder}</span>
                </button>
              </div>

              {/* Quick Top-N Selection + Bulk Status Actions */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => selectTopN(5)}
                  disabled={applications.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium disabled:opacity-40"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-[#00897B]" />
                  Select Top 5
                </button>
                <button
                  type="button"
                  onClick={() => selectTopN(10)}
                  disabled={applications.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium disabled:opacity-40"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-[#00897B]" />
                  Select Top 10
                </button>

                {selectedIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pl-2 border-l border-slate-200">
                    <span className="font-semibold text-slate-700 tabular-nums">
                      {selectedIds.length} selected:
                    </span>
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() => handleBulkStatus('Processing')}
                      className="px-2.5 py-1.5 rounded bg-sky-600 hover:bg-sky-700 text-white font-medium"
                    >
                      Mark Processing
                    </button>
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() => handleBulkStatus('Shortlisted')}
                      className="px-2.5 py-1.5 rounded bg-[#00897B] hover:bg-[#00796B] text-white font-medium"
                    >
                      Shortlist Selected
                    </button>
                    <button
                      type="button"
                      disabled={bulkBusy}
                      onClick={() => handleBulkStatus('Rejected')}
                      className="px-2.5 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-white font-medium"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* High-Density Applications Data Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                <th className="py-3 px-3 w-8">
                  <input
                    type="checkbox"
                    checked={
                      applications.length > 0 &&
                      selectedIds.length === applications.length
                    }
                    onChange={(e) => {
                      if (e.target.checked) setSelectedIds(applications.map((a) => a.id));
                      else setSelectedIds([]);
                    }}
                    className="rounded border-slate-300 text-[#00897B]"
                  />
                </th>
                <th className="py-3 px-2.5">ID & Rank</th>
                <th
                  onClick={() => toggleColumnSort('applicantName')}
                  className="py-3 px-2.5 cursor-pointer hover:text-[#00796B]"
                >
                  Applicant & District
                </th>
                <th
                  onClick={() => toggleColumnSort('postName')}
                  className="py-3 px-2.5 cursor-pointer hover:text-[#00796B]"
                >
                  Post & Branch
                </th>
                <th
                  onClick={() => toggleColumnSort('bachelorCgpa')}
                  className="py-3 px-2.5 cursor-pointer hover:text-[#00796B]"
                >
                  Academic Results (SSC / HSC / Univ)
                </th>
                <th
                  onClick={() => toggleColumnSort('experienceYears')}
                  className="py-3 px-2.5 cursor-pointer hover:text-[#00796B]"
                >
                  Exp & Salary
                </th>
                <th className="py-3 px-2.5">CV</th>
                <th
                  onClick={() => toggleColumnSort('status')}
                  className="py-3 px-2.5 cursor-pointer hover:text-[#00796B]"
                >
                  Status
                </th>
                <th className="py-3 px-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-500">
                    Loading applications...
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center space-y-2">
                    <p className="text-sm font-medium text-slate-700">
                      No applications match your cutoff or filter criteria.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="px-3 py-1.5 text-xs font-medium text-[#00796B] border border-[#00897B]/40 rounded-md hover:bg-[#00897B]/5"
                    >
                      Clear All Cutoffs
                    </button>
                  </td>
                </tr>
              ) : (
                applications.map((app, index) => {
                  const age = calcAge(app.dateOfBirth);
                  const merit = calcMeritIndex(app);
                  const checked = selectedIds.includes(app.id);
                  return (
                    <tr
                      key={app.id}
                      className={`transition-colors ${
                        checked ? 'bg-[#00897B]/[0.05]' : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="py-3 px-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSelectRow(app.id)}
                          className="rounded border-slate-300 text-[#00897B]"
                        />
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <div className="font-mono-tabular font-semibold text-[#00796B]">
                          #{index + 1} · {app.trackingId}
                        </div>
                        <div className="font-mono-tabular text-[11px] text-slate-500 mt-0.5">
                          Merit: <strong className="text-slate-800">{merit}</strong>/100
                        </div>
                      </td>
                      <td className="py-3 px-2.5">
                        <div className="font-semibold text-slate-900">{app.applicantName}</div>
                        <div className="text-[11px] text-slate-500 font-mono-tabular">
                          {app.contactNumber} · {app.gender}
                          {age !== null ? ` · ${age}y` : ''}
                          {app.homeDistrict ? ` · ${app.homeDistrict}` : ''}
                        </div>
                      </td>
                      <td className="py-3 px-2.5 max-w-[180px]">
                        <div className="font-medium text-slate-900 truncate" title={app.postName}>
                          {app.postName}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{app.branch}</div>
                      </td>
                      <td className="py-3 px-2.5 max-w-[260px]">
                        <div className="font-mono-tabular text-[11px] font-semibold text-slate-900">
                          SSC {app.ssc?.gpa != null ? app.ssc.gpa.toFixed(2) : '—'} · HSC{' '}
                          {app.hsc?.gpa != null ? app.hsc.gpa.toFixed(2) : '—'} · Hon{' '}
                          {app.bachelorCgpa != null ? app.bachelorCgpa.toFixed(2) : '—'}
                          {app.masterCgpa != null ? ` · Mst ${app.masterCgpa.toFixed(2)}` : ''}
                        </div>
                        <div className="text-[11px] text-slate-600 truncate" title={app.institutionName}>
                          {app.institutionName} ({app.department})
                        </div>
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <div className="font-mono-tabular font-medium text-slate-800">
                          {app.experienceYears ?? 0} yrs ({app.noticePeriod || 'Immediate'})
                        </div>
                        <div className="font-mono-tabular text-[11px] text-slate-500">
                          {app.expectedSalary ? `${app.expectedSalary.toLocaleString()} BDT` : 'Salary N/A'}
                          {(app.workExperiences?.length || 0) > 0 && (
                            <>
                              {' · '}
                              <span>{app.workExperiences.length} jobs</span>
                            </>
                          )}
                          {(app.workExperiences || []).some((w) => w.hasAchievement) && (
                            <>
                              {' · '}
                              <span className="text-amber-700 font-semibold">
                                {(app.workExperiences || []).filter((w) => w.hasAchievement).length} achv
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        {app.cv ? (
                          <a
                            href={app.cv.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#00796B] hover:underline font-medium"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            CV
                          </a>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <select
                          value={app.status}
                          onChange={(e) =>
                            handleQuickStatusChange(app, e.target.value as ApplicationStatus)
                          }
                          className="px-2 py-1 text-xs font-medium bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-2.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDrawer(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Review
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditInForm(app)}
                            className="p-1.5 text-slate-600 hover:text-[#00796B] border border-slate-200 rounded hover:bg-slate-50"
                            title="Modify application"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Application Review & Status Drawer */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex justify-end">
          <div className="bg-white w-full max-w-xl h-full overflow-y-auto shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono-tabular text-xs font-bold text-[#00796B]">
                    {selectedApp.trackingId}
                  </span>
                  <ApplicationStatusBadge status={selectedApp.status} />
                  <span className="font-mono-tabular text-xs text-slate-500">
                    Merit {calcMeritIndex(selectedApp)}/100
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {selectedApp.applicantName}
                </h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={selectedIndex <= 0}
                  onClick={() => navigateDrawer(-1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
                  title="Previous applicant"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={selectedIndex === -1 || selectedIndex >= applications.length - 1}
                  onClick={() => navigateDrawer(1)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded hover:bg-slate-50 disabled:opacity-40"
                  title="Next applicant"
                >
                  Next
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6 flex-1 text-xs">
              {/* Status Decision Box */}
              <div className="p-4 rounded-md bg-slate-50 border border-slate-200 space-y-3">
                <div className="font-bold text-slate-900 text-sm">
                  Update Application Status
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-medium mb-1">Status</label>
                    <select
                      value={drawerStatus}
                      onChange={(e) => setDrawerStatus(e.target.value as ApplicationStatus)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs font-medium"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer text-slate-700">
                      <input
                        type="checkbox"
                        checked={drawerAllowEdit}
                        onChange={(e) => setDrawerAllowEdit(e.target.checked)}
                        className="rounded border-slate-300 text-[#00897B]"
                      />
                      Allow applicant to edit/modify
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">
                    Reviewer Note (visible in Applicant Dashboard)
                  </label>
                  <textarea
                    rows={2}
                    value={drawerNote}
                    onChange={(e) => setDrawerNote(e.target.value)}
                    placeholder="e.g. Shortlisted for demo lecture on 12 Dec..."
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => handleDeleteApp(selectedApp.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 rounded-md"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Application
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDrawerStatus}
                    disabled={savingStatus}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-md"
                  >
                    {savingStatus ? 'Saving...' : 'Save Status Update'}
                  </button>
                </div>
              </div>

              {/* Candidate Profile Summary */}
              <div className="flex items-start gap-4">
                {selectedApp.photo ? (
                  <img
                    src={selectedApp.photo.url}
                    alt={selectedApp.applicantName}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-md object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                    <User className="w-7 h-7" />
                  </div>
                )}
                <div className="space-y-1">
                  <div className="font-semibold text-slate-900 text-sm">
                    {selectedApp.postName}
                  </div>
                  <div className="text-slate-600">
                    Branch: <strong>{selectedApp.branch}</strong> · District:{' '}
                    <strong>{selectedApp.homeDistrict || '—'}</strong>
                  </div>
                  <div className="text-slate-600 font-mono-tabular">
                    Phone: {selectedApp.contactNumber} · DOB: {selectedApp.dateOfBirth}
                  </div>
                  <div className="text-slate-600 font-mono-tabular">
                    Expected Salary:{' '}
                    <strong>
                      {selectedApp.expectedSalary
                        ? `${selectedApp.expectedSalary.toLocaleString()} BDT`
                        : 'N/A'}
                    </strong>{' '}
                    · Notice: <strong>{selectedApp.noticePeriod || 'Immediate'}</strong>
                  </div>
                  {selectedApp.cv && (
                    <a
                      href={selectedApp.cv.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded bg-[#00897B]/10 text-[#00796B] font-semibold hover:bg-[#00897B]/15"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Open Uploaded CV ({selectedApp.cv.originalName})
                    </a>
                  )}
                </div>
              </div>

              {/* SSC, HSC & University Academic Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-200 pt-4">
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block">SSC / Dakhil</span>
                  <span className="font-mono-tabular font-bold text-slate-900">
                    GPA {selectedApp.ssc?.gpa != null ? selectedApp.ssc.gpa.toFixed(2) : '—'} / 5.00
                  </span>
                  <span className="text-slate-600 block">
                    {[selectedApp.ssc?.examType, selectedApp.ssc?.board, selectedApp.ssc?.group, selectedApp.ssc?.passingYear]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
                <div className="p-3 rounded bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 block">HSC / Alim</span>
                  <span className="font-mono-tabular font-bold text-slate-900">
                    GPA {selectedApp.hsc?.gpa != null ? selectedApp.hsc.gpa.toFixed(2) : '—'} / 5.00
                  </span>
                  <span className="text-slate-600 block">
                    {[selectedApp.hsc?.examType, selectedApp.hsc?.board, selectedApp.hsc?.group, selectedApp.hsc?.passingYear]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">University / Board</span>
                  <span className="font-medium text-slate-900">{selectedApp.universityBoard}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">University & Department</span>
                  <span className="font-medium text-slate-900 block">
                    {selectedApp.institutionName}
                  </span>
                  <span className="text-slate-600">{selectedApp.department}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Bachelor's Result</span>
                  <span className="text-slate-800">
                    {selectedApp.bachelorSubject || '—'}{' '}
                    {selectedApp.bachelorCgpa != null && (
                      <strong className="font-mono-tabular">
                        (CGPA {selectedApp.bachelorCgpa.toFixed(2)})
                      </strong>
                    )}{' '}
                    {selectedApp.bachelorPassingYear && `· ${selectedApp.bachelorPassingYear}`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Master's Result</span>
                  <span className="text-slate-800">
                    {selectedApp.masterSubject || '—'}{' '}
                    {selectedApp.masterCgpa != null && (
                      <strong className="font-mono-tabular">
                        (CGPA {selectedApp.masterCgpa.toFixed(2)})
                      </strong>
                    )}{' '}
                    {selectedApp.masterPassingYear && `· ${selectedApp.masterPassingYear}`}
                  </span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-500 block">Skills & Special Qualifications</span>
                  <span className="text-slate-800">
                    {[...(selectedApp.skills || []), selectedApp.specialQualifications]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Present Address</span>
                  <span className="text-slate-800">{selectedApp.presentAddress}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Permanent Address</span>
                  <span className="text-slate-800">{selectedApp.permanentAddress}</span>
                </div>
              </div>

              {/* Work Experiences, Responsibilities & Achievements */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-slate-900 text-xs">
                    <Briefcase className="w-4 h-4 text-[#00897B]" />
                    <span>
                      Work Experiences & Achievements ({selectedApp.workExperiences?.length || 0})
                    </span>
                  </div>
                  <span className="font-mono-tabular text-[11px] text-slate-500">
                    Total: {selectedApp.experienceYears ?? 0} yrs
                  </span>
                </div>

                {!selectedApp.workExperiences || selectedApp.workExperiences.length === 0 ? (
                  <p className="text-xs text-slate-500">No detailed job history entries submitted.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedApp.workExperiences.map((we, idx) => (
                      <div
                        key={we.id || idx}
                        className="p-3.5 rounded-md border border-slate-200 bg-slate-50/60 space-y-2"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-semibold text-slate-900">
                            {idx + 1}. {we.designation} — {we.organization}
                          </div>
                          <span className="font-mono-tabular text-[11px] text-slate-500">
                            {we.durationYears} yrs
                            {we.startDate &&
                              ` (${we.startDate} – ${we.currentlyWorking ? 'Present' : we.endDate || 'N/A'})`}
                          </span>
                        </div>
                        {we.responsibilityTags && we.responsibilityTags.length > 0 && (
                          <div className="text-[11px] text-slate-600">
                            <span className="font-medium text-slate-700">Areas: </span>
                            {we.responsibilityTags.join(' · ')}
                          </div>
                        )}
                        {we.responsibilities && (
                          <p className="text-xs text-slate-700 leading-relaxed">
                            <span className="font-medium text-slate-800">Responsibilities: </span>
                            {we.responsibilities}
                          </p>
                        )}
                        {we.hasAchievement && (
                          <div className="p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-900 space-y-0.5">
                            <div className="flex items-center gap-1.5 font-semibold text-[11px]">
                              <Award className="w-3.5 h-3.5 text-amber-700" />
                              <span>Achievement: {we.achievementType || 'Special Recognition'}</span>
                            </div>
                            {we.achievementDetails && (
                              <p className="text-[11px] text-amber-800">{we.achievementDetails}</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
