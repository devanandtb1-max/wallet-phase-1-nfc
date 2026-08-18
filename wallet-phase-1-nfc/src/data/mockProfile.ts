import type { UserProfile, CustomThemeConfig } from '../types/index';

export const defaultCustomTheme: CustomThemeConfig = {
  primaryColor: '#38bdf8',
  secondaryColor: '#818cf8',
  backgroundColor: '#0f172a',
  textColor: '#f8fafc',
  fontFamily: 'Outfit',
  cardPattern: 'mesh',
  borderRadius: '24px',
  glassmorphism: true,
};

export const mockProfiles: Record<string, UserProfile> = {
  alex: {
    id: 'alex',
    name: 'Alex Johnson',
    title: 'Product Designer',
    bio: 'Building digital experiences for the future.',
    avatarUrl:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 234-5678',
    company: 'InnovateX Labs',
    website: 'https://alexjohnson.design',
    theme: 'dark',
    customTheme: defaultCustomTheme,
    links: [
      { id: '1', platform: 'GitHub', url: 'https://github.com' },
      { id: '2', platform: 'LinkedIn', url: 'https://linkedin.com' },
    ],
  },
};