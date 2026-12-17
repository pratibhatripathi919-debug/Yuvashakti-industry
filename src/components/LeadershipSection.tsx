import React from 'react';
import { DIRECTORS, EXECUTION_STANDARDS } from '../data/company';

export const LeadershipSection: React.FC = () => {
  return (
    <section id="leadership" className="py-20 lg:py-24 bg-[#0B1C3D] text-slate-100">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-16">
        {/* Board of Directors */}
        <div className="space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-amber-300/90 tracking-[0.01em]">
              Board of Directors · Unlisted Public Limited Governance
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white text-balance">
              Leadership accountable for every structural and statutory commitment
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed tracking-[0.01em]">
              Yuvashakti Industry Limited is led by a three-member Board of Directors overseeing
              residential building construction, planned plotting, farmhouse developments, and
              institutional civil works across Uttar Pradesh.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {DIRECTORS.map((director, idx) => (
              <article
                key={director.name}
                className="p-7 bg-[#132852] border border-slate-700/80 rounded-lg flex flex-col justify-between gap-6"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-md bg-[#0B1C3D] border border-slate-700 flex items-center justify-center font-mono text-sm font-semibold text-amber-300"
                    >
                      {director.initials}
                    </div>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      0{idx + 1} / 03
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      {director.name}
                    </h3>
                    <p className="text-xs font-medium text-amber-300/90">{director.designation}</p>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed tracking-[0.01em]">
                    {director.focus}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-700/70 text-xs text-slate-400">
                  Yuvashakti Industry Limited · Lucknow
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Execution Principles */}
        <div className="pt-12 border-t border-slate-800 space-y-8">
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            How we approach every residential and public-sector mandate
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {EXECUTION_STANDARDS.map((item) => (
              <div key={item.number} className="space-y-2.5">
                <div className="text-base font-semibold text-white">
                  <span className="font-mono text-amber-300 mr-2 tabular-nums">{item.number}</span>
                  {item.title}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed tracking-[0.01em]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
