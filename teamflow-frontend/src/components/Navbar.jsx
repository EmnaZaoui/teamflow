import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'navbar-link active' : 'navbar-link';

  const initials = user?.nom
    ? user.nom.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  return (
    <nav className="navbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
        <Link to="/" className="navbar-brand">
          <span className="navbar-brand-mark">TF</span>
          TeamFlow
        </Link>
        <div className="navbar-links">
          <Link to="/" className={isActive('/')}>Dashboard</Link>
          <Link to="/conges" className={isActive('/conges')}>Conges</Link>
          <Link to="/missions" className={isActive('/missions')}>Missions</Link>
          {['manager', 'rh', 'admin'].includes(user?.role) && (
            <Link to="/validation" className={isActive('/validation')}>Validation</Link>
          )}
          <Link to="/rapports" className={isActive('/rapports')}>Rapports</Link>
        </div>
      </div>
      <div className="navbar-user">
        <div className="navbar-avatar">{initials}</div>
        <div className="navbar-user-info">
          <span className="navbar-user-name">{user?.nom}</span>
          <span className="navbar-user-role">{user?.role}</span>
        </div>
        <button onClick={handleLogout} className="btn btn-ghost btn-sm">Deconnexion</button>
      </div>
    </nav>
  );
};

export default Navbar;