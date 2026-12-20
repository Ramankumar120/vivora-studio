import React, { useState } from 'react';
import { Link, NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import {
  Activity,
  Briefcase,
  Building2,
  FileText,
  FolderKanban,
  Image,
  Inbox,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  Settings,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Permission } from '@vyora/shared-types';
import { useAuth } from '../../context/AuthContext';
import { VyoraLogo } from '../brand/VyoraLogo';

interface AdminNavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
  permission: Permission;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, permission: 'dashboard:view' },
  { label: 'Homepage & CMS', to: '/admin/content', icon: FileText, permission: 'content:read' },
  { label: 'Services', to: '/admin/services', icon: Layers, permission: 'services:read' },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban, permission: 'projects:read_assigned' },
  { label: 'Inquiries', to: '/admin/inquiries', icon: Inbox, permission: 'inquiries:read' },
  { label: 'Team', to: '/admin/team', icon: Users, permission: 'team:read' },
  { label: 'Project Hiring', to: '/admin/project-hiring', icon: Building2, permission: 'project_hiring:read' },
  { label: 'Studio Careers', to: '/admin/careers', icon: Briefcase, permission: 'careers:read' },
  { label: 'Applications', to: '/admin/applications', icon: UserCheck, permission: 'careers:read' },
  { label: 'Media Library', to: '/admin/media', icon: Image, permission: 'media:read' },
  { label: 'Admin Users', to: '/admin/admin-users', icon: ShieldCheck, permission: 'admin_users:read' },
  { label: 'Roles & RBAC', to: '/admin/roles', icon: ShieldAlert, permission: 'roles:read' },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: Activity, permission: 'audit_logs:read' },
  { label: 'Studio Settings', to: '/admin/settings', icon: Settings, permission: 'settings:read' },
];

export const ProtectedAdminRoute: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070708] flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-[#C5FF3D]">
        Verifying VYORA Admin Session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin" state={{ from: location.pathname }} replace />;
  }

  return <>{children || <AdminLayout />}</>;
};

export const AdminLayout: React.FC = () => {
  const { user, hasPermission, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = ADMIN_NAV_ITEMS.filter((item) => {
    if (item.to === '/admin/projects') {
      return hasPermission('projects:read_all') || hasPermission('projects:read_assigned');
    }
    if (item.to === '/admin/applications') {
      return hasPermission('careers:read') || hasPermission('project_hiring:read');
    }
    return hasPermission(item.permission);
  });

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B0C0E] border-r border-[#23262C] p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" title="View Public Site">
            <VyoraLogo />
          </Link>
          <span className="rounded bg-[#C5FF3D]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#C5FF3D]">
            Admin
          </span>
        </div>

        <nav className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? 'bg-[#C5FF3D] text-[#070708] font-medium'
                      : 'text-[#94969C] hover:bg-[#16181C] hover:text-[#F2F2ED]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#23262C] pt-4 space-y-3">
        <div className="flex items-center gap-3">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="h-8 w-8 rounded-full border border-[#23262C]" />
          ) : (
            <div className="h-8 w-8 rounded-full bg-[#16181C] border border-[#23262C] flex items-center justify-center font-mono text-xs text-[#C5FF3D]">
              {user?.name?.slice(0, 2).toUpperCase() || 'AD'}
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-xs font-medium text-[#F2F2ED]">{user?.name}</div>
            <div className="truncate font-mono text-[10px] uppercase tracking-wider text-[#C5FF3D]">
              {user?.roleName}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            to="/"
            className="flex-1 rounded-lg border border-[#23262C] px-3 py-1.5 text-center font-mono text-[11px] uppercase tracking-wider text-[#94969C] hover:text-[#F2F2ED]"
          >
            Public Site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#23262C] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#94969C] hover:border-red-500/50 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#070708] text-[#F2F2ED] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full overflow-y-auto">{SidebarContent}</div>
          <div
            className="flex-1 bg-black/70"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 border-b border-[#23262C] bg-[#070708]/90 backdrop-blur px-6 py-3 flex items-center justify-between lg:hidden">
          <VyoraLogo />
          <button
            type="button"
            onClick={() => setSidebarOpen((p) => !p)}
            className="rounded-lg border border-[#23262C] p-2"
            aria-label="Toggle Admin Sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
