import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Box, CalendarCheck, MapPin, Ruler, Search } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PlotEmiCalculator } from '../components/PlotEmiCalculator';
import { ResilientImage } from '../components/ResilientImage';
import {
  BUSINESS_VERTICALS,
  RoutePath,
  SectorCategory,
} from '../data/company';
import { Language, UI_COPY } from '../data/translations';
import {
  DynamicProject,
  IMAGE_ASSET_MAP,
  ProjectStatus,
} from '../services/firestoreService';
import { ArchitecturePresetId } from '../three/architecturalModels';

interface ProjectsPageProps {
  lang: Language;
  projects: DynamicProject[];
  initialFilter: SectorCategory;
  onNavigate: (path: RoutePath) => void;
  onOpen3DStudio: (preset?: ArchitecturePresetId) => void;
  onSelectProject: (project: DynamicProject) => void;
  onOpenDocket: (prefill?: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
    message?: string;
  }) => void;
}

const SECTOR_TABS: { id: SectorCategory; label: string }[] = [
  { id: 'all', label: 'All Verticals' },
  { id: 'apartments', label: 'Apartments' },
  { id: 'plotting', label: 'Plotting' },
  { id: 'farmhouses', label: 'Farmhouses' },
  { id: 'government', label: 'Government Works' },
];

const STATUS_OPTIONS: ('All' | ProjectStatus)[] = ['All', 'Ongoing', 'Upcoming', 'Completed'];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  lang,
  projects,
  initialFilter,
  onNavigate,
  onOpen3DStudio,
  onSelectProject,
  onOpenDocket,
}) => {
  const [sectorFilter, setSectorFilter] = useState<SectorCategory>(initialFilter);
  const [statusFilter, setStatusFilter] = useState<'All' | ProjectStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const copy = UI_COPY[lang];

  useEffect(() => {
    setSectorFilter(initialFilter);
  }, [initialFilter]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((p) => {
      const matchSector = sectorFilter === 'all' || p.sector === sectorFilter;
      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.sector.toLowerCase().includes(q);
      return matchSector && matchStatus && matchSearch;
    });
  }, [projects, sectorFilter, statusFilter, searchQuery]);

  return (
    <div>
      <PageHeader
        crumb="Projects & Sectors"
        kicker="Live Database Catalog · Apartments, Plotting, Farmhouses & Government Works"
        title="Active projects and construction capabilities across Lucknow & Uttar Pradesh"
        description="Search live residential developments, planned plotting corridors, farmhouse enclaves, and institutional civil contracting works managed directly from our corporate portal."
        onNavigate={onNavigate}
      />

      {/* Live Search & Filterable Catalog */}
      <section className="py-14 lg:py-18 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
          {/* Controls Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by vertical">
              {SECTOR_TABS.map((tab) => {
                const active = sectorFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSectorFilter(tab.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#0E3A7A] text-white border-[#0E3A7A]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  aria-label="Search projects"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                />
              </div>

              <select
                aria-label="Filter by project status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'All' | ProjectStatus)}
                className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    Status: {st}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => onOpen3DStudio()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1C3D] bg-[#F0F5FF] hover:bg-[#E1ECFF] border border-[#0E3A7A]/20 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Box className="w-3.5 h-3.5 text-[#0E3A7A]" />
                3D Studio
              </button>
            </div>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              Showing <strong className="text-slate-900">{filteredProjects.length}</strong> of{' '}
              {projects.length} project listings
            </span>
            {(sectorFilter !== 'all' || statusFilter !== 'All' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSectorFilter('all');
                  setStatusFilter('All');
                  setSearchQuery('');
                }}
                className="font-semibold text-[#0E3A7A] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Project Cards Grid */}
          {filteredProjects.length === 0 ? (
            <div className="p-12 text-center bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-3">
              <p className="text-base font-semibold text-slate-900">
                No projects match your current filter.
              </p>
              <p className="text-xs text-slate-600">
                Try clearing the search query or switching to All Verticals.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProjects.map((project) => (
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
                        <span className="text-[#0E3A7A] font-semibold capitalize">
                          {project.sector}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-emerald-700 font-semibold">{project.status}</span>
                        <span aria-hidden="true">·</span>
                        <span>{project.priceLabel}</span>
                      </div>

                      <h3 className="text-xl font-bold text-slate-900">{project.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{project.summary}</p>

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

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 hover:text-[#0E3A7A] cursor-pointer"
                        >
                          View Specifications
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        {project.sector !== 'government' && (
                          <button
                            type="button"
                            onClick={() => onOpen3DStudio(project.sector as ArchitecturePresetId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0E3A7A] bg-[#F0F5FF] hover:bg-[#E1ECFF] rounded-md transition-colors cursor-pointer"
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
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer"
                      >
                        <CalendarCheck className="w-3.5 h-3.5" />
                        Book Site Visit
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Interactive Calculator */}
      <PlotEmiCalculator
        lang={lang}
        onRequestEstimate={(note) => onOpenDocket({ sector: 'plotting', message: note })}
      />

      {/* Core Construction Divisions Scope */}
      <section className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Primary Sector: Construction of Buildings (NIC 41001)
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Four core operating divisions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {BUSINESS_VERTICALS.map((v) => (
              <div
                key={v.id}
                className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="text-xs font-mono font-semibold text-[#0E3A7A]">{v.number}</span>
                  <h3 className="text-base font-bold text-slate-900">{v.shortLabel}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{v.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDocket({ sector: v.id })}
                  className="pt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0E3A7A] hover:underline cursor-pointer"
                >
                  Enquire for {v.shortLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
