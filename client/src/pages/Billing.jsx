import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import {
  Check, Star, Zap, Building, CreditCard, QrCode,
  ShieldCheck, Loader2, IndianRupee, Sparkles, ArrowRight, Lock
} from 'lucide-react';

export default function Billing() {
  const { user, fetchUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  // Checkout Modal State
  const [activeCheckout, setActiveCheckout] = useState(null); // { name, price, icon }
  const [payMethod, setPayMethod] = useState('card'); // 'card' or 'upi'
  const [checkoutStep, setCheckoutStep] = useState('input'); // 'input', 'verifying', 'success'
  
  // Form Inputs
  const [cardNo, setCardNo] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiUtr, setUpiUtr] = useState('');

  const plans = [
    {
      name: 'FREE',
      price: '₹0',
      period: '/month',
      icon: Star,
      features: ['Up to 5 invoices/month', 'Basic templates', 'Standard support'],
      popular: false
    },
    {
      name: 'PRO',
      price: '₹499',
      period: '/month',
      icon: Zap,
      features: ['Unlimited invoices', 'Advanced analytics', 'Priority support', 'Payment reminders'],
      popular: true
    },
    {
      name: 'AGENCY',
      price: '₹1,499',
      period: '/month',
      icon: Building,
      features: ['Everything in Pro', 'Multiple team members', 'Custom domains', 'Dedicated manager'],
      popular: false
    }
  ];

  const handleOpenCheckout = (plan) => {
    setActiveCheckout(plan);
    setPayMethod('card');
    setCheckoutStep('input');
    setCardNo('');
    setCardExpiry('');
    setCardCvv('');
    setUpiUtr('');
  };

  const handleProcessPayment = async (e) => {
    e.preventDefault();
    setCheckoutStep('verifying');

    // Mock real-life payment gateway delay and verification
    setTimeout(async () => {
      try {
        const data = await api.auth.upgrade({ plan: activeCheckout.name });
        if (data.success) {
          await fetchUser();
          setCheckoutStep('success');
        } else {
          setMessage('Upgrade failed during secure activation.');
          setActiveCheckout(null);
        }
      } catch (error) {
        setMessage('Network error during billing authorization.');
        setActiveCheckout(null);
      }
    }, 3000);
  };

  const calculateDaysLeft = (dateString) => {
    if (!dateString) return null;
    const expiry = new Date(dateString);
    const now = new Date();
    const diff = expiry - now;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const daysLeft = calculateDaysLeft(user?.planExpiresAt);

  return (
    <div className="animate-fade-in" style={{ fontFamily: "'Josefin Sans', sans-serif" }}>
      {/* Page Title */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          Billing & Subscription
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Activate premium capabilities and manage your active invoice plans.
        </p>
      </div>

      {/* Current Active Plan Card */}
      <div style={{
        marginBottom: '2.5rem',
        padding: '1.5rem',
        background: 'linear-gradient(135deg, #FFF3EB 0%, #FFFDFB 100%)',
        borderRadius: 'var(--radius-lg)',
        border: '1.5px solid var(--primary-muted)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1.5rem',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary)', letterSpacing: '0.08em', display: 'block', marginBottom: '0.25rem' }}>
            Current subscription
          </span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {user?.plan || 'FREE'} Plan
            {user?.plan !== 'FREE' && <Sparkles size={18} color="var(--primary)" />}
          </h2>
        </div>

        <div style={{ textAlign: 'right' }}>
          {user?.plan !== 'FREE' && user?.planExpiresAt ? (
            <div>
              <span style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '0.3rem 0.8rem',
                borderRadius: '99px',
                background: daysLeft > 5 ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)',
                color: daysLeft > 5 ? 'var(--success)' : 'var(--danger)',
                border: daysLeft > 5 ? '1px solid rgba(16,185,129,0.2)' : '1px solid rgba(239,68,68,0.2)',
                display: 'inline-block',
                marginBottom: '0.4rem'
              }}>
                Active • {daysLeft} Days Left
              </span>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Valid till {new Date(user.planExpiresAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
              </p>
            </div>
          ) : (
            <div>
              <span style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                padding: '0.3rem 0.8rem',
                borderRadius: '99px',
                background: '#F3F4F6',
                color: '#6B7280',
                border: '1px solid #E5E7EB',
                display: 'inline-block'
              }}>
                Free Tier
              </span>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                Up to 5 standard invoices per month
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Global Status message */}
      {message && (
        <div style={{
          padding: '1rem 1.25rem',
          background: message.includes('Successfully') ? '#D1FAE5' : '#FEE2E2',
          color: message.includes('Successfully') ? '#047857' : '#B91C1C',
          borderRadius: 'var(--radius-lg)',
          marginBottom: '2rem',
          border: `1.5px solid ${message.includes('Successfully') ? '#6EE7B7' : '#FECACA'}`,
          fontWeight: 600
        }}>
          {message}
        </div>
      )}

      {/* Pricing Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
        {plans.map((plan) => {
          const isCurrentPlan = user?.plan === plan.name && (plan.name === 'FREE' || (daysLeft !== null && daysLeft > 0));
          return (
            <div key={plan.name} className="card" style={{
              position: 'relative',
              border: plan.popular ? '2px solid var(--primary)' : '1.5px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              padding: '2.25rem 1.75rem 1.75rem',
              borderRadius: 'var(--radius-xl)',
              background: plan.popular ? '#FFFDFB' : 'var(--bg-white)',
              boxShadow: plan.popular ? 'var(--shadow-md)' : 'var(--shadow-sm)'
            }}>
              {plan.popular && (
                <div style={{
                  position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
                  background: 'linear-gradient(90deg, var(--primary), var(--primary-hover))',
                  color: '#fff', fontSize: '0.72rem', fontWeight: 800,
                  padding: '0.3rem 1rem', borderRadius: '99px', textTransform: 'uppercase',
                  letterSpacing: '0.06em', boxShadow: '0 2px 8px rgba(217,119,66,0.3)'
                }}>
                  Most Popular
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 'var(--radius)',
                  background: plan.popular ? 'var(--primary-light)' : '#F3F4F6',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <plan.icon size={22} color={plan.popular ? 'var(--primary)' : '#6B7280'} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text)' }}>{plan.name}</h3>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Invoice Companion</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                <span style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text)' }}>{plan.price}</span>
                <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{plan.period}</span>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '2.25rem' }}>
                {plan.features.map((feature, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Check size={12} color="var(--success)" strokeWidth={3} />
                    </div>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{feature}</span>
                  </div>
                ))}
              </div>

              {plan.name === 'FREE' ? (
                <button
                  className="btn btn-secondary btn-block btn-lg"
                  disabled={true}
                  style={{ borderRadius: 'var(--radius-lg)' }}
                >
                  Default Free Tier
                </button>
              ) : (
                <button
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'} btn-block btn-lg`}
                  style={{ borderRadius: 'var(--radius-lg)' }}
                  disabled={isCurrentPlan || loading}
                  onClick={() => handleOpenCheckout(plan)}
                >
                  {isCurrentPlan ? 'Current Active Plan' : `Upgrade to ${plan.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* ══ MULTI-STEP SECURE CHECKOUT MODAL ══ */}
      {activeCheckout && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(45,31,23,0.6)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '1rem'
        }}>
          <div style={{
            background: '#fff', width: '100%', maxWidth: '480px',
            borderRadius: 'var(--radius-xl)', overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)', border: '1.5px solid var(--border)',
            animation: 'fadeIn 0.25s ease-out'
          }}>
            
            {/* Modal Header */}
            <div style={{
              padding: '1.5rem', background: 'var(--bg)',
              borderBottom: '1px solid var(--border)', display: 'flex',
              justifyContent: 'space-between', alignItems: 'center'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Lock size={16} color="var(--primary)" />
                <span style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
                  Secure checkout
                </span>
              </div>
              <button
                onClick={() => setActiveCheckout(null)}
                style={{ background: 'none', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                &times;
              </button>
            </div>

            {/* Step 1: Input Payment Details */}
            {checkoutStep === 'input' && (
              <form onSubmit={handleProcessPayment} style={{ padding: '1.75rem' }}>
                {/* Plan Overview */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '1rem', background: 'var(--bg)', borderRadius: 'var(--radius-lg)',
                  border: '1.5px solid var(--border)', marginBottom: '1.5rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <activeCheckout.icon size={20} color="var(--primary)" />
                    <span style={{ fontWeight: 800 }}>BillWork {activeCheckout.name}</span>
                  </div>
                  <span style={{ fontWeight: 800, color: 'var(--primary)' }}>{activeCheckout.price}</span>
                </div>

                {/* Payment Method Selector */}
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setPayMethod('card')}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      padding: '0.75rem', borderRadius: 'var(--radius)', border: payMethod === 'card' ? '2.5px solid var(--primary)' : '1.5px solid var(--border)',
                      background: payMethod === 'card' ? 'var(--primary-light)' : '#fff', color: payMethod === 'card' ? 'var(--primary)' : 'var(--text-secondary)',
                      fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit'
                    }}
                  >
                    <CreditCard size={18} /> Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayMethod('upi')}
                    style={{
                      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      padding: '0.75rem', borderRadius: 'var(--radius)', border: payMethod === 'upi' ? '2.5px solid var(--primary)' : '1.5px solid var(--border)',
                      background: payMethod === 'upi' ? 'var(--primary-light)' : '#fff', color: payMethod === 'upi' ? 'var(--primary)' : 'var(--text-secondary)',
                      fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit'
                    }}
                  >
                    <QrCode size={18} /> UPI QR Code
                  </button>
                </div>

                {/* Payment Content Panels */}
                {payMethod === 'card' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Cardholder Name</label>
                      <input className="form-control" type="text" placeholder="Mahek Sarkhedi" required />
                    </div>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">Card Number</label>
                      <input
                        className="form-control" type="text" required
                        placeholder="4532 7182 9182 3123" maxLength={19}
                        value={cardNo} onChange={e => setCardNo(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim())}
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Expiry Date</label>
                        <input
                          className="form-control" type="text" required
                          placeholder="MM/YY" maxLength={5}
                          value={cardExpiry} onChange={e => setCardExpiry(e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">CVV</label>
                        <input
                          className="form-control" type="password" required
                          placeholder="***" maxLength={3}
                          value={cardCvv} onChange={e => setCardCvv(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '0.5rem 0' }}>
                    <div style={{ padding: '0.75rem', background: '#fff', borderRadius: 'var(--radius-lg)', border: '1.5px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                      {/* Generates a high-fidelity QR Code simulation */}
                      <div style={{ width: 140, height: 140, background: '#f5f5f5', borderRadius: 'var(--radius)', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #ddd' }}>
                        <QrCode size={120} strokeWidth={1.5} color="#333" />
                        <div style={{ position: 'absolute', padding: '0.2rem 0.5rem', background: 'var(--primary)', color: '#fff', fontSize: '0.58rem', fontWeight: 800, borderRadius: 4, top: '50%', transform: 'translateY(-50%)', letterSpacing: '0.05em' }}>
                          BILLWORK UPI
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>Scan QR using BHIM, GPay, PhonePe or Paytm</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Pay exactly <strong>{activeCheckout.price}</strong> to activate subscription</p>
                    </div>

                    <div className="form-group" style={{ margin: 0, width: '100%' }}>
                      <label className="form-label">Enter Transaction ID / UTR Number</label>
                      <input
                        className="form-control" type="text" required
                        placeholder="e.g. 312891728392" maxLength={12}
                        value={upiUtr} onChange={e => setUpiUtr(e.target.value)}
                      />
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>12-digit payment reference number</span>
                    </div>
                  </div>
                )}

                {/* Checkout Footer Action */}
                <button
                  type="submit" className="btn btn-primary btn-block btn-lg"
                  style={{ marginTop: '1.75rem', borderRadius: 'var(--radius-lg)', gap: '0.5rem' }}
                >
                  Verify & Pay {activeCheckout.price} <ArrowRight size={16} />
                </button>
              </form>
            )}

            {/* Step 2: Verifying Loader Animation */}
            {checkoutStep === 'verifying' && (
              <div style={{ padding: '3.5rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
                <div style={{ position: 'relative', width: 64, height: 64 }}>
                  <Loader2 size={64} className="animate-spin" color="var(--primary)" style={{ animationDuration: '1.2s' }} />
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
                    <ShieldCheck size={28} color="var(--primary)" />
                  </div>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.4rem' }}>Securing payment verification...</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '300px', margin: '0 auto' }}>
                    Verifying transaction reference details with UPI/Bank clearing gateway. Please do not close or reload.
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Success Screen */}
            {checkoutStep === 'success' && (
              <div style={{ padding: '3.5rem 2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'var(--success-light)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(16,185,129,0.25)'
                }}>
                  <ShieldCheck size={40} color="var(--success)" strokeWidth={2.5} />
                </div>
                
                <div>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)', marginBottom: '0.5rem' }}>Payment Activated!</h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '320px', margin: '0 auto', lineHeight: '1.5' }}>
                    Congratulations! Your account has been upgraded to the premium <strong>{activeCheckout.name}</strong> plan for 30 days.
                  </p>
                </div>

                <button
                  type="button" className="btn btn-primary btn-block btn-lg"
                  style={{ borderRadius: 'var(--radius-lg)', marginTop: '0.5rem' }}
                  onClick={() => setActiveCheckout(null)}
                >
                  Go to Dashboard
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
