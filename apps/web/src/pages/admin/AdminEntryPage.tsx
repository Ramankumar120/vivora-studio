import React, { useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Shield, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { VyoraLogo } from '../../components/brand/VyoraLogo';

export const AdminEntryPage: React.FC = () => {
  const { user, loading, googleOAuthConfigured, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [loading, user, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070708] flex items-center justify-center font-mono text-xs uppercase tracking-[0.22em] text-[#C5FF3D]">
        Checking VYORA Studio Session...
      </div>
    );
  }

  if (user) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-[#070708] text-[#F2F2ED] vyora-grid-bg flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-[#23262C] bg-[#101113] p-8 sm:p-10 space-y-8">
        <div className="flex items-center justify-between">
          <VyoraLogo />
          <span className="rounded-full border border-[#23262C] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C5FF3D]">
            Private Gate
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-3xl font-bold">VYORA Admin Control</h1>
          <p className="text-sm text-[#94969C] leading-relaxed">
            Access is restricted to verified studio administrators with an active membership.
            Authentication is enforced exclusively via Google OAuth and server-managed HttpOnly sessions.
          </p>
        </div>

        {!googleOAuthConfigured && (
          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex gap-3 text-xs text-amber-200">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
            <div className="space-y-1">
              <div className="font-mono uppercase tracking-wider font-semibold">
                Google OAuth Credentials Required
              </div>
              <p className="text-amber-200/80">
                Configure <code>GOOGLE_CLIENT_ID</code>, <code>GOOGLE_CLIENT_SECRET</code>, and{' '}
                <code>OWNER_EMAIL</code> on the API server, then run owner bootstrap to enable sign-in.
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={loginWithGoogle}
          className="w-full inline-flex items-center justify-center gap-3 rounded-full bg-[#C5FF3D] px-6 py-4 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#070708] hover:opacity-95 transition-opacity"
        >
          <Shield className="h-4 w-4" />
          Verify Identity with Google
        </button>

        <div className="pt-2 border-t border-[#23262C] flex items-center justify-between text-xs text-[#94969C]">
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#C5FF3D]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to VYORA Studio
          </Link>
          <span className="font-mono text-[10px]">RBAC Protected</span>
        </div>
      </div>
    </div>
  );
};
