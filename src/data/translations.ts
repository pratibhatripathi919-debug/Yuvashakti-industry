export type Language = 'en' | 'hi';

export interface HeroSlide {
  kickerEn: string;
  kickerHi: string;
  titleEn: string;
  titleHi: string;
  subEn: string;
  subHi: string;
  image: string;
  alt: string;
  ctaSector: 'apartments' | 'plotting' | 'farmhouses' | 'government';
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    kickerEn: 'Ideas to Realty · Public Limited Company · Lucknow',
    kickerHi: 'आइडियाज़ टू रियल्टी · पब्लिक लिमिटेड कंपनी · लखनऊ',
    titleEn: 'Building residential communities, planned estates, and public infrastructure in Lucknow',
    titleHi: 'लखनऊ में आधुनिक अपार्टमेंट्स, सुनियोजित प्लॉटिंग और सरकारी निर्माण कार्यों का विश्वसनीय नाम',
    subEn:
      'Yuvashakti Industry Limited delivers RCC residential apartments, master-planned plotting, private farmhouses, and institutional construction backed by RoC Kanpur governance.',
    subHi:
      'युवाशक्ति इंडस्ट्री लिमिटेड आरसीसी अपार्टमेंट्स, सुव्यवस्थित प्लॉटिंग, फार्महाउस और सरकारी निर्माण कार्यों को पूर्ण पारदर्शिता के साथ पूरा करता है।',
    image: '/src/assets/images/yuvashakti_hero_apartments_1796729618119.jpg',
    alt: 'Modern residential apartment complex in Lucknow',
    ctaSector: 'apartments',
  },
  {
    kickerEn: 'Planned Land Developments · Clear Title & Paved Infrastructure',
    kickerHi: 'सुनियोजित आवासीय प्लॉटिंग · स्पष्ट दस्तावेज़ और कंक्रीट सड़कें',
    titleEn: 'Master-planned residential plots and gated farmhouse enclaves across growth corridors',
    titleHi: 'लखनऊ के प्रमुख विकास कॉरिडोर में सुव्यवस्थित प्लॉट्स और निजी फार्महाउस एस्टेट्स',
    subEn:
      'Wide concrete avenues, landscaped green parks, boundary demarcation, and transparent registry documentation for families and long-term land investors.',
    subHi:
      'चौड़ी कंक्रीट सड़कें, हरे-भरे पार्क, स्पष्ट सीमांकन और पारदर्शी रजिस्ट्री दस्तावेजों के साथ सुरक्षित निवेश।',
    image: '/src/assets/images/yuvashakti_plotting_township_1796729617539.jpg',
    alt: 'Master-planned residential plotting township in Uttar Pradesh',
    ctaSector: 'plotting',
  },
  {
    kickerEn: 'CIN: U41001UP2025PLC232765 · GSTIN: 09AACCY0837C1ZH',
    kickerHi: 'CIN: U41001UP2025PLC232765 · GSTIN: 09AACCY0837C1ZH',
    titleEn: 'Disciplined civil execution for government and institutional construction works',
    titleHi: 'सरकारी एवं संस्थागत निर्माण परियोजनाओं के लिए अनुशासित सिविल इंजीनियरिंग निष्पादन',
    subEn:
      'Headquartered in Vibhuti Khand, Gomtinagar with active GST operations in Mansarovar, delivering milestone-tracked structural engineering across Uttar Pradesh.',
    subHi:
      'विभूति खंड, गोमतीनगर मुख्यालय और मानसरोवर व्यावसायिक केंद्र से उत्तर प्रदेश भर में गुणवत्तापूर्ण निर्माण निष्पादन।',
    image: '/src/assets/images/yuvashakti_govt_infrastructure_1796729620229.jpg',
    alt: 'Institutional civil engineering construction site',
    ctaSector: 'government',
  },
];

export const UI_COPY = {
  en: {
    navHome: 'Home',
    navProjects: 'Projects',
    navOffices: 'Offices',
    navCareers: 'Careers',
    navCompliance: 'Compliance',
    navContact: 'Contact Us',
    navAdmin: 'Admin Portal',
    heroCtaPrimary: 'Book Site Visit & Docket',
    heroCtaSecondary: 'Explore Live Projects',
    toolsTitle: 'Interactive Plot Area & Home EMI Calculator',
    toolsSub: 'Convert Uttar Pradesh land units (Sq. Ft., Sq. Yard / Gaj, Biswa, Acre) and estimate monthly EMI instantly.',
    liveProjectsTitle: 'Live Projects & Active Developments',
    liveProjectsSub: 'Managed in real time from our Lucknow headquarters. Click any project to inspect specifications or book a site visit.',
    viewAllProjects: 'Explore all projects',
    searchPlaceholder: 'Search projects, locations, or sectors...',
    docketTitle: 'Instant Mandate & Site Visit Docket',
    docketSub: 'Saved permanently to our Lucknow CRM and ready to share directly via WhatsApp.',
  },
  hi: {
    navHome: 'होम',
    navProjects: 'प्रोजेक्ट्स',
    navOffices: 'कार्यालय',
    navCareers: 'करियर',
    navCompliance: 'अनुपालन',
    navContact: 'संपर्क करें',
    navAdmin: 'एडमिन पोर्टल',
    heroCtaPrimary: 'साइट विजिट बुक करें',
    heroCtaSecondary: 'लाइव प्रोजेक्ट्स देखें',
    toolsTitle: 'प्लॉट एरिया और होम ईएमआई कैलकुलेटर',
    toolsSub: 'उत्तर प्रदेश की भूमि इकाइयों (वर्ग फुट, गज, बिस्वा, एकड़) को बदलें और मासिक ईएमआई की तुरंत गणना करें।',
    liveProjectsTitle: 'लाइव प्रोजेक्ट्स और सक्रिय विकास कार्य',
    liveProjectsSub: 'हमारे लखनऊ मुख्यालय से रियल-टाइम अपडेट। विवरण देखने या साइट विजिट बुक करने के लिए किसी भी प्रोजेक्ट पर क्लिक करें।',
    viewAllProjects: 'सभी प्रोजेक्ट्स देखें',
    searchPlaceholder: 'प्रोजेक्ट, लोकेशन या सेक्टर खोजें...',
    docketTitle: 'तत्काल साइट विजिट और पूछताछ डॉकेट',
    docketSub: 'हमारे लखनऊ CRM में सुरक्षित रूप से दर्ज और सीधे WhatsApp पर साझा करने हेतु तैयार।',
  },
} as const;
