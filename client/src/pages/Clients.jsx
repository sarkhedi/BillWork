import { useState, useEffect } from 'react';
import { Plus, Search, X, Trash2 } from 'lucide-react';
import { api } from '../lib/api';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', gstin: '', pan: '',
    billingAddress: '', city: '', state: '', stateCode: '', pincode: ''
  });

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const data = await api.clients.list();
      setClients(data);
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await api.clients.update(editingClient.id, formData);
      } else {
        await api.clients.create(formData);
      }
      setShowModal(false);
      setEditingClient(null);
      resetForm();
      loadClients();
    } catch (error) {
      console.error('Error saving client:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this client?')) {
      await api.clients.delete(id);
      loadClients();
    }
  };

  const openEdit = (client) => {
    setEditingClient(client);
    setFormData({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      gstin: client.gstin || '',
      pan: client.pan || '',
      billingAddress: client.billingAddress || '',
      city: client.city || '',
      state: client.state || '',
      stateCode: client.stateCode || '',
      pincode: client.pincode || ''
    });
    setShowModal(true);
  };

  const validateGstin = v => !v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v);
  const validatePan   = v => !v || /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v);
  const validatePhone = v => !v || /^[6-9][0-9]{9}$/.test(v);

  const isFormValid = 
    formData.name.trim().length >= 1 &&
    validateGstin(formData.gstin) &&
    validatePan(formData.pan) &&
    validatePhone(formData.phone);

  const resetForm = () => {
    setFormData({ name: '', email: '', phone: '', gstin: '', pan: '', billingAddress: '', city: '', state: '', stateCode: '', pincode: '' });
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p style={{ color: 'var(--text-muted)' }}>Manage your clients and their billing details.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
          <Plus size={18} /> Add Client
        </button>
      </div>

      <div className="card">
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ position: 'relative', maxWidth: '400px' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input type="text" className="form-control" placeholder="Search clients..." style={{ paddingLeft: '2.5rem' }} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>GSTIN</th>
                <th>State</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>Loading...</td></tr>
              ) : filteredClients.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No clients found</td></tr>
              ) : (
                filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td style={{ fontWeight: 600 }}>{client.name}</td>
                    <td>
                      <div>{client.email || '-'}</div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{client.phone || '-'}</div>
                    </td>
                    <td>{client.gstin || '-'}</td>
                    <td>{client.state || '-'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(client)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(client.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setShowModal(false)}>
          <div className="card" style={{ width: '100%', maxWidth: 500, maxHeight: '90vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h2>{editingClient ? 'Edit Client' : 'Add Client'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input type="text" className="form-control" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input type="tel" className="form-control" value={formData.phone || ''} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="9876543210" maxLength={10} />
                  {formData.phone && !validatePhone(formData.phone) &&
                    <span style={{ color: 'var(--danger)', fontSize: '0.72rem', marginTop: '0.25rem', display: 'block' }}>Invalid Mobile Number (must be 10 digits starting with 6-9)</span>}
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">GSTIN</label>
                  <input type="text" className="form-control" value={formData.gstin || ''} onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })} placeholder="27XXXXX1234X1ZX" maxLength={15} />
                  {formData.gstin && !validateGstin(formData.gstin) &&
                    <span style={{ color: 'var(--danger)', fontSize: '0.72rem', marginTop: '0.25rem', display: 'block' }}>Invalid GSTIN (e.g. 27AABCT1332L1ZV)</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">PAN</label>
                  <input type="text" className="form-control" value={formData.pan || ''} onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })} placeholder="ABCDE1234F" maxLength={10} />
                  {formData.pan && !validatePan(formData.pan) &&
                    <span style={{ color: 'var(--danger)', fontSize: '0.72rem', marginTop: '0.25rem', display: 'block' }}>Invalid PAN (e.g. AABCT1332L)</span>}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Billing Address</label>
                <textarea className="form-control" rows={2} value={formData.billingAddress || ''} onChange={(e) => setFormData({ ...formData, billingAddress: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input type="text" className="form-control" value={formData.city || ''} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input type="text" className="form-control" value={formData.state || ''} onChange={(e) => setFormData({ ...formData, state: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={!isFormValid}>
                  {editingClient ? 'Update' : 'Create'} Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
