import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, RefreshCw, ChevronDown, LogOut, UserCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ title, subtitle, onRefresh, refreshing }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const initial = (user?.full_name || user?.username || '?').charAt(0).toUpperCase();

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="topbar-right">
        {onRefresh && (
          <button className="btn btn-secondary btn-sm" onClick={onRefresh} title="Refresh" disabled={refreshing}>
            <RefreshCw size={14} style={refreshing ? { animation: 'spin 0.8s linear infinite' } : undefined} />
          </button>
        )}
        <button className="btn btn-secondary btn-sm" title="Notifications">
          <Bell size={14} />
        </button>

        <div ref={ref} style={{ position: 'relative' }}>
          <button
            onClick={() => setOpen((o) => !o)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px 5px 6px',
              background: open ? 'var(--bg-surface)' : 'transparent',
              border: `1px solid ${open ? 'var(--border-strong)' : 'transparent'}`,
              borderRadius: 6, cursor: 'pointer', transition: 'var(--transition)',
            }}
          >
            <div style={{
              width: 32, height: 32, borderRadius: 4,
              background: 'var(--accent-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 800, color: '#141414', flexShrink: 0,
            }}>{initial}</div>
            <div style={{ textAlign: 'left', lineHeight: 1.25 }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)' }}>
                {user?.full_name || user?.username || 'User'}
              </div>
              <div style={{ fontSize: 10.5, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                {isAdmin && <ShieldCheck size={9} />}
                {user?.role || ''}
              </div>
            </div>
            <ChevronDown size={13} color="var(--text-muted)" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'var(--transition)' }} />
          </button>

          {open && (
            <div style={{
              position: 'absolute', right: 0, top: 'calc(100% + 6px)', width: 220,
              background: 'var(--bg-card)', border: '1px solid var(--border-default)',
              borderRadius: 8, boxShadow: 'var(--shadow-lg)', zIndex: 50, overflow: 'hidden',
            }}>
              <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{user?.full_name}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{user?.email || user?.username}</div>
                <span style={{
                  display: 'inline-block', marginTop: 6, fontSize: 10, fontWeight: 700,
                  padding: '2px 8px', borderRadius: 999,
                  color: isAdmin ? 'var(--accent-primary-dark)' : 'var(--info)',
                  background: isAdmin ? 'rgba(255,119,0,0.12)' : 'rgba(0,123,138,0.1)',
                  border: `1px solid ${isAdmin ? 'rgba(255,119,0,0.3)' : 'rgba(0,123,138,0.3)'}`,
                }}>{user?.role}</span>
              </div>
              {isAdmin && (
                <button
                  onClick={() => { setOpen(false); navigate('/admin/users'); }}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 9,
                    padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: 12.5, color: 'var(--text-secondary)', textAlign: 'left',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                >
                  <UserCircle size={14} /> User Management
                </button>
              )}
              <button
                onClick={handleLogout}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: 9,
                  padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 12.5, color: 'var(--danger)', textAlign: 'left',
                  borderTop: '1px solid var(--border-subtle)',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(217,48,37,0.06)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
