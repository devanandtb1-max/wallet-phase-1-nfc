import type { ContactLead } from '../types';
import { IconInbox, IconBuilding, IconMail, IconPhone } from './Icons';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  leads: ContactLead[];
}

export function LeadsModal({ isOpen, onClose, leads }: Props) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(11, 15, 25, 0.85)',
        backdropFilter: 'blur(12px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          maxHeight: '85vh',
          backgroundColor: '#0f172a',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          borderRadius: '24px',
          padding: '1.75rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          color: '#f8fafc',
          position: 'relative',
          fontFamily: 'var(--font-body)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'rgba(255, 255, 255, 0.1)',
            border: 'none',
            color: '#94a3b8',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            cursor: 'pointer',
            fontSize: '1rem',
            fontWeight: 'bold',
          }}
        >
          ✕
        </button>

        <div style={{ marginBottom: '1.25rem' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', margin: '0 0 0.25rem', fontSize: '1.25rem', fontFamily: 'var(--font-heading)' }}>
            <IconInbox style={{ color: '#38bdf8' }} /> Captured Visitor Contacts ({leads.length})
          </h3>
          <p style={{ margin: 0, fontSize: '0.825rem', color: '#94a3b8' }}>
            Contacts shared back by visitors who scanned your NFC card.
          </p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingRight: '0.25rem' }}>
          {leads.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: '#94a3b8' }}>
              <div style={{ display: 'inline-flex', padding: '1rem', borderRadius: '50%', backgroundColor: 'rgba(255, 255, 255, 0.05)', marginBottom: '0.75rem' }}>
                <IconInbox style={{ width: '36px', height: '36px', opacity: 0.5 }} />
              </div>
              <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600 }}>No leads captured yet.</p>
              <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
                When visitors tap your card and click "Share Contact Back", their details appear here.
              </span>
            </div>
          ) : (
            leads.map((lead) => (
              <div
                key={lead.id}
                style={{
                  backgroundColor: 'rgba(30, 41, 59, 0.7)',
                  padding: '1rem',
                  borderRadius: '14px',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.35rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h4 style={{ margin: 0, fontSize: '1rem', color: '#38bdf8' }}>
                    {lead.name}
                  </h4>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {lead.company && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 500 }}>
                    <IconBuilding /> {lead.company}
                  </span>
                )}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.2rem', fontSize: '0.825rem' }}>
                  {lead.email && (
                    <a href={`mailto:${lead.email}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#e2e8f0', textDecoration: 'none' }}>
                      <IconMail /> {lead.email}
                    </a>
                  )}
                  {lead.phone && (
                    <a href={`tel:${lead.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', color: '#e2e8f0', textDecoration: 'none' }}>
                      <IconPhone /> {lead.phone}
                    </a>
                  )}
                </div>

                {lead.note && (
                  <p style={{ margin: '0.4rem 0 0', fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic', backgroundColor: 'rgba(15, 23, 42, 0.5)', padding: '0.4rem 0.6rem', borderRadius: '6px' }}>
                    "{lead.note}"
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
