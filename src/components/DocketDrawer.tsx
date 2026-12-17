import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Loader2, MessageSquareShare, X } from 'lucide-react';
import { COMPANY_INFO, INQUIRY_CATEGORIES, InquiryCategory } from '../data/company';
import { Language, UI_COPY } from '../data/translations';
import { createInquiry, DynamicSiteConfig } from '../services/firestoreService';

interface DocketDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  siteConfig: DynamicSiteConfig;
  initialCategory?: InquiryCategory;
  initialProjectTitle?: string;
  initialMessage?: string;
}

interface SavedDocket {
  refId: string;
  name: string;
  phone: string;
  category: InquiryCategory;
  projectTitle: string;
  location: string;
  message: string;
  timestamp: string;
}

export const DocketDrawer: React.FC<DocketDrawerProps> = ({
  open,
  onClose,
  lang,
  siteConfig,
  initialCategory = 'Residential Apartments',
  initialProjectTitle = '',
  initialMessage = '',
}) => {
  const [category, setCategory] = useState<InquiryCategory>(initialCategory);
  const [projectTitle, setProjectTitle] = useState(initialProjectTitle);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState(initialMessage);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState<SavedDocket | null>(null);
  const [copiedSlip, setCopiedSlip] = useState(false);

  const copy = UI_COPY[lang];

  useEffect(() => {
    if (open) {
      setCategory(initialCategory);
      setProjectTitle(initialProjectTitle);
      if (initialMessage) setMessage(initialMessage);
      setError('');
    }
  }, [open, initialCategory, initialProjectTitle, initialMessage]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s\-+()]/g, '');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (message.trim().length < 6) {
      setError('Please add a brief note about your plot, apartment, or site-visit preference.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const result = await createInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        location: location.trim() || 'Lucknow',
        category,
        projectTitle: projectTitle.trim(),
        message: message.trim(),
      });

      setSaved({
        refId: result.refId,
        name: name.trim(),
        phone: phone.trim(),
        category,
        projectTitle: projectTitle.trim(),
        location: location.trim() || 'Lucknow',
        message: message.trim(),
        timestamp: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
      });
      setName('');
      setPhone('');
      setEmail('');
      setLocation('');
      setMessage('');
    } catch {
      setError('Unable to save your docket right now. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  const slipText = saved
    ? `YUVASHAKTI INDUSTRY LIMITED — OFFICIAL ENQUIRY DOCKET
Ref ID: ${saved.refId}
Date: ${saved.timestamp}
Applicant: ${saved.name} (${saved.phone})
Category: ${saved.category}${saved.projectTitle ? `\nProject: ${saved.projectTitle}` : ''}
Preferred Area: ${saved.location}
Note: ${saved.message}
CIN: ${COMPANY_INFO.cin} | Lucknow HQ`
    : '';

  const whatsappDigits = siteConfig.whatsappNumber.replace(/[^0-9]/g, '') || '919839000000';
  const whatsappUrl = saved
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(slipText)}`
    : '#';

  const handleCopySlip = async () => {
    try {
      await navigator.clipboard.writeText(slipText);
      setCopiedSlip(true);
      window.setTimeout(() => setCopiedSlip(false), 2000);
    } catch {
      setCopiedSlip(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Site visit and mandate docket"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white h-full overflow-y-auto shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-[#0B1C3D] text-white flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-amber-300">
              {COMPANY_INFO.legalName} · CRM Desk
            </div>
            <h2 className="text-lg font-bold tracking-tight">{copy.docketTitle}</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{copy.docketSub}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close docket drawer"
            className="p-1.5 text-slate-300 hover:text-white rounded cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 flex-1">
          {saved ? (
            <div className="space-y-6">
              <div className="flex items-center gap-2.5 text-emerald-700">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Docket Saved to Lucknow CRM</h3>
                  <p className="text-xs text-slate-600">
                    Reference <span className="font-mono font-semibold">{saved.refId}</span> is now
                    logged for our advisory desk.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-md font-mono text-xs text-slate-700 whitespace-pre-wrap leading-relaxed tabular-nums">
                {slipText}
              </div>

              <div className="space-y-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors"
                >
                  <MessageSquareShare className="w-4 h-4" />
                  Send Reference Docket on WhatsApp
                </a>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleCopySlip}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-md cursor-pointer"
                  >
                    {copiedSlip ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        Copied Slip
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Slip Text
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaved(null)}
                    className="px-4 py-2.5 text-xs font-semibold text-[#0E3A7A] bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    New Docket
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Enquiry Vertical
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {INQUIRY_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                        category === cat
                          ? 'bg-[#0E3A7A] text-white border-[#0E3A7A]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {projectTitle && (
                <div className="p-3 bg-[#F6F8FB] border border-slate-200 rounded-md text-xs">
                  <span className="text-slate-500">Selected Project: </span>
                  <strong className="text-slate-900">{projectTitle}</strong>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label htmlFor="docket-name" className="block text-xs font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    id="docket-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Amit Tiwari"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="docket-phone"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="docket-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label
                    htmlFor="docket-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Email (Optional)
                  </label>
                  <input
                    id="docket-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="docket-location"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Preferred Corridor
                  </label>
                  <input
                    id="docket-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Gomtinagar, Sultanpur Rd..."
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="docket-msg" className="block text-xs font-medium text-slate-700">
                  Site Visit Date / Requirement *
                </label>
                <textarea
                  id="docket-msg"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share preferred site visit date, plot/apartment size, or tender details..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Reference Docket...
                  </>
                ) : (
                  'Generate Reference Docket & Save'
                )}
              </button>

              <p className="text-[11px] text-slate-500 text-center">
                Office Hours: {siteConfig.officeHours} · {siteConfig.displayPhone}
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
