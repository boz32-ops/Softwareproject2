export type ServiceCategoryId =
  | 'emergency'
  | 'volunteer'
  | 'govt-office'
  | 'health'
  | 'pharmacy'
  | 'education'
  | 'tutor'
  | 'market'
  | 'trade'
  | 'transport'
  | 'agriculture'
  | 'hotel'
  | 'religious'
  | 'sports'
  | 'salon'
  | 'computer'
  | 'jobs'
  | 'others';

export interface ServiceCategoryTheme {
  cardBg: string;
  border: string;
  accentTopBottom: string;
  iconBg: string;
  iconText: string;
}

export interface UnionServiceCategory {
  id: ServiceCategoryId;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  highlightsBn: string[];
  highlightsEn: string[];
  quickLink?: {
    labelBn: string;
    labelEn: string;
    to: string;
  };
  theme: ServiceCategoryTheme;
}

const THEMES: Record<'rose' | 'emerald' | 'sky' | 'teal' | 'amber' | 'purple', ServiceCategoryTheme> = {
  rose: {
    cardBg: 'bg-gradient-to-b from-rose-50/70 via-white to-rose-50/40',
    border: 'border-rose-200/80 hover:border-rose-300',
    accentTopBottom: 'border-t-rose-500 border-b-rose-500',
    iconBg: 'bg-rose-100/90',
    iconText: 'text-rose-600',
  },
  emerald: {
    cardBg: 'bg-gradient-to-b from-emerald-50/70 via-white to-emerald-50/40',
    border: 'border-emerald-200/80 hover:border-emerald-300',
    accentTopBottom: 'border-t-emerald-600 border-b-emerald-600',
    iconBg: 'bg-emerald-100/90',
    iconText: 'text-emerald-700',
  },
  sky: {
    cardBg: 'bg-gradient-to-b from-sky-50/70 via-white to-sky-50/40',
    border: 'border-sky-200/80 hover:border-sky-300',
    accentTopBottom: 'border-t-sky-600 border-b-sky-600',
    iconBg: 'bg-sky-100/90',
    iconText: 'text-sky-600',
  },
  teal: {
    cardBg: 'bg-gradient-to-b from-teal-50/70 via-white to-teal-50/40',
    border: 'border-teal-200/80 hover:border-teal-300',
    accentTopBottom: 'border-t-teal-600 border-b-teal-600',
    iconBg: 'bg-teal-100/90',
    iconText: 'text-teal-700',
  },
  amber: {
    cardBg: 'bg-gradient-to-b from-amber-50/70 via-white to-amber-50/40',
    border: 'border-amber-200/80 hover:border-amber-300',
    accentTopBottom: 'border-t-amber-500 border-b-amber-500',
    iconBg: 'bg-amber-100/90',
    iconText: 'text-amber-600',
  },
  purple: {
    cardBg: 'bg-gradient-to-b from-purple-50/70 via-white to-purple-50/40',
    border: 'border-purple-200/80 hover:border-purple-300',
    accentTopBottom: 'border-t-purple-500 border-b-purple-500',
    iconBg: 'bg-purple-100/90',
    iconText: 'text-purple-600',
  },
};

export const UNION_SERVICE_CATEGORIES: UnionServiceCategory[] = [
  {
    id: 'emergency',
    titleBn: 'জরুরি সেবা',
    titleEn: 'Emergency Services',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'তাৎক্ষণিক নিরাপত্তা, ফায়ার সার্ভিস, থানা পুলিশ ও জাতীয় হেল্পলাইনসহ জরুরি সেবা যোগাযোগ।',
    descriptionEn:
      'Immediate emergency helplines including national emergency 999, fire service, police, and electricity helpline.',
    highlightsBn: ['জাতীয় জরুরি সেবা: 999', 'জাতীয় হেল্প সার্ভিস: 333', 'ফায়ার সার্ভিস: 102 | বিদ্যুৎ সেবা: 16999'],
    highlightsEn: ['National Emergency: 999', 'National Help Service: 333', 'Fire Service: 102 | Electricity: 16999'],
    quickLink: { labelBn: 'জননিরাপত্তা রিপোর্ট দেখুন', labelEn: 'View Safety Reports', to: '/explore?category=Public%20Safety' },
    theme: THEMES.rose,
  },
  {
    id: 'volunteer',
    titleBn: 'স্বেচ্ছাসেবী সংগঠন',
    titleEn: 'Volunteer Organizations',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা, গুনাইগাছ ও উলিপুর এলাকায় সামাজিক কল্যাণ, রক্তদান, দুর্যোগ সহায়তা ও মানবিক কাজে নিয়োজিত স্বেচ্ছাসেবী সংগঠনসমূহ।',
    descriptionEn:
      'Community volunteer groups active in Bozra, Gunaigach, and Ulipur for blood donation, relief, and civic welfare.',
    highlightsBn: ['রক্তদান ও জরুরি মানবিক সহায়তা সমন্বয়', 'দুর্যোগ ও শীতবস্ত্র বিতরণ কার্যক্রম', 'কমিউনিটি পরিচ্ছন্নতা ও সচেতনতা অভিযান'],
    highlightsEn: ['Blood donation & humanitarian support', 'Disaster relief & seasonal drives', 'Community cleanliness & awareness campaigns'],
    theme: THEMES.emerald,
  },
  {
    id: 'govt-office',
    titleBn: 'সরকারি অফিস',
    titleEn: 'Government Offices',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা ইউনিয়ন পরিষদ, ইউনিয়ন ডিজিটাল সেন্টার (UDC), ভূমি অফিস ও উলিপুর উপজেলা পর্যায়ের সরকারি সেবাকেন্দ্রসমূহ।',
    descriptionEn:
      'Bozra Union Parishad, Union Digital Center (UDC), Land Office, and Ulipur Upazila public service offices.',
    highlightsBn: ['জন্ম-মৃত্যু নিবন্ধন ও নাগরিক সনদ সেবা', 'উলিপুর উপজেলা প্রশাসন ও স্থানীয় দপ্তর', 'সরকারি সেবা সম্পর্কিত নাগরিক অভিযোগ দাখিল'],
    highlightsEn: ['Birth/death registration & citizen certificates', 'Ulipur Upazila administration & local offices', 'Submit civic issues for official resolution'],
    quickLink: { labelBn: 'সমস্যা রিপোর্ট করুন', labelEn: 'Report an Issue', to: '/report/new' },
    theme: THEMES.sky,
  },
  {
    id: 'health',
    titleBn: 'স্বাস্থ্য/ক্লিনিক',
    titleEn: 'Health & Clinics',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা ও উলিপুরের কমিউনিটি ক্লিনিক, ইউনিয়ন স্বাস্থ্য ও পরিবার কল্যাণ কেন্দ্র এবং উপজেলা স্বাস্থ্য কমপ্লেক্সের তথ্য।',
    descriptionEn:
      'Community clinics, Union Health & Family Welfare Centers, and Ulipur Upazila Health Complex information.',
    highlightsBn: ['মা ও শিশু স্বাস্থ্যসেবা ও টিকাদান', 'প্রাথমিক চিকিৎসা ও জরুরি পরামর্শ', 'স্থানীয় ক্লিনিক ও ডায়াগনস্টিক তথ্য যোগের সুবিধা'],
    highlightsEn: ['Maternal & child health and vaccination', 'Primary medical care and consultation', 'Directory for verified local clinic details'],
    theme: THEMES.teal,
  },
  {
    id: 'pharmacy',
    titleBn: 'ফার্মেসী ও ডাক্তার',
    titleEn: 'Pharmacy & Doctors',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা বাজার, গুনাইগাছ ও উলিপুর এলাকার নিবন্ধিত ফার্মেসী ও স্থানীয় চিকিৎসকদের চেম্বার ডিরেক্টরি।',
    descriptionEn:
      'Directory of licensed pharmacies and doctor chambers in Bozra Bazar, Gunaigach, and Ulipur.',
    highlightsBn: ['জরুরি ওষুধ প্রাপ্তির স্থানসমূহ', 'স্থানীয় চিকিৎসকদের পরামর্শ সময়সূচি', 'নাগরিকদের মাধ্যমে যাচাইকৃত তথ্য সংযোজন'],
    highlightsEn: ['Local medicine availability points', 'Doctor consultation schedules', 'Community-verified directory updates'],
    theme: THEMES.amber,
  },
  {
    id: 'education',
    titleBn: 'শিক্ষাপ্রতিষ্ঠান',
    titleEn: 'Educational Institutions',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা ও উলিপুর অঞ্চলের প্রাথমিক বিদ্যালয়, মাধ্যমিক বিদ্যালয়, মাদ্রাসা ও কলেজের তথ্য তালিকা।',
    descriptionEn:
      'Primary schools, high schools, madrasas, and colleges in Bozra and Ulipur.',
    highlightsBn: ['প্রাথমিক ও মাধ্যমিক শিক্ষাপ্রতিষ্ঠান', 'ফাজিল/দাখিল মাদ্রাসা ও কলেজ', 'শিক্ষাপ্রতিষ্ঠান সংলগ্ন রাস্তা/পরিবেশ সমস্যা রিপোর্ট'],
    highlightsEn: ['Primary & secondary schools', 'Madrasas & colleges', 'Report infrastructure issues near campuses'],
    theme: THEMES.purple,
  },
  {
    id: 'tutor',
    titleBn: 'টিউটর ও কোচিং',
    titleEn: 'Tutors & Coaching',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'এলাকার শিক্ষার্থীদের জন্য বিষয়ভিত্তিক গৃহশিক্ষক, একাডেমিক কোচিং ও আইসিটি প্রশিক্ষণ কেন্দ্রের তথ্য।',
    descriptionEn:
      'Subject-wise home tutors, academic coaching centers, and ICT training information for local students.',
    highlightsBn: ['বিজ্ঞান, গণিত ও ইংরেজি সহায়ক নির্দেশনা', 'কম্পিউটার ও দক্ষতা উন্নয়ন প্রশিক্ষণ', 'স্থানীয় শিক্ষক/কেন্দ্রের তথ্য যুক্ত করার সুযোগ'],
    highlightsEn: ['Science, math & English academic guidance', 'Computer & skill development training', 'Add verified local tutor/center listings'],
    theme: THEMES.rose,
  },
  {
    id: 'market',
    titleBn: 'হাট-বাজার',
    titleEn: 'Local Markets',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা বাজার, গুনাইগাছ ও উলিপুরের সাপ্তাহিক হাট-বাজারের সময়সূচি ও পরিচ্ছন্নতা-ব্যবস্থাপনা তথ্য।',
    descriptionEn:
      'Weekly haat schedules, bazaar locations, and market sanitation status in Bozra, Gunaigach, and Ulipur.',
    highlightsBn: ['বজরা বাজার ও পার্শ্ববর্তী স্থানীয় হাট', 'বাজারের বর্জ্য ও ড্রেনেজ সমস্যা সরাসরি রিপোর্ট', 'কৃষিপণ্য ও নিত্যপ্রয়োজনীয় পণ্যের বাজার কেন্দ্র'],
    highlightsEn: ['Bozra Bazar & neighboring weekly haats', 'Report bazaar waste or drainage issues directly', 'Hub for fresh produce & daily necessities'],
    quickLink: { labelBn: 'পরিচ্ছন্নতা সমস্যা দেখুন', labelEn: 'View Garbage Reports', to: '/explore?category=Garbage' },
    theme: THEMES.emerald,
  },
  {
    id: 'trade',
    titleBn: 'ক্রয়-বিক্রয়',
    titleEn: 'Buy & Sell',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'স্থানীয় দোকান, ব্যবসা প্রতিষ্ঠান, হার্ডওয়্যার, ইলেকট্রনিক্স ও প্রয়োজনীয় পণ্য ক্রয়-বিক্রয়ের তথ্য।',
    descriptionEn:
      'Local shops, hardware stores, electronics, and neighborhood buy-and-sell listings.',
    highlightsBn: ['স্থানীয় ক্ষুদ্র ও মাঝারি ব্যবসা পরিচিতি', 'কৃষি ও গৃহস্থালি সামগ্রী প্রাপ্তির স্থান', 'যাচাইকৃত দোকান ও সেবার বিবরণ যুক্ত করুন'],
    highlightsEn: ['Local small & medium business listings', 'Agricultural & household supply stores', 'Submit verified shop listings'],
    theme: THEMES.sky,
  },
  {
    id: 'transport',
    titleBn: 'যোগাযোগ ও পরিবহন',
    titleEn: 'Transport & Transit',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা-উলিপুর-কুড়িগ্রাম রুট, অটো/সিএনজি স্ট্যান্ড, নৌ-ঘাট ও সড়কের বর্তমান অবস্থা সম্পর্কিত তথ্য।',
    descriptionEn:
      'Bozra-Ulipur-Kurigram transit routes, auto/CNG stands, boat ghats, and live road condition updates.',
    highlightsBn: ['উলিপুর ও কুড়িগ্রাম সদর সংযোগ যাতায়াত', 'বজরা বাজার ঘাট ও গ্রামীণ সড়ক নেটওয়ার্ক', 'সড়ক ক্ষতি বা ভাঙনের রিপোর্ট মানচিত্রে দেখুন'],
    highlightsEn: ['Connections to Ulipur & Kurigram town', 'Bozra Bazar Ghat & rural road network', 'Track road damage reports on the map'],
    quickLink: { labelBn: 'সড়ক সমস্যা মানচিত্রে দেখুন', labelEn: 'View Road Issues on Map', to: '/explore?category=Road%20Damage' },
    theme: THEMES.teal,
  },
  {
    id: 'agriculture',
    titleBn: 'কৃষি ও কৃষিসেবা',
    titleEn: 'Agriculture Services',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'স্থানীয় কৃষকদের জন্য বীজ, সার, সেচ ব্যবস্থা, উপ-সহকারী কৃষি কর্মকর্তার পরামর্শ ও মৎস্য/প্রাণিসম্পদ তথ্য।',
    descriptionEn:
      'Seeds, fertilizers, irrigation info, agricultural officer guidance, and livestock/fisheries support for farmers.',
    highlightsBn: ['উপজেলা কৃষি ও প্রাণিসম্পদ অফিস সহায়তা', 'সেচ, নিকাশী ও জলাবদ্ধতা সংক্রান্ত তথ্য', 'স্থানীয় কৃষি উপকরণ কেন্দ্রের ডিরেক্টরি'],
    highlightsEn: ['Upazila agriculture & livestock office support', 'Irrigation & drainage status tracking', 'Local agro-supply centers directory'],
    quickLink: { labelBn: 'জলাবদ্ধতা ও ড্রেনেজ দেখুন', labelEn: 'View Drainage Reports', to: '/explore?category=Drainage' },
    theme: THEMES.amber,
  },
  {
    id: 'hotel',
    titleBn: 'হোটেল/রেস্তোরা',
    titleEn: 'Hotels & Restaurants',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা বাজার, উলিপুর ও আশেপাশের এলাকার স্থানীয় হোটেল, রেস্তোরাঁ ও খাবার প্রতিষ্ঠানের তথ্য।',
    descriptionEn:
      'Local eateries, tea stalls, and restaurants around Bozra Bazar and Ulipur.',
    highlightsBn: ['বাজারকেন্দ্রিক স্থানীয় খাবার হোটেল', 'অনুষ্ঠান ও সামাজিক আয়োজনের ক্যাটারিং তথ্য', 'নাগরিকদের মাধ্যমে নতুন তথ্য সংযোজন'],
    highlightsEn: ['Local market restaurants & eateries', 'Catering info for community events', 'Community-contributed business entries'],
    theme: THEMES.purple,
  },
  {
    id: 'religious',
    titleBn: 'ধর্মীয় ও সামাজিক প্রতিষ্ঠান',
    titleEn: 'Religious & Social Institutions',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা ইউনিয়নের মসজিদ, ঈদগাহ, মন্দির, কবরস্থান, শ্মশান এবং স্থানীয় সামাজিক ক্লাবসমূহের তথ্য।',
    descriptionEn:
      'Mosques, Eidgahs, temples, graveyards, and local social welfare clubs across Bozra Union.',
    highlightsBn: ['স্থানীয় মসজিদ, মাদ্রাসা ও উপাসনালয়', 'ঈদগাহ ও সামাজিক কল্যাণ কেন্দ্র', 'ধর্মীয় স্থাপনা সংলগ্ন আলোকবাতি ও সংস্কার তথ্য'],
    highlightsEn: ['Local mosques, madrasas & places of worship', 'Eidgahs & social welfare centers', 'Streetlight & facility tracking nearby'],
    theme: THEMES.rose,
  },
  {
    id: 'sports',
    titleBn: 'খেলাধুলা',
    titleEn: 'Sports & Youth',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'স্থানীয় খেলার মাঠ, যুব ক্রীড়া সংঘ এবং ফুটবল, ক্রিকেট ও গ্রামীণ ক্রীড়া আয়োজনের তথ্য।',
    descriptionEn:
      'Local playgrounds, youth sports clubs, and community football/cricket activities.',
    highlightsBn: ['স্থানীয় বিদ্যালয় ও ইউনিয়নের খেলার মাঠ', 'তরুণদের ক্রীড়া ক্লাব ও টুর্নামেন্ট', 'খেলার মাঠ ও জনসুবিধা সংরক্ষণের দাবি জানান'],
    highlightsEn: ['School & community playgrounds', 'Youth sports clubs & tournaments', 'Report playground maintenance needs'],
    quickLink: { labelBn: 'জনসুবিধা রিপোর্ট দেখুন', labelEn: 'View Public Facilities', to: '/explore?category=Public%20Facilities' },
    theme: THEMES.emerald,
  },
  {
    id: 'salon',
    titleBn: 'সেলুন',
    titleEn: 'Salons',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা বাজার ও স্থানীয় হাট-বাজারে অবস্থিত সেলুন ও গ্রুমিং সেবাকেন্দ্রগুলোর অবস্থান ও যোগাযোগ।',
    descriptionEn:
      'Barbershops and grooming services located in Bozra Bazar and local market areas.',
    highlightsBn: ['বজরা বাজার ও আশেপাশের সেবাকেন্দ্র', 'দোকানের অবস্থান ও সময়সূচি', 'স্থানীয় ব্যবসার তথ্য যুক্ত করার সুযোগ'],
    highlightsEn: ['Shops in Bozra Bazar & nearby hats', 'Locations & opening hours', 'Add verified local shop details'],
    theme: THEMES.sky,
  },
  {
    id: 'computer',
    titleBn: 'কম্পিউটার/কম্পোজ',
    titleEn: 'Computer & Compose',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'অনলাইন আবেদন, বাংলা-ইংরেজি কম্পোজ, প্রিন্ট, ফটোকপি, ছবি তোলা ও প্রজেক্টর ভাড়াসহ ডিজিটাল সেবাকেন্দ্র।',
    descriptionEn:
      'Digital service centers for online applications, Bangla/English composing, printing, photocopying & projector rentals.',
    highlightsBn: ['ইউনিয়ন ডিজিটাল সেন্টার ও কম্পিউটার দোকান', 'অনলাইন ফরম পূরণ, প্রিন্ট ও স্ক্যানিং সেবা', 'সামাজিক অনুষ্ঠানের জন্য প্রজেক্টর ও অডিও সাপোর্ট'],
    highlightsEn: ['Union Digital Center & computer shops', 'Online forms, printing & scanning services', 'Projector & AV support for local events'],
    theme: THEMES.teal,
  },
  {
    id: 'jobs',
    titleBn: 'চাকুরী ও ক্যারিয়ার',
    titleEn: 'Jobs & Career',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'এলাকার তরুণ-তরুণীদের জন্য স্থানীয় কর্মসংস্থান, দক্ষতা উন্নয়ন প্রশিক্ষণ ও চাকরির তথ্য সহায়তা।',
    descriptionEn:
      'Local employment notices, skill training programs, and career support for local youth.',
    highlightsBn: ['উপজেলা যুব উন্নয়ন ও কারিগরি প্রশিক্ষণ', 'স্থানীয় শিক্ষা ও ব্যবসা প্রতিষ্ঠানে নিয়োগ তথ্য', 'ফ্রিল্যান্সিং ও আইটি দক্ষতা পরামর্শ'],
    highlightsEn: ['Upazila youth & technical training info', 'Local job openings in schools & businesses', 'Freelancing & IT skill guidance'],
    theme: THEMES.amber,
  },
  {
    id: 'others',
    titleBn: 'অন্যান্য',
    titleEn: 'Others',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'উপরের বিভাগগুলোর বাইরে থাকা এলাকার যেকোনো প্রয়োজনীয় স্থানীয় তথ্য, সেবা বা নাগরিক সুবিধা।',
    descriptionEn:
      'Any other useful local service, resource, or community facility not covered above.',
    highlightsBn: ['বিবিধ স্থানীয় সেবা ও যোগাযোগ', 'সম্প্রদায়ের নিজস্ব তথ্য সংযোজনের সুযোগ', 'সমস্যা সমাধানে সরাসরি পোর্টাল সহায়তা'],
    highlightsEn: ['Miscellaneous local services & contacts', 'Community-contributed service listings', 'Direct civic portal support'],
    theme: THEMES.purple,
  },
];
