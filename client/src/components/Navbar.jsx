import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/login');
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <span className="brand-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M22 10L12 5 2 10l10 5 10-5z" />
              <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-title">QUIZIFY</span>
            <span className="brand-tagline">Making Learning Interactive</span>
          </span>
        </Link>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            {menuOpen ? (
              <path d="M18 6L6 18M6 6l12 12" />
            ) : (
              <path d="M3 6h18M3 12h18M3 18h18" />
            )}
          </svg>
        </button>

        <div className={`navbar-collapse ${menuOpen ? 'open' : ''}`}>
          <nav className="nav-links" aria-label="Main Navigation">
            <NavLink to="/" className="nav-link" onClick={closeMenu} end>
              Home
            </NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/dashboard" className="nav-link" onClick={closeMenu}>
                  Dashboard
                </NavLink>
                <NavLink to="/history" className="nav-link" onClick={closeMenu}>
                  History
                </NavLink>
                <NavLink to="/leaderboard" className="nav-link" onClick={closeMenu}>
                  Leaderboard
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className="nav-link" onClick={closeMenu}>
                    Admin Panel
                  </NavLink>
                )}
              </>
            )}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <span className="user-pill">
                  <span>{user.name}</span>
                  <span className="role-chip">{user.role}</span>
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
