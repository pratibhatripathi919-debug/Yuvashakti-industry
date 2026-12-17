import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MessageSquareShare } from 'lucide-react';
import { COMPANY_INFO, INQUIRY_CATEGORIES, InquiryCategory } from '../data/company';
import { createInquiry, DynamicSiteConfig } from '../services/firestoreService';

interface ContactSectionProps {
  selectedCategory: InquiryCategory;
  onCategoryChange: (category: InquiryCategory) => void;
  siteConfig: DynamicSiteConfig;
}

interface SubmittedRecord {
  refId: string;
  name: string;
  category: InquiryCategory;
  phone: string;
  location: string;
  message: string;
  timestamp: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  selectedCategory,
  onCategoryChange,
  siteConfig,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedRecord | null>(null);

  useEffect(() => {
    setError('');
  }, [selectedCategory]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanedPhone = phone.replace(/[\s\-+()]/g, '');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number so our team can reach you.');
      return;
    }
    if (email.trim() && !emailPattern.test(email.trim())) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (message.trim().length < 8) {
      setError(
        'Please share brief details about your requirement (plot, apartment, farmhouse, or tender).'
      );
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const saved = await createInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        location: location.trim() || 'Lucknow',
        category: selectedCategory,
        projectTitle: '',
        message: message.trim(),
      });

      setSubmitted({
        refId: saved.refId,
        name: name.trim(),
        category: selectedCategory,
        phone: phone.trim(),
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
      setError('We could not save your enquiry right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDigits = siteConfig.whatsappNumber.replace(/[^0-9]/g, '') || '919839000000';
  const whatsappHref = submitted
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `YUVASHAKTI INDUSTRY LIMITED ENQUIRY\nRef: ${submitted.refId}\nName: ${submitted.name} (${submitted.phone})\nVertical: ${submitted.category}\nArea: ${submitted.location}\nDetails: ${submitted.message}`
      )}`
    : '#';

  return (
    <section id="contact" className="py-16 lg:py-22 bg-[#F6F8FB] border-t border-slate-200">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Guidance Column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-slate-500">
              Site Visits, Project Enquiries & Institutional Tenders
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Speak directly with our Lucknow office
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Every submission is logged directly into our Lucknow corporate CRM with an official
              reference number for follow-up by our sales or civil contracting desk.
            </p>
          </div>

          <div className="pt-6 border-t border-slate-200 space-y-4 text-sm">
            <div>
              <div className="text-xs font-semibold text-slate-500">Registered Office</div>
              <div className="text-slate-900 mt-0.5 leading-relaxed">
                {COMPANY_INFO.registeredAddress}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">Principal Business Location</div>
              <div className="text-slate-900 mt-0.5">{COMPANY_INFO.principalPlaceOfBusiness}</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <div className="text-xs font-semibold text-slate-500">Advisory Desk</div>
                <div className="text-slate-900 font-mono text-xs mt-0.5">
                  {siteConfig.displayPhone}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Official Email</div>
                <div className="text-slate-900 text-xs mt-0.5 break-all">
                  {siteConfig.contactEmail}
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-500">{siteConfig.officeHours}</div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-500 pt-2 border-t border-slate-200">
              <span>CIN: {COMPANY_INFO.cin}</span>
              <span aria-hidden="true">·</span>
              <span>GSTIN: {COMPANY_INFO.gstin}</span>
            </div>
          </div>
        </div>

        {/* Right Validated Firestore Consultation Form */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
          {submitted ? (
            <div className="py-6 space-y-5" role="status">
              <div className="flex items-center gap-2.5 text-emerald-700">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <h3 className="text-xl font-bold text-slate-900">Enquiry Saved to CRM</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Thank you, <span className="font-semibold text-slate-900">{submitted.name}</span>.
                Your enquiry for{' '}
                <span className="font-semibold text-slate-900">{submitted.category}</span> has been
                permanently logged for follow-up at{' '}
                <span className="font-mono">{submitted.phone}</span>.
              </p>
              <div className="p-4 bg-[#F6F8FB] border border-slate-200 rounded-md text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>
                  Reference:{' '}
                  <strong className="font-mono text-slate-900 tabular-nums">
                    {submitted.refId}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{submitted.timestamp}</span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors"
                >
                  <MessageSquareShare className="w-4 h-4" />
                  Share Reference on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors cursor-pointer"
                >
                  Submit another enquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-slate-900">
                  Enquiry Vertical
                </span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Enquiry vertical">
                  {INQUIRY_CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => onCategoryChange(category)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="enquiry-name" className="block text-xs font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    id="enquiry-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Rajesh Verma"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-phone"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="enquiry-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm font-mono text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="enquiry-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="enquiry-location"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Preferred Locality / City
                  </label>
                  <input
                    id="enquiry-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Gomtinagar, Mansarovar, Lucknow"
                    className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="enquiry-message"
                  className="block text-xs font-medium text-slate-700"
                >
                  Requirement Details *
                </label>
                <textarea
                  id="enquiry-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share plot size preference, apartment configuration, farmhouse requirement, or institutional tender scope."
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {error}
                </p>
              )}

              <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] disabled:opacity-60 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving Enquiry...
                    </>
                  ) : (
                    'Request Consultation'
                  )}
                </button>
                <span className="text-xs text-slate-500">
                  Saved to Lucknow CRM with instant reference ID
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
