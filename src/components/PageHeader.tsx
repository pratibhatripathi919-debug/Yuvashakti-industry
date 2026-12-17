import React from 'react';
import { ChevronRight } from 'lucide-react';
import { RoutePath } from '../data/company';

interface PageHeaderProps {
  crumb: string;
  kicker: string;
  title: string;
  description: string;
  onNavigate: (path: RoutePath) => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  crumb,
  kicker,
  title,
  description,
  onNavigate,
}) => {
  return (
    <section className="bg-[#0B1C3D] text-slate-100 py-14 lg:py-18 border-b border-slate-800">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span className="text-slate-200 font-medium">{crumb}</span>
        </nav>

        <div className="max-w-3xl space-y-3">
          <p className="text-xs font-medium text-amber-300/90 tracking-[0.02em]">{kicker}</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-[1.12] text-balance">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed tracking-[0.01em] max-w-2xl">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
};
