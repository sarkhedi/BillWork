import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Send, Edit, Trash2, Mail, Eye, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { workspace } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvoice();
  }, [id]);

  const loadInvoice = async () => {
    try {
      const data = await api.invoices.get(id);
      setInvoice(data);
    } catch (error) {
      console.error('Error loading invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    await api.invoices.updateStatus(id, newStatus);
    loadInvoice();
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      await api.invoices.delete(id);
      navigate('/invoices');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(Number(amount));
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400 }}>
        <div className="skeleton" style={{ width: 200, height: 40 }} />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <h2>Invoice not found</h2>
        <Link to="/invoices" className="btn btn-primary" style={{ marginTop: '1rem' }}>Back to Invoices</Link>
      </div>
    );
  }

  const isIntraState = invoice.client?.stateCode === workspace?.stateCode;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/invoices" className="btn btn-secondary btn-sm">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 style={{ fontSize: '1.5rem' }}>{invoice.invoiceNumber}</h1>
            <span className={`badge badge-${invoice.status.toLowerCase()}`} style={{ marginTop: '0.5rem' }}>{invoice.status}</span>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" onClick={() => alert('PDF download coming soon')}>
            <Download size={18} /> Download PDF
          </button>
          <button className="btn btn-secondary" onClick={() => alert('Email sending coming soon')}>
            <Mail size={18} /> Send Email
          </button>
          <Link to={`/invoices/${id}?edit=true`} className="btn btn-primary">
            <Edit size={18} /> Edit
          </Link>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1.5rem' }}>
        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid var(--primary)', paddingBottom: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
                {workspace?.logoUrl && (
                  <div style={{ width: '64px', height: '64px', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', background: 'var(--bg-white)', padding: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <img src={workspace.logoUrl} alt="Company Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                )}
                <div>
                  <h2 style={{ color: 'var(--primary)', marginBottom: '0.25rem', fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.01em' }}>INVOICE</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500 }}>{invoice.invoiceNumber}</p>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <h3 style={{ marginBottom: '0.25rem', fontWeight: 700 }}>{workspace?.name}</h3>
                {workspace?.gstin && <p style={{ color: 'var(--text-muted)', fontSize: '0.825rem', fontWeight: 500 }}>GSTIN: {workspace.gstin}</p>}
                {workspace?.address && <p style={{ color: 'var(--text-muted)', fontSize: '0.825rem', fontWeight: 500 }}>{workspace.address}</p>}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
              <div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>Bill To:</p>
                <h3 style={{ fontSize: '1.125rem', marginBottom: '0.25rem' }}>{invoice.client?.name}</h3>
                {invoice.client?.billingAddress && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{invoice.client.billingAddress}</p>}
                {invoice.client?.gstin && <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>GSTIN: {invoice.client.gstin}</p>}
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ display: 'flex', gap: '2rem', marginBottom: '0.5rem' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Issue Date</span>
                    <p style={{ fontWeight: 500 }}>{formatDate(invoice.issueDate)}</p>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Due Date</span>
                    <p style={{ fontWeight: 500 }}>{formatDate(invoice.dueDate)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>HSN/SAC</th>
                    <th style={{ textAlign: 'center' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Rate</th>
                    <th style={{ textAlign: 'right' }}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lineItems?.map((item) => (
                    <tr key={item.id}>
                      <td>{item.description}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{item.hsnSac || '-'}</td>
                      <td style={{ textAlign: 'center' }}>{item.quantity} {item.unit}</td>
                      <td style={{ textAlign: 'right' }}>{formatCurrency(item.rate)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 500 }}>{formatCurrency(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {invoice.notes && (
              <div style={{ marginTop: '2rem' }}>
                <h4 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Notes</h4>
                <p style={{ fontSize: '0.875rem' }}>{invoice.notes}</p>
              </div>
            )}

            {invoice.terms && (
              <div style={{ marginTop: '1rem' }}>
                <h4 style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Terms & Conditions</h4>
                <p style={{ fontSize: '0.875rem' }}>{invoice.terms}</p>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1.5rem' }}>Invoice Summary</h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>

            {Number(invoice.discount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--danger)' }}>
                <span>Discount</span>
                <span>- {formatCurrency(invoice.discount)}</span>
              </div>
            )}

            {isIntraState ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>CGST</span>
                  <span>{formatCurrency(invoice.cgst)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>SGST</span>
                  <span>{formatCurrency(invoice.sgst)}</span>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>IGST</span>
                <span>{formatCurrency(invoice.igst)}</span>
              </div>
            )}

            {Number(invoice.tds) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>TDS</span>
                <span>{formatCurrency(invoice.tds)}</span>
              </div>
            )}

            <div style={{ borderTop: '2px solid var(--border)', margin: '1rem 0', paddingTop: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '1.25rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>{formatCurrency(invoice.total)}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                {isIntraState ? 'Includes CGST + SGST' : 'Includes IGST'} • {invoice.currency}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Quick Actions</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {invoice.status !== 'PAID' && (
                <button className="btn btn-sm" style={{ background: 'var(--success)', color: 'white' }} onClick={() => handleStatusChange('PAID')}>
                  <CheckCircle size={14} /> Mark as Paid
                </button>
              )}
              {invoice.status === 'DRAFT' && (
                <button className="btn btn-sm btn-primary" onClick={() => handleStatusChange('SENT')}>
                  <Send size={14} /> Send Invoice
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
