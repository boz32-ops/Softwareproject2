import React from 'react';
import { Phone, Flame, Plus, Zap } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface EmergencyServiceItem {
  id: string;
  labelBn: string;
  labelEn: string;
  number: string;
  icon: React.ReactNode;
}

const EMERGENCY_SERVICES: EmergencyServiceItem[] = [
  {
    id: 'national-help',
    labelBn: 'জাতীয় হেল্প সার্ভিস',
    labelEn: 'National Help Service',
    number: '333',
    icon: <Phone className="w-6 h-6" />,
  },
  {
    id: 'fire-service',
    labelBn: 'ফায়ার সার্ভিস',
    labelEn: 'Fire Service',
    number: '102',
    icon: <Flame className="w-6 h-6" />,
  },
  {
    id: 'police',
    labelBn: 'থানা পুলিশ',
    labelEn: 'Police Station',
    number: '999',
    icon: <Plus className="w-6 h-6" strokeWidth={3} />,
  },
  {
    id: 'electricity',
    labelBn: 'বিদ্যুৎ সেবা',
    labelEn: 'Electricity Service',
    number: '16999',
    icon: <Zap className="w-6 h-6 fill-current" />,
  },
];

export const EmergencyNumbers: React.FC = () => {
  const { language } = useLanguage();
  const isBn = language === 'bn';

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-2.5">
        <span className="w-4 h-4 rounded-full bg-rose-600 inline-block shrink-0" />
        <h2 className="text-xl font-extrabold text-slate-900">
          {isBn ? 'জরুরি নম্বর' : 'Emergency Numbers'}
        </h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
        {EMERGENCY_SERVICES.map((service) => (
          <a
            key={service.id}
            href={`tel:${service.number}`}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-red-200 transition-all p-6 flex flex-col items-center justify-center text-center group"
          >
            <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center shadow-sm mb-3.5 group-hover:scale-105 transition-transform">
              {service.icon}
            </div>
            <h3 className="text-sm font-bold text-slate-800">
              {isBn ? service.labelBn : service.labelEn}
            </h3>
            <p className="text-sm font-bold text-red-600 mt-1 tracking-wide">
              {service.number}
            </p>
          </a>
        ))}
      </div>
    </section>
  );
};
