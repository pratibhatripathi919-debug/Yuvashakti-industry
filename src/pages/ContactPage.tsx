import React from 'react';
import { ContactSection } from '../components/ContactSection';
import { PageHeader } from '../components/PageHeader';
import { InquiryCategory, RoutePath } from '../data/company';
import { DynamicSiteConfig } from '../services/firestoreService';

interface ContactPageProps {
  selectedCategory: InquiryCategory;
  onCategoryChange: (category: InquiryCategory) => void;
  siteConfig: DynamicSiteConfig;
  onNavigate: (path: RoutePath) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  selectedCategory,
  onCategoryChange,
  siteConfig,
  onNavigate,
}) => {
  return (
    <div>
      <PageHeader
        crumb="Contact Us"
        kicker="Direct Enquiries · Gomtinagar & Mansarovar, Lucknow"
        title="Connect with Yuvashakti Industry Limited"
        description="Submit your requirement for residential apartments, planned plots, farmhouse estates, or institutional and government construction tenders."
        onNavigate={onNavigate}
      />

      <ContactSection
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
        siteConfig={siteConfig}
      />
    </div>
  );
};
