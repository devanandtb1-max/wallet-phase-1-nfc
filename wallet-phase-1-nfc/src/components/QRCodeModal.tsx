import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  profileUrl: string;
  profileName: string;
}

export function QRCodeModal({ isOpen, onClose, profileUrl, profileName }: Props) {
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && profileUrl) {
      QRCode.toDataURL(profileUrl, {
        width: 280,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrCodeDataUrl(url))
        .catch((err) => console.error('Error generating QR code:', err));
    }
  }, [isOpen, profileUrl]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy link:', err);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(11, 15, 25, 0.8)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          borderRadius: '24px',
          padding: '2rem',
          maxWidth: '360px',
          width: '100%',
          textAlign: 'center',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          position: 'relative',
          color: '#f8fafc',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '14px',
            right: '16px',
            background: 'none',
            border: 'none',
            fontSize: '1.25rem',
            cursor: 'pointer',
            color: '#94a3b8',
          }}
          aria-label="Close"
        >
          ✕
        </button>

        <h3
          style={{
            margin: '0 0 0.4rem',
            color: '#f8fafc',
            fontSize: '1.35rem',
            fontFamily: 'var(--font-heading)',
          }}
        >
          Share Profile
        </h3>

        <p style={{ margin: '0 0 1.25rem', color: '#94a3b8', fontSize: '0.875rem' }}>
          Scan QR code to view <strong>{profileName}</strong>'s card
        </p>

        {qrCodeDataUrl ? (
          <div
            style={{
              display: 'inline-block',
              padding: '12px',
              background: '#ffffff',
              borderRadius: '16px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
            }}
          >
            <img
              src={qrCodeDataUrl}
              alt="Profile QR Code"
              style={{ width: '210px', height: '210px', display: 'block' }}
            />
          </div>
        ) : (
          <div
            style={{
              height: '210px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
            }}
          >
            Generating QR code...
          </div>
        )}

        <div
          style={{
            marginTop: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
          }}
        >
          <button
            onClick={handleCopyLink}
            style={{
              padding: '0.8rem 1rem',
              background: copied
                ? '#10b981'
                : 'linear-gradient(135deg, #0284c7, #3b82f6)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.9rem',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 15px rgba(2, 132, 199, 0.4)',
            }}
          >
            {copied ? '✓ Link Copied!' : '📋 Copy Profile Link'}
          </button>

          <button
            onClick={onClose}
            style={{
              padding: '0.5rem',
              backgroundColor: 'transparent',
              color: '#94a3b8',
              border: 'none',
              fontWeight: 500,
              cursor: 'pointer',
              fontSize: '0.85rem',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
