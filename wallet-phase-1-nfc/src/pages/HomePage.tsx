import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '../components/layout/AppHeader';
import { BottomNav } from '../components/layout/BottomNav';
import { ChatbotModal } from '../components/ChatbotModal';
import {
  IconBattery,
  IconWallet,
  IconRadar,
  IconSmartphone,
  IconNfc,
  IconShield,
  IconBot,
  IconPlus,
} from '../components/Icons';

export function HomePage() {
  const navigate = useNavigate();

  // Interactive Quick Action States
  const [autoUnlockActive, setAutoUnlockActive] = useState(true);
  const [antiTheftActive, setAntiTheftActive] = useState(true);
  const [isRinging, setIsRinging] = useState(false);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper toast notifier
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Find phone ringing simulator
  const triggerFindPhone = () => {
    setIsRinging(true);
    showToast('🔊 Ringing phone at maximum volume!');
    setTimeout(() => setIsRinging(false), 4000);
  };

  // Handle chatbot commands
  const handleChatbotAction = (actionType: string) => {
    if (actionType === 'open_nfc') {
      navigate('/user/alex');
    } else if (actionType === 'toggle_unlock') {
      setAutoUnlockActive((prev) => !prev);
      showToast('🟢 Auto-Unlock updated!');
    } else if (actionType === 'find_phone') {
      triggerFindPhone();
    } else if (actionType === 'anti_theft') {
      setAntiTheftActive((prev) => !prev);
      showToast('🛡️ Anti-Theft shield updated!');
    }
  };

  return (
    <div className="app-shell">
      {/* Toast Notification Popup */}
      {toastMessage && <div className="toast-popup">{toastMessage}</div>}

      {/* Ringing Phone Alert Overlay */}
      {isRinging && (
        <div className="ring-overlay">
          <div className="ring-box">
            <div className="ring-pulse-circle">
              <IconSmartphone style={{ width: 48, height: 48, color: '#38bdf8' }} />
            </div>
            <h3>Locating Phone...</h3>
            <p>Ringing at maximum speaker volume!</p>
            <button className="btn-stop-ring" onClick={() => setIsRinging(false)}>
              Stop Alert
            </button>
          </div>
        </div>
      )}

      {/* App Header Bar */}
      <AppHeader title="Smart Wallet" onMenuClick={() => showToast('📌 Smart Wallet Menu')} />

      {/* Main Home Dashboard Content */}
      <main className="dashboard-content">
        {/* 1. Wallet Status Card */}
        <section className="status-card glass-card">
          <div className="status-info">
            <span className="card-label">Wallet Status</span>
            <div className="status-indicator-row">
              <span className="pulse-dot green" />
              <h2 className="status-title green">Connected</h2>
            </div>
            <p className="status-subtext">All systems active</p>
          </div>
          <div className="wallet-visual-box">
            <div className="wallet-graphic">
              <IconWallet />
            </div>
          </div>
        </section>

        {/* 2. Battery Level Card */}
        <section className="battery-card glass-card">
          <div className="battery-header-row">
            <div>
              <span className="card-label">Battery Level</span>
              <div className="battery-val-row">
                <span className="battery-percent">85%</span>
                <div className="battery-icon-wrap">
                  <IconBattery />
                </div>
              </div>
              <p className="status-subtext">Last charged 2 days ago</p>
            </div>
          </div>
          {/* Battery progress bar */}
          <div className="battery-bar-track">
            <div className="battery-bar-fill" style={{ width: '85%' }} />
          </div>
        </section>

        {/* 3. Quick Actions Grid */}
        <section className="quick-actions-section">
          <h3 className="section-title">Quick Actions</h3>

          <div className="quick-actions-grid">
            {/* Tile 1: Auto-Unlock */}
            <button
              type="button"
              className={`action-tile tile-green ${autoUnlockActive ? 'active' : ''}`}
              onClick={() => {
                setAutoUnlockActive(!autoUnlockActive);
                showToast(
                  autoUnlockActive
                    ? '🔴 Auto-Unlock Disabled'
                    : '🟢 Auto-Unlock Enabled (1m Range)'
                );
              }}
            >
              <div className="tile-icon-wrap icon-radar">
                <IconRadar />
              </div>
              <span className="tile-title">Auto-Unlock</span>
              <span className="tile-status-badge">
                {autoUnlockActive ? 'Active' : 'Off'}
              </span>
            </button>

            {/* Tile 2: Find Phone */}
            <button
              type="button"
              className="action-tile tile-blue"
              onClick={triggerFindPhone}
            >
              <div className="tile-icon-wrap icon-phone">
                <IconSmartphone />
              </div>
              <span className="tile-title">Find Phone</span>
              <span className="tile-status-badge">Locate</span>
            </button>

            {/* Tile 3: NFC Card */}
            <button
              type="button"
              className="action-tile tile-purple"
              onClick={() => navigate('/user/alex')}
            >
              <div className="tile-icon-wrap icon-nfc">
                <IconNfc />
              </div>
              <span className="tile-title">NFC Card</span>
              <span className="tile-status-badge">View & Write</span>
            </button>

            {/* Tile 4: Anti-Theft */}
            <button
              type="button"
              className={`action-tile tile-orange ${antiTheftActive ? 'active' : ''}`}
              onClick={() => {
                setAntiTheftActive(!antiTheftActive);
                showToast(
                  antiTheftActive
                    ? '🔴 Anti-Theft Shield Paused'
                    : '🛡️ Anti-Theft Shield Activated!'
                );
              }}
            >
              <div className="tile-icon-wrap icon-shield">
                <IconShield />
              </div>
              <span className="tile-title">Anti-Theft</span>
              <span className="tile-status-badge">
                {antiTheftActive ? 'Armed' : 'Off'}
              </span>
            </button>

            {/* Tile 5: AI Assistant */}
            <button
              type="button"
              className="action-tile tile-cyan"
              onClick={() => setIsChatbotOpen(true)}
            >
              <div className="tile-icon-wrap icon-bot">
                <IconBot />
              </div>
              <span className="tile-title">AI Assistant</span>
              <span className="tile-status-badge">Smart Bot</span>
            </button>

            {/* Tile 6: Add Future Feature Module (Extensible Slot) */}
            <button
              type="button"
              className="action-tile tile-add-module"
              onClick={() =>
                showToast('🚀 Ready to attach new custom feature modules!')
              }
            >
              <div className="tile-icon-wrap icon-plus">
                <IconPlus />
              </div>
              <span className="tile-title">Add Feature</span>
              <span className="tile-status-badge">Modular</span>
            </button>
          </div>
        </section>
      </main>

      {/* Bottom Navigation */}
      <BottomNav onOpenChatbot={() => setIsChatbotOpen(true)} />

      {/* AI Assistant Chatbot Modal */}
      <ChatbotModal
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
        onAction={handleChatbotAction}
      />
    </div>
  );
}
