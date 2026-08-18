import type { UserProfile, ContactLead } from '../types';
import { mockProfiles } from '../data/mockProfile';
import { supabase, isSupabaseConfigured } from './supabaseClient';

const STORAGE_PREFIX = 'nfc_wallet_profile_';
const LEADS_PREFIX = 'nfc_wallet_leads_';

/**
 * Retrieves a user profile from Supabase DB (or falls back to localStorage / mockProfiles).
 */
export async function getProfile(username: string): Promise<UserProfile | undefined> {
  if (!username) return undefined;

  // 1. Try fetching from Supabase Database if API keys are configured
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', username)
        .single();

      if (data && !error) {
        return {
          id: data.id,
          name: data.name,
          title: data.title,
          company: data.company || '',
          bio: data.bio || '',
          avatarUrl: data.avatar_url || '',
          email: data.email || '',
          phone: data.phone || '',
          website: data.website || '',
          theme: data.theme || 'dark',
          customTheme: data.custom_theme || undefined,
          links: Array.isArray(data.links) ? data.links : [],
        };
      }
    } catch (err) {
      console.warn('Supabase fetch error, falling back to local storage:', err);
    }
  }

  // 2. LocalStorage Fallback
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${username}`);
    if (saved) {
      return JSON.parse(saved) as UserProfile;
    }
  } catch (error) {
    console.error('Error reading profile from localStorage:', error);
  }

  // 3. Mock Profile Fallback
  return mockProfiles[username];
}

/**
 * Persists an edited user profile to Supabase Database AND localStorage.
 */
export async function saveProfile(profile: UserProfile): Promise<void> {
  // Always update localStorage for instant/offline availability
  try {
    localStorage.setItem(
      `${STORAGE_PREFIX}${profile.id}`,
      JSON.stringify(profile)
    );
  } catch (error) {
    console.error('Error saving profile to localStorage:', error);
  }

  // Upsert into Supabase Database if configured
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase.from('profiles').upsert({
        id: profile.id,
        name: profile.name,
        title: profile.title,
        company: profile.company || null,
        bio: profile.bio || null,
        avatar_url: profile.avatarUrl || null,
        email: profile.email || null,
        phone: profile.phone || null,
        website: profile.website || null,
        theme: profile.theme || 'dark',
        custom_theme: profile.customTheme || null,
        links: profile.links || [],
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error('Supabase save error:', error.message);
      }
    } catch (err) {
      console.error('Failed to save profile to Supabase:', err);
    }
  }
}

/**
 * Resets a user profile back to default values.
 */
export async function resetProfile(username: string): Promise<void> {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${username}`);
  } catch (error) {
    console.error('Error resetting profile in localStorage:', error);
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('profiles').delete().eq('id', username);
    } catch (err) {
      console.error('Supabase delete error:', err);
    }
  }
}

/**
 * Saves a contact lead shared back by a public visitor.
 */
export async function saveLead(lead: ContactLead): Promise<void> {
  // 1. Save locally
  try {
    const existingKey = `${LEADS_PREFIX}${lead.profileId}`;
    const existingRaw = localStorage.getItem(existingKey);
    const existing: ContactLead[] = existingRaw ? JSON.parse(existingRaw) : [];
    existing.unshift(lead);
    localStorage.setItem(existingKey, JSON.stringify(existing));
  } catch (err) {
    console.error('Error saving lead to localStorage:', err);
  }

  // 2. Save to Supabase if configured
  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('leads').insert({
        id: lead.id,
        profile_id: lead.profileId,
        name: lead.name,
        email: lead.email,
        phone: lead.phone || null,
        company: lead.company || null,
        note: lead.note || null,
        created_at: lead.createdAt,
      });
    } catch (err) {
      console.error('Error saving lead to Supabase:', err);
    }
  }
}

/**
 * Retrieves all captured contact leads for a card owner.
 */
export async function getLeads(profileId: string): Promise<ContactLead[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('profile_id', profileId)
        .order('created_at', { ascending: false });

      if (data && !error) {
        return data.map((d: any) => ({
          id: d.id,
          profileId: d.profile_id,
          name: d.name,
          email: d.email,
          phone: d.phone || '',
          company: d.company || '',
          note: d.note || '',
          createdAt: d.created_at,
        }));
      }
    } catch (err) {
      console.warn('Supabase fetch leads error, fallback to local storage:', err);
    }
  }

  try {
    const existingRaw = localStorage.getItem(`${LEADS_PREFIX}${profileId}`);
    return existingRaw ? JSON.parse(existingRaw) : [];
  } catch (err) {
    return [];
  }
}
