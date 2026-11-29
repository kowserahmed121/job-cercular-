import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api';
import type {
  Circular,
  CircularStatus,
  GenderEligibility,
  JobPost,
  MasterData,
} from '../types';
import { CircularStatusBadge } from './StatusBadge';

interface AdminCircularSetupViewProps {
  circulars: Circular[];
  masterData: MasterData;
  onRefresh: () => Promise<void>;
  createSignal?: number;
}

export function AdminCircularSetupView({
  circulars,
  masterData,
  onRefresh,
  createSignal = 0,
}: AdminCircularSetupViewProps) {
  const [selectedId, setSelectedId] = useState<string>(circulars[0]?.id || '');
  const [draft, setDraft] = useState<Circular | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [newBranchInput, setNewBranchInput] = useState('');

  // Post Modal State
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<JobPost | null>(null);
  const [postForm, setPostForm] = useState<Omit<JobPost, 'id'>>({
    name: '',
    category: masterData.defaultJobCategories[0] || '',
    gender: 'Any',
    positions: 1,
    salary: '',
    qualificationSummary: '',
    requirements: [''],
    minExperience: '0 year',
    ageLimit: '',
    minSscGpa: null,
    minHscGpa: null,
    minBachelorCgpa: null,
  });
  const [savingPost, setSavingPost] = useState(false);

  useEffect(() => {
    if (!selectedId && circulars[0]) {
      setSelectedId(circulars[0].id);
    } else if (selectedId && !circulars.some((c) => c.id === selectedId) && circulars[0]) {
      setSelectedId(circulars[0].id);
    }
  }, [circulars, selectedId]);

  useEffect(() => {
    const found = circulars.find((c) => c.id === selectedId) || null;
    setDraft(found ? JSON.parse(JSON.stringify(found)) : null);
    setSaveMessage(null);
  }, [circulars, selectedId]);

  useEffect(() => {
    if (createSignal > 0) {
      handleCreateCircular();
    }
  }, [createSignal]);

  const handleCreateCircular = async () => {
    const created = await api.createCircular({
      title: `Recruitment Circular ${new Date().getFullYear()}`,
      status: 'Open',
      branches: [masterData.allBranches[0] || 'কুমিল্লা (ছোটশালঘর)'],
      universityBoardOptions: [...masterData.defaultUniversityBoardOptions],
      experienceOptions: [...masterData.defaultExperienceOptions],
      jobCategories: [...masterData.defaultJobCategories],
      achievementTypeOptions: [...masterData.defaultAchievementTypes],
      responsibilityTagOptions: [...masterData.defaultResponsibilityTags],
      enableDetailedExperience: true,
      posts: [],
    });
    await onRefresh();
    setSelectedId(created.id);
    setSaveMessage('New circular created. Configure options and add posts below.');
  };

  const handleDuplicateCircular = async () => {
    if (!draft) return;
    const cloned = await api.duplicateCircular(draft.id);
    await onRefresh();
    setSelectedId(cloned.id);
    setSaveMessage('Circular duplicated as Draft.');
  };

  const handleDeleteCircular = async () => {
    if (!draft || circulars.length <= 1) return;
    await api.deleteCircular(draft.id);
    await onRefresh();
  };

  const handleSaveCircular = async () => {
    if (!draft) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      await api.updateCircular(draft.id, {
        code: draft.code,
        title: draft.title,
        subtitle: draft.subtitle,
        status: draft.status,
        deadline: draft.deadline,
        closedMessage: draft.closedMessage,
        branches: draft.branches,
        universityBoardOptions: draft.universityBoardOptions.filter((x) => x.trim()),
        experienceOptions: draft.experienceOptions.filter((x) => x.trim()),
        jobCategories: draft.jobCategories.filter((x) => x.trim()),
        achievementTypeOptions: (draft.achievementTypeOptions || []).filter((x) => x.trim()),
        responsibilityTagOptions: (draft.responsibilityTagOptions || []).filter((x) => x.trim()),
        enableDetailedExperience: draft.enableDetailedExperience !== false,
      });
      await onRefresh();
      setSaveMessage('Circular settings saved to backend.');
    } finally {
      setSaving(false);
    }
  };

  type EditableListKey =
    | 'universityBoardOptions'
    | 'experienceOptions'
    | 'jobCategories'
    | 'achievementTypeOptions'
    | 'responsibilityTagOptions';

  const updateListItem = (key: EditableListKey, idx: number, val: string) => {
    if (!draft) return;
    const copy = [...(draft[key] || [])];
    copy[idx] = val;
    setDraft({ ...draft, [key]: copy });
  };

  const removeListItem = (key: EditableListKey, idx: number) => {
    if (!draft) return;
    setDraft({
      ...draft,
      [key]: (draft[key] || []).filter((_, i) => i !== idx),
    });
  };

  const addListItem = (key: EditableListKey, placeholder: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      [key]: [...(draft[key] || []), placeholder],
    });
  };

  const toggleBranch = (branchName: string) => {
    if (!draft) return;
    if (draft.branches.includes(branchName)) {
      setDraft({ ...draft, branches: draft.branches.filter((b) => b !== branchName) });
    } else {
      setDraft({ ...draft, branches: [...draft.branches, branchName] });
    }
  };

  const addCustomBranch = async () => {
    const clean = newBranchInput.trim();
    if (!clean || !draft) return;
    if (!draft.branches.includes(clean)) {
      setDraft({ ...draft, branches: [...draft.branches, clean] });
    }
    if (!masterData.allBranches.includes(clean)) {
      await api.updateMasterData({
        allBranches: [...masterData.allBranches, clean],
      });
      await onRefresh();
    }
    setNewBranchInput('');
  };

  const openCreatePostModal = () => {
    if (!draft) return;
    setEditingPost(null);
    setPostForm({
      name: '',
      category: draft.jobCategories[0] || '',
      gender: 'Any',
      positions: 1,
      salary: '25,000 - 35,000 BDT',
      qualificationSummary: '',
      requirements: [''],
      minExperience: draft.experienceOptions[0] || '0 year',
      ageLimit: '22 - 40 Years',
      minSscGpa: 4.0,
      minHscGpa: 4.0,
      minBachelorCgpa: 3.0,
    });
    setPostModalOpen(true);
  };

  const openEditPostModal = (post: JobPost) => {
    setEditingPost(post);
    setPostForm({
      name: post.name,
      category: post.category,
      gender: post.gender,
      positions: post.positions,
      salary: post.salary,
      qualificationSummary: post.qualificationSummary,
      requirements: post.requirements.length ? [...post.requirements] : [''],
      minExperience: post.minExperience,
      ageLimit: post.ageLimit || '',
      minSscGpa: post.minSscGpa ?? null,
      minHscGpa: post.minHscGpa ?? null,
      minBachelorCgpa: post.minBachelorCgpa ?? null,
    });
    setPostModalOpen(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft || !postForm.name.trim()) return;
    setSavingPost(true);
    try {
      const cleanedPayload: Omit<JobPost, 'id'> = {
        ...postForm,
        name: postForm.name.trim(),
        requirements: postForm.requirements.map((r) => r.trim()).filter(Boolean),
      };
      if (editingPost) {
        await api.updatePost(draft.id, editingPost.id, cleanedPayload);
      } else {
        await api.addPost(draft.id, cleanedPayload);
      }
      await onRefresh();
      setPostModalOpen(false);
    } finally {
      setSavingPost(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!draft) return;
    await api.deletePost(draft.id, postId);
    await onRefresh();
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 space-y-6">
      {/* Circular Selector Strip */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-bold text-slate-900">
              Job Circulars & Dynamic Backend Setup
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Prepare separate circulars for each recruitment cycle and edit every form option, branch, and post requirement.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCreateCircular}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Create New Circular
            </button>
            {draft && (
              <>
                <button
                  type="button"
                  onClick={handleDuplicateCircular}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicate
                </button>
                {circulars.length > 1 && (
                  <button
                    type="button"
                    onClick={handleDeleteCircular}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 hover:bg-rose-100 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          {circulars.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-md border transition-colors ${
                c.id === selectedId
                  ? 'bg-[#00897B]/10 border-[#00897B] text-[#00796B] font-semibold'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="font-mono-tabular">{c.code}</span>
              <span className="truncate max-w-[200px]">{c.title}</span>
              <CircularStatusBadge status={c.status} />
            </button>
          ))}
        </div>
      </div>

      {draft && (
        <>
          {/* Job Application Setup Card (matching Screenshot 1) */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Job Application Setup</h2>
              {saveMessage && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-md">
                  <Check className="w-3.5 h-3.5" />
                  {saveMessage}
                </span>
              )}
            </div>

            {/* Circular Identification Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Circular Code
                </label>
                <input
                  type="text"
                  value={draft.code}
                  onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Circular Title
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Subtitle / Cycle Note
                </label>
                <input
                  type="text"
                  value={draft.subtitle || ''}
                  onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                />
              </div>
            </div>

            {/* Row 1: Application Status, Deadline, Branch */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Application Status
                </label>
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({ ...draft, status: e.target.value as CircularStatus })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Deadline
                </label>
                <input
                  type="date"
                  value={draft.deadline}
                  onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                />
              </div>

              <div className="md:col-span-6">
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Branch (available for job application)
                </label>
                <div className="border border-slate-300 rounded-md p-2 bg-white space-y-2">
                  <div className="flex flex-wrap gap-1.5">
                    {draft.branches.map((b) => (
                      <span
                        key={b}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-slate-100 border border-slate-200 rounded text-slate-800"
                      >
                        {b}
                        <button
                          type="button"
                          onClick={() => toggleBranch(b)}
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) toggleBranch(e.target.value);
                      }}
                      className="text-xs px-2 py-1 border border-slate-200 rounded bg-slate-50 text-slate-700"
                    >
                      <option value="">+ Pick branch from master...</option>
                      {masterData.allBranches
                        .filter((b) => !draft.branches.includes(b))
                        .map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                    </select>
                    <input
                      type="text"
                      value={newBranchInput}
                      onChange={(e) => setNewBranchInput(e.target.value)}
                      placeholder="Or type new branch..."
                      className="text-xs px-2 py-1 border border-slate-200 rounded flex-1 min-w-[140px]"
                    />
                    <button
                      type="button"
                      onClick={addCustomBranch}
                      className="px-2.5 py-1 text-xs font-medium bg-slate-800 text-white rounded hover:bg-slate-700"
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Closed Message */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Closed Message
              </label>
              <textarea
                rows={2}
                value={draft.closedMessage}
                onChange={(e) => setDraft({ ...draft, closedMessage: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
              />
            </div>

            {/* 3-Column Dynamic Option Lists (matching Screenshot 1) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {/* Column 1: University / Board options */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  University / Board options
                </label>
                {draft.universityBoardOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-stretch">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        updateListItem('universityBoardOptions', idx, e.target.value)
                      }
                      className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem('universityBoardOptions', idx)}
                      className="px-3 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md flex items-center justify-center transition-colors"
                      title="Remove option"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addListItem('universityBoardOptions', 'New Option')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add option
                </button>
              </div>

              {/* Column 2: Experience options */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Experience options
                </label>
                {draft.experienceOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-stretch">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) =>
                        updateListItem('experienceOptions', idx, e.target.value)
                      }
                      className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem('experienceOptions', idx)}
                      className="px-3 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md flex items-center justify-center transition-colors"
                      title="Remove option"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addListItem('experienceOptions', '5 years or more')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add option
                </button>
              </div>

              {/* Column 3: Job Categories */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-800">
                  Job Categories
                </label>
                {draft.jobCategories.map((opt, idx) => (
                  <div key={idx} className="flex items-stretch">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateListItem('jobCategories', idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem('jobCategories', idx)}
                      className="px-3 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md flex items-center justify-center transition-colors"
                      title="Remove option"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addListItem('jobCategories', 'New Category')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add option
                </button>
              </div>
            </div>

            {/* Detailed Multi-Experience & Achievements Options */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-800">
                    Detailed Multi-Experience, Responsibilities & Achievements Setup
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Customize achievement categories and responsibility tags shown when candidates add Job Experience #1, #2, etc.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.enableDetailedExperience !== false}
                    onChange={(e) =>
                      setDraft({ ...draft, enableDetailedExperience: e.target.checked })
                    }
                    className="rounded border-slate-300 text-[#00897B]"
                  />
                  Enable Multi-Job Experience Builder in Form
                </label>
              </div>

              {draft.enableDetailedExperience !== false && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Achievement Categories */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800">
                      Achievement / Special Recognition Categories
                    </label>
                    {(draft.achievementTypeOptions || masterData.defaultAchievementTypes).map(
                      (opt, idx) => (
                        <div key={idx} className="flex items-stretch">
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              updateListItem('achievementTypeOptions', idx, e.target.value)
                            }
                            className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
                          />
                          <button
                            type="button"
                            onClick={() => removeListItem('achievementTypeOptions', idx)}
                            className="px-3 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md flex items-center justify-center transition-colors"
                            title="Remove achievement category"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        addListItem('achievementTypeOptions', 'Special Recognition / Award')
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add achievement type
                    </button>
                  </div>

                  {/* Responsibility Tags */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-800">
                      Responsibility Area Tags (for Smart HR Filtering)
                    </label>
                    {(draft.responsibilityTagOptions || masterData.defaultResponsibilityTags).map(
                      (opt, idx) => (
                        <div key={idx} className="flex items-stretch">
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              updateListItem('responsibilityTagOptions', idx, e.target.value)
                            }
                            className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
                          />
                          <button
                            type="button"
                            onClick={() => removeListItem('responsibilityTagOptions', idx)}
                            className="px-3 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md flex items-center justify-center transition-colors"
                            title="Remove responsibility tag"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        addListItem('responsibilityTagOptions', 'New Responsibility Area')
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add responsibility tag
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSaveCircular}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 rounded-md transition-colors"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>

          {/* Job Posts Table Card (matching Screenshot 1 bottom section) */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Job Posts</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configure positions and detailed qualifications displayed to candidates during application.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreatePostModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                Create New Post
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-md">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <th className="py-2.5 px-3 w-12">SL</th>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Gender</th>
                    <th className="py-2.5 px-3 text-right">Positions</th>
                    <th className="py-2.5 px-3">Salary</th>
                    <th className="py-2.5 px-3">Qual. & Requirements</th>
                    <th className="py-2.5 px-3 text-right w-28">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {draft.posts.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-500">
                        No posts created in this circular yet. Click "Create New Post" to add one.
                      </td>
                    </tr>
                  ) : (
                    draft.posts.map((post, idx) => (
                      <tr key={post.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 font-mono-tabular text-slate-500">{idx + 1}</td>
                        <td className="py-3 px-3 font-semibold text-slate-900">{post.name}</td>
                        <td className="py-3 px-3 text-slate-700">{post.category}</td>
                        <td className="py-3 px-3 text-slate-700">{post.gender}</td>
                        <td className="py-3 px-3 text-right font-mono-tabular text-slate-800">
                          {post.positions}
                        </td>
                        <td className="py-3 px-3 font-mono-tabular text-slate-700">
                          {post.salary}
                        </td>
                        <td className="py-3 px-3 text-slate-600 max-w-xs">
                          <div className="truncate font-medium text-slate-800">
                            {post.qualificationSummary}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {post.requirements.length} requirement criteria · Min {post.minExperience}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditPostModal(post)}
                              className="p-1.5 rounded bg-[#16A34A] hover:bg-[#15803D] text-white transition-colors"
                              title="Edit post"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePost(post.id)}
                              className="p-1.5 rounded bg-[#DC2626] hover:bg-red-700 text-white transition-colors"
                              title="Delete post"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Create / Edit Job Post Modal */}
      {postModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {editingPost ? 'Edit Job Post' : 'Create New Job Post'}
              </h3>
              <button
                type="button"
                onClick={() => setPostModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePost} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Post Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={postForm.name}
                    onChange={(e) => setPostForm({ ...postForm, name: e.target.value })}
                    placeholder="e.g. Senior Lecturer (English)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={postForm.category}
                    onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                  >
                    {(draft?.jobCategories || masterData.defaultJobCategories).map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Gender Eligibility
                  </label>
                  <select
                    value={postForm.gender}
                    onChange={(e) =>
                      setPostForm({ ...postForm, gender: e.target.value as GenderEligibility })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                  >
                    <option value="Any">Any</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Number of Positions
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={postForm.positions}
                    onChange={(e) =>
                      setPostForm({ ...postForm, positions: Number(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono-tabular focus:outline-none focus:border-[#00897B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Salary Range
                  </label>
                  <input
                    type="text"
                    value={postForm.salary}
                    onChange={(e) => setPostForm({ ...postForm, salary: e.target.value })}
                    placeholder="e.g. 30,000 - 45,000 BDT"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Minimum Experience
                  </label>
                  <select
                    value={postForm.minExperience}
                    onChange={(e) =>
                      setPostForm({ ...postForm, minExperience: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                  >
                    {(draft?.experienceOptions || masterData.defaultExperienceOptions).map((exp) => (
                      <option key={exp} value={exp}>
                        {exp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Age Limit
                  </label>
                  <input
                    type="text"
                    value={postForm.ageLimit || ''}
                    onChange={(e) => setPostForm({ ...postForm, ageLimit: e.target.value })}
                    placeholder="e.g. 24 - 40 Years"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Qualification Summary
                  </label>
                  <input
                    type="text"
                    value={postForm.qualificationSummary}
                    onChange={(e) =>
                      setPostForm({ ...postForm, qualificationSummary: e.target.value })
                    }
                    placeholder="e.g. Honours & Masters from UGC University"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                  />
                </div>
              </div>

              {/* Shortlisting Academic Benchmarks */}
              <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="text-xs font-bold text-slate-800">
                  Shortlisting Academic Benchmarks (Optional — for filtering thousands of applications)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">
                      Min SSC GPA (out of 5.00)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={postForm.minSscGpa ?? ''}
                      onChange={(e) =>
                        setPostForm({
                          ...postForm,
                          minSscGpa: e.target.value ? parseFloat(e.target.value) : null,
                        })
                      }
                      placeholder="e.g. 4.00"
                      className="w-full px-3 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">
                      Min HSC GPA (out of 5.00)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      value={postForm.minHscGpa ?? ''}
                      onChange={(e) =>
                        setPostForm({
                          ...postForm,
                          minHscGpa: e.target.value ? parseFloat(e.target.value) : null,
                        })
                      }
                      placeholder="e.g. 4.00"
                      className="w-full px-3 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">
                      Min Bachelor CGPA (out of 4.00)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      max="4"
                      value={postForm.minBachelorCgpa ?? ''}
                      onChange={(e) =>
                        setPostForm({
                          ...postForm,
                          minBachelorCgpa: e.target.value ? parseFloat(e.target.value) : null,
                        })
                      }
                      placeholder="e.g. 3.00"
                      className="w-full px-3 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              </div>

              {/* Requirements list editor */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Detailed Requirements & Eligibility Criteria (shown to applicants)
                </label>
                {postForm.requirements.map((req, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={req}
                      onChange={(e) => {
                        const copy = [...postForm.requirements];
                        copy[idx] = e.target.value;
                        setPostForm({ ...postForm, requirements: copy });
                      }}
                      placeholder={`Requirement #${idx + 1}`}
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPostForm({
                          ...postForm,
                          requirements: postForm.requirements.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2 text-rose-600 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    setPostForm({
                      ...postForm,
                      requirements: [...postForm.requirements, ''],
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#00796B] border border-[#00897B]/40 rounded-md hover:bg-[#00897B]/5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Requirement Bullet
                </button>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setPostModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPost}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md"
                >
                  {savingPost ? 'Saving...' : editingPost ? 'Update Post' : 'Create Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
