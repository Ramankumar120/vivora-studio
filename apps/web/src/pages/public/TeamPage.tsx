import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { apiRequest } from '../../lib/api';

interface TeamMember {
  id: string;
  name: string;
  roleTitle: string;
  department: string | null;
  bio: string;
  avatarUrl: string | null;
  skills: string[];
  socialLinks: Record<string, string>;
}

export const TeamPage: React.FC = () => {
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<TeamMember[]>('/public/team')
      .then(setMembers)
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="vyora-grid-bg">
      <section className="mx-auto max-w-7xl px-6 py-24 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-4">
            <div className="font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
              THE COLLECTIVE
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-bold">
              People Behind VYORA Studio
            </h1>
            <p className="text-[#94969C] text-lg">
              Creative directors, interactive technologists, and systems engineers collaborating as one studio unit.
            </p>
          </div>
          <Link
            to="/join-studio"
            className="inline-flex items-center gap-2 rounded-full border border-[#C5FF3D] px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[#C5FF3D] hover:bg-[#C5FF3D] hover:text-[#070708] transition-colors"
          >
            Collaborate With Us <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="font-mono text-xs uppercase tracking-widest text-[#94969C]">
            Loading studio profiles...
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {members.map((member) => (
              <div
                key={member.id}
                className="rounded-3xl border border-[#23262C] bg-[#101113] p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  {member.avatarUrl ? (
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className="h-16 w-16 rounded-2xl object-cover border border-[#23262C]"
                    />
                  ) : (
                    <div className="h-14 w-14 rounded-2xl border border-[#C5FF3D]/40 bg-[#070708] flex items-center justify-center font-display text-lg font-bold text-[#C5FF3D]">
                      {member.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-widest text-[#C5FF3D]">
                      {member.department || 'VYORA Studio'}
                    </div>
                    <h2 className="mt-1 font-display text-2xl font-bold">{member.name}</h2>
                    <div className="text-xs font-mono text-[#94969C] mt-0.5">{member.roleTitle}</div>
                  </div>
                  <p className="text-sm text-[#D4D6DC] leading-relaxed">{member.bio}</p>
                </div>

                <div className="space-y-4 pt-4 border-t border-[#23262C]">
                  <div className="flex flex-wrap gap-1.5">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-[#23262C] bg-[#070708] px-3 py-1 font-mono text-[10px] text-[#94969C]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  {Object.keys(member.socialLinks || {}).length > 0 && (
                    <div className="flex gap-4">
                      {Object.entries(member.socialLinks).map(([label, url]) =>
                        url ? (
                          <a
                            key={label}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-[11px] uppercase tracking-wider text-[#C5FF3D] hover:underline"
                          >
                            {label}
                          </a>
                        ) : null,
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
