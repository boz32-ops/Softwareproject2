import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Home, Info } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { UNION_SECTIONS, UnionSectionId } from '../data/unionData';
import { getUnionSectionIcon } from '../components/union/BozraUnionOverview';
import { ServiceDirectorySection } from '../components/union/ServiceDirectorySection';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import { Report } from '../types';

export const UnionInfoPage: React.FC = () => {
  const { language } = useLanguage();
  const isBn = language === 'bn';
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') as UnionSectionId | null;
  const initialSection = searchParams.get('section');
  const [selectedTab, setSelectedTab] = useState<UnionSectionId | 'all' | 'services'>(
    initialSection === 'services'
      ? 'services'
      : initialTab && UNION_SECTIONS.some((s) => s.id === initialTab)
      ? initialTab
      : 'all'
  );
  const [photoReports, setPhotoReports] = useState<Report[]>([]);

  useEffect(() => {
    const sectionParam = searchParams.get('section');
    const tabParam = searchParams.get('tab') as UnionSectionId | null;
    if (sectionParam === 'services') {
      setSelectedTab('services');
    } else if (tabParam && UNION_SECTIONS.some((s) => s.id === tabParam)) {
      setSelectedTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchPhotoReports = async () => {
      try {
        const data = await api.get<{
          success: boolean;
          reports?: Report[];
        }>('/reports?limit=12');
        if (data.success && Array.isArray(data.reports)) {
          setPhotoReports(data.reports.filter((r) => r.images && r.images.length > 0).slice(0, 6));
        }
      } catch {
        // Optional gallery preview; fail silently if offline/mock
      }
    };
    fetchPhotoReports();
  }, []);

  const handleTabChange = (tab: UnionSectionId | 'all' | 'services') => {
    setSelectedTab(tab);
    if (tab === 'all') {
      setSearchParams({});
    } else if (tab === 'services') {
      setSearchParams({ section: 'services' });
    } else {
      setSearchParams({ tab });
    }
  };

  const visibleSections =
    selectedTab === 'services'
      ? []
      : selectedTab === 'all'
      ? UNION_SECTIONS
      : UNION_SECTIONS.filter((s) => s.id === selectedTab);

  return (
    <div className="space-y-8 pb-16">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 text-white p-6 sm:p-10 shadow-xl border border-emerald-950">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isBn ? 'হোম ড্যাশবোর্ডে ফিরুন' : 'Back to Home'}</span>
            </Link>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300">
                <Home className="w-6 h-6" />
              </span>
              <span>
                {isBn ? 'একনজরে বজরা ইউনিয়ন' : 'Bozra Union at a Glance'}
              </span>
            </h1>

            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl">
              {isBn
                ? 'বজরা ইউনিয়ন (উলিপুর, কুড়িগ্রাম)-এর পরিচিতি, ওয়ার্ড কাঠামো, গ্রাম-গঞ্জ, ঐতিহ্য, দর্শনীয় স্থান ও নাগরিক সেবার পূর্ণাঙ্গ ডিরেক্টরি।'
                : 'Complete civic directory of Bozra Union (Ulipur, Kurigram) — overview, ward structure, neighborhoods, heritage, landmarks, and services.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link to="/explore">
              <Button variant="outline" size="sm" className="border-slate-700 bg-white/10 hover:bg-white/20 text-white">
                <span>{isBn ? 'মানচিত্র দেখুন' : 'Explore Map'}</span>
              </Button>
            </Link>
            <Link to="/report/new">
              <Button size="sm" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold">
                <span>{isBn ? 'সমস্যা জানান' : 'Report Problem'}</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => handleTabChange('all')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedTab === 'all'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          {isBn ? 'সব বিভাগ (৭টি)' : 'All Sections (7)'}
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('services')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedTab === 'services'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
          }`}
        >
          {isBn ? 'তথ্য ও সেবা (১৮টি)' : 'Info & Services (18)'}
        </button>

        {UNION_SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => handleTabChange(section.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all inline-flex items-center gap-1.5 ${
              selectedTab === section.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>{isBn ? section.titleBn : section.titleEn}</span>
          </button>
        ))}
      </div>

      {/* Section Cards */}
      <div className="space-y-6">
        {visibleSections.map((section) => (
          <article
            key={section.id}
            className={`rounded-3xl border border-t-2 border-b-2 p-6 sm:p-8 shadow-sm space-y-5 ${section.theme.cardBg} ${section.theme.border} ${section.theme.accentTopBottom}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${section.theme.iconBg} ${section.theme.iconText}`}
                >
                  {getUnionSectionIcon(section.id, 'w-6 h-6')}
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">
                    {isBn ? section.titleBn : section.titleEn}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isBn ? section.subtitleBn : section.subtitleEn}
                  </p>
                </div>
              </div>

              {section.action && (
                <Link to={section.action.to} className="shrink-0">
                  <Button size="sm" variant="outline" className="bg-white">
                    <span>{isBn ? section.action.labelBn : section.action.labelEn}</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              )}
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">
              {isBn ? section.descriptionBn : section.descriptionEn}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {section.details.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white/90 rounded-xl border border-slate-200/80 p-3.5"
                >
                  <div className="text-[11px] font-semibold text-slate-500">
                    {isBn ? item.labelBn : item.labelEn}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {isBn ? item.valueBn : item.valueEn}
                  </div>
                </div>
              ))}
            </div>

            <ul className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {(isBn ? section.highlightsBn : section.highlightsEn).map((point, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 bg-white/80 rounded-xl border border-slate-200/70 p-3 text-xs sm:text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            {section.id === 'photography' && photoReports.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isBn
                    ? 'নাগরিকদের সাম্প্রতিক সংযুক্ত ছবি'
                    : 'Recent Citizen-Submitted Photos'}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {photoReports.map((rep) => (
                    <Link
                      key={rep._id}
                      to={`/report/${rep._id}`}
                      className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-video"
                    >
                      <img
                        src={rep.images[0]}
                        alt={rep.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-2">
                        <p className="text-[10px] font-semibold text-white truncate">
                          {rep.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {section.noteBn && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200/80 p-3 text-xs text-amber-900">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{isBn ? section.noteBn : section.noteEn}</span>
              </div>
            )}
          </article>
        ))}
      </div>

      {(selectedTab === 'all' || selectedTab === 'services') && (
        <ServiceDirectorySection showHeader={true} />
      )}
    </div>
  );
};
