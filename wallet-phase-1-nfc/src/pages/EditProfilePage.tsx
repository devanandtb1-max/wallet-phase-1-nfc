import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import type { UserProfile, SocialLink, CustomThemeConfig } from '../types';
import { getProfile, saveProfile, resetProfile } from '../utils/storage';
import { defaultCustomTheme } from '../data/mockProfile';
import { getFontClass, getCustomThemeStyles } from '../utils/theme';

type RouteParams = {
  username?: string;
};

export function EditProfilePage() {
  const { username } = useParams<RouteParams>();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (username) {
      setLoading(true);
      getProfile(username).then((profile) => {
        if (isMounted) {
          if (profile) {
            setFormData(JSON.parse(JSON.stringify(profile)));
          }
          setLoading(false);
        }
      });
    } else {
      setLoading(false);
    }
    return () => {
      isMounted = false;
    };
  }, [username]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '4rem', color: '#38bdf8' }}>
        <div className="animate-pulse-glow" style={{ fontSize: '2rem', marginBottom: '1rem' }}>⚡</div>
        <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>Loading Editor Data...</p>
      </div>
    );
  }

  if (!formData) {
    return (
      <div style={{ textAlign: 'center', marginTop: '3rem', color: '#f8fafc' }}>
        <h2>User profile not found</h2>
        <p>Cannot edit profile for "{username}".</p>
        <Link to="/" style={{ color: '#38bdf8' }}>
          Return Home
        </Link>
      </div>
    );
  }

  const handleInputChange = (field: keyof UserProfile, value: any) => {
    setFormData((prev) => (prev ? { ...prev, [field]: value } : null));
  };

  const handleCustomThemeChange = <K extends keyof CustomThemeConfig>(
    field: K,
    value: CustomThemeConfig[K]
  ) => {
    setFormData((prev) => {
      if (!prev) return null;
      const currentCustom = prev.customTheme || defaultCustomTheme;
      return {
        ...prev,
        customTheme: {
          ...currentCustom,
          [field]: value,
        },
      };
    });
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        handleInputChange('avatarUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLinkChange = (index: number, field: keyof SocialLink, value: string) => {
    setFormData((prev) => {
      if (!prev) return null;
      const updatedLinks = [...prev.links];
      updatedLinks[index] = { ...updatedLinks[index], [field]: value };
      return { ...prev, links: updatedLinks };
    });
  };

  const handleAddLink = () => {
    setFormData((prev) => {
      if (!prev) return null;
      const newLink: SocialLink = {
        id: String(Date.now()),
        platform: 'New Platform',
        url: 'https://',
      };
      return { ...prev, links: [...prev.links, newLink] };
    });
  };

  const handleRemoveLink = (index: number) => {
    setFormData((prev) => {
      if (!prev) return null;
      const updatedLinks = prev.links.filter((_, i) => i !== index);
      return { ...prev, links: updatedLinks };
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData) {
      await saveProfile(formData);
      navigate(`/user/${formData.id}`);
    }
  };

  const handleReset = async () => {
    if (username && window.confirm('Reset profile back to initial default values?')) {
      await resetProfile(username);
      const defaultProfile = await getProfile(username);
      if (defaultProfile) {
        setFormData(JSON.parse(JSON.stringify(defaultProfile)));
      }
    }
  };

  const activeCustomTheme = formData.customTheme || defaultCustomTheme;

  return (
    <div style={{ padding: '1.5rem 1rem', display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          maxWidth: '560px',
          width: '100%',
          padding: '2rem',
          borderRadius: '24px',
          backgroundColor: 'rgba(15, 23, 42, 0.85)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          boxShadow: '0 20px 40px -15px rgba(0,0,0,0.5)',
          color: '#f8fafc',
          fontFamily: 'var(--font-body)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0, color: '#f8fafc', fontSize: '1.4rem', fontFamily: 'var(--font-heading)' }}>
            ✏️ Edit Public Profile
          </h2>
          <Link
            to={`/user/${formData.id}`}
            style={{ textDecoration: 'none', color: '#94a3b8', fontSize: '0.875rem', fontWeight: 500 }}
          >
            Cancel
          </Link>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Card Theme Selector */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#38bdf8', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Card Visual Theme
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.4rem' }}>
              {[
                { id: 'dark', label: '🌙 Dark' },
                { id: 'light', label: '☀️ Light' },
                { id: 'neon', label: '✨ Neon' },
                { id: 'gold', label: '👑 Gold' },
                { id: 'custom', label: '🎨 Custom' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    handleInputChange('theme', t.id);
                    if (t.id === 'custom' && !formData.customTheme) {
                      handleInputChange('customTheme', defaultCustomTheme);
                    }
                  }}
                  style={{
                    padding: '0.6rem 0.3rem',
                    borderRadius: '10px',
                    border: formData.theme === t.id ? '2px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                    backgroundColor: formData.theme === t.id ? 'rgba(56, 189, 248, 0.2)' : 'rgba(30, 41, 59, 0.6)',
                    color: formData.theme === t.id ? '#38bdf8' : '#cbd5e1',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* ================= CUSTOM THEME BUILDER PANEL ================= */}
          {formData.theme === 'custom' && (
            <div
              style={{
                backgroundColor: 'rgba(30, 41, 59, 0.7)',
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ margin: 0, fontSize: '0.95rem', color: '#38bdf8', fontFamily: 'var(--font-heading)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  🎨 Custom Theme Studio
                </h3>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Real-time card styling</span>
              </div>

              {/* Preset Palettes */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.4rem', fontWeight: 600 }}>
                  Quick Palette Swatches:
                </label>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {[
                    { name: 'Cyberpunk', primary: '#38bdf8', secondary: '#818cf8', bg: '#0f172a', text: '#f8fafc' },
                    { name: 'Sunset Glow', primary: '#f97316', secondary: '#ec4899', bg: '#1c1917', text: '#fff7ed' },
                    { name: 'Emerald Isle', primary: '#10b981', secondary: '#06b6d4', bg: '#064e3b', text: '#ecfdf5' },
                    { name: 'Royal Violet', primary: '#a855f7', secondary: '#ec4899', bg: '#2e1065', text: '#faf5ff' },
                    { name: 'Midnight Obsidian', primary: '#64748b', secondary: '#3b82f6', bg: '#020617', text: '#f8fafc' },
                  ].map((palette) => (
                    <button
                      key={palette.name}
                      type="button"
                      onClick={() => {
                        handleCustomThemeChange('primaryColor', palette.primary);
                        handleCustomThemeChange('secondaryColor', palette.secondary);
                        handleCustomThemeChange('backgroundColor', palette.bg);
                        handleCustomThemeChange('textColor', palette.text);
                      }}
                      style={{
                        padding: '0.3rem 0.6rem',
                        borderRadius: '6px',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        backgroundColor: palette.bg,
                        color: palette.primary,
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {palette.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Pickers Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Primary Accent
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="color"
                      value={activeCustomTheme.primaryColor}
                      onChange={(e) => handleCustomThemeChange('primaryColor', e.target.value)}
                      style={{ width: '36px', height: '36px', border: 'none', borderRadius: '8px', cursor: 'pointer', backgroundColor: 'transparent' }}
                    />
                    <input
                      type="text"
                      value={activeCustomTheme.primaryColor}
                      onChange={(e) => handleCustomThemeChange('primaryColor', e.target.value)}
                      style={{ flex: 1, padding: '0.4rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: '#fff', fontSize: '0.8rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Secondary Gradient
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="color"
                      value={activeCustomTheme.secondaryColor}
                      onChange={(e) => handleCustomThemeChange('secondaryColor', e.target.value)}
                      style={{ width: '36px', height: '36px', border: 'none', borderRadius: '8px', cursor: 'pointer', backgroundColor: 'transparent' }}
                    />
                    <input
                      type="text"
                      value={activeCustomTheme.secondaryColor}
                      onChange={(e) => handleCustomThemeChange('secondaryColor', e.target.value)}
                      style={{ flex: 1, padding: '0.4rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: '#fff', fontSize: '0.8rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Card Background
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="color"
                      value={activeCustomTheme.backgroundColor}
                      onChange={(e) => handleCustomThemeChange('backgroundColor', e.target.value)}
                      style={{ width: '36px', height: '36px', border: 'none', borderRadius: '8px', cursor: 'pointer', backgroundColor: 'transparent' }}
                    />
                    <input
                      type="text"
                      value={activeCustomTheme.backgroundColor}
                      onChange={(e) => handleCustomThemeChange('backgroundColor', e.target.value)}
                      style={{ flex: 1, padding: '0.4rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: '#fff', fontSize: '0.8rem' }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                    Card Text Color
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input
                      type="color"
                      value={activeCustomTheme.textColor}
                      onChange={(e) => handleCustomThemeChange('textColor', e.target.value)}
                      style={{ width: '36px', height: '36px', border: 'none', borderRadius: '8px', cursor: 'pointer', backgroundColor: 'transparent' }}
                    />
                    <input
                      type="text"
                      value={activeCustomTheme.textColor}
                      onChange={(e) => handleCustomThemeChange('textColor', e.target.value)}
                      style={{ flex: 1, padding: '0.4rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: '#fff', fontSize: '0.8rem' }}
                    />
                  </div>
                </div>
              </div>

              {/* Typography Font Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.3rem' }}>
                  Typography Font Style
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                  {[
                    { id: 'Outfit', label: 'Outfit (Sans)' },
                    { id: 'Inter', label: 'Inter (Clean)' },
                    { id: 'Roboto', label: 'Roboto (Modern)' },
                    { id: 'Playfair Display', label: 'Playfair (Serif)' },
                    { id: 'Fira Code', label: 'Fira Code (Tech)' },
                  ].map((font) => (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => handleCustomThemeChange('fontFamily', font.id as any)}
                      style={{
                        padding: '0.4rem 0.3rem',
                        borderRadius: '8px',
                        border: activeCustomTheme.fontFamily === font.id ? '2px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                        backgroundColor: activeCustomTheme.fontFamily === font.id ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.6)',
                        color: activeCustomTheme.fontFamily === font.id ? '#38bdf8' : '#cbd5e1',
                        fontSize: '0.75rem',
                        fontFamily: font.id === 'Playfair Display' ? 'serif' : font.id === 'Fira Code' ? 'monospace' : 'sans-serif',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {font.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Pattern Selector */}
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.3rem' }}>
                  Background Texture Pattern
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.35rem' }}>
                  {[
                    { id: 'none', label: 'None' },
                    { id: 'dots', label: 'Dots' },
                    { id: 'grid', label: 'Grid' },
                    { id: 'waves', label: 'Waves' },
                    { id: 'mesh', label: 'Mesh' },
                    { id: 'stripes', label: 'Stripes' },
                  ].map((pattern) => (
                    <button
                      key={pattern.id}
                      type="button"
                      onClick={() => handleCustomThemeChange('cardPattern', pattern.id as any)}
                      style={{
                        padding: '0.45rem 0.2rem',
                        borderRadius: '6px',
                        border: activeCustomTheme.cardPattern === pattern.id ? '2px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                        backgroundColor: activeCustomTheme.cardPattern === pattern.id ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.6)',
                        color: activeCustomTheme.cardPattern === pattern.id ? '#38bdf8' : '#cbd5e1',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      {pattern.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Corner Radius & Glassmorphism Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', alignItems: 'center' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.3rem' }}>
                    Card Corner Radius
                  </label>
                  <div style={{ display: 'flex', gap: '0.3rem' }}>
                    {[
                      { id: '0px', label: '0' },
                      { id: '12px', label: '12px' },
                      { id: '20px', label: '20px' },
                      { id: '28px', label: '28px' },
                      { id: '36px', label: '36px' },
                    ].map((radius) => (
                      <button
                        key={radius.id}
                        type="button"
                        onClick={() => handleCustomThemeChange('borderRadius', radius.id as any)}
                        style={{
                          flex: 1,
                          padding: '0.35rem 0.1rem',
                          borderRadius: '6px',
                          border: activeCustomTheme.borderRadius === radius.id ? '2px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.1)',
                          backgroundColor: activeCustomTheme.borderRadius === radius.id ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.6)',
                          color: activeCustomTheme.borderRadius === radius.id ? '#38bdf8' : '#cbd5e1',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {radius.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.3rem' }}>
                    Glass Blur Effect
                  </label>
                  <button
                    type="button"
                    onClick={() => handleCustomThemeChange('glassmorphism', !activeCustomTheme.glassmorphism)}
                    style={{
                      width: '100%',
                      padding: '0.45rem',
                      borderRadius: '8px',
                      border: activeCustomTheme.glassmorphism ? '2px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.15)',
                      backgroundColor: activeCustomTheme.glassmorphism ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.6)',
                      color: activeCustomTheme.glassmorphism ? '#38bdf8' : '#cbd5e1',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {activeCustomTheme.glassmorphism ? '✨ Glassmorphism Active' : '🚫 Solid Card Background'}
                  </button>
                </div>
              </div>

              {/* LIVE MINI CARD PREVIEW */}
              <div style={{ marginTop: '0.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#38bdf8', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  👁️ Live Theme Card Preview
                </label>
                <div
                  className={`theme-custom ${getFontClass(activeCustomTheme.fontFamily)} ${activeCustomTheme.cardPattern && activeCustomTheme.cardPattern !== 'none' ? `pattern-${activeCustomTheme.cardPattern}` : ''}`}
                  style={{
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                    ...getCustomThemeStyles(activeCustomTheme),
                  }}
                >
                  <img
                    src={formData.avatarUrl}
                    alt="Preview Avatar"
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: `2px solid ${activeCustomTheme.primaryColor}`,
                      marginBottom: '0.5rem',
                    }}
                  />
                  <h4 style={{ margin: '0 0 0.1rem', fontSize: '1.1rem', fontWeight: 700 }}>
                    {formData.name || 'Your Name'}
                  </h4>
                  <p style={{ margin: 0, color: activeCustomTheme.primaryColor, fontWeight: 600, fontSize: '0.85rem' }}>
                    {formData.title || 'Your Title'}
                  </p>
                  <p style={{ margin: '0.2rem 0 0.75rem', fontSize: '0.75rem', opacity: 0.8 }}>
                    🏢 {formData.company || 'Company Name'}
                  </p>

                  <div style={{ display: 'flex', gap: '0.5rem', width: '100%' }}>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        padding: '0.45rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: `linear-gradient(135deg, ${activeCustomTheme.primaryColor}, ${activeCustomTheme.secondaryColor})`,
                        color: '#ffffff',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                      }}
                    >
                      📥 Save Contact
                    </button>
                    <button
                      type="button"
                      style={{
                        flex: 1,
                        padding: '0.45rem',
                        borderRadius: '8px',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        color: 'inherit',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                      }}
                    >
                      ⚡ Write NFC
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Profile Picture Upload Section */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#38bdf8', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Profile Picture
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', backgroundColor: 'rgba(30, 41, 59, 0.6)', padding: '0.85rem', borderRadius: '12px', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
              <img
                src={formData.avatarUrl}
                alt="Avatar Preview"
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #38bdf8',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
                  backgroundColor: '#0f172a',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.4rem',
                    padding: '0.65rem 1rem',
                    backgroundColor: '#38bdf8',
                    color: '#0f172a',
                    borderRadius: '8px',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(56, 189, 248, 0.3)',
                    textAlign: 'center',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  <span>📁 Upload Photo from Device</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={{ display: 'none' }}
                  />
                </label>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                  Pick any image file (PNG, JPG, WEBP) from your device.
                </span>
              </div>
            </div>

            <details style={{ marginTop: '0.5rem' }}>
              <summary style={{ fontSize: '0.75rem', color: '#94a3b8', cursor: 'pointer' }}>
                Or enter image web URL
              </summary>
              <input
                type="url"
                value={formData.avatarUrl}
                onChange={(e) => handleInputChange('avatarUrl', e.target.value)}
                placeholder="https://..."
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(30, 41, 59, 0.8)', color: '#fff', fontSize: '0.85rem', marginTop: '0.4rem', boxSizing: 'border-box' }}
              />
            </details>
          </div>

          {/* Personal Details Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <h4 style={{ margin: 0, color: '#38bdf8', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Basic Details
            </h4>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Full Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
                style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(30, 41, 59, 0.8)', color: '#fff', fontSize: '0.95rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Job Title / Role *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                required
                style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(30, 41, 59, 0.8)', color: '#fff', fontSize: '0.95rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Company / Organization
              </label>
              <input
                type="text"
                value={formData.company || ''}
                onChange={(e) => handleInputChange('company', e.target.value)}
                placeholder="e.g. InnovateX Labs"
                style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(30, 41, 59, 0.8)', color: '#fff', fontSize: '0.95rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Bio / Tagline
              </label>
              <textarea
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(30, 41, 59, 0.8)', color: '#fff', fontSize: '0.95rem', fontFamily: 'inherit', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Contact Details Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <h4 style={{ margin: 0, color: '#38bdf8', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Direct Contact Details
            </h4>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Email Address
              </label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => handleInputChange('email', e.target.value)}
                style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(30, 41, 59, 0.8)', color: '#fff', fontSize: '0.95rem', boxSizing: 'border-box' }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.25rem' }}>
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                style={{ width: '100%', padding: '0.65rem 0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(30, 41, 59, 0.8)', color: '#fff', fontSize: '0.95rem', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {/* Social Links Section */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ margin: 0, color: '#38bdf8', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Online Social Links
              </h4>
              <button
                type="button"
                onClick={handleAddLink}
                style={{
                  padding: '0.35rem 0.75rem',
                  backgroundColor: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                + Add Link
              </button>
            </div>

            {formData.links.map((link, index) => (
              <div
                key={link.id || index}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 2fr auto',
                  gap: '0.5rem',
                  alignItems: 'center',
                  backgroundColor: 'rgba(30, 41, 59, 0.6)',
                  padding: '0.6rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <input
                  type="text"
                  value={link.platform}
                  onChange={(e) => handleLinkChange(index, 'platform', e.target.value)}
                  placeholder="Platform"
                  required
                  style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: '#fff', fontSize: '0.85rem' }}
                />
                <input
                  type="url"
                  value={link.url}
                  onChange={(e) => handleLinkChange(index, 'url', e.target.value)}
                  placeholder="https://..."
                  required
                  style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.15)', backgroundColor: 'rgba(15, 23, 42, 0.8)', color: '#fff', fontSize: '0.85rem' }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveLink(index)}
                  style={{
                    padding: '0.5rem 0.65rem',
                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                    color: '#f87171',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                  }}
                  title="Remove link"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Form Action Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '1rem' }}>
            <button
              type="submit"
              style={{
                padding: '0.85rem',
                background: 'linear-gradient(135deg, #0284c7, #3b82f6)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '1rem',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(2, 132, 199, 0.4)',
              }}
            >
              💾 Save Profile Changes
            </button>

            <button
              type="button"
              onClick={handleReset}
              style={{
                padding: '0.5rem',
                backgroundColor: 'transparent',
                color: '#f87171',
                border: 'none',
                fontSize: '0.85rem',
                cursor: 'pointer',
              }}
            >
              Reset to Default
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
