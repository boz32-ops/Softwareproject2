import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  Users,
  MapPin,
  FileText,
  Map as MapIcon,
  Sparkles,
  Camera,
  ChevronRight,
  CheckCircle2,
  ArrowRight,
  Info,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Report } from '../../types';
import { UNION_SECTIONS, UnionSectionData, UnionSectionId } from '../../data/unionData';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { ServiceDirectorySection } from './ServiceDirectorySection';

export function getUnionSectionIcon(id: UnionSectionId, className = 'w-6 h-6') {
  switch (id) {
    case 'intro':
      return <Home className={className} />;
    case 'representatives':
      return <Users className={className} />;
    case 'villages':
      return <MapPin className={className} />;
    case 'history':
      return <FileText className={className} />;
    case 'tourism':
      return <MapIcon className={className} />;
    case 'culture':
      return <Sparkles className={className} />;
    case 'photography':
      return <Camera className={className} />;
  }
}

interface BozraUnionOverviewProps {
  reports?: Report[];
}

export const BozraUnionOverview: React.FC<BozraUnionOverviewProps> = ({ reports = [] }) => {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  const [activeSectionId, setActiveSectionId] = useState<UnionSectionId | null>(null);

  const activeSection: UnionSectionData | undefined = UNION_SECTIONS.find(
    (s) => s.id === activeSectionId
  );

  // Deduplicate reports that have attached photos for the Photography & Others modal view
  const photoReports = Array.from(
    new Map(
      reports
        .filter((r) => r.images && r.images.length > 0)
        .map((r) => [r._id, r])
    ).values()
  ).slice(0, 6);

  return (
    <section className="space-y-8">
      {/* Section Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {isBn ? 'একনজরে বজরা ইউনিয়ন' : 'Bozra Union at a Glance'}
            </h2>
            <p className="text-xs text-slate-500">
              {isBn
                ? 'বজরা, উলিপুর, কুড়িগ্রামের পরিচিতি, এলাকা ও নাগরিক তথ্য'
                : 'Overview, neighborhoods, heritage, and local civic directory'}
            </p>
          </div>
        </div>

        <Link
          to="/union"
          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline shrink-0"
        >
          <span>{isBn ? 'সব দেখুন' : 'View All'}</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* 7-Card Grid matching project style + requested layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {UNION_SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            onClick={() => setActiveSectionId(section.id)}
            className={`group text-center rounded-2xl border border-t-2 border-b-2 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col items-center justify-center focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${section.theme.cardBg} ${section.theme.border} ${section.theme.accentTopBottom}`}
          >
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3.5 shadow-sm group-hover:scale-105 transition-transform ${section.theme.iconBg} ${section.theme.iconText}`}
            >
              {getUnionSectionIcon(section.id, 'w-6 h-6')}
            </div>

            <h3 className="text-base font-extrabold text-slate-900 group-hover:text-emerald-800 transition-colors">
              {isBn ? section.titleBn : section.titleEn}
            </h3>

            <p className="text-xs text-slate-500 mt-1 font-medium">
              {isBn ? section.subtitleBn : section.subtitleEn}
            </p>
          </button>
        ))}
      </div>

      {/* Interactive Detail Modal */}
      <Modal
        isOpen={Boolean(activeSection)}
        onClose={() => setActiveSectionId(null)}
        title={
          activeSection
            ? isBn
              ? activeSection.titleBn
              : activeSection.titleEn
            : ''
        }
        maxWidth="2xl"
      >
        {activeSection && (
          <div className="space-y-5">
            {/* Quick Section Switcher Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {UNION_SECTIONS.map((item) => {
                const isActive = item.id === activeSection.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSectionId(item.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {isBn ? item.titleBn : item.titleEn}
                  </button>
                );
              })}
            </div>

            {/* Banner Intro */}
            <div
              className={`rounded-2xl p-4 border flex items-start gap-3.5 ${activeSection.theme.cardBg} ${activeSection.theme.border}`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${activeSection.theme.iconBg} ${activeSection.theme.iconText}`}
              >
                {getUnionSectionIcon(activeSection.id, 'w-5 h-5')}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {isBn ? activeSection.descriptionBn : activeSection.descriptionEn}
              </p>
            </div>

            {/* Structured Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeSection.details.map((detail, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="text-[11px] font-semibold text-slate-500">
                    {isBn ? detail.labelBn : detail.labelEn}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {isBn ? detail.valueBn : detail.valueEn}
                  </div>
                </div>
              ))}
            </div>

            {/* Key Highlights */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {isBn ? 'মূল তথ্য ও বৈশিষ্ট্য' : 'Key Highlights'}
              </h4>
              <ul className="space-y-2">
                {(isBn ? activeSection.highlightsBn : activeSection.highlightsEn).map(
                  (point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-slate-700"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  )
                )}
              </ul>
            </div>

            {/* Live Community Photos for Photography Section */}
            {activeSection.id === 'photography' && (
              <div className="space-y-2.5 pt-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isBn
                    ? 'নাগরিকদের সাম্প্রতিক সংযুক্ত ছবি'
                    : 'Recent Citizen-Submitted Photos'}
                </h4>
                {photoReports.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {photoReports.map((rep) => (
                      <Link
                        key={rep._id}
                        to={`/report/${rep._id}`}
                        onClick={() => setActiveSectionId(null)}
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
                          <p className="text-[11px] font-semibold text-white truncate">
                            {rep.title}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
                    {isBn
                      ? 'এখনো কোনো রিপোর্টের ছবি যুক্ত হয়নি — নতুন সমস্যা রিপোর্টের সময় ছবি আপলোড করুন।'
                      : 'No citizen report photos uploaded yet. Attach photos when submitting a new report.'}
                  </div>
                )}
              </div>
            )}

            {/* Optional Note */}
            {activeSection.noteBn && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200/80 p-3 text-xs text-amber-900">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{isBn ? activeSection.noteBn : activeSection.noteEn}</span>
              </div>
            )}

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <Link
                to={`/union?tab=${activeSection.id}`}
                onClick={() => setActiveSectionId(null)}
                className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                <span>{isBn ? 'সম্পূর্ণ পাতায় দেখুন' : 'Open Full Directory Page'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <div className="flex items-center gap-2">
                {activeSection.action && (
                  <Link
                    to={activeSection.action.to}
                    onClick={() => setActiveSectionId(null)}
                  >
                    <Button size="sm">
                      <span>
                        {isBn
                          ? activeSection.action.labelBn
                          : activeSection.action.labelEn}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setActiveSectionId(null)}
                >
                  {isBn ? 'বন্ধ করুন' : 'Close'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Information & Services Directory (18 Categories) inside Bozra Union section */}
      <ServiceDirectorySection />
    </section>
  );
};
