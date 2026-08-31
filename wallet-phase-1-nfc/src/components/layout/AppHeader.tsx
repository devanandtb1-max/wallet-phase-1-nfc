import { IconNfc } from '../Icons';

interface AppHeaderProps {
  title?: string;
  onMenuClick?: () => void;
}

export function AppHeader({ title = 'Smart Wallet', onMenuClick }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-logo">
          <IconNfc />
        </div>
        <h1 className="header-title">{title}</h1>
      </div>
      <button type="button" className="header-menu-btn" onClick={onMenuClick} aria-label="Menu">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </header>
  );
}
