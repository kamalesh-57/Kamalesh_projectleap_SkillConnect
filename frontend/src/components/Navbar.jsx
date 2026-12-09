import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/useAuth.js';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const closeMenu = () => setMenuOpen(false);

  function signOut() {
    logout();
    closeMenu();
    navigate('/');
  }

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <Link to="/" className="logo" onClick={closeMenu}>
          <span className="logo-icon">S</span><span>Skill<span className="logo-accent">Connect</span></span>
        </Link>
        <button className="mobile-menu-toggle" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <div className={`nav-content ${menuOpen ? 'nav-open' : ''}`}>
          <div className="nav-links">
            <NavLink to="/services" onClick={closeMenu}>Find a service</NavLink>
            <NavLink to="/about" onClick={closeMenu}>About</NavLink>
            <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
            {user && <NavLink to="/bookings" onClick={closeMenu}>{user.role === 'provider' ? 'Requests' : 'My bookings'}</NavLink>}
          </div>
          <div className="nav-actions">
            {user ? (
              <>
                <Link className="nav-profile" to="/dashboard" onClick={closeMenu}><span className="avatar">{user.name?.slice(0, 1).toUpperCase()}</span><span>{user.name?.split(' ')[0]}</span></Link>
                <button className="button button-quiet" onClick={signOut}>Log out</button>
              </>
            ) : (
              <>
                <Link className="button button-quiet" to="/login" onClick={closeMenu}>Log in</Link>
                <Link className="button button-primary button-small" to="/register" onClick={closeMenu}>Join SkillConnect</Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
