export interface SocialLink {
  id: string;
  platform: string;
  url: string;
}

export interface CustomThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontFamily: 'Inter' | 'Outfit' | 'Roboto' | 'Playfair Display' | 'Fira Code';
  cardPattern: 'none' | 'dots' | 'grid' | 'waves' | 'mesh' | 'stripes';
  borderRadius: '0px' | '12px' | '20px' | '24px' | '28px' | '36px';
  glassmorphism: boolean;
}

export interface ContactLead {
  id: string;
  profileId: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  note?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  title: string;
  bio: string;
  avatarUrl: string;
  email?: string;
  phone?: string;
  company?: string;
  website?: string;
  theme?: 'dark' | 'light' | 'neon' | 'gold' | 'custom';
  customTheme?: CustomThemeConfig;
  links: SocialLink[];
}