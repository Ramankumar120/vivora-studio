import 'dotenv/config';
import {
  CareerJobType,
  PrismaClient,
  ProjectStatus,
  PublishStatus,
  SystemRoleKey,
  WorkMode,
} from '@prisma/client';
import { PERMISSIONS } from '@vyora/shared-types';

const SYSTEM_ROLES_SEED: Array<{
  key: SystemRoleKey;
  name: string;
  description: string;
  isSystem: boolean;
  isProtected: boolean;
  permissions: string[];
}> = [
  {
    key: 'OWNER',
    name: 'Studio Owner',
    description:
      'Full unrestricted control over VYORA Studio, administrators, roles, settings, and audit logs.',
    isSystem: true,
    isProtected: true,
    permissions: [...PERMISSIONS],
  },
  {
    key: 'ADMIN',
    name: 'Administrator',
    description: 'General studio administrator with explicitly granted operational permissions.',
    isSystem: true,
    isProtected: false,
    permissions: [
      'dashboard:view',
      'content:read',
      'content:write',
      'content:publish',
      'services:read',
      'services:write',
      'projects:read_all',
      'projects:write',
      'projects:assign',
      'team:read',
      'team:write',
      'inquiries:read',
      'inquiries:write',
      'inquiries:convert',
      'project_hiring:read',
      'project_hiring:write',
      'project_hiring:review',
      'careers:read',
      'careers:write',
      'careers:review',
      'media:read',
      'media:write',
      'media:private_read',
      'settings:read',
      'payments:read',
    ],
  },
  {
    key: 'PROJECT_MANAGER',
    name: 'Project Manager',
    description: 'Manages assigned client projects, deliverables, timelines, and project hiring.',
    isSystem: true,
    isProtected: false,
    permissions: [
      'dashboard:view',
      'projects:read_assigned',
      'projects:write',
      'projects:assign',
      'team:read',
      'project_hiring:read',
      'project_hiring:write',
      'project_hiring:review',
      'media:read',
      'media:write',
    ],
  },
  {
    key: 'HR_MANAGER',
    name: 'HR Manager',
    description: 'Manages studio careers, project-based hiring openings, and applicant pipelines.',
    isSystem: true,
    isProtected: false,
    permissions: [
      'dashboard:view',
      'careers:read',
      'careers:write',
      'careers:review',
      'careers:export',
      'project_hiring:read',
      'project_hiring:write',
      'project_hiring:review',
      'team:read',
      'team:write',
      'media:read',
      'media:private_read',
    ],
  },
  {
    key: 'FRONTEND_DEVELOPER',
    name: 'Frontend Developer',
    description: 'Accesses assigned project specifications, tech stacks, and project assets.',
    isSystem: true,
    isProtected: false,
    permissions: ['dashboard:view', 'projects:read_assigned', 'media:read'],
  },
  {
    key: 'BACKEND_DEVELOPER',
    name: 'Backend Developer',
    description: 'Accesses assigned project architecture, specifications, and project assets.',
    isSystem: true,
    isProtected: false,
    permissions: ['dashboard:view', 'projects:read_assigned', 'media:read'],
  },
  {
    key: 'UI_UX_DESIGNER',
    name: 'UI/UX Designer',
    description: 'Accesses assigned projects and manages visual design media.',
    isSystem: true,
    isProtected: false,
    permissions: ['dashboard:view', 'projects:read_assigned', 'media:read', 'media:write'],
  },
  {
    key: 'CONTENT_MANAGER',
    name: 'Content Manager',
    description: 'Manages website CMS copy, services, public case studies, and media library.',
    isSystem: true,
    isProtected: false,
    permissions: [
      'dashboard:view',
      'content:read',
      'content:write',
      'content:publish',
      'services:read',
      'services:write',
      'projects:read_all',
      'projects:write',
      'team:read',
      'media:read',
      'media:write',
    ],
  },
];

const DEFAULT_HOME_CONTENT = {
  layoutVersion: 'v2',
  hero: {
    eyebrow: 'VYORA® · WEBSITES · APPS · VIDEO · EST. 2026',
    headlineLine1: 'We Build Websites, Apps & Visuals',
    headlineLine2: 'That Make Brands',
    headlineAccent: 'Stand Out.',
    tagline: 'MAKE IDEAS MATTER.',
    subheadline:
      'VYORA Studio crafts modern & 3D websites, full-stack web & mobile applications, and high-retention video edits — engineered cleanly so your business looks sharp and converts.',
    primaryCtaLabel: 'Start a Project',
    primaryCtaTo: '/project-inquiry',
    secondaryCtaLabel: 'Explore Our Work',
    secondaryCtaTo: '/work',
    tertiaryCtaLabel: 'Join Our Team',
    tertiaryCtaTo: '/join-studio',
    craftPillars: [
      { code: '01', label: 'WEBSITE DEVELOPMENT', title: 'Modern, 3D & Full-Stack Sites' },
      { code: '02', label: 'APP DEVELOPMENT', title: 'Web Apps, SaaS & Mobile Products' },
      { code: '03', label: 'VIDEO EDITING', title: 'Reels, Launches & Motion Graphics' },
    ],
  },
  intro: {
    label: '01 / WHO WE ARE',
    heading: 'One studio uniting web engineering, app development, and cinematic video.',
    body: 'Most founders have to juggle three separate freelancers for their website, app, and launch videos. VYORA Studio brings modern web design, production software engineering, and crisp post-production together under one accountable team.',
  },
  stats: [
    { label: 'Core Studio Pillars', value: '03', visible: true },
    { label: 'Custom Code & Craft', value: '100%', visible: true },
    { label: 'Inquiry Response', value: '<24h', visible: true },
    { label: 'Founded & Active', value: '2026', visible: true },
  ],
  sectionsVisibility: {
    hero: true,
    intro: true,
    services: true,
    featuredProjects: true,
    pricing: true,
    approach: true,
    whyVyora: true,
    stats: true,
    teamPreview: true,
    ctaBanner: true,
  },
  sectionOrder: [
    'hero',
    'intro',
    'stats',
    'services',
    'featuredProjects',
    'pricing',
    'approach',
    'whyVyora',
    'teamPreview',
    'ctaBanner',
  ],
  ctaBanner: {
    eyebrow: 'READY TO LAUNCH?',
    heading: 'MAKE IDEAS MATTER.',
    body: 'Need a modern or 3D website, a custom web/mobile app, or sharp video editing? Tell us what you want to build and we will reply with a clear scope and quote.',
    buttonLabel: 'Submit Project Inquiry',
    buttonTo: '/project-inquiry',
  },
};

const DEFAULT_ABOUT_CONTENT = {
  heroTitle: 'WE BUILD WEBSITES, APPS & VISUAL STORIES THAT MAKE BRANDS UNFORGETTABLE.',
  heroSubtitle:
    'VYORA Studio is an independent digital creative studio uniting modern & 3D web development, full-stack application engineering, and crisp video editing.',
  storyTitle: 'WHO WE ARE',
  storyBody:
    'Founded in 2026, VYORA Studio removes the friction of hiring disconnected agencies. Founders and teams come to us when they need their website, application, and launch videos crafted with one unified creative standard.',
  visionTitle: 'VISION',
  visionBody:
    'To become the most dependable creative engineering partner for ambitious startups and creators — combining expressive modern & 3D design with fast, scalable production code.',
  missionTitle: 'MISSION',
  missionBody:
    'MAKE IDEAS MATTER. We translate raw product ideas into responsive websites, reliable web & mobile apps, and high-retention visual edits that win real customers.',
  values: [
    {
      code: '01',
      title: 'CLARITY FIRST, ZERO NOISE',
      description: 'Visitors should understand what your brand does within seconds on both mobile and desktop.',
    },
    {
      code: '02',
      title: 'PRODUCTION ENGINEERING',
      description: 'Type-safe APIs, relational databases, and fast frontends built for real-world traffic.',
    },
    {
      code: '03',
      title: 'CODE + MOTION COHESION',
      description: 'Your product interface, 3D showcases, and promo videos share one unmistakable visual language.',
    },
    {
      code: '04',
      title: 'OWNER CONTROL WITHOUT CODE',
      description: 'Every flagship platform includes an intuitive Admin Panel so your team can update content anytime.',
    },
  ],
};

export async function runSeed() {
  const prisma = new PrismaClient();
  try {
    console.log('Seeding VYORA Studio database...');

    for (const role of SYSTEM_ROLES_SEED) {
      await prisma.role.upsert({
        where: { name: role.name },
        update: {
          key: role.key,
          description: role.description,
          isSystem: role.isSystem,
          isProtected: role.isProtected,
          permissions: role.permissions,
        },
        create: role,
      });
    }

    await prisma.studioSettings.upsert({
      where: { id: 'singleton' },
      update: {},
      create: {
        id: 'singleton',
        studioName: 'VYORA Studio',
        shortName: 'VYORA',
        tagline: 'MAKE IDEAS MATTER.',
        descriptor: 'DESIGN · DEVELOPMENT · DIGITAL EXPERIENCES',
        establishedYear: '2026',
        primaryColor: '#C5FF3D',
        backgroundColor: '#070708',
        textColor: '#F2F2ED',
        mutedColor: '#94969C',
        contactEmail: null,
        contactPhone: null,
        locationText: null,
        socialLinks: {},
        seoTitle: 'VYORA Studio — Independent Digital Creative Studio',
        seoDescription: 'MAKE IDEAS MATTER. Design, development, and futuristic digital experiences by VYORA Studio.',
        announcementBanner: {
          enabled: false,
          text: 'VYORA Studio is booking flagship engagements.',
          href: '/project-inquiry',
        },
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
        emailSettings: { notificationsEnabled: false },
      },
    });

    const cmsPages = [
      {
        slug: 'home',
        title: 'Homepage Content',
        draftPayload: DEFAULT_HOME_CONTENT,
        publishedPayload: DEFAULT_HOME_CONTENT,
        isPublished: true,
      },
      {
        slug: 'about',
        title: 'About Studio Content',
        draftPayload: DEFAULT_ABOUT_CONTENT,
        publishedPayload: DEFAULT_ABOUT_CONTENT,
        isPublished: true,
      },
      {
        slug: 'privacy',
        title: 'Privacy Policy',
        draftPayload: {
          heading: 'Privacy Policy',
          lastUpdated: '2026-01-01',
          sections: [
            {
              title: 'Information We Collect',
              body: 'VYORA Studio collects only the information you voluntarily provide through project inquiries, career applications, project-hiring applications, and direct studio communications.',
            },
            {
              title: 'How We Protect Your Data',
              body: 'Uploaded resumes, portfolios, and project attachments are stored in private access-controlled storage and are accessible only to authorized VYORA Studio personnel.',
            },
          ],
        },
        publishedPayload: {
          heading: 'Privacy Policy',
          lastUpdated: '2026-01-01',
          sections: [
            {
              title: 'Information We Collect',
              body: 'VYORA Studio collects only the information you voluntarily provide through project inquiries, career applications, project-hiring applications, and direct studio communications.',
            },
            {
              title: 'How We Protect Your Data',
              body: 'Uploaded resumes, portfolios, and project attachments are stored in private access-controlled storage and are accessible only to authorized VYORA Studio personnel.',
            },
          ],
        },
        isPublished: true,
      },
      {
        slug: 'terms',
        title: 'Terms of Use',
        draftPayload: {
          heading: 'Terms of Use',
          lastUpdated: '2026-01-01',
          sections: [
            {
              title: 'Studio Engagement Scope',
              body: 'Submitting a project inquiry or job application through this platform does not constitute a binding contract or guaranteed project acceptance until formally agreed in writing.',
            },
            {
              title: 'Intellectual Property',
              body: 'All VYORA Studio brand assets, visual systems, case studies, and original platform materials remain the intellectual property of VYORA Studio unless explicitly licensed.',
            },
          ],
        },
        publishedPayload: {
          heading: 'Terms of Use',
          lastUpdated: '2026-01-01',
          sections: [
            {
              title: 'Studio Engagement Scope',
              body: 'Submitting a project inquiry or job application through this platform does not constitute a binding contract or guaranteed project acceptance until formally agreed in writing.',
            },
            {
              title: 'Intellectual Property',
              body: 'All VYORA Studio brand assets, visual systems, case studies, and original platform materials remain the intellectual property of VYORA Studio unless explicitly licensed.',
            },
          ],
        },
        isPublished: true,
      },
    ];

    for (const page of cmsPages) {
      const existing = await prisma.sitePageContent.findUnique({ where: { slug: page.slug } });
      if (!existing) {
        await prisma.sitePageContent.create({
          data: { ...page, publishedAt: new Date() },
        });
      } else if (page.slug === 'home') {
        const pub = existing.publishedPayload as Record<string, any> | null;
        const hero = (pub?.hero || {}) as Record<string, any>;
        if (hero.headlineLine1 === 'DESIGNING FUTURES' && !pub?.layoutVersion) {
          await prisma.sitePageContent.update({
            where: { slug: 'home' },
            data: {
              draftPayload: DEFAULT_HOME_CONTENT,
              publishedPayload: DEFAULT_HOME_CONTENT,
              publishedAt: new Date(),
            },
          });
        }
      } else if (page.slug === 'about') {
        const pub = existing.publishedPayload as Record<string, any> | null;
        if (pub?.heroTitle === 'WE ARCHITECT DIGITAL EXPERIENCES THAT COMMAND ATTENTION.') {
          await prisma.sitePageContent.update({
            where: { slug: 'about' },
            data: {
              draftPayload: DEFAULT_ABOUT_CONTENT,
              publishedPayload: DEFAULT_ABOUT_CONTENT,
              publishedAt: new Date(),
            },
          });
        }
      }
    }

    const servicesSeed = [
      {
        slug: 'brand-experience-direction',
        legacyTitle: 'Creative Direction & Digital Brand Systems',
        title: 'Modern & Responsive Website Development',
        subtitle: 'Landing pages, business websites & conversion UI',
        description:
          'Custom-designed, fast-loading websites tailored for startups, creators, and growing companies — built cleanly for both mobile phones and wide desktops with zero generic templates.',
        deliverables: ['Custom Responsive UI', 'Mobile-First Speed', 'SEO & Metadata Setup', 'Contact & Lead Forms'],
        processSteps: [
          { step: '01', title: 'Discovery & Positioning', detail: 'Clarify your offer, target client, and visual direction.' },
          { step: '02', title: 'Design & Wireframes', detail: 'Author custom layouts, typography, and motion beats.' },
          { step: '03', title: 'Build & Launch', detail: 'Ship fast production code with analytics and full ownership.' },
        ],
        startingPrice: 18000,
        currency: 'INR',
        customQuotation: true,
        displayOrder: 1,
        status: PublishStatus.PUBLISHED,
        featured: true,
        iconName: 'Code2',
      },
      {
        slug: 'interactive-3d-web-platforms',
        legacyTitle: 'Interactive 3D & Flagship Web Platforms',
        title: 'Interactive 3D & Flagship Web + CMS Platforms',
        subtitle: 'Three.js visuals, GSAP motion & integrated Admin CMS',
        description:
          'Stand-out interactive websites combining lightweight WebGL / GSAP motion with a full Admin Panel so your team can update text, projects, and pricing without touching code.',
        deliverables: ['Custom 3D & Motion Choreography', 'Integrated Admin CMS Panel', 'Dynamic Project & Service Pages', 'Core Web Vitals Optimization'],
        processSteps: [
          { step: '01', title: 'Spatial Storyboarding', detail: 'Plan scroll beats, interactive sections, and mobile responsiveness.' },
          { step: '02', title: '3D & CMS Engineering', detail: 'Build responsive Three.js/GSAP visuals connected to PostgreSQL CMS.' },
          { step: '03', title: 'Device QA & Tuning', detail: 'Verify smooth rendering across phones, tablets, and desktops.' },
        ],
        startingPrice: 45000,
        currency: 'INR',
        customQuotation: true,
        displayOrder: 2,
        status: PublishStatus.PUBLISHED,
        featured: true,
        iconName: 'Box',
      },
      {
        slug: 'full-stack-product-engineering',
        legacyTitle: 'Full-Stack Product & Platform Engineering',
        title: 'Web & Mobile Application Development',
        subtitle: 'SaaS dashboards, client portals & scalable apps',
        description:
          'End-to-end web and mobile applications built with TypeScript, React, NestJS, and PostgreSQL — featuring Google OAuth/auth, role permissions, file uploads, and API integrations.',
        deliverables: ['System & DB Architecture', 'Auth, RBAC & Dashboards', 'Cloud Media & Emails', 'Automated Tests & CI/CD'],
        processSteps: [
          { step: '01', title: 'Architecture Blueprint', detail: 'Define user roles, security boundaries, and API contracts.' },
          { step: '02', title: 'Iterative Sprints', detail: 'Ship tested vertical slices with transparent weekly demos.' },
          { step: '03', title: 'Production Hardening', detail: 'Health probes, caching, Docker/cloud deploy, and handover.' },
        ],
        startingPrice: 85000,
        currency: 'INR',
        customQuotation: true,
        displayOrder: 3,
        status: PublishStatus.PUBLISHED,
        featured: true,
        iconName: 'Cpu',
      },
      {
        slug: 'video-editing-motion-production',
        legacyTitle: '',
        title: 'Video Editing & Motion Graphics',
        subtitle: 'Reels, YouTube edits & SaaS product launch films',
        description:
          'Retention-focused video editing crafted to match your digital brand — from crisp Instagram Reels and YouTube Shorts to animated app walkthroughs and product launch promos.',
        deliverables: ['Reels & Shorts Packs', 'Product Launch Films', 'Motion Typography & UI Mockups', 'Sound Design & Color Grade'],
        processSteps: [
          { step: '01', title: 'Brief & Footage Review', detail: 'Align on hook, pacing, music mood, and target platform aspect ratios.' },
          { step: '02', title: 'Cut & Motion Pass', detail: 'Assemble rough cut, kinetic captions, UI animations, and SFX.' },
          { step: '03', title: 'Polish & Delivery', detail: 'Apply color grade, incorporate revisions, and deliver crisp 4K/vertical masters.' },
        ],
        startingPrice: 8000,
        currency: 'INR',
        customQuotation: true,
        displayOrder: 4,
        status: PublishStatus.PUBLISHED,
        featured: true,
        iconName: 'Clapperboard',
      },
    ];

    for (const service of servicesSeed) {
      const { legacyTitle, ...serviceData } = service;
      const existing = await prisma.service.findUnique({ where: { slug: serviceData.slug } });
      if (!existing) {
        await prisma.service.create({ data: serviceData });
      } else if (legacyTitle && existing.title === legacyTitle) {
        await prisma.service.update({
          where: { slug: serviceData.slug },
          data: serviceData,
        });
      }
    }

    const projectsSeed = [
      {
        slug: 'kinetix-spatial-audio-os',
        name: 'AETHER AUDIO — Spatial Sound Engine',
        clientName: 'VYORA Studio Concept Lab',
        clientPublic: true,
        industry: 'Audio Technology',
        category: 'Interactive 3D & WebGL',
        summary: 'A real-time WebGL acoustic visualizer and flagship launch platform for next-generation spatial headphones.',
        description:
          'VYORA Studio engineered an interactive 3D listening room where visitors manipulate acoustic fields directly in the browser.',
        objectives: 'Deliver sub-2-second initial interaction while showcasing spatial acoustic geometry in real time.',
        outcomes: 'Flagship showcase demonstrating 60fps shader choreography on desktop with zero-jank mobile fallback.',
        scope: 'Creative Direction, 3D WebGL Engine, Motion System, Full-Stack Platform',
        deliverables: ['Interactive Launch Site', 'Custom WebGL Visualizer', 'CMS Publishing Engine'],
        techStack: ['React', 'TypeScript', 'Three.js', 'GSAP', 'NestJS', 'PostgreSQL'],
        requiredSkills: ['WebGL', 'TypeScript', 'Creative Direction'],
        caseStudy: 'Built by VYORA Studio to demonstrate tactile 3D interaction with editorial clarity.',
        timelineLabel: '10 Weeks',
        status: ProjectStatus.COMPLETED,
        isFeatured: true,
        isPublic: true,
        seoTitle: 'AETHER AUDIO Case Study — VYORA Studio',
        seoDescription: 'Interactive 3D acoustic flagship engineered by VYORA Studio.',
      },
      {
        slug: 'monolith-fintech-terminal',
        name: 'MONOLITH VAULT — Institutional Treasury UI',
        clientName: 'VYORA Studio Concept Lab',
        clientPublic: true,
        industry: 'Financial Infrastructure',
        category: 'Product Engineering',
        summary: 'High-contrast institutional treasury command center pairing surgical data density with calm motion.',
        description:
          'Designed and engineered a modular multi-currency treasury workbench featuring real-time liquidity telemetry and strict RBAC.',
        objectives: 'Eliminate cognitive overload across complex multi-approval financial workflows.',
        outcomes: 'Unified role-aware workspace with keyboard-first navigation and deterministic audit logging.',
        scope: 'UX Architecture, Design System, Full-Stack Engineering',
        deliverables: ['Design System', 'RBAC Workbench', 'Audit Engine'],
        techStack: ['React', 'Tailwind CSS', 'NestJS', 'Prisma', 'PostgreSQL', 'Redis'],
        requiredSkills: ['Product Design', 'NestJS', 'PostgreSQL'],
        caseStudy: 'Demonstrates VYORA Studio capability in uniting dark-mode design systems with mission-critical backend security.',
        timelineLabel: '14 Weeks',
        status: ProjectStatus.COMPLETED,
        isFeatured: true,
        isPublic: true,
        seoTitle: 'MONOLITH VAULT Case Study — VYORA Studio',
        seoDescription: 'Institutional treasury product architecture by VYORA Studio.',
      },
      {
        slug: 'solstice-kinetic-architecture',
        name: 'SOLSTICE PAVILION — Cultural Exhibition Archive',
        clientName: 'VYORA Studio Concept Lab',
        clientPublic: true,
        industry: 'Architecture & Culture',
        category: 'Digital Flagship',
        summary: 'Editorial archive and exhibition companion transforming architectural monographs into a living timeline.',
        description:
          'An editorial platform built for seamless reading, gallery inspection, and curatorial publishing managed via the integrated CMS.',
        objectives: 'Empower curators to publish exhibitions without developer intervention.',
        outcomes: 'Zero-code curatorial workflow paired with fluid page transitions and adaptive typography.',
        scope: 'Art Direction, Editorial Frontend, Custom Headless CMS',
        deliverables: ['Editorial Web Platform', 'Curatorial CMS', 'Media Pipeline'],
        techStack: ['React', 'Lenis', 'Framer Motion', 'NestJS', 'S3 Storage'],
        requiredSkills: ['Editorial Design', 'React', 'CMS Engineering'],
        caseStudy: 'A showcase of VYORA Studio editorial restraint and CMS-driven publishing architecture.',
        timelineLabel: '8 Weeks',
        status: ProjectStatus.COMPLETED,
        isFeatured: true,
        isPublic: true,
        seoTitle: 'SOLSTICE PAVILION Case Study — VYORA Studio',
        seoDescription: 'Editorial cultural archive engineered by VYORA Studio.',
      },
    ];

    const createdProjects = [];
    for (const project of projectsSeed) {
      const p = await prisma.project.upsert({
        where: { slug: project.slug },
        update: {},
        create: { ...project, completedAt: new Date('2026-06-15T00:00:00Z') },
      });
      createdProjects.push(p);
    }

    const existingTeamCount = await prisma.teamMemberProfile.count();
    if (existingTeamCount === 0) {
      await prisma.teamMemberProfile.createMany({
        data: [
          {
            name: 'Creative Direction Practice',
            roleTitle: 'Brand & Spatial Direction',
            department: 'Design',
            bio: 'Leads brand systems, art direction, typography, and cinematic interaction choreography across VYORA Studio launches.',
            skills: ['Art Direction', 'Typography', 'Design Systems', 'Spatial UI'],
            availability: 'ACTIVE',
            isPublic: true,
            displayOrder: 1,
          },
          {
            name: 'Interactive Graphics Practice',
            roleTitle: 'WebGL & Motion Engineering',
            department: 'Creative Tech',
            bio: 'Crafts real-time Three.js environments, custom shaders, and scroll-choreographed storytelling tuned for smooth performance.',
            skills: ['Three.js', 'React Three Fiber', 'GSAP', 'GLSL Shaders'],
            availability: 'ACTIVE',
            isPublic: true,
            displayOrder: 2,
          },
          {
            name: 'Platform Engineering Practice',
            roleTitle: 'Full-Stack & Security Architecture',
            department: 'Engineering',
            bio: 'Architects resilient TypeScript APIs, PostgreSQL data models, role-based security, and scalable cloud infrastructure.',
            skills: ['TypeScript', 'NestJS', 'PostgreSQL', 'Redis', 'Security'],
            availability: 'ACTIVE',
            isPublic: true,
            displayOrder: 3,
          },
        ],
      });
    }

    await prisma.careerOpening.upsert({
      where: { slug: 'senior-creative-frontend-engineer' },
      update: {},
      create: {
        slug: 'senior-creative-frontend-engineer',
        title: 'Senior Creative Frontend Engineer',
        department: 'Engineering & Interactive',
        description:
          'Join VYORA Studio to build flagship interactive web experiences combining React, TypeScript, GSAP, and Three.js.',
        responsibilities: [
          'Architect modular React & TypeScript interfaces for client flagships',
          'Choreograph smooth scroll and micro-interaction systems with GSAP and Lenis',
        ],
        requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'GSAP or Three.js'],
        optionalSkills: ['GLSL', 'NestJS'],
        experienceLevel: '4+ years',
        compensationRange: 'Competitive · Role-dependent',
        jobType: CareerJobType.FULL_TIME,
        workMode: WorkMode.REMOTE,
        locationText: 'Remote / Global',
        vacancies: 1,
        status: PublishStatus.PUBLISHED,
      },
    });

    if (createdProjects[0]) {
      await prisma.projectHiringOpening.upsert({
        where: { slug: 'webgl-shader-specialist-sprint' },
        update: {},
        create: {
          slug: 'webgl-shader-specialist-sprint',
          projectId: createdProjects[0].id,
          roleTitle: 'WebGL & Shader Specialist (Project Contributor)',
          description:
            'Collaborate with VYORA Studio on an upcoming spatial product launch requiring custom post-processing shaders.',
          responsibilities: [
            'Author custom Three.js / React Three Fiber materials and reactive lighting',
            'Optimize draw calls and texture compression for broad hardware support',
          ],
          requiredSkills: ['Three.js', 'React Three Fiber', 'GLSL'],
          experienceLevel: '3+ years',
          headcount: 1,
          durationLabel: '6 Weeks',
          compensation: 'Project milestone fee',
          workMode: WorkMode.REMOTE,
          status: PublishStatus.PUBLISHED,
        },
      });
    }

    console.log('VYORA Studio seed complete.');
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  runSeed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
