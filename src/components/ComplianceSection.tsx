import React, { useState } from 'react';
import { Check, Copy, MapPin } from 'lucide-react';
import { COMPANY_INFO, STATUTORY_REGISTRY } from '../data/company';

export const ComplianceSection: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <section id="compliance" className="py-20 lg:py-24 bg-white">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-medium text-slate-500">
            Corporate Transparency · RoC Kanpur & GST Registry
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
            Verified statutory credentials and Lucknow offices
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Public Limited accountability matters for homebuyers, landowners, banking partners, and
            government tendering authorities. All statutory identifiers are published below for direct
            verification.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Statutory Registry Table */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 bg-[#F6F8FB] border-b border-slate-200 flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-slate-900">Corporate Registry Details</h3>
              <span className="text-xs text-slate-500">Active Public Limited Entity</span>
            </div>

            <dl className="divide-y divide-slate-200">
              {STATUTORY_REGISTRY.map((entry) => {
                const copied = copiedKey === entry.label;
                return (
                  <div
                    key={entry.label}
                    className="px-6 py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                  >
                    <dt className="sm:col-span-5 text-xs font-medium text-slate-500">
                      {entry.label}
                    </dt>
                    <dd className="sm:col-span-7 space-y-0.5">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`text-sm font-semibold text-slate-900 break-all ${
                            entry.mono ? 'font-mono tabular-nums' : ''
                          }`}
                        >
                          {entry.value}
                        </span>
                        {entry.copyable && (
                          <button
                            type="button"
                            onClick={() => handleCopy(entry.label, entry.value)}
                            aria-label={`Copy ${entry.label}`}
                            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {copied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      {entry.note && <p className="text-xs text-slate-500">{entry.note}</p>}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {/* Office Locations */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-[#F6F8FB] border border-slate-200 rounded-lg space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <MapPin className="w-4 h-4 text-[#0E3A7A] shrink-0" />
                  Registered Corporate Office
                </div>
                <span className="text-xs text-slate-500">RoC Filing Address</span>
              </div>

              <p className="text-sm font-medium text-slate-900 leading-relaxed">
                {COMPANY_INFO.registeredAddress}
              </p>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                <span className="text-xs text-slate-500">Mon – Sat · 10:00 AM – 6:30 PM IST</span>
                <button
                  type="button"
                  onClick={() => handleCopy('reg-address', COMPANY_INFO.registeredAddress)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E3A7A] hover:text-[#075985] cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'reg-address' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Address
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-6 bg-[#F6F8FB] border border-slate-200 rounded-lg space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                  <MapPin className="w-4 h-4 text-[#0E3A7A] shrink-0" />
                  Principal Place of Business
                </div>
                <span className="text-xs text-slate-500">GST Operations</span>
              </div>

              <p className="text-sm font-medium text-slate-900 leading-relaxed">
                {COMPANY_INFO.principalPlaceOfBusiness}
              </p>

              <p className="text-xs text-slate-600 leading-relaxed">
                GSTIN <span className="font-mono text-slate-800">{COMPANY_INFO.gstin}</span>{' '}
                registered on {COMPANY_INFO.gstRegistrationDate} for building construction,
                development, and institutional contracting operations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
