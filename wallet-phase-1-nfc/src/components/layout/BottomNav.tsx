import { useLocation, useNavigate } from 'react-router-dom';
import { IconHome, IconNfc, IconActivity, IconSettings, IconBot } from '../Icons';

interface BottomNavProps {
  onOpenChatbot?: () => void;
}

export function BottomNav({ onOpenChatbot }: BottomNavProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="bottom-nav">
      <button
        type="button"
        className={`bottom-nav-item ${isActive('/') || isActive('/dashboard') ? 'active' : ''}`}
        onClick={() => navigate('/')}
      >
        <IconHome />
        <span>Home</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${location.pathname.startsWith('/user/') ? 'active' : ''}`}
        onClick={() => navigate('/user/alex')}
      >
        <IconNfc />
        <span>NFC Card</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${isActive('/activity') ? 'active' : ''}`}
        onClick={() => navigate('/activity')}
      >
        <IconActivity />
        <span>Activity</span>
      </button>

      <button
        type="button"
        className={`bottom-nav-item ${isActive('/settings') ? 'active' : ''}`}
        onClick={() => navigate('/settings')}
      >
        <IconSettings />
        <span>Settings</span>
      </button>

      {onOpenChatbot && (
        <button
          type="button"
          className="bottom-nav-item bot-btn"
          onClick={onOpenChatbot}
          title="AI Assistant"
        >
          <div className="bot-glow">
            <IconBot />
          </div>
          <span>AI Bot</span>
        </button>
      )}
    </nav>
  );
}
