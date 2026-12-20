export const BRAND_DEFAULTS = {
  studioName: 'VYORA Studio',
  shortName: 'VYORA',
  category: 'Independent Digital Creative Studio',
  tagline: 'MAKE IDEAS MATTER.',
  descriptor: 'DESIGN · DEVELOPMENT · DIGITAL EXPERIENCES',
  establishedYear: '2026',
  primaryBackground: '#070708',
  surfaceBackground: '#101113',
  primaryAccent: '#C5FF3D',
  primaryText: '#F2F2ED',
  secondaryText: '#94969C',
} as const;

export const PERMISSIONS = [
  'dashboard:view',
  'content:read',
  'content:write',
  'content:publish',
  'services:read',
  'services:write',
  'services:delete',
  'projects:read_all',
  'projects:read_assigned',
  'projects:write',
  'projects:delete',
  'projects:assign',
  'team:read',
  'team:write',
  'team:delete',
  'inquiries:read',
  'inquiries:write',
  'inquiries:delete',
  'inquiries:convert',
  'project_hiring:read',
  'project_hiring:write',
  'project_hiring:review',
  'careers:read',
  'careers:write',
  'careers:review',
  'careers:export',
  'media:read',
  'media:write',
  'media:delete',
  'media:private_read',
  'settings:read',
  'settings:write',
  'admin_users:read',
  'admin_users:write',
  'admin_users:revoke',
  'roles:read',
  'roles:write',
  'roles:delete',
  'audit_logs:read',
  'payments:read',
  'payments:write',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const SYSTEM_ROLE_KEYS = [
  'OWNER',
  'ADMIN',
  'PROJECT_MANAGER',
  'HR_MANAGER',
  'FRONTEND_DEVELOPER',
  'BACKEND_DEVELOPER',
  'UI_UX_DESIGNER',
  'CONTENT_MANAGER',
  'CUSTOM_ROLE',
] as const;

export type SystemRoleKey = (typeof SYSTEM_ROLE_KEYS)[number];

export type AdminMembershipStatus = 'INVITED' | 'ACTIVE' | 'SUSPENDED' | 'REVOKED';

export type ProjectStatus =
  | 'PLANNING'
  | 'ACTIVE'
  | 'IN_REVIEW'
  | 'COMPLETED'
  | 'ARCHIVED'
  | 'ON_HOLD';

export type InquiryStatus =
  | 'NEW'
  | 'REVIEWING'
  | 'DISCUSSION'
  | 'PROPOSAL_SENT'
  | 'APPROVED'
  | 'REJECTED'
  | 'ARCHIVED';

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'REVIEWING'
  | 'SHORTLISTED'
  | 'SELECTED'
  | 'REJECTED'
  | 'ARCHIVED';

export type CareerJobType =
  | 'FULL_TIME'
  | 'PART_TIME'
  | 'CONTRACT'
  | 'INTERNSHIP'
  | 'FREELANCE';

export type WorkMode = 'REMOTE' | 'HYBRID' | 'ONSITE';

export type PublishStatus = 'DRAFT' | 'PUBLISHED' | 'CLOSED' | 'ARCHIVED';

export type PaymentStatus = 'PENDING' | 'INVOICED' | 'PAID' | 'FAILED' | 'REFUNDED' | 'CANCELLED';

export interface AuthUserSummary {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  membershipId: string;
  membershipStatus: AdminMembershipStatus;
  roleKey: SystemRoleKey;
  roleName: string;
  isOwner: boolean;
  permissions: Permission[];
}

export interface PublicStudioSettings {
  studioName: string;
  shortName: string;
  tagline: string;
  descriptor: string;
  establishedYear: string;
  logoUrl: string | null;
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  contactEmail: string | null;
  contactPhone: string | null;
  locationText: string | null;
  socialLinks: Record<string, string>;
  seoTitle: string;
  seoDescription: string;
  announcementBanner: {
    enabled: boolean;
    text: string;
    href?: string;
  } | null;
  footerConfig: {
    copyrightText: string;
    columns: Array<{
      title: string;
      links: Array<{ label: string; to: string }>;
    }>;
  };
  navigationLinks: Array<{ label: string; to: string; visible: boolean }>;
}
