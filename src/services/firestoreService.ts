import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { InquiryCategory } from '../data/company';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type ProjectSector = 'apartments' | 'plotting' | 'farmhouses' | 'government';
export type ProjectStatus = 'Ongoing' | 'Upcoming' | 'Completed';
export type ImageAssetKey = 'apartments' | 'plotting' | 'farmhouses' | 'government' | 'hq';
export type InquiryStatus = 'New' | 'Contacted' | 'Site Visit Scheduled' | 'Closed';
export type JobStatus = 'Open' | 'Closed';
export type EmploymentType = 'Full-Time' | 'Contract' | 'Site-Based';
export type ApplicationStatus = 'Received' | 'Shortlisted' | 'Interviewed' | 'Closed';

export const IMAGE_ASSET_MAP: Record<ImageAssetKey, string> = {
  apartments: '/src/assets/images/yuvashakti_hero_apartments_1796729618119.jpg',
  plotting: '/src/assets/images/yuvashakti_plotting_township_1796729617539.jpg',
  farmhouses: '/src/assets/images/yuvashakti_farmhouse_estate_1796729618042.jpg',
  government: '/src/assets/images/yuvashakti_govt_infrastructure_1796729620229.jpg',
  hq: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM_9a068ad5.jpeg',
};

export interface DynamicProject {
  id: string;
  title: string;
  sector: ProjectSector;
  status: ProjectStatus;
  location: string;
  areaRange: string;
  priceLabel: string;
  summary: string;
  imageKey: ImageAssetKey;
  highlights: string[];
  featured: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  isDefaultPreview?: boolean;
}

export interface DynamicInquiry {
  id: string;
  refId: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  category: InquiryCategory;
  projectTitle: string;
  message: string;
  status: InquiryStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface DynamicJob {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  experience: string;
  summary: string;
  status: JobStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
  isDefaultPreview?: boolean;
}

export interface DynamicApplication {
  id: string;
  applicantName: string;
  phone: string;
  email: string;
  roleTitle: string;
  experienceYears: string;
  note: string;
  status: ApplicationStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface DynamicSiteConfig {
  whatsappNumber: string;
  displayPhone: string;
  contactEmail: string;
  announcementEn: string;
  announcementHi: string;
  officeHours: string;
  updatedAt?: Timestamp | null;
}

export const DEFAULT_SITE_CONFIG: DynamicSiteConfig = {
  whatsappNumber: '919839000000',
  displayPhone: '+91 98390 00000',
  contactEmail: 'info@yuvashaktiindustry.com',
  announcementEn:
    'Site visits open daily across Gomtinagar Extension, Mansarovar & Lucknow highway corridors.',
  announcementHi:
    'गोमतीनगर एक्सटेंशन, मानसरोवर एवं लखनऊ हाईवे कॉरिडोर में प्रतिदिन साइट विजिट उपलब्ध है।',
  officeHours: 'Mon – Sat · 10:00 AM – 6:30 PM IST',
};

export const STARTER_PROJECTS: Omit<DynamicProject, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Yuvashakti Urban Residences — Gomtinagar Corridor',
    sector: 'apartments',
    status: 'Ongoing',
    location: 'Gomtinagar Extension, Lucknow',
    areaRange: '1,180 – 1,890 Sq. Ft.',
    priceLabel: 'Enquire for Unit Sheet',
    summary:
      'Contemporary RCC residential apartment blocks engineered for natural cross-ventilation, dedicated stilt parking, and landscaped internal walkways.',
    imageKey: 'apartments',
    highlights: [
      '2 & 3 BHK seismic-compliant RCC construction',
      'Wide paved entrance avenue with perimeter security',
      'Direct access from Vibhuti Khand & Shaheed Path',
    ],
    featured: true,
  },
  {
    title: 'Yuvashakti Greens — Planned Residential Plots',
    sector: 'plotting',
    status: 'Ongoing',
    location: 'Sultanpur Road & Outer Ring Belt, Lucknow',
    areaRange: '1,000 – 2,400 Sq. Ft.',
    priceLabel: 'Flexible Registry Milestones',
    summary:
      'Master-planned gated residential plotting layout with concrete internal roads, storm-water drains, avenue lighting, and central community green space.',
    imageKey: 'plotting',
    highlights: [
      'Demarcated residential plots with clear title documentation',
      '30 ft & 40 ft concrete internal road network',
      'Perimeter boundary wall and power line readiness',
    ],
    featured: true,
  },
  {
    title: 'Avadh Orchard Farmhouse Enclave',
    sector: 'farmhouses',
    status: 'Upcoming',
    location: 'Greenfield Belt, Lucknow',
    areaRange: '5,000 – 12,000 Sq. Ft.',
    priceLabel: 'Pre-Launch Allocation',
    summary:
      'Low-density private farmhouse parcels designed for peaceful family retreats, combining mature orchard landscaping with turnkey pavilion construction options.',
    imageKey: 'farmhouses',
    highlights: [
      'Gated greenfield parcels with tree-lined approach roads',
      'Optional turnkey stone & concrete farmhouse construction',
      'Dedicated water borewell & electricity provision',
    ],
    featured: true,
  },
  {
    title: 'Public & Institutional Civil Infrastructure Works',
    sector: 'government',
    status: 'Ongoing',
    location: 'Lucknow & Central Uttar Pradesh',
    areaRange: 'Institutional & Civic Scale',
    priceLabel: 'Tender & EPC Contracting',
    summary:
      'Structured reinforced concrete construction, institutional campus buildings, boundary works, and civic upgrades executed under full GST & RoC statutory compliance.',
    imageKey: 'government',
    highlights: [
      'GSTIN 09AACCY0837C1ZH & RoC Kanpur Public Ltd. credentials',
      'Stage-wise structural quality assurance & site safety',
      'Dedicated project supervision from Lucknow headquarters',
    ],
    featured: true,
  },
];

export const STARTER_JOBS: Omit<DynamicJob, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'Civil Site Engineer (RCC & Finishing)',
    department: 'Civil Construction',
    location: 'Lucknow, Uttar Pradesh',
    employmentType: 'Site-Based',
    experience: '2 – 6 Years',
    summary:
      'Oversee daily RCC pouring, bar-bending schedules, material quality verification, and contractor billing across residential apartment and institutional sites.',
    status: 'Open',
  },
  {
    title: 'Property Sales & Site Visit Executive',
    department: 'Sales & Client Advisory',
    location: 'Vibhuti Khand, Gomtinagar, Lucknow',
    employmentType: 'Full-Time',
    experience: '1 – 4 Years',
    summary:
      'Guide prospective buyers through residential apartments, plotting layouts, and farmhouse parcels, coordinate site visits, and manage CRM follow-ups.',
    status: 'Open',
  },
  {
    title: 'Government Tender & Billing Coordinator',
    department: 'Tenders & Compliance',
    location: 'Mansarovar / Gomtinagar, Lucknow',
    employmentType: 'Full-Time',
    experience: '2 – 5 Years',
    summary:
      'Prepare technical bid documentation, BOQ costing sheets, GST billing reconciliations, and statutory compliance filings for public civil works.',
    status: 'Open',
  },
];

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

// =============================================================================
// PUBLIC READS (Bounded queries strictly matching Firestore security rules)
// =============================================================================
export async function fetchProjects(): Promise<DynamicProject[]> {
  const path = 'projects';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', ['Ongoing', 'Upcoming', 'Completed']),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<DynamicProject, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchJobs(): Promise<DynamicJob[]> {
  const path = 'jobs';
  try {
    const q = query(collection(db, path), where('status', 'in', ['Open', 'Closed']), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<DynamicJob, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSiteConfig(): Promise<DynamicSiteConfig> {
  const path = 'siteConfig/public';
  try {
    const snap = await getDoc(doc(db, 'siteConfig', 'public'));
    if (!snap.exists()) return DEFAULT_SITE_CONFIG;
    return { ...DEFAULT_SITE_CONFIG, ...(snap.data() as Partial<DynamicSiteConfig>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

// =============================================================================
// PUBLIC SUBMISSIONS (Strict blueprint schema & serverTimestamp)
// =============================================================================
export async function createInquiry(input: {
  name: string;
  phone: string;
  email: string;
  location: string;
  category: InquiryCategory;
  projectTitle: string;
  message: string;
}): Promise<{ id: string; refId: string }> {
  const id = makeSafeId('inq');
  const refId = `YIL-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      refId,
      name: clampStr(input.name, 100),
      phone: clampStr(input.phone, 24),
      email: clampStr(input.email, 120),
      location: clampStr(input.location, 120),
      category: input.category,
      projectTitle: clampStr(input.projectTitle, 140),
      message: clampStr(input.message, 1200),
      status: 'New',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, refId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createJobApplication(input: {
  applicantName: string;
  phone: string;
  email: string;
  roleTitle: string;
  experienceYears: string;
  note: string;
}): Promise<string> {
  const id = makeSafeId('app');
  const path = `applications/${id}`;
  try {
    await setDoc(doc(db, 'applications', id), {
      applicantName: clampStr(input.applicantName, 100),
      phone: clampStr(input.phone, 24),
      email: clampStr(input.email, 120),
      roleTitle: clampStr(input.roleTitle, 120),
      experienceYears: clampStr(input.experienceYears, 40),
      note: clampStr(input.note, 800),
      status: 'Received',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// =============================================================================
// ADMIN-ONLY OPERATIONS (Enforced by verified admin rules)
// =============================================================================
export async function fetchInquiriesAdmin(): Promise<DynamicInquiry[]> {
  const path = 'inquiries';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', ['New', 'Contacted', 'Site Visit Scheduled', 'Closed']),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<DynamicInquiry, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchApplicationsAdmin(): Promise<DynamicApplication[]> {
  const path = 'applications';
  try {
    const q = query(
      collection(db, path),
      where('status', 'in', ['Received', 'Shortlisted', 'Interviewed', 'Closed']),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<DynamicApplication, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createProjectAdmin(
  input: Omit<DynamicProject, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = makeSafeId('prj');
  const path = `projects/${id}`;
  const cleanHighlights = input.highlights
    .map((h) => clampStr(h, 140))
    .filter((h) => h.length >= 2)
    .slice(0, 6);

  try {
    await setDoc(doc(db, 'projects', id), {
      title: clampStr(input.title, 140),
      sector: input.sector,
      status: input.status,
      location: clampStr(input.location, 120),
      areaRange: clampStr(input.areaRange, 80),
      priceLabel: clampStr(input.priceLabel, 80),
      summary: clampStr(input.summary, 600),
      imageKey: input.imageKey,
      highlights: cleanHighlights.length > 0 ? cleanHighlights : ['Verified YIL development'],
      featured: Boolean(input.featured),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateProjectAdmin(
  id: string,
  input: Omit<DynamicProject, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `projects/${id}`;
  const cleanHighlights = input.highlights
    .map((h) => clampStr(h, 140))
    .filter((h) => h.length >= 2)
    .slice(0, 6);

  try {
    await updateDoc(doc(db, 'projects', id), {
      title: clampStr(input.title, 140),
      sector: input.sector,
      status: input.status,
      location: clampStr(input.location, 120),
      areaRange: clampStr(input.areaRange, 80),
      priceLabel: clampStr(input.priceLabel, 80),
      summary: clampStr(input.summary, 600),
      imageKey: input.imageKey,
      highlights: cleanHighlights.length > 0 ? cleanHighlights : ['Verified YIL development'],
      featured: Boolean(input.featured),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProjectAdmin(id: string): Promise<void> {
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateInquiryStatusAdmin(id: string, status: InquiryStatus): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryAdmin(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createJobAdmin(
  input: Omit<DynamicJob, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = makeSafeId('job');
  const path = `jobs/${id}`;
  try {
    await setDoc(doc(db, 'jobs', id), {
      title: clampStr(input.title, 120),
      department: clampStr(input.department, 80),
      location: clampStr(input.location, 100),
      employmentType: input.employmentType,
      experience: clampStr(input.experience, 60),
      summary: clampStr(input.summary, 600),
      status: input.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateJobStatusAdmin(id: string, status: JobStatus): Promise<void> {
  const path = `jobs/${id}`;
  try {
    await updateDoc(doc(db, 'jobs', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteJobAdmin(id: string): Promise<void> {
  const path = `jobs/${id}`;
  try {
    await deleteDoc(doc(db, 'jobs', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateApplicationStatusAdmin(
  id: string,
  status: ApplicationStatus
): Promise<void> {
  const path = `applications/${id}`;
  try {
    await updateDoc(doc(db, 'applications', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveSiteConfigAdmin(
  input: Omit<DynamicSiteConfig, 'updatedAt'>
): Promise<void> {
  const path = 'siteConfig/public';
  const digits = input.whatsappNumber.replace(/[^0-9]/g, '').slice(0, 15);
  try {
    await setDoc(doc(db, 'siteConfig', 'public'), {
      whatsappNumber: digits.length >= 10 ? digits : '919839000000',
      displayPhone: clampStr(input.displayPhone, 30),
      contactEmail: clampStr(input.contactEmail, 120),
      announcementEn: clampStr(input.announcementEn, 220),
      announcementHi: clampStr(input.announcementHi, 220),
      officeHours: clampStr(input.officeHours, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function seedStarterDataAdmin(): Promise<{ projectsAdded: number; jobsAdded: number }> {
  const existingProjects = await fetchProjects();
  const existingJobs = await fetchJobs();
  let projectsAdded = 0;
  let jobsAdded = 0;

  if (existingProjects.length === 0) {
    for (const p of STARTER_PROJECTS) {
      await createProjectAdmin(p);
      projectsAdded += 1;
    }
  }
  if (existingJobs.length === 0) {
    for (const j of STARTER_JOBS) {
      await createJobAdmin(j);
      jobsAdded += 1;
    }
  }

  await saveSiteConfigAdmin(DEFAULT_SITE_CONFIG);
  return { projectsAdded, jobsAdded };
}
