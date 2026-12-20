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
  hero: {
    eyebrow: 'VYORA® · INDEPENDENT DIGITAL CREATIVE STUDIO · EST. 2026',
    headlineLine1: 'DESIGNING FUTURES',
    headlineLine2: 'THAT MOVE CULTURE.',
    tagline: 'MAKE IDEAS MATTER.',
    subheadline:
      'VYORA Studio crafts cinematic web platforms, interactive 3D worlds, and resilient full-stack digital products for ambitious brands.',
    primaryCtaLabel: 'Start a Project',
    primaryCtaTo: '/project-inquiry',
    secondaryCtaLabel: 'Explore Selected Work',
    secondaryCtaTo: '/work',
  },
  intro: {
    label: '01 / STUDIO MANIFESTO',
    heading: 'Where spatial storytelling meets production engineering.',
    body: 'We operate as a focused multidisciplinary collective across brand architecture, WebGL motion systems, and scalable product engineering. Every engagement is architected from first principles—zero templates, measurable velocity.',
  },
  stats: [
    { label: 'Disciplines Integrated', value: '04', visible: true },
    { label: 'Engineering Standard', value: '100%', visible: true },
    { label: 'Studio Architecture', value: '2026', visible: true },
    { label: 'Global Delivery', value: '24/7', visible: true },
  ],
  sectionsVisibility: {
    hero: true,
    intro: true,
    services: true,
    featuredProjects: true,
    stats: true,
    teamPreview: true,
    ctaBanner: true,
  },
  sectionOrder: ['hero', 'intro', 'stats', 'services', 'featuredProjects', 'teamPreview', 'ctaBanner'],
  ctaBanner: {
    eyebrow: 'READY TO BUILD?',
    heading: 'MAKE IDEAS MATTER.',
    body: 'Share your product vision, timeline, and objectives. Our creative directors and principal engineers will scope an actionable roadmap.',
    buttonLabel: 'Submit Project Inquiry',
    buttonTo: '/project-inquiry',
  },
};

const DEFAULT_ABOUT_CONTENT = {
  heroTitle: 'WE ARCHITECT DIGITAL EXPERIENCES THAT COMMAND ATTENTION.',
  heroSubtitle:
    'VYORA Studio is an independent digital creative studio uniting spatial design, interaction craft, and modern software engineering.',
  storyTitle: 'OUR STORY',
  storyBody:
    'Founded in 2026, VYORA Studio was built to bridge the divide between experimental creative direction and dependable production engineering.',
  visionTitle: 'VISION',
  visionBody:
    'To set a benchmark for independent digital studios where kinetic aesthetics, 3D web craft, and enterprise-grade engineering operate as one cohesive discipline.',
  missionTitle: 'MISSION',
  missionBody:
    'MAKE IDEAS MATTER. We partner with founders, cultural institutions, and forward-thinking product teams to turn ambitious concepts into enduring digital flagships.',
  values: [
    {
      code: '01',
      title: 'ORIGINALITY OVER IMITATION',
      description: 'Every visual system, motion curve, and architecture is authored specifically for the problem at hand.',
    },
    {
      code: '02',
      title: 'PRECISION AT EVERY LAYER',
      description: 'From GPU shader performance to relational database integrity, craftsmanship lives in the details.',
    },
    {
      code: '03',
      title: 'TRANSPARENT COLLABORATION',
      description: 'Clear scopes, measurable milestones, and direct access to the people building your product.',
    },
    {
      code: '04',
      title: 'PERFORMANCE AS A FEATURE',
      description: 'Cinematic experiences should still load fast, adapt gracefully across devices, and respect accessibility.',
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
      await prisma.sitePageContent.upsert({
        where: { slug: page.slug },
        update: {},
        create: { ...page, publishedAt: new Date() },
      });
    }

    const servicesSeed = [
      {
        slug: 'brand-experience-direction',
        title: 'Creative Direction & Digital Brand Systems',
        subtitle: 'Visual architecture for category-defining brands',
        description:
          'We build kinetic brand identities, typographic systems, and expressive art direction engineered specifically for interactive digital flagships.',
        deliverables: ['Visual Identity System', 'Interactive Design Language', 'Motion Choreography', 'Design Tokens'],
        processSteps: [
          { step: '01', title: 'Discovery & Positioning', detail: 'Audit category conventions and define sharp visual territory.' },
          { step: '02', title: 'Kinetic Prototyping', detail: 'Validate typography, contrast, and motion language in live browser prototypes.' },
          { step: '03', title: 'System Handoff', detail: 'Deliver production Figma tokens and reusable interactive primitives.' },
        ],
        startingPrice: 12000,
        currency: 'USD',
        customQuotation: true,
        displayOrder: 1,
        status: PublishStatus.PUBLISHED,
        featured: true,
        iconName: 'Sparkles',
      },
      {
        slug: 'interactive-3d-web-platforms',
        title: 'Interactive 3D & Flagship Web Platforms',
        subtitle: 'WebGL, GSAP choreography & editorial experiences',
        description:
          'Cinematic marketing flagships, product launches, and interactive storytelling powered by Three.js, React Three Fiber, and GPU-conscious motion.',
        deliverables: ['Custom 3D Scenes & Shaders', 'Scroll-Driven Narratives', 'Responsive Fallbacks', 'Core Web Vitals Optimization'],
        processSteps: [
          { step: '01', title: 'Spatial Storyboarding', detail: 'Map scroll beats, camera trajectories, and interaction states.' },
          { step: '02', title: 'Shader & Scene Engineering', detail: 'Build lightweight real-time 3D assets with reduced-motion fallbacks.' },
          { step: '03', title: 'Performance Tuning', detail: 'Profile frame budgets across desktop and mobile hardware.' },
        ],
        startingPrice: 18000,
        currency: 'USD',
        customQuotation: true,
        displayOrder: 2,
        status: PublishStatus.PUBLISHED,
        featured: true,
        iconName: 'Box',
      },
      {
        slug: 'full-stack-product-engineering',
        title: 'Full-Stack Product & Platform Engineering',
        subtitle: 'Resilient TypeScript architectures built to scale',
        description:
          'End-to-end web applications, custom CMS platforms, secure APIs, and data-intensive interfaces built with modern TypeScript, React, NestJS, and PostgreSQL.',
        deliverables: ['System Architecture', 'API & Database Design', 'Admin Control Panels', 'Automated QA & CI/CD'],
        processSteps: [
          { step: '01', title: 'Architecture Blueprint', detail: 'Define domain boundaries, security controls, and data models.' },
          { step: '02', title: 'Iterative Sprints', detail: 'Ship tested vertical slices with integrated security and observability.' },
          { step: '03', title: 'Production Hardening', detail: 'Load checks, caching strategy, and zero-downtime deployment.' },
        ],
        startingPrice: 25000,
        currency: 'USD',
        customQuotation: true,
        displayOrder: 3,
        status: PublishStatus.PUBLISHED,
        featured: true,
        iconName: 'Cpu',
      },
    ];

    for (const service of servicesSeed) {
      await prisma.service.upsert({
        where: { slug: service.slug },
        update: {},
        create: service,
      });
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
