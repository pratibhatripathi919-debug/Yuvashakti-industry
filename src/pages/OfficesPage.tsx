import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Maximize2, X } from 'lucide-react';
import { LucknowMapsExplorer } from '../components/LucknowMapsExplorer';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { COMPANY_INFO, OFFICE_GALLERY, RoutePath, SectorCategory } from '../data/company';
import { DynamicProject } from '../services/firestoreService';

interface OfficesPageProps {
  projects?: DynamicProject[];
  onNavigate: (path: RoutePath) => void;
  onOpenDocket?: (prefill?: {
    sector?: Exclude<SectorCategory, 'all'>;
    projectTitle?: string;
  }) => void;
}

export const OfficesPage: React.FC<OfficesPageProps> = ({
  projects = [],
  onNavigate,
  onOpenDocket,
}) => {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const headquarters = OFFICE_GALLERY[0];
  const interiorPhotos = OFFICE_GALLERY.slice(1);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((idx) => (idx === null ? null : (idx + 1) % OFFICE_GALLERY.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((idx) =>
          idx === null ? null : (idx - 1 + OFFICE_GALLERY.length) % OFFICE_GALLERY.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex]);

  const activePhoto = lightboxIndex !== null ? OFFICE_GALLERY[lightboxIndex] : null;

  return (
    <div>
      <PageHeader
        crumb="Offices & Team"
        kicker="Lucknow Operations · Vibhuti Khand, Gomtinagar & Mansarovar"
        title="Inside our Lucknow headquarters and daily client operations"
        description="A transparent view of our corporate headquarters building, residential advisory floor, customer support wing, and administrative desk serving clients across Uttar Pradesh."
        onNavigate={onNavigate}
      />

      {/* Headquarters Feature Split */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6">
            <button
              type="button"
              onClick={() => setLightboxIndex(0)}
              aria-label={`Enlarge photograph: ${headquarters.title}`}
              className="group relative block w-full aspect-[4/3] lg:h-full min-h-[340px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100 cursor-pointer text-left"
            >
              <ResilientImage
                src={headquarters.src}
                alt={headquarters.title}
                fallbackTitle={headquarters.title}
                className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-950/75 text-white text-xs font-medium">
                <Maximize2 className="w-3.5 h-3.5" />
                View full image
              </span>
            </button>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-slate-500">
                Lucknow Headquarters · Official Presence
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                Accessible offices for site consultations, documentation, and partner meetings
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Clients, landowners, and institutional partners can visit our Lucknow premises in
                person to inspect layouts, review title and statutory records, and meet directly
                with our advisory and project execution teams.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200">
              <div className="p-5 bg-[#F7F8FA] border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <MapPin className="w-4 h-4 text-[#0E3A7A] shrink-0" />
                  Registered Office (RoC Kanpur)
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {COMPANY_INFO.registeredAddress}
                </p>
              </div>

              <div className="p-5 bg-[#F7F8FA] border border-slate-200 rounded-lg space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <MapPin className="w-4 h-4 text-[#0E3A7A] shrink-0" />
                  Principal Place of Business (GST)
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {COMPANY_INFO.principalPlaceOfBusiness}
                </p>
                <p className="text-xs font-mono text-slate-500">
                  GSTIN: {COMPANY_INFO.gstin} · Registered {COMPANY_INFO.gstRegistrationDate}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Lucknow Location, Connectivity & Directions Map */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-slate-500">
              Google Maps Platform · Live Connectivity &amp; Directions
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Interactive Lucknow Location, Connectivity &amp; Directions Map
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Explore our Vibhuti Khand registered office, Mansarovar principal business desk, and
              active project corridors with nearby hospitals, schools, metro stations, and live
              driving routes.
            </p>
          </div>

          <LucknowMapsExplorer projects={projects} onBookSiteVisit={onOpenDocket} />
        </div>
      </section>

      {/* Workplace & Operations Floor Photo Gallery */}
      <section className="py-16 lg:py-20 bg-[#F7F8FA]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-slate-500">
                Workplace Gallery · 4 Operational Wings
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Our active operations floor and advisory team
              </h2>
            </div>
            <span className="text-xs text-slate-500">Click any photograph to view full size</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {interiorPhotos.map((photo, idx) => (
              <article
                key={photo.id}
                className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx + 1)}
                  aria-label={`Enlarge photograph: ${photo.title}`}
                  className="group relative block w-full aspect-[16/10] bg-slate-100 overflow-hidden cursor-pointer text-left"
                >
                  <ResilientImage
                    src={photo.src}
                    alt={photo.title}
                    fallbackTitle={photo.title}
                    className="transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-950/75 text-white text-xs font-medium opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity">
                    <Maximize2 className="w-3.5 h-3.5" />
                    Expand
                  </span>
                </button>
                <div className="p-5 sm:p-6 space-y-1.5">
                  <div className="text-xs text-slate-500">{photo.area}</div>
                  <h3 className="text-lg font-bold text-slate-900">{photo.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{photo.caption}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200">
            <p className="text-sm text-slate-600">
              Want to schedule an in-person consultation at our Lucknow office?
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer whitespace-nowrap"
            >
              Book an Office Visit
            </button>
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxIndex(null);
          }}
        >
          <div className="relative w-full max-w-5xl bg-slate-900 border border-slate-700 rounded-lg overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-300 flex items-center gap-2 min-w-0">
                <span className="font-mono text-slate-400 tabular-nums">
                  0{lightboxIndex + 1} / 0{OFFICE_GALLERY.length}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-white truncate">{activePhoto.title}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photograph viewer"
                className="p-1.5 text-slate-400 hover:text-white rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[72vh]">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />

              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + OFFICE_GALLERY.length) % OFFICE_GALLERY.length
                  )
                }
                aria-label="Previous photograph"
                className="absolute left-3 p-2.5 rounded-full bg-slate-950/75 text-white hover:bg-slate-950 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % OFFICE_GALLERY.length)}
                aria-label="Next photograph"
                className="absolute right-3 p-2.5 rounded-full bg-slate-950/75 text-white hover:bg-slate-950 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-800 text-xs sm:text-sm text-slate-300">
              {activePhoto.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
