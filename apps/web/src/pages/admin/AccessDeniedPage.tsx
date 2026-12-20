import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { VyoraLogo } from '../../components/brand/VyoraLogo';
import { getGoogleOAuthLoginUrl } from '../../lib/api';

const REASON_MESSAGES: Record<string, { title: string; detail: string }> = {
  unauthorized: {
    title: 'Account Not Authorized',
    detail:
      'Your Google account does not have an active administrator invitation or membership in VYORA Studio.',
  },
  suspended: {
    title: 'Administrator Access Suspended',
    detail: 'Your VYORA Studio administrator membership is currently suspended.',
  },
  revoked: {
    title: 'Administrator Access Revoked',
    detail: 'Your VYORA Studio administrator access has been revoked by the Studio Owner.',
  },
  unverified_email: {
    title: 'Unverified Google Email',
    detail: 'Google reported that your email address is not verified.',
  },
  oauth_not_configured: {
    title: 'Google OAuth Not Configured',
    detail:
      'The server is missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET environment configuration.',
  },
  invalid_state: {
    title: 'Security Check Failed',
    detail: 'OAuth CSRF state validation failed or expired. Please try verifying again.',
  },
  oauth_cancelled: {
    title: 'Authentication Cancelled',
    detail: 'Google identity verification was cancelled.',
  },
};

export const AccessDeniedPage: React.FC = () => {
  const [params] = useSearchParams();
  const reason = params.get('reason') || 'unauthorized';
  const msg = REASON_MESSAGES[reason] || {
    title: 'Access Denied',
    detail: 'You are not permitted to access the VYORA Studio Admin Control Panel.',
  };

  return (
    <div className="min-h-screen bg-[#070708] text-[#F2F2ED] vyora-grid-bg flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-red-500/30 bg-[#101113] p-8 sm:p-10 space-y-6">
        <VyoraLogo />
        <div className="flex items-center gap-3 text-red-400">
          <ShieldAlert className="h-6 w-6 shrink-0" />
          <h1 className="font-display text-2xl font-bold">{msg.title}</h1>
        </div>
        <p className="text-sm text-[#94969C] leading-relaxed">{msg.detail}</p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={getGoogleOAuthLoginUrl()}
            className="flex-1 rounded-full bg-[#C5FF3D] px-5 py-3 text-center font-mono text-xs font-semibold uppercase tracking-wider text-[#070708]"
          >
            Switch Google Account
          </a>
          <Link
            to="/"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-[#23262C] px-5 py-3 font-mono text-xs uppercase tracking-wider text-[#F2F2ED]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Public Site
          </Link>
        </div>
      </div>
    </div>
  );
};
