import { useMemo, useState } from 'react';
import { Building2, Check, GraduationCap, Plus, Save, Search, Trash2, X } from 'lucide-react';
import { api } from '../api';
import type { InstitutionEntry, MasterData } from '../types';

interface AdminMasterDataViewProps {
  masterData: MasterData;
  onRefresh: () => Promise<void>;
}

export function AdminMasterDataView({
  masterData,
  onRefresh,
}: AdminMasterDataViewProps) {
  const [boardFilter, setBoardFilter] = useState('Public University');
  const [search, setSearch] = useState('');
  const [selectedInstId, setSelectedInstId] = useState<string>(
    masterData.institutions[0]?.id || ''
  );

  // Add Institution form
  const [newInstName, setNewInstName] = useState('');
  const [newInstShort, setNewInstShort] = useState('');
  const [newInstBoard, setNewInstBoard] = useState('Public University');

  // Add Department input
  const [newDeptName, setNewDeptName] = useState('');

  // Branches editing
  const [branches, setBranches] = useState<string[]>(masterData.allBranches);
  const [newBranch, setNewBranch] = useState('');
  const [achievementTypes, setAchievementTypes] = useState<string[]>(
    masterData.defaultAchievementTypes || []
  );
  const [newAchievementType, setNewAchievementType] = useState('');
  const [responsibilityTags, setResponsibilityTags] = useState<string[]>(
    masterData.defaultResponsibilityTags || []
  );
  const [newRespTag, setNewRespTag] = useState('');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2600);
  };

  const filteredInstitutions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return masterData.institutions.filter((inst) => {
      if (boardFilter !== 'All' && inst.boardType !== boardFilter) return false;
      if (q && !inst.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [masterData.institutions, boardFilter, search]);

  const selectedInst = useMemo(
    () => masterData.institutions.find((i) => i.id === selectedInstId) || filteredInstitutions[0] || null,
    [masterData.institutions, selectedInstId, filteredInstitutions]
  );

  const persistInstitutions = async (updated: InstitutionEntry[], msg: string) => {
    await api.updateMasterData({ institutions: updated });
    await onRefresh();
    showToast(msg);
  };

  const handleAddInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInstName.trim()) return;
    const entry: InstitutionEntry = {
      id: `inst-${Date.now()}`,
      name: newInstShort.trim()
        ? `${newInstName.trim()} (${newInstShort.trim()})`
        : newInstName.trim(),
      shortName: newInstShort.trim() || undefined,
      boardType: newInstBoard,
      departments: ['General Studies', 'English', 'Computer Science & Engineering (CSE)'],
    };
    const updated = [entry, ...masterData.institutions];
    await persistInstitutions(updated, 'University / Institution added to backend.');
    setSelectedInstId(entry.id);
    setNewInstName('');
    setNewInstShort('');
  };

  const handleDeleteInstitution = async (id: string) => {
    const updated = masterData.institutions.filter((i) => i.id !== id);
    await persistInstitutions(updated, 'Institution removed.');
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInst || !newDeptName.trim()) return;
    const dept = newDeptName.trim();
    if (selectedInst.departments.includes(dept)) return;
    const updated = masterData.institutions.map((i) =>
      i.id === selectedInst.id ? { ...i, departments: [...i.departments, dept] } : i
    );
    await persistInstitutions(updated, `Department "${dept}" added to ${selectedInst.name}.`);
    setNewDeptName('');
  };

  const handleRemoveDepartment = async (dept: string) => {
    if (!selectedInst) return;
    const updated = masterData.institutions.map((i) =>
      i.id === selectedInst.id
        ? { ...i, departments: i.departments.filter((d) => d !== dept) }
        : i
    );
    await persistInstitutions(updated, `Department "${dept}" removed.`);
  };

  const handleSaveBranches = async () => {
    await api.updateMasterData({
      allBranches: branches.map((b) => b.trim()).filter(Boolean),
    });
    await onRefresh();
    showToast('Master branches updated.');
  };

  const handleSaveExperienceCatalog = async () => {
    await api.updateMasterData({
      defaultAchievementTypes: achievementTypes.map((a) => a.trim()).filter(Boolean),
      defaultResponsibilityTags: responsibilityTags.map((r) => r.trim()).filter(Boolean),
    });
    await onRefresh();
    showToast('Default achievement categories & responsibility tags saved.');
  };

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 space-y-6">
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-900">
            UGC Universities, Departments & Branches Directory
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Edit the backend catalog of UGC Public Universities, Private/National/Madrasah institutions, their Departments, and Campus Branches.
          </p>
        </div>
        {savedToast && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700">
            <Check className="w-3.5 h-3.5" />
            {savedToast}
          </span>
        )}
      </div>

      {/* Main Grid: Universities List + Departments Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Institutions Directory */}
        <div className="lg:col-span-6 bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#00897B]" />
              <h2 className="text-sm font-bold text-slate-900">
                Universities & Boards ({filteredInstitutions.length})
              </h2>
            </div>
            <select
              value={boardFilter}
              onChange={(e) => setBoardFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
            >
              <option value="All">All Board Types</option>
              {masterData.defaultUniversityBoardOptions
                .filter((b) => b !== 'None' && b !== 'Others')
                .map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
            </select>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search university name..."
              className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
            />
          </div>

          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-md">
            {filteredInstitutions.map((inst) => (
              <div
                key={inst.id}
                onClick={() => setSelectedInstId(inst.id)}
                className={`px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                  selectedInst?.id === inst.id
                    ? 'bg-[#00897B]/10 text-[#00796B]'
                    : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{inst.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {inst.boardType} · {inst.departments.length} departments
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteInstitution(inst.id);
                  }}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                  title="Remove institution"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add New University Form */}
          <form
            onSubmit={handleAddInstitution}
            className="pt-3 border-t border-slate-100 space-y-2.5"
          >
            <div className="text-xs font-bold text-slate-800">Add New University / Institution</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newInstName}
                onChange={(e) => setNewInstName(e.target.value)}
                placeholder="Full university name"
                className="sm:col-span-2 px-3 py-1.5 text-xs border border-slate-300 rounded-md"
              />
              <input
                type="text"
                value={newInstShort}
                onChange={(e) => setNewInstShort(e.target.value)}
                placeholder="Short (e.g. DU)"
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                value={newInstBoard}
                onChange={(e) => setNewInstBoard(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
              >
                {masterData.defaultUniversityBoardOptions
                  .filter((b) => b !== 'None' && b !== 'Others')
                  .map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                Add University
              </button>
            </div>
          </form>
        </div>

        {/* Right: Departments of Selected University */}
        <div className="lg:col-span-6 bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
          {selectedInst ? (
            <>
              <div>
                <div className="text-[11px] font-medium text-slate-500">
                  {selectedInst.boardType}
                </div>
                <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                  Departments — {selectedInst.name}
                </h2>
              </div>

              <form onSubmit={handleAddDepartment} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newDeptName}
                  onChange={(e) => setNewDeptName(e.target.value)}
                  placeholder="Add new department (e.g. Robotics & Mechatronics)"
                  className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-[#00897B] hover:bg-[#00796B] rounded-md whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Department
                </button>
              </form>

              <div className="max-h-[420px] overflow-y-auto flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-md">
                {selectedInst.departments.map((dept) => (
                  <span
                    key={dept}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs bg-white border border-slate-200 rounded-md text-slate-800"
                  >
                    <span>{dept}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDepartment(dept)}
                      className="text-slate-400 hover:text-rose-600"
                      title="Remove department"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500">Select a university to manage its departments.</p>
          )}
        </div>
      </div>

      {/* Master Branches Editor */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#00897B]" />
            <h2 className="text-sm font-bold text-slate-900">Master Campus Branches</h2>
          </div>
          <button
            type="button"
            onClick={handleSaveBranches}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md"
          >
            <Save className="w-3.5 h-3.5" />
            Save Branches
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {branches.map((b, idx) => (
            <div key={idx} className="flex items-stretch">
              <input
                type="text"
                value={b}
                onChange={(e) => {
                  const copy = [...branches];
                  copy[idx] = e.target.value;
                  setBranches(copy);
                }}
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
              />
              <button
                type="button"
                onClick={() => setBranches(branches.filter((_, i) => i !== idx))}
                className="px-2.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 max-w-md pt-1">
          <input
            type="text"
            value={newBranch}
            onChange={(e) => setNewBranch(e.target.value)}
            placeholder="New campus branch name..."
            className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md"
          />
          <button
            type="button"
            onClick={() => {
              if (!newBranch.trim()) return;
              setBranches([...branches, newBranch.trim()]);
              setNewBranch('');
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Branch
          </button>
        </div>
      </div>

      {/* Default Achievement Categories & Responsibility Tags */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Default Achievement Categories & Responsibility Tags
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Master defaults used when creating new circulars and filtering candidates by job achievements or responsibilities.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSaveExperienceCatalog}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md"
          >
            <Save className="w-3.5 h-3.5" />
            Save Defaults
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800">Achievement Categories</div>
            {achievementTypes.map((item, idx) => (
              <div key={idx} className="flex items-stretch">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const copy = [...achievementTypes];
                    copy[idx] = e.target.value;
                    setAchievementTypes(copy);
                  }}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
                />
                <button
                  type="button"
                  onClick={() => setAchievementTypes(achievementTypes.filter((_, i) => i !== idx))}
                  className="px-2.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newAchievementType}
                onChange={(e) => setNewAchievementType(e.target.value)}
                placeholder="New achievement category..."
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newAchievementType.trim()) return;
                  setAchievementTypes([...achievementTypes, newAchievementType.trim()]);
                  setNewAchievementType('');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold text-slate-800">Responsibility Tags</div>
            {responsibilityTags.map((item, idx) => (
              <div key={idx} className="flex items-stretch">
                <input
                  type="text"
                  value={item}
                  onChange={(e) => {
                    const copy = [...responsibilityTags];
                    copy[idx] = e.target.value;
                    setResponsibilityTags(copy);
                  }}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-l-md focus:outline-none focus:border-[#00897B]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setResponsibilityTags(responsibilityTags.filter((_, i) => i !== idx))
                  }
                  className="px-2.5 bg-[#DC2626] hover:bg-red-700 text-white rounded-r-md"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={newRespTag}
                onChange={(e) => setNewRespTag(e.target.value)}
                placeholder="New responsibility tag..."
                className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newRespTag.trim()) return;
                  setResponsibilityTags([...responsibilityTags, newRespTag.trim()]);
                  setNewRespTag('');
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#16A34A] border border-[#16A34A] hover:bg-emerald-50 rounded-md"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
