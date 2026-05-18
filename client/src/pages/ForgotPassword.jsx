import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, Mail, ArrowRight, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address');
      return;
    }
    setError('');
    setLoading(true);
    
    try {
      const res = await api.auth.forgotPassword({ email });
      if (res.error) {
        setError(res.error);
      } else {
        setSent(true);
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#FDF8F4', fontFamily: "'Josefin Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Josefin+Sans:wght@400;500;600;700&display=swap');
      `}</style>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ width: '100%', maxWidth: '420px' }}>
          <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#5C534E', textDecoration: 'none', marginBottom: '2rem', fontWeight: 600 }}>
            <ChevronLeft size={20} /> Back to Login
          </Link>

          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: 80, height: 80, background: '#D1FAE5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                <CheckCircle size={40} color="#047857" />
              </div>
              <h1 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '2rem', fontWeight: 700, color: '#4A403A', marginBottom: '1rem' }}>Check Your Email</h1>
              <p style={{ color: '#5C534E', marginBottom: '2rem' }}>
                We've sent password reset instructions to <strong>{email}</strong>
              </p>
              <Link to="/login" style={{ color: '#D97742', fontWeight: 700, textDecoration: 'none' }}>
                Back to Login
              </Link>
            </div>
          ) : (
            <>
              <h1 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '2rem', fontWeight: 700, color: '#4A403A', marginBottom: '0.5rem' }}>Forgot Password?</h1>
              <p style={{ color: '#8A817C', marginBottom: '2rem' }}>
                Enter your email and we'll send you reset instructions
              </p>

              {error && (
                <div style={{ padding: '0.875rem', background: '#FEE2E2', color: '#B91C1C', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.875rem', textAlign: 'center' }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.5rem', color: '#4A403A' }}>Email</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#8A817C' }} />
                    <input
                      type="email"
                      placeholder="email@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ width: '100%', padding: '1rem 1rem 1rem 3rem', border: '1.5px solid #DCD4CE', borderRadius: '12px', fontSize: '1rem', background: 'transparent', fontFamily: "'Josefin Sans', sans-serif" }}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{ width: '100%', padding: '1rem', background: '#D97742', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontFamily: "'Silkscreen', cursive" }}
                >
                  {loading ? 'Sending...' : <>Send Reset Link <ArrowRight size={20} /></>}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F9DCC5', padding: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '400px' }}>
          <h2 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '2.5rem', fontWeight: 700, color: '#4A403A', marginBottom: '1rem' }}>
            No worries!
          </h2>
          <p style={{ color: '#7C6357', fontSize: '1.1rem' }}>
            We'll help you reset your password and get back to your account.
          </p>
        </div>
      </div>
    </div>
  );
}