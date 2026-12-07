import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Megaphone,
  PhoneCall,
  PlusCircle,
  ChevronLeft,
  ChevronRight,
  Monitor,
  Tv,
  Volume2,
  Upload,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../services/api';
import { AdvertisementItem } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

const SAMPLE_AD: AdvertisementItem = {
  _id: 'demo-ad-1',
  title: 'ওয়াজ মাহফিলের জন্য ভিডিও প্রজেক্টর ভাড়া দেওয়া হয়',
  businessName: 'মা কসমেটিকস এন্ড কম্পিউটার',
  proprietorName: 'প্রোঃ মোঃ আতোয়ার রহমান',
  description:
    'বড় পর্দায় ভিডিও প্রদর্শনের ব্যবস্থা — উন্নতমানের প্রজেক্টর, বড় পর্দা এবং প্রয়োজন অনুযায়ী সাউন্ড সাপোর্ট। ওয়াজ মাহফিল, ইসলামিক অনুষ্ঠান ও বিভিন্ন সামাজিক অনুষ্ঠানে ব্যবহারযোগ্য।',
  contactPhone: '01753-124899',
  area: 'বজরা, উলিপুর, কুড়িগ্রাম',
  imageUrl: '/ads/demo-projector-ad.jpg',
  status: 'approved',
  isDemo: true,
};

export const AdvertisementSection: React.FC = () => {
  const { language } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { success, error } = useToast();
  const isBn = language === 'bn';

  const [ads, setAds] = useState<AdvertisementItem[]>([SAMPLE_AD]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedAd, setSelectedAd] = useState<AdvertisementItem | null>(null);

  // Submit modal states
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [title, setTitle] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [proprietorName, setProprietorName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [area, setArea] = useState('বজরা, উলিপুর, কুড়িগ্রাম');
  const [description, setDescription] = useState('');
  const [posterFile, setPosterFile] = useState<File | null>(null);

  useEffect(() => {
    const fetchAds = async () => {
      try {
        const data = await api.get<{ success: boolean; ads: AdvertisementItem[] }>('/ads');
        if (data.success && Array.isArray(data.ads) && data.ads.length > 0) {
          setAds(data.ads);
        }
      } catch {
        // Keep clearly-labeled sample ad if backend is unavailable or empty
      }
    };
    fetchAds();
  }, []);

  // Auto-rotate if there are multiple ads
  useEffect(() => {
    if (ads.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % ads.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [ads.length]);

  const activeAd = ads[currentIdx] || SAMPLE_AD;
  const showImage = Boolean(activeAd.imageUrl) && !failedImages[activeAd._id];

  const handleSubmitAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !businessName.trim() || !contactPhone.trim()) {
      error(isBn ? 'শিরোনাম, প্রতিষ্ঠানের নাম এবং মোবাইল নম্বর আবশ্যক।' : 'Title, business name, and phone are required.');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('businessName', businessName.trim());
      if (proprietorName.trim()) formData.append('proprietorName', proprietorName.trim());
      formData.append('contactPhone', contactPhone.trim());
      formData.append('area', area.trim() || 'বজরা, উলিপুর, কুড়িগ্রাম');
      if (description.trim()) formData.append('description', description.trim());
      if (posterFile) formData.append('image', posterFile);

      const res = await api.postForm<{ success: boolean; message?: string; ad: AdvertisementItem }>(
        '/ads',
        formData
      );

      if (res.success && res.ad) {
        if (res.ad.status === 'approved') {
          setAds((prev) => {
            const withoutDemo = prev.filter((item) => !item.isDemo);
            return [res.ad, ...withoutDemo];
          });
          setCurrentIdx(0);
          success(isBn ? 'বিজ্ঞাপনটি সফলভাবে প্রকাশিত হয়েছে!' : 'Advertisement published successfully!');
        } else {
          success(
            isBn
              ? 'বিজ্ঞাপনটি জমা হয়েছে! মডারেটর অনুমোদনের পর এটি প্রদর্শিত হবে।'
              : 'Advertisement submitted and awaiting moderator approval.'
          );
        }

        setIsSubmitOpen(false);
        setTitle('');
        setBusinessName('');
        setProprietorName('');
        setContactPhone('');
        setDescription('');
        setPosterFile(null);
      }
    } catch (err: any) {
      error(err.message || (isBn ? 'বিজ্ঞাপন জমা দিতে সমস্যা হয়েছে।' : 'Failed to submit advertisement.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-5">
      {/* Header matching screenshot + project design */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-sky-100 text-sky-600 rounded-xl">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {isBn ? 'প্রচারণা / বিজ্ঞাপন' : 'Promotions / Advertisements'}
            </h2>
            <p className="text-xs text-slate-500">
              {isBn
                ? 'স্থানীয় সেবা, ব্যবসা ও সামাজিক অনুষ্ঠানের ঘোষণা'
                : 'Local services, businesses & community announcements'}
            </p>
          </div>
        </div>

        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsSubmitOpen(true)}
          className="shrink-0"
        >
          <PlusCircle className="w-4 h-4 mr-1.5 text-emerald-600" />
          <span>{isBn ? 'বিজ্ঞাপন দিন' : 'Post Ad'}</span>
        </Button>
      </div>

      {/* Centered Featured Ad Card matching screenshot */}
      <div className="max-w-3xl mx-auto">
        <div className="relative bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden group">
          {/* Demo / Verified Label */}
          {activeAd.isDemo && (
            <span className="absolute top-3 right-3 z-10 bg-amber-100/95 text-amber-900 border border-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
              {isBn ? 'নমুনা বিজ্ঞাপন' : 'Sample Ad'}
            </span>
          )}

          {/* Clickable Banner Area */}
          <div
            onClick={() => setSelectedAd(activeAd)}
            className="cursor-pointer"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') setSelectedAd(activeAd);
            }}
          >
            {showImage ? (
              <img
                src={activeAd.imageUrl}
                alt={activeAd.title}
                className="w-full max-h-[420px] object-contain bg-slate-50 mx-auto"
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [activeAd._id]: true }))
                }
              />
            ) : (
              /* Crisp styled fallback banner preserving full poster content */
              <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 text-white">
                <div className="p-6 sm:p-8 text-center space-y-4">
                  <span className="inline-block bg-amber-400 text-slate-950 text-xs font-extrabold px-3.5 py-1 rounded-full shadow-sm">
                    {isBn ? 'বড় পর্দায় প্রদর্শনের সুব্যবস্থা' : 'Local Service Announcement'}
                  </span>

                  <h3 className="text-xl sm:text-3xl font-black tracking-tight text-white leading-snug bg-red-600/90 inline-block px-5 py-2.5 rounded-2xl shadow-md">
                    {activeAd.title}
                  </h3>

                  {activeAd.description && (
                    <p className="text-xs sm:text-sm text-emerald-100 max-w-xl mx-auto leading-relaxed">
                      {activeAd.description}
                    </p>
                  )}

                  {activeAd._id === 'demo-ad-1' && (
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 text-xs font-semibold">
                      <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-xl backdrop-blur-sm">
                        <Tv className="w-3.5 h-3.5 text-amber-300" />
                        উন্নতমানের প্রজেক্টর
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-xl backdrop-blur-sm">
                        <Monitor className="w-3.5 h-3.5 text-amber-300" />
                        বড় পর্দা
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1.5 rounded-xl backdrop-blur-sm">
                        <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                        সাউন্ড সাপোর্ট (প্রয়োজন অনুযায়ী)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Contact Footer below Poster Image */}
          {showImage && (
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <div className="text-center sm:text-left">
                <span className="font-bold text-slate-900">{activeAd.businessName}</span>
                {activeAd.proprietorName && (
                  <span className="text-slate-500 ml-2">({activeAd.proprietorName})</span>
                )}
              </div>
              <a
                href={`tel:${activeAd.contactPhone.replace(/[^0-9+]/g, '')}`}
                className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-bold px-3.5 py-1.5 rounded-full transition-colors"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{activeAd.contactPhone}</span>
              </a>
            </div>
          )}

          {/* Carousel Controls when > 1 ad */}
          {ads.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setCurrentIdx((prev) => (prev - 1 + ads.length) % ads.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/45 hover:bg-black/70 text-white rounded-full p-2 transition-all opacity-0 group-hover:opacity-100"
                aria-label="Previous Ad"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentIdx((prev) => (prev + 1) % ads.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/45 hover:bg-black/70 text-white rounded-full p-2 transition-all opacity-0 group-hover:opacity-100"
                aria-label="Next Ad"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-50 border-t border-slate-100">
                {ads.map((ad, idx) => (
                  <button
                    key={ad._id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-2 rounded-full transition-all ${
                      idx === currentIdx ? 'w-6 bg-emerald-600' : 'w-2 bg-slate-300'
                    }`}
                    aria-label={`Ad ${idx + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Ad Details Modal */}
      <Modal
        isOpen={Boolean(selectedAd)}
        onClose={() => setSelectedAd(null)}
        title={selectedAd ? selectedAd.businessName : ''}
        maxWidth="lg"
      >
        {selectedAd && (
          <div className="space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">{selectedAd.title}</h3>

            {selectedAd.description && (
              <p className="text-sm text-slate-700 leading-relaxed">{selectedAd.description}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {selectedAd.proprietorName && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <div className="text-slate-500 font-semibold">
                    {isBn ? 'পরিচালনায়' : 'Proprietor'}
                  </div>
                  <div className="text-slate-900 font-bold mt-0.5">{selectedAd.proprietorName}</div>
                </div>
              )}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <div className="text-slate-500 font-semibold">{isBn ? 'এলাকা' : 'Area'}</div>
                <div className="text-slate-900 font-bold mt-0.5">{selectedAd.area}</div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <a
                href={`tel:${selectedAd.contactPhone.replace(/[^0-9+]/g, '')}`}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2 rounded-xl shadow-sm transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>
                  {isBn ? `কল করুন: ${selectedAd.contactPhone}` : `Call: ${selectedAd.contactPhone}`}
                </span>
              </a>
              <Button size="sm" variant="outline" onClick={() => setSelectedAd(null)}>
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Submit Ad Modal */}
      <Modal
        isOpen={isSubmitOpen}
        onClose={() => setIsSubmitOpen(false)}
        title={isBn ? 'নতুন প্রচারণা / বিজ্ঞাপন দিন' : 'Submit Promotion / Advertisement'}
        maxWidth="lg"
      >
        {!isAuthenticated ? (
          <div className="text-center space-y-4 py-4">
            <p className="text-sm text-slate-600">
              {isBn
                ? 'স্থানীয় বিজ্ঞাপন বা প্রচারণা জমা দিতে অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করুন।'
                : 'Please log in to your account to submit a local advertisement or announcement.'}
            </p>
            <div className="flex justify-center gap-2">
              <Link to="/login" onClick={() => setIsSubmitOpen(false)}>
                <Button size="sm">{isBn ? 'লগইন করুন' : 'Log In'}</Button>
              </Link>
              <Button size="sm" variant="outline" onClick={() => setIsSubmitOpen(false)}>
                {isBn ? 'বাতিল' : 'Cancel'}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitAd} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isBn ? 'বিজ্ঞাপনের শিরোনাম *' : 'Advertisement Title *'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isBn ? 'যেমন: ভিডিও প্রজেক্টর ভাড়া দেওয়া হয়' : 'e.g., Video projector rental service'}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'প্রতিষ্ঠানের নাম *' : 'Business / Shop Name *'}
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder={isBn ? 'যেমন: মা কসমেটিকস এন্ড কম্পিউটার' : 'Business name'}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'স্বত্বাধিকারী / প্রোঃ (ঐচ্ছিক)' : 'Proprietor (Optional)'}
                </label>
                <input
                  type="text"
                  value={proprietorName}
                  onChange={(e) => setProprietorName(e.target.value)}
                  placeholder={isBn ? 'যেমন: প্রোঃ মোঃ আতোয়ার রহমান' : 'Proprietor name'}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'যোগাযোগের মোবাইল নম্বর *' : 'Contact Phone *'}
                </label>
                <input
                  type="text"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="017XX-XXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isBn ? 'এলাকা / ঠিকানা' : 'Area / Address'}
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isBn ? 'বিস্তারিত বিবরণ' : 'Description'}
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={isBn ? 'সেবার বিস্তারিত তথ্য লিখুন...' : 'Describe your service or announcement...'}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isBn ? 'বিজ্ঞাপনের পোস্টার / ছবি (ঐচ্ছিক)' : 'Poster Image (Optional)'}
              </label>
              <label className="flex items-center justify-center gap-2 border border-dashed border-slate-300 rounded-xl p-3 cursor-pointer hover:bg-slate-50 text-xs text-slate-600">
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>
                  {posterFile
                    ? posterFile.name
                    : isBn
                    ? 'ছবি নির্বাচন করুন (JPEG, PNG, WebP)'
                    : 'Choose image (JPEG, PNG, WebP)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setPosterFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {user?.role === 'resident' && (
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                {isBn
                  ? 'নিরাপত্তার জন্য নাগরিকদের জমাকৃত বিজ্ঞাপন মডারেটর অনুমোদনের পর হোমপেজে প্রদর্শিত হবে।'
                  : 'Submitted ads are reviewed by a moderator before appearing publicly.'}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" size="sm" variant="outline" onClick={() => setIsSubmitOpen(false)}>
                {isBn ? 'বাতিল' : 'Cancel'}
              </Button>
              <Button type="submit" size="sm" isLoading={submitting}>
                {isBn ? 'বিজ্ঞাপন জমা দিন' : 'Submit Ad'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
};
