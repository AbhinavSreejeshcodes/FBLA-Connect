export type ResourceCategory = 'all' | 'competitions' | 'handbooks';
export type ResourceBadgeTone = 'green' | 'blue';
export type ResourceIconName =
  | 'trophy-outline'
  | 'book-outline'
  | 'color-palette-outline'
  | 'clipboard-outline'
  | 'megaphone-outline'
  | 'globe-outline';

export type ResourceCard = {
  id: string;
  title: string;
  description: string;
  category: Exclude<ResourceCategory, 'all'>;
  icon: ResourceIconName;
  badge?: { label: string; tone: ResourceBadgeTone };
  details: string;
  highlights: string[];
  updatedAt: string;
};

export const CATEGORY_OPTIONS: { id: ResourceCategory; label: string }[] = [
  { id: 'all', label: 'All Resources' },
  { id: 'competitions', label: 'Competitions' },
  { id: 'handbooks', label: 'Handbooks' },
];

export const RESOURCE_CARDS: ResourceCard[] = [
  {
    id: 'competitive-events-guide',
    title: 'Competitive Events Guide',
    description: '2025–2026 guidelines for all events.',
    category: 'competitions',
    icon: 'trophy-outline',
    badge: { label: 'UPDATED', tone: 'green' },
    details:
      'The complete event guide includes objective updates, role-play timing, submission requirements, and judging rubrics for this season.',
    highlights: [
      'Event-by-event requirement changes',
      'New rubric weight distribution',
      'Presentation and role-play timing matrix',
      'Submission formatting checklist',
    ],
    updatedAt: 'Updated Feb 2026',
  },
  {
    id: 'chapter-management',
    title: 'Chapter Management',
    description: 'Manual for successful chapter operations.',
    category: 'handbooks',
    icon: 'book-outline',
    details:
      'A practical operations handbook with meeting structures, officer workflows, recruitment plans, and chapter growth checklists.',
    highlights: [
      'Officer role responsibilities',
      'Monthly meeting templates',
      'Recruitment and retention playbook',
      'Advisor communication tips',
    ],
    updatedAt: 'Updated Jan 2026',
  },
  {
    id: 'brand-identity-guide',
    title: 'Brand Identity Guide',
    description: 'Official logos, colors, and typography.',
    category: 'handbooks',
    icon: 'color-palette-outline',
    badge: { label: 'NEW', tone: 'blue' },
    details:
      'Use approved visual assets and copy guidelines to keep chapter communication consistent across posters, slides, and social media.',
    highlights: [
      'Logo clear-space and lockup rules',
      'Approved color and typography specs',
      'Do and do-not examples',
      'Social media caption tone guide',
    ],
    updatedAt: 'Updated Mar 2026',
  },
  {
    id: 'baa-checklist',
    title: 'Business Achievement',
    description: 'Requirement checklists for BAA tiers.',
    category: 'competitions',
    icon: 'clipboard-outline',
    details:
      'Track progress across Future, Business, and Leader levels with requirement checklists, portfolio suggestions, and advisor sign-off cues.',
    highlights: [
      'Tier-by-tier requirement breakdown',
      'Progress tracking worksheet',
      'Recommended evidence examples',
      'Advisor verification checklist',
    ],
    updatedAt: 'Updated Dec 2025',
  },
  {
    id: 'social-media-toolkit',
    title: 'Social Media Toolkit',
    description: 'Ready-to-use posts and assets.',
    category: 'handbooks',
    icon: 'megaphone-outline',
    details:
      'Launch chapter campaigns faster with editable post templates, event reminders, and engagement prompts designed for student audiences.',
    highlights: [
      'Event promo templates',
      'Story and reel copy starters',
      'Chapter announcement card layouts',
      'Hashtag and caption bank',
    ],
    updatedAt: 'Updated Nov 2025',
  },
  {
    id: 'nlc-2026-info',
    title: 'NLC 2026 Info',
    description: 'Travel and registration details.',
    category: 'competitions',
    icon: 'globe-outline',
    details:
      'Plan your chapter trip with deadlines, hotel blocks, transportation guidance, and registration timeline checkpoints in one place.',
    highlights: [
      'Key registration deadlines',
      'Hotel and travel planning notes',
      'Attendance and waiver reminders',
      'Competition day logistics',
    ],
    updatedAt: 'Updated Feb 2026',
  },
];
