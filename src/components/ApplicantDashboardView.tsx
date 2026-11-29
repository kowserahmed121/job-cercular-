import { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  FileText,
  History,
  Lock,
  Search,
  User,
} from 'lucide-react';
import { api } from '../api';
import type { ApplicationStatus, JobApplication } from '../types';
import { ApplicationStatusBadge } from './StatusBadge';

interface ApplicantDashboardViewProps {
  initialQuery?: string;
  recentTrackingIds: string[];
  onEditApplication: (app: JobApplication) => void;
}

const PROGRESS_STEPS = [
  { key: 'Submitted', label: 'Submitted' },
  { key: 'Pending', label: 'Pending Review' },
  { key: 'Processing', label: 'Processing' },
  { key: 'Decision', label: 'Final Decision' },
];

function getStepIndex(status: ApplicationStatus): number {
  switch (status) {
    case 'Pending':
      return 1;
    case 'Processing':
      return 2;
    case 'Shortlisted':
      return 2;
    case 'Approved':
    case 'Rejected':
      return 3;
    default:
      return 0;
  }
}

export function ApplicantDashboardView({
  initialQuery = '',
  recentTrackingIds,
  onEditApplication,
}: ApplicantDashboardViewProps) {
  const [query, setQuery] = useState(initialQuery || recentTrackingIds[0] || 'APP-2026-1001');
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSearch = async (term: string) => {
    const clean = term.trim();
    if (!clean) {
      setApplications([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.lookupApplications(clean);
      setApplications(res.applications);
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const target = initialQuery || recentTrackingIds[0] || 'APP-2026-1001';
    setQuery(target);
    runSearch(target);
  }, [initialQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">
      {/* Lookup Header Card */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 border-t-[3px] border-t-[#00897B]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Applicant Status Dashboard
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Track whether your application is Pending or Processing, view review notes, or modify your submitted information.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tracking ID, Phone (017...), or Email"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-[#00897B] hover:bg-[#00796B] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? 'Searching...' : 'Check Status'}
            </button>
          </form>
        </div>

        {/* Quick lookup chips for session / demo tracking IDs */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Quick lookup:</span>
          {Array.from(
            new Set([
              ...recentTrackingIds,
              'APP-2026-1001',
              'APP-2026-1002',
              'APP-2026-1003',
            ])
          ).map((tid) => (
            <button
              key={tid}
              type="button"
              onClick={() => {
                setQuery(tid);
                runSearch(tid);
              }}
              className={`px-2.5 py-1 rounded-md font-mono-tabular border transition-colors ${
                query === tid
                  ? 'bg-[#00897B]/10 border-[#00897B]/40 text-[#00796B] font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tid}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-md bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-lg border border-slate-200 p-8 space-y-4">
          <div className="h-5 w-48 bg-slate-100 rounded animate-pulse" />
          <div className="h-16 w-full bg-slate-100 rounded animate-pulse" />
        </div>
      ) : searched && applications.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-slate-800">No applications found</p>
          <p className="text-xs text-slate-500">
            Verify your Tracking ID (e.g. APP-2026-1001), mobile number, or email address and try again.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {applications.map((app) => {
            const activeStep = getStepIndex(app.status);
            return (
              <article
                key={app.id}
                className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden"
              >
                {/* Header */}
                <div className="p-5 border-b border-slate-100 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500">
                      <span className="font-mono-tabular font-semibold text-[#00796B]">
                        {app.trackingId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{app.circularTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-1">
                      {app.postName} — <span className="font-normal text-slate-600">{app.branch}</span>
                    </h2>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <ApplicationStatusBadge status={app.status} />
                    {app.allowApplicantEdit ? (
                      <button
                        type="button"
                        onClick={() => onEditApplication(app)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#00897B] hover:bg-[#00796B] rounded-md transition-colors whitespace-nowrap"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit / Modify
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs text-slate-500 bg-slate-100 rounded-md border border-slate-200">
                        <Lock className="w-3 h-3" />
                        Locked
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Stepper */}
                <div className="px-5 py-4 bg-slate-50/70 border-b border-slate-100">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {PROGRESS_STEPS.map((step, idx) => {
                      const done = idx <= activeStep;
                      const current = idx === activeStep;
                      return (
                        <div key={step.key} className="flex items-center gap-2.5">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 tabular-nums ${
                              done
                                ? 'bg-[#00897B] text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {done && idx < activeStep ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : (
                              idx + 1
                            )}
                          </div>
                          <div>
                            <div
                              className={`text-xs font-semibold ${
                                current
                                  ? 'text-[#00796B]'
                                  : done
                                  ? 'text-slate-800'
                                  : 'text-slate-400'
                              }`}
                            >
                              {step.label}
                            </div>
                            {current && (
                              <div className="text-[11px] text-slate-500">
                                Current: {app.status}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Admin Note (if present) */}
                {app.adminNote && (
                  <div className="mx-5 mt-4 p-3.5 rounded-md bg-sky-50/70 border border-sky-200 text-xs text-sky-900">
                    <span className="font-semibold">Reviewer Note: </span>
                    {app.adminNote}
                  </div>
                )}

                {/* Details Grid */}
                <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Applicant & Home District</span>
                      <span className="font-semibold text-slate-900">{app.applicantName}</span>
                      {app.homeDistrict && (
                        <span className="text-slate-600 block">{app.homeDistrict}</span>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-500 block">Contact & Email</span>
                      <span className="font-mono-tabular text-slate-900">
                        {app.contactNumber}
                      </span>
                      {app.email && <span className="text-slate-600 block">{app.email}</span>}
                    </div>
                    <div>
                      <span className="text-slate-500 block">SSC / Dakhil Result</span>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {app.ssc?.examType || 'SSC'}: {app.ssc?.gpa != null ? app.ssc.gpa.toFixed(2) : '—'} / 5.00
                      </span>
                      <span className="text-slate-600 block">
                        {[app.ssc?.board, app.ssc?.group, app.ssc?.passingYear].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">HSC / Alim Result</span>
                      <span className="font-mono-tabular font-semibold text-slate-900">
                        {app.hsc?.examType || 'HSC'}: {app.hsc?.gpa != null ? app.hsc.gpa.toFixed(2) : '—'} / 5.00
                      </span>
                      <span className="text-slate-600 block">
                        {[app.hsc?.board, app.hsc?.group, app.hsc?.passingYear].filter(Boolean).join(' · ')}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">University / Board</span>
                      <span className="font-medium text-slate-900">{app.universityBoard}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Institution & Department</span>
                      <span className="font-medium text-slate-900 block">{app.institutionName}</span>
                      <span className="text-slate-600">{app.department}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Bachelor's / Master's Result</span>
                      <span className="text-slate-800 block">
                        {app.bachelorSubject || '—'}{' '}
                        {app.bachelorCgpa != null && (
                          <strong className="font-mono-tabular">(CGPA {app.bachelorCgpa.toFixed(2)})</strong>
                        )}
                      </span>
                      {app.masterSubject && (
                        <span className="text-slate-600 block">
                          Master's: {app.masterSubject}{' '}
                          {app.masterCgpa != null && (
                            <strong className="font-mono-tabular">(CGPA {app.masterCgpa.toFixed(2)})</strong>
                          )}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-slate-500 block">Experience, Salary & Notice</span>
                      <span className="font-medium text-slate-900 block">
                        {app.experience} ({app.experienceYears ?? 0} yrs)
                      </span>
                      <span className="text-slate-600 font-mono-tabular">
                        {app.expectedSalary ? `${app.expectedSalary.toLocaleString()} BDT` : 'Salary N/A'} ·{' '}
                        {app.noticePeriod || 'Immediate'}
                      </span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-500 block">Skills & Special Qualifications</span>
                      <span className="text-slate-800">
                        {[...(app.skills || []), app.specialQualifications]
                          .filter(Boolean)
                          .join(' · ') || 'None specified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Present Address</span>
                      <span className="text-slate-800">{app.presentAddress}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Permanent Address</span>
                      <span className="text-slate-800">{app.permanentAddress}</span>
                    </div>

                    {app.workExperiences && app.workExperiences.length > 0 && (
                      <div className="sm:col-span-2 pt-3 border-t border-slate-100 space-y-2.5">
                        <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <Briefcase className="w-3.5 h-3.5 text-[#00897B]" />
                          <span>Work Experience & Achievements ({app.workExperiences.length})</span>
                        </div>
                        <div className="space-y-2">
                          {app.workExperiences.map((we, idx) => (
                            <div
                              key={we.id || idx}
                              className="p-3 rounded-md border border-slate-200 bg-slate-50/70 space-y-1.5"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-semibold text-slate-900">
                                  {idx + 1}. {we.designation} — {we.organization}
                                </span>
                                <span className="font-mono-tabular text-[11px] text-slate-500">
                                  {we.durationYears} yrs
                                  {we.startDate &&
                                    ` (${we.startDate} – ${we.currentlyWorking ? 'Present' : we.endDate || 'N/A'})`}
                                </span>
                              </div>
                              {we.responsibilityTags && we.responsibilityTags.length > 0 && (
                                <div className="text-[11px] text-slate-600">
                                  {we.responsibilityTags.join(' · ')}
                                </div>
                              )}
                              {we.responsibilities && (
                                <p className="text-[11px] text-slate-700">{we.responsibilities}</p>
                              )}
                              {we.hasAchievement && (
                                <div className="flex items-start gap-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2.5 py-1.5">
                                  <Award className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                                  <div>
                                    <strong>{we.achievementType || 'Achievement'}: </strong>
                                    <span>{we.achievementDetails}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Files & Status History */}
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-md border border-slate-200 bg-slate-50/50 space-y-2.5">
                      <div className="text-xs font-semibold text-slate-700">Uploaded Documents</div>
                      <div className="flex items-center gap-3">
                        {app.photo ? (
                          <img
                            src={app.photo.url}
                            alt={app.applicantName}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-md object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-md bg-slate-200/70 flex items-center justify-center text-slate-400 shrink-0">
                            <User className="w-5 h-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1 text-xs">
                          <div className="font-medium text-slate-800">
                            {app.photo ? 'Photo Uploaded' : 'No Photo Uploaded'}
                          </div>
                          {app.cv ? (
                            <a
                              href={app.cv.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#00796B] hover:underline mt-1 font-medium"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span className="truncate max-w-[140px]">{app.cv.originalName}</span>
                              <Download className="w-3 h-3 shrink-0" />
                            </a>
                          ) : (
                            <span className="text-slate-400 block mt-0.5">No CV file attached</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-md border border-slate-200 bg-white space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <History className="w-3.5 h-3.5 text-slate-400" />
                        Status Timeline
                      </div>
                      <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                        {app.statusHistory
                          .slice()
                          .reverse()
                          .map((h, i) => (
                            <div
                              key={i}
                              className="text-[11px] pb-2 border-b border-slate-100 last:border-b-0 last:pb-0"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-slate-800">{h.status}</span>
                                <span className="font-mono-tabular text-slate-400 flex items-center gap-1">
                                  <Clock className="w-2.5 h-2.5" />
                                  {new Date(h.updatedAt).toLocaleDateString()}
                                </span>
                              </div>
                              {h.note && <p className="text-slate-600 mt-0.5">{h.note}</p>}
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
