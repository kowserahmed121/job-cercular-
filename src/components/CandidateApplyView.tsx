import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Lock,
  Plus,
  Printer,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { api } from '../api';
import type {
  Circular,
  JobApplication,
  MasterData,
  UploadedFileMeta,
  WorkExperienceItem,
} from '../types';
import { SearchableSelect } from './SearchableSelect';
import { CircularStatusBadge } from './StatusBadge';

interface CandidateApplyViewProps {
  circulars: Circular[];
  masterData: MasterData;
  editingApplication: JobApplication | null;
  onCancelEdit: () => void;
  onSubmitted: (app: JobApplication, isEdit: boolean) => void;
  onOpenDashboard: (trackingId?: string) => void;
}

export function CandidateApplyView({
  circulars,
  masterData,
  editingApplication,
  onCancelEdit,
  onSubmitted,
  onOpenDashboard,
}: CandidateApplyViewProps) {
  const visibleCirculars = useMemo(
    () => circulars.filter((c) => c.status !== 'Draft'),
    [circulars]
  );

  const defaultCircularId = useMemo(() => {
    if (editingApplication) return editingApplication.circularId;
    const open = visibleCirculars.find((c) => c.status === 'Open');
    return open?.id || visibleCirculars[0]?.id || '';
  }, [editingApplication, visibleCirculars]);

  const [selectedCircularId, setSelectedCircularId] = useState<string>(defaultCircularId);

  useEffect(() => {
    if (editingApplication) {
      setSelectedCircularId(editingApplication.circularId);
    } else if (!selectedCircularId && defaultCircularId) {
      setSelectedCircularId(defaultCircularId);
    }
  }, [editingApplication, defaultCircularId, selectedCircularId]);

  const circular = useMemo(
    () =>
      visibleCirculars.find((c) => c.id === selectedCircularId) ||
      circulars.find((c) => c.id === selectedCircularId) ||
      null,
    [visibleCirculars, circulars, selectedCircularId]
  );

  // Form State
  const [branch, setBranch] = useState('');
  const [postId, setPostId] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | ''>('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [homeDistrict, setHomeDistrict] = useState('');

  // SSC & HSC
  const [sscExamType, setSscExamType] = useState('SSC');
  const [sscBoard, setSscBoard] = useState('');
  const [sscGroup, setSscGroup] = useState('Science');
  const [sscYear, setSscYear] = useState('');
  const [sscGpa, setSscGpa] = useState('');

  const [hscExamType, setHscExamType] = useState('HSC');
  const [hscBoard, setHscBoard] = useState('');
  const [hscGroup, setHscGroup] = useState('Science');
  const [hscYear, setHscYear] = useState('');
  const [hscGpa, setHscGpa] = useState('');

  const [universityBoard, setUniversityBoard] = useState('');
  const [institutionName, setInstitutionName] = useState('');
  const [department, setDepartment] = useState('');
  const [bachelorSubject, setBachelorSubject] = useState('');
  const [bachelorCgpa, setBachelorCgpa] = useState('');
  const [bachelorPassingYear, setBachelorPassingYear] = useState('');
  const [masterSubject, setMasterSubject] = useState('');
  const [masterCgpa, setMasterCgpa] = useState('');
  const [masterPassingYear, setMasterPassingYear] = useState('');
  const [specialQualifications, setSpecialQualifications] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [experience, setExperience] = useState('');
  const [experienceYears, setExperienceYears] = useState('0');
  const [workExperiences, setWorkExperiences] = useState<WorkExperienceItem[]>([]);

  const [expectedSalary, setExpectedSalary] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('Immediate');

  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [presentAddress, setPresentAddress] = useState('');
  const [permanentAddress, setPermanentAddress] = useState('');
  const [sameAddress, setSameAddress] = useState(false);

  const [photo, setPhoto] = useState<UploadedFileMeta | null>(null);
  const [cv, setCv] = useState<UploadedFileMeta | null>(null);
  const [agreedToRequirements, setAgreedToRequirements] = useState(false);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedApp, setSubmittedApp] = useState<JobApplication | null>(null);

  // Populate form when editing or switching circular
  useEffect(() => {
    if (editingApplication) {
      setBranch(editingApplication.branch);
      setPostId(editingApplication.postId);
      setApplicantName(editingApplication.applicantName);
      setGender(editingApplication.gender);
      setDateOfBirth(editingApplication.dateOfBirth);
      setHomeDistrict(editingApplication.homeDistrict || '');
      setSscExamType(editingApplication.ssc?.examType || 'SSC');
      setSscBoard(editingApplication.ssc?.board || '');
      setSscGroup(editingApplication.ssc?.group || 'Science');
      setSscYear(editingApplication.ssc?.passingYear || '');
      setSscGpa(editingApplication.ssc?.gpa != null ? String(editingApplication.ssc.gpa) : '');
      setHscExamType(editingApplication.hsc?.examType || 'HSC');
      setHscBoard(editingApplication.hsc?.board || '');
      setHscGroup(editingApplication.hsc?.group || 'Science');
      setHscYear(editingApplication.hsc?.passingYear || '');
      setHscGpa(editingApplication.hsc?.gpa != null ? String(editingApplication.hsc.gpa) : '');
      setUniversityBoard(editingApplication.universityBoard);
      setInstitutionName(editingApplication.institutionName);
      setDepartment(editingApplication.department);
      setBachelorSubject(editingApplication.bachelorSubject);
      setBachelorCgpa(
        editingApplication.bachelorCgpa != null ? String(editingApplication.bachelorCgpa) : ''
      );
      setBachelorPassingYear(editingApplication.bachelorPassingYear || '');
      setMasterSubject(editingApplication.masterSubject);
      setMasterCgpa(
        editingApplication.masterCgpa != null ? String(editingApplication.masterCgpa) : ''
      );
      setMasterPassingYear(editingApplication.masterPassingYear || '');
      setSpecialQualifications(editingApplication.specialQualifications);
      setSkills(editingApplication.skills || []);
      setExperience(editingApplication.experience);
      setExperienceYears(String(editingApplication.experienceYears ?? 0));
      setWorkExperiences(editingApplication.workExperiences || []);
      setExpectedSalary(
        editingApplication.expectedSalary != null
          ? String(editingApplication.expectedSalary)
          : ''
      );
      setNoticePeriod(editingApplication.noticePeriod || 'Immediate');
      setContactNumber(editingApplication.contactNumber);
      setEmail(editingApplication.email);
      setPresentAddress(editingApplication.presentAddress);
      setPermanentAddress(editingApplication.permanentAddress);
      setPhoto(editingApplication.photo);
      setCv(editingApplication.cv);
      setAgreedToRequirements(editingApplication.agreedToRequirements);
      setSubmittedApp(null);
      setError(null);
    }
  }, [editingApplication]);

  // Reset branch/post when circular changes (not editing)
  useEffect(() => {
    if (!editingApplication && circular) {
      setBranch((prev) =>
        circular.branches.includes(prev) ? prev : circular.branches[0] || ''
      );
      setPostId((prev) =>
        circular.posts.some((p) => p.id === prev) ? prev : ''
      );
    }
  }, [circular, editingApplication]);

  const selectedPost = useMemo(
    () => circular?.posts.find((p) => p.id === postId) || null,
    [circular, postId]
  );

  // Matching Institutions based on selected University / Board
  const matchingInstitutions = useMemo(() => {
    if (!universityBoard || universityBoard === 'None') return [];
    const list = masterData.institutions.filter(
      (inst) => inst.boardType === universityBoard
    );
    if (list.length > 0) return list;
    return masterData.institutions;
  }, [masterData.institutions, universityBoard]);

  const institutionOptions = useMemo(
    () => matchingInstitutions.map((i) => i.name),
    [matchingInstitutions]
  );

  // Matching Departments based on selected Institution (always provides fallback so no applicant is blocked)
  const departmentOptions = useMemo(() => {
    if (!universityBoard || universityBoard === 'None') return [];
    const found = masterData.institutions.find((i) => i.name === institutionName);
    if (found) return found.departments;
    const set = new Set<string>();
    matchingInstitutions.forEach((i) => i.departments.forEach((d) => set.add(d)));
    if (set.size === 0) {
      masterData.institutions.forEach((i) => i.departments.forEach((d) => set.add(d)));
    }
    return Array.from(set).sort();
  }, [masterData.institutions, matchingInstitutions, institutionName, universityBoard]);

  // Step completion indicators
  const step1Done = Boolean(branch && postId && applicantName.trim() && gender && dateOfBirth && homeDistrict);
  const step2Done = Boolean(
    sscGpa &&
      hscGpa &&
      universityBoard &&
      (universityBoard === 'None' || universityBoard === 'Others' || institutionName) &&
      experience
  );
  const step3Done = Boolean(
    contactNumber.trim() && presentAddress.trim() && permanentAddress.trim() && (cv || editingApplication) && agreedToRequirements
  );

  const handleBoardChange = (val: string) => {
    setUniversityBoard(val);
    setInstitutionName('');
    setDepartment('');
  };

  const handleInstitutionChange = (val: string) => {
    setInstitutionName(val);
    setDepartment('');
  };

  const createEmptyWorkExp = (): WorkExperienceItem => ({
    id: `we-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    organization: '',
    designation: '',
    durationYears: 1,
    startDate: '',
    endDate: '',
    currentlyWorking: false,
    responsibilityTags: [],
    responsibilities: '',
    hasAchievement: false,
    achievementType: '',
    achievementDetails: '',
  });

  const syncTotalExperienceFromList = (list: WorkExperienceItem[]) => {
    if (list.length === 0) {
      setExperienceYears('0');
      return;
    }
    const total = list.reduce((sum, item) => sum + (Number(item.durationYears) || 0), 0);
    setExperienceYears(String(Number(total.toFixed(1))));
    if (!experience && circular?.experienceOptions?.length) {
      if (total <= 0) setExperience(circular.experienceOptions[0] || '');
      else if (total < 1.5 && circular.experienceOptions[1]) setExperience(circular.experienceOptions[1]);
      else if (total < 2.5 && circular.experienceOptions[2]) setExperience(circular.experienceOptions[2]);
      else setExperience(circular.experienceOptions[circular.experienceOptions.length - 1] || '');
    }
  };

  const handleSetJobCount = (count: number) => {
    setWorkExperiences((prev) => {
      let next: WorkExperienceItem[];
      if (count <= 0) {
        next = [];
      } else if (count <= prev.length) {
        next = prev.slice(0, count);
      } else {
        const extra = Array.from({ length: count - prev.length }, () => createEmptyWorkExp());
        next = [...prev, ...extra];
      }
      syncTotalExperienceFromList(next);
      return next;
    });
  };

  const handleAddWorkExperience = () => {
    setWorkExperiences((prev) => {
      const next = [...prev, createEmptyWorkExp()];
      syncTotalExperienceFromList(next);
      return next;
    });
  };

  const handleRemoveWorkExperience = (id: string) => {
    setWorkExperiences((prev) => {
      const next = prev.filter((item) => item.id !== id);
      syncTotalExperienceFromList(next);
      return next;
    });
  };

  const computeMonthsDurationYears = (startDate?: string, endDate?: string, current?: boolean): number | null => {
    if (!startDate) return null;
    const [sy, sm] = startDate.split('-').map(Number);
    if (!sy || !sm) return null;
    let ey: number;
    let em: number;
    if (current) {
      const now = new Date();
      ey = now.getFullYear();
      em = now.getMonth() + 1;
    } else if (endDate) {
      const parts = endDate.split('-').map(Number);
      ey = parts[0];
      em = parts[1];
    } else {
      return null;
    }
    if (!ey || !em) return null;
    const months = Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
    return Number((months / 12).toFixed(1));
  };

  const updateWorkExperienceItem = (id: string, patch: Partial<WorkExperienceItem>) => {
    setWorkExperiences((prev) => {
      const next = prev.map((item) => {
        if (item.id !== id) return item;
        const merged = { ...item, ...patch };
        if ('startDate' in patch || 'endDate' in patch || 'currentlyWorking' in patch) {
          const calc = computeMonthsDurationYears(
            merged.startDate,
            merged.endDate,
            merged.currentlyWorking
          );
          if (calc !== null) merged.durationYears = calc;
        }
        return merged;
      });
      if (
        'durationYears' in patch ||
        'startDate' in patch ||
        'endDate' in patch ||
        'currentlyWorking' in patch
      ) {
        syncTotalExperienceFromList(next);
      }
      return next;
    });
  };

  const handlePhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 500 * 1024) {
      setError('Photo file exceeds the 500KB maximum limit.');
      return;
    }
    setError(null);
    setUploadingPhoto(true);
    try {
      const meta = await api.uploadFile('photo', file);
      setPhoto(meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleCvUpload = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError('CV file exceeds the 3MB maximum limit.');
      return;
    }
    setError(null);
    setUploadingCv(true);
    try {
      const meta = await api.uploadFile('cv', file);
      setCv(meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'CV upload failed');
    } finally {
      setUploadingCv(false);
    }
  };

  const resetForm = () => {
    setPostId('');
    setApplicantName('');
    setGender('');
    setDateOfBirth('');
    setHomeDistrict('');
    setSscExamType('SSC');
    setSscBoard('');
    setSscGroup('Science');
    setSscYear('');
    setSscGpa('');
    setHscExamType('HSC');
    setHscBoard('');
    setHscGroup('Science');
    setHscYear('');
    setHscGpa('');
    setUniversityBoard('');
    setInstitutionName('');
    setDepartment('');
    setBachelorSubject('');
    setBachelorCgpa('');
    setBachelorPassingYear('');
    setMasterSubject('');
    setMasterCgpa('');
    setMasterPassingYear('');
    setSpecialQualifications('');
    setSkills([]);
    setExperience('');
    setExperienceYears('0');
    setWorkExperiences([]);
    setExpectedSalary('');
    setNoticePeriod('Immediate');
    setContactNumber('');
    setEmail('');
    setPresentAddress('');
    setPermanentAddress('');
    setSameAddress(false);
    setPhoto(null);
    setCv(null);
    setAgreedToRequirements(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!circular) return;
    setError(null);

    if (!branch) return setError('Please select a Branch.');
    if (!postId || !selectedPost) return setError('Please select a Post.');
    if (!applicantName.trim()) return setError('Please enter your full name.');
    if (!gender) return setError('Please select Gender.');
    if (selectedPost.gender !== 'Any' && selectedPost.gender !== gender) {
      return setError(`This post is strictly open for ${selectedPost.gender} candidates.`);
    }
    if (!dateOfBirth) return setError('Please enter your Date of Birth.');
    if (!homeDistrict) return setError('Please select your Home District.');
    const parsedSscGpa = sscGpa ? parseFloat(sscGpa) : null;
    if (parsedSscGpa === null || Number.isNaN(parsedSscGpa) || parsedSscGpa < 1 || parsedSscGpa > 5) {
      return setError('Please enter a valid SSC / Dakhil GPA (1.00 - 5.00).');
    }
    const parsedHscGpa = hscGpa ? parseFloat(hscGpa) : null;
    if (parsedHscGpa === null || Number.isNaN(parsedHscGpa) || parsedHscGpa < 1 || parsedHscGpa > 5) {
      return setError('Please enter a valid HSC / Alim GPA (1.00 - 5.00).');
    }
    if (!universityBoard) return setError('Please select your University / Board.');
    if (universityBoard !== 'None' && universityBoard !== 'Others' && !institutionName) {
      return setError('Please select your University / College / Madrasah name.');
    }
    if (universityBoard === 'Public University' && !department) {
      return setError('Please select your Department.');
    }
    const parsedBachCgpa = bachelorCgpa ? parseFloat(bachelorCgpa) : null;
    if (parsedBachCgpa !== null && (Number.isNaN(parsedBachCgpa) || parsedBachCgpa < 0 || parsedBachCgpa > 4)) {
      return setError("Bachelor's CGPA must be between 0.00 and 4.00.");
    }
    const parsedMastCgpa = masterCgpa ? parseFloat(masterCgpa) : null;
    if (parsedMastCgpa !== null && (Number.isNaN(parsedMastCgpa) || parsedMastCgpa < 0 || parsedMastCgpa > 4)) {
      return setError("Master's CGPA must be between 0.00 and 4.00.");
    }
    if (!experience) return setError('Please select your Experience.');
    for (let i = 0; i < workExperiences.length; i++) {
      const we = workExperiences[i];
      if (!we.organization.trim() || !we.designation.trim()) {
        return setError(
          `Please enter Organization and Designation for Experience #${i + 1} (or remove it).`
        );
      }
      if (we.hasAchievement && !we.achievementType && !we.achievementDetails.trim()) {
        return setError(
          `Please select an Achievement Type or describe the special recognition for Experience #${i + 1}.`
        );
      }
    }
    if (!contactNumber.trim()) return setError('Please enter your Contact number.');
    if (!presentAddress.trim()) return setError('Please enter your Present Address.');
    if (!permanentAddress.trim()) return setError('Please enter your Permanent Address.');
    if (!cv && !editingApplication) {
      return setError('Please upload your CV (PDF/JPG/PNG).');
    }
    if (!agreedToRequirements) {
      return setError(
        'Please tick the agreement checkbox confirming you meet all requirements for this post.'
      );
    }

    setSubmitting(true);
    try {
      const payload = {
        circularId: circular.id,
        circularTitle: circular.title,
        branch,
        postId: selectedPost.id,
        postName: selectedPost.name,
        postCategory: selectedPost.category,
        applicantName: applicantName.trim(),
        gender: gender as 'Male' | 'Female',
        dateOfBirth,
        homeDistrict,
        ssc: {
          examType: sscExamType,
          board: sscBoard || 'Other',
          group: sscGroup,
          passingYear: sscYear.trim(),
          gpa: parsedSscGpa,
          scale: 5,
        },
        hsc: {
          examType: hscExamType,
          board: hscBoard || 'Other',
          group: hscGroup,
          passingYear: hscYear.trim(),
          gpa: parsedHscGpa,
          scale: 5,
        },
        universityBoard,
        institutionName: institutionName || 'N/A',
        department: department || bachelorSubject || 'N/A',
        bachelorSubject: bachelorSubject.trim() || department || '',
        bachelorCgpa: parsedBachCgpa,
        bachelorPassingYear: bachelorPassingYear.trim(),
        masterSubject: masterSubject.trim(),
        masterCgpa: parsedMastCgpa,
        masterPassingYear: masterPassingYear.trim(),
        specialQualifications: specialQualifications.trim(),
        skills,
        experience,
        experienceYears: Math.max(0, parseFloat(experienceYears) || 0),
        workExperiences: workExperiences.map((we) => ({
          ...we,
          organization: we.organization.trim(),
          designation: we.designation.trim(),
          responsibilities: we.responsibilities.trim(),
          achievementDetails: we.hasAchievement ? we.achievementDetails.trim() : '',
          achievementType: we.hasAchievement ? we.achievementType : '',
        })),
        expectedSalary: expectedSalary ? parseInt(expectedSalary, 10) : null,
        noticePeriod,
        contactNumber: contactNumber.trim(),
        email: email.trim(),
        presentAddress: presentAddress.trim(),
        permanentAddress: permanentAddress.trim(),
        photo,
        cv,
        agreedToRequirements: true,
      };

      if (editingApplication) {
        const updated = await api.updateApplication(editingApplication.id, payload, 'applicant');
        setSubmittedApp(updated);
        onSubmitted(updated, true);
      } else {
        const created = await api.createApplication(payload);
        setSubmittedApp(created);
        onSubmitted(created, false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedApp) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-8 text-center border-t-[3px] border-t-[#00897B]">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-[#00897B] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            {editingApplication
              ? 'Application Updated Successfully'
              : 'Application Submitted Successfully'}
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Your application for <span className="font-semibold text-slate-800">{submittedApp.postName}</span> ({submittedApp.branch}) has been recorded.
          </p>

          <div className="mt-6 inline-flex flex-col sm:flex-row items-center gap-3 px-5 py-3 bg-slate-50 border border-slate-200 rounded-md">
            <span className="text-xs text-slate-500">Tracking ID</span>
            <span className="font-mono-tabular text-base font-bold text-[#00796B]">
              {submittedApp.trackingId}
            </span>
            <span className="text-xs text-slate-400 hidden sm:inline">|</span>
            <span className="text-xs text-slate-600">
              Current Status: <strong className="text-amber-700">{submittedApp.status}</strong>
            </span>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Save your Tracking ID or use your contact number ({submittedApp.contactNumber}) to check status or modify your application anytime.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
            <button
              type="button"
              onClick={() => onOpenDashboard(submittedApp.trackingId)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#00897B] hover:bg-[#00796B] rounded-md transition-colors"
            >
              View in Applicant Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print Slip
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedApp(null);
                if (!editingApplication) resetForm();
                else onCancelEdit();
              }}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
            >
              {editingApplication ? 'Back to Form' : 'Submit Another Application'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-6 px-4 space-y-6">
      {/* Edit Mode Banner */}
      {editingApplication && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Modifying Application: <span className="font-mono-tabular">{editingApplication.trackingId}</span>
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              Update any details below or upload a revised CV/photo, then save your changes.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-900 bg-white border border-amber-300 rounded-md hover:bg-amber-100 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Cancel Edit
          </button>
        </div>
      )}

      {/* Active Circular Selector */}
      {visibleCirculars.length > 0 && !editingApplication && (
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xs font-semibold text-slate-500">Available Job Circulars</h2>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">
                {circular ? `${circular.code} — ${circular.title}` : 'Select a circular'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {visibleCirculars.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCircularId(c.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    c.id === selectedCircularId
                      ? 'bg-[#00897B] text-white border-[#00897B]'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{c.code}</span>
                  <span className="opacity-80">({c.status})</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {!circular ? (
        <div className="bg-white rounded-lg border border-slate-200 p-10 text-center">
          <p className="text-sm text-slate-600">No active job circulars are currently published.</p>
        </div>
      ) : circular.status === 'Closed' && !editingApplication ? (
        <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-2">
            <CircularStatusBadge status={circular.status} />
            <span className="text-xs text-slate-500 font-mono-tabular">
              Deadline was {circular.deadline}
            </span>
          </div>
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{circular.title}</h2>
          <p className="max-w-xl mx-auto text-sm text-slate-600 leading-relaxed">
            {circular.closedMessage}
          </p>
          {visibleCirculars.some((c) => c.status === 'Open') && (
            <button
              type="button"
              onClick={() => {
                const open = visibleCirculars.find((c) => c.status === 'Open');
                if (open) setSelectedCircularId(open.id);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#00897B] hover:bg-[#00796B] rounded-md transition-colors"
            >
              Switch to Open Circular
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Deadline & Branch Header Card matching screenshot 2 */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-6 flex flex-col items-center text-center gap-4">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-[#F5EFEA] text-[#5C4B3B] text-sm font-medium">
              <Calendar className="w-4 h-4" />
              <span>Deadline:</span>
              <span className="font-mono-tabular font-semibold">{circular.deadline}</span>
            </div>

            <div className="w-full max-w-md rounded-xl border border-blue-500/80 px-6 py-4 bg-white">
              <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Branch
              </div>
              <div className="text-lg font-bold text-blue-600 mt-1">
                {branch || circular.branches[0] || 'Select Branch'}
              </div>
              {circular.branches.length > 1 && (
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  {circular.branches.map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBranch(b)}
                      className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                        b === branch
                          ? 'bg-blue-600 text-white font-medium'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {circular.subtitle && (
              <p className="text-xs text-slate-500">{circular.subtitle}</p>
            )}
          </div>

          {/* 3-Step Completion Indicator */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs px-5 py-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {[
                { num: 1, label: 'Basic Info & Post', done: step1Done },
                { num: 2, label: 'SSC, HSC & University', done: step2Done },
                { num: 3, label: 'Contact, CV & Confirmation', done: step3Done },
              ].map((st) => (
                <div key={st.num} className="flex items-center gap-2.5">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 tabular-nums ${
                      st.done
                        ? 'bg-[#00897B] text-white'
                        : 'bg-slate-100 text-slate-600 border border-slate-300'
                    }`}
                  >
                    {st.done ? <CheckCircle2 className="w-3.5 h-3.5" /> : st.num}
                  </span>
                  <span className={st.done ? 'font-semibold text-[#00796B]' : 'text-slate-600 font-medium'}>
                    {st.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Basic Information */}
            <section className="bg-white rounded-lg border border-slate-200 shadow-xs border-t-[3px] border-t-[#00897B] p-6">
              <div className="flex items-center gap-3 pb-4 border-b border-[#00897B]/40">
                <span className="w-7 h-7 rounded-full bg-[#00897B] text-white text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                  1
                </span>
                <h3 className="text-base font-bold text-slate-900">Basic Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Branch <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  >
                    <option value="">Select</option>
                    {circular.branches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-50/70 border border-[#00897B]/50 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Select Post <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={postId}
                    onChange={(e) => {
                      setPostId(e.target.value);
                      setAgreedToRequirements(false);
                    }}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  >
                    <option value="">Select</option>
                    {circular.posts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.category})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dynamic Post Requirements Card */}
                {selectedPost && (
                  <div className="md:col-span-2 rounded-md border border-[#00897B]/35 bg-[#00897B]/[0.04] p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ClipboardCheck className="w-4 h-4 text-[#00897B] shrink-0" />
                        <h4 className="text-sm font-bold text-slate-900">
                          Post Requirements & Qualifications — {selectedPost.name}
                        </h4>
                      </div>
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                        <span>{selectedPost.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>Positions: <strong className="tabular-nums">{selectedPost.positions}</strong></span>
                        <span aria-hidden="true">·</span>
                        <span>Salary: <strong>{selectedPost.salary}</strong></span>
                        <span aria-hidden="true">·</span>
                        <span>Gender: <strong>{selectedPost.gender}</strong></span>
                        {selectedPost.ageLimit && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Age: <strong>{selectedPost.ageLimit}</strong></span>
                          </>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-700 font-medium">
                      Summary: {selectedPost.qualificationSummary} (Min Experience: {selectedPost.minExperience})
                    </p>

                    {selectedPost.requirements.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-5">
                        {selectedPost.requirements.map((req, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {req}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Full name as per academic certificates"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  />
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Gender <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as 'Male' | 'Female' | '')}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  {selectedPost && selectedPost.gender !== 'Any' && gender && gender !== selectedPost.gender && (
                    <p className="text-[11px] text-rose-600 mt-1">
                      Note: This post requires {selectedPost.gender} candidates.
                    </p>
                  )}
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Date of Birth <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  />
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Home District <span className="text-rose-500">*</span>
                  </label>
                  <SearchableSelect
                    value={homeDistrict}
                    onChange={setHomeDistrict}
                    options={masterData.districts}
                    placeholder="Select Home District..."
                  />
                </div>
              </div>
            </section>

            {/* Step 2: Education & Experience */}
            <section className="bg-white rounded-lg border border-slate-200 shadow-xs border-t-[3px] border-t-[#00897B] p-6">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#00897B]/40">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#00897B] text-white text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                    2
                  </span>
                  <h3 className="text-base font-bold text-slate-900">Education & Experience</h3>
                </div>
                {universityBoard === 'Public University' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00796B]">
                    <GraduationCap className="w-4 h-4" />
                    UGC Public Universities Directory Active ({institutionOptions.length})
                  </span>
                )}
              </div>

              <div className="space-y-5 mt-5">
                {/* SSC & HSC Structured Rows */}
                <div className="grid grid-cols-1 gap-4">
                  {/* SSC / Dakhil */}
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-4">
                    <div className="text-xs font-bold text-slate-800 mb-3">
                      SSC / Dakhil / O-Level Result <span className="text-rose-500">*</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">Exam</label>
                        <select
                          value={sscExamType}
                          onChange={(e) => setSscExamType(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value="SSC">SSC</option>
                          <option value="Dakhil">Dakhil</option>
                          <option value="O-Level">O-Level</option>
                          <option value="Vocational">SSC (Voc)</option>
                        </select>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] text-slate-600 mb-1">Board</label>
                        <select
                          value={sscBoard}
                          onChange={(e) => setSscBoard(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value="">Select Board</option>
                          {masterData.educationBoards.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">Group</label>
                        <select
                          value={sscGroup}
                          onChange={(e) => setSscGroup(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value="Science">Science</option>
                          <option value="Humanities">Humanities</option>
                          <option value="Business Studies">Business Studies</option>
                          <option value="General">General</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">Passing Year</label>
                        <input
                          type="text"
                          value={sscYear}
                          onChange={(e) => setSscYear(e.target.value)}
                          placeholder="e.g. 2014"
                          className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">
                          GPA (out of 5.00) *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          max="5"
                          value={sscGpa}
                          onChange={(e) => setSscGpa(e.target.value)}
                          placeholder="5.00"
                          className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                        />
                      </div>
                    </div>
                  </div>

                  {/* HSC / Alim */}
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-4">
                    <div className="text-xs font-bold text-slate-800 mb-3">
                      HSC / Alim / A-Level / Diploma Result <span className="text-rose-500">*</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">Exam</label>
                        <select
                          value={hscExamType}
                          onChange={(e) => setHscExamType(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value="HSC">HSC</option>
                          <option value="Alim">Alim</option>
                          <option value="A-Level">A-Level</option>
                          <option value="Diploma">Diploma</option>
                        </select>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] text-slate-600 mb-1">Board</label>
                        <select
                          value={hscBoard}
                          onChange={(e) => setHscBoard(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value="">Select Board</option>
                          {masterData.educationBoards.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">Group</label>
                        <select
                          value={hscGroup}
                          onChange={(e) => setHscGroup(e.target.value)}
                          className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md"
                        >
                          <option value="Science">Science</option>
                          <option value="Humanities">Humanities</option>
                          <option value="Business Studies">Business Studies</option>
                          <option value="General">General</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">Passing Year</label>
                        <input
                          type="text"
                          value={hscYear}
                          onChange={(e) => setHscYear(e.target.value)}
                          placeholder="e.g. 2016"
                          className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-600 mb-1">
                          GPA (out of 5.00) *
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="1"
                          max="5"
                          value={hscGpa}
                          onChange={(e) => setHscGpa(e.target.value)}
                          placeholder="5.00"
                          className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* University & Higher Education */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      University / Board <span className="text-rose-500">*</span>
                    </label>
                    <select
                      value={universityBoard}
                      onChange={(e) => handleBoardChange(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                    >
                      <option value="">Select</option>
                      {circular.universityBoardOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      University / College / Madrasah name
                      {universityBoard !== 'None' && universityBoard !== 'Others' && (
                        <span className="text-rose-500"> *</span>
                      )}
                    </label>
                    <SearchableSelect
                      value={institutionName}
                      onChange={handleInstitutionChange}
                      options={institutionOptions}
                      disabled={!universityBoard || universityBoard === 'None'}
                      allowCustom
                      customLabel="University not listed?"
                      placeholder={
                        !universityBoard
                          ? 'Select University/Board first'
                          : universityBoard === 'Public University'
                          ? 'Search UGC Public University...'
                          : 'Select or search institution...'
                      }
                    />
                  </div>

                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Department / Discipline
                      {universityBoard === 'Public University' && (
                        <span className="text-rose-500"> *</span>
                      )}
                    </label>
                    <SearchableSelect
                      value={department}
                      onChange={(val) => {
                        setDepartment(val);
                        if (!bachelorSubject) setBachelorSubject(val);
                      }}
                      options={departmentOptions}
                      disabled={!universityBoard || universityBoard === 'None'}
                      allowCustom
                      customLabel="Department missing from list?"
                      placeholder={
                        !universityBoard
                          ? 'Select University/Board first'
                          : !institutionName
                          ? 'Select or type Department...'
                          : 'Select or type Department...'
                      }
                    />
                    <p className="text-[11px] text-slate-500 mt-1">
                      If your department is missing, type it in the search box or click "Enter manually".
                    </p>
                  </div>

                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Experience Category <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={experience}
                        onChange={(e) => {
                          setExperience(e.target.value);
                          const m = e.target.value.match(/\d+/);
                          if (m) setExperienceYears(m[0]);
                        }}
                        className="w-full px-2.5 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                      >
                        <option value="">Select</option>
                        {circular.experienceOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Exact Years
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="40"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(e.target.value)}
                        placeholder="e.g. 2.5"
                        className="w-full px-2.5 py-2 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5 space-y-2.5">
                    <label className="block text-xs font-medium text-slate-700">
                      Bachelor's / Fazil Details
                    </label>
                    <input
                      type="text"
                      value={bachelorSubject}
                      onChange={(e) => setBachelorSubject(e.target.value)}
                      placeholder="Subject (e.g. English, CSE, Fazil)"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={bachelorCgpa}
                        onChange={(e) => setBachelorCgpa(e.target.value)}
                        placeholder="CGPA (out of 4.00)"
                        className="px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                      />
                      <input
                        type="text"
                        value={bachelorPassingYear}
                        onChange={(e) => setBachelorPassingYear(e.target.value)}
                        placeholder="Passing Year (e.g. 2020)"
                        className="px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5 space-y-2.5">
                    <label className="block text-xs font-medium text-slate-700">
                      Master's / Kamil Details (if applicable)
                    </label>
                    <input
                      type="text"
                      value={masterSubject}
                      onChange={(e) => setMasterSubject(e.target.value)}
                      placeholder="Subject (e.g. Applied Linguistics, Kamil)"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    />
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="4"
                        value={masterCgpa}
                        onChange={(e) => setMasterCgpa(e.target.value)}
                        placeholder="CGPA (out of 4.00)"
                        className="px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                      />
                      <input
                        type="text"
                        value={masterPassingYear}
                        onChange={(e) => setMasterPassingYear(e.target.value)}
                        placeholder="Passing Year (e.g. 2022)"
                        className="px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>

                  {/* Structured Key Skills Checkboxes */}
                  <div className="md:col-span-2 bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                    <label className="block text-xs font-medium text-slate-700 mb-2">
                      Key Competencies & Certifications (Select all that apply — used for shortlisting)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {(circular.skillOptions?.length
                        ? circular.skillOptions
                        : masterData.defaultSkillOptions
                      ).map((sk) => {
                        const active = skills.includes(sk);
                        return (
                          <label
                            key={sk}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md border cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#00897B]/10 border-[#00897B] text-[#00796B] font-medium'
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={active}
                              onChange={(e) => {
                                if (e.target.checked) setSkills([...skills, sk]);
                                else setSkills(skills.filter((s) => s !== sk));
                              }}
                              className="rounded border-slate-300 text-[#00897B]"
                            />
                            <span>{sk}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="md:col-span-2 bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Special Qualifications (if any)
                    </label>
                    <input
                      type="text"
                      value={specialQualifications}
                      onChange={(e) => setSpecialQualifications(e.target.value)}
                      placeholder="e.g. Hifzul Quran, IELTS 7.5, B.Ed, Technical Certifications"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                    />
                  </div>

                  {/* Dynamic Multi-Job Experience, Responsibilities & Achievements Builder */}
                  {circular.enableDetailedExperience !== false && (
                    <div className="md:col-span-2 bg-slate-50/70 border border-slate-200/80 rounded-md p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-[#00897B]" />
                            <h4 className="text-sm font-bold text-slate-900">
                              Previous Job Experiences, Responsibilities & Achievements
                            </h4>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            Select how many organizations you worked at (1, 2, 3...) or add entries to list your role, responsibilities, and any special awards/achievements.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {[0, 1, 2, 3].map((cnt) => (
                            <button
                              key={cnt}
                              type="button"
                              onClick={() => handleSetJobCount(cnt)}
                              className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                                workExperiences.length === cnt
                                  ? 'bg-[#00897B] text-white border-[#00897B]'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {cnt === 0 ? '0 (Fresher)' : `${cnt} ${cnt === 1 ? 'Job' : 'Jobs'}`}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={handleAddWorkExperience}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#00796B] bg-white border border-[#00897B] hover:bg-[#00897B]/5 rounded-md transition-colors whitespace-nowrap shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Experience #{workExperiences.length + 1}
                          </button>
                        </div>
                      </div>

                      {workExperiences.length === 0 ? (
                        <div className="bg-white border border-dashed border-slate-300 rounded-md p-4 text-center text-xs text-slate-500">
                          No prior job experiences added. If you have work experience, click <strong>1 Job</strong>, <strong>2 Jobs</strong>, or <strong>+ Add Experience</strong> above.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {workExperiences.map((we, idx) => {
                            const achievementOpts =
                              circular.achievementTypeOptions?.length
                                ? circular.achievementTypeOptions
                                : masterData.defaultAchievementTypes;
                            const respTags =
                              circular.responsibilityTagOptions?.length
                                ? circular.responsibilityTagOptions
                                : masterData.defaultResponsibilityTags;

                            return (
                              <div
                                key={we.id}
                                className="bg-white border border-slate-200 rounded-md p-4 space-y-3.5"
                              >
                                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                                  <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded-full bg-[#00897B]/10 text-[#00796B] text-xs font-bold flex items-center justify-center tabular-nums">
                                      {idx + 1}
                                    </span>
                                    <span className="text-xs font-bold text-slate-900">
                                      Job Experience #{idx + 1}
                                    </span>
                                    {we.hasAchievement && (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                        <Award className="w-3.5 h-3.5" />
                                        Achievement Recorded
                                      </span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveWorkExperience(we.id)}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 rounded"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Remove
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                  <div className="sm:col-span-2">
                                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                      Organization / Institution Name <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      value={we.organization}
                                      onChange={(e) =>
                                        updateWorkExperienceItem(we.id, { organization: e.target.value })
                                      }
                                      placeholder="e.g. Dhaka Residential Model College"
                                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                                    />
                                  </div>

                                  <div className="sm:col-span-2">
                                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                      Designation / Role <span className="text-rose-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      value={we.designation}
                                      onChange={(e) =>
                                        updateWorkExperienceItem(we.id, { designation: e.target.value })
                                      }
                                      placeholder="e.g. Senior Lecturer / Software Coordinator"
                                      className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                      From (Month)
                                    </label>
                                    <input
                                      type="month"
                                      value={we.startDate || ''}
                                      onChange={(e) =>
                                        updateWorkExperienceItem(we.id, { startDate: e.target.value })
                                      }
                                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                                    />
                                  </div>

                                  <div>
                                    <div className="flex items-center justify-between mb-1">
                                      <label className="block text-[11px] font-medium text-slate-700">
                                        To (Month)
                                      </label>
                                      <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={Boolean(we.currentlyWorking)}
                                          onChange={(e) =>
                                            updateWorkExperienceItem(we.id, {
                                              currentlyWorking: e.target.checked,
                                              endDate: e.target.checked ? '' : we.endDate,
                                            })
                                          }
                                          className="rounded border-slate-300 text-[#00897B]"
                                        />
                                        Present
                                      </label>
                                    </div>
                                    <input
                                      type="month"
                                      disabled={Boolean(we.currentlyWorking)}
                                      value={we.currentlyWorking ? '' : we.endDate || ''}
                                      onChange={(e) =>
                                        updateWorkExperienceItem(we.id, { endDate: e.target.value })
                                      }
                                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md disabled:bg-slate-100"
                                    />
                                  </div>

                                  <div>
                                    <label className="block text-[11px] font-medium text-slate-700 mb-1">
                                      Duration (Years)
                                    </label>
                                    <input
                                      type="number"
                                      step="0.5"
                                      min="0"
                                      max="40"
                                      value={we.durationYears}
                                      onChange={(e) =>
                                        updateWorkExperienceItem(we.id, {
                                          durationYears: Math.max(0, parseFloat(e.target.value) || 0),
                                        })
                                      }
                                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-white border border-slate-300 rounded-md"
                                    />
                                  </div>
                                </div>

                                {/* Key Responsibilities */}
                                <div className="space-y-2">
                                  <label className="block text-[11px] font-semibold text-slate-700">
                                    Key Responsibilities (মূল দায়িত্বসমূহ)
                                  </label>
                                  <div className="flex flex-wrap gap-1.5">
                                    {respTags.map((tag) => {
                                      const active = (we.responsibilityTags || []).includes(tag);
                                      return (
                                        <button
                                          key={tag}
                                          type="button"
                                          onClick={() => {
                                            const nextTags = active
                                              ? we.responsibilityTags.filter((t) => t !== tag)
                                              : [...(we.responsibilityTags || []), tag];
                                            updateWorkExperienceItem(we.id, {
                                              responsibilityTags: nextTags,
                                            });
                                          }}
                                          className={`px-2.5 py-1 text-[11px] rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                                            active
                                              ? 'bg-[#00897B]/10 border-[#00897B] text-[#00796B] font-medium'
                                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                                          }`}
                                        >
                                          {tag}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <textarea
                                    rows={2}
                                    value={we.responsibilities}
                                    onChange={(e) =>
                                      updateWorkExperienceItem(we.id, {
                                        responsibilities: e.target.value,
                                      })
                                    }
                                    placeholder="Briefly describe your main responsibilities and daily duties in this role..."
                                    className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#00897B]"
                                  />
                                </div>

                                {/* Special Achievement / Recognition Section */}
                                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-800">
                                    <input
                                      type="checkbox"
                                      checked={we.hasAchievement}
                                      onChange={(e) =>
                                        updateWorkExperienceItem(we.id, {
                                          hasAchievement: e.target.checked,
                                          achievementType:
                                            e.target.checked && !we.achievementType
                                              ? achievementOpts[0] || ''
                                              : we.achievementType,
                                        })
                                      }
                                      className="rounded border-slate-300 text-[#00897B]"
                                    />
                                    <span>
                                      এই চাকরিতে বিশেষ কোনো অ্যাচিভমেন্ট / অ্যাওয়ার্ড / প্রমোশন বা স্বীকৃতি ছিল কি? (Did you earn any special achievement or recognition here?)
                                    </span>
                                  </label>

                                  {we.hasAchievement && (
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-md bg-amber-50/60 border border-amber-200">
                                      <div>
                                        <label className="block text-[11px] font-medium text-amber-900 mb-1">
                                          Achievement Category
                                        </label>
                                        <select
                                          value={we.achievementType}
                                          onChange={(e) =>
                                            updateWorkExperienceItem(we.id, {
                                              achievementType: e.target.value,
                                            })
                                          }
                                          className="w-full px-2.5 py-1.5 text-xs bg-white border border-amber-300 rounded-md"
                                        >
                                          <option value="">Select Category</option>
                                          {achievementOpts.map((opt) => (
                                            <option key={opt} value={opt}>
                                              {opt}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                      <div className="sm:col-span-2">
                                        <label className="block text-[11px] font-medium text-amber-900 mb-1">
                                          What did you achieve or receive?
                                        </label>
                                        <input
                                          type="text"
                                          value={we.achievementDetails}
                                          onChange={(e) =>
                                            updateWorkExperienceItem(we.id, {
                                              achievementDetails: e.target.value,
                                            })
                                          }
                                          placeholder="e.g. Best Teacher Award 2025, 15% performance increment, promoted within 1 year..."
                                          className="w-full px-3 py-1.5 text-xs bg-white border border-amber-300 rounded-md"
                                        />
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Step 3: Other Information & Uploads */}
            <section className="bg-white rounded-lg border border-slate-200 shadow-xs border-t-[3px] border-t-[#00897B] p-6">
              <div className="flex items-center gap-3 pb-4 border-b border-[#00897B]/40">
                <span className="w-7 h-7 rounded-full bg-[#00897B] text-white text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                  3
                </span>
                <h3 className="text-base font-bold text-slate-900">Other Information</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Contact number <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  />
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  />
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Expected Monthly Salary (BDT)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={expectedSalary}
                    onChange={(e) => setExpectedSalary(e.target.value)}
                    placeholder="e.g. 32000"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  />
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Notice Period / Joining Availability
                  </label>
                  <select
                    value={noticePeriod}
                    onChange={(e) => setNoticePeriod(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  >
                    <option value="Immediate">Immediate</option>
                    <option value="15 Days">15 Days</option>
                    <option value="1 Month">1 Month</option>
                    <option value="2 Months+">2 Months+</option>
                  </select>
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Present Address <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={presentAddress}
                    onChange={(e) => {
                      setPresentAddress(e.target.value);
                      if (sameAddress) setPermanentAddress(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  />
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-md p-3.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-700">
                      Permanent Address <span className="text-rose-500">*</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAddress}
                        onChange={(e) => {
                          setSameAddress(e.target.checked);
                          if (e.target.checked) setPermanentAddress(presentAddress);
                        }}
                        className="rounded border-slate-300 text-[#00897B] focus:ring-[#00897B]"
                      />
                      Same as present
                    </label>
                  </div>
                  <textarea
                    rows={3}
                    value={permanentAddress}
                    onChange={(e) => setPermanentAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00897B]/25 focus:border-[#00897B]"
                  />
                </div>

                {/* Photo Upload */}
                <div className="bg-white border border-slate-200 rounded-md p-4">
                  <div className="text-sm font-bold text-slate-900 mb-2">
                    Upload your photo - only for males (300×300 pixels)
                  </div>
                  <label className="block border-2 border-dashed border-slate-300 hover:border-[#00897B] rounded-md p-5 text-center cursor-pointer transition-colors">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                    />
                    {photo ? (
                      <div className="flex items-center justify-center gap-4">
                        <img
                          src={photo.url}
                          alt="Applicant photo"
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-md object-cover border border-slate-200"
                        />
                        <div className="text-left">
                          <p className="text-xs font-semibold text-slate-800 truncate max-w-[180px]">
                            {photo.originalName}
                          </p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {Math.round(photo.size / 1024)} KB · Click to replace
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-500">
                        <Upload className="w-6 h-6 text-slate-400" />
                        <span className="text-xs font-medium">
                          {uploadingPhoto
                            ? 'Uploading photo...'
                            : 'Select or drag & drop your image'}
                        </span>
                      </div>
                    )}
                  </label>
                  <p className="text-[11px] text-slate-500 mt-2">
                    (Maximum 500KB, JPG/PNG)
                  </p>
                </div>

                {/* CV Upload */}
                <div className="bg-white border border-slate-200 rounded-md p-4">
                  <div className="text-sm font-bold text-slate-900 mb-2">
                    Upload your CV (PDF) <span className="text-rose-500">*</span>
                  </div>
                  <label className="block border-2 border-dashed border-slate-300 hover:border-[#00897B] rounded-md p-5 text-center cursor-pointer transition-colors">
                    <input
                      type="file"
                      accept="application/pdf,image/png,image/jpeg,image/jpg"
                      className="hidden"
                      onChange={(e) => handleCvUpload(e.target.files?.[0])}
                    />
                    {cv ? (
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-10 h-10 rounded-md bg-[#00897B]/10 text-[#00897B] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-semibold text-slate-800 truncate max-w-[200px]">
                            {cv.originalName}
                          </p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {Math.round(cv.size / 1024)} KB · Click to replace
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-slate-500">
                        <Upload className="w-6 h-6 text-slate-400" />
                        <span className="text-xs font-medium">
                          {uploadingCv
                            ? 'Uploading CV...'
                            : 'Select or drag & drop your file'}
                        </span>
                      </div>
                    )}
                  </label>
                  <p className="text-[11px] text-slate-500 mt-2">
                    (Maximum 3MB, JPG/PNG/PDF)
                  </p>
                </div>
              </div>

              {/* Mandatory Terms & Requirements Agreement Checkbox */}
              <div className="mt-6 p-4 rounded-md border border-slate-200 bg-slate-50">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreedToRequirements}
                    onChange={(e) => setAgreedToRequirements(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#00897B] focus:ring-[#00897B]"
                  />
                  <div className="text-xs text-slate-700 leading-relaxed">
                    <span className="font-semibold text-slate-900 block">
                      আমি এই পদের সকল যোগ্যতা, শর্তাবলী ও নির্দেশনা পড়েছি এবং তা পূরণ করতে সম্মত হয়েছি।
                    </span>
                    <span className="text-slate-600">
                      I confirm that all provided information is accurate and I meet all qualifications and terms specified for{' '}
                      <strong>{selectedPost ? selectedPost.name : 'the selected post'}</strong>.
                    </span>
                  </div>
                </label>
              </div>
            </section>

            {error && (
              <div className="flex items-center gap-2.5 p-3.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-center gap-3 pb-6">
              {editingApplication && (
                <button
                  type="button"
                  onClick={onCancelEdit}
                  className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={submitting || uploadingPhoto || uploadingCv}
                className="inline-flex items-center gap-2 px-8 py-2.5 text-sm font-semibold text-white bg-[#00897B] hover:bg-[#00796B] disabled:opacity-50 rounded-md shadow-xs transition-colors"
              >
                <UserCheck className="w-4 h-4" />
                {submitting
                  ? 'Saving...'
                  : editingApplication
                  ? 'Save Modified Application'
                  : 'Submit'}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
