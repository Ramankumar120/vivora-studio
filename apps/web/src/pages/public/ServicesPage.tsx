import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface ServiceRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  description: string;
  deliverables: string[];
  processSteps: Array<{ step: string; title: string; detail: string }>;
  startingPrice: string | number | null;
  currency: string;
  customQuotation: boolean;
}

const formatDisplayPrice = (
  price: string | number | null,
  sourceCurrency: string,
  displayCurrency: 'INR' | 'USD',
): string => {
  if (price === null || price === undefined || price === '') return 'Custom Quotation';
  const numeric = Number(price);
  if (Number.isNaN(numeric) || numeric <= 0) return 'Custom Quotation';

  const normalizedSource = (sourceCurrency || 'INR').toUpperCase();
  let converted = numeric;
  if (normalizedSource === 'USD' && displayCurrency === 'INR') {
    converted = Math.round((numeric * 84) / 500) * 500;
  } else if (normalizedSource === 'INR' && displayCurrency === 'USD') {
    converted = Math.max(49, Math.round(numeric / 84));
  }

  return displayCurrency === 'INR'
    ? `Starting from ₹${converted.toLocaleString('en-IN')}`
    : `Starting from $${converted.toLocaleString('en-US')}`;
};

export const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayCurrency, setDisplayCurrency] = useState<'INR' | 'USD'>('INR');

  useEffect(() => {
    apiRequest<ServiceRecord[]>('/public/services')
      .then(setServices)
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="vyora-grid-bg overflow-x-hidden">
      <section className="mx-auto max-w-7xl px-4 sm:px-6 py-16 sm:py-24 space-y-12 sm:space-y-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
              SERVICES &amp; CAPABILITIES
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-bold leading-[1.04]">
              Websites, Apps &amp; Video Production
            </h1>
            <p className="text-[#94969C] text-base sm:text-lg leading-relaxed">
              Every engagement is scoped cleanly around your goals — from modern 3D websites and
              full-stack web/mobile applications to launch video editing.
            </p>
          </div>

          <div className="inline-flex self-start lg:self-auto rounded-full border border-[#23262C] bg-[#101113] p-1">
            <button
              type="button"
              onClick={() => setDisplayCurrency('INR')}
              className={`rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                displayCurrency === 'INR'
                  ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                  : 'text-[#94969C] hover:text-[#F2F2ED]'
              }`}
            >
              INR ₹
            </button>
            <button
              type="button"
              onClick={() => setDisplayCurrency('USD')}
              className={`rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-colors ${
                displayCurrency === 'USD'
                  ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                  : 'text-[#94969C] hover:text-[#F2F2ED]'
              }`}
            >
              USD $
            </button>
          </div>
        </div>

        {loading ? (
          <div className="font-mono text-xs uppercase tracking-widest text-[#94969C]">
            Loading studio capabilities...
          </div>
        ) : services.length === 0 ? (
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 text-sm text-[#94969C]">
            Services are managed from the VYORA Studio Admin Panel.
          </div>
        ) : (
          <div className="space-y-8">
            {services.map((service, idx) => (
              <div
                key={service.id}
                className="rounded-3xl border border-[#23262C] bg-[#101113] p-6 sm:p-10 grid lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-5 space-y-4">
                  <div className="font-mono text-xs text-[#C5FF3D]">0{idx + 1}</div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold">{service.title}</h2>
                  {service.subtitle && (
                    <p className="font-mono text-xs uppercase tracking-wider text-[#94969C]">
                      {service.subtitle}
                    </p>
                  )}
                  <p className="text-sm text-[#D4D6DC] leading-relaxed">{service.description}</p>
                  <div className="pt-2">
                    <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#23262C] bg-[#070708] px-4 py-1.5 font-mono text-xs text-[#C5FF3D]">
                      <span>
                        {formatDisplayPrice(service.startingPrice, service.currency, displayCurrency)}
                      </span>
                      {service.customQuotation && (
                        <span className="text-[#94969C]">· Custom Scope Available</span>
                      )}
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to={`/project-inquiry?category=${encodeURIComponent(service.title)}`}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#C5FF3D] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#070708]"
                    >
                      Inquire About This Service
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
                  <div className="rounded-2xl border border-[#23262C] bg-[#070708] p-5 sm:p-6 space-y-3">
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C5FF3D]">
                      Deliverables
                    </div>
                    <ul className="space-y-2.5 text-sm text-[#D4D6DC]">
                      {service.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[#C5FF3D] shrink-0 mt-0.5" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-[#23262C] bg-[#070708] p-5 sm:p-6 space-y-3">
                    <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C5FF3D]">
                      Execution Process
                    </div>
                    <div className="space-y-3">
                      {(service.processSteps || []).map((step) => (
                        <div key={step.step} className="border-l border-[#23262C] pl-3">
                          <div className="font-mono text-[11px] text-[#C5FF3D]">
                            {step.step} · {step.title}
                          </div>
                          <div className="text-xs text-[#94969C] mt-0.5">{step.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
