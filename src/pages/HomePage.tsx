import React from 'react';
import { ArrowRight, Box, CalendarCheck, MapPin, Ruler } from 'lucide-react';
import { DynamicHeroSlider } from '../components/DynamicHeroSlider';
import { LucknowMapsExplorer } from '../components/LucknowMapsExplorer';
import { PlotEmiCalculator } from '../components/PlotEmiCalculator';
import { ResilientImage } from '../components/ResilientImage';
import {
  COMPANY_INFO,
  DIRECTORS,
  KEY_FACTS_STRIP,
  OFFICE_GALLERY,
  RoutePath,
  SectorCategory,
} from '../data/company';
import { Language, UI_COPY } from '../data/translations';
import {
  DynamicProject,
  DynamicSiteConfig,
  IMAGE_ASSET_MAP,
} from '../services/firestoreService';
import { ArchitecturePresetId } from '../three/architecturalModels';

interface HomePageProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  projects: DynamicProject[];
  siteConfig: DynamicSiteConfig;
  onNavigate: (path: RoutePath) => void;
  onExploreSector: (sector: SectorCategory) => void;
  onOpen3DStudio: (preset?: ArchitecturePresetId) => void;
  onSelectProject: (project: DynamicProject) => void;
  onOpenDocket: (prefill?: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
    message?: string;
  }) => void;
}

const SECTOR_LABEL: Record<DynamicProject['sector'], string> = {
  apartments: 'Apartments',
  plotting: 'Plotting',
  farmhouses: 'Farmhouses',
  government: 'Government Works',
};

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  onLangChange,
  projects,
  siteConfig,
  onNavigate,
  onExploreSector,
  onOpen3DStudio,
  onSelectProject,
  onOpenDocket,
}) => {
  const copy = UI_COPY[lang];
  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);

  return (
    <div>
      {/* 1. Dynamic Full-Bleed Architectural Hero Slider */}
      <DynamicHeroSlider
        lang={lang}
        onLangChange={onLangChange}
        siteConfig={siteConfig}
        onOpenDocket={onOpenDocket}
        onNavigate={onNavigate}
        onExploreSector={onExploreSector}
      />

      {/* 2. Institutional Facts Strip */}
      <section aria-label="Key company facts" className="bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-9">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 lg:divide-x lg:divide-slate-200">
            {KEY_FACTS_STRIP.map((item, idx) => (
              <div
                key={item.label}
                className={idx === 0 ? 'lg:pr-8' : 'lg:px-8 first:lg:pl-0 last:lg:pr-0'}
              >
                <div className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {item.value}
                </div>
                <div className="text-xs font-semibold text-slate-800 mt-1">{item.label}</div>
                <div className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.context}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive 3D Architectural Masterplan Studio Feature Band */}
      <section className="py-14 bg-[#0B1C3D] text-white border-b border-slate-800">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-medium text-amber-300">
              Interactive WebGL Experience · Real-Time Three.js Masterplans
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-balance">
              Inspect our G+6 apartments, plotting townships, and farmhouse estates in interactive 3D
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Orbit around scale architectural models, separate apartment floor plates with the
              exploded structural slider, and preview morning-to-twilight sunlight before visiting our
              Lucknow sites.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpen3DStudio('apartments')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1C3D] bg-amber-300 hover:bg-amber-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <Box className="w-4 h-4" />
              Launch 3D Studio
            </button>
            <button
              type="button"
              onClick={() => onOpen3DStudio('plotting')}
              className="px-4 py-3 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              3D Plotting Map
            </button>
            <button
              type="button"
              onClick={() => onOpen3DStudio('farmhouses')}
              className="px-4 py-3 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              3D Farmhouse
            </button>
          </div>
        </div>
      </section>

      {/* 4. Live Firestore-Driven Projects Catalog Preview */}
      <section className="py-16 lg:py-22 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-slate-500">
                {lang === 'hi'
                  ? 'रियल-टाइम प्रोजेक्ट पोर्टफोलियो · लखनऊ एवं उत्तर प्रदेश'
                  : 'Live Project Portfolio · Lucknow & Uttar Pradesh'}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                {copy.liveProjectsTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {copy.liveProjectsSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onExploreSector('all')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E3A7A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              {copy.viewAllProjects}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {displayProjects.map((project) => (
              <article
                key={project.id}
                className="group bg-white border border-slate-200 hover:border-slate-300 rounded-lg overflow-hidden flex flex-col transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="block w-full aspect-[16/9] bg-slate-100 overflow-hidden text-left cursor-pointer"
                >
                  <ResilientImage
                    src={IMAGE_ASSET_MAP[project.imageKey] || IMAGE_ASSET_MAP.apartments}
                    alt={project.title}
                    fallbackTitle={project.title}
                    fallbackSubtitle={project.location}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
                      <span className="text-[#0E3A7A] font-semibold">
                        {SECTOR_LABEL[project.sector]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          project.status === 'Ongoing'
                            ? 'text-emerald-700 font-semibold'
                            : project.status === 'Upcoming'
                            ? 'text-amber-700 font-semibold'
                            : 'text-slate-600 font-semibold'
                        }
                      >
                        {project.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{project.priceLabel}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className="text-left cursor-pointer"
                    >
                      <h3 className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-[#0E3A7A] transition-colors">
                        {project.title}
                      </h3>
                    </button>

                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {project.summary}
                    </p>

                    <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {project.location}
                      </span>
                      <span className="inline-flex items-center gap-1.5 tabular-nums">
                        <Ruler className="w-3.5 h-3.5 text-slate-400" />
                        {project.areaRange}
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-[#0E3A7A] cursor-pointer"
                      >
                        Specifications
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {project.sector !== 'government' && (
                        <button
                          type="button"
                          onClick={() => onOpen3DStudio(project.sector as ArchitecturePresetId)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E3A7A] hover:underline cursor-pointer"
                        >
                          <Box className="w-3.5 h-3.5" />
                          3D View
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onOpenDocket({ sector: project.sector, projectTitle: project.title })
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      Site Visit
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Interactive UP Plot Area Converter & Home EMI Calculator */}
      <PlotEmiCalculator
        lang={lang}
        onRequestEstimate={(note) => onOpenDocket({ sector: 'plotting', message: note })}
      />

      {/* 6. Interactive Google Maps Platform — Lucknow Offices, Corridors & Directions */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-slate-500">
                Google Maps Platform · Live Connectivity & Driving Directions
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Explore our Lucknow offices, project belts, and nearby landmarks
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Inspect our Registered Office in Vibhuti Khand, Gomtinagar, our GST Principal Place
                of Business in Mansarovar, nearby hospitals/schools/metro stations, and live driving
                routes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/offices')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E3A7A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              View office photos & details
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <LucknowMapsExplorer
            projects={projects}
            onBookSiteVisit={(prefill) => onOpenDocket(prefill)}
          />
        </div>
      </section>

      {/* 7. Real Lucknow Headquarters & Operations Floor Preview */}
      <section className="py-16 lg:py-22 bg-[#F6F8FB] border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-slate-500">
                Real Workplace · Lucknow Headquarters & Active Operations
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                Direct local accountability from our Lucknow premises
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/offices')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E3A7A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              Tour our offices & team
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-slate-100">
                <ResilientImage
                  src={OFFICE_GALLERY[0].src}
                  alt={OFFICE_GALLERY[0].title}
                  fallbackTitle={OFFICE_GALLERY[0].title}
                  className="object-cover object-top"
                />
              </div>
              <div className="p-5 space-y-1.5">
                <div className="text-xs text-slate-500">{OFFICE_GALLERY[0].area}</div>
                <h3 className="text-base font-bold text-slate-900">{OFFICE_GALLERY[0].title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {OFFICE_GALLERY[0].caption}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {OFFICE_GALLERY.slice(1, 3).map((photo) => (
                <div
                  key={photo.id}
                  className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
                >
                  <div className="aspect-[16/10] bg-slate-100">
                    <ResilientImage
                      src={photo.src}
                      alt={photo.title}
                      fallbackTitle={photo.title}
                    />
                  </div>
                  <div className="p-5 space-y-1.5">
                    <div className="text-xs text-slate-500">{photo.area}</div>
                    <h3 className="text-base font-bold text-slate-900">{photo.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{photo.caption}</p>
                  </div>
                </div>
              ))}

              <div className="sm:col-span-2 bg-white border border-slate-200 rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-semibold text-slate-900">
                    Registered Office & GST Business Center
                  </div>
                  <p className="text-xs text-slate-600">
                    {COMPANY_INFO.registeredAddress} · Principal Business:{' '}
                    {COMPANY_INFO.principalPlaceOfBusiness}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('/offices')}
                  className="px-4 py-2 text-xs font-semibold text-[#0E3A7A] bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  View all 5 photos
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Board of Directors & Governance Band */}
      <section className="py-16 lg:py-20 bg-[#0B1C3D] text-slate-100">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-amber-300/90">
                Corporate Leadership · Unlisted Public Limited Board
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Governed by our Board of Directors
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              Read company profile
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DIRECTORS.map((director) => (
              <div
                key={director.name}
                className="p-6 rounded-lg bg-[#11264F] border border-slate-700/70 space-y-3"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-md bg-[#0B1C3D] border border-amber-400/40 text-amber-300 flex items-center justify-center text-xs font-mono font-semibold shrink-0">
                    {director.initials}
                  </div>
                  <div>
                    <div className="text-base font-bold text-white">{director.name}</div>
                    <div className="text-xs text-slate-300">{director.designation}</div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {director.focus}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Bottom Compliance, Admin & Enquiry Strip */}
      <section className="py-14 bg-[#F6F8FB] border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-600 tabular-nums">
              <span>CIN: {COMPANY_INFO.cin}</span>
              <span aria-hidden="true">·</span>
              <span>GSTIN: {COMPANY_INFO.gstin}</span>
              <span aria-hidden="true">·</span>
              <span>Reg. No: {COMPANY_INFO.registrationNumber}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Evaluating a property, land partnership, career, or institutional tender in Uttar Pradesh?
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/compliance')}
              className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Statutory Registry
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Admin Portal
            </button>
            <button
              type="button"
              onClick={() => onOpenDocket()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Book Site Visit
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
