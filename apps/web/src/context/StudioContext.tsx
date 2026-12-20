import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BRAND_DEFAULTS, PublicStudioSettings } from '@vyora/shared-types';
import { apiRequest } from '../lib/api';

const FALLBACK_SETTINGS: PublicStudioSettings = {
  studioName: BRAND_DEFAULTS.studioName,
  shortName: BRAND_DEFAULTS.shortName,
  tagline: BRAND_DEFAULTS.tagline,
  descriptor: BRAND_DEFAULTS.descriptor,
  establishedYear: BRAND_DEFAULTS.establishedYear,
  logoUrl: null,
  primaryColor: BRAND_DEFAULTS.primaryAccent,
  backgroundColor: BRAND_DEFAULTS.primaryBackground,
  textColor: BRAND_DEFAULTS.primaryText,
  mutedColor: BRAND_DEFAULTS.secondaryText,
  contactEmail: null,
  contactPhone: null,
  locationText: null,
  socialLinks: {},
  seoTitle: 'VYORA Studio — Independent Digital Creative Studio',
  seoDescription: 'MAKE IDEAS MATTER. Design, development, and futuristic digital experiences by VYORA Studio.',
  announcementBanner: null,
  footerConfig: {
    copyrightText: '© 2026 VYORA Studio. All rights reserved.',
    columns: [
      {
        title: 'Studio',
        links: [
          { label: 'About', to: '/about' },
          { label: 'Services', to: '/services' },
          { label: 'Work', to: '/work' },
          { label: 'Team', to: '/team' },
        ],
      },
      {
        title: 'Collaborate',
        links: [
          { label: 'Start a Project', to: '/project-inquiry' },
          { label: 'Join the Studio', to: '/join-studio' },
          { label: 'Careers', to: '/careers' },
          { label: 'Contact', to: '/contact' },
        ],
      },
      {
        title: 'Legal',
        links: [
          { label: 'Privacy Policy', to: '/privacy' },
          { label: 'Terms of Use', to: '/terms' },
        ],
      },
    ],
  },
  navigationLinks: [
    { label: 'Work', to: '/work', visible: true },
    { label: 'Services', to: '/services', visible: true },
    { label: 'About', to: '/about', visible: true },
    { label: 'Team', to: '/team', visible: true },
    { label: 'Careers', to: '/careers', visible: true },
    { label: 'Contact', to: '/contact', visible: true },
  ],
};

interface StudioContextValue {
  settings: PublicStudioSettings;
  refreshSettings: () => Promise<void>;
  loaded: boolean;
}

const StudioContext = createContext<StudioContextValue>({
  settings: FALLBACK_SETTINGS,
  refreshSettings: async () => undefined,
  loaded: false,
});

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<PublicStudioSettings>(FALLBACK_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  const applyThemeTokens = (s: PublicStudioSettings) => {
    const root = document.documentElement;
    root.style.setProperty('--vyora-bg', s.backgroundColor || BRAND_DEFAULTS.primaryBackground);
    root.style.setProperty('--vyora-accent', s.primaryColor || BRAND_DEFAULTS.primaryAccent);
    root.style.setProperty('--vyora-text', s.textColor || BRAND_DEFAULTS.primaryText);
    root.style.setProperty('--vyora-muted', s.mutedColor || BRAND_DEFAULTS.secondaryText);
    if (s.seoTitle) {
      document.title = s.seoTitle;
    }
    if (s.logoUrl) {
      const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (iconLink) {
        iconLink.href = s.logoUrl;
      }
    }
  };

  const refreshSettings = useCallback(async () => {
    try {
      const data = await apiRequest<PublicStudioSettings>('/public/settings');
      setSettings(data);
      applyThemeTokens(data);
    } catch {
      applyThemeTokens(FALLBACK_SETTINGS);
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <StudioContext.Provider value={{ settings, refreshSettings, loaded }}>
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  return useContext(StudioContext);
}
