import { useLocation, Link } from 'react-router-dom';
import { User, QrCode, Users, Settings, Info } from 'lucide-react';

function Footer() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path ? 'active' : '';

  return (
    <footer className="footer">
      <Link to="/" className={`footer-item ${isActive('/')}`}>
        <User size={24} />
        <span>Me</span>
      </Link>
      <Link to="/connect" className={`footer-item ${isActive('/connect')}`}>
        <QrCode size={24} />
        <span>Connect</span>
      </Link>
      <Link to="/contacts" className={`footer-item ${isActive('/contacts')}`}>
        <Users size={24} />
        <span>Contacts</span>
      </Link>
      <Link to="/settings" className={`footer-item ${isActive('/settings')}`}>
        <Settings size={24} />
        <span>Settings</span>
      </Link>
      <Link to="/about" className={`footer-item ${isActive('/about')}`}>
        <Info size={24} />
        <span>About</span>
      </Link>
    </footer>
  );
}

export default Footer;
