import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IconCard, IconCrown, IconUser, IconMail } from '../components/Icons';

export function LoginPage() {
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [status, setStatus] = useState<{ message: string; type: 'error' | 'success' | null }>({
    message: '',
    type: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, signup, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus({ message: '', type: null });
    setIsSubmitting(true);

    if (authMode === 'forgot') {
      if (!email) {
        setStatus({ message: 'Please enter your email address.', type: 'error' });
        setIsSubmitting(false);
        return;
      }
      const res = await resetPassword(email);
      setIsSubmitting(false);
      setStatus({ message: res.message, type: res.success ? 'success' : 'error' });
      return;
    }

    if (authMode === 'signup') {
      if (!fullName) {
        setStatus({ message: 'Please enter your full name.', type: 'error' });
        setIsSubmitting(false);
        return;
      }
      const res = await signup(email, password, fullName);
      setIsSubmitting(false);
      if (res.success) {
        setStatus({ message: res.message, type: 'success' });
        setTimeout(() => navigate('/user/alex'), 1200);
      } else {
        setStatus({ message: res.message, type: 'error' });
      }
    } else {
      const res = await login(email, password);
      setIsSubmitting(false);
      if (res.success) {
        setStatus({ message: res.message, type: 'success' });
        setTimeout(() => navigate('/user/alex'), 1000);
      } else {
        setStatus({ message: res.message, type: 'error' });
      }
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.5rem 1rem',
        backgroundColor: '#0b0f19',
        fontFamily: 'var(--font-body)',
        color: '#f8fafc',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#0f172a',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '24px',
          padding: '2.25rem 2rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
        }}
      >
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              display: 'inline-flex',
              padding: '0.85rem',
              borderRadius: '20px',
              backgroundColor: 'rgba(56, 189, 248, 0.12)',
              color: '#38bdf8',
              marginBottom: '1rem',
            }}
          >
            <IconCard style={{ width: '32px', height: '32px' }} />
          </div>

          <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.6rem', fontFamily: 'var(--font-heading)' }}>
            {authMode === 'signup'
              ? 'Create Owner Account'
              : authMode === 'forgot'
              ? 'Reset Password'
              : 'Card Owner Portal'}
          </h2>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#94a3b8' }}>
            {authMode === 'signup'
              ? 'Sign up to manage your NFC card & captured leads'
              : authMode === 'forgot'
              ? 'Enter your email to receive a password reset link'
              : 'Log in to customize your card and view visitor leads'}
          </p>
        </div>

        {/* Tab Switcher (Only show for login/signup) */}
        {authMode !== 'forgot' && (
          <div
            style={{
              display: 'flex',
              backgroundColor: 'rgba(30, 41, 59, 0.8)',
              padding: '0.25rem',
              borderRadius: '14px',
              marginBottom: '1.5rem',
            }}
          >
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setStatus({ message: '', type: null }); }}
              style={{
                flex: 1,
                padding: '0.55rem',
                borderRadius: '10px',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                backgroundColor: authMode === 'login' ? '#38bdf8' : 'transparent',
                color: authMode === 'login' ? '#0f172a' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('signup'); setStatus({ message: '', type: null }); }}
              style={{
                flex: 1,
                padding: '0.55rem',
                borderRadius: '10px',
                border: 'none',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                backgroundColor: authMode === 'signup' ? '#38bdf8' : 'transparent',
                color: authMode === 'signup' ? '#0f172a' : '#94a3b8',
                transition: 'all 0.2s ease',
              }}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Status Message Alert */}
        {status.type && (
          <div
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              fontSize: '0.85rem',
              marginBottom: '1.25rem',
              textAlign: 'center',
              backgroundColor:
                status.type === 'success' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              color: status.type === 'success' ? '#4ade80' : '#f87171',
              border: `1px solid ${
                status.type === 'success' ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'
              }`,
            }}
          >
            {status.message}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {authMode === 'signup' && (
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.35rem' }}>
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Alex Johnson"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  backgroundColor: 'rgba(30, 41, 59, 0.8)',
                  color: '#fff',
                  fontSize: '0.9rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: '0.35rem' }}>
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="alex@innovatex.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 0.85rem',
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                backgroundColor: 'rgba(30, 41, 59, 0.8)',
                color: '#fff',
                fontSize: '0.9rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {authMode !== 'forgot' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1' }}>
                  Password
                </label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setAuthMode('forgot'); setStatus({ message: '', type: null }); }}
                    style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '0.75rem', cursor: 'pointer', padding: 0 }}
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  backgroundColor: 'rgba(30, 41, 59, 0.8)',
                  color: '#fff',
                  fontSize: '0.9rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              marginTop: '0.5rem',
              padding: '0.85rem',
              background: 'linear-gradient(135deg, #0284c7, #3b82f6)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: isSubmitting ? 'wait' : 'pointer',
              boxShadow: '0 4px 15px rgba(2, 132, 199, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
            }}
          >
            {authMode === 'signup' ? <IconCrown /> : authMode === 'forgot' ? <IconMail /> : <IconUser />}
            {isSubmitting
              ? authMode === 'signup' ? 'Creating Account...' : authMode === 'forgot' ? 'Sending Reset Link...' : 'Logging In...'
              : authMode === 'signup' ? 'Create Owner Account' : authMode === 'forgot' ? 'Send Password Reset Link' : 'Sign In to Owner Portal'}
          </button>
        </form>

        {authMode === 'forgot' && (
          <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
            <button
              onClick={() => setAuthMode('login')}
              style={{ background: 'none', border: 'none', color: '#94a3b8', fontSize: '0.825rem', cursor: 'pointer' }}
            >
              ← Back to Sign In
            </button>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '1.75rem' }}>
          <Link to="/user/alex" style={{ color: '#38bdf8', fontSize: '0.85rem', textDecoration: 'none' }}>
            ← Return to Public Card Page
          </Link>
        </div>
      </div>
    </div>
  );
}
