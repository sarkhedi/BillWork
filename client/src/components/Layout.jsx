import { Link, NavLink, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Users, FileText, Settings, LogOut,
  IndianRupee, CreditCard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Clients',   path: '/clients',   icon: Users           },
    { name: 'Invoices',  path: '/invoices',  icon: FileText        },
    { name: 'Billing',   path: '/billing',   icon: CreditCard      },
    { name: 'Settings',  path: '/settings',  icon: Settings        },
  ];

  if (user?.role === 'AGENCY_OWNER') {
    navItems.push({ name: 'Team', path: '/team', icon: Users });
  }

  const handleLogout = () => { logout(); navigate('/login'); };

  const planColor =
    user?.plan === 'PRO'    ? 'var(--primary)'  :
    user?.plan === 'AGENCY' ? '#8B5CF6'          : '#9CA3AF';

  return (
    <div className="app-container">
      {/* ── Sidebar ── */}
      <aside className="sidebar">

        {/* Logo */}
        <div style={{ padding: '1.6rem 1.25rem 1.1rem', borderBottom: '1px solid var(--border)' }}>
          <Link to="/dashboard" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #D97742, #C4622D)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(217,119,66,0.4)',
              flexShrink: 0
            }}>
              <IndianRupee size={20} color="white" strokeWidth={2.5} />
            </div>
            <span style={{
              fontFamily: "'Josefin Sans', sans-serif",
              fontSize: '1.3rem', fontWeight: 800,
              color: '#2D1F17', letterSpacing: '-0.01em'
            }}>
              Bill<span style={{ color: '#D97742' }}>Work</span>
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
          <div style={{
            fontSize: '0.67rem', fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.09em', color: 'var(--text-muted)',
            padding: '0 0.5rem', marginBottom: '0.4rem'
          }}>
            Menu
          </div>

          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.1rem' }}>
            {navItems.map((item) => (
              <li key={item.name}>
                <NavLink
                  to={item.path}
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.7rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: 'var(--radius)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.875rem',
                    fontFamily: "'Josefin Sans', sans-serif",
                    textDecoration: 'none',
                    transition: 'all 0.15s ease',
                    color:           isActive ? 'var(--primary)' : 'var(--text-secondary)',
                    backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                    border: isActive ? '1px solid var(--primary-muted)' : '1px solid transparent',
                  })}
                >
                  <item.icon size={18} />
                  <span>{item.name}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* User card + Logout */}
        <div style={{ padding: '0.9rem 0.75rem', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          {/* Name + Plan */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0.65rem 0.75rem', background: 'var(--bg)',
            borderRadius: 'var(--radius)', border: '1px solid var(--border)',
            marginBottom: '0.65rem', gap: '0.5rem'
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: '0.85rem', fontWeight: 700, color: 'var(--text)',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
              }}>
                {user?.firstName} {user?.lastName}
              </div>
            </div>
            <span style={{
              fontSize: '0.63rem', fontWeight: 800, textTransform: 'uppercase',
              padding: '0.18rem 0.55rem', borderRadius: 99, flexShrink: 0,
              letterSpacing: '0.06em', color: planColor,
              background:
                user?.plan === 'PRO'    ? 'var(--primary-light)' :
                user?.plan === 'AGENCY' ? '#EDE9FE' : '#F3F4F6',
            }}>
              {user?.plan || 'FREE'}
            </span>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: '0.55rem',
              padding: '0.55rem 0.75rem', background: 'transparent',
              border: '1px solid var(--border)', borderRadius: 'var(--radius)',
              color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.875rem',
              fontWeight: 600, fontFamily: "'Josefin Sans', sans-serif",
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#FEE2E2';
              e.currentTarget.style.color = '#B91C1C';
              e.currentTarget.style.borderColor = '#FECACA';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.borderColor = 'var(--border)';
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="main-content">
        <div className="animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
