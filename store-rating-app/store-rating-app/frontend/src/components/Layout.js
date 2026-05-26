import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const icons = {
  dashboard: '⊞',
  users: '👥',
  stores: '🏪',
  password: '🔑',
  logout: '→',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: icons.dashboard, end: true },
    { to: '/admin/users', label: 'Users', icon: icons.users },
    { to: '/admin/stores', label: 'Stores', icon: icons.stores },
    { to: '/admin/password', label: 'Change Password', icon: icons.password },
  ];

  const userLinks = [
    { to: '/stores', label: 'All Stores', icon: icons.stores, end: true },
    { to: '/stores/password', label: 'Change Password', icon: icons.password },
  ];

  const ownerLinks = [
    { to: '/owner', label: 'My Store', icon: icons.dashboard, end: true },
    { to: '/owner/password', label: 'Change Password', icon: icons.password },
  ];

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'store_owner' ? ownerLinks : userLinks;

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">Store<span>Rate</span></div>
        <div className="sidebar-section">Menu</div>
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <span>{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
        <div className="sidebar-spacer" />
        <div className="sidebar-section">Account</div>
        <div style={{ padding: '8px 14px', fontSize: 13, color: 'var(--text-muted)', marginBottom: 8 }}>
          <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: 2, fontSize: 14 }}>
            {user?.name?.split(' ')[0]}
          </div>
          <div style={{ fontSize: 12 }}>{user?.email}</div>
          <span className={`badge badge-${user?.role}`} style={{ marginTop: 6 }}>{user?.role?.replace('_', ' ')}</span>
        </div>
        <button className="nav-link" onClick={handleLogout}>
          <span>{icons.logout}</span> Logout
        </button>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
