import { useState, useEffect } from 'react';
import { Users, Mail, Trash2, Copy, Check } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function Team() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteCode, setInviteCode] = useState('');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadTeam();
    loadInviteCode();
  }, []);

  const loadTeam = async () => {
    try {
      const data = await api.team.list();
      setMembers(data);
    } catch (error) {
      console.error('Error loading team:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadInviteCode = async () => {
    try {
      const data = await api.workspace.getInviteCode();
      setInviteCode(data.inviteCode);
    } catch (error) {
      if (user?.isLocal && user?.workspace?.inviteCode) {
        setInviteCode(user.workspace.inviteCode);
      } else {
        console.error('Error loading invite code:', error);
      }
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await api.team.invite({ email: inviteEmail });
      setInviteEmail('');
      setShowInviteModal(false);
      loadTeam();
    } catch (error) {
      console.error('Error inviting member:', error);
    }
  };

  const handleRemove = async (memberId) => {
    if (confirm('Are you sure you want to remove this team member?')) {
      await api.team.remove(memberId);
      loadTeam();
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Team Management</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your agency team members</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowInviteModal(true)}>
          <Mail size={18} /> Invite Member
        </button>
      </div>

      {inviteCode && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Invite Code</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Share this code with team members to join your workspace</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <code style={{ 
                background: 'var(--bg)', 
                padding: '0.75rem 1rem', 
                borderRadius: 'var(--radius)', 
                fontSize: '1.25rem',
                fontWeight: 600,
                letterSpacing: '0.1em'
              }}>
                {inviteCode}
              </code>
              <button className="btn btn-secondary" onClick={copyInviteCode}>
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h2 style={{ fontSize: '1.125rem', marginBottom: '1.5rem' }}>Team Members</h2>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>Loading...</div>
        ) : members.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <Users size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
            <p>No team members yet</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.id}>
                    <td style={{ fontWeight: 600 }}>
                      {member.user.firstName} {member.user.lastName}
                    </td>
                    <td>{member.user.email}</td>
                    <td>
                      <span className="badge badge-draft" style={{ textTransform: 'capitalize' }}>
                        {member.role.toLowerCase().replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{formatDate(member.joinedAt)}</td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleRemove(member.id)}>
                        <Trash2 size={14} /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showInviteModal && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.5)', 
          display: 'flex', alignItems: 'center', justifyContent: 'center', 
          zIndex: 1000 
        }} onClick={() => setShowInviteModal(false)}>
          <div className="card" style={{ width: '100%', maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '1.5rem' }}>Invite Team Member</h2>
            <form onSubmit={handleInvite}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  value={inviteEmail} 
                  onChange={(e) => setInviteEmail(e.target.value)} 
                  placeholder="colleague@company.com"
                  required 
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowInviteModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Send Invite</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
