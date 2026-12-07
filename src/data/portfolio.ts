export type SkillCategory = 'Frontend' | 'Backend & Core' | 'Mobile & Tools';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
}

export interface ProjectItem {
  id: string;
  title: string;
  role: string;
  summary: string;
  description: string;
  highlights: string[];
  tags: string[];
  githubUrl: string;
  liveUrl?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
}

export interface JourneyItem {
  id: string;
  category: 'Award' | 'Certificate' | 'Badge' | 'Project Demo' | 'Recognition' | 'Milestone';
  title: string;
  date: string;
  caption: string;
  imageUrl: string;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
}

export const profile = {
  name: 'Jhester Dimaandal',
  shortName: 'Jhester',
  role: 'Full-Stack Developer',
  headline: 'Full-stack web & mobile apps, built end to end.',
  tagline:
    'I build web and mobile applications end-to-end—figuring out how the front end, APIs, and data layer fit together cleanly so products feel effortless to use.',
  availability: 'Open for Freelance',
  location: 'Philippines · GMT+8',
  github: 'https://github.com/jasterdmndl',
  email: 'jhesterdimaandal123@gmail.com',
};

export const projects: ProjectItem[] = [
  {
    id: 'hydrop-deepo',
    title: 'Hydrop Deepo',
    role: 'Full-Stack',
    summary: 'Water depot operations, customer orders, and daily inventory management.',
    description:
      'Full-stack web application built to streamline water refilling depot operations—tracking customer orders, container circulation, and daily inventory from one unified interface.',
    highlights: [
      'Order intake and fulfillment workflow tailored for daily depot counter operations.',
      'Inventory tracking across refilling stock and customer container balances.',
      'Structured front-to-back JavaScript architecture connecting UI state with persistent records.',
    ],
    tags: ['Full-Stack', 'Web App', 'TypeScript'],
    githubUrl: 'https://github.com/jasterdmndl/Hydrop-Deepo',
  },
  {
    id: 'sa-fleur-boutique',
    title: 'SA Fleur Boutique',
    role: 'Frontend',
    summary: 'Floral boutique storefront and catalog showcase with clean browsing flow.',
    description:
      'Floral boutique web storefront and order showcase focused on clear product presentation, responsive browsing, and a smooth shopping flow from discovery to inquiry.',
    highlights: [
      'Editorial product presentation designed around bouquet collections and seasonal arrangements.',
      'Responsive storefront layout built for quick browsing on both mobile and desktop.',
      'Interactive catalog and cart-ready shopping flow in vanilla HTML, CSS, and JavaScript.',
    ],
    tags: ['Web App', 'HTML/CSS', 'JavaScript'],
    githubUrl: 'https://github.com/jasterdmndl/SA_Fleur_Boutique',
  },
  {
    id: 'mire-sunset-pos',
    title: 'Mire Sunset POS',
    role: 'Mobile & POS',
    summary: 'Flutter & Dart point-of-sale app for fast checkout and sales tracking.',
    description:
      'Point-of-Sale application engineered with Flutter and Dart for quick counter checkout, product catalog management, and daily sales tracking.',
    highlights: [
      'Touch-first order builder optimized for rapid item selection and quantity adjustments.',
      'Organized product catalog management with real-time cart totals and receipt summaries.',
      'Cross-platform Flutter & Dart codebase structured for reliable daily sales recording.',
    ],
    tags: ['Flutter', 'Dart', 'POS'],
    githubUrl: 'https://github.com/jasterdmndl/pos_flutte',
  },
  {
    id: 'campus-pulse',
    title: 'Campus Pulse',
    role: 'Full-Stack',
    summary: 'Student community platform for campus announcements, events, and updates.',
    description:
      'Campus community platform connecting students with announcements, upcoming events, and organization updates in one centralized feed.',
    highlights: [
      'Centralized feed for campus-wide announcements, events, and student updates.',
      'React front-end paired with a Node.js back-end for structured content delivery.',
      'Clear information hierarchy so students can scan timely updates without noise.',
    ],
    tags: ['Full-Stack', 'React', 'Node.js'],
    githubUrl: 'https://github.com/jasterdmndl/campuspulse',
  },
];

export const services: ServiceItem[] = [
  {
    id: 'web-apps',
    title: 'End-to-End Web Apps',
    description:
      'Full-stack builds from data modeling and REST APIs to responsive React & TypeScript interfaces ready for production.',
  },
  {
    id: 'mobile-pos',
    title: 'Mobile & POS Systems',
    description:
      'Cross-platform Flutter & Dart applications built for speed, tactile checkout flows, and dependable daily business operations.',
  },
  {
    id: 'frontend-craft',
    title: 'Frontend Craft & Polish',
    description:
      'Minimalist, high-contrast interfaces with intentional typography, dark/light theming, and smooth scroll choreography.',
  },
];

export const processSteps: ProcessStep[] = [
  {
    id: 'scope',
    title: 'Scope',
    description: 'Clarify core user flows, technical architecture, and realistic milestones before writing code.',
  },
  {
    id: 'build',
    title: 'Build',
    description: 'Ship working slices iteratively—front end and back end wired together early with clean commits.',
  },
  {
    id: 'ship',
    title: 'Ship',
    description: 'Verify responsiveness, polish interactions, and hand over clean, maintainable source code.',
  },
];

export const skills: SkillItem[] = [
  { id: 'typescript', name: 'TypeScript', category: 'Frontend' },
  { id: 'javascript', name: 'JavaScript', category: 'Frontend' },
  { id: 'react', name: 'React', category: 'Frontend' },
  { id: 'html', name: 'HTML', category: 'Frontend' },
  { id: 'css', name: 'CSS', category: 'Frontend' },
  { id: 'nodejs', name: 'Node.js', category: 'Backend & Core' },
  { id: 'python', name: 'Python', category: 'Backend & Core' },
  { id: 'java', name: 'Java', category: 'Backend & Core' },
  { id: 'flutter', name: 'Flutter', category: 'Mobile & Tools' },
  { id: 'dart', name: 'Dart', category: 'Mobile & Tools' },
  { id: 'git', name: 'Git', category: 'Mobile & Tools' },
];

export const journeyItems: JourneyItem[] = [
  {
    id: 'best-programmer-2024',
    category: 'Award',
    title: 'Best Programmer — STI SHS Expo 2024',
    date: 'Jun 2024',
    caption:
      'Awarded by STI College Batangas for outstanding programming during the Senior High School Expo 2024.',
    imageUrl: '/journey/best-programmer-cert.webp',
    objectFit: 'contain',
    objectPosition: 'center center',
  },
  {
    id: 'js-essentials-1-cert',
    category: 'Certificate',
    title: 'JavaScript Essentials 1 — Certificate',
    date: 'Oct 2026',
    caption:
      'Official Certificate of Completion from Cisco Networking Academy and OpenEDG JS Institute.',
    imageUrl: '/journey/js-essentials-1-certificate.png',
    objectFit: 'contain',
    objectPosition: 'center center',
  },
  {
    id: 'js-essentials-1-badge',
    category: 'Badge',
    title: 'JavaScript Essentials 1 — Verified Badge',
    date: 'Oct 2026',
    caption:
      'Verified student-level credential and Statement of Achievement in core JavaScript and algorithmic problem-solving.',
    imageUrl: '/journey/js-essentials-1-badge.png',
    objectFit: 'contain',
    objectPosition: 'center center',
  },
  {
    id: 'eduquiz-demo',
    category: 'Project Demo',
    title: 'EduQuiz Android App Demo',
    date: 'Jun 2024',
    caption:
      'Live Expo booth showcasing EduQuiz running across Android devices alongside the Java codebase in Android Studio and research manuscript.',
    imageUrl: '/journey/eduquiz-booth.jpg',
    objectFit: 'cover',
    objectPosition: 'center center',
  },
  {
    id: 'sti-expo-awards',
    category: 'Milestone',
    title: 'STI Expo 2024 — Multi-Award Sweep',
    date: 'Jun 2024',
    caption:
      'Holding Best Programmer, Best Application, Best Poster, and Best Brochure awards at STI College Batangas Expo 2024.',
    imageUrl: '/journey/sti-expo-awards.jpg',
    objectFit: 'cover',
    objectPosition: 'center 84%',
  },
  {
    id: 'bsu-web-systems',
    category: 'Recognition',
    title: 'BSU Web Systems Recognition',
    date: '2025',
    caption:
      'Certificate of Recognition at Batangas State University for building and presenting a full-stack Pet Grooming Appointment & POS Management System.',
    imageUrl: '/journey/bsu-web-systems.jpg',
    objectFit: 'cover',
    objectPosition: 'center 28%',
  },
  {
    id: 'shs-expo-panel',
    category: 'Milestone',
    title: 'SHS Expo Panel Presentation',
    date: 'May 2024',
    caption:
      'Presenting our application architecture and answering live technical Q&A on stage during STI SHS Expo 2024.',
    imageUrl: '/journey/shs-expo-panel.jpg',
    objectFit: 'cover',
    objectPosition: 'center 25%',
  },
  {
    id: 'capstone-defense',
    category: 'Milestone',
    title: 'Capstone & Research Defense',
    date: '2024',
    caption:
      'Post-defense milestone with the development team and faculty panelists after shipping and defending our student software project.',
    imageUrl: '/journey/capstone-defense.jpg',
    objectFit: 'cover',
    objectPosition: 'center 30%',
  },
];
