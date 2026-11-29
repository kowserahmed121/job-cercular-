import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type {
  ApplicationStatus,
  Circular,
  JobApplication,
  JobPost,
  MasterData,
} from '../src/types.ts';
import {
  BANGLADESH_DISTRICTS,
  BANGLADESH_EDUCATION_BOARDS,
  DEFAULT_ACHIEVEMENT_TYPES,
  DEFAULT_BRANCHES,
  DEFAULT_EXPERIENCE_OPTIONS,
  DEFAULT_JOB_CATEGORIES,
  DEFAULT_RESPONSIBILITY_TAGS,
  DEFAULT_SKILL_OPTIONS,
  DEFAULT_UNIVERSITY_BOARD_OPTIONS,
  INITIAL_INSTITUTIONS,
} from './ugcData.ts';

interface DatabaseSchema {
  circulars: Circular[];
  masterData: MasterData;
  applications: JobApplication[];
  sequenceCounter: number;
}

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'database.json');

export function computeAge(dob: string): number | null {
  if (!dob) return null;
  const parsed = new Date(dob);
  if (Number.isNaN(parsed.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - parsed.getFullYear();
  const m = now.getMonth() - parsed.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < parsed.getDate())) {
    age--;
  }
  return age;
}

export function computeMeritScore(app: JobApplication): number {
  const ssc = app.ssc?.gpa ? (app.ssc.gpa / (app.ssc.scale || 5)) * 25 : 0;
  const hsc = app.hsc?.gpa ? (app.hsc.gpa / (app.hsc.scale || 5)) * 25 : 0;
  const bach = app.bachelorCgpa ? (app.bachelorCgpa / 4) * 30 : 0;
  const mast = app.masterCgpa ? (app.masterCgpa / 4) * 10 : 0;
  const exp = Math.min(app.experienceYears || 0, 5) * 2;
  return Number((ssc + hsc + bach + mast + exp).toFixed(2));
}

function createInitialData(): DatabaseSchema {
  const now = new Date().toISOString();

  const circularOpen: Circular = {
    id: 'circ-2026-spring',
    code: 'CIR-2026-02',
    title: 'নিয়োগ বিজ্ঞপ্তি ২০২৬ — একাডেমিক ও প্রশাসনিক পদসমূহ',
    subtitle: 'Campus Teaching, Principal & Operations Recruitment Cycle',
    status: 'Open',
    deadline: '2026-12-31',
    closedMessage:
      "We're sorry! The application period for this position has already ended. We are unable to accept new submissions at this time. Please apply again when the next recruitment cycle opens. Jazakumullahu Khayran",
    branches: [
      'কুমিল্লা (ছোটশালঘর)',
      'ঢাকা (মিরপুর প্রধান শাখা)',
      'ঢাকা (উত্তরা ক্যাম্পাস)',
      'চট্টগ্রাম (হালিশহর)',
    ],
    universityBoardOptions: [...DEFAULT_UNIVERSITY_BOARD_OPTIONS],
    experienceOptions: [...DEFAULT_EXPERIENCE_OPTIONS],
    jobCategories: [...DEFAULT_JOB_CATEGORIES],
    skillOptions: [...DEFAULT_SKILL_OPTIONS],
    achievementTypeOptions: [...DEFAULT_ACHIEVEMENT_TYPES],
    responsibilityTagOptions: [...DEFAULT_RESPONSIBILITY_TAGS],
    enableDetailedExperience: true,
    posts: [
      {
        id: 'post-principal',
        name: 'Principal / অধ্যক্ষ',
        category: 'Madrasatus Sunnah',
        gender: 'Male',
        positions: 2,
        salary: '45,000 - 65,000 BDT',
        qualificationSummary: 'Kamil / Dawra-e-Hadith or Masters in Islamic Studies / Arabic with 3+ years leadership',
        requirements: [
          'ন্যূনতম কামিল / দাওরায়ে হাদিস অথবা ইসলামিক স্টাডিজ / আরবি বিষয়ে স্নাতকোত্তর ডিগ্রি (কমপক্ষে ২য় শ্রেণি বা সমমান সিজিপিএ ২.৭৫)।',
          'সংশ্লিষ্ট শিক্ষা প্রতিষ্ঠানে অধ্যক্ষ, উপাধ্যক্ষ বা প্রশাসনিক প্রধান হিসেবে কমপক্ষে ৩ বছরের বাস্তব অভিজ্ঞতা।',
          'বাংলা, ইংরেজি ও আরবি ভাষায় সাবলীল যোগাযোগ ও পাঠদান দক্ষতা।',
          'কম্পিউটার অফিস অ্যাপ্লিকেশন এবং একাডেমিক মনিটরিং সফটওয়্যার পরিচালনায় পারদর্শী।',
        ],
        minExperience: '3 years or more',
        ageLimit: '30 - 50 Years',
        minSscGpa: 4.0,
        minHscGpa: 4.0,
        minBachelorCgpa: 3.0,
      },
      {
        id: 'post-senior-teacher-eng',
        name: 'Senior Lecturer (English & General)',
        category: 'Academic & Teaching',
        gender: 'Any',
        positions: 6,
        salary: '28,000 - 38,000 BDT',
        qualificationSummary: 'Honours & Masters in English / Relevant Subject from UGC Recognized University',
        requirements: [
          'ইউজিসি অনুমোদিত পাবলিক বা প্রাইভেট বিশ্ববিদ্যালয় থেকে ইংরেজি অথবা সংশ্লিষ্ট বিষয়ে অনার্সসহ মাস্টার্স ডিগ্রি।',
          'SSC ও HSC পরীক্ষায় ন্যূনতম জিপিএ ৪.০০ এবং স্নাতকে সিজিপিএ ৩.০০ (৪.০০ স্কেলে)।',
          'সৃজনশীল পদ্ধতিতে পাঠদান ও শ্রেণিকক্ষ ব্যবস্থাপনায় কমপক্ষে ১–২ বছরের অভিজ্ঞতা অগ্রাধিকার পাবে।',
          'শুদ্ধ উচ্চারণ ও ডিজিটাল কন্টেন্টের মাধ্যমে ক্লাস পরিচালনায় আগ্রহী।',
        ],
        minExperience: '1 year',
        ageLimit: '24 - 38 Years',
        minSscGpa: 4.0,
        minHscGpa: 4.0,
        minBachelorCgpa: 3.0,
      },
      {
        id: 'post-cse-coordinator',
        name: 'IT & Academic Systems Coordinator',
        category: 'IT & Digital Operations',
        gender: 'Male',
        positions: 3,
        salary: '30,000 - 42,000 BDT',
        qualificationSummary: 'B.Sc in CSE / ICT / Software Engineering',
        requirements: [
          'ইউজিসি অনুমোদিত বিশ্ববিদ্যালয় থেকে CSE, ICT অথবা Software Engineering বিষয়ে ন্যূনতম বিএসসি ডিগ্রি।',
          'ওয়েব পোর্টাল, ডাটাবেজ ম্যানেজমেন্ট ও নেটওয়ার্কিং সিস্টেম রক্ষণাবেক্ষণে বাস্তব অভিজ্ঞতা।',
          'প্রতিষ্ঠানের অ্যাটেনডেন্স, রেজাল্ট ও অনলাইন অ্যাডমিশন সিস্টেম পরিচালনায় দক্ষ।',
        ],
        minExperience: '1 year',
        ageLimit: '23 - 35 Years',
        minSscGpa: 4.5,
        minHscGpa: 4.5,
        minBachelorCgpa: 3.25,
      },
      {
        id: 'post-junior-arabic',
        name: 'Assistant Teacher (Arabic & Hifz)',
        category: 'Madrasatus Sunnah',
        gender: 'Male',
        positions: 8,
        salary: '18,000 - 25,000 BDT',
        qualificationSummary: 'Fazil / Kamil / Dawra-e-Hadith or Honours in Arabic',
        requirements: [
          'ফাজিল/কামিল বা দাওরায়ে হাদিস অথবা আরবি সাহিত্যে স্নাতক ডিগ্রি।',
          'বিশুদ্ধ তিলাওয়াত (তাজবীদসহ) এবং ছাত্রদের নৈতিক ও আমলি তারবিয়াত প্রদানে সক্ষম।',
          'নতুন (০ বছর অভিজ্ঞতা) প্রার্থীরাও আবেদন করতে পারবেন।',
        ],
        minExperience: '0 year',
        ageLimit: '21 - 35 Years',
        minSscGpa: 3.5,
        minHscGpa: 3.5,
        minBachelorCgpa: 2.75,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  const circularClosed: Circular = {
    id: 'circ-2026-winter',
    code: 'CIR-2026-01',
    title: 'Principal Recruitment Cycle (November 2026)',
    subtitle: 'Special Executive Appointment Circular',
    status: 'Closed',
    deadline: '2026-11-25',
    closedMessage:
      "We're sorry! The application period for this position has already ended. We are unable to accept new submissions at this time. Please apply again when the next recruitment cycle opens. Jazakumullahu Khayran",
    branches: ['Principal'],
    universityBoardOptions: [...DEFAULT_UNIVERSITY_BOARD_OPTIONS],
    experienceOptions: [...DEFAULT_EXPERIENCE_OPTIONS],
    jobCategories: ['Madrasatus Sunnah'],
    skillOptions: [...DEFAULT_SKILL_OPTIONS],
    achievementTypeOptions: [...DEFAULT_ACHIEVEMENT_TYPES],
    responsibilityTagOptions: [...DEFAULT_RESPONSIBILITY_TAGS],
    enableDetailedExperience: true,
    posts: [
      {
        id: 'post-principal-nov',
        name: 'Principal (Head of Campus)',
        category: 'Madrasatus Sunnah',
        gender: 'Male',
        positions: 1,
        salary: '55,000 - 75,000 BDT',
        qualificationSummary: 'Kamil / Masters with 3+ years administrative leadership',
        requirements: [
          'ন্যূনতম স্নাতকোত্তর বা কামিল ডিগ্রি।',
          'অধ্যক্ষ পদে কমপক্ষে ৩ বছরের অভিজ্ঞতা।',
        ],
        minExperience: '3 years or more',
        ageLimit: '32 - 52 Years',
        minSscGpa: 4.0,
        minHscGpa: 4.0,
        minBachelorCgpa: 3.0,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };

  const seedApplications: JobApplication[] = [
    {
      id: 'app-seed-1',
      trackingId: 'APP-2026-1001',
      circularId: 'circ-2026-spring',
      circularTitle: circularOpen.title,
      branch: 'কুমিল্লা (ছোটশালঘর)',
      postId: 'post-senior-teacher-eng',
      postName: 'Senior Lecturer (English & General)',
      postCategory: 'Academic & Teaching',
      applicantName: 'Md. Mahmudul Hasan',
      gender: 'Male',
      dateOfBirth: '1997-04-14',
      homeDistrict: 'Cumilla',
      ssc: { examType: 'SSC', board: 'Cumilla', group: 'Science', passingYear: '2013', gpa: 5.0, scale: 5 },
      hsc: { examType: 'HSC', board: 'Cumilla', group: 'Humanities', passingYear: '2015', gpa: 4.92, scale: 5 },
      universityBoard: 'Public University',
      institutionName: 'University of Dhaka (DU)',
      department: 'English',
      bachelorSubject: 'English',
      bachelorCgpa: 3.74,
      bachelorPassingYear: '2019',
      masterSubject: 'Applied Linguistics & ELT',
      masterCgpa: 3.85,
      masterPassingYear: '2021',
      specialQualifications: 'IELTS 7.5, B.Ed Certified',
      skills: ['English Fluency / IELTS', 'B.Ed / M.Ed Certified', 'Classroom Management', 'Computer & MS Office'],
      experience: '2 years',
      experienceYears: 2.5,
      workExperiences: [
        {
          id: 'exp-seed-1a',
          organization: 'Cumilla Victoria Collegiate School',
          designation: 'Lecturer in English',
          durationYears: 1.5,
          startDate: '2024-05',
          endDate: '',
          currentlyWorking: true,
          responsibilityTags: ['Classroom Teaching & Mentoring', 'Curriculum & Lesson Planning', 'Exam & Assessment Management'],
          responsibilities: 'Conducted HSC & O-Level English literature/grammar classes and designed weekly speaking labs.',
          hasAchievement: true,
          achievementType: 'Best Performer / Teacher Award',
          achievementDetails: 'Awarded Best English Faculty 2025 for achieving 98% A/A+ in board English.',
        },
        {
          id: 'exp-seed-1b',
          organization: 'Mentors Education, Cumilla',
          designation: 'IELTS & Spoken English Instructor',
          durationYears: 1.0,
          startDate: '2023-03',
          endDate: '2024-04',
          currentlyWorking: false,
          responsibilityTags: ['Classroom Teaching & Mentoring', 'Student Counseling & Tarbiyah'],
          responsibilities: 'Taught IELTS Academic modules and evaluated mock writing scripts.',
          hasAchievement: false,
          achievementType: '',
          achievementDetails: '',
        },
      ],
      expectedSalary: 34000,
      noticePeriod: '1 Month',
      contactNumber: '01711223344',
      email: 'mahmudul.du@example.com',
      presentAddress: 'House 14, Kandirpar, Cumilla',
      permanentAddress: 'Chotoshalghar, Debidwar, Cumilla',
      photo: null,
      cv: null,
      agreedToRequirements: true,
      status: 'Processing',
      adminNote: 'Academic transcripts verified. Scheduled for demonstration class evaluation.',
      allowApplicantEdit: true,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Application submitted online',
          updatedAt: '2026-11-24T09:15:00.000Z',
          updatedBy: 'Applicant',
        },
        {
          status: 'Processing',
          note: 'Shortlisted for initial document verification',
          updatedAt: '2026-11-26T14:20:00.000Z',
          updatedBy: 'HR Admin',
        },
      ],
      createdAt: '2026-11-24T09:15:00.000Z',
      updatedAt: '2026-11-26T14:20:00.000Z',
    },
    {
      id: 'app-seed-2',
      trackingId: 'APP-2026-1002',
      circularId: 'circ-2026-spring',
      circularTitle: circularOpen.title,
      branch: 'ঢাকা (মিরপুর প্রধান শাখা)',
      postId: 'post-cse-coordinator',
      postName: 'IT & Academic Systems Coordinator',
      postCategory: 'IT & Digital Operations',
      applicantName: 'Tariqul Islam',
      gender: 'Male',
      dateOfBirth: '1998-09-20',
      homeDistrict: 'Bogura',
      ssc: { examType: 'SSC', board: 'Rajshahi', group: 'Science', passingYear: '2014', gpa: 5.0, scale: 5 },
      hsc: { examType: 'HSC', board: 'Rajshahi', group: 'Science', passingYear: '2016', gpa: 5.0, scale: 5 },
      universityBoard: 'Public University',
      institutionName: 'Bangladesh University of Engineering & Technology (BUET)',
      department: 'Computer Science & Engineering (CSE)',
      bachelorSubject: 'Computer Science & Engineering',
      bachelorCgpa: 3.82,
      bachelorPassingYear: '2021',
      masterSubject: 'N/A',
      masterCgpa: null,
      masterPassingYear: '',
      specialQualifications: 'Full-Stack Web & Cloud Administration',
      skills: ['Software / Web Development', 'Computer & MS Office', 'English Fluency / IELTS'],
      experience: '2 years',
      experienceYears: 2.0,
      workExperiences: [
        {
          id: 'exp-seed-2a',
          organization: 'Dhaka EdTech Systems Ltd.',
          designation: 'Junior Systems & Web Engineer',
          durationYears: 2.0,
          startDate: '2024-10',
          endDate: '',
          currentlyWorking: true,
          responsibilityTags: ['Software / IT Systems Operations', 'Team Leadership & Supervision'],
          responsibilities: 'Maintained school ERP portals, attendance APIs, and exam result automation.',
          hasAchievement: true,
          achievementType: 'Curriculum / System Innovation',
          achievementDetails: 'Built automated attendance & grading sync that reduced admin processing time by 60%.',
        },
      ],
      expectedSalary: 38000,
      noticePeriod: '15 Days',
      contactNumber: '01819334455',
      email: 'tariqul.cse@example.com',
      presentAddress: 'Mirpur-10, Dhaka 1216',
      permanentAddress: 'Bogura Sadar, Bogura',
      photo: null,
      cv: null,
      agreedToRequirements: true,
      status: 'Shortlisted',
      adminNote: 'Invited for technical panel interview.',
      allowApplicantEdit: false,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Application submitted online',
          updatedAt: '2026-11-23T11:30:00.000Z',
          updatedBy: 'Applicant',
        },
        {
          status: 'Processing',
          note: 'CV under technical review',
          updatedAt: '2026-11-25T10:00:00.000Z',
          updatedBy: 'HR Admin',
        },
        {
          status: 'Shortlisted',
          note: 'Invited for technical panel interview.',
          updatedAt: '2026-11-27T16:45:00.000Z',
          updatedBy: 'HR Admin',
        },
      ],
      createdAt: '2026-11-23T11:30:00.000Z',
      updatedAt: '2026-11-27T16:45:00.000Z',
    },
    {
      id: 'app-seed-3',
      trackingId: 'APP-2026-1003',
      circularId: 'circ-2026-spring',
      circularTitle: circularOpen.title,
      branch: 'ঢাকা (উত্তরা ক্যাম্পাস)',
      postId: 'post-principal',
      postName: 'Principal / অধ্যক্ষ',
      postCategory: 'Madrasatus Sunnah',
      applicantName: 'Maulana Abdur Rahman',
      gender: 'Male',
      dateOfBirth: '1986-01-10',
      homeDistrict: 'Feni',
      ssc: { examType: 'Dakhil', board: 'Bangladesh Madrasah Education Board', group: 'General', passingYear: '2002', gpa: 4.65, scale: 5 },
      hsc: { examType: 'Alim', board: 'Bangladesh Madrasah Education Board', group: 'General', passingYear: '2004', gpa: 4.75, scale: 5 },
      universityBoard: 'Public University',
      institutionName: 'Islamic University, Bangladesh (IU)',
      department: 'Al-Hadith & Islamic Studies',
      bachelorSubject: 'Al-Hadith & Islamic Studies',
      bachelorCgpa: 3.68,
      bachelorPassingYear: '2008',
      masterSubject: 'Al-Hadith & Islamic Studies',
      masterCgpa: 3.80,
      masterPassingYear: '2010',
      specialQualifications: 'Dawra-e-Hadith, 7 years Principal experience',
      skills: ['Arabic Fluency', 'Academic Administration', 'Classroom Management', 'Computer & MS Office'],
      experience: '3 years or more',
      experienceYears: 7.0,
      workExperiences: [
        {
          id: 'exp-seed-3a',
          organization: 'Darul Hikmah Islamic Academy, Feni',
          designation: 'Principal',
          durationYears: 4.0,
          startDate: '2022-01',
          endDate: '',
          currentlyWorking: true,
          responsibilityTags: ['Academic Administration', 'Team Leadership & Supervision', 'Parent / Stakeholder Coordination'],
          responsibilities: 'Managed 28 teachers, annual academic calendar, board exam supervision, and parent relations.',
          hasAchievement: true,
          achievementType: 'Certificate of Excellence',
          achievementDetails: 'Led campus to 100% Dakhil & Alim pass rate for 3 consecutive years.',
        },
        {
          id: 'exp-seed-3b',
          organization: 'Al-Falah Model Madrasah',
          designation: 'Vice Principal & Senior Muhaddith',
          durationYears: 3.0,
          startDate: '2018-11',
          endDate: '2021-12',
          currentlyWorking: false,
          responsibilityTags: ['Classroom Teaching & Mentoring', 'Academic Administration', 'Student Counseling & Tarbiyah'],
          responsibilities: 'Taught Hadith & Arabic Literature and coordinated teacher training.',
          hasAchievement: true,
          achievementType: 'Promotion / Fast-Track Growth',
          achievementDetails: 'Promoted from Senior Lecturer to Vice Principal within 18 months.',
        },
      ],
      expectedSalary: 58000,
      noticePeriod: '1 Month',
      contactNumber: '01911445566',
      email: 'abdur.rahman@example.com',
      presentAddress: 'Sector 11, Uttara, Dhaka',
      permanentAddress: 'Feni Sadar, Feni',
      photo: null,
      cv: null,
      agreedToRequirements: true,
      status: 'Pending',
      adminNote: '',
      allowApplicantEdit: true,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Application submitted online',
          updatedAt: '2026-11-28T08:10:00.000Z',
          updatedBy: 'Applicant',
        },
      ],
      createdAt: '2026-11-28T08:10:00.000Z',
      updatedAt: '2026-11-28T08:10:00.000Z',
    },
    {
      id: 'app-seed-4',
      trackingId: 'APP-2026-1004',
      circularId: 'circ-2026-spring',
      circularTitle: circularOpen.title,
      branch: 'চট্টগ্রাম (হালিশহর)',
      postId: 'post-senior-teacher-eng',
      postName: 'Senior Lecturer (English & General)',
      postCategory: 'Academic & Teaching',
      applicantName: 'Nusrat Jahan Chowdhury',
      gender: 'Female',
      dateOfBirth: '1996-07-02',
      homeDistrict: 'Chattogram',
      ssc: { examType: 'SSC', board: 'Chattogram', group: 'Science', passingYear: '2012', gpa: 5.0, scale: 5 },
      hsc: { examType: 'HSC', board: 'Chattogram', group: 'Humanities', passingYear: '2014', gpa: 4.88, scale: 5 },
      universityBoard: 'Public University',
      institutionName: 'University of Chittagong (CU)',
      department: 'English',
      bachelorSubject: 'English Literature',
      bachelorCgpa: 3.65,
      bachelorPassingYear: '2018',
      masterSubject: 'English Literature',
      masterCgpa: 3.79,
      masterPassingYear: '2020',
      specialQualifications: '3 years O-Level teaching experience',
      skills: ['English Fluency / IELTS', 'Classroom Management', 'B.Ed / M.Ed Certified'],
      experience: '3 years or more',
      experienceYears: 3.5,
      workExperiences: [
        {
          id: 'exp-seed-4a',
          organization: 'Chattogram Grammar & English Academy',
          designation: 'Senior English Teacher',
          durationYears: 3.5,
          startDate: '2023-05',
          endDate: '',
          currentlyWorking: true,
          responsibilityTags: ['Classroom Teaching & Mentoring', 'Curriculum & Lesson Planning', 'Exam & Assessment Management'],
          responsibilities: 'Taught O-Level English Language & Literature and prepared creative assessment rubrics.',
          hasAchievement: true,
          achievementType: 'Student Result / Merit Milestone',
          achievementDetails: '42 students achieved A* / A in Cambridge O-Level English.',
        },
      ],
      expectedSalary: 32000,
      noticePeriod: 'Immediate',
      contactNumber: '01611556677',
      email: 'nusrat.cu@example.com',
      presentAddress: 'Block K, Halishahar, Chattogram',
      permanentAddress: 'Patiya, Chattogram',
      photo: null,
      cv: null,
      agreedToRequirements: true,
      status: 'Approved',
      adminNote: 'Offer letter issued for Chattogram campus.',
      allowApplicantEdit: false,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Application submitted online',
          updatedAt: '2026-11-20T12:00:00.000Z',
          updatedBy: 'Applicant',
        },
        {
          status: 'Processing',
          note: 'Demo class passed',
          updatedAt: '2026-11-22T15:00:00.000Z',
          updatedBy: 'HR Admin',
        },
        {
          status: 'Approved',
          note: 'Offer letter issued for Chattogram campus.',
          updatedAt: '2026-11-25T17:30:00.000Z',
          updatedBy: 'Board',
        },
      ],
      createdAt: '2026-11-20T12:00:00.000Z',
      updatedAt: '2026-11-25T17:30:00.000Z',
    },
    {
      id: 'app-seed-5',
      trackingId: 'APP-2026-1005',
      circularId: 'circ-2026-spring',
      circularTitle: circularOpen.title,
      branch: 'কুমিল্লা (ছোটশালঘর)',
      postId: 'post-junior-arabic',
      postName: 'Assistant Teacher (Arabic & Hifz)',
      postCategory: 'Madrasatus Sunnah',
      applicantName: 'Hafez Zakaria Ahmed',
      gender: 'Male',
      dateOfBirth: '2000-03-19',
      homeDistrict: 'Cumilla',
      ssc: { examType: 'Dakhil', board: 'Bangladesh Madrasah Education Board', group: 'General', passingYear: '2016', gpa: 4.83, scale: 5 },
      hsc: { examType: 'Alim', board: 'Bangladesh Madrasah Education Board', group: 'General', passingYear: '2018', gpa: 4.90, scale: 5 },
      universityBoard: 'Al-haiatul Ulya/IAU',
      institutionName: 'Ta’mirul Millat Kamil Madrasah (IAU)',
      department: 'Kamil (Hadith)',
      bachelorSubject: 'Fazil (Honours in Al-Hadith)',
      bachelorCgpa: 3.55,
      bachelorPassingYear: '2022',
      masterSubject: 'Kamil (Hadith)',
      masterCgpa: 3.72,
      masterPassingYear: '2024',
      specialQualifications: 'Hifzul Quran (Wifaq First Division)',
      skills: ['Hifzul Quran', 'Arabic Fluency', 'Classroom Management'],
      experience: '1 year',
      experienceYears: 1.5,
      workExperiences: [
        {
          id: 'exp-seed-5a',
          organization: 'Jamia Nuria Tahfizul Quran, Cumilla',
          designation: 'Hifz & Arabic Teacher',
          durationYears: 1.5,
          startDate: '2025-04',
          endDate: '',
          currentlyWorking: true,
          responsibilityTags: ['Classroom Teaching & Mentoring', 'Student Counseling & Tarbiyah'],
          responsibilities: 'Guided 18 Hifz students on daily sabaq, tajweed correction, and character building.',
          hasAchievement: false,
          achievementType: '',
          achievementDetails: '',
        },
      ],
      expectedSalary: 22000,
      noticePeriod: 'Immediate',
      contactNumber: '01511667788',
      email: 'zakaria.hafez@example.com',
      presentAddress: 'Debidwar, Cumilla',
      permanentAddress: 'Muradnagar, Cumilla',
      photo: null,
      cv: null,
      agreedToRequirements: true,
      status: 'Pending',
      adminNote: '',
      allowApplicantEdit: true,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Application submitted online',
          updatedAt: '2026-11-28T11:05:00.000Z',
          updatedBy: 'Applicant',
        },
      ],
      createdAt: '2026-11-28T11:05:00.000Z',
      updatedAt: '2026-11-28T11:05:00.000Z',
    },
  ];

  return {
    circulars: [circularOpen, circularClosed],
    masterData: {
      allBranches: [...DEFAULT_BRANCHES],
      defaultUniversityBoardOptions: [...DEFAULT_UNIVERSITY_BOARD_OPTIONS],
      defaultExperienceOptions: [...DEFAULT_EXPERIENCE_OPTIONS],
      defaultJobCategories: [...DEFAULT_JOB_CATEGORIES],
      defaultSkillOptions: [...DEFAULT_SKILL_OPTIONS],
      defaultAchievementTypes: [...DEFAULT_ACHIEVEMENT_TYPES],
      defaultResponsibilityTags: [...DEFAULT_RESPONSIBILITY_TAGS],
      educationBoards: [...BANGLADESH_EDUCATION_BOARDS],
      districts: [...BANGLADESH_DISTRICTS],
      institutions: INITIAL_INSTITUTIONS,
    },
    applications: seedApplications,
    sequenceCounter: 1006,
  };
}

function normalizeDb(db: DatabaseSchema): DatabaseSchema {
  db.masterData = {
    ...db.masterData,
    defaultSkillOptions: db.masterData.defaultSkillOptions || [...DEFAULT_SKILL_OPTIONS],
    defaultAchievementTypes: db.masterData.defaultAchievementTypes || [...DEFAULT_ACHIEVEMENT_TYPES],
    defaultResponsibilityTags:
      db.masterData.defaultResponsibilityTags || [...DEFAULT_RESPONSIBILITY_TAGS],
    educationBoards: db.masterData.educationBoards || [...BANGLADESH_EDUCATION_BOARDS],
    districts: db.masterData.districts || [...BANGLADESH_DISTRICTS],
  };
  db.circulars = db.circulars.map((c) => ({
    ...c,
    achievementTypeOptions: c.achievementTypeOptions || [...DEFAULT_ACHIEVEMENT_TYPES],
    responsibilityTagOptions: c.responsibilityTagOptions || [...DEFAULT_RESPONSIBILITY_TAGS],
    enableDetailedExperience: c.enableDetailedExperience !== false,
  }));
  db.applications = db.applications.map((app) => ({
    ...app,
    homeDistrict: app.homeDistrict || '',
    ssc: app.ssc || { examType: 'SSC', board: '', group: '', passingYear: '', gpa: null, scale: 5 },
    hsc: app.hsc || { examType: 'HSC', board: '', group: '', passingYear: '', gpa: null, scale: 5 },
    bachelorCgpa: app.bachelorCgpa ?? null,
    bachelorPassingYear: app.bachelorPassingYear || '',
    masterCgpa: app.masterCgpa ?? null,
    masterPassingYear: app.masterPassingYear || '',
    skills: Array.isArray(app.skills) ? app.skills : [],
    experienceYears: app.experienceYears ?? 0,
    workExperiences: Array.isArray(app.workExperiences) ? app.workExperiences : [],
    expectedSalary: app.expectedSalary ?? null,
    noticePeriod: app.noticePeriod || '',
  }));
  return db;
}

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return normalizeDb(JSON.parse(raw) as DatabaseSchema);
}

function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export const dbStore = {
  getBootstrap() {
    const db = ensureDb();
    return {
      circulars: db.circulars,
      masterData: db.masterData,
    };
  },

  createCircular(payload: Partial<Circular>): Circular {
    const db = ensureDb();
    const now = new Date().toISOString();
    const id = `circ-${crypto.randomUUID().slice(0, 8)}`;
    const codeNum = db.circulars.length + 1;
    const circular: Circular = {
      id,
      code: payload.code?.trim() || `CIR-2026-${String(codeNum).padStart(2, '0')}`,
      title: payload.title?.trim() || 'New Recruitment Circular',
      subtitle: payload.subtitle?.trim() || '',
      status: payload.status || 'Open',
      deadline: payload.deadline || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      closedMessage:
        payload.closedMessage ||
        "We're sorry! The application period for this position has already ended. We are unable to accept new submissions at this time.",
      branches: payload.branches?.length ? payload.branches : [db.masterData.allBranches[0]],
      universityBoardOptions: payload.universityBoardOptions?.length
        ? payload.universityBoardOptions
        : [...db.masterData.defaultUniversityBoardOptions],
      experienceOptions: payload.experienceOptions?.length
        ? payload.experienceOptions
        : [...db.masterData.defaultExperienceOptions],
      jobCategories: payload.jobCategories?.length
        ? payload.jobCategories
        : [...db.masterData.defaultJobCategories],
      skillOptions: payload.skillOptions?.length
        ? payload.skillOptions
        : [...db.masterData.defaultSkillOptions],
      achievementTypeOptions: payload.achievementTypeOptions?.length
        ? payload.achievementTypeOptions
        : [...db.masterData.defaultAchievementTypes],
      responsibilityTagOptions: payload.responsibilityTagOptions?.length
        ? payload.responsibilityTagOptions
        : [...db.masterData.defaultResponsibilityTags],
      enableDetailedExperience: payload.enableDetailedExperience !== false,
      posts: payload.posts || [],
      createdAt: now,
      updatedAt: now,
    };
    db.circulars.unshift(circular);
    saveDb(db);
    return circular;
  },

  updateCircular(id: string, patch: Partial<Circular>): Circular | null {
    const db = ensureDb();
    const idx = db.circulars.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const existing = db.circulars[idx];
    const updated: Circular = {
      ...existing,
      ...patch,
      id: existing.id,
      updatedAt: new Date().toISOString(),
    };
    db.circulars[idx] = updated;
    saveDb(db);
    return updated;
  },

  duplicateCircular(id: string): Circular | null {
    const db = ensureDb();
    const source = db.circulars.find((c) => c.id === id);
    if (!source) return null;
    const now = new Date().toISOString();
    const clone: Circular = {
      ...JSON.parse(JSON.stringify(source)),
      id: `circ-${crypto.randomUUID().slice(0, 8)}`,
      code: `${source.code}-COPY`,
      title: `${source.title} (Copy)`,
      status: 'Draft',
      posts: source.posts.map((p) => ({
        ...p,
        id: `post-${crypto.randomUUID().slice(0, 8)}`,
      })),
      createdAt: now,
      updatedAt: now,
    };
    db.circulars.unshift(clone);
    saveDb(db);
    return clone;
  },

  deleteCircular(id: string): boolean {
    const db = ensureDb();
    const before = db.circulars.length;
    db.circulars = db.circulars.filter((c) => c.id !== id);
    if (db.circulars.length === before) return false;
    saveDb(db);
    return true;
  },

  addPost(circularId: string, payload: Omit<JobPost, 'id'>): JobPost | null {
    const db = ensureDb();
    const circular = db.circulars.find((c) => c.id === circularId);
    if (!circular) return null;
    const post: JobPost = {
      ...payload,
      id: `post-${crypto.randomUUID().slice(0, 8)}`,
    };
    circular.posts.push(post);
    circular.updatedAt = new Date().toISOString();
    saveDb(db);
    return post;
  },

  updatePost(circularId: string, postId: string, patch: Partial<JobPost>): JobPost | null {
    const db = ensureDb();
    const circular = db.circulars.find((c) => c.id === circularId);
    if (!circular) return null;
    const idx = circular.posts.findIndex((p) => p.id === postId);
    if (idx === -1) return null;
    circular.posts[idx] = { ...circular.posts[idx], ...patch, id: postId };
    circular.updatedAt = new Date().toISOString();
    saveDb(db);
    return circular.posts[idx];
  },

  deletePost(circularId: string, postId: string): boolean {
    const db = ensureDb();
    const circular = db.circulars.find((c) => c.id === circularId);
    if (!circular) return false;
    const before = circular.posts.length;
    circular.posts = circular.posts.filter((p) => p.id !== postId);
    if (circular.posts.length === before) return false;
    circular.updatedAt = new Date().toISOString();
    saveDb(db);
    return true;
  },

  updateMasterData(patch: Partial<MasterData>): MasterData {
    const db = ensureDb();
    db.masterData = {
      ...db.masterData,
      ...patch,
    };
    saveDb(db);
    return db.masterData;
  },

  queryApplications(params: {
    search?: string;
    circularId?: string;
    branch?: string;
    postId?: string;
    status?: string;
    universityBoard?: string;
    institutionName?: string;
    department?: string;
    experience?: string;
    gender?: string;
    homeDistrict?: string;
    noticePeriod?: string;
    skill?: string;
    sscBoard?: string;
    minSscGpa?: string;
    minHscGpa?: string;
    minBachelorCgpa?: string;
    minMasterCgpa?: string;
    minExpYears?: string;
    minAge?: string;
    maxAge?: string;
    maxExpectedSalary?: string;
    minJobsCount?: string;
    hasAchievement?: string;
    achievementType?: string;
    responsibilityTag?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const db = ensureDb();
    const all = db.applications;

    const countsByStatus: Record<ApplicationStatus | 'All', number> = {
      All: all.length,
      Pending: 0,
      Processing: 0,
      Shortlisted: 0,
      Approved: 0,
      Rejected: 0,
    };
    for (const app of all) {
      countsByStatus[app.status] = (countsByStatus[app.status] || 0) + 1;
    }

    const num = (v?: string) => {
      if (!v) return null;
      const n = parseFloat(v);
      return Number.isFinite(n) ? n : null;
    };

    const minSsc = num(params.minSscGpa);
    const minHsc = num(params.minHscGpa);
    const minBach = num(params.minBachelorCgpa);
    const minMast = num(params.minMasterCgpa);
    const minExpY = num(params.minExpYears);
    const minAge = num(params.minAge);
    const maxAge = num(params.maxAge);
    const maxSal = num(params.maxExpectedSalary);
    const minJobs = num(params.minJobsCount);

    let filtered = all.filter((app) => {
      if (params.circularId && params.circularId !== 'all' && app.circularId !== params.circularId) {
        return false;
      }
      if (params.branch && params.branch !== 'all' && app.branch !== params.branch) {
        return false;
      }
      if (params.postId && params.postId !== 'all' && app.postId !== params.postId) {
        return false;
      }
      if (params.status && params.status !== 'All' && app.status !== params.status) {
        return false;
      }
      if (
        params.universityBoard &&
        params.universityBoard !== 'all' &&
        app.universityBoard !== params.universityBoard
      ) {
        return false;
      }
      if (
        params.institutionName &&
        params.institutionName !== 'all' &&
        app.institutionName !== params.institutionName
      ) {
        return false;
      }
      if (
        params.department &&
        params.department !== 'all' &&
        app.department !== params.department
      ) {
        return false;
      }
      if (
        params.experience &&
        params.experience !== 'all' &&
        app.experience !== params.experience
      ) {
        return false;
      }
      if (params.gender && params.gender !== 'all' && app.gender !== params.gender) {
        return false;
      }
      if (
        params.homeDistrict &&
        params.homeDistrict !== 'all' &&
        app.homeDistrict !== params.homeDistrict
      ) {
        return false;
      }
      if (
        params.noticePeriod &&
        params.noticePeriod !== 'all' &&
        app.noticePeriod !== params.noticePeriod
      ) {
        return false;
      }
      if (
        params.sscBoard &&
        params.sscBoard !== 'all' &&
        app.ssc?.board !== params.sscBoard
      ) {
        return false;
      }
      if (
        params.skill &&
        params.skill !== 'all' &&
        !(app.skills || []).includes(params.skill)
      ) {
        return false;
      }
      if (minSsc !== null && (app.ssc?.gpa ?? 0) < minSsc) return false;
      if (minHsc !== null && (app.hsc?.gpa ?? 0) < minHsc) return false;
      if (minBach !== null && (app.bachelorCgpa ?? 0) < minBach) return false;
      if (minMast !== null && (app.masterCgpa ?? 0) < minMast) return false;
      if (minExpY !== null && (app.experienceYears ?? 0) < minExpY) return false;
      if (maxSal !== null && app.expectedSalary !== null && app.expectedSalary > maxSal) {
        return false;
      }
      if (minAge !== null || maxAge !== null) {
        const age = computeAge(app.dateOfBirth);
        if (age === null) return false;
        if (minAge !== null && age < minAge) return false;
        if (maxAge !== null && age > maxAge) return false;
      }

      const workExps = app.workExperiences || [];
      if (minJobs !== null && workExps.length < minJobs) return false;
      if (params.hasAchievement === 'yes' && !workExps.some((we) => we.hasAchievement)) {
        return false;
      }
      if (params.hasAchievement === 'no' && workExps.some((we) => we.hasAchievement)) {
        return false;
      }
      if (
        params.achievementType &&
        params.achievementType !== 'all' &&
        !workExps.some(
          (we) => we.hasAchievement && we.achievementType === params.achievementType
        )
      ) {
        return false;
      }
      if (
        params.responsibilityTag &&
        params.responsibilityTag !== 'all' &&
        !workExps.some((we) => (we.responsibilityTags || []).includes(params.responsibilityTag!))
      ) {
        return false;
      }

      if (params.search && params.search.trim()) {
        const q = params.search.trim().toLowerCase();
        const hay = [
          app.trackingId,
          app.applicantName,
          app.contactNumber,
          app.email,
          app.homeDistrict,
          app.institutionName,
          app.department,
          app.bachelorSubject,
          app.masterSubject,
          app.postName,
          app.branch,
          app.specialQualifications,
          app.ssc?.board,
          app.hsc?.board,
          ...(app.skills || []),
          ...workExps.flatMap((we) => [
            we.organization,
            we.designation,
            we.responsibilities,
            we.achievementType,
            we.achievementDetails,
            ...(we.responsibilityTags || []),
          ]),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sortBy = params.sortBy || 'createdAt';
    const sortOrder = params.sortOrder === 'asc' ? 1 : -1;

    filtered = [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'meritScore':
          cmp = computeMeritScore(a) - computeMeritScore(b);
          break;
        case 'sscGpa':
          cmp = (a.ssc?.gpa ?? 0) - (b.ssc?.gpa ?? 0);
          break;
        case 'hscGpa':
          cmp = (a.hsc?.gpa ?? 0) - (b.hsc?.gpa ?? 0);
          break;
        case 'bachelorCgpa':
          cmp = (a.bachelorCgpa ?? 0) - (b.bachelorCgpa ?? 0);
          break;
        case 'masterCgpa':
          cmp = (a.masterCgpa ?? 0) - (b.masterCgpa ?? 0);
          break;
        case 'experienceYears':
          cmp = (a.experienceYears ?? 0) - (b.experienceYears ?? 0);
          break;
        case 'achievementsCount':
          cmp =
            (a.workExperiences || []).filter((w) => w.hasAchievement).length -
            (b.workExperiences || []).filter((w) => w.hasAchievement).length;
          break;
        case 'jobsCount':
          cmp = (a.workExperiences || []).length - (b.workExperiences || []).length;
          break;
        case 'expectedSalary':
          cmp = (a.expectedSalary ?? 9999999) - (b.expectedSalary ?? 9999999);
          break;
        case 'applicantName':
          cmp = a.applicantName.localeCompare(b.applicantName);
          break;
        case 'postName':
          cmp = a.postName.localeCompare(b.postName);
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'institutionName':
          cmp = a.institutionName.localeCompare(b.institutionName);
          break;
        case 'updatedAt':
          cmp = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case 'createdAt':
        default:
          cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
      }
      return cmp * sortOrder;
    });

    return {
      applications: filtered,
      total: filtered.length,
      countsByStatus,
    };
  },

  lookupApplications(query: string): JobApplication[] {
    const db = ensureDb();
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return db.applications.filter(
      (app) =>
        app.trackingId.toLowerCase() === q ||
        app.contactNumber.toLowerCase().includes(q) ||
        (app.email && app.email.toLowerCase() === q) ||
        app.id === q
    );
  },

  getApplicationById(id: string): JobApplication | null {
    const db = ensureDb();
    return db.applications.find((a) => a.id === id) || null;
  },

  createApplication(
    payload: Omit<
      JobApplication,
      | 'id'
      | 'trackingId'
      | 'status'
      | 'adminNote'
      | 'allowApplicantEdit'
      | 'statusHistory'
      | 'createdAt'
      | 'updatedAt'
    >
  ): JobApplication {
    const db = ensureDb();
    const now = new Date().toISOString();
    const seq = db.sequenceCounter++;
    const trackingId = `APP-2026-${seq}`;
    const app: JobApplication = {
      ...payload,
      id: `app-${crypto.randomUUID().slice(0, 8)}`,
      trackingId,
      status: 'Pending',
      adminNote: '',
      allowApplicantEdit: true,
      statusHistory: [
        {
          status: 'Pending',
          note: 'Application submitted online',
          updatedAt: now,
          updatedBy: 'Applicant',
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    db.applications.unshift(app);
    saveDb(db);
    return app;
  },

  updateApplication(
    id: string,
    patch: Partial<JobApplication>,
    actor: 'Applicant' | 'Admin' = 'Applicant'
  ): JobApplication | null {
    const db = ensureDb();
    const idx = db.applications.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const existing = db.applications[idx];
    if (actor === 'Applicant' && !existing.allowApplicantEdit) {
      throw new Error('Editing is locked because this application is already finalized.');
    }
    const now = new Date().toISOString();
    const history = [...existing.statusHistory];
    if (actor === 'Applicant') {
      history.push({
        status: existing.status,
        note: 'Applicant modified application details',
        updatedAt: now,
        updatedBy: 'Applicant',
      });
    }
    const updated: JobApplication = {
      ...existing,
      ...patch,
      id: existing.id,
      trackingId: existing.trackingId,
      status: actor === 'Admin' && patch.status ? patch.status : existing.status,
      statusHistory: history,
      updatedAt: now,
    };
    db.applications[idx] = updated;
    saveDb(db);
    return updated;
  },

  updateApplicationStatus(
    id: string,
    status: ApplicationStatus,
    adminNote?: string,
    allowApplicantEdit?: boolean
  ): JobApplication | null {
    const db = ensureDb();
    const idx = db.applications.findIndex((a) => a.id === id);
    if (idx === -1) return null;
    const existing = db.applications[idx];
    const now = new Date().toISOString();
    const updated: JobApplication = {
      ...existing,
      status,
      adminNote: adminNote !== undefined ? adminNote : existing.adminNote,
      allowApplicantEdit:
        allowApplicantEdit !== undefined
          ? allowApplicantEdit
          : status === 'Pending' || status === 'Processing',
      statusHistory: [
        ...existing.statusHistory,
        {
          status,
          note: adminNote || `Status changed to ${status}`,
          updatedAt: now,
          updatedBy: 'Admin',
        },
      ],
      updatedAt: now,
    };
    db.applications[idx] = updated;
    saveDb(db);
    return updated;
  },

  bulkUpdateStatus(
    ids: string[],
    status: ApplicationStatus,
    adminNote?: string
  ): number {
    const db = ensureDb();
    const idSet = new Set(ids);
    const now = new Date().toISOString();
    let count = 0;
    db.applications = db.applications.map((app) => {
      if (!idSet.has(app.id)) return app;
      count++;
      return {
        ...app,
        status,
        adminNote: adminNote !== undefined && adminNote !== '' ? adminNote : app.adminNote,
        allowApplicantEdit: status === 'Pending' || status === 'Processing',
        statusHistory: [
          ...app.statusHistory,
          {
            status,
            note: adminNote || `Bulk status update to ${status}`,
            updatedAt: now,
            updatedBy: 'Admin',
          },
        ],
        updatedAt: now,
      };
    });
    if (count > 0) saveDb(db);
    return count;
  },

  deleteApplication(id: string): boolean {
    const db = ensureDb();
    const before = db.applications.length;
    db.applications = db.applications.filter((a) => a.id !== id);
    if (db.applications.length === before) return false;
    saveDb(db);
    return true;
  },
};
