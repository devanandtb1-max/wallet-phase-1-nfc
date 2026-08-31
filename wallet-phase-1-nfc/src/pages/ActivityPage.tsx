import { useState } from 'react';
import { AppHeader } from '../components/layout/AppHeader';
import { BottomNav } from '../components/layout/BottomNav';
import { ChatbotModal } from '../components/ChatbotModal';

interface ActivityItem {
  id: string;
  icon: string;
  title: string;
  description: string;
  timestamp: string;
}

export function ActivityPage() {
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  const activities: ActivityItem[] = [
    {
      id: '1',
      icon: '📡',
      title: 'Auto-Unlocked Device',
      description: 'Connected via Bluetooth LE Proximity (0.8m distance)',
      timestamp: '10 mins ago',
    },
    {
      id: '2',
      icon: '🎴',
      title: 'NFC Contact Shared',
      description: 'Shared vCard profile with Sarah Connor via WebNFC',
      timestamp: '1 hour ago',
    },
    {
      id: '3',
      icon: '🛡️',
      title: 'Anti-Theft Alert Verified',
      description: 'Proximity signal strong. No unauthorized separation detected.',
      timestamp: '3 hours ago',
    },
    {
      id: '4',
      icon: '⚡',
      title: 'Battery Check',
      description: 'Battery state nominal at 85%. Wireless charging active.',
      timestamp: 'Yesterday',
    },
  ];

  return (
    <div className="app-shell">
      <AppHeader title="System Activity" />

      <main className="dashboard-content">
        <section className="glass-card">
          <h3 className="section-title" style={{ marginBottom: '16px' }}>
            Recent Logs & Events
          </h3>

          <div className="activity-list">
            {activities.map((item) => (
              <div key={item.id} className="activity-card">
                <div className="activity-icon">{item.icon}</div>
                <div className="activity-info">
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                  <span className="activity-time">{item.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <BottomNav onOpenChatbot={() => setIsChatbotOpen(true)} />

      <ChatbotModal
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
      />
    </div>
  );
}
