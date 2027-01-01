import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StudioProvider } from './context/StudioContext';
import { AuthProvider } from './context/AuthContext';
import { CustomCursor } from './components/motion/CustomCursor';
import { VyoraBootSequence } from './components/motion/VyoraBootSequence';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout, ProtectedAdminRoute } from './components/layout/AdminLayout';

// Public Pages (route-level code splitting)
const HomePage = lazy(() => import('./pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('./pages/public/AboutPage').then((m) => ({ default: m.AboutPage })));
const ServicesPage = lazy(() => import('./pages/public/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const WorkPage = lazy(() => import('./pages/public/WorkPage').then((m) => ({ default: m.WorkPage })));
const ProjectDetailPage = lazy(() => import('./pages/public/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })));
const TeamPage = lazy(() => import('./pages/public/TeamPage').then((m) => ({ default: m.TeamPage })));
const JoinStudioPage = lazy(() => import('./pages/public/JoinStudioPage').then((m) => ({ default: m.JoinStudioPage })));
const CareersPage = lazy(() => import('./pages/public/CareersPage').then((m) => ({ default: m.CareersPage })));
const CareerDetailPage = lazy(() => import('./pages/public/CareerDetailPage').then((m) => ({ default: m.CareerDetailPage })));
const ProjectInquiryPage = lazy(() => import('./pages/public/ProjectInquiryPage').then((m) => ({ default: m.ProjectInquiryPage })));
const ContactPage = lazy(() => import('./pages/public/ContactPage').then((m) => ({ default: m.ContactPage })));
const LegalPage = lazy(() => import('./pages/public/LegalPage').then((m) => ({ default: m.LegalPage })));
const VioletDemoPage = lazy(() => import('./pages/public/VioletDemoPage').then((m) => ({ default: m.VioletDemoPage })));

// Admin Pages
const AdminEntryPage = lazy(() => import('./pages/admin/AdminEntryPage').then((m) => ({ default: m.AdminEntryPage })));
const AccessDeniedPage = lazy(() => import('./pages/admin/AccessDeniedPage').then((m) => ({ default: m.AccessDeniedPage })));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const ContentEditorPage = lazy(() => import('./pages/admin/ContentEditorPage').then((m) => ({ default: m.ContentEditorPage })));
const ServicesManagerPage = lazy(() => import('./pages/admin/ServicesManagerPage').then((m) => ({ default: m.ServicesManagerPage })));
const ProjectsManagerPage = lazy(() => import('./pages/admin/ProjectsManagerPage').then((m) => ({ default: m.ProjectsManagerPage })));
const TeamManagerPage = lazy(() => import('./pages/admin/TeamManagerPage').then((m) => ({ default: m.TeamManagerPage })));
const RolesManagerPage = lazy(() => import('./pages/admin/RolesManagerPage').then((m) => ({ default: m.RolesManagerPage })));
const ProjectHiringPage = lazy(() => import('./pages/admin/ProjectHiringPage').then((m) => ({ default: m.ProjectHiringPage })));
const CareersManagerPage = lazy(() => import('./pages/admin/CareersManagerPage').then((m) => ({ default: m.CareersManagerPage })));
const ApplicationsManagerPage = lazy(() => import('./pages/admin/ApplicationsManagerPage').then((m) => ({ default: m.ApplicationsManagerPage })));
const InquiriesManagerPage = lazy(() => import('./pages/admin/InquiriesManagerPage').then((m) => ({ default: m.InquiriesManagerPage })));
const MediaLibraryPage = lazy(() => import('./pages/admin/MediaLibraryPage').then((m) => ({ default: m.MediaLibraryPage })));
const StudioSettingsPage = lazy(() => import('./pages/admin/StudioSettingsPage').then((m) => ({ default: m.StudioSettingsPage })));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const AuditLogsPage = lazy(() => import('./pages/admin/AuditLogsPage').then((m) => ({ default: m.AuditLogsPage })));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center font-mono text-xs uppercase tracking-[0.22em] text-[#94969C]">
    Loading VYORA Studio...
  </div>
);

export function App() {
  return (
    <StudioProvider>
      <AuthProvider>
        <BrowserRouter>
          <VyoraBootSequence />
          <CustomCursor />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Public Website Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/work" element={<WorkPage />} />
                <Route path="/work/:slug" element={<ProjectDetailPage />} />
                <Route path="/team" element={<TeamPage />} />
                <Route path="/join-studio" element={<JoinStudioPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="/careers/:slug" element={<CareerDetailPage />} />
                <Route path="/project-inquiry" element={<ProjectInquiryPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/privacy" element={<LegalPage slug="privacy" />} />
                <Route path="/terms" element={<LegalPage slug="terms" />} />
              </Route>

              {/* Cosmic Violet Theme Preview Route */}
              <Route path="/demo" element={<VioletDemoPage />} />

              {/* Admin Entry & Access Denied */}
              <Route path="/admin" element={<AdminEntryPage />} />
              <Route path="/admin/access-denied" element={<AccessDeniedPage />} />

              {/* Protected Admin Panel Routes */}
              <Route
                element={
                  <ProtectedAdminRoute>
                    <AdminLayout />
                  </ProtectedAdminRoute>
                }
              >
                <Route path="/admin/dashboard" element={<DashboardPage />} />
                <Route path="/admin/content" element={<ContentEditorPage />} />
                <Route path="/admin/services" element={<ServicesManagerPage />} />
                <Route path="/admin/projects" element={<ProjectsManagerPage />} />
                <Route path="/admin/projects/new" element={<ProjectsManagerPage initialNew />} />
                <Route path="/admin/team" element={<TeamManagerPage />} />
                <Route path="/admin/roles" element={<RolesManagerPage />} />
                <Route path="/admin/project-hiring" element={<ProjectHiringPage />} />
                <Route path="/admin/careers" element={<CareersManagerPage />} />
                <Route path="/admin/applications" element={<ApplicationsManagerPage />} />
                <Route path="/admin/inquiries" element={<InquiriesManagerPage />} />
                <Route path="/admin/media" element={<MediaLibraryPage />} />
                <Route path="/admin/settings" element={<StudioSettingsPage />} />
                <Route path="/admin/admin-users" element={<AdminUsersPage />} />
                <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </StudioProvider>
  );
}

export default App;
