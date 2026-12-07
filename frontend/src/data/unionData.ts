export type UnionSectionId =
  | 'intro'
  | 'representatives'
  | 'villages'
  | 'history'
  | 'tourism'
  | 'culture'
  | 'photography';

export interface UnionDetailItem {
  labelBn: string;
  labelEn: string;
  valueBn: string;
  valueEn: string;
}

export interface UnionSectionData {
  id: UnionSectionId;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  highlightsBn: string[];
  highlightsEn: string[];
  details: UnionDetailItem[];
  noteBn?: string;
  noteEn?: string;
  action?: {
    labelBn: string;
    labelEn: string;
    to: string;
  };
  theme: {
    cardBg: string;
    border: string;
    accentTopBottom: string;
    iconBg: string;
    iconText: string;
    badgeBg: string;
    badgeText: string;
  };
}

export const UNION_SECTIONS: UnionSectionData[] = [
  {
    id: 'intro',
    titleBn: 'ইউনিয়নের পরিচিতি',
    titleEn: 'Union Overview',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা ইউনিয়ন রংপুর বিভাগের কুড়িগ্রাম জেলার উলিপুর উপজেলার অন্তর্ভুক্ত একটি গুরুত্বপূর্ণ ইউনিয়ন। স্থানীয় নাগরিক সেবা, অবকাঠামো উন্নয়ন ও জনসমস্যার দ্রুত সমাধানে এই নাগরিক পোর্টালটি কাজ করছে।',
    descriptionEn:
      'Bozra Union is an important union under Ulipur Upazila in Kurigram District of Rangpur Division. This civic portal connects residents with local administration for transparent issue reporting and resolution.',
    highlightsBn: [
      'উপজেলা: উলিপুর, জেলা: কুড়িগ্রাম, বিভাগ: রংপুর',
      'নাগরিক সমস্যা ও অভিযোগ অনলাইনে দাখিল ও ট্র্যাকিং সুবিধা',
      'ইউনিয়ন ডিজিটাল সেন্টার ও স্থানীয় ওয়ার্ডভিত্তিক সেবা সমন্বয়',
    ],
    highlightsEn: [
      'Upazila: Ulipur, District: Kurigram, Division: Rangpur',
      'Online civic issue submission and transparent progress tracking',
      'Coordination with Union Digital Center and ward-level services',
    ],
    details: [
      {
        labelBn: 'ইউনিয়নের নাম',
        labelEn: 'Union Name',
        valueBn: 'বজরা ইউনিয়ন পরিষদ',
        valueEn: 'Bozra Union Parishad',
      },
      {
        labelBn: 'উপজেলা ও জেলা',
        labelEn: 'Upazila & District',
        valueBn: 'উলিপুর, কুড়িগ্রাম',
        valueEn: 'Ulipur, Kurigram',
      },
      {
        labelBn: 'কার্যালয়ের অবস্থান',
        labelEn: 'Office Location',
        valueBn: 'বজরা বাজার, বজরা, উলিপুর',
        valueEn: 'Bozra Bazar, Bozra, Ulipur',
      },
      {
        labelBn: 'পোর্টাল সেবা',
        labelEn: 'Portal Services',
        valueBn: 'রাস্তা, পানি, ড্রেনেজ, বিদ্যুৎ ও পরিচ্ছন্নতা অভিযোগ',
        valueEn: 'Roads, water, drainage, electricity & sanitation reports',
      },
    ],
    action: {
      labelBn: 'নতুন সমস্যা জানান',
      labelEn: 'Report a Problem',
      to: '/report/new',
    },
    theme: {
      cardBg: 'bg-gradient-to-b from-rose-50/70 via-white to-rose-50/40',
      border: 'border-rose-200/80 hover:border-rose-300',
      accentTopBottom: 'border-t-rose-500 border-b-rose-500',
      iconBg: 'bg-rose-100/90',
      iconText: 'text-rose-600',
      badgeBg: 'bg-rose-50',
      badgeText: 'text-rose-700',
    },
  },
  {
    id: 'representatives',
    titleBn: 'জনপ্রতিনিধি',
    titleEn: 'Public Representatives',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা ইউনিয়নের নির্বাচিত জনপ্রতিনিধি ও প্রশাসনিক দায়িত্বপ্রাপ্তদের কাঠামোগত তালিকা। নাগরিকদের রিপোর্টকৃত সমস্যাসমূহ সংশ্লিষ্ট ওয়ার্ড সদস্য ও ইউনিয়ন পরিষদের সমন্বয়ে পর্যালোচনা করা হয়।',
    descriptionEn:
      'Structured directory of elected representatives and Union Parishad officials for Bozra Union. Citizen reports are reviewed in coordination with respective ward members and parishad departments.',
    highlightsBn: [
      'ইউনিয়ন পরিষদ চেয়ারম্যান — সার্বিক উন্নয়ন ও তদারকি',
      '১–৯ নং ওয়ার্ড সদস্যবৃন্দ — নিজ নিজ ওয়ার্ডের নাগরিক সমস্যা সমন্বয়',
      'সংরক্ষিত মহিলা আসনের সদস্যবৃন্দ ও ইউনিয়ন পরিষদ সচিব',
    ],
    highlightsEn: [
      'Union Parishad Chairman — overall governance & supervision',
      'Ward Members (Wards 1–9) — local ward issue coordination',
      'Reserved Women Seat Members & Union Parishad Secretary',
    ],
    details: [
      {
        labelBn: 'চেয়ারম্যান কার্যালয়',
        labelEn: 'Chairman Office',
        valueBn: 'বজরা ইউনিয়ন পরিষদ ভবন',
        valueEn: 'Bozra Union Parishad Bhaban',
      },
      {
        labelBn: 'সাধারণ ওয়ার্ড',
        labelEn: 'General Wards',
        valueBn: 'ওয়ার্ড ০১ থেকে ওয়ার্ড ০৯',
        valueEn: 'Ward 01 to Ward 09',
      },
      {
        labelBn: 'সংরক্ষিত আসন',
        labelEn: 'Reserved Wards',
        valueBn: '৩টি সংরক্ষিত মহিলা আসন',
        valueEn: '3 Reserved Women Seats',
      },
      {
        labelBn: 'অভিযোগ নিষ্পত্তি',
        labelEn: 'Issue Moderation',
        valueBn: 'অ্যাডমিন ও কমিউনিটি মডারেটর প্যানেল',
        valueEn: 'Admin & Community Moderator Panel',
      },
    ],
    noteBn:
      'নোট: বর্তমান নির্বাচিত জনপ্রতিনিধিদের অফিসিয়াল নাম ও যোগাযোগ নম্বর অ্যাডমিন প্যানেল থেকে যাচাইকৃত তথ্যের ভিত্তিতে হালনাগাদ করা হয়।',
    noteEn:
      'Note: Verified names and contact details of current elected officials are maintained via the official admin directory.',
    action: {
      labelBn: 'কমিউনিটি নির্দেশিকা দেখুন',
      labelEn: 'View Community Guidelines',
      to: '/guidelines',
    },
    theme: {
      cardBg: 'bg-gradient-to-b from-emerald-50/70 via-white to-emerald-50/40',
      border: 'border-emerald-200/80 hover:border-emerald-300',
      accentTopBottom: 'border-t-emerald-600 border-b-emerald-600',
      iconBg: 'bg-emerald-100/90',
      iconText: 'text-emerald-700',
      badgeBg: 'bg-emerald-50',
      badgeText: 'text-emerald-700',
    },
  },
  {
    id: 'villages',
    titleBn: 'গ্রাম-গঞ্জ',
    titleEn: 'Villages & Markets',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'বজরা ইউনিয়ন ও এর পার্শ্ববর্তী উলিপুর-গুনাইগাছ অঞ্চলের প্রধান এলাকা, বাজার ও জনবসতিসমূহের পরিচিতি। প্রতিটি এলাকার চলমান সমস্যা সরাসরি মানচিত্রে ফিল্টার করে দেখা যায়।',
    descriptionEn:
      'Overview of key neighborhoods, local markets, and settlements across Bozra Union and neighboring Ulipur-Gunaigach areas. Issues from each area can be explored directly on the interactive map.',
    highlightsBn: [
      'বজরা ও বজরা বাজার — ইউনিয়নের প্রধান বাণিজ্য ও যোগাযোগ কেন্দ্র',
      'বজরা ঘাট ও শাহী মসজিদ রোড সংলগ্ন আবাসিক এলাকা',
      'গুনাইগাছ ও উলিপুর সংযোগ সড়কভিত্তিক গ্রাম ও হাট-বাজার',
    ],
    highlightsEn: [
      'Bozra & Bozra Bazar — primary local market and transit hub',
      'Bozra Ghat & Shahi Mosque Road residential neighborhoods',
      'Villages & bazaars along the Gunaigach and Ulipur corridors',
    ],
    details: [
      {
        labelBn: 'প্রধান বাজার',
        labelEn: 'Main Market',
        valueBn: 'বজরা বাজার ও পার্শ্ববর্তী হাট',
        valueEn: 'Bozra Bazar & local markets',
      },
      {
        labelBn: 'সংলগ্ন এলাকা',
        labelEn: 'Adjacent Areas',
        valueBn: 'গুনাইগাছ, উলিপুর, কুড়িগ্রাম সদর রুট',
        valueEn: 'Gunaigach, Ulipur, Kurigram corridor',
      },
      {
        labelBn: 'মানচিত্র কেন্দ্র',
        labelEn: 'Map Coverage',
        valueBn: 'গুনাইগাছ · উলিপুর · কুড়িগ্রাম',
        valueEn: 'Gunaigach · Ulipur · Kurigram',
      },
      {
        labelBn: 'এলাকাভিত্তিক ফিল্টার',
        labelEn: 'Area Filter',
        valueBn: 'সমস্যা অন্বেষণ পাতায় উপলব্ধ',
        valueEn: 'Available in Problem Explorer',
      },
    ],
    action: {
      labelBn: 'এলাকার মানচিত্র ও সমস্যা দেখুন',
      labelEn: 'Explore Area Map & Reports',
      to: '/explore',
    },
    theme: {
      cardBg: 'bg-gradient-to-b from-sky-50/70 via-white to-sky-50/40',
      border: 'border-sky-200/80 hover:border-sky-300',
      accentTopBottom: 'border-t-sky-600 border-b-sky-600',
      iconBg: 'bg-sky-100/90',
      iconText: 'text-sky-600',
      badgeBg: 'bg-sky-50',
      badgeText: 'text-sky-700',
    },
  },
  {
    id: 'history',
    titleBn: 'ইতিহাস ও ঐতিহ্য',
    titleEn: 'History & Heritage',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'তিস্তা ও ব্রহ্মপুত্র অববাহিকার উলিপুর জনপদের অংশ হিসেবে বজরা ইউনিয়নের রয়েছে দীর্ঘ গ্রামীণ ঐতিহ্য, কৃষিভিত্তিক অর্থনীতি এবং পারস্পরিক সামাজিক সম্প্রীতির ইতিহাস।',
    descriptionEn:
      'As part of the historic Ulipur region in the Teesta-Brahmaputra basin, Bozra Union carries a deep agricultural heritage, riverine trade history, and strong community solidarity.',
    highlightsBn: [
      'উত্তরবঙ্গের ঐতিহ্যবাহী কৃষি ও নদীতীরবর্তী জনপদের অংশ',
      'স্থানীয় হাট-বাজার কেন্দ্রিক ঐতিহাসিক গ্রামীণ বাণিজ্য ব্যবস্থা',
      'দুর্যোগ ও প্রয়োজনে এলাকাবাসীর সম্মিলিত সামাজিক উদ্যোগ',
    ],
    highlightsEn: [
      'Historic agricultural and riverine community of northern Bangladesh',
      'Long-standing rural trade centered around traditional local bazaars',
      'Strong tradition of collective community resilience and mutual support',
    ],
    details: [
      {
        labelBn: 'ভৌগোলিক অঞ্চল',
        labelEn: 'Region',
        valueBn: 'তিস্তা-ব্রহ্মপুত্র অববাহিকা, কুড়িগ্রাম',
        valueEn: 'Teesta-Brahmaputra Basin, Kurigram',
      },
      {
        labelBn: 'প্রধান জীবিকা',
        labelEn: 'Primary Livelihood',
        valueBn: 'কৃষি, মৎস্য ও ক্ষুদ্র ব্যবসা',
        valueEn: 'Agriculture, fisheries & local trade',
      },
      {
        labelBn: 'শিক্ষা ও প্রতিষ্ঠান',
        labelEn: 'Education & Civic Life',
        valueBn: 'স্থানীয় বিদ্যালয়, মাদ্রাসা ও সামাজিক ক্লাব',
        valueEn: 'Local schools, madrasas & civic clubs',
      },
      {
        labelBn: 'নাগরিক ঐতিহ্য',
        labelEn: 'Civic Spirit',
        valueBn: 'সম্মিলিত উন্নয়ন ও স্বেচ্ছাশ্রম',
        valueEn: 'Collective development & volunteering',
      },
    ],
    theme: {
      cardBg: 'bg-gradient-to-b from-teal-50/70 via-white to-teal-50/40',
      border: 'border-teal-200/80 hover:border-teal-300',
      accentTopBottom: 'border-t-teal-600 border-b-teal-600',
      iconBg: 'bg-teal-100/90',
      iconText: 'text-teal-700',
      badgeBg: 'bg-teal-50',
      badgeText: 'text-teal-700',
    },
  },
  {
    id: 'tourism',
    titleBn: 'পর্যটন ও দর্শনীয় স্থান',
    titleEn: 'Tourism & Landmarks',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'সবুজ ফসলের মাঠ, নদীতীরের প্রাকৃতিক সৌন্দর্য, গ্রামীণ হাট এবং উলিপুর-কুড়িগ্রামের ঐতিহ্যবাহী জনপদ দর্শনার্থীদের কাছে এ অঞ্চলকে বিশেষভাবে আকর্ষণীয় করে তুলেছে।',
    descriptionEn:
      'Lush green agricultural fields, scenic riverbanks, traditional rural markets, and the surrounding Ulipur-Kurigram countryside offer peaceful natural beauty for visitors.',
    highlightsBn: [
      'বজরা বাজার ঘাট ও তিস্তা নদীতীরের প্রাকৃতিক দৃশ্য',
      'গুনাইগাছ-উলিপুর গ্রামীণ সড়ক ও সবুজ কৃষি প্রান্তর',
      'স্থানীয় ধর্মীয় ও ঐতিহ্যবাহী সামাজিক স্থাপনাসমূহ',
    ],
    highlightsEn: [
      'Bozra Bazar Ghat and scenic Teesta riverside views',
      'Green agricultural landscapes along the Gunaigach-Ulipur corridor',
      'Local religious and traditional community landmarks',
    ],
    details: [
      {
        labelBn: 'প্রাকৃতিক আকর্ষণ',
        labelEn: 'Natural Scenery',
        valueBn: 'নদী তীর, কাশবন ও সবুজ ফসলি মাঠ',
        valueEn: 'Riverbanks, seasonal blooms & green fields',
      },
      {
        labelBn: 'যোগাযোগ রুট',
        labelEn: 'Access Route',
        valueBn: 'কুড়িগ্রাম → উলিপুর → গুনাইগাছ / বজরা',
        valueEn: 'Kurigram → Ulipur → Gunaigach / Bozra',
      },
      {
        labelBn: 'ম্যাপ লোকেশন',
        labelEn: 'Map Pin',
        valueBn: 'ইন্টারেক্টিভ ম্যাপে সরাসরি চিহ্নিত',
        valueEn: 'Marked on the interactive map',
      },
      {
        labelBn: 'ভ্রমণ সতর্কতা',
        labelEn: 'Visitor Tip',
        valueBn: 'রাস্তাঘাটের বর্তমান অবস্থা ম্যাপে দেখে নিন',
        valueEn: 'Check live road condition reports on map',
      },
    ],
    action: {
      labelBn: 'মানচিত্রে অবস্থান দেখুন',
      labelEn: 'View Locations on Map',
      to: '/explore',
    },
    theme: {
      cardBg: 'bg-gradient-to-b from-amber-50/70 via-white to-amber-50/40',
      border: 'border-amber-200/80 hover:border-amber-300',
      accentTopBottom: 'border-t-amber-500 border-b-amber-500',
      iconBg: 'bg-amber-100/90',
      iconText: 'text-amber-600',
      badgeBg: 'bg-amber-50',
      badgeText: 'text-amber-700',
    },
  },
  {
    id: 'culture',
    titleBn: 'ভাষা ও সংস্কৃতি',
    titleEn: 'Language & Culture',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'কুড়িগ্রাম ও উলিপুর অঞ্চলের সমৃদ্ধ লোকসংস্কৃতি, ভাওয়াইয়া সংগীত, আঞ্চলিক বাংলা কথ্য ভাষা এবং সামাজিক উৎসব বজরা ইউনিয়নের সাংস্কৃতিক প্রাণ।',
    descriptionEn:
      'The rich folk heritage of Kurigram and Ulipur—especially Bhawaiya folk music, regional Bengali dialect, and seasonal community festivals—defines the cultural life of Bozra Union.',
    highlightsBn: [
      'প্রধান ভাষা: বাংলা (কুড়িগ্রাম-রংপুর অঞ্চলের প্রাণবন্ত আঞ্চলিক রূপ)',
      'লোকসংগীত: উত্তরবঙ্গের ঐতিহ্যবাহী ভাওয়াইয়া গান ও গ্রামীণ পালা',
      'সামাজিক উৎসব: নবান্ন, ঈদ, পূজা ও স্থানীয় গ্রামীণ মেলা',
    ],
    highlightsEn: [
      'Primary Language: Bengali (with vibrant Kurigram-Rangpuri dialect)',
      'Folk Music: Traditional Bhawaiya melodies of northern Bengal',
      'Festivals: Nabanna harvest festival, Eid, Puja & local fairs',
    ],
    details: [
      {
        labelBn: 'দাপ্তরিক ভাষা',
        labelEn: 'Official Language',
        valueBn: 'বাংলা (ইংরেজি সহায়ক পোর্টালসহ)',
        valueEn: 'Bengali (with English portal toggle)',
      },
      {
        labelBn: 'লোকজ ঐতিহ্য',
        labelEn: 'Folk Heritage',
        valueBn: 'ভাওয়াইয়া সংগীত ও গ্রামীণ ক্রীড়া',
        valueEn: 'Bhawaiya songs & rural sports',
      },
      {
        labelBn: 'সামাজিক মূল্যবোধ',
        labelEn: 'Community Values',
        valueBn: 'অতিথিপরায়ণতা ও পারস্পরিক সহযোগিতা',
        valueEn: 'Hospitality & mutual civic care',
      },
      {
        labelBn: 'প্ল্যাটফর্ম ভাষা',
        labelEn: 'Platform Support',
        valueBn: 'সম্পূর্ণ বাংলা ও ইংরেজি ইন্টারফেস',
        valueEn: 'Full Bengali & English UI',
      },
    ],
    theme: {
      cardBg: 'bg-gradient-to-b from-purple-50/70 via-white to-purple-50/40',
      border: 'border-purple-200/80 hover:border-purple-300',
      accentTopBottom: 'border-t-purple-500 border-b-purple-500',
      iconBg: 'bg-purple-100/90',
      iconText: 'text-purple-600',
      badgeBg: 'bg-purple-50',
      badgeText: 'text-purple-700',
    },
  },
  {
    id: 'photography',
    titleBn: 'ফটোগ্রাফি ও অন্যান্য',
    titleEn: 'Photography & Others',
    subtitleBn: 'বিস্তারিত তথ্য ও সেবা দেখুন',
    subtitleEn: 'View details & services',
    descriptionBn:
      'নাগরিকদের জমাকৃত এলাকার সমস্যার বাস্তব ছবি, সমাধানের প্রমাণপত্র (Resolution Proof) এবং অন্যান্য স্থানীয় তথ্য একসাথে দেখুন।',
    descriptionEn:
      'Browse real citizen-submitted photos of local civic issues, resolution verification proofs, and additional community resources in one place.',
    highlightsBn: [
      'রিপোর্টকৃত সমস্যার সাথে সরাসরি তোলা ছবি যুক্ত করার সুবিধা',
      'সমস্যা সমাধানের পর কর্তৃপক্ষের প্রমাণস্বরূপ ছবি যাচাই',
      'গোপনীয়তা ও নিরাপত্তা নীতিমালা মেনে ছবি প্রকাশ',
    ],
    highlightsEn: [
      'Attach real on-site photos when reporting local issues',
      'Verified before/after resolution proof photos from officials',
      'Privacy-safe photo publishing under community guidelines',
    ],
    details: [
      {
        labelBn: 'ছবি আপলোড সীমা',
        labelEn: 'Upload Limit',
        valueBn: 'প্রতি রিপোর্টে সর্বোচ্চ ৪টি ছবি (৫MB পর্যন্ত)',
        valueEn: 'Up to 4 photos per report (max 5MB each)',
      },
      {
        labelBn: 'সমর্থিত ফরম্যাট',
        labelEn: 'Supported Formats',
        valueBn: 'JPEG, PNG ও WebP',
        valueEn: 'JPEG, PNG & WebP',
      },
      {
        labelBn: 'জরুরি নির্দেশিকা',
        labelEn: 'Guidelines',
        valueBn: 'নীতিমালা ও গোপনীয়তা পাতায় উপলব্ধ',
        valueEn: 'Available in Privacy & Guidelines',
      },
      {
        labelBn: 'সরাসরি অবদান',
        labelEn: 'Contribute',
        valueBn: 'এলাকার সমস্যার ছবি তুলে রিপোর্ট করুন',
        valueEn: 'Submit a new report with photos',
      },
    ],
    action: {
      labelBn: 'ছবিসহ নতুন রিপোর্ট দিন',
      labelEn: 'Submit Report with Photos',
      to: '/report/new',
    },
    theme: {
      cardBg: 'bg-gradient-to-b from-rose-50/70 via-white to-rose-50/40',
      border: 'border-rose-200/80 hover:border-rose-300',
      accentTopBottom: 'border-t-rose-500 border-b-rose-500',
      iconBg: 'bg-rose-100/90',
      iconText: 'text-rose-600',
      badgeBg: 'bg-rose-50',
      badgeText: 'text-rose-700',
    },
  },
];
