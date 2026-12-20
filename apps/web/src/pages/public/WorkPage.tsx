import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface ProjectSummary {
  id: string;
  slug: string;
  name: string;
  clientName: string | null;
  industry: string | null;
  category: string;
  summary: string;
  techStack: string[];
  timelineLabel: string | null;
  coverImageUrl: string | null;
  isFeatured: boolean;
}

export const WorkPage: React.FC = () => {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [category, setCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ProjectSummary[]>('/public/projects')
      .then(setProjects)
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects],
  );

  const filtered = useMemo(
    () => (category === 'ALL' ? projects : projects.filter((p) => p.category === category)),
    [projects, category],
  );

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-7xl px-6 py-24 space-y-12">
        <div className="space-y-4 max-w-3xl">
          <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
            WORK & CASE STUDIES
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold">
            Selected Digital Flagships
          </h1>
          <p className="text-[#94969C] text-lg">
            Interactive experiences, brand platforms, and full-stack software built by VYORA Studio.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                category === cat
                  ? 'bg-[#C5FF3D] text-[#070708] font-semibold'
                  : 'border border-[#23262C] bg-[#101113] text-[#94969C] hover:text-[#F2F2ED]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="font-mono text-xs uppercase tracking-widest text-[#94969C]">
            Loading published projects...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-8 text-sm text-[#94969C]">
            No published projects match this filter yet.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {filtered.map((project) => (
              <Link
                key={project.id}
                to={`/work/${project.slug}`}
                className="group rounded-3xl border border-[#23262C] bg-[#101113] overflow-hidden hover:border-[#C5FF3D]/70 transition-all"
              >
                <div className="aspect-[16/9] bg-gradient-to-br from-[#171A20] via-[#101113] to-[#070708] relative p-6 flex flex-col justify-between overflow-hidden">
                  {project.coverImageUrl ? (
                    <img
                      src={project.coverImageUrl}
                      alt={project.name}
                      className="absolute inset-0 h-full w-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 vyora-noise opacity-70" />
                  )}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="rounded-full bg-[#070708]/80 border border-[#23262C] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#C5FF3D]">
                      {project.category}
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-[#F2F2ED] group-hover:text-[#C5FF3D]" />
                  </div>
                  <div className="relative z-10 flex items-center gap-3 font-mono text-[11px] text-[#D4D6DC]">
                    {project.clientName && <span>{project.clientName}</span>}
                    {project.industry && <span>· {project.industry}</span>}
                  </div>
                </div>
                <div className="p-8 space-y-4">
                  <h2 className="font-display text-2xl font-bold group-hover:text-[#C5FF3D] transition-colors">
                    {project.name}
                  </h2>
                  <p className="text-sm text-[#94969C] leading-relaxed">{project.summary}</p>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[#23262C] bg-[#070708] px-3 py-1 font-mono text-[11px] text-[#D4D6DC]"
                      >
                        {tech}
                      </span>
                    ))}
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
