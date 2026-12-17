import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ComplianceSection } from '../components/ComplianceSection';
import { PageHeader } from '../components/PageHeader';
import { COMPANY_INFO, DIRECTORS, RoutePath } from '../data/company';

interface CompliancePageProps {
  onNavigate: (path: RoutePath) => void;
}

export const CompliancePage: React.FC<CompliancePageProps> = ({ onNavigate }) => {
  const [copiedSheet, setCopiedSheet] = useState(false);

  const factSheetText = `${COMPANY_INFO.legalName} ("${COMPANY_INFO.tagline}")
Company Type: ${COMPANY_INFO.companyType}
Date of Incorporation: ${COMPANY_INFO.incorporationDate}
CIN: ${COMPANY_INFO.cin}
Registration Number: ${COMPANY_INFO.registrationNumber} (${COMPANY_INFO.roc})
GSTIN: ${COMPANY_INFO.gstin} (Registered ${COMPANY_INFO.gstRegistrationDate})
Registered Address: ${COMPANY_INFO.registeredAddress}
Principal Place of Business (GST): ${COMPANY_INFO.principalPlaceOfBusiness}
Primary Sector: ${COMPANY_INFO.primarySector} (Apartments, Plotting, Farmhouses, Government Construction Works)
Board of Directors: ${DIRECTORS.map((d) => `${d.name} (${d.designation})`).join(', ')}`;

  const handleCopyFactSheet = async () => {
    try {
      await navigator.clipboard.writeText(factSheetText);
      setCopiedSheet(true);
      window.setTimeout(() => setCopiedSheet(false), 2000);
    } catch {
      setCopiedSheet(false);
    }
  };

  return (
    <div>
      <PageHeader
        crumb="Corporate Compliance"
        kicker={`CIN: ${COMPANY_INFO.cin} · GSTIN: ${COMPANY_INFO.gstin}`}
        title="Statutory registry, corporate disclosures, and Lucknow office addresses"
        description="Published corporate registration details for verification by homebuyers, financial institutions, land partners, and government tendering authorities."
        onNavigate={onNavigate}
      />

      <ComplianceSection />

      {/* Copyable Corporate Fact Sheet Strip */}
      <section className="py-12 bg-[#F7F8FA] border-t border-slate-200">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">
              Need our complete KYC & corporate credentials for vendor onboarding or banking?
            </h2>
            <p className="text-sm text-slate-600">
              Copy the verified text summary containing our CIN, RoC Kanpur registration, GSTIN,
              registered addresses, and Board of Directors.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyFactSheet}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedSheet ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                Fact Sheet Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Corporate Fact Sheet
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};
