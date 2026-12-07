import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  Users,
  Building2,
  Activity,
  PlusCircle,
  BookOpen,
  ClipboardList,
  MapPin,
  Sparkles,
  Award,
  Home,
  Monitor,
  PhoneCall,
  Heart,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
  Search,
  Info,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { LocalServiceItem } from '../../types';
import {
  UNION_SERVICE_CATEGORIES,
  ServiceCategoryId,
  UnionServiceCategory,
} from '../../data/unionServicesData';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function getServiceCategoryIcon(id: ServiceCategoryId, className = 'w-6 h-6') {
  switch (id) {
    case 'emergency':
      return <ShieldAlert className={className} />;
    case 'volunteer':
      return <Heart className={className} />;
    case 'govt-office':
      return <Building2 className={className} />;
    case 'health':
      return <Activity className={className} />;
    case 'pharmacy':
      return <PlusCircle className={className} />;
    case 'education':
      return <BookOpen className={className} />;
    case 'tutor':
      return <ClipboardList className={className} />;
    case 'market':
      return <MapPin className={className} />;
    case 'trade':
      return <Award className={className} />;
    case 'transport':
      return <MapPin className={className} />;
    case 'agriculture':
      return <Sparkles className={className} />;
    case 'hotel':
      return <Home className={className} />;
    case 'religious':
      return <Home className={className} />;
    case 'sports':
      return <Award className={className} />;
    case 'salon':
      return <Users className={className} />;
    case 'computer':
      return <Monitor className={className} />;
    case 'jobs':
      return <ClipboardList className={className} />;
    case 'others':
      return <Sparkles className={className} />;
  }
}

interface ServiceDirectorySectionProps {
  showHeader?: boolean;
  initialCategoryId?: ServiceCategoryId | null;
}

export const ServiceDirectorySection: React.FC<ServiceDirectorySectionProps> = ({
  showHeader = true,
  initialCategoryId = null,
}) => {
  const { language } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { success, error } = useToast();
  const isBn = language === 'bn';

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<ServiceCategoryId | null>(
    initialCategoryId
  );
  const [entries, setEntries] = useState<LocalServiceItem[]>([]);
  const [loadingEntries, setLoadingEntries] = useState(false);

  // Add entry inline form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [entryName, setEntryName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('বজরা, উলিপুর, কুড়িগ্রাম');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (initialCategoryId) {
      setActiveCategoryId(initialCategoryId);
    }
  }, [initialCategoryId]);

  useEffect(() => {
    const fetchServices = async () => {
      setLoadingEntries(true);
      try {
        const data = await api.get<{ success: boolean; services: LocalServiceItem[] }>(
          '/services'
        );
        if (data.success && Array.isArray(data.services)) {
          setEntries(data.services);
        }
      } catch {
        // Gracefully show category directory info even if backend is offline
      } finally {
        setLoadingEntries(false);
      }
    };
    fetchServices();
  }, []);

  const filteredCategories = UNION_SERVICE_CATEGORIES.filter((cat) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      cat.titleBn.toLowerCase().includes(q) ||
      cat.titleEn.toLowerCase().includes(q) ||
      cat.descriptionBn.toLowerCase().includes(q) ||
      cat.descriptionEn.toLowerCase().includes(q)
    );
  });

  const activeCategory: UnionServiceCategory | undefined = UNION_SERVICE_CATEGORIES.find(
    (c) => c.id === activeCategoryId
  );

  const categoryEntries = entries.filter((e) => e.categoryId === activeCategoryId);

  const handleOpenCategory = (id: ServiceCategoryId) => {
    setActiveCategoryId(id);
    setShowAddForm(false);
  };

  const handleSubmitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCategoryId || !entryName.trim() || !address.trim()) {
      error(isBn ? 'নাম এবং ঠিকানা/এলাকা আবশ্যক।' : 'Name and address are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post<{
        success: boolean;
        message?: string;
        service: LocalServiceItem;
      }>('/services', {
        categoryId: activeCategoryId,
        name: entryName.trim(),
        contactPerson: contactPerson.trim() || undefined,
        phone: phone.trim() || undefined,
        address: address.trim(),
        description: description.trim() || undefined,
      });

      if (res.success && res.service) {
        if (res.service.status === 'approved') {
          setEntries((prev) => [res.service, ...prev]);
          success(isBn ? 'নতুন তথ্য সফলভাবে যুক্ত হয়েছে!' : 'Service entry published!');
        } else {
          success(
            isBn
              ? 'তথ্যটি জমা হয়েছে! মডারেটর অনুমোদনের পর তালিকাভুক্ত হবে।'
              : 'Submitted for moderator review.'
          );
        }
        setShowAddForm(false);
        setEntryName('');
        setContactPerson('');
        setPhone('');
        setDescription('');
      }
    } catch (err: any) {
      error(err.message || (isBn ? 'তথ্য জমা দিতে সমস্যা হয়েছে।' : 'Failed to save entry.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {isBn ? 'তথ্য ও সেবা' : 'Information & Services'}
              </h3>
              <p className="text-xs text-slate-500">
                {isBn
                  ? 'বজরা ইউনিয়নের সকল নাগরিক, স্বাস্থ্য, শিক্ষা ও স্থানীয় সেবার ডিরেক্টরি'
                  : 'Complete local directory of civic, health, education & community services'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isBn ? 'সেবা খুঁজুন...' : 'Search services...'}
                className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-300 bg-white focus:border-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <Link
              to="/union?section=services"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline shrink-0"
            >
              <span>{isBn ? 'সব দেখুন' : 'View All'}</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* 18-card Grid matching screenshot & project theme */}
      {filteredCategories.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-sm text-slate-500">
          {isBn ? 'কোনো সেবা বিভাগ খুঁজে পাওয়া যায়নি।' : 'No matching service categories found.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map((cat) => {
            const count = entries.filter((e) => e.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleOpenCategory(cat.id)}
                className={`group relative text-center rounded-2xl border border-t-2 border-b-2 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col items-center justify-center focus:outline-none focus:ring-2 focus:ring-emerald-500/40 ${cat.theme.cardBg} ${cat.theme.border} ${cat.theme.accentTopBottom}`}
              >
                {count > 0 && (
                  <span className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {count}
                  </span>
                )}

                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3.5 shadow-sm group-hover:scale-105 transition-transform ${cat.theme.iconBg} ${cat.theme.iconText}`}
                >
                  {getServiceCategoryIcon(cat.id, 'w-6 h-6')}
                </div>

                <h4 className="text-base font-extrabold text-slate-900 group-hover:text-emerald-800 transition-colors">
                  {isBn ? cat.titleBn : cat.titleEn}
                </h4>

                <p className="text-xs text-slate-500 mt-1 font-medium">
                  {isBn ? cat.subtitleBn : cat.subtitleEn}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive Service Category Modal */}
      <Modal
        isOpen={Boolean(activeCategory)}
        onClose={() => {
          setActiveCategoryId(null);
          setShowAddForm(false);
        }}
        title={activeCategory ? (isBn ? activeCategory.titleBn : activeCategory.titleEn) : ''}
        maxWidth="2xl"
      >
        {activeCategory && (
          <div className="space-y-5">
            {/* Description Banner */}
            <div
              className={`rounded-2xl p-4 border flex items-start gap-3.5 ${activeCategory.theme.cardBg} ${activeCategory.theme.border}`}
            >
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${activeCategory.theme.iconBg} ${activeCategory.theme.iconText}`}
              >
                {getServiceCategoryIcon(activeCategory.id, 'w-5 h-5')}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {isBn ? activeCategory.descriptionBn : activeCategory.descriptionEn}
              </p>
            </div>

            {/* Key Info Points */}
            <ul className="space-y-2">
              {(isBn ? activeCategory.highlightsBn : activeCategory.highlightsEn).map(
                (item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                )
              )}
            </ul>

            {/* Live Directory Entries */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {isBn ? 'নিবন্ধিত স্থানীয় তথ্যসমূহ' : 'Registered Local Entries'}
                </h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowAddForm((prev) => !prev)}
                >
                  <PlusCircle className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  <span>{isBn ? 'তথ্য যোগ করুন' : 'Add Entry'}</span>
                </Button>
              </div>

              {/* Inline Add Form */}
              {showAddForm && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-3">
                  {!isAuthenticated ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <span className="text-slate-700">
                        {isBn
                          ? 'তালিকায় নতুন সেবা বা প্রতিষ্ঠানের তথ্য যোগ করতে লগইন করুন।'
                          : 'Please log in to add a local service entry.'}
                      </span>
                      <Link to="/login" onClick={() => setActiveCategoryId(null)}>
                        <Button size="sm">{isBn ? 'লগইন করুন' : 'Log In'}</Button>
                      </Link>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitEntry} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {isBn ? 'প্রতিষ্ঠান / সেবার নাম *' : 'Service / Place Name *'}
                          </label>
                          <input
                            type="text"
                            required
                            value={entryName}
                            onChange={(e) => setEntryName(e.target.value)}
                            placeholder={isBn ? 'নাম লিখুন...' : 'Enter name...'}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {isBn ? 'দায়িত্বপ্রাপ্ত ব্যক্তি (ঐচ্ছিক)' : 'Contact Person (Optional)'}
                          </label>
                          <input
                            type="text"
                            value={contactPerson}
                            onChange={(e) => setContactPerson(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {isBn ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone (Optional)'}
                          </label>
                          <input
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="017XX-XXXXXX"
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-700 mb-1">
                            {isBn ? 'ঠিকানা / এলাকা *' : 'Address / Area *'}
                          </label>
                          <input
                            type="text"
                            required
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-700 mb-1">
                          {isBn ? 'বিবরণ (ঐচ্ছিক)' : 'Details (Optional)'}
                        </label>
                        <textarea
                          rows={2}
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 bg-white"
                        />
                      </div>

                      {user?.role === 'resident' && (
                        <div className="flex items-center gap-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                          <Info className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {isBn
                              ? 'নাগরিকদের জমাকৃত তথ্য মডারেটর যাচাইয়ের পর প্রকাশিত হয়।'
                              : 'Entries submitted by residents appear after moderator review.'}
                          </span>
                        </div>
                      )}

                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setShowAddForm(false)}
                        >
                          {isBn ? 'বাতিল' : 'Cancel'}
                        </Button>
                        <Button type="submit" size="sm" isLoading={submitting}>
                          {isBn ? 'সংরক্ষণ করুন' : 'Save Entry'}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Entries List */}
              {loadingEntries ? (
                <p className="text-xs text-slate-500 py-3">
                  {isBn ? 'তথ্য লোড হচ্ছে...' : 'Loading entries...'}
                </p>
              ) : categoryEntries.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
                  {isBn
                    ? 'এই বিভাগে এখনো কোনো যাচাইকৃত স্থানীয় তালিকা যুক্ত হয়নি। উপরের "তথ্য যোগ করুন" বাটনে ক্লিক করে নতুন তথ্য যুক্ত করতে পারেন।'
                    : 'No verified entries added in this category yet. Click "Add Entry" above to contribute.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {categoryEntries.map((item) => (
                    <div
                      key={item._id}
                      className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-1.5"
                    >
                      <div className="font-bold text-sm text-slate-900">{item.name}</div>
                      {item.contactPerson && (
                        <div className="text-xs text-slate-600">{item.contactPerson}</div>
                      )}
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{item.address}</span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-slate-600">{item.description}</p>
                      )}
                      {item.phone && (
                        <a
                          href={`tel:${item.phone.replace(/[^0-9+]/g, '')}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline pt-1"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>{item.phone}</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
              {activeCategory.quickLink ? (
                <Link
                  to={activeCategory.quickLink.to}
                  onClick={() => setActiveCategoryId(null)}
                  className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  <span>
                    {isBn
                      ? activeCategory.quickLink.labelBn
                      : activeCategory.quickLink.labelEn}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <Link
                  to="/union?section=services"
                  onClick={() => setActiveCategoryId(null)}
                  className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  <span>{isBn ? 'সকল সেবা পাতায় দেখুন' : 'View Full Services Directory'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}

              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setActiveCategoryId(null);
                  setShowAddForm(false);
                }}
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
