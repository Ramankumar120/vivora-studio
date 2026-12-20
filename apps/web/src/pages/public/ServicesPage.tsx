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

export const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ServiceRecord[]>('/public/services')
      .then(setServices)
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-7xl px-6 py-24 space-y-14">
        <div className="max-w-3xl space-y-4">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            SERVICES & CAPABILITIES
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold">
            Integrated Design & Engineering
          </h1>
          <p className="text-[#94969C] text-lg">
            Every engagement is custom-scoped around product goals, technical complexity, and measurable launch timelines.
          </p>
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
                className="rounded-3xl border border-[#23262C] bg-[#101113] p-8 sm:p-10 grid lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-5 space-y-4">
                  <div className="font-mono text-xs text-[#C5FF3D]">0{idx + 1}</div>
                  <h2 className="font-display text-3xl font-bold">{service.title}</h2>
                  {service.subtitle && (
                    <p className="font-mono text-xs uppercase tracking-wider text-[#94969C]">
                      {service.subtitle}
                    </p>
                  )}
                  <p className="text-sm text-[#D4D6DC] leading-relaxed">{service.description}</p>
                  <div className="pt-2">
                    <div className="font-mono text-xs text-[#94969C]">
                      {service.startingPrice
                        ? `Starting from ${service.currency} ${Number(service.startingPrice).toLocaleString()}`
                        : 'Custom Quotation'}
                      {service.customQuotation ? ' · Custom Scope Available' : ''}
                    </div>
                  </div>
                  <div className="pt-2">
                    <Link
                      to={`/project-inquiry?category=${encodeURIComponent(service.title)}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#C5FF3D] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-[#070708]"
                    >
                      Inquire About This Service
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
                  <div className="rounded-2xl border border-[#23262C] bg-[#070708] p-6 space-y-3">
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

                  <div className="rounded-2xl border border-[#23262C] bg-[#070708] p-6 space-y-3">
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
