# 📱 NFC Smart Wallet — Phase 1 Complete Architecture & Educational Guide

Welcome to the **NFC Smart Wallet** codebase documentation! This comprehensive guide explains the architecture, design patterns, file structure, and technical implementation of every component in the system so you can easily understand, learn from, and extend the project.

---

## 🧭 Table of Contents
1. [Project Overview & Learning Goals](#1-project-overview--learning-goals)
2. [Tech Stack](#2-tech-stack)
3. [System Architecture Diagram](#3-system-architecture-diagram)
4. [File & Directory Structure](#4-file--directory-structure)
5. [Deep-Dive Code Explanation](#5-deep-dive-code-explanation)
   - [Domain Types (`src/types/index.ts`)](#-51-domain-types-srctypesindexts)
   - [Mock Data Registry (`src/data/mockProfile.ts`)](#-52-mock-data-registry-srcdatamockprofilets)
   - [LocalStorage Persistence Layer (`src/utils/storage.ts`)](#-53-localstorage-persistence-layer-srcutilsstoragets)
   - [vCard (`.vcf`) Generator (`src/utils/vcard.ts`)](#-54-vcard-vcf-generator-srcutilsvcardts)
   - [Web NFC API Writer (`src/utils/nfc.ts`)](#-55-web-nfc-api-writer-srcutilsnfcts)
   - [QR Code Sharing Modal (`src/components/QRCodeModal.tsx`)](#-56-qr-code-sharing-modal-srccomponentsqrcodemodalthtmltsx)
   - [3D Interactive Profile Card (`src/components/ProfileCard.tsx`)](#-57-3d-interactive-profile-card-srccomponentsprofilecardtsx)
   - [Profile Viewer Page (`src/pages/ProfilePage.tsx`)](#-58-profile-viewer-page-srcpagesprofilepagetsx)
   - [Profile Editor & Device Image Reader (`src/pages/EditProfilePage.tsx`)](#-59-profile-editor--device-image-reader-srcpageseditprofilepagetsx)
   - [React Router Configuration (`src/App.tsx`)](#-510-react-router-configuration-srcapptsx)
   - [Glassmorphism Design System & 3D CSS (`src/index.css`)](#-511-glassmorphism-design-system--3d-css-srcindexcss)
6. [How to Run & Test the Application](#6-how-to-run--test-the-application)
7. [Phase 2 Roadmap](#7-phase-2-roadmap)

---

## 1. Project Overview & Learning Goals

The **NFC Smart Wallet** is a mobile-first digital business card web application designed to allow professionals to share their digital identity instantly via:
- ⚡ **Physical NFC Tags / Cards** (using browser Web NFC API)
- 📥 **Native Phone Address Book Exports** (using RFC 2426 vCard `.vcf` downloads)
- 📱 **Dynamic 3D QR Codes** (for devices without NFC hardware)

### Key Educational Concepts Covered in Code:
- **React 19 & TypeScript Type Safety:** Clean interface design and module imports.
- **Client-Side Persistence:** `localStorage` manager with fallback to default mock profiles.
- **Device Hardware APIs:** Web NFC API (`NDEFReader`) for writing physical NFC tags in JavaScript.
- **File API (`FileReader`):** Converting local device image files into Base64 Data URIs (`data:image/...`).
- **Standard MIME File Downloads:** Creating dynamic `Blob` URLs for native vCard contact saving.
- **3D CSS & Glassmorphism:** CSS perspective, 180° `rotateY` card flip, backdrop blurs, and multi-theme CSS custom properties.

---

## 2. Tech Stack

- **Framework:** React 19
- **Language:** TypeScript 6
- **Build Tooling:** Vite 8
- **Routing:** React Router v7 (`react-router-dom`)
- **Utilities:** `qrcode` (for QR generation)
- **Styling:** Modern Vanilla CSS + Glassmorphism + Google Fonts (`Outfit` & `Inter`)

---

## 3. System Architecture Diagram

```mermaid
flowchart TD
    User([User Device / Browser]) --> Router[React Router DOM App.tsx]
    
    Router -->|Route: /user/:username| ProfilePage[ProfilePage.tsx]
    Router -->|Route: /user/:username/edit| EditPage[EditProfilePage.tsx]

    ProfilePage --> Storage[storage.ts LocalStorage / Mock Fallback]
    Storage --> ProfileCard[3D ProfileCard.tsx Component]

    EditPage --> DevicePicker[FileReader Base64 Device Photo Reader]
    EditPage --> Storage

    ProfileCard --> vCard[vcard.ts RFC 2426 .vcf Downloader]
    ProfileCard --> WebNFC[nfc.ts Web NFC NDEFReader Writer]
    ProfileCard --> QRModal[QRCodeModal.tsx QR Generator]

    vCard --> NativeContacts[Native iOS/Android Address Book]
    WebNFC --> PhysicalNFCTag[Physical NFC Sticker / Business Card]
    QRModal --> CameraScan[Phone Camera App]
```

---

## 4. File & Directory Structure

```
wallet-phase-1-nfc/
├── src/
│   ├── types/
│   │   └── index.ts          # Domain TypeScript interfaces (UserProfile, SocialLink)
│   ├── data/
│   │   └── mockProfile.ts    # Initial default profile dataset
│   ├── utils/
│   │   ├── storage.ts        # LocalStorage persistence manager with fallback
│   │   ├── vcard.ts          # vCard (.vcf) generator & browser downloader
│   │   └── nfc.ts            # Web NFC API (NDEFReader) tag writer helper
│   ├── components/
│   │   ├── ProfileCard.tsx   # 3D flippable card component (Front/Back faces & theme switcher)
│   │   └── QRCodeModal.tsx   # QR code modal dialog component
│   ├── pages/
│   │   ├── ProfilePage.tsx   # Dynamic profile viewer route handler
│   │   └── EditProfilePage.tsx # Interactive profile builder & device photo reader
│   ├── App.tsx               # Client-side router configuration
│   ├── main.tsx              # React entry point
│   └── index.css             # Glassmorphism design system, 3D CSS & themes
├── package.json              # Dependencies and build scripts
└── vite.config.ts            # Vite build configuration
```

---

## 5. Deep-Dive Code Explanation

### 🔹 5.1 Domain Types (`src/types/index.ts`)
Defines the strict TypeScript contracts for social links and user profiles.

```typescript
export interface SocialLink {
  id: string;
  platform: string;
  url: string;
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
  theme?: 'dark' | 'light' | 'neon' | 'gold';
  links: SocialLink[];
}
```
**Learning Note:** Making contact fields (`email?`, `phone?`, `theme?`) optional with `?` ensures backwards compatibility while allowing rich profiles.

---

### 🔹 5.2 Mock Data Registry (`src/data/mockProfile.ts`)
Provides initial default profiles when the user first visits the app before saving custom edits.

```typescript
import type { UserProfile } from '../types/index';

export const mockProfiles: Record<string, UserProfile> = {
  alex: {
    id: 'alex',
    name: 'Alex Johnson',
    title: 'Product Designer',
    bio: 'Building digital experiences for the future.',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 234-5678',
    company: 'InnovateX Labs',
    website: 'https://alexjohnson.design',
    theme: 'dark',
    links: [
      { id: '1', platform: 'GitHub', url: 'https://github.com' },
      { id: '2', platform: 'LinkedIn', url: 'https://linkedin.com' },
    ],
  },
};
```

---

### 🔹 5.3 LocalStorage Persistence Layer (`src/utils/storage.ts`)
Bridges client-side React state with `localStorage` so changes persist across page refreshes.

```typescript
import type { UserProfile } from '../types';
import { mockProfiles } from '../data/mockProfile';

const STORAGE_PREFIX = 'nfc_wallet_profile_';

export function getProfile(username: string): UserProfile | undefined {
  if (!username) return undefined;
  try {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${username}`);
    if (saved) return JSON.parse(saved) as UserProfile;
  } catch (error) {
    console.error('Error reading profile from localStorage:', error);
  }
  return mockProfiles[username];
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${profile.id}`, JSON.stringify(profile));
  } catch (error) {
    console.error('Error saving profile to localStorage:', error);
  }
}
```
**Learning Note:** Using `try...catch` guards against private browsing mode quota errors when writing to `localStorage`.

---

### 🔹 5.4 vCard (`.vcf`) Generator (`src/utils/vcard.ts`)
Creates a standard RFC 2426 electronic business card string and triggers an instant file download.

```typescript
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

  if (profile.company) vCardLines.push(`ORG:${profile.company}`);
  if (profile.title) vCardLines.push(`TITLE:${profile.title}`);
  if (profile.email) vCardLines.push(`EMAIL;TYPE=INTERNET,WORK:${profile.email}`);
  if (profile.phone) vCardLines.push(`TEL;TYPE=CELL,VOICE:${profile.phone}`);
  if (profile.website) vCardLines.push(`URL:${profile.website}`);
  if (profile.bio) vCardLines.push(`NOTE:${profile.bio.replace(/\n/g, ' ')}`);

  vCardLines.push('END:VCARD');
  return vCardLines.join('\r\n');
}

export function downloadVCard(profile: UserProfile): void {
  const vCardData = generateVCard(profile);
  const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${profile.name.toLowerCase().replace(/\s+/g, '_')}_contact.vcf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
```
**Learning Note:** Mobile operating systems (iOS Contacts & Android Contacts) automatically intercept `.vcf` Blob downloads and open the native *"Add to Contacts"* dialog!

---

### 🔹 5.5 Web NFC API Writer (`src/utils/nfc.ts`)
Utilizes Google Chrome's Web NFC API (`window.NDEFReader`) to write NDEF URL records onto physical NFC tags.

```typescript
export async function writeNfcUrl(url: string): Promise<NfcResult> {
  if (!isWebNfcSupported()) {
    return {
      success: false,
      message: 'Web NFC is not supported on this browser. NFC tag writing requires Chrome on Android.',
    };
  }

  try {
    const NDEFReaderClass = window.NDEFReader!;
    const writer = new NDEFReaderClass();

    await writer.write({
      records: [{ recordType: 'url', data: url }],
    });

    return { success: true, message: 'Successfully programmed NFC tag with profile link!' };
  } catch (error: any) {
    return { success: false, message: error?.message || 'Failed to write to NFC tag.' };
  }
}
```

---

### 🔹 5.6 QR Code Sharing Modal (`src/components/QRCodeModal.tsx`)
Generates dynamic QR codes using the `qrcode` package and provides a 1-click clipboard copy button.

```typescript
useEffect(() => {
  if (isOpen && profileUrl) {
    QRCode.toDataURL(profileUrl, { width: 280, margin: 2 })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => console.error(err));
  }
}, [isOpen, profileUrl]);
```

---

### 🔹 5.7 3D Interactive Profile Card (`src/components/ProfileCard.tsx`)
The centerpiece component featuring 3D perspective rotation, theme switching pills, front face (avatar & save contact), and back face (embedded QR code & social links).

```tsx
<div className="card-perspective">
  <div className={`card-3d-inner ${isFlipped ? 'is-flipped' : ''}`}>
    {/* FRONT FACE */}
    <div className={`card-face-front theme-${activeTheme}`}>
      <button onClick={() => downloadVCard(profile)}>📥 Save Contact (.vcf)</button>
      <button onClick={handleWriteNfc}>⚡ Write NFC</button>
      <button onClick={() => setIsFlipped(true)}>🔄 Flip Card</button>
    </div>

    {/* BACK FACE */}
    <div className={`card-face-back theme-${activeTheme}`}>
      <img src={qrCodeDataUrl} alt="Embedded QR Code" />
      <button onClick={() => setIsFlipped(false)}>🔄 Flip Back to Front</button>
    </div>
  </div>
</div>
```

---

### 🔹 5.8 Profile Viewer Page (`src/pages/ProfilePage.tsx`)
Extracts the `:username` parameter from the URL using React Router's `useParams()` and retrieves profile data from `storage.ts`.

```tsx
export function ProfilePage() {
  const { username } = useParams<RouteParams>();
  const profile = username ? getProfile(username) : undefined;

  if (!profile) return <div>User not found</div>;
  return <ProfileCard profile={profile} />;
}
```

---

### 🔹 5.9 Profile Editor & Device Image Reader (`src/pages/EditProfilePage.tsx`)
The profile builder form containing personal details, direct contact fields, dynamic social link arrays, and a local device image uploader (`FileReader`).

#### Local Photo Upload Handler:
```typescript
const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onloadend = () => {
    if (typeof reader.result === 'string') {
      handleInputChange('avatarUrl', reader.result); // Base64 data URI
    }
  };
  reader.readAsDataURL(file);
};
```
**Learning Note:** `FileReader.readAsDataURL(file)` converts image files on the user's hard drive/phone storage into `data:image/png;base64,...` strings, allowing instant local display and storage without needing a backend server!

---

### 🔹 5.10 React Router Configuration (`src/App.tsx`)
Defines the dynamic routing layout for viewing and editing cards.

```tsx
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/user/alex" replace />} />
        <Route path="/user/:username" element={<ProfilePage />} />
        <Route path="/user/:username/edit" element={<EditProfilePage />} />
      </Routes>
    </Router>
  );
}
```

---

### 🔹 5.11 Glassmorphism Design System & 3D CSS (`src/index.css`)
Contains theme custom properties, backdrop blur rules, and 3D rotation mechanics.

```css
/* 3D Perspective & Card Flip */
.card-perspective {
  perspective: 1000px;
  width: 100%;
  max-width: 420px;
}

.card-3d-inner {
  position: relative;
  width: 100%;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
  transform-style: preserve-3d;
}

.card-3d-inner.is-flipped {
  transform: rotateY(180deg);
}

.card-face-front,
.card-face-back {
  width: 100%;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 24px;
}
```

---

## 6. How to Run & Test the Application

### 1. Launch Dev Server
```powershell
cd wallet-phase-1-nfc
npm run dev
```
Open **`http://localhost:5173/`** in your web browser.

### 2. Verification Checklist
- **Test 3D Card Flip:** Click **"🔄 Flip Card"** to rotate the card 180° in 3D and see the back with embedded QR code.
- **Test Contact Save:** Click **"📥 Save Contact (.vcf)"** to verify `.vcf` file download.
- **Test Device Photo Upload:** Click **"✏️ Edit Profile"**, click **"📁 Upload Photo from Device"**, pick an image file from your device, and save!
- **Test Theme Switcher:** Click **🌙 Dark**, **☀️ Light**, **✨ Neon**, or **👑 Gold** to watch the visual theme change instantly.

---

## 7. Phase 2 Roadmap

Looking ahead, Phase 2 will transition this application from client-side storage to a full-stack cloud product:
1. 🗄️ **Database & Cloud Storage:** Connect to Supabase or PostgreSQL/Firebase to host user profile data and images online.
2. 🔐 **User Authentication:** Allow users to register, sign in, and claim custom URL handles (`nfcwallet.com/u/yourname`).
3. 📊 **Tap & Scan Analytics:** Track view counts, NFC taps, and contact saves over time.
4. 🏢 **Team & Corporate Cards:** Enterprise dashboard to manage digital business cards for an entire organization.

---

*Documentation created for learning and future development.* 🚀
