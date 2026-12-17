export type RoutePath =
  | '/'
  | '/about'
  | '/projects'
  | '/3d-tour'
  | '/offices'
  | '/careers'
  | '/compliance'
  | '/contact'
  | '/admin';

export type SectorCategory = 'all' | 'apartments' | 'plotting' | 'farmhouses' | 'government';

export interface BusinessVertical {
  id: Exclude<SectorCategory, 'all'>;
  number: string;
  title: string;
  shortLabel: string;
  locationScope: string;
  summary: string;
  deliverables: string[];
  image: string;
  imageAlt: string;
  wide?: boolean;
}

export interface DirectorProfile {
  name: string;
  designation: string;
  initials: string;
  focus: string;
}

export interface StatutoryEntry {
  label: string;
  value: string;
  note?: string;
  copyable?: boolean;
  mono?: boolean;
}

export interface OfficePhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  area: string;
}

export const COMPANY_INFO = {
  legalName: 'Yuvashakti Industry Limited',
  shortWordmark: 'Yuvashakti Industry Ltd.',
  tagline: 'Ideas to Realty',
  incorporationDate: 'September 14, 2025',
  gstRegistrationDate: 'September 30, 2025',
  cin: 'U41001UP2025PLC232765',
  registrationNumber: '232765',
  roc: 'RoC Kanpur / Uttar Pradesh I',
  companyType: 'Public Limited Company (Unlisted, Non-Government)',
  gstin: '09AACCY0837C1ZH',
  registeredAddress: 'D-53 Vibhuti Khand, Gomtinagar, Lucknow, Uttar Pradesh – 226010',
  principalPlaceOfBusiness: 'Mansarovar, Lucknow, Uttar Pradesh',
  primarySector: 'Construction of Buildings',
  logoImage: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM__1__443fbfc3.jpeg',
  hqExteriorImage: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM_9a068ad5.jpeg',
  heroImage: '/src/assets/images/yuvashakti_hero_apartments_1796729618119.jpg',
  heroImageAlt:
    'Contemporary multi-storey residential apartment development with landscaped entrance avenue in Lucknow, Uttar Pradesh',
};

export const OFFICE_GALLERY: OfficePhoto[] = [
  {
    id: 'hq-building',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM_9a068ad5.jpeg',
    title: 'Corporate Headquarters Exterior',
    caption:
      'Yuvashakti Industry Limited office building in Lucknow displaying the official "Ideas to Realty" corporate signage.',
    area: 'Corporate Building',
  },
  {
    id: 'operations-floor',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM__5__5e856da6.jpeg',
    title: 'Main Operations & Sales Floor',
    caption:
      'Open-plan corporate floor housing our residential sales advisors, project coordination desks, and client operations team.',
    area: 'Operations Wing',
  },
  {
    id: 'advisory-wing',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM__4__ba8f848a.jpeg',
    title: 'Client Relations & Project Desk',
    caption:
      'Dedicated advisory workstations managing site-visit scheduling, documentation support, and buyer coordination.',
    area: 'Client Advisory',
  },
  {
    id: 'telesales-support',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM__2__68110595.jpeg',
    title: 'Customer Support & Enquiry Center',
    caption:
      'Dedicated team handling property enquiries across residential apartments, plotting townships, and farmhouse parcels.',
    area: 'Enquiry Center',
  },
  {
    id: 'admin-compliance',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-08_at_4.39.12_PM__3__f1967b3e.jpeg',
    title: 'Administration & Statutory Notice Desk',
    caption:
      'Back-office administration, documentation printing, and workplace governance notice board.',
    area: 'Administration',
  },
];

export const KEY_FACTS_STRIP = [
  {
    value: 'Public Ltd.',
    label: 'Corporate Structure',
    context: 'Unlisted, Non-Government · RoC Kanpur',
  },
  {
    value: '4 Divisions',
    label: 'Operating Verticals',
    context: 'Apartments, Plotting, Farmhouses & Govt. Works',
  },
  {
    value: 'Sept 2025',
    label: 'Incorporated & GST Active',
    context: 'CIN & GSTIN registered in Uttar Pradesh',
  },
  {
    value: 'Lucknow',
    label: 'Dual Office Presence',
    context: 'Vibhuti Khand, Gomtinagar & Mansarovar',
  },
];

export const BUSINESS_VERTICALS: BusinessVertical[] = [
  {
    id: 'apartments',
    number: '01.',
    title: 'Building Construction & Residential Apartments',
    shortLabel: 'Apartments',
    locationScope: 'Lucknow Urban & Growth Corridors',
    summary:
      'End-to-end civil construction of multi-storey residential apartments and mixed-use buildings engineered for structural durability, natural ventilation, and transparent handover timelines.',
    deliverables: [
      'Reinforced concrete (RCC) structural engineering and seismic-compliant design',
      'Modern multi-unit floor plans with dedicated parking and landscaped setbacks',
      'Stage-wise quality inspection from foundation excavation through finishing',
    ],
    image: '/src/assets/images/yuvashakti_hero_apartments_1796729618119.jpg',
    imageAlt:
      'Modern residential apartment blocks with concrete facade and palm-lined driveway in Lucknow',
    wide: true,
  },
  {
    id: 'plotting',
    number: '02.',
    title: 'Planned Residential Plotting',
    shortLabel: 'Plotting',
    locationScope: 'Lucknow Peripheral & Highway Belts',
    summary:
      'Master-planned residential land developments featuring clearly demarcated plots, wide paved internal roads, storm-water drainage, and ready utility corridors.',
    deliverables: [
      'Clear title documentation and structured layout demarcation',
      'Concrete internal roads, perimeter boundary walls, and avenue lighting',
      'Dedicated green parks and organized residential block planning',
    ],
    image: '/src/assets/images/yuvashakti_plotting_township_1796729617539.jpg',
    imageAlt:
      'Aerial view of planned residential plotting layout with paved concrete roads and central green park in Uttar Pradesh',
  },
  {
    id: 'farmhouses',
    number: '03.',
    title: 'Private Farmhouse Estates',
    shortLabel: 'Farmhouses',
    locationScope: 'Greenfield Corridors around Lucknow',
    summary:
      'Low-density gated farmhouse parcels and turnkey villa construction combining quiet orchard landscapes with dependable road connectivity and modern site utilities.',
    deliverables: [
      'Expansive greenfield parcels suited for weekend retreats and family estates',
      'Architectural pavilion and boundary construction using stone, concrete, and timber',
      'Borewell water infrastructure, power lines, and tree-lined approach roads',
    ],
    image: '/src/assets/images/yuvashakti_farmhouse_estate_1796729618042.jpg',
    imageAlt:
      'Modern architectural farmhouse surrounded by mature mango orchards, stone paths, and landscaped lawns',
  },
  {
    id: 'government',
    number: '04.',
    title: 'Government & Institutional Construction Works',
    shortLabel: 'Government Works',
    locationScope: 'Uttar Pradesh Public Infrastructure',
    summary:
      'Disciplined civil contracting and structural execution for public buildings, institutional campuses, and civic works delivered in strict alignment with technical specifications and statutory norms.',
    deliverables: [
      'Compliance-ready execution with full GST, RoC, and statutory documentation',
      'Institutional buildings, civic halls, boundary infrastructure, and site works',
      'Structured material testing, site safety protocols, and milestone reporting',
    ],
    image: '/src/assets/images/yuvashakti_govt_infrastructure_1796729620229.jpg',
    imageAlt:
      'Large-scale reinforced concrete institutional construction site with tower crane and engineering crew',
    wide: true,
  },
];

export const EXECUTION_STANDARDS = [
  {
    number: '01.',
    title: 'Statutory & Title Clarity',
    detail:
      'As an unlisted Public Limited company registered with RoC Kanpur, every residential plot, apartment unit, and institutional contract is backed by verifiable corporate records and GST compliance.',
  },
  {
    number: '02.',
    title: 'Engineering-Led Site Execution',
    detail:
      'Projects follow disciplined RCC structural standards, material grade verification, and clear milestone scheduling across both private developments and government civil works.',
  },
  {
    number: '03.',
    title: 'Dedicated Lucknow Operations',
    detail:
      'With an active operations office, Registered Office in Vibhuti Khand, Gomtinagar, and Principal Place of Business in Mansarovar, clients and inspection teams have direct local support.',
  },
];

export const DIRECTORS: DirectorProfile[] = [
  {
    name: 'Ravi Singh',
    designation: 'Director',
    initials: 'RS',
    focus:
      'Corporate strategy, residential development oversight, and stakeholder partnerships across Uttar Pradesh.',
  },
  {
    name: 'Gyan Prakash Singh',
    designation: 'Director',
    initials: 'GPS',
    focus:
      'Project execution governance, civil engineering standards, and institutional construction operations.',
  },
  {
    name: 'Manvendra Pratap Singh',
    designation: 'Director',
    initials: 'MPS',
    focus:
      'Land acquisition planning, plotting & farmhouse development, and regulatory compliance.',
  },
];

export const STATUTORY_REGISTRY: StatutoryEntry[] = [
  {
    label: 'Company Name',
    value: COMPANY_INFO.legalName,
  },
  {
    label: 'Corporate Identification Number (CIN)',
    value: COMPANY_INFO.cin,
    copyable: true,
    mono: true,
  },
  {
    label: 'Registration Number',
    value: COMPANY_INFO.registrationNumber,
    note: COMPANY_INFO.roc,
    mono: true,
  },
  {
    label: 'Company Classification',
    value: COMPANY_INFO.companyType,
  },
  {
    label: 'Date of Incorporation',
    value: COMPANY_INFO.incorporationDate,
    note: 'Active Status · Lucknow, Uttar Pradesh',
  },
  {
    label: 'GSTIN',
    value: COMPANY_INFO.gstin,
    note: `Registered ${COMPANY_INFO.gstRegistrationDate}`,
    copyable: true,
    mono: true,
  },
  {
    label: 'Primary Sector',
    value: 'Construction of Buildings (NIC 41001)',
    note: 'Buildings, Apartments, Plotting, Farmhouses & Government Works',
  },
];

export const INQUIRY_CATEGORIES = [
  'Residential Apartments',
  'Planned Plotting',
  'Farmhouse Estate',
  'Government / Institutional Works',
  'Vendor / Corporate Enquiry',
] as const;

export type InquiryCategory = (typeof INQUIRY_CATEGORIES)[number];
