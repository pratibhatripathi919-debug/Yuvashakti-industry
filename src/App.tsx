/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Menu, X } from 'lucide-react';
import { DocketDrawer } from './components/DocketDrawer';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import {
  COMPANY_INFO,
  InquiryCategory,
  RoutePath,
  SectorCategory,
} from './data/company';
import { Language, UI_COPY } from './data/translations';
import { auth } from './lib/firebase';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { CareersPage } from './pages/CareersPage';
import { CompliancePage } from './pages/CompliancePage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { OfficesPage } from './pages/OfficesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { Studio3DPage } from './pages/Studio3DPage';
import {
  DEFAULT_SITE_CONFIG,
  DynamicJob,
  DynamicProject,
  DynamicSiteConfig,
  fetchJobs,
  fetchProjects,
  fetchSiteConfig,
  STARTER_JOBS,
  STARTER_PROJECTS,
} from './services/firestoreService';
import { ArchitecturePresetId } from './three/architecturalModels';

const VALID_ROUTES: RoutePath[] = [
  '/',
  '/about',
  '/projects',
  '/3d-tour',
  '/offices',
  '/careers',
  '/compliance',
  '/contact',
  '/admin',
];

const SECTOR_TO_INQUIRY_CATEGORY: Record<Exclude<SectorCategory, 'all'>, InquiryCategory> = {
  apartments: 'Residential Apartments',
  plotting: 'Planned Plotting',
  farmhouses: 'Farmhouse Estate',
  government: 'Government / Institutional Works',
};

function readHashRoute(): RoutePath {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  return VALID_ROUTES.includes(raw as RoutePath) ? (raw as RoutePath) : '/';
}

const PREVIEW_PROJECTS: DynamicProject[] = STARTER_PROJECTS.map((p, idx) => ({
  ...p,
  id: `preview_prj_${idx}`,
  isDefaultPreview: true,
}));

const PREVIEW_JOBS: DynamicJob[] = STARTER_JOBS.map((j, idx) => ({
  ...j,
  id: `preview_job_${idx}`,
  isDefaultPreview: true,
}));

export default function App() {
  const [route, setRoute] = useState<RoutePath>(() => readHashRoute());
  const [lang, setLang] = useState<Language>('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sectorFilter, setSectorFilter] = useState<SectorCategory>('all');
  const [studio3DPreset, setStudio3DPreset] = useState<ArchitecturePresetId>('apartments');
  const [selectedCategory, setSelectedCategory] = useState<InquiryCategory>(
    'Residential Apartments'
  );
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  // Firebase Auth & Live Public Data State
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [projects, setProjects] = useState<DynamicProject[]>(PREVIEW_PROJECTS);
  const [jobs, setJobs] = useState<DynamicJob[]>(PREVIEW_JOBS);
  const [siteConfig, setSiteConfig] = useState<DynamicSiteConfig>(DEFAULT_SITE_CONFIG);

  // Interactive Modal & Drawer State
  const [activeProject, setActiveProject] = useState<DynamicProject | null>(null);
  const [docketOpen, setDocketOpen] = useState(false);
  const [docketPrefill, setDocketPrefill] = useState<{
    category: InquiryCategory;
    projectTitle: string;
    message: string;
  }>({
    category: 'Residential Apartments',
    projectTitle: '',
    message: '',
  });

  const copy = UI_COPY[lang];

  // Strict 3-Zone Top Bar: 5 concise single-line links + 1 primary CTA
  const navLinks: { path: RoutePath; label: string }[] = [
    { path: '/', label: copy.navHome },
    { path: '/projects', label: copy.navProjects },
    { path: '/3d-tour', label: lang === 'hi' ? '3D व्यू' : '3D Studio' },
    { path: '/offices', label: copy.navOffices },
    { path: '/careers', label: copy.navCareers },
  ];

  const footerLinks: { path: RoutePath; label: string }[] = [
    { path: '/', label: copy.navHome },
    { path: '/about', label: 'About & Board' },
    { path: '/projects', label: copy.navProjects },
    { path: '/3d-tour', label: '3D Architectural Studio' },
    { path: '/offices', label: 'Offices & Live Map' },
    { path: '/careers', label: copy.navCareers },
    { path: '/compliance', label: copy.navCompliance },
    { path: '/contact', label: copy.navContact },
    { path: '/admin', label: copy.navAdmin },
  ];

  const loadPublicData = useCallback(async () => {
    try {
      const [liveProjects, liveJobs, liveConfig] = await Promise.all([
        fetchProjects(),
        fetchJobs(),
        fetchSiteConfig(),
      ]);
      setProjects(liveProjects.length > 0 ? liveProjects : PREVIEW_PROJECTS);
      setJobs(liveJobs.length > 0 ? liveJobs : PREVIEW_JOBS);
      setSiteConfig(liveConfig);
    } catch {
      // Fallback gracefully to verified starter previews if network is offline
    }
  }, []);

  useEffect(() => {
    loadPublicData();
  }, [loadPublicData]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Top-level listener for Google Maps Platform quota exhaustion (Case A Demo/GHP Key)
  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readHashRoute());
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (path: RoutePath) => {
    setMobileMenuOpen(false);
    if (window.location.hash !== `#${path}`) {
      window.location.hash = `#${path}`;
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setRoute(path);
  };

  const handleExploreSector = (sector: SectorCategory) => {
    setSectorFilter(sector);
    navigate('/projects');
  };

  const handleOpen3DStudio = (preset: ArchitecturePresetId = 'apartments') => {
    setStudio3DPreset(preset);
    navigate('/3d-tour');
  };

  const handleOpenDocket = (prefill?: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
    message?: string;
  }) => {
    setDocketPrefill({
      category: prefill?.sector
        ? SECTOR_TO_INQUIRY_CATEGORY[prefill.sector]
        : 'Residential Apartments',
      projectTitle: prefill?.projectTitle || '',
      message: prefill?.message || '',
    });
    setDocketOpen(true);
  };

  const handleBookFromModal = (project: DynamicProject) => {
    setActiveProject(null);
    handleOpenDocket({ sector: project.sector, projectTitle: project.title });
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top-Level Non-Intrusive Google Maps Platform Quota Notice (Case A) */}
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-20 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Enlarged Official Brand Emblem + Single-line Wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="inline-flex items-center gap-3 text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border border-slate-200 shadow-xs shrink-0 bg-[#0B1F4D]">
              <img
                src={COMPANY_INFO.logoImage}
                alt={`${COMPANY_INFO.legalName} emblem`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover scale-[1.24]"
              />
            </span>
            <span>{COMPANY_INFO.shortWordmark}</span>
          </a>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navLinks.map((link) => {
              const active = route === link.path;
              return (
                <a
                  key={link.path}
                  href={`#${link.path}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (link.path === '/projects') setSectorFilter('all');
                    navigate(link.path);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#0E3A7A] underline decoration-2 underline-offset-8'
                      : 'text-slate-600 hover:text-slate-900 hover:underline underline-offset-8'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#/contact"
              onClick={(e) => {
                e.preventDefault();
                navigate('/contact');
              }}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {copy.navContact}
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 text-slate-700 hover:text-slate-900 rounded-md cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 px-5 py-4 space-y-3 shadow-sm">
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col gap-1.5 text-sm font-medium"
            >
              {footerLinks.map((link) => {
                const active = route === link.path;
                return (
                  <a
                    key={link.path}
                    href={`#${link.path}`}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      if (link.path === '/projects') setSectorFilter('all');
                      navigate(link.path);
                    }}
                    className={`py-2 px-2.5 rounded-md ${
                      active ? 'bg-slate-100 text-[#0E3A7A] font-semibold' : 'text-slate-700'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>
          </div>
        )}
      </header>

      {/* Active Page Viewport */}
      <main className="flex-1">
        {route === '/' && (
          <HomePage
            lang={lang}
            onLangChange={setLang}
            projects={projects}
            siteConfig={siteConfig}
            onNavigate={navigate}
            onExploreSector={handleExploreSector}
            onOpen3DStudio={handleOpen3DStudio}
            onSelectProject={setActiveProject}
            onOpenDocket={handleOpenDocket}
          />
        )}
        {route === '/about' && <AboutPage onNavigate={navigate} />}
        {route === '/projects' && (
          <ProjectsPage
            lang={lang}
            projects={projects}
            initialFilter={sectorFilter}
            onNavigate={navigate}
            onOpen3DStudio={handleOpen3DStudio}
            onSelectProject={setActiveProject}
            onOpenDocket={handleOpenDocket}
          />
        )}
        {route === '/3d-tour' && (
          <Studio3DPage
            initialPreset={studio3DPreset}
            onOpenDocket={handleOpenDocket}
          />
        )}
        {route === '/offices' && (
          <OfficesPage
            projects={projects}
            onNavigate={navigate}
            onOpenDocket={handleOpenDocket}
          />
        )}
        {route === '/careers' && <CareersPage jobs={jobs} onNavigate={navigate} />}
        {route === '/compliance' && <CompliancePage onNavigate={navigate} />}
        {route === '/contact' && (
          <ContactPage
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            siteConfig={siteConfig}
            onNavigate={navigate}
          />
        )}
        {route === '/admin' && (
          <AdminPage
            authReady={authReady}
            user={user}
            siteConfig={siteConfig}
            onNavigate={navigate}
            onPublicDataMutated={loadPublicData}
          />
        )}
      </main>

      {/* Modals & Drawers */}
      <ProjectDetailModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
        onBookSiteVisit={handleBookFromModal}
      />

      <DocketDrawer
        open={docketOpen}
        onClose={() => setDocketOpen(false)}
        lang={lang}
        siteConfig={siteConfig}
        initialCategory={docketPrefill.category}
        initialProjectTitle={docketPrefill.projectTitle}
        initialMessage={docketPrefill.message}
      />

      {/* Institutional Multipage Footer (hidden on full-viewport 3D Studio? Keep compact footer below 100vh canvas) */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-4">
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border border-slate-200 shadow-xs shrink-0 bg-[#0B1F4D]">
                  <img
                    src={COMPANY_INFO.logoImage}
                    alt={`${COMPANY_INFO.legalName} emblem`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover scale-[1.24]"
                  />
                </span>
                <div>
                  <div className="text-base font-bold text-slate-900">
                    {COMPANY_INFO.legalName}
                  </div>
                  <div className="text-xs text-slate-500">{COMPANY_INFO.tagline}</div>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Registered Office: {COMPANY_INFO.registeredAddress}
              </p>
              <p className="text-xs text-slate-500">
                Principal Place of Business (GST): {COMPANY_INFO.principalPlaceOfBusiness}
              </p>
              <p className="text-xs font-mono text-slate-500">
                {siteConfig.displayPhone} · {siteConfig.contactEmail}
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <div className="text-xs font-semibold text-slate-900">Pages</div>
              <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs font-medium text-slate-600">
                {footerLinks.map((link) => (
                  <a
                    key={link.path}
                    href={`#${link.path}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(link.path);
                    }}
                    className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <div className="text-xs font-semibold text-slate-900">Statutory Identifiers</div>
              <div className="space-y-1 text-xs font-mono text-slate-600 tabular-nums">
                <div>CIN: {COMPANY_INFO.cin}</div>
                <div>Reg. No: {COMPANY_INFO.registrationNumber}</div>
                <div>GSTIN: {COMPANY_INFO.gstin}</div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleOpenDocket()}
                  className="text-xs font-semibold text-[#0E3A7A] hover:underline underline-offset-4 cursor-pointer"
                >
                  Open Quick Site-Visit Docket
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              &copy; {new Date().getFullYear()} {COMPANY_INFO.legalName}. All rights reserved.
            </span>
            <span>
              {COMPANY_INFO.companyType} · {COMPANY_INFO.roc}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
