import React from 'react';
import { ArrowRight } from 'lucide-react';
import { LeadershipSection } from '../components/LeadershipSection';
import { PageHeader } from '../components/PageHeader';
import { ResilientImage } from '../components/ResilientImage';
import { COMPANY_INFO, RoutePath } from '../data/company';

interface AboutPageProps {
  onNavigate: (path: RoutePath) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        crumb="About Us"
        kicker={`${COMPANY_INFO.tagline} · Incorporated ${COMPANY_INFO.incorporationDate}`}
        title="An unlisted Public Limited company built on clear titles, civil discipline, and local accountability"
        description="Headquartered in Lucknow, Uttar Pradesh, Yuvashakti Industry Limited operates across residential building construction, planned plotting, farmhouse developments, and government construction works."
        onNavigate={onNavigate}
      />

      {/* Corporate Identity & Story */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-5">
              <span className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border border-slate-200 shadow-sm shrink-0 bg-[#0B1F4D]">
                <img
                  src={COMPANY_INFO.logoImage}
                  alt={`${COMPANY_INFO.legalName} official emblem`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[1.24]"
                />
              </span>
              <div>
                <div className="text-xl font-bold text-slate-900">{COMPANY_INFO.legalName}</div>
                <div className="text-sm font-medium text-slate-500 mt-0.5">
                  {COMPANY_INFO.tagline} · {COMPANY_INFO.roc}
                </div>
              </div>
            </div>

            <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              <p>
                Incorporated on <strong className="text-slate-900">{COMPANY_INFO.incorporationDate}</strong>{' '}
                in Lucknow, Uttar Pradesh, {COMPANY_INFO.legalName} is an active, unlisted public
                non-government company structured to deliver long-term confidence across private real
                estate and institutional infrastructure.
              </p>
              <p>
                Our primary operating sector is the <strong className="text-slate-900">construction of buildings</strong>,
                extending across multi-storey residential apartments, master-planned residential
                plotting, gated farmhouse estates, and government civil construction works.
              </p>
              <p>
                Operating from our Registered Office at{' '}
                <strong className="text-slate-900">{COMPANY_INFO.registeredAddress}</strong> and our
                GST-registered Principal Place of Business in{' '}
                <strong className="text-slate-900">{COMPANY_INFO.principalPlaceOfBusiness}</strong>,
                our full-time team supports homebuyers, landowners, and institutional stakeholders
                directly on the ground.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('/offices')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore Our Lucknow Offices
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/compliance')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 hover:text-[#0E3A7A] cursor-pointer whitespace-nowrap"
              >
                View Corporate Registry
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/5]">
              <ResilientImage
                src={COMPANY_INFO.hqExteriorImage}
                alt="Yuvashakti Industry Limited corporate building exterior in Lucknow"
                fallbackTitle={COMPANY_INFO.legalName}
                fallbackSubtitle="Corporate Headquarters · Lucknow"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full Board of Directors & Execution Principles */}
      <LeadershipSection />
    </div>
  );
};
