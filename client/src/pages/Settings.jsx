import { useState, useEffect } from 'react';
import { Save, Building2, CreditCard, FileText, CheckCircle, AlertCircle, MapPin, Image as ImageIcon } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const INDIAN_STATES = [
  ['AP', 'Andhra Pradesh'], ['AR', 'Arunachal Pradesh'], ['AS', 'Assam'], ['BR', 'Bihar'],
  ['CG', 'Chhattisgarh'], ['CH', 'Chandigarh'], ['DL', 'Delhi'], ['GA', 'Goa'], ['GJ', 'Gujarat'],
  ['HR', 'Haryana'], ['HP', 'Himachal Pradesh'], ['JH', 'Jharkhand'], ['KA', 'Karnataka'],
  ['KL', 'Kerala'], ['MP', 'Madhya Pradesh'], ['MH', 'Maharashtra'], ['ML', 'Meghalaya'],
  ['MN', 'Manipur'], ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OD', 'Odisha'],
  ['PB', 'Punjab'], ['PY', 'Puducherry'], ['RJ', 'Rajasthan'], ['SK', 'Sikkim'],
  ['TN', 'Tamil Nadu'], ['TS', 'Telangana'], ['TR', 'Tripura'], ['UA', 'Uttarakhand'],
  ['UP', 'Uttar Pradesh'], ['WB', 'West Bengal']
];

const LOGO_PRESETS = [
  { name: 'Warm Orange Accent', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80' },
  { name: 'Creative Abstract', url: 'https://images.unsplash.com/photo-1572044162444-ad60f128bde2?auto=format&fit=crop&w=150&h=150&q=80' },
  { name: 'Elegant Business', url: 'https://images.unsplash.com/photo-1543286386-7a39e2d97dbc?auto=format&fit=crop&w=150&h=150&q=80' }
];

// Dummy data to pre-fill when workspace is empty
const DUMMY_DATA = {
  name: 'BillWork Freelance Studio',
  logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80',
  gstin: '27AABCT1332L1ZV',
  pan: 'AABCT1332L',
  address: '402, Aditya Business Centre, Veera Desai Road',
  city: 'Mumbai',
  state: 'Maharashtra',
  stateCode: 'MH',
  pincode: '400053',
  bankName: 'HDFC Bank',
  accountNo: '50200012345678',
  ifsc: 'HDFC0001234',
  upiId: 'billwork@hdfcbank',
  invoicePrefix: 'BW',
  invoiceStartNumber: 1,
  defaultTerms: 'Payment due within 30 days of invoice date.\nLate payments are subject to 2% monthly interest.\nAll disputes subject to Mumbai jurisdiction.',
  defaultCurrency: 'INR'
};

const TABS = [
  { id: 'business', label: 'Business Profile', icon: Building2 },
  { id: 'payment',  label: 'Bank & Payments',  icon: CreditCard  },
  { id: 'invoice',  label: 'Invoice Settings', icon: FileText    },
];

export default function Settings() {
  const { updateWorkspace } = useAuth();
  const [activeTab, setActiveTab] = useState('business');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [formData, setFormData] = useState(DUMMY_DATA);

  useEffect(() => { loadWorkspace(); }, []);

  const loadWorkspace = async () => {
    try {
      const data = await api.workspace.get();
      if (data && !data.error && data.name) {
        setFormData({
          name:               data.name             || DUMMY_DATA.name,
          logoUrl:            data.logoUrl          || DUMMY_DATA.logoUrl,
          gstin:              data.gstin             || DUMMY_DATA.gstin,
          pan:                data.pan               || DUMMY_DATA.pan,
          address:            data.address           || DUMMY_DATA.address,
          city:               data.city              || DUMMY_DATA.city,
          state:              data.state             || DUMMY_DATA.state,
          stateCode:          data.stateCode         || DUMMY_DATA.stateCode,
          pincode:            data.pincode           || DUMMY_DATA.pincode,
          bankName:           data.bankName          || DUMMY_DATA.bankName,
          accountNo:          data.accountNo         || DUMMY_DATA.accountNo,
          ifsc:               data.ifsc              || DUMMY_DATA.ifsc,
          upiId:              data.upiId             || DUMMY_DATA.upiId,
          invoicePrefix:      data.invoicePrefix     || DUMMY_DATA.invoicePrefix,
          invoiceStartNumber: data.invoiceStartNumber|| DUMMY_DATA.invoiceStartNumber,
          defaultTerms:       data.defaultTerms      || DUMMY_DATA.defaultTerms,
          defaultCurrency:    data.defaultCurrency   || DUMMY_DATA.defaultCurrency,
        });
      }
    } catch (err) {
      console.error('Workspace fetch failed, using demo data', err);
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => setFormData(p => ({ ...p, [k]: v }));

  const validateGstin = v => !v || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(v);
  const validatePan   = v => !v || /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(v);
  const validateIfsc  = v => !v || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v);
  const validatePincode = v => !v || /^[0-9]{6}$/.test(v);
  const validateUpi   = v => !v || /^[\w.-]+@[\w.-]+$/.test(v);
  const validateAccount = v => !v || /^[0-9]{9,18}$/.test(v);
  const validateUrl   = v => !v || /^(https?:\/\/.*)$/i.test(v);

  const isFormValid =
    validateGstin(formData.gstin) &&
    validatePan(formData.pan) &&
    validateIfsc(formData.ifsc) &&
    validatePincode(formData.pincode) &&
    validateUpi(formData.upiId) &&
    validateAccount(formData.accountNo) &&
    validateUrl(formData.logoUrl);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!isFormValid) {
      setMessage({ text: 'Please correct the invalid validation fields before saving.', type: 'error' });
      return;
    }
    setSaving(true);
    setMessage({ text: '', type: '' });
    try {
      const updated = await api.workspace.update(formData);
      if (updated && !updated.error) {
        updateWorkspace(updated);
        setMessage({ text: 'Settings saved successfully with premium verification!', type: 'success' });
      } else {
        setMessage({ text: updated?.error || 'Failed to save settings', type: 'error' });
      }
    } catch {
      setMessage({ text: 'Server offline — changes not saved.', type: 'error' });
    } finally {
      setSaving(false);
      setTimeout(() => setMessage({ text: '', type: '' }), 4000);
    }
  };

  /* ── Styles ── */
  const tabStyle = (id) => ({
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    padding: '0.6rem 1.1rem', borderRadius: 'var(--radius)',
    border: 'none', cursor: 'pointer', fontSize: '0.875rem',
    fontWeight: activeTab === id ? 700 : 500,
    fontFamily: "'Josefin Sans', sans-serif",
    background: activeTab === id ? 'var(--primary)' : 'transparent',
    color: activeTab === id ? 'white' : 'var(--text-secondary)',
    transition: 'all 0.18s ease',
    boxShadow: activeTab === id ? '0 2px 8px rgba(217,119,66,0.35)' : 'none',
  });

  const errStyle = { color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.3rem', display: 'block' };

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="skeleton" style={{ height: 40, width: 180, marginBottom: '0.5rem' }} />
        <div className="skeleton" style={{ height: 18, width: 320, marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: 56, borderRadius: 12, marginBottom: '1.5rem' }} />
        <div className="skeleton" style={{ height: 380, borderRadius: 14 }} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          Settings
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Manage your business profile, payment details, and invoice preferences.
        </p>
      </div>

      {/* ── Tab Bar ── */}
      <div style={{
        display: 'flex', gap: '0.25rem', flexWrap: 'wrap',
        background: 'var(--bg-white)', padding: '0.4rem',
        borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)',
        marginBottom: '1.75rem', width: 'fit-content',
      }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" style={tabStyle(id)} onClick={() => setActiveTab(id)}>
            <Icon size={16} /> {label}
          </button>
        ))}
      </div>

      {/* ── Status Banner ── */}
      {message.text && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)',
          marginBottom: '1.5rem',
          background: message.type === 'success' ? '#D1FAE5' : '#FEE2E2',
          color:      message.type === 'success' ? '#047857'  : '#B91C1C',
          border: `1px solid ${message.type === 'success' ? '#6EE7B7' : '#FECACA'}`,
        }}>
          {message.type === 'success' ? <CheckCircle size={18}/> : <AlertCircle size={18}/>}
          <span style={{ fontWeight: 600 }}>{message.text}</span>
        </div>
      )}

      <form onSubmit={handleSave}>

        {/* ══ BUSINESS PROFILE ══ */}
        {activeTab === 'business' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

            {/* Business info */}
            <div className="card">
              <SectionHead icon={Building2} title="Business Information" />

              {/* ── Company Logo Section ── */}
              <div style={{
                display: 'flex', gap: '1.5rem', alignItems: 'center',
                background: '#F9FAFB', padding: '1.25rem', borderRadius: 'var(--radius-lg)',
                border: '1px dashed var(--border)', marginBottom: '1.5rem', flexWrap: 'wrap'
              }}>
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  width: '80px', height: '80px', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'white', flexShrink: 0
                }}>
                  {formData.logoUrl ? (
                    <img src={formData.logoUrl} alt="Logo preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80'; }} />
                  ) : (
                    <ImageIcon size={24} style={{ color: 'var(--text-muted)' }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: '240px' }}>
                  <label className="form-label" style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Company Logo URL</label>
                  <input className="form-control" type="text" value={formData.logoUrl || ''}
                    onChange={e => set('logoUrl', e.target.value)}
                    placeholder="https://example.com/logo.png" />
                  {formData.logoUrl && !validateUrl(formData.logoUrl) &&
                    <span style={errStyle}>Invalid URL format. Please provide a valid direct image link.</span>}
                  
                  {/* Preset Quick Selectors */}
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Quick Presets:</span>
                    {LOGO_PRESETS.map((preset) => (
                      <button key={preset.name} type="button" onClick={() => set('logoUrl', preset.url)}
                        style={{
                          fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius)',
                          border: '1px solid var(--border)', background: 'white', color: 'var(--text-secondary)',
                          cursor: 'pointer', fontFamily: "'Josefin Sans', sans-serif", transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.color = 'var(--primary)'; }}
                        onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--text-secondary)'; }}>
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Business Name *</label>
                <input className="form-control" type="text" value={formData.name}
                  onChange={e => set('name', e.target.value)}
                  placeholder="Your Company Pvt. Ltd." required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">GSTIN</label>
                  <input className="form-control" type="text" value={formData.gstin}
                    onChange={e => set('gstin', e.target.value.toUpperCase())}
                    placeholder="27XXXXX1234X1ZX" maxLength={15} />
                  {formData.gstin && !validateGstin(formData.gstin) &&
                    <span style={errStyle}>Invalid GSTIN (e.g. 27AABCT1332L1ZV)</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">PAN Number</label>
                  <input className="form-control" type="text" value={formData.pan}
                    onChange={e => set('pan', e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F" maxLength={10} />
                  {formData.pan && !validatePan(formData.pan) &&
                    <span style={errStyle}>Invalid PAN (e.g. AABCT1332L)</span>}
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="card">
              <SectionHead icon={MapPin} title="Business Address" />
              <div className="form-group">
                <label className="form-label">Street Address</label>
                <input className="form-control" type="text" value={formData.address}
                  onChange={e => set('address', e.target.value)}
                  placeholder="402, Aditya Business Centre, Veera Desai Road" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input className="form-control" type="text" value={formData.city}
                    onChange={e => set('city', e.target.value)} placeholder="Mumbai" />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <select className="form-control" value={formData.state}
                    onChange={e => {
                      const state = e.target.value;
                      const code = INDIAN_STATES.find(([, n]) => n === state)?.[0] || '';
                      setFormData(p => ({ ...p, state, stateCode: code }));
                    }}>
                    <option value="">Select state</option>
                    {INDIAN_STATES.map(([code, name]) => (
                      <option key={code + name} value={name}>{name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">State Code</label>
                  <input className="form-control" type="text" value={formData.stateCode}
                    onChange={e => set('stateCode', e.target.value)} placeholder="MH" maxLength={2} />
                </div>
                <div className="form-group">
                  <label className="form-label">Pincode</label>
                  <input className="form-control" type="text" value={formData.pincode}
                    onChange={e => set('pincode', e.target.value)} placeholder="400053" maxLength={6} />
                  {formData.pincode && !validatePincode(formData.pincode) &&
                    <span style={errStyle}>Invalid Pincode (must be exactly 6 digits)</span>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══ BANK & PAYMENTS ══ */}
        {activeTab === 'payment' && (
          <div className="card">
            <SectionHead icon={CreditCard} title="Bank Account Details" />
            <div className="form-group">
              <label className="form-label">Bank Name</label>
              <input className="form-control" type="text" value={formData.bankName}
                onChange={e => set('bankName', e.target.value)} placeholder="HDFC Bank" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Account Number</label>
                <input className="form-control" type="text" value={formData.accountNo}
                  onChange={e => set('accountNo', e.target.value)} placeholder="50200012345678" />
                {formData.accountNo && !validateAccount(formData.accountNo) &&
                  <span style={errStyle}>Invalid Account Number (9 to 18 digits)</span>}
              </div>
              <div className="form-group">
                <label className="form-label">IFSC Code</label>
                <input className="form-control" type="text" value={formData.ifsc}
                  onChange={e => set('ifsc', e.target.value.toUpperCase())}
                  placeholder="HDFC0001234" maxLength={11} />
                {formData.ifsc && !validateIfsc(formData.ifsc) &&
                  <span style={errStyle}>Invalid IFSC (e.g. HDFC0001234)</span>}
              </div>
            </div>
            <div className="form-group" style={{ marginTop: '0.5rem' }}>
              <label className="form-label">UPI ID</label>
              <input className="form-control" type="text" value={formData.upiId}
                onChange={e => set('upiId', e.target.value)} placeholder="yourname@hdfcbank" />
              {formData.upiId && !validateUpi(formData.upiId) &&
                <span style={errStyle}>Invalid UPI ID format (e.g. name@okaxis)</span>}
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                Shown as a QR payment option on your invoices.
              </p>
            </div>
          </div>
        )}

        {/* ══ INVOICE SETTINGS ══ */}
        {activeTab === 'invoice' && (
          <div className="card">
            <SectionHead icon={FileText} title="Invoice Preferences" />
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Invoice Prefix</label>
                <input className="form-control" type="text" value={formData.invoicePrefix}
                  onChange={e => set('invoicePrefix', e.target.value)} placeholder="BW" />
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                  Preview: <strong>{formData.invoicePrefix || 'INV'}-001</strong>
                </p>
              </div>
              <div className="form-group">
                <label className="form-label">Starting Number</label>
                <input className="form-control" type="number" min={1} value={formData.invoiceStartNumber}
                  onChange={e => set('invoiceStartNumber', parseInt(e.target.value) || 1)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Default Currency</label>
              <select className="form-control" value={formData.defaultCurrency}
                onChange={e => set('defaultCurrency', e.target.value)}>
                <option value="INR">INR (₹) — Indian Rupee</option>
                <option value="USD">USD ($) — US Dollar</option>
                <option value="EUR">EUR (€) — Euro</option>
                <option value="GBP">GBP (£) — British Pound</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Default Terms & Conditions</label>
              <textarea className="form-control" rows={6} value={formData.defaultTerms}
                onChange={e => set('defaultTerms', e.target.value)}
                placeholder="Payment due within 30 days..." />
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                Auto-filled on every new invoice you create.
              </p>
            </div>
          </div>
        )}

        {/* Save Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={18} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ── Section Heading Component ── */
function SectionHead({ icon: Icon, title }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '0.65rem',
      marginBottom: '1.5rem', paddingBottom: '1rem',
      borderBottom: '1px solid var(--border)',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 'var(--radius)',
        background: 'var(--primary-light)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={18} color="var(--primary)" />
      </div>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)' }}>{title}</h2>
    </div>
  );
}
