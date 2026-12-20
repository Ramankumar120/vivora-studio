import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface CareerItem {
  id: string;
  slug: string;
  title: string;
  department: string;
  description: string;
  experienceLevel: string;
  compensationRange: string | null;
  jobType: string;
  workMode: string;
  locationText: string | null;
  deadline: string | null;
}

export const CareersPage: React.FC = () => {
  const [careers, setCareers] = useState<CareerItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<CareerItem[]>('/public/careers')
      .then(setCareers)
      .catch(() => setCareers([]))
      .finally(() => setLoading(false));
  }, []);

  const jobTypes = ['ALL', 'FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'];
  const filtered = typeFilter === 'ALL' ? careers : careers.filter((c) => c.jobType === typeFilter);

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-7xl px-6 py-24 space-y-12">
        <div className="max-w-3xl space-y-4">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            STUDIO CAREERS
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold">
            Build the Studio With Us
          </h1>
          <p className="text-[#94969C] text-lg">
            Permanent, contract, internship, and freelance roles inside VYORA Studio. Looking for short-term project sprints instead? Visit{' '}
            <Link to="/join-studio" className="text-[#C5FF3D] underline">
              Project Collaboration
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {jobTypes.map((jt) => (
            <button
              key={jt}
              type="button"
              onClick={() => setTypeFilter(jt)}
              className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider ${
                typeFilter === jt
                  ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                  : 'border border-[#23262C] bg-[#101113] text-[#94969C] hover:text-[#F2F2ED]'
              }`}
            >
              {jt.replace('_', ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="font-mono text-xs uppercase tracking-widest text-[#94969C]">
            Loading studio openings...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 text-sm text-[#94969C]">
            No studio career openings match this filter right now.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((job) => (
              <Link
                key={job.id}
                to={`/careers/${job.slug}`}
                className="group block rounded-2xl border border-[#23262C] bg-[#101113] p-7 hover:border-[#C5FF3D]/70 transition-colors"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-[#C5FF3D]">
                      <span>{job.department}</span>
                      <span className="text-[#94969C]">· {job.jobType.replace('_', ' ')}</span>
                      <span className="text-[#94969C]">· {job.workMode}</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold group-hover:text-[#C5FF3D] transition-colors">
                      {job.title}
                    </h2>
                    <p className="text-sm text-[#94969C] max-w-2xl line-clamp-2">{job.description}</p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right font-mono text-xs text-[#94969C]">
                      <div>{job.locationText || job.workMode}</div>
                      {job.compensationRange && <div className="text-[#D4D6DC]">{job.compensationRange}</div>}
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-[#C5FF3D]" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
