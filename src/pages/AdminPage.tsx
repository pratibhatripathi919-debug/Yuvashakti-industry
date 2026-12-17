import React, { useCallback, useEffect, useState } from 'react';
import { signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Database,
  Edit3,
  Loader2,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { COMPANY_INFO, RoutePath } from '../data/company';
import { auth, db, googleProvider } from '../lib/firebase';
import {
  ApplicationStatus,
  createJobAdmin,
  createProjectAdmin,
  deleteInquiryAdmin,
  deleteJobAdmin,
  deleteProjectAdmin,
  DynamicApplication,
  DynamicInquiry,
  DynamicJob,
  DynamicProject,
  DynamicSiteConfig,
  EmploymentType,
  fetchApplicationsAdmin,
  fetchInquiriesAdmin,
  fetchJobs,
  fetchProjects,
  ImageAssetKey,
  InquiryStatus,
  ProjectSector,
  ProjectStatus,
  saveSiteConfigAdmin,
  seedStarterDataAdmin,
  updateApplicationStatusAdmin,
  updateInquiryStatusAdmin,
  updateJobStatusAdmin,
  updateProjectAdmin,
} from '../services/firestoreService';

interface AdminPageProps {
  authReady: boolean;
  user: User | null;
  siteConfig: DynamicSiteConfig;
  onNavigate: (path: RoutePath) => void;
  onPublicDataMutated: () => Promise<void>;
}

type AdminTab = 'projects' | 'inquiries' | 'careers' | 'settings';

const PRIMARY_ADMIN_EMAIL = 'pratibhatripathi919@gmail.com';

const EMPTY_PROJECT_FORM = {
  title: '',
  sector: 'apartments' as ProjectSector,
  status: 'Ongoing' as ProjectStatus,
  location: 'Lucknow, Uttar Pradesh',
  areaRange: '',
  priceLabel: 'Enquire for Unit Sheet',
  summary: '',
  imageKey: 'apartments' as ImageAssetKey,
  highlightsText: '',
  featured: true,
};

const EMPTY_JOB_FORM = {
  title: '',
  department: 'Civil Construction',
  location: 'Lucknow, Uttar Pradesh',
  employmentType: 'Full-Time' as EmploymentType,
  experience: '1 – 4 Years',
  summary: '',
  status: 'Open' as const,
};

export const AdminPage: React.FC<AdminPageProps> = ({
  authReady,
  user,
  siteConfig,
  onNavigate,
  onPublicDataMutated,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState('');

  // Live Firestore Admin Datasets
  const [dbProjects, setDbProjects] = useState<DynamicProject[]>([]);
  const [dbInquiries, setDbInquiries] = useState<DynamicInquiry[]>([]);
  const [dbJobs, setDbJobs] = useState<DynamicJob[]>([]);
  const [dbApplications, setDbApplications] = useState<DynamicApplication[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [toast, setToast] = useState('');

  // Project Form State
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [savingProject, setSavingProject] = useState(false);

  // Inquiry Filter
  const [inquiryFilter, setInquiryFilter] = useState<'All' | InquiryStatus>('All');

  // Job Form State
  const [jobForm, setJobForm] = useState(EMPTY_JOB_FORM);
  const [savingJob, setSavingJob] = useState(false);

  // Site Config Form State
  const [settingsForm, setSettingsForm] = useState({
    whatsappNumber: siteConfig.whatsappNumber,
    displayPhone: siteConfig.displayPhone,
    contactEmail: siteConfig.contactEmail,
    announcementEn: siteConfig.announcementEn,
    announcementHi: siteConfig.announcementHi,
    officeHours: siteConfig.officeHours,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    setSettingsForm({
      whatsappNumber: siteConfig.whatsappNumber,
      displayPhone: siteConfig.displayPhone,
      contactEmail: siteConfig.contactEmail,
      announcementEn: siteConfig.announcementEn,
      announcementHi: siteConfig.announcementHi,
      officeHours: siteConfig.officeHours,
    });
  }, [siteConfig]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  // Verify admin privileges ONLY after authReady && user
  useEffect(() => {
    let active = true;
    async function verifyAdmin() {
      if (!authReady || !user) {
        setIsAdmin(false);
        setCheckingRole(false);
        return;
      }
      setCheckingRole(true);
      try {
        if (user.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL) {
          if (active) setIsAdmin(true);
        } else {
          const snap = await getDoc(doc(db, 'admins', user.uid));
          if (active) setIsAdmin(snap.exists() && snap.data()?.role === 'admin');
        }
      } catch {
        if (active) setIsAdmin(false);
      } finally {
        if (active) setCheckingRole(false);
      }
    }
    verifyAdmin();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoadingData(true);
    try {
      const [projectsRes, inquiriesRes, jobsRes, appsRes] = await Promise.all([
        fetchProjects(),
        fetchInquiriesAdmin(),
        fetchJobs(),
        fetchApplicationsAdmin(),
      ]);
      setDbProjects(projectsRes);
      setDbInquiries(inquiriesRes);
      setDbJobs(jobsRes);
      setDbApplications(appsRes);
    } finally {
      setLoadingData(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google Sign-In. Please retry.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    try {
      const res = await seedStarterDataAdmin();
      await loadAdminData();
      await onPublicDataMutated();
      showToast(
        `Seeded ${res.projectsAdded} starter projects and ${res.jobsAdded} starter jobs to Firestore.`
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title.trim() || !projectForm.summary.trim()) return;
    setSavingProject(true);
    try {
      const payload = {
        title: projectForm.title.trim(),
        sector: projectForm.sector,
        status: projectForm.status,
        location: projectForm.location.trim() || 'Lucknow, Uttar Pradesh',
        areaRange: projectForm.areaRange.trim() || 'Custom Sizing Available',
        priceLabel: projectForm.priceLabel.trim() || 'Enquire for Pricing',
        summary: projectForm.summary.trim(),
        imageKey: projectForm.imageKey,
        highlights: projectForm.highlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        featured: projectForm.featured,
      };

      if (editingProjectId) {
        await updateProjectAdmin(editingProjectId, payload);
        showToast('Project updated live in database.');
      } else {
        await createProjectAdmin(payload);
        showToast('New project published live to website.');
      }
      setEditingProjectId(null);
      setProjectForm(EMPTY_PROJECT_FORM);
      await loadAdminData();
      await onPublicDataMutated();
    } finally {
      setSavingProject(false);
    }
  };

  const handleEditProject = (p: DynamicProject) => {
    setEditingProjectId(p.id);
    setProjectForm({
      title: p.title,
      sector: p.sector,
      status: p.status,
      location: p.location,
      areaRange: p.areaRange,
      priceLabel: p.priceLabel,
      summary: p.summary,
      imageKey: p.imageKey,
      highlightsText: p.highlights.join('\n'),
      featured: p.featured,
    });
    window.scrollTo({ top: 220, behavior: 'smooth' });
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProjectAdmin(id);
    await loadAdminData();
    await onPublicDataMutated();
    showToast('Project removed from catalog.');
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    await updateInquiryStatusAdmin(id, status);
    setDbInquiries((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));
    showToast(`Enquiry status updated to ${status}.`);
  };

  const handleDeleteInquiry = async (id: string) => {
    await deleteInquiryAdmin(id);
    setDbInquiries((prev) => prev.filter((item) => item.id !== id));
    showToast('Enquiry record deleted.');
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobForm.title.trim() || !jobForm.summary.trim()) return;
    setSavingJob(true);
    try {
      await createJobAdmin(jobForm);
      setJobForm(EMPTY_JOB_FORM);
      await loadAdminData();
      await onPublicDataMutated();
      showToast('Job opening published to Careers page.');
    } finally {
      setSavingJob(false);
    }
  };

  const handleToggleJobStatus = async (job: DynamicJob) => {
    const next = job.status === 'Open' ? 'Closed' : 'Open';
    await updateJobStatusAdmin(job.id, next);
    await loadAdminData();
    await onPublicDataMutated();
    showToast(`Job status marked ${next}.`);
  };

  const handleDeleteJob = async (id: string) => {
    await deleteJobAdmin(id);
    await loadAdminData();
    await onPublicDataMutated();
    showToast('Job opening deleted.');
  };

  const handleUpdateAppStatus = async (id: string, status: ApplicationStatus) => {
    await updateApplicationStatusAdmin(id, status);
    setDbApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    showToast(`Application updated to ${status}.`);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSiteConfigAdmin(settingsForm);
      await onPublicDataMutated();
      showToast('Live website settings saved.');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredInquiries =
    inquiryFilter === 'All'
      ? dbInquiries
      : dbInquiries.filter((inq) => inq.status === inquiryFilter);

  return (
    <div>
      <PageHeader
        crumb="Admin Portal"
        kicker={`${COMPANY_INFO.legalName} · Live Firebase CMS & CRM`}
        title="Corporate Admin Dashboard"
        description="Manage live website projects, track customer site-visit enquiries, publish job openings, and update bilingual site announcements in real time."
        onNavigate={onNavigate}
      />

      <section className="py-12 lg:py-16 bg-[#F6F8FB] min-h-[60vh]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          {!authReady || checkingRole ? (
            <div className="p-12 bg-white border border-slate-200 rounded-lg flex items-center justify-center gap-3 text-sm text-slate-600">
              <Loader2 className="w-5 h-5 animate-spin text-[#0E3A7A]" />
              Verifying Firebase session...
            </div>
          ) : !user ? (
            <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-lg p-8 space-y-5 text-center">
              <div className="w-12 h-12 rounded-full bg-[#0E3A7A]/10 text-[#0E3A7A] flex items-center justify-center mx-auto">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-slate-900">Sign in to Corporate CMS</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Sign in with your authorized administrator Google account to publish projects,
                  view client enquiries, and update live site settings.
                </p>
              </div>
              {authError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer"
              >
                Sign in with Google
              </button>
              <p className="text-xs text-slate-500">
                Authorized admin account: <span className="font-mono">{PRIMARY_ADMIN_EMAIL}</span>
              </p>
            </div>
          ) : !isAdmin ? (
            <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-lg p-8 space-y-5 text-center">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-slate-900">Administrator Access Required</h2>
                <p className="text-sm text-slate-600">
                  Signed in as <strong className="font-mono text-slate-900">{user.email}</strong>,
                  which does not have admin permissions for Yuvashakti Industry Limited.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 text-xs font-semibold text-slate-800 border border-slate-300 hover:border-slate-400 rounded-md cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Top Admin Session Bar */}
              <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div className="text-xs">
                    <div className="font-semibold text-slate-900">
                      Signed in as {user.displayName || 'Administrator'}
                    </div>
                    <div className="font-mono text-slate-500">{user.email}</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {dbProjects.length === 0 && (
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedStarter}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 rounded-md cursor-pointer"
                    >
                      {seeding ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Database className="w-3.5 h-3.5" />
                      )}
                      Seed Starter Catalog to Database
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={loadAdminData}
                    disabled={loadingData}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-300 hover:border-slate-400 rounded-md cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>

              {toast && (
                <div
                  role="status"
                  className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-md text-xs font-medium flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  {toast}
                </div>
              )}

              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Live DB Projects', value: dbProjects.length },
                  {
                    label: 'Client Enquiries',
                    value: dbInquiries.length,
                    sub: `${dbInquiries.filter((i) => i.status === 'New').length} New`,
                  },
                  {
                    label: 'Job Openings',
                    value: dbJobs.length,
                    sub: `${dbJobs.filter((j) => j.status === 'Open').length} Open`,
                  },
                  { label: 'Job Applications', value: dbApplications.length },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="bg-white border border-slate-200 rounded-lg p-5 space-y-1"
                  >
                    <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                      {kpi.value}
                    </div>
                    {kpi.sub && <div className="text-[11px] text-[#0E3A7A] font-medium">{kpi.sub}</div>}
                  </div>
                ))}
              </div>

              {/* Segmented Workspace Tabs */}
              <div
                role="tablist"
                aria-label="Admin sections"
                className="flex flex-wrap gap-2 border-b border-slate-200 pb-3"
              >
                {[
                  { id: 'projects' as AdminTab, label: 'Projects CMS', icon: Building2 },
                  { id: 'inquiries' as AdminTab, label: 'Enquiries CRM', icon: MessageSquare },
                  { id: 'careers' as AdminTab, label: 'Careers & Applications', icon: Briefcase },
                  { id: 'settings' as AdminTab, label: 'Site Settings', icon: Settings },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0E3A7A] text-white'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: PROJECTS CMS */}
              {activeTab === 'projects' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <form
                    onSubmit={handleSaveProject}
                    className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-slate-900">
                        {editingProjectId ? 'Edit Live Project' : 'Publish New Project'}
                      </h3>
                      {editingProjectId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProjectId(null);
                            setProjectForm(EMPTY_PROJECT_FORM);
                          }}
                          className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Cancel edit
                        </button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={projectForm.title}
                        onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                        placeholder="Yuvashakti Residency Phase II"
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">Sector</label>
                        <select
                          value={projectForm.sector}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              sector: e.target.value as ProjectSector,
                              imageKey: e.target.value as ImageAssetKey,
                            })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        >
                          <option value="apartments">Apartments</option>
                          <option value="plotting">Plotting</option>
                          <option value="farmhouses">Farmhouses</option>
                          <option value="government">Government Works</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">Status</label>
                        <select
                          value={projectForm.status}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              status: e.target.value as ProjectStatus,
                            })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        >
                          <option value="Ongoing">Ongoing</option>
                          <option value="Upcoming">Upcoming</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">Location</label>
                        <input
                          type="text"
                          value={projectForm.location}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, location: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">
                          Area Range
                        </label>
                        <input
                          type="text"
                          value={projectForm.areaRange}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, areaRange: e.target.value })
                          }
                          placeholder="1,000 – 2,400 Sq. Ft."
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">
                          Pricing Label
                        </label>
                        <input
                          type="text"
                          value={projectForm.priceLabel}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, priceLabel: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">
                          Visual Photo
                        </label>
                        <select
                          value={projectForm.imageKey}
                          onChange={(e) =>
                            setProjectForm({
                              ...projectForm,
                              imageKey: e.target.value as ImageAssetKey,
                            })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        >
                          <option value="apartments">Apartments Facade</option>
                          <option value="plotting">Plotting Township</option>
                          <option value="farmhouses">Farmhouse Estate</option>
                          <option value="government">Govt. Construction</option>
                          <option value="hq">Lucknow HQ Exterior</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">Summary *</label>
                      <textarea
                        rows={3}
                        required
                        value={projectForm.summary}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, summary: e.target.value })
                        }
                        placeholder="Describe construction specifications, road connectivity, and key buyer benefits..."
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        Highlights (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={projectForm.highlightsText}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, highlightsText: e.target.value })
                        }
                        placeholder={'Clear title registry\n40 ft concrete internal roads'}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                      />
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={projectForm.featured}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, featured: e.target.checked })
                        }
                      />
                      Feature on Home page
                    </label>

                    <button
                      type="submit"
                      disabled={savingProject}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] disabled:opacity-60 rounded-md cursor-pointer"
                    >
                      {savingProject ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      {editingProjectId ? 'Save Project Changes' : 'Publish Project Live'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    <div className="text-xs font-semibold text-slate-700">
                      Published Firestore Projects ({dbProjects.length})
                    </div>
                    {dbProjects.length === 0 ? (
                      <div className="p-8 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 space-y-3">
                        <p>
                          No custom projects are stored in Firestore yet. Public visitors currently
                          see starter preview listings until you seed or publish a project.
                        </p>
                        <button
                          type="button"
                          onClick={handleSeedStarter}
                          disabled={seeding}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md cursor-pointer"
                        >
                          <Database className="w-3.5 h-3.5" />
                          Seed 4 Starter Projects & 3 Jobs Now
                        </button>
                      </div>
                    ) : (
                      dbProjects.map((project) => (
                        <div
                          key={project.id}
                          className="p-5 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                              <span className="font-semibold text-[#0E3A7A] capitalize">
                                {project.sector}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-emerald-700">
                                {project.status}
                              </span>
                              {project.featured && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>Featured</span>
                                </>
                              )}
                            </div>
                            <div className="text-sm font-bold text-slate-900">{project.title}</div>
                            <div className="text-xs text-slate-500">
                              {project.location} · {project.areaRange}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditProject(project)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(project.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: ENQUIRIES CRM */}
              {activeTab === 'inquiries' && (
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Customer Enquiries & Site Visit Dockets
                      </h3>
                      <p className="text-xs text-slate-500">
                        All contact form and docket submissions saved in real time.
                      </p>
                    </div>
                    <select
                      aria-label="Filter enquiries by status"
                      value={inquiryFilter}
                      onChange={(e) =>
                        setInquiryFilter(e.target.value as 'All' | InquiryStatus)
                      }
                      className="px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                    >
                      <option value="All">All Statuses</option>
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>

                  {filteredInquiries.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No enquiries found for this filter yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {filteredInquiries.map((inq) => {
                        const phoneDigits = inq.phone.replace(/[^0-9]/g, '');
                        const waTarget =
                          phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
                        return (
                          <div
                            key={inq.id}
                            className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2.5 text-xs">
                                <span className="font-mono font-semibold text-[#0E3A7A]">
                                  {inq.refId}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-slate-900">{inq.name}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-slate-600">{inq.phone}</span>
                                {inq.email && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="text-slate-500">{inq.email}</span>
                                  </>
                                )}
                              </div>
                              <div className="text-xs text-slate-600">
                                <strong>{inq.category}</strong>
                                {inq.projectTitle ? ` — ${inq.projectTitle}` : ''} · Area:{' '}
                                {inq.location}
                              </div>
                              <p className="text-xs text-slate-700 leading-relaxed max-w-3xl">
                                {inq.message}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <select
                                aria-label={`Status for ${inq.refId}`}
                                value={inq.status}
                                onChange={(e) =>
                                  handleUpdateInquiryStatus(
                                    inq.id,
                                    e.target.value as InquiryStatus
                                  )
                                }
                                className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white"
                              >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Site Visit Scheduled">Site Visit Scheduled</option>
                                <option value="Closed">Closed</option>
                              </select>
                              <a
                                href={`https://wa.me/${waTarget}?text=${encodeURIComponent(
                                  `Namaste ${inq.name}, this is Yuvashakti Industry Limited Lucknow regarding your enquiry ${inq.refId}.`
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md"
                              >
                                WhatsApp
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteInquiry(inq.id)}
                                aria-label={`Delete enquiry ${inq.refId}`}
                                className="p-1.5 text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: CAREERS & APPLICATIONS */}
              {activeTab === 'careers' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <form
                    onSubmit={handleCreateJob}
                    className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4"
                  >
                    <h3 className="text-base font-bold text-slate-900">Post New Job Opening</h3>
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        Role Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={jobForm.title}
                        onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                        placeholder="Junior Site Supervisor"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">
                          Department
                        </label>
                        <input
                          type="text"
                          value={jobForm.department}
                          onChange={(e) => setJobForm({ ...jobForm, department: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">Type</label>
                        <select
                          value={jobForm.employmentType}
                          onChange={(e) =>
                            setJobForm({
                              ...jobForm,
                              employmentType: e.target.value as EmploymentType,
                            })
                          }
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        >
                          <option value="Full-Time">Full-Time</option>
                          <option value="Site-Based">Site-Based</option>
                          <option value="Contract">Contract</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">Location</label>
                        <input
                          type="text"
                          value={jobForm.location}
                          onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-medium text-slate-700">
                          Experience
                        </label>
                        <input
                          type="text"
                          value={jobForm.experience}
                          onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        Role Summary *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={jobForm.summary}
                        onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingJob}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] disabled:opacity-60 rounded-md cursor-pointer"
                    >
                      {savingJob ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      Publish Opening
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-6">
                    <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
                      <div className="p-4 text-xs font-bold text-slate-900">
                        Job Listings in Database ({dbJobs.length})
                      </div>
                      {dbJobs.length === 0 ? (
                        <div className="p-6 text-xs text-slate-500">
                          No job openings published in Firestore yet.
                        </div>
                      ) : (
                        dbJobs.map((job) => (
                          <div
                            key={job.id}
                            className="p-4 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="space-y-0.5">
                              <div className="text-sm font-bold text-slate-900">{job.title}</div>
                              <div className="text-xs text-slate-500">
                                {job.department} · {job.location} ·{' '}
                                <strong
                                  className={
                                    job.status === 'Open' ? 'text-emerald-700' : 'text-slate-500'
                                  }
                                >
                                  {job.status}
                                </strong>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleJobStatus(job)}
                                className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded cursor-pointer"
                              >
                                Mark {job.status === 'Open' ? 'Closed' : 'Open'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteJob(job.id)}
                                className="p-1.5 text-red-700 bg-red-50 hover:bg-red-100 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
                      <div className="p-4 text-xs font-bold text-slate-900">
                        Candidate Applications ({dbApplications.length})
                      </div>
                      {dbApplications.length === 0 ? (
                        <div className="p-6 text-xs text-slate-500">
                          No candidate applications received yet.
                        </div>
                      ) : (
                        dbApplications.map((app) => (
                          <div
                            key={app.id}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="text-sm font-bold text-slate-900">
                                {app.applicantName}{' '}
                                <span className="text-xs font-normal text-slate-500">
                                  — {app.roleTitle}
                                </span>
                              </div>
                              <div className="text-xs font-mono text-slate-600">
                                {app.phone} · {app.email} · {app.experienceYears}
                              </div>
                              {app.note && <p className="text-xs text-slate-600">{app.note}</p>}
                            </div>
                            <select
                              aria-label={`Application status for ${app.applicantName}`}
                              value={app.status}
                              onChange={(e) =>
                                handleUpdateAppStatus(
                                  app.id,
                                  e.target.value as ApplicationStatus
                                )
                              }
                              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md self-start sm:self-center"
                            >
                              <option value="Received">Received</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Interviewed">Interviewed</option>
                              <option value="Closed">Closed</option>
                            </select>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SITE SETTINGS */}
              {activeTab === 'settings' && (
                <form
                  onSubmit={handleSaveSettings}
                  className="max-w-2xl bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5"
                >
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Live Website Contact & Announcement Settings
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Changes take effect immediately across the Hero banner, WhatsApp Docket, and
                      Contact page.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        WhatsApp Number (Country code + digits)
                      </label>
                      <input
                        type="text"
                        value={settingsForm.whatsappNumber}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                        }
                        placeholder="919839000000"
                        className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        Display Phone Number
                      </label>
                      <input
                        type="text"
                        value={settingsForm.displayPhone}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, displayPhone: e.target.value })
                        }
                        placeholder="+91 98390 00000"
                        className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        Official Contact Email
                      </label>
                      <input
                        type="email"
                        value={settingsForm.contactEmail}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-medium text-slate-700">
                        Office Hours
                      </label>
                      <input
                        type="text"
                        value={settingsForm.officeHours}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, officeHours: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Hero Announcement Banner (English)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.announcementEn}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, announcementEn: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-medium text-slate-700">
                      Hero Announcement Banner (Hindi / हिंदी)
                    </label>
                    <input
                      type="text"
                      value={settingsForm.announcementHi}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, announcementHi: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] disabled:opacity-60 rounded-md cursor-pointer"
                  >
                    {savingSettings && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Live Settings
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
