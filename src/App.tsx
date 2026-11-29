import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import type { Circular, JobApplication, MasterData } from './types';
import { CandidateApplyView } from './components/CandidateApplyView';
import { ApplicantDashboardView } from './components/ApplicantDashboardView';
import { AdminCircularSetupView } from './components/AdminCircularSetupView';
import { AdminApplicationsView } from './components/AdminApplicationsView';
import { AdminMasterDataView } from './components/AdminMasterDataView';

type ActiveTab =
  | 'apply'
  | 'dashboard'
  | 'circular-setup'
  | 'applications'
  | 'master-data';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'apply', label: 'Apply Online' },
  { id: 'dashboard', label: 'Applicant Dashboard' },
  { id: 'circular-setup', label: 'Circular Setup' },
  { id: 'applications', label: 'Applications' },
  { id: 'master-data', label: 'UGC & Masters' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('apply');
  const [circulars, setCirculars] = useState<Circular[]>([]);
  const [masterData, setMasterData] = useState<MasterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingApplication, setEditingApplication] = useState<JobApplication | null>(null);
  const [dashboardQuery, setDashboardQuery] = useState<string>('');
  const [recentTrackingIds, setRecentTrackingIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('recent_tracking_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [createCircularSignal, setCreateCircularSignal] = useState(0);

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await api.getBootstrap();
      setCirculars(data.circulars);
      setMasterData(data.masterData);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portal data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  const handleSubmitted = (app: JobApplication, isEdit: boolean) => {
    setRecentTrackingIds((prev) => {
      const next = [app.trackingId, ...prev.filter((id) => id !== app.trackingId)].slice(0, 5);
      try {
        localStorage.setItem('recent_tracking_ids', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    if (isEdit) {
      setEditingApplication(null);
    }
  };

  const handleOpenDashboard = (trackingId?: string) => {
    if (trackingId) setDashboardQuery(trackingId);
    setEditingApplication(null);
    setActiveTab('dashboard');
  };

  const handleEditApplication = (app: JobApplication) => {
    setEditingApplication(app);
    setActiveTab('apply');
  };

  const handlePrimaryTopAction = () => {
    if (activeTab === 'apply') {
      setActiveTab('dashboard');
    } else if (activeTab === 'circular-setup') {
      setCreateCircularSignal((n) => n + 1);
    } else {
      setEditingApplication(null);
      setActiveTab('apply');
    }
  };

  const primaryActionLabel =
    activeTab === 'apply'
      ? 'Track Status'
      : activeTab === 'circular-setup'
      ? 'New Circular'
      : 'Apply Now';

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-slate-800">
      {/* Clean 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => {
              setEditingApplication(null);
              setActiveTab('apply');
            }}
            className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-[#00897B] transition-colors"
          >
            Recruitment Portal
          </button>

          {/* Zone 2: Single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id !== 'apply') setEditingApplication(null);
                    setActiveTab(item.id);
                  }}
                  className={`py-4 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#00897B] text-[#00796B] font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryTopAction}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {primaryActionLabel}
            </button>
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-2 overflow-x-auto bg-slate-50">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id !== 'apply') setEditingApplication(null);
                  setActiveTab(item.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#00897B] text-white'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {loading ? (
          <div className="max-w-4xl mx-auto py-12 px-4 space-y-4">
            <div className="h-24 bg-white rounded-lg border border-slate-200 animate-pulse" />
            <div className="h-64 bg-white rounded-lg border border-slate-200 animate-pulse" />
          </div>
        ) : error || !masterData ? (
          <div className="max-w-xl mx-auto py-12 px-4">
            <div className="bg-white rounded-lg border border-rose-200 p-6 text-center space-y-3">
              <p className="text-sm font-semibold text-rose-700">
                {error || 'Unable to connect to recruitment server'}
              </p>
              <button
                type="button"
                onClick={refreshBootstrap}
                className="px-4 py-2 text-xs font-medium text-white bg-[#00897B] rounded-md"
              >
                Retry Connection
              </button>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'apply' && (
              <CandidateApplyView
                circulars={circulars}
                masterData={masterData}
                editingApplication={editingApplication}
                onCancelEdit={() => {
                  setEditingApplication(null);
                  setActiveTab('dashboard');
                }}
                onSubmitted={handleSubmitted}
                onOpenDashboard={handleOpenDashboard}
              />
            )}
            {activeTab === 'dashboard' && (
              <ApplicantDashboardView
                initialQuery={dashboardQuery}
                recentTrackingIds={recentTrackingIds}
                onEditApplication={handleEditApplication}
              />
            )}
            {activeTab === 'circular-setup' && (
              <AdminCircularSetupView
                circulars={circulars}
                masterData={masterData}
                onRefresh={refreshBootstrap}
                createSignal={createCircularSignal}
              />
            )}
            {activeTab === 'applications' && (
              <AdminApplicationsView
                circulars={circulars}
                masterData={masterData}
                onEditInForm={handleEditApplication}
              />
            )}
            {activeTab === 'master-data' && (
              <AdminMasterDataView
                masterData={masterData}
                onRefresh={refreshBootstrap}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
