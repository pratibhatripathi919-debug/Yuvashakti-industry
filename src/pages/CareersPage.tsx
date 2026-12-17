import React, { useState } from 'react';
import { Briefcase, CheckCircle2, Clock, Loader2, MapPin, Send } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RoutePath } from '../data/company';
import { createJobApplication, DynamicJob } from '../services/firestoreService';

interface CareersPageProps {
  jobs: DynamicJob[];
  onNavigate: (path: RoutePath) => void;
}

export const CareersPage: React.FC<CareersPageProps> = ({ jobs, onNavigate }) => {
  const openJobs = jobs.filter((j) => j.status === 'Open');
  const [selectedRole, setSelectedRole] = useState<string>(openJobs[0]?.title || 'General Application');
  const [applicantName, setApplicantName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s\-+()]/g, '');
    if (applicantName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanedPhone.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const id = await createJobApplication({
        applicantName: applicantName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        roleTitle: selectedRole || 'General Application',
        experienceYears: experienceYears.trim() || 'Fresher / Entry Level',
        note: note.trim(),
      });
      setSubmittedId(id);
      setApplicantName('');
      setPhone('');
      setEmail('');
      setExperienceYears('');
      setNote('');
    } catch {
      setError('Unable to submit your application right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        crumb="Careers"
        kicker="Join Our Team · Lucknow Headquarters & Project Sites"
        title="Build your career in civil engineering, real estate advisory, and public infrastructure"
        description="Explore current full-time and site-based opportunities at Yuvashakti Industry Limited. Applications go directly to our HR & operations leadership in Lucknow."
        onNavigate={onNavigate}
      />

      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Open Positions List */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">
                Active Openings · Updated Live from Admin Portal
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                Current opportunities ({openJobs.length})
              </h2>
            </div>

            {openJobs.length === 0 ? (
              <div className="p-8 bg-[#F8FAFC] border border-slate-200 rounded-lg text-sm text-slate-600">
                No specific positions are listed right now, but you may still submit a general
                application using the form on this page.
              </div>
            ) : (
              <div className="space-y-4">
                {openJobs.map((job) => {
                  const isSelected = selectedRole === job.title;
                  return (
                    <article
                      key={job.id}
                      className={`p-6 rounded-lg border transition-colors ${
                        isSelected
                          ? 'bg-[#F6F9FF] border-[#0E3A7A]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-x-2 text-xs font-medium text-slate-500">
                            <span className="text-[#0E3A7A] font-semibold">{job.department}</span>
                            <span aria-hidden="true">·</span>
                            <span>{job.employmentType}</span>
                          </div>
                          <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRole(job.title);
                            setSubmittedId(null);
                          }}
                          className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#0E3A7A] text-white'
                              : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                          }`}
                        >
                          {isSelected ? 'Selected Role' : 'Apply for Role'}
                        </button>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed mt-3">{job.summary}</p>

                      <div className="mt-4 pt-3 border-t border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          Experience: {job.experience}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          {job.employmentType}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Direct Application Form */}
          <div className="lg:col-span-5 bg-[#F8FAFC] border border-slate-200 rounded-lg p-6 sm:p-7 sticky top-24">
            {submittedId ? (
              <div className="py-6 space-y-4" role="status">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <h3 className="text-lg font-bold text-slate-900">Application Received</h3>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Your application for <strong className="text-slate-900">{selectedRole}</strong>{' '}
                  has been saved directly to our Lucknow HR portal. Shortlisted candidates will be
                  contacted for an in-person interview at Vibhuti Khand, Gomtinagar.
                </p>
                <div className="text-xs font-mono text-slate-500 bg-white p-3 border border-slate-200 rounded">
                  Application ID: {submittedId}
                </div>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-md cursor-pointer"
                >
                  Apply for another role
                </button>
              </div>
            ) : (
              <form onSubmit={handleApply} noValidate className="space-y-4">
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900">Submit Application</h3>
                  <p className="text-xs text-slate-600">
                    Applying for: <strong className="text-[#0E3A7A]">{selectedRole}</strong>
                  </p>
                </div>

                <div className="space-y-1">
                  <label htmlFor="app-role" className="block text-xs font-medium text-slate-700">
                    Position
                  </label>
                  <select
                    id="app-role"
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  >
                    {openJobs.map((j) => (
                      <option key={j.id} value={j.title}>
                        {j.title}
                      </option>
                    ))}
                    <option value="General Application">General Application</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="app-name" className="block text-xs font-medium text-slate-700">
                    Full Name *
                  </label>
                  <input
                    id="app-name"
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder="Saurabh Mishra"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label htmlFor="app-phone" className="block text-xs font-medium text-slate-700">
                      Phone Number *
                    </label>
                    <input
                      id="app-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="app-exp" className="block text-xs font-medium text-slate-700">
                      Experience
                    </label>
                    <input
                      id="app-exp"
                      type="text"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="e.g. 3 Years"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="app-email" className="block text-xs font-medium text-slate-700">
                    Email Address *
                  </label>
                  <input
                    id="app-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="candidate@email.com"
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="app-note" className="block text-xs font-medium text-slate-700">
                    Brief Experience & Qualifications
                  </label>
                  <textarea
                    id="app-note"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Mention past projects, civil qualifications, or real estate sales experience in Lucknow..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:border-[#0E3A7A]"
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
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0E3A7A] hover:bg-[#0B2D61] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting Application...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Application
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
