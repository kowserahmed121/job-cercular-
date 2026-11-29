export type CircularStatus = 'Open' | 'Closed' | 'Draft';

export type ApplicationStatus =
  | 'Pending'
  | 'Processing'
  | 'Shortlisted'
  | 'Approved'
  | 'Rejected';

export type GenderEligibility = 'Male' | 'Female' | 'Any';

export interface AcademicExamRecord {
  examType: string; // e.g. SSC, Dakhil, O-Level / HSC, Alim, A-Level, Diploma
  board: string;
  group: string;
  passingYear: string;
  gpa: number | null; // normalized on 5.00 scale (or 4.00 for Honours/Masters)
  scale: number; // 5 or 4
  divisionOrGrade?: string;
}

export interface WorkExperienceItem {
  id: string;
  organization: string;
  designation: string;
  departmentOrSubject?: string;
  durationYears: number;
  startDate?: string; // YYYY-MM
  endDate?: string; // YYYY-MM
  currentlyWorking?: boolean;
  responsibilityTags: string[];
  responsibilities: string;
  hasAchievement: boolean;
  achievementType: string;
  achievementDetails: string;
}

export interface JobPost {
  id: string;
  name: string;
  category: string;
  gender: GenderEligibility;
  positions: number;
  salary: string;
  qualificationSummary: string;
  requirements: string[];
  minExperience: string;
  ageLimit?: string;
  // Optional screening benchmarks for high-volume shortlisting
  minSscGpa?: number | null;
  minHscGpa?: number | null;
  minBachelorCgpa?: number | null;
}

export interface Circular {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  status: CircularStatus;
  deadline: string; // YYYY-MM-DD
  closedMessage: string;
  branches: string[];
  universityBoardOptions: string[];
  experienceOptions: string[];
  jobCategories: string[];
  skillOptions?: string[];
  achievementTypeOptions?: string[];
  responsibilityTagOptions?: string[];
  enableDetailedExperience?: boolean;
  posts: JobPost[];
  createdAt: string;
  updatedAt: string;
}

export interface InstitutionEntry {
  id: string;
  name: string;
  shortName?: string;
  boardType: string;
  departments: string[];
}

export interface UploadedFileMeta {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface StatusHistoryEntry {
  status: ApplicationStatus;
  note?: string;
  updatedAt: string;
  updatedBy: string;
}

export interface JobApplication {
  id: string;
  trackingId: string;
  circularId: string;
  circularTitle: string;
  branch: string;
  postId: string;
  postName: string;
  postCategory: string;
  applicantName: string;
  gender: 'Male' | 'Female';
  dateOfBirth: string;
  homeDistrict: string;

  // SSC & HSC structured records
  ssc: AcademicExamRecord;
  hsc: AcademicExamRecord;

  // Higher Education & Experience
  universityBoard: string;
  institutionName: string;
  department: string;
  bachelorSubject: string;
  bachelorCgpa: number | null;
  bachelorPassingYear: string;
  masterSubject: string;
  masterCgpa: number | null;
  masterPassingYear: string;
  specialQualifications: string;
  skills: string[];
  experience: string;
  experienceYears: number;
  workExperiences: WorkExperienceItem[];

  // Logistics & Screening
  expectedSalary: number | null;
  noticePeriod: string;

  // Contact & Files
  contactNumber: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;
  photo: UploadedFileMeta | null;
  cv: UploadedFileMeta | null;
  agreedToRequirements: boolean;
  status: ApplicationStatus;
  adminNote: string;
  allowApplicantEdit: boolean;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface MasterData {
  allBranches: string[];
  defaultUniversityBoardOptions: string[];
  defaultExperienceOptions: string[];
  defaultJobCategories: string[];
  defaultSkillOptions: string[];
  defaultAchievementTypes: string[];
  defaultResponsibilityTags: string[];
  educationBoards: string[];
  districts: string[];
  institutions: InstitutionEntry[];
}

export interface BootstrapResponse {
  circulars: Circular[];
  masterData: MasterData;
}

export interface ApplicationsQueryResponse {
  applications: JobApplication[];
  total: number;
  countsByStatus: Record<ApplicationStatus | 'All', number>;
}
