import type { UserProfile } from '../types';

/**
 * Generates a vCard (v3.0) compliant string for a given user profile.
 * RFC 2426 format recognized natively by iOS Contacts & Android Contacts.
 */
export function generateVCard(profile: UserProfile): string {
  const nameParts = profile.name.split(' ');
  const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
  const firstName = nameParts[0] || '';

  const vCardLines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${lastName};${firstName};;;`,
    `FN:${profile.name}`,
  ];

  if (profile.company) {
    vCardLines.push(`ORG:${profile.company}`);
  }

  if (profile.title) {
    vCardLines.push(`TITLE:${profile.title}`);
  }

  if (profile.email) {
    vCardLines.push(`EMAIL;TYPE=INTERNET,WORK:${profile.email}`);
  }

  if (profile.phone) {
    vCardLines.push(`TEL;TYPE=CELL,VOICE:${profile.phone}`);
  }

  if (profile.website) {
    vCardLines.push(`URL:${profile.website}`);
  }

  if (profile.bio) {
    vCardLines.push(`NOTE:${profile.bio.replace(/\n/g, ' ')}`);
  }

  // Include social links in vCard URL fields
  profile.links.forEach((link) => {
    vCardLines.push(`URL;TYPE=${link.platform.toUpperCase()}:${link.url}`);
  });

  vCardLines.push('END:VCARD');

  return vCardLines.join('\r\n');
}

/**
 * Triggers an immediate browser download of the user's .vcf contact file.
 */
export function downloadVCard(profile: UserProfile): void {
  const vCardData = generateVCard(profile);
  const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  const fileName = `${profile.name.toLowerCase().replace(/\s+/g, '_')}_contact.vcf`;
  link.setAttribute('download', fileName);

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
