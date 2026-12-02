import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router';
import { Activity, ArrowUpRight, BookOpen, Compass, Leaf, LogIn, LogOut, Menu, Sprout, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import OfflineStatus from './OfflineStatus';
import InstallButton from './InstallButton';

function NavItem({ to, children, onClick }) {
  return <NavLink onClick={onClick} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end={to === '/'}>{children}</NavLink>;
}

export default function AppShell() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const close = () => setOpen(false);
  const handleLogout = async () => { await logout(); close(); navigate('/'); };
  return <div className="app-frame">
    <header className="site-header">
      <div className="header-inner">
        <NavLink to="/" className="brand" onClick={close}><span className="brand-mark"><Sprout size={21} /></span><span>canopy<span className="brand-light">commons</span><small>HABITAT STUDIO</small></span></NavLink>
        <button className="mobile-menu" aria-label={open ? 'Close navigation' : 'Open navigation'} onClick={() => setOpen((value) => !value)}>{open ? <X /> : <Menu />}</button>
        <nav className={`main-nav${open ? ' nav-open' : ''}`} aria-label="Main navigation">
          <div className="nav-group"><NavItem to="/"><Compass size={16} /> Overview</NavItem><NavItem to="/plants"><Leaf size={16} /> Seed bank</NavItem><NavItem to="/about"><BookOpen size={16} /> Our approach</NavItem></div>
          {user ? <div className="nav-group nav-account"><NavItem to="/dashboard"><Activity size={16} /> Dashboard</NavItem><NavItem to="/sites"><Sprout size={16} /> My sites</NavItem><NavItem to="/profile"><UserRound size={16} /> Profile</NavItem><button className="nav-link nav-logout" onClick={handleLogout}><LogOut size={16} /> Sign out</button></div> : <div className="nav-group nav-account"><NavLink to="/login" className="nav-login" onClick={close}><LogIn size={16} /> Sign in <ArrowUpRight size={14} /></NavLink></div>}
        </nav>
      </div>
    </header>
    <div className="topline"><div className="topline-inner"><span>FIELD NOTES FOR A MORE LIVING LANDSCAPE</span><div><OfflineStatus /><InstallButton /></div></div></div>
    <main className="page-main"><Outlet /></main>
    <footer className="site-footer"><div className="footer-inner"><NavLink to="/" className="footer-brand"><Sprout size={18} /> Canopy Commons</NavLink><span>Thoughtful planting starts with the place you have.</span><NavLink to="/about" className="footer-link">Method & data <ArrowUpRight size={13} /></NavLink><span className="footer-copy">© 2026 Canopy Commons</span></div></footer>
  </div>;
}
