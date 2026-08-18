import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import type { UserProfile, ContactLead } from '../types';
import { downloadVCard } from '../utils/vcard';
import { QRCodeModal } from './QRCodeModal';
import { ExchangeContactModal } from './ExchangeContactModal';
import { LeadsModal } from './LeadsModal';
import { defaultCustomTheme } from '../data/mockProfile';
import { getLeads } from '../utils/storage';
import { useAuth } from '../context/AuthContext';
import { getFontClass, getCustomThemeStyles } from '../utils/theme';
import {
  IconCard,
  IconEdit,
  IconSave,
  IconShare,
  IconFlip,
  IconInbox,
  IconVerified,
  IconBuilding,
  IconMail,
  IconPhone,
  IconQr,
  IconCrown,
  IconUser,
} from './Icons';

interface Props {
  profile: UserProfile;
}

export function ProfileCard({ profile }: Props) {
  const { isLoggedIn, logout } = useAuth();
  const [activeTheme, setActiveTheme] = useState<'dark' | 'light' | 'neon' | 'gold' | 'custom'>(
    profile.theme || 'dark'
  );
  const [isFlipped, setIsFlipped] = useState(false);
  const [isOwner, setIsOwner] = useState(isLoggedIn); // Sync default mode with login state

  useEffect(() => {
    setIsOwner(isLoggedIn);
  }, [isLoggedIn]);

  useEffect(() => {
    if (profile.theme) {
      setActiveTheme(profile.theme);
    }
  }, [profile.theme]);

  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [isLeadsModalOpen, setIsLeadsModalOpen] = useState(false);
  const [leads, setLeads] = useState<ContactLead[]>([]);

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const refreshLeads = () => {
    getLeads(profile.id).then((fetchedLeads) => setLeads(fetchedLeads));
  };

  useEffect(() => {
    refreshLeads();
  }, [profile.id]);

  useEffect(() => {
    if (currentUrl) {
      QRCode.toDataURL(currentUrl, {
        width: 200,
        margin: 1,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrCodeDataUrl(url))
        .catch((err) => console.error('Error generating card QR code:', err));
    }
  }, [currentUrl]);

  const customTheme = profile.customTheme || defaultCustomTheme;
  const fontClass = activeTheme === 'custom' ? getFontClass(customTheme.fontFamily) : '';
  const patternClass =
    activeTheme === 'custom' && customTheme.cardPattern && customTheme.cardPattern !== 'none'
      ? `pattern-${customTheme.cardPattern}`
      : '';

  const customInlineStyle: React.CSSProperties =
    activeTheme === 'custom'
      ? getCustomThemeStyles(customTheme)
      : { borderRadius: customTheme.borderRadius || '24px' };

  return (
    <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* Role View Switcher & Theme Switcher Bar */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.6rem',
          marginBottom: '1rem',
          zIndex: 10,
        }}
      >
        {/* Owner vs Visitor Mode Switcher */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(12px)',
            padding: '0.3rem',
            borderRadius: '20px',
            border: '1px solid rgba(56, 189, 248, 0.3)',
          }}
        >
          <button
            onClick={() => setIsOwner(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.35rem 0.85rem',
              borderRadius: '16px',
              border: 'none',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: isOwner ? '#38bdf8' : 'transparent',
              color: isOwner ? '#0f172a' : '#cbd5e1',
              transition: 'all 0.2s ease',
            }}
          >
            <IconCrown /> Owner Portal
          </button>
          <button
            onClick={() => setIsOwner(false)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.35rem 0.85rem',
              borderRadius: '16px',
              border: 'none',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              backgroundColor: !isOwner ? '#38bdf8' : 'transparent',
              color: !isOwner ? '#0f172a' : '#cbd5e1',
              transition: 'all 0.2s ease',
            }}
          >
            <IconUser /> Public Visitor View
          </button>

          {isLoggedIn ? (
            <button
              onClick={() => logout()}
              title="Log out of Owner Portal"
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '16px',
                border: 'none',
                fontSize: '0.7rem',
                fontWeight: 700,
                cursor: 'pointer',
                backgroundColor: 'rgba(239, 68, 68, 0.2)',
                color: '#f87171',
                borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
              }}
            >
              Log Out
            </button>
          ) : (
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.35rem 0.65rem',
                borderRadius: '16px',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: '#38bdf8',
                textDecoration: 'none',
                backgroundColor: 'rgba(56, 189, 248, 0.15)',
              }}
            >
              Sign In
            </Link>
          )}
        </div>

        {/* Theme Switcher Bar */}
        <div
          style={{
            display: 'flex',
            gap: '0.35rem',
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(12px)',
            padding: '0.3rem 0.5rem',
            borderRadius: '18px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          {[
            { id: 'dark', label: 'Dark' },
            { id: 'light', label: 'Light' },
            { id: 'neon', label: 'Neon' },
            { id: 'gold', label: 'Gold' },
            { id: 'custom', label: 'Custom' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTheme(t.id as any)}
              style={{
                padding: '0.25rem 0.6rem',
                borderRadius: '12px',
                border: 'none',
                fontSize: '0.7rem',
                fontWeight: 600,
                cursor: 'pointer',
                backgroundColor: activeTheme === t.id ? '#38bdf8' : 'transparent',
                color: activeTheme === t.id ? '#0f172a' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3D Perspective Container */}
      <div className="card-perspective">
        <div className={`card-3d-inner ${isFlipped ? 'is-flipped' : ''}`}>
          {/* ================= FRONT FACE ================= */}
          <div
            className={`card-face-front theme-${activeTheme} ${fontClass} ${patternClass}`}
            style={{
              padding: '2rem 1.75rem',
              ...customInlineStyle,
            }}
          >
            {/* Header Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.85 }}>
                <IconCard /> NFC Smart Wallet
              </span>

              {/* Only render Edit Profile link if Owner mode is active */}
              {isOwner ? (
                <Link
                  to={`/user/${profile.id}/edit`}
                  className="btn-secondary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.35rem 0.75rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                  }}
                >
                  <IconEdit /> Edit Profile
                </Link>
              ) : (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    backgroundColor: 'rgba(34, 197, 94, 0.2)',
                    color: '#4ade80',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '12px',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                  }}
                >
                  <IconVerified /> Verified Contact
                </span>
              )}
            </div>

            {/* Profile Avatar & Info */}
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                style={{
                  width: '115px',
                  height: '115px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '3px solid rgba(255, 255, 255, 0.2)',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
                  marginBottom: '0.85rem',
                }}
              />

              <h1 style={{ fontFamily: 'var(--font-heading)', margin: '0.1rem 0 0.3rem', fontSize: '1.75rem', fontWeight: 700 }}>
                {profile.name}
              </h1>

              <p className="text-title" style={{ fontWeight: 600, margin: '0 0 0.2rem', fontSize: '1rem' }}>
                {profile.title}
              </p>

              {profile.company && (
                <p className="text-sub" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', margin: '0 0 0.75rem', fontSize: '0.875rem', fontWeight: 500 }}>
                  <IconBuilding /> {profile.company}
                </p>
              )}

              <p style={{ margin: '0.75rem 0 1.25rem', lineHeight: 1.6, fontSize: '0.925rem', opacity: 0.9 }}>
                {profile.bio}
              </p>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.25rem' }}>
              {/* Visitor Mode Prominent Feature: Share Contact Back */}
              {!isOwner ? (
                <button
                  onClick={() => setIsExchangeModalOpen(true)}
                  className="btn-primary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    padding: '0.85rem 1rem',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                  }}
                >
                  <IconShare /> Share Your Contact Back
                </button>
              ) : (
                <button
                  onClick={() => downloadVCard(profile)}
                  className="btn-primary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    padding: '0.85rem 1rem',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                  }}
                >
                  <IconSave /> Save Contact (.vcf)
                </button>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                {isOwner ? (
                  <button
                    onClick={() => setIsLeadsModalOpen(true)}
                    className="btn-secondary"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      padding: '0.75rem',
                      borderRadius: '12px',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                    }}
                  >
                    <IconInbox /> Leads ({leads.length})
                  </button>
                ) : (
                  <button
                    onClick={() => downloadVCard(profile)}
                    className="btn-secondary"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.4rem',
                      padding: '0.75rem',
                      borderRadius: '12px',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      cursor: 'pointer',
                    }}
                  >
                    <IconSave /> Save Contact
                  </button>
                )}

                <button
                  onClick={() => setIsFlipped(true)}
                  className="btn-secondary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    padding: '0.75rem',
                    borderRadius: '12px',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                  }}
                >
                  <IconFlip /> Flip Card
                </button>
              </div>
            </div>
          </div>

          {/* ================= BACK FACE ================= */}
          <div
            className={`card-face-back theme-${activeTheme} ${fontClass} ${patternClass}`}
            style={{
              padding: '2rem 1.75rem',
              ...customInlineStyle,
            }}
          >
            <div>
              {/* Back Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.85 }}>
                  <IconQr /> QR Code & Links
                </span>

                <button
                  onClick={() => setIsFlipped(false)}
                  className="btn-secondary"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.35rem 0.75rem',
                    borderRadius: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <IconFlip /> Front Side
                </button>
              </div>

              {/* Embedded QR Code */}
              <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
                {qrCodeDataUrl ? (
                  <div
                    style={{
                      display: 'inline-block',
                      padding: '12px',
                      backgroundColor: '#ffffff',
                      borderRadius: '16px',
                      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
                    }}
                  >
                    <img src={qrCodeDataUrl} alt="Card QR Code" style={{ width: '160px', height: '160px', display: 'block' }} />
                  </div>
                ) : (
                  <div style={{ height: '160px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    Generating QR...
                  </div>
                )}
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.75rem', opacity: 0.7 }}>
                  Scan to open profile link instantly
                </p>
              </div>

              {/* Direct Contact Badges */}
              {(profile.email || profile.phone) && (
                <div
                  className="info-box"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.4rem',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    marginBottom: '1rem',
                    fontSize: '0.85rem',
                  }}
                >
                  {profile.email && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <IconMail />
                      <a href={`mailto:${profile.email}`} style={{ color: 'inherit', textDecoration: 'none', fontWeight: 500 }}>
                        {profile.email}
                      </a>
                    </div>
                  )}
                  {profile.phone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <IconPhone />
                      <a href={`tel:${profile.phone}`} style={{ color: 'inherit', textDecoration: 'none', fontWeight: 500 }}>
                        {profile.phone}
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Social Links */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', marginBottom: '1.25rem' }}>
                <h4 className="text-sub" style={{ margin: '0 0 0.25rem', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                  Online Links
                </h4>
                {profile.links.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="info-box"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                    }}
                  >
                    <span>{link.platform}</span>
                    <span style={{ opacity: 0.6 }}>↗</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Back Bottom Flip Button */}
            <button
              onClick={() => setIsFlipped(false)}
              className="btn-primary"
              style={{
                width: '100%',
                padding: '0.75rem',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
              }}
            >
              <IconFlip /> Flip Back to Front
            </button>
          </div>
        </div>
      </div>

      {/* QR Modal */}
      <QRCodeModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        profileUrl={currentUrl}
        profileName={profile.name}
      />

      {/* Public Visitor Exchange Contact Modal */}
      <ExchangeContactModal
        isOpen={isExchangeModalOpen}
        onClose={() => setIsExchangeModalOpen(false)}
        profileId={profile.id}
        ownerName={profile.name}
        onLeadSubmitted={refreshLeads}
      />

      {/* Owner Captured Leads Inbox Modal */}
      <LeadsModal
        isOpen={isLeadsModalOpen}
        onClose={() => setIsLeadsModalOpen(false)}
        leads={leads}
      />
    </div>
  );
}