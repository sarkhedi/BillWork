import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Save, Send, Eye, X, FileText } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const TAX_RATES = [0, 5, 12, 18, 28];

const templates = [
  { id: 'modern', name: 'Modern', color: '#D97742', bg: '#FDF8F4' },
  { id: 'classic', name: 'Classic', color: '#1E293B', bg: '#FFFFFF' },
  { id: 'minimal', name: 'Minimal', color: '#64748B', bg: '#F8FAFC' },
  { id: 'bold', name: 'Bold', color: '#0F172A', bg: '#F1F5F9' },
];

export default function InvoiceBuilder() {
  const navigate = useNavigate();
  const { workspace } = useAuth();
  const [clients, setClients] = useState([]);
  const [demoClients] = useState([
    { id: 'demo1', name: 'Rahul Sharma', email: 'rahul@techcorp.in', phone: '9876543210', stateCode: 'MH', billingAddress: '123, Andheri West, Mumbai - 400053' },
    { id: 'demo2', name: 'Priya Patel', email: 'priya@designstudio.com', phone: '9123456789', stateCode: 'GJ', billingAddress: '45, SG Highway, Ahmedabad - 380015' },
    { id: 'demo3', name: 'Amit Kumar', email: 'amit@startup.io', phone: '9988776655', stateCode: 'DL', billingAddress: '789, Connaught Place, New Delhi - 110001' },
  ]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState('modern');

  const [formData, setFormData] = useState({
    clientId: '',
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
    terms: workspace?.defaultTerms || 'Payment due within 30 days',
    reverseCharge: false
  });

  const [lineItems, setLineItems] = useState([{
    description: '',
    hsnSac: '',
    quantity: 1,
    unit: 'pcs',
    rate: 0,
    taxRate: 18,
    discount: 0
  }]);

  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState(0);
  const [showPreview, setShowPreview] = useState(true);

  const selectedClient = clients.find(c => c.id === formData.clientId);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const data = await api.clients.list();
      setClients([...demoClients, ...data]);
    } catch (error) {
      console.error('Error loading clients:', error);
      setClients(demoClients);
    } finally {
      setLoading(false);
    }
  };

  const addItem = () => {
    setLineItems([...lineItems, {
      description: '',
      hsnSac: '',
      quantity: 1,
      unit: 'pcs',
      rate: 0,
      taxRate: 18,
      discount: 0
    }]);
  };

  const removeItem = (index) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    setLineItems(lineItems.map((item, i) => {
      if (i === index) return { ...item, [field]: value };
      return item;
    }));
  };

  const { subtotal, cgst, sgst, igst, total } = useMemo(() => {
    let subtotal = 0;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    lineItems.forEach(item => {
      const itemTotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0);
      const afterDiscount = itemTotal * (1 - (parseFloat(item.discount) || 0) / 100);
      subtotal += afterDiscount;
      
      const taxAmount = afterDiscount * (parseFloat(item.taxRate) || 0) / 100;
      cgst += taxAmount / 2;
      sgst += taxAmount / 2;
      igst += taxAmount;
    });

    let discountAmount = 0;
    if (discountType === 'percent') {
      discountAmount = subtotal * (parseFloat(discountValue) || 0) / 100;
    } else {
      discountAmount = parseFloat(discountValue) || 0;
    }

    const afterDiscount = subtotal - discountAmount;
    cgst = afterDiscount * cgst / (subtotal || 1);
    sgst = afterDiscount * sgst / (subtotal || 1);
    igst = afterDiscount * igst / (subtotal || 1);

    return {
      subtotal: afterDiscount,
      cgst,
      sgst,
      igst,
      total: afterDiscount + cgst + sgst + igst
    };
  }, [lineItems, discountType, discountValue]);

  const isIntraState = selectedClient?.stateCode === workspace?.stateCode;

  const handleSave = async (status = 'DRAFT') => {
    if (!formData.clientId) {
      alert('Please select a client');
      return;
    }

    setSaving(true);
    try {
      const invoice = await api.invoices.create({
        ...formData,
        lineItems: lineItems.filter(item => item.description),
        status,
        currency: 'INR'
      });

      if (invoice.id) {
        navigate(`/invoices/${invoice.id}`);
      }
    } catch (error) {
      console.error('Error saving invoice:', error);
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div style={{ display: 'flex', gap: '1.5rem', minHeight: 'calc(100vh - 4rem)', flexDirection: 'column' }}>
      <style>{`
        @media (max-width: 900px) {
          .invoice-builder-container {
            flex-direction: column !important;
          }
          .invoice-form { width: 100% !important; }
          .invoice-preview { width: 100% !important; position: relative !important; top: auto !important; }
          .line-items-grid { grid-template-columns: 1fr !important; gap: 0.5rem !important; }
          .form-row { flex-direction: column !important; }
          .form-row .form-group { width: 100% !important; }
        }
        @media (max-width: 600px) {
          .invoice-header { flex-direction: column !important; gap: 1rem !important; }
          .template-selector { overflow-x: auto !important; padding-bottom: 0.5rem !important; }
          .template-card { min-width: 80px !important; padding: 0.5rem !important; }
        }
        .template-selector { display: flex; gap: 0.75rem; padding: 0.5rem; }
        .template-card { 
          padding: 0.75rem 1rem; border-radius: var(--radius); cursor: pointer; 
          border: 2px solid transparent; transition: all 0.2s; text-align: center;
          min-width: 100px;
        }
        .template-card:hover { border-color: var(--primary-muted); }
        .template-card.selected { border-color: var(--primary); background: var(--primary-light); }
        .template-preview { 
          width: 60px; height: 80px; border-radius: 4px; margin: 0 auto 0.5rem;
          display: flex; align-items: center; justify-content: center;
        }
      `}</style>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }} className="invoice-form">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }} className="invoice-header">
          <h1>Create Invoice</h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary" onClick={() => setShowPreview(!showPreview)}>
              <Eye size={18} /> {showPreview ? 'Hide Preview' : 'Show Preview'}
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'block' }}>Invoice Template</label>
          <div className="template-selector">
            {templates.map(t => (
              <div key={t.id} className={`template-card ${selectedTemplate === t.id ? 'selected' : ''}`} onClick={() => setSelectedTemplate(t.id)}>
                <div className="template-preview" style={{ background: t.bg, border: `2px solid ${t.color}` }}>
                  <div style={{ width: '40px', height: '50px', background: t.bg, borderRadius: '2px', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: '4px', left: '4px', right: '4px', height: '8px', background: t.color, borderRadius: '1px' }}></div>
                    <div style={{ position: 'absolute', top: '16px', left: '4px', right: '4px', height: '2px', background: t.color, opacity: 0.3 }}></div>
                    <div style={{ position: 'absolute', top: '22px', left: '4px', right: '4px', height: '2px', background: t.color, opacity: 0.3 }}></div>
                    <div style={{ position: 'absolute', top: '28px', left: '4px', right: '8px', height: '2px', background: t.color, opacity: 0.3 }}></div>
                    <div style={{ position: 'absolute', bottom: '6px', left: '4px', right: '12px', height: '3px', background: t.color, borderRadius: '1px' }}></div>
                  </div>
                </div>
                <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{t.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ flex: 1, overflow: 'auto' }}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }} className="form-row">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Client *</label>
              <select className="form-control" value={formData.clientId} onChange={(e) => setFormData({ ...formData, clientId: e.target.value })} required>
                <option value="">Select a client...</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Invoice Number</label>
              <input type="text" className="form-control" value={`${workspace?.invoicePrefix || 'INV'}-XXXX`} disabled />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }} className="form-row">
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Issue Date</label>
              <input type="date" className="form-control" value={formData.issueDate} onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })} />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Due Date</label>
              <input type="date" className="form-control" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
            </div>
          </div>

          <h3 style={{ marginBottom: '1rem' }}>Line Items</h3>
          
          <div style={{ background: 'var(--bg)', padding: '1rem', borderRadius: 'var(--radius)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 0.75fr 1fr 1fr 0.5fr', gap: '0.5rem', marginBottom: '0.5rem' }} className="line-items-grid">
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Description</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>HSN/SAC</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Qty</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Rate</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Tax %</div>
              <div></div>
            </div>

            {lineItems.map((item, index) => (
              <div key={index} style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 0.75fr 1fr 1fr 0.5fr', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'flex-end' }} className="line-items-grid">
                <input type="text" className="form-control" style={{ fontSize: '0.875rem' }} value={item.description} onChange={(e) => updateItem(index, 'description', e.target.value)} placeholder="Service or product" />
                <input type="text" className="form-control" style={{ fontSize: '0.875rem' }} value={item.hsnSac} onChange={(e) => updateItem(index, 'hsnSac', e.target.value)} placeholder="HSN/SAC" />
                <input type="number" className="form-control" style={{ fontSize: '0.875rem' }} value={item.quantity} onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)} min="0" />
                <input type="number" className="form-control" style={{ fontSize: '0.875rem' }} value={item.rate} onChange={(e) => updateItem(index, 'rate', parseFloat(e.target.value) || 0)} min="0" step="0.01" />
                <select className="form-control" style={{ fontSize: '0.875rem' }} value={item.taxRate} onChange={(e) => updateItem(index, 'taxRate', parseFloat(e.target.value))}>
                  {TAX_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
                </select>
                <button className="btn btn-secondary btn-sm" style={{ padding: '0.5rem', color: 'var(--danger)' }} onClick={() => removeItem(index)} disabled={lineItems.length === 1}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            
            <button className="btn btn-secondary btn-sm" onClick={addItem} style={{ marginTop: '0.5rem' }}>
              <Plus size={14} /> Add Item
            </button>
          </div>

          <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem' }} className="form-row">
            <div style={{ flex: 1 }}>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-control" rows={2} value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Additional notes..." />
              </div>
              <div className="form-group">
                <label className="form-label">Terms & Conditions</label>
                <textarea className="form-control" rows={2} value={formData.terms} onChange={(e) => setFormData({ ...formData, terms: e.target.value })} />
              </div>
            </div>
            
            <div style={{ width: 280 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Discount</span>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <input type="number" className="form-control" style={{ width: 60, padding: '0.25rem 0.5rem', fontSize: '0.875rem' }} value={discountValue} onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)} min="0" />
                  <select className="form-control" style={{ width: 50, padding: '0.25rem', fontSize: '0.75rem' }} onChange={(e) => setDiscountType(e.target.value)} value={discountType}>
                    <option value="percent">%</option>
                    <option value="flat">₹</option>
                  </select>
                </div>
              </div>

              {isIntraState ? (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>CGST</span>
                    <span>{formatCurrency(cgst)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>SGST</span>
                    <span>{formatCurrency(sgst)}</span>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>IGST</span>
                  <span>{formatCurrency(igst)}</span>
                </div>
              )}

              <div style={{ borderTop: '2px solid var(--border)', margin: '1rem 0', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.25rem' }}>
                  <span>Total</span>
                  <span style={{ color: 'var(--primary)' }}>{formatCurrency(total)}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={() => handleSave('DRAFT')} disabled={saving}>
              <Save size={18} /> {saving ? 'Saving...' : 'Save Draft'}
            </button>
            <button className="btn btn-primary" onClick={() => handleSave('SENT')} disabled={saving}>
              <Send size={18} /> Save & Send
            </button>
          </div>
        </div>
      </div>

      {showPreview && (
        <div style={{ width: 450, position: 'sticky', top: 0, height: 'fit-content' }} className="invoice-preview">
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Live Preview</h3>
            </div>
            
            <div style={{ background: templates.find(t => t.id === selectedTemplate)?.bg || '#FDF8F4', padding: '1.5rem', border: '1px solid var(--border)', borderRadius: 'var(--radius)', fontSize: '0.813rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `2px solid ${templates.find(t => t.id === selectedTemplate)?.color || '#D97742'}`, paddingBottom: '1rem', marginBottom: '1rem', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  {workspace?.logoUrl && (
                    <div style={{ width: '42px', height: '42px', border: '1px solid var(--border)', borderRadius: 'var(--radius)', background: 'var(--bg-white)', padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      <img src={workspace.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    </div>
                  )}
                  <div>
                    <h2 style={{ color: templates.find(t => t.id === selectedTemplate)?.color || '#D97742', fontSize: '1.2rem', marginBottom: '0.1rem', fontWeight: 800 }}>INVOICE</h2>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{workspace?.invoicePrefix || 'INV'}-XXXX</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{workspace?.name || 'Your Business'}</div>
                  {workspace?.gstin && <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>GSTIN: {workspace.gstin}</div>}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.75rem' }}>
                <div>
                  <div style={{ color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Bill To:</div>
                  <div style={{ fontWeight: 600 }}>{selectedClient?.name || 'Client Name'}</div>
                  {selectedClient?.billingAddress && <div style={{ color: 'var(--text-muted)' }}>{selectedClient.billingAddress}</div>}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.25rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Issue:</span>
                    <span style={{ fontWeight: 500 }}>{formData.issueDate}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Due:</span>
                    <span style={{ fontWeight: 500 }}>{formData.dueDate}</span>
                  </div>
                </div>
              </div>

              <table style={{ width: '100%', marginBottom: '1rem', fontSize: '0.75rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <th style={{ padding: '0.5rem 0', textAlign: 'left', background: 'transparent' }}>Description</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'center', background: 'transparent' }}>Qty</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'right', background: 'transparent' }}>Rate</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'right', background: 'transparent' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.filter(i => i.description).map((item, i) => (
                    <tr key={i}>
                      <td style={{ padding: '0.5rem 0' }}>{item.description}</td>
                      <td style={{ padding: '0.5rem 0', textAlign: 'center' }}>{item.quantity}</td>
                      <td style={{ padding: '0.5rem 0', textAlign: 'right' }}>₹{item.rate.toFixed(2)}</td>
                      <td style={{ padding: '0.5rem 0', textAlign: 'right' }}>₹{(item.quantity * item.rate).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{ width: 180 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  {isIntraState ? (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>CGST</span>
                        <span>{formatCurrency(cgst)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.75rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>SGST</span>
                        <span>{formatCurrency(sgst)}</span>
                      </div>
                    </>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>IGST</span>
                      <span>{formatCurrency(igst)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1rem', borderTop: '1px solid var(--border)', paddingTop: '0.5rem', marginTop: '0.5rem' }}>
                    <span>Total</span>
                    <span style={{ color: 'var(--primary)' }}>{formatCurrency(total)}</span>
                  </div>
                  <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {isIntraState ? 'GST inclusive' : 'IGST applicable'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
