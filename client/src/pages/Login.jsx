import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, EyeOff, Eye } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.auth.login({ email, password });

      if (res.error) {
        setError(res.error);
        setLoading(false);
        return;
      }

      login(res.token, res.user);
      navigate('/dashboard');
    } catch (err) {
      setError('Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    // Social login coming soon - requires OAuth setup
    alert(`${provider} login is coming soon! Please use email login for now.`);
    return;
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#FDF8F4', fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Josefin+Sans:wght@400;500;600;700&display=swap');

        .login-container {
          display: flex;
          flex-direction: column-reverse;
          width: 100%;
          min-height: 100vh;
        }
        @media (min-width: 900px) {
          .login-container {
            flex-direction: row;
          }
        }

        .left-panel {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
        }
        
        .right-panel {
          flex: 1.2;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          position: relative;
        }

        .form-wrapper {
          width: 100%;
          max-width: 380px;
        }

        .input-group {
          position: relative;
          margin-bottom: 1.5rem;
        }

        .input-label {
          position: absolute;
          top: -9px;
          left: 20px;
          background: #FDF8F4;
          padding: 0 6px;
          font-size: 0.8rem;
          font-weight: 700;
          color: #5C534E;
          z-index: 10;
          letter-spacing: 0.02em;
        }

        .custom-input {
          width: 100%;
          padding: 1.1rem 1.1rem 1.1rem 3rem;
          border: 1.5px solid #DCD4CE;
          border-radius: 99px;
          font-size: 0.95rem;
          background: transparent;
          color: #3D342F;
          transition: border-color 0.3s;
          font-family: 'Josefin Sans', sans-serif;
        }
        .custom-input:focus {
          outline: none;
          border-color: #D97742;
        }
        .custom-input::placeholder {
          color: #B5ADA8;
        }

        .input-icon {
          position: absolute;
          left: 1.2rem;
          top: 50%;
          transform: translateY(-50%);
          color: #A39C97;
          pointer-events: none;
        }

        .eye-icon {
          position: absolute;
          right: 1.25rem;
          top: 50%;
          transform: translateY(-50%);
          color: #A39C97;
          cursor: pointer;
        }

        .btn-submit {
          width: 100%;
          background: #F9DCC5;
          color: #9E5931;
          border: none;
          padding: 1.1rem;
          border-radius: 99px;
          font-weight: 800;
          font-size: 1.05rem;
          cursor: pointer;
          transition: transform 0.2s, background 0.2s;
          margin-bottom: 2rem;
        }
        .btn-submit:hover {
          background: #F5CBAE;
          transform: translateY(-1px);
        }
        .btn-submit:disabled {
          opacity: 0.7;
          cursor: not-allowed;
          transform: none;
        }

        .divider {
          display: flex;
          align-items: center;
          text-align: center;
          margin: 1rem 0 2rem 0;
          color: #B5ADA8;
          font-size: 0.8rem;
        }
        .divider::before, .divider::after {
          content: '';
          flex: 1;
          border-bottom: 1px solid #EBE4DF;
        }
        .divider::before { margin-right: 1rem; }
        .divider::after { margin-left: 1rem; }

        .social-icons {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .social-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          background: transparent;
          border: none;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .social-icon:hover {
          transform: translateY(-2px);
        }

        .image-container {
          position: relative;
          width: 100%;
          max-width: 480px;
          aspect-ratio: 1;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }

        .image-backdrop {
          position: absolute;
          bottom: 0;
          width: 75%;
          height: 100%;
          background: #F9DCC5;
          border-top-left-radius: 999px;
          border-top-right-radius: 999px;
          z-index: 0;
        }

        .illustration {
          position: relative;
          z-index: 10;
          width: 100%;
          height: auto;
          /* Drop shadow to give it that 3D depth */
          filter: drop-shadow(0 20px 30px rgba(0,0,0,0.15));
        }
      `}</style>

      <div className="login-container">

        {/* Left Panel (Form) */}
        <div className="left-panel">
          <div className="form-wrapper">
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h1 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '2.5rem', fontWeight: 700, color: '#4A403A', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
                Welcome Back!!
              </h1>
            </div>

            <form onSubmit={handleSubmit}>
              {error && (
                <div style={{ padding: '0.875rem', background: '#FEE2E2', color: '#B91C1C', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.875rem', textAlign: 'center' }}>
                  {error}
                </div>
              )}

              <div className="input-group">
                <label className="input-label">Email</label>
                <Mail size={18} className="input-icon" />
                <input
                  type="email"
                  className="custom-input"
                  placeholder="email@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group" style={{ marginBottom: '0.75rem' }}>
                <label className="input-label">Password</label>
                <Lock size={18} className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="custom-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <div className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2.5rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                <Link to="/forgot-password" style={{ fontSize: '0.85rem', fontWeight: 700, color: '#5C534E', textDecoration: 'none' }}>
                  Forgot Password?
                </Link>
              </div>

              <button type="submit" className="btn-submit" disabled={loading} style={{ fontFamily: "'Silkscreen', cursive" }}>
                {loading ? 'Logging in...' : 'Login'}
              </button>

              <div className="divider">- or -</div>

              <div className="social-icons">
                <button type="button" className="social-icon" onClick={() => handleSocialLogin('google')} disabled={loading}>
                  <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                </button>
                <button type="button" className="social-icon" onClick={() => handleSocialLogin('facebook')} disabled={loading}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </button>
                <button type="button" className="social-icon" onClick={() => handleSocialLogin('apple')} disabled={loading}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#000000" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09.136.195.282.399.44.606 1.05 1.365 2.296 2.923 3.864 2.89 1.488-.033 2.062-.932 3.847-.932 1.764 0 2.302.932 3.847.904 1.637-.027 2.736-1.43 3.738-2.775 1.157-1.547 1.637-3.04 1.657-3.118-.035-.014-2.91-1.12-2.932-4.464-.022-2.793 2.277-4.135 2.384-4.195-1.309-1.91-3.328-2.164-4.047-2.228-1.785-.164-3.565 1.066-4.396 1.066zM15.58 3.522c.816-.989 1.366-2.361 1.218-3.733-1.188.048-2.627.791-3.464 1.8-.735.888-1.34 2.28-1.168 3.633 1.328.103 2.6-.688 3.414-1.7z" />
                  </svg>
                </button>
              </div>

              <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#A39C97', marginTop: '1rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                Don't have an account?{' '}
                <Link to="/signup" style={{ color: '#D97742', fontWeight: 800, textDecoration: 'none' }}>
                  Sign up
                </Link>
              </div>
            </form>
          </div>
        </div>

        {/* Right Panel (Illustration) */}
        <div className="right-panel">
          <div className="image-container">
            {/* The semi-circle background shape */}
            <div className="image-backdrop"></div>

            {/* The 3D Character Illustration */}
            <img
              src="https://illustrations.popsy.co/amber/freelancer.svg"
              alt="3D Character working"
              className="illustration"
            />
          </div>
        </div>

      </div>
    </div>
  );
}
