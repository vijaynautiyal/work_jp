/**
 * Master Site Configuration
 * Centralized configuration for all hardcoded values across the application
 */

export const siteConfig = {
  // Site Information
  site: {
    name: 'NRV PUBLICATIONS',
    tagline: 'EXPLORE HEALTH SCIENCE',
    description: 'Leading platform for health science education and medical publications',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  },

  // Brand Colors
  colors: {
    primary: {
      navy: '#0A2540',
      blue: '#3B82F6',
      red: '#FF6B6B',
      orange: '#FF8E53',
    },
    text: {
      primary: '#232323',
      secondary: '#353535',
      muted: '#64748B',
      light: '#94A3B8',
    },
    background: {
      white: '#FFFFFF',
      lightBlue: '#F0F9FF',
      lightRed: '#FFF5F5',
    },
    border: {
      default: '#E5E7EB',
      light: '#F3F4F6',
    },
  },

  // Navigation Links
  navigation: {
    main: [
      { name: 'Books', href: '/contenttypes/books' },
      { name: 'Videos', href: '/contenttypes/videos' },
      { name: 'Journals', href: '/contenttypes/journals' },
      { name: 'Cases', href: '/contenttypes/cases' },
      { name: 'MCQs', href: '/contenttypes/mcqs' },
      { name: 'Reviews', href: '/contenttypes/reviews' },
    ],
    cta: [
      { label: 'Sign In', href: '/login', variant: 'outline' },
      { label: 'Sign Up', href: '/signup', variant: 'solid' },
    ],
  },

  // Company Information
  company: {
    address: 'B-3 EMCA House, 23/23B Ansari Road, Daryaganj, New Delhi 110 002, India',
    phone: '+91-11-23272143, +91-11-23272703, +91-11-23282021',
    email: 'info@jaypeebrothers.com',
  },

  // Social Media Links
  social: {
    facebook: '#',
    twitter: '#',
    linkedin: '#',
    instagram: '#',
    youtube: '#',
  },

  // Default Assets
  assets: {
    defaultBookCover: '/images/courses/JMEDS_Cover.jpeg',
    logo: '/nvr-logo.jpg',
  },

  // API Endpoints (if needed)
  api: {
    books: '/api/books',
    chapters: '/api/chapters',
    auth: '/api/auth',
  },

  // Feature Flags
  features: {
    enablePremiumContent: true,
    enableBookmarks: true,
    enableSharing: true,
    enableCitations: true,
  },

  // Authentication
  auth: {
    superUserEmail: 'superuser@gmail.com',
    storageKeys: {
      user: 'user',
      bookmark: 'bookmark',
      favourite: 'book:favourite',
    },
  },

  // Typography Scale
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif',
    sizes: {
      xs: '0.75rem',    // 12px
      sm: '0.875rem',   // 14px
      base: '1rem',     // 16px
      lg: '1.125rem',   // 18px
      xl: '1.25rem',    // 20px
      '2xl': '1.5rem',  // 24px
      '3xl': '1.875rem', // 30px
      '4xl': '2.25rem',  // 36px
      '5xl': '3rem',     // 48px
      '6xl': '3.75rem',  // 60px
    },
  },

  // Spacing Scale
  spacing: {
    xs: '0.5rem',   // 8px
    sm: '0.75rem',  // 12px
    md: '1rem',     // 16px
    lg: '1.5rem',   // 24px
    xl: '2rem',     // 32px
    '2xl': '3rem',  // 48px
    '3xl': '4rem',  // 64px
  },

  // Animation Durations
  animation: {
    fast: '150ms',
    base: '200ms',
    slow: '300ms',
    slower: '500ms',
  },

  // Breakpoints (Tailwind defaults)
  breakpoints: {
    sm: '640px',
    md: '768px',
    lg: '1024px',
    xl: '1280px',
    '2xl': '1536px',
  },

  // Content Settings
  content: {
    maxWidth: '1280px',
    readingWidth: '210mm', // A4 width
    readingPadding: '20mm',
  },

  // Chapter Settings
  chapter: {
    unlockConditions: {
      preliminary: true,
      index: true,
      chapter1: true,
      requiresAuth: (chapterNumber: number) => chapterNumber >= 2,
    },
    zoomLevels: {
      min: 0.5,
      max: 2.5,
      default: 1.0,
      fullscreen: 1.1,
      step: 0.1,
    },
  },
};

export type SiteConfig = typeof siteConfig;

export default siteConfig;
