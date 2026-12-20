import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface ProjectDetail {
  id: string;
  slug: string;
  name: string;
  clientName: string | null;
  industry: string | null;
  category: string;
  summary: string;
  description: string;
  objectives: string | null;
  outcomes: string | null;
  scope: string | null;
  deliverables: string[];
  techStack: string[];
  caseStudy: string | null;
  timelineLabel: string | null;
  completedAt: string | null;
  coverImageUrl: string | null;
  galleryUrls: string[];
  videoUrl: string | null;
}

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!slug) return;
    apiRequest<ProjectDetail>(`/public/projects/${slug}`)
      .then(setProject)
      .catch(() => setError(true));
  }, [slug]);

  if (error) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 space-y-6">
        <h1 className="font-display text-3xl font-bold">Case Study Not Found</h1>
        <Link to="/work" className="inline-flex items-center gap-2 font-mono text-xs text-[#C5FF3D]">
          <ArrowLeft className="h-4 w-4" /> Back to Work
        </Link>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-24 font-mono text-xs uppercase tracking-widest text-[#94969C]">
        Loading case study...
      </div>
    );
  }

  return (
    <div className="vyora-grid-bg">
      <article className="mx-auto max-w-6xl px-6 py-20 space-y-14">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#94969C] hover:text-[#C5FF3D]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Work
        </Link>

        <header className="space-y-6">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-widest text-[#C5FF3D]">
            <span>{project.category}</span>
            {project.timelineLabel && <span className="text-[#94969C]">· {project.timelineLabel}</span>}
            {project.completedAt && (
              <span className="text-[#94969C]">
                · Completed {new Date(project.completedAt).toLocaleDateString()}
              </span>
            )}
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold">{project.name}</h1>
          <p className="text-xl text-[#94969C] max-w-3xl leading-relaxed">{project.summary}</p>
        </header>

        <div className="grid sm:grid-cols-4 gap-6 rounded-2xl border border-[#23262C] bg-[#101113] p-6">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#94969C]">Client</div>
            <div className="mt-1 text-sm font-medium">{project.clientName || 'Confidential'}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#94969C]">Industry</div>
            <div className="mt-1 text-sm font-medium">{project.industry || 'Digital Technology'}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#94969C]">Scope</div>
            <div className="mt-1 text-sm font-medium">{project.scope || project.category}</div>
          </div>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#94969C]">Tech Stack</div>
            <div className="mt-1 text-sm font-medium">{project.techStack.join(', ')}</div>
          </div>
        </div>

        {project.coverImageUrl && (
          <div className="rounded-3xl border border-[#23262C] overflow-hidden">
            <img src={project.coverImageUrl} alt={project.name} className="w-full max-h-[560px] object-cover" />
          </div>
        )}

        {project.videoUrl && (
          <div className="rounded-3xl border border-[#23262C] overflow-hidden bg-black">
            <video src={project.videoUrl} controls className="w-full max-h-[540px]" />
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-3">
              <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">Overview</h2>
              <div
                className="text-[#D4D6DC] leading-relaxed space-y-4"
                dangerouslySetInnerHTML={{ __html: project.description }}
              />
            </div>

            {project.objectives && (
              <div className="space-y-2">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">Objectives</h2>
                <p className="text-[#D4D6DC] leading-relaxed">{project.objectives}</p>
              </div>
            )}

            {project.outcomes && (
              <div className="space-y-2">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">Outcomes</h2>
                <p className="text-[#D4D6DC] leading-relaxed">{project.outcomes}</p>
              </div>
            )}

            {project.caseStudy && (
              <div className="space-y-3">
                <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">Case Study Notes</h2>
                <div
                  className="text-[#D4D6DC] leading-relaxed space-y-4"
                  dangerouslySetInnerHTML={{ __html: project.caseStudy }}
                />
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-[#23262C] bg-[#101113] p-6 space-y-4">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">Deliverables</div>
              <ul className="space-y-2.5 text-sm text-[#D4D6DC]">
                {project.deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C5FF3D] shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#C5FF3D]/30 bg-[#14180D] p-6 space-y-4">
              <div className="font-display text-xl font-bold">Have a similar challenge?</div>
              <p className="text-xs text-[#94969C] leading-relaxed">
                Share your goals with VYORA Studio to receive a tailored technical and creative proposal.
              </p>
              <Link
                to="/project-inquiry"
                className="inline-flex items-center gap-2 rounded-full bg-[#C5FF3D] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
              >
                Start a Project <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>

        {project.galleryUrls?.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6">
            {project.galleryUrls.map((url, idx) => (
              <div key={url + idx} className="rounded-2xl border border-[#23262C] overflow-hidden">
                <img src={url} alt={`${project.name} gallery ${idx + 1}`} className="w-full h-72 object-cover" loading="lazy" />
              </div>
            ))}
          </div>
        )}
      </article>
    </div>
  );
};
