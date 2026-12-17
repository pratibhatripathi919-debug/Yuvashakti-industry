import React, { useEffect } from 'react';
import { CalendarCheck, CheckCircle2, MapPin, Ruler, X } from 'lucide-react';
import { DynamicProject, IMAGE_ASSET_MAP } from '../services/firestoreService';
import { ResilientImage } from './ResilientImage';

interface ProjectDetailModalProps {
  project: DynamicProject | null;
  onClose: () => void;
  onBookSiteVisit: (project: DynamicProject) => void;
}

const SECTOR_DISPLAY: Record<DynamicProject['sector'], string> = {
  apartments: 'Residential Apartments',
  plotting: 'Planned Plotting',
  farmhouses: 'Private Farmhouses',
  government: 'Government & Institutional Works',
};

export const ProjectDetailModal: React.FC<ProjectDetailModalProps> = ({
  project,
  onClose,
  onBookSiteVisit,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  const imageSrc = IMAGE_ASSET_MAP[project.imageKey] || IMAGE_ASSET_MAP.apartments;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-[2px] flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xl my-auto">
        <div className="relative aspect-[16/8] bg-slate-100">
          <ResilientImage
            src={imageSrc}
            alt={project.title}
            fallbackTitle={project.title}
            fallbackSubtitle={project.location}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute top-3 right-3 p-2 rounded-full bg-slate-950/75 text-white hover:bg-slate-950 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
              <span className="text-[#0E3A7A] font-semibold">
                {SECTOR_DISPLAY[project.sector]}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-700 font-semibold">{project.status}</span>
              <span aria-hidden="true">·</span>
              <span>{project.priceLabel}</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">{project.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{project.summary}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#0E3A7A] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Project Location</div>
                <div className="font-semibold text-slate-900">{project.location}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Ruler className="w-4 h-4 text-[#0E3A7A] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs text-slate-500">Configuration / Area Range</div>
                <div className="font-semibold text-slate-900 tabular-nums">{project.areaRange}</div>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-slate-900">Key Specifications</div>
            <ul className="space-y-2 text-sm text-slate-700">
              {project.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0E3A7A] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 border border-slate-300 hover:border-slate-400 rounded-md cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onBookSiteVisit(project)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              Book Site Visit for This Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
