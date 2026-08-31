import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AppHeader } from '../components/layout/AppHeader';
import { BottomNav } from '../components/layout/BottomNav';
import { ChatbotModal } from '../components/ChatbotModal';

export function SettingsPage() {
  const navigate = useNavigate();
  const { isLoggedIn, user, logout } = useAuth();
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  const [nfcAutoWrite, setNfcAutoWrite] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);

  const userName = (user?.user_metadata?.full_name as string) || user?.email?.split('@')[0] || 'Alex Morgan';

  return (
    <div className="app-shell">
      <AppHeader title="Settings & Config" />

      <main className="dashboard-content">
        {/* Account Status Card */}
        <section className="glass-card">
          <span className="card-label">Account & Profile</span>
          {isLoggedIn ? (
            <div className="settings-user-card" style={{ marginTop: '12px' }}>
              <div className="user-avatar-circle">{userName[0]?.toUpperCase() || 'A'}</div>
              <div className="user-account-details">
                <h3>{userName}</h3>
                <p>{user?.email || 'alex@example.com'}</p>
                <span className="auth-badge">✓ Authenticated Owner</span>
              </div>
              <button
                type="button"
                className="btn-edit-profile-small"
                onClick={() => navigate('/user/alex/edit')}
              >
                Edit Card
              </button>
            </div>
          ) : (
            <div style={{ marginTop: '12px' }}>
              <p style={{ margin: '0 0 12px 0', color: '#94a3b8', fontSize: '0.85rem' }}>
                You are currently viewing in public guest mode.
              </p>
              <button
                type="button"
                className="btn-login-settings"
                onClick={() => navigate('/login')}
              >
                Sign In / Register
              </button>
            </div>
          )}
        </section>

        {/* Hardware & Hardware Preferences */}
        <section className="glass-card" style={{ marginTop: '16px' }}>
          <span className="card-label">Hardware & NFC Preferences</span>
          <div className="settings-group" style={{ marginTop: '14px' }}>
            <div className="setting-toggle-row">
              <div>
                <h4>Auto-Write NFC Chip</h4>
                <p>Prompt to write vCard when tapping blank tag</p>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={nfcAutoWrite}
                onChange={() => setNfcAutoWrite(!nfcAutoWrite)}
              />
            </div>

            <div className="setting-toggle-row">
              <div>
                <h4>Sound Alerts</h4>
                <p>Play tone when finding phone or unlocking</p>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={soundAlerts}
                onChange={() => setSoundAlerts(!soundAlerts)}
              />
            </div>

            <div className="setting-toggle-row">
              <div>
                <h4>Haptic Vibration</h4>
                <p>Vibrate device on successful tap</p>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={hapticFeedback}
                onChange={() => setHapticFeedback(!hapticFeedback)}
              />
            </div>
          </div>
        </section>

        {/* Log Out Button if Logged In */}
        {isLoggedIn && (
          <div style={{ marginTop: '20px' }}>
            <button type="button" className="btn-logout" onClick={() => logout()}>
              Log Out
            </button>
          </div>
        )}
      </main>

      <BottomNav onOpenChatbot={() => setIsChatbotOpen(true)} />

      <ChatbotModal
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
      />
    </div>
  );
}
