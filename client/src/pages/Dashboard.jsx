import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee, TrendingUp, Clock, AlertCircle, FileText,
  Plus, ArrowRight, Users, Zap, BarChart2, ArrowUpRight
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const DUMMY = {
  totalRevenue: 284500,
  paidThisMonth: 92000,
  outstanding: 67800,
  overdue: 18500,
  invoiceCount: 24,
  statusCounts: { DRAFT: 3, SENT: 5, VIEWED: 2, PAID: 12, OVERDUE: 2, CANCELLED: 0 },
  monthlyRevenue: [
    { month: 'Jun', revenue: 18000 }, { month: 'Jul', revenue: 24500 },
    { month: 'Aug', revenue: 19200 }, { month: 'Sep', revenue: 31000 },
    { month: 'Oct', revenue: 27800 }, { month: 'Nov', revenue: 35000 },
    { month: 'Dec', revenue: 41500 }, { month: 'Jan', revenue: 29000 },
    { month: 'Feb', revenue: 38200 }, { month: 'Mar', revenue: 44000 },
    { month: 'Apr', revenue: 52000 }, { month: 'May', revenue: 92000 },
  ],
  recentInvoices: [
    { id: '1', invoiceNumber: 'BW-012', client: { name: 'Tata Consultancy Services' }, total: 48000, status: 'PAID' },
    { id: '2', invoiceNumber: 'BW-013', client: { name: 'Infosys Limited' },           total: 32500, status: 'SENT' },
    { id: '3', invoiceNumber: 'BW-014', client: { name: 'Razorpay Pvt. Ltd.' },        total: 18000, status: 'VIEWED' },
    { id: '4', invoiceNumber: 'BW-015', client: { name: 'Zepto Technologies' },        total: 27000, status: 'OVERDUE' },
    { id: '5', invoiceNumber: 'BW-016', client: { name: 'PhonePe Private Ltd.' },      total: 15500, status: 'DRAFT' },
    { id: '6', invoiceNumber: 'BW-017', client: { name: 'Meesho Inc.' },               total: 9800,  status: 'PAID' },
  ],
  topClients: [
    { id: '1', name: 'Tata Consultancy Services', totalInvoices: 6, totalBilled: 128000 },
    { id: '2', name: 'Infosys Limited',           totalInvoices: 4, totalBilled:  87500 },
    { id: '3', name: 'Razorpay Pvt. Ltd.',        totalInvoices: 5, totalBilled:  69000 },
    { id: '4', name: 'Zepto Technologies',        totalInvoices: 3, totalBilled:  54000 },
    { id: '5', name: 'PhonePe Private Ltd.',      totalInvoices: 3, totalBilled:  41200 },
  ],
};

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDummy, setIsDummy] = useState(false);

  useEffect(() => { loadDashboard(); }, []);

  const loadDashboard = async () => {
    try {
      const result = await api.dashboard.get();
      if (result && !result.error && result.invoiceCount > 0) {
        setData(result);
      } else {
        setData(DUMMY);
        setIsDummy(true);
      }
    } catch (error) {
      console.error('Dashboard error:', error);
      setData(DUMMY);
      setIsDummy(true);
    } finally {
      setLoading(false);
    }
  };

  const fmt = (amount) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(amount);

  const getStatusBadge = (status) => (
    <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>
  );

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const statCards = [
    {
      label: 'Total Revenue',
      value: fmt(data?.totalRevenue || 0),
      sub: `This month: ${fmt(data?.paidThisMonth || 0)}`,
      icon: IndianRupee,
      color: '#10B981',
      bg: '#D1FAE5',
      positive: true
    },
    {
      label: 'Outstanding',
      value: fmt(data?.outstanding || 0),
      sub: `${(data?.statusCounts?.SENT || 0) + (data?.statusCounts?.VIEWED || 0)} pending`,
      icon: Clock,
      color: '#F59E0B',
      bg: '#FEF3C7',
    },
    {
      label: 'Overdue',
      value: fmt(data?.overdue || 0),
      sub: `${data?.statusCounts?.OVERDUE || 0} overdue invoices`,
      icon: AlertCircle,
      color: '#EF4444',
      bg: '#FEE2E2',
    },
    {
      label: 'Total Invoices',
      value: data?.invoiceCount || 0,
      sub: `${data?.statusCounts?.PAID || 0} paid`,
      icon: FileText,
      color: '#D97742',
      bg: '#FFF3EB',
      positive: true
    }
  ];

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="skeleton" style={{ height: 36, width: 260, marginBottom: '0.5rem' }} />
        <div className="skeleton" style={{ height: 20, width: 180, marginBottom: '2rem' }} />
        <div className="stats-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="skeleton" style={{ height: 140, borderRadius: 14 }} />
          ))}
        </div>
        <div className="grid-2">
          <div className="skeleton" style={{ height: 320, borderRadius: 14 }} />
          <div className="skeleton" style={{ height: 320, borderRadius: 14 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
              {greeting()}, {user?.firstName}! 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Here's what's happening with your business today.
            </p>
          </div>
          <Link to="/invoices/new" className="btn btn-primary" style={{ gap: '0.4rem' }}>
            <Plus size={18} /> New Invoice
          </Link>
        </div>
      </div>

      {/* Demo Data Banner */}
      {isDummy && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '0.7rem 1rem', marginBottom: '1.5rem',
          background: '#FFF3EB', border: '1px solid var(--primary-muted)',
          borderRadius: 'var(--radius-lg)', fontSize: '0.85rem', color: 'var(--primary)'
        }}>
          <Zap size={15} />
          <span><strong>Demo Mode:</strong> Showing sample data. Create your first invoice to see real numbers!</span>
          <Link to="/invoices/new" style={{ marginLeft: 'auto', color: 'var(--primary)', fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap' }}>
            Get started →
          </Link>
        </div>
      )}

      {/* Stat Cards */}
      <div className="stats-grid">
        {statCards.map((card, i) => (
          <div key={i} className="stat-card">
            <div className="icon-wrap" style={{ background: card.bg }}>
              <card.icon size={20} color={card.color} />
            </div>
            <div className="label">{card.label}</div>
            <div className="value" style={{ color: card.color }}>{card.value}</div>
            <div className={`change ${card.positive ? 'positive' : ''}`} style={!card.positive ? { color: 'var(--text-muted)' } : {}}>
              {card.positive ? <TrendingUp size={13} /> : <ArrowUpRight size={13} />}
              {card.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid-2">
        {/* Recent Invoices */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: 'var(--radius)', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={17} color="var(--primary)" />
              </div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Recent Invoices</h2>
            </div>
            <Link to="/invoices" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {data?.recentInvoices?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {data.recentInvoices.slice(0, 6).map(inv => (
                <Link
                  key={inv.id}
                  to={`/invoices/${inv.id}`}
                  style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0.875rem', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--bg)', transition: 'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-hover)'; e.currentTarget.style.borderColor = 'var(--primary-muted)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                  <div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--primary)' }}>{inv.invoiceNumber}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{inv.client?.name || 'Unknown'}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.2rem' }}>{fmt(Number(inv.total))}</div>
                    {getStatusBadge(inv.status)}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <FileText size={28} color="var(--primary)" />
              </div>
              <p style={{ fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text)' }}>No invoices yet</p>
              <p style={{ fontSize: '0.85rem', marginBottom: '1.25rem' }}>Create your first invoice and get paid faster.</p>
              <Link to="/invoices/new" className="btn btn-primary btn-sm">
                <Plus size={15} /> Create Invoice
              </Link>
            </div>
          )}
        </div>

        {/* Top Clients */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: 'var(--radius)', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={17} color="#10B981" />
              </div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Top Clients</h2>
            </div>
            <Link to="/clients" style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {data?.topClients?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {data.topClients.map((client, idx) => (
                <div key={client.id} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.75rem', borderRadius: 'var(--radius)', background: 'var(--bg)', border: '1px solid var(--border)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: `hsl(${(idx * 67) % 360}, 60%, 92%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 700, color: `hsl(${(idx * 67) % 360}, 50%, 35%)`, flexShrink: 0 }}>
                    {client.name?.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{client.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{client.totalInvoices} invoice{client.totalInvoices !== 1 ? 's' : ''}</div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#10B981', flexShrink: 0 }}>
                    {fmt(client.totalBilled)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <Users size={28} color="#10B981" />
              </div>
              <p style={{ fontWeight: 600, marginBottom: '0.4rem', color: 'var(--text)' }}>No clients yet</p>
              <p style={{ fontSize: '0.85rem', marginBottom: '1.25rem' }}>Add clients to start sending invoices.</p>
              <Link to="/clients" className="btn btn-primary btn-sm">
                <Plus size={15} /> Add Client
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Monthly Revenue Chart */}
      {data?.monthlyRevenue?.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: 'var(--radius)', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BarChart2 size={17} color="var(--primary)" />
              </div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Monthly Revenue</h2>
            </div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', background: 'var(--bg)', padding: '0.3rem 0.8rem', borderRadius: 99, border: '1px solid var(--border)' }}>Last 12 months</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end', height: 180 }}>
            {data.monthlyRevenue.map((month, idx) => {
              const maxRevenue = Math.max(...data.monthlyRevenue.map(m => m.revenue), 1);
              const height = Math.max((month.revenue / maxRevenue) * 100, 3);
              const isLast = idx === data.monthlyRevenue.length - 1;
              return (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }} title={`${month.month}: ${fmt(month.revenue)}`}>
                  <div style={{
                    width: '100%',
                    height: `${height}%`,
                    background: isLast ? 'var(--primary)' : 'var(--primary-muted)',
                    borderRadius: '6px 6px 0 0',
                    transition: 'height 0.4s ease',
                    cursor: 'default',
                    position: 'relative'
                  }} />
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: isLast ? 700 : 400, color: isLast ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {month.month}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-hover) 100%)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <Zap size={18} color="rgba(255,255,255,0.9)" />
            <span style={{ fontSize: '1rem', fontWeight: 700, color: 'white' }}>Quick Actions</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.75)' }}>Jump straight to what you need</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/invoices/new" style={{ padding: '0.6rem 1.1rem', background: 'white', color: 'var(--primary)', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Plus size={16} /> New Invoice
          </Link>
          <Link to="/clients" style={{ padding: '0.6rem 1.1rem', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1.5px solid rgba(255,255,255,0.4)' }}>
            <Users size={16} /> Add Client
          </Link>
          <Link to="/billing" style={{ padding: '0.6rem 1.1rem', background: 'rgba(255,255,255,0.2)', color: 'white', borderRadius: 'var(--radius)', fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', border: '1.5px solid rgba(255,255,255,0.4)' }}>
            <Zap size={16} /> Upgrade Plan
          </Link>
        </div>
      </div>
    </div>
  );
}
