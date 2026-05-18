import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, EyeOff, Eye, User, Building, Users, ArrowRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
  const navigate = useNavigate();
  const { login, user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);
  
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    workspaceName: '',
    inviteCode: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({});

  const getPasswordStrength = (password) => {
    let strength = 0;
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
    Object.values(checks).forEach(v => v && strength++);
    return { strength, checks };
  };

  const getStrengthColor = (strength) => {
    if (strength <= 2) return '#EF4444';
    if (strength <= 3) return '#F59E0B';
    return '#22C55E';
  };

  const getStrengthLabel = (strength) => {
    if (strength <= 2) return 'Weak';
    if (strength <= 3) return 'Medium';
    return 'Strong';
  };

  const validateField = (name, value) => {
    switch (name) {
      case 'firstName':
        if (!value.trim()) return 'First name is required';
        if (value.trim().length < 2) return 'Must be at least 2 characters';
        if (!/^[a-zA-Z\s'-]+$/.test(value)) return 'Only letters allowed';
        return '';
      case 'lastName':
        if (!value.trim()) return 'Last name is required';
        if (value.trim().length < 2) return 'Must be at least 2 characters';
        if (!/^[a-zA-Z\s'-]+$/.test(value)) return 'Only letters allowed';
        return '';
      case 'email':
        if (!value.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email';
        return '';
      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 8) return 'Must be at least 8 characters';
        if (!/[A-Z]/.test(value)) return 'Add one uppercase letter';
        if (!/[a-z]/.test(value)) return 'Add one lowercase letter';
        if (!/[0-9]/.test(value)) return 'Add one number';
        if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) return 'Add one special character';
        return '';
      case 'workspaceName':
        if (role === 'BUSINESS_OWNER') {
          if (!value.trim()) return 'Workspace name is required';
          if (value.trim().length < 3) return 'Must be at least 3 characters';
        }
        return '';
      case 'inviteCode':
        if (role === 'TEAM_MEMBER') {
          if (!value.trim()) return 'Invite code is required';
          if (value.length !== 6) return 'Must be 6 characters';
          if (!/^[A-Z0-9]+$/.test(value)) return 'Use uppercase letters and numbers only';
        }
        return '';
      default:
        return '';
    }
  };

  const getFieldError = (field) => {
    if (!touched[field]) return '';
    return validateField(field, formData[field]);
  };

  const handleBlur = (field) => {
    setTouched({ ...touched, [field]: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const fieldsToValidate = ['firstName', 'lastName', 'email', 'password'];
    if (role === 'BUSINESS_OWNER') fieldsToValidate.push('workspaceName');
    if (role === 'TEAM_MEMBER') fieldsToValidate.push('inviteCode');

    const errors = fieldsToValidate.map(field => validateField(field, formData[field])).filter(Boolean);
    
    const newTouched = {};
    fieldsToValidate.forEach(field => {
      newTouched[field] = true;
    });
    setTouched(newTouched);

    if (errors.length > 0) {
      return;
    }

    setLoading(true);

    // Map role to backend format
    const mappedRole = role;

    try {
      console.log('Signing up with:', formData, mappedRole);
      const res = await api.auth.signup({
        ...formData,
        role: mappedRole
      });
      
      console.log('Signup response:', res);

      if (res.error) {
        let errorMsg = 'Signup failed';
        if (typeof res.error === 'string') {
          errorMsg = res.error;
        } else if (Array.isArray(res.error)) {
          errorMsg = res.error.map(e => e.message || e).join(', ');
        } else if (res.error.message) {
          errorMsg = res.error.message;
        }
        setError(errorMsg);
        setLoading(false);
        return;
      }

      login(res.token, res.user);
      navigate('/dashboard');
    } catch (err) {
      console.error('Signup error:', err);
      setError('Unable to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.auth.socialLogin({ provider });
      if (res.error) {
        setError(typeof res.error === 'string' ? res.error : res.error[0]?.message || 'Login failed');
        return;
      }
      login(res.token, res.user);
      navigate('/dashboard');
    } catch (err) {
      setError(`Unable to connect to ${provider}`);
    } finally {
      setLoading(false);
    }
  };

  const variants = {
    enter: (direction) => ({ x: direction > 0 ? 20 : -20, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (direction) => ({ zIndex: 0, x: direction < 0 ? 20 : -20, opacity: 0 })
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#FDF8F4', fontFamily: "'Josefin Sans', sans-serif" }}>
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
          margin-bottom: 1rem;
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

        .role-card {
          display: flex;
          align-items: flex-start;
          gap: 1rem;
          padding: 1.25rem;
          border: 1.5px solid #DCD4CE;
          border-radius: 20px;
          cursor: pointer;
          transition: all 0.2s ease;
          background: transparent;
          margin-bottom: 1rem;
        }
        .role-card:hover {
          border-color: #D97742;
          background: rgba(249, 220, 197, 0.3);
        }
        .role-card.selected {
          border-color: #D97742;
          background: #F9DCC5;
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
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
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
          filter: drop-shadow(0 20px 30px rgba(0,0,0,0.15));
        }

        .custom-input.error {
          border-color: #EF4444;
        }

        .field-error {
          color: #EF4444;
          font-size: 0.7rem;
          margin-top: 0.25rem;
          padding-left: 3rem;
        }

        .password-strength {
          margin-top: 0.25rem;
          text-align: right;
        }
        .strength-info {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 0.5rem;
        }
        .strength-label {
          font-size: 0.7rem;
          font-weight: 600;
        }
      `}</style>

      <div className="login-container">

        {/* Left Panel (Form) */}
        <div className="left-panel">
          <div className="form-wrapper">
            <AnimatePresence mode="wait" custom={step === 1 ? -1 : 1}>
              {step === 1 ? (
                <motion.div
                  key="step1"
                  custom={-1}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#4A403A', letterSpacing: '-0.02em', marginBottom: '0.5rem', fontFamily: "'Josefin Sans', sans-serif", fontWeight: 700 }}>
                      Get Started!!
                    </h1>
                    <p style={{ color: '#8A817C', fontSize: '1rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                      Choose how you want to use BillWork
                    </p>
                  </div>

                  <div className={`role-card ${role === 'BUSINESS_OWNER' ? 'selected' : ''}`} onClick={() => setRole('BUSINESS_OWNER')} style={{ fontFamily: "'Josefin Sans', sans-serif" }}>
                    <div style={{ padding: '12px', background: role === 'BUSINESS_OWNER' ? '#D97742' : '#FDF8F4', borderRadius: '12px', color: role === 'BUSINESS_OWNER' ? '#FFF' : '#D97742', transition: 'all 0.2s' }}>
                      <Building size={24} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#3D342F', marginBottom: '0.25rem', fontFamily: "'Josefin Sans', sans-serif" }}>Business Owner</h3>
                      <p style={{ color: '#8A817C', fontSize: '0.9rem', lineHeight: 1.4, fontFamily: "'Josefin Sans', sans-serif" }}>I want to create a workspace and manage invoices for my business.</p>
                    </div>
                  </div>

                  <div className={`role-card ${role === 'TEAM_MEMBER' ? 'selected' : ''}`} onClick={() => setRole('TEAM_MEMBER')} style={{ marginBottom: '2.5rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                    <div style={{ padding: '12px', background: role === 'TEAM_MEMBER' ? '#D97742' : '#FDF8F4', borderRadius: '12px', color: role === 'TEAM_MEMBER' ? '#FFF' : '#D97742', transition: 'all 0.2s' }}>
                      <Users size={24} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#3D342F', marginBottom: '0.25rem', fontFamily: "'Josefin Sans', sans-serif" }}>Team Member</h3>
                      <p style={{ color: '#8A817C', fontSize: '0.9rem', lineHeight: 1.4, fontFamily: "'Josefin Sans', sans-serif" }}>I have an invite code to join an existing business workspace.</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn-submit"
                    onClick={() => setStep(2)}
                    disabled={!role}
                    style={{ fontFamily: "'Silkscreen', cursive" }}
                  >
                    Continue <ArrowRight size={20} />
                  </button>

                  <div className="divider">- or -</div>

                  <div className="social-icons">
                    <button type="button" className="social-icon" onClick={() => handleSocialLogin('Google')} disabled={loading}>
                      <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                      </svg>
                    </button>
                    <button type="button" className="social-icon" onClick={() => handleSocialLogin('Facebook')} disabled={loading}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="#1877F2" xmlns="http://www.w3.org/2000/svg">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </button>
                    <button type="button" className="social-icon" onClick={() => handleSocialLogin('Apple')} disabled={loading}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="#000000" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09.136.195.282.399.44.606 1.05 1.365 2.296 2.923 3.864 2.89 1.488-.033 2.062-.932 3.847-.932 1.764 0 2.302.932 3.847.904 1.637-.027 2.736-1.43 3.738-2.775 1.157-1.547 1.637-3.04 1.657-3.118-.035-.014-2.91-1.12-2.932-4.464-.022-2.793 2.277-4.135 2.384-4.195-1.309-1.91-3.328-2.164-4.047-2.228-1.785-.164-3.565 1.066-4.396 1.066zM15.58 3.522c.816-.989 1.366-2.361 1.218-3.733-1.188.048-2.627.791-3.464 1.8-.735.888-1.34 2.28-1.168 3.633 1.328.103 2.6-.688 3.414-1.7z" />
                      </svg>
                    </button>
                  </div>

                  <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#A39C97', marginTop: '1rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: '#D97742', fontWeight: 800, textDecoration: 'none' }}>
                      Sign in
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  custom={1}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    style={{ background: 'none', border: 'none', color: '#8A817C', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', marginBottom: '2rem', padding: 0, fontFamily: "'Josefin Sans', sans-serif" }}
                  >
                    <ChevronLeft size={18} /> Back
                  </button>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 900, color: '#4A403A', letterSpacing: '-0.02em', marginBottom: '0.3rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                      Create Account
                    </h2>
                    <p style={{ color: '#8A817C', fontSize: '0.9rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                      Fill in your details to get started
                    </p>
                  </div>

                  <form onSubmit={handleSubmit}>
                    {error && (
                      <div style={{ padding: '0.875rem', background: '#FEE2E2', color: '#B91C1C', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.875rem', textAlign: 'center' }}>
                        {error}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className="input-group" style={{ flex: 1 }}>
                        <label className="input-label">First Name</label>
                        <User size={18} className="input-icon" />
                        <input
                          type="text"
                          className={`custom-input ${getFieldError('firstName') ? 'error' : ''}`}
                          placeholder="John"
                          value={formData.firstName}
                          onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                          onBlur={() => handleBlur('firstName')}
                        />
                        {getFieldError('firstName') && <div className="field-error">{getFieldError('firstName')}</div>}
                      </div>
                      <div className="input-group" style={{ flex: 1 }}>
                        <label className="input-label">Last Name</label>
                        <User size={18} className="input-icon" />
                        <input
                          type="text"
                          className={`custom-input ${getFieldError('lastName') ? 'error' : ''}`}
                          placeholder="Doe"
                          value={formData.lastName}
                          onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                          onBlur={() => handleBlur('lastName')}
                        />
                        {getFieldError('lastName') && <div className="field-error">{getFieldError('lastName')}</div>}
                      </div>
                    </div>

                    <div className="input-group">
                      <label className="input-label">Email</label>
                      <Mail size={18} className="input-icon" />
                      <input
                        type="email"
                        className={`custom-input ${getFieldError('email') ? 'error' : ''}`}
                        placeholder="email@gmail.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        onBlur={() => handleBlur('email')}
                      />
                      {getFieldError('email') && <div className="field-error">{getFieldError('email')}</div>}
                    </div>

                    <div className="input-group">
                      <label className="input-label">Password</label>
                      <Lock size={18} className="input-icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        className={`custom-input ${getFieldError('password') ? 'error' : ''}`}
                        placeholder="Create a password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        onBlur={() => handleBlur('password')}
                      />
                      <div className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                      </div>
                    </div>
                    {formData.password && (
                      <div className="password-strength">
                        <div className="strength-info">
                          <span className="strength-label" style={{ color: getStrengthColor(getPasswordStrength(formData.password).strength) }}>
                            {getStrengthLabel(getPasswordStrength(formData.password).strength)}
                          </span>
                        </div>
                      </div>
                    )}

                    {role === 'BUSINESS_OWNER' && (
                      <div className="input-group">
                        <label className="input-label">Workspace Name</label>
                        <Building size={18} className="input-icon" />
                        <input
                          type="text"
                          className={`custom-input ${getFieldError('workspaceName') ? 'error' : ''}`}
                          placeholder="Your Company Name"
                          value={formData.workspaceName}
                          onChange={(e) => setFormData({ ...formData, workspaceName: e.target.value })}
                          onBlur={() => handleBlur('workspaceName')}
                        />
                        {getFieldError('workspaceName') && <div className="field-error">{getFieldError('workspaceName')}</div>}
                      </div>
                    )}

                    {role === 'TEAM_MEMBER' && (
                      <div className="input-group">
                        <label className="input-label">Invite Code</label>
                        <Users size={18} className="input-icon" />
                        <input
                          type="text"
                          className={`custom-input ${getFieldError('inviteCode') ? 'error' : ''}`}
                          placeholder="Paste your 6-digit code"
                          value={formData.inviteCode}
                          onChange={(e) => setFormData({ ...formData, inviteCode: e.target.value.toUpperCase() })}
                          onBlur={() => handleBlur('inviteCode')}
                          maxLength={6}
                        />
                        {getFieldError('inviteCode') && <div className="field-error">{getFieldError('inviteCode')}</div>}
                      </div>
                    )}

                    <button type="submit" className="btn-submit" disabled={loading} style={{ marginTop: '1rem', fontFamily: "'Silkscreen', cursive" }}>
                      {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>

                    <div style={{ textAlign: 'center', fontSize: '0.85rem', color: '#A39C97', marginTop: '1rem', fontFamily: "'Josefin Sans', sans-serif" }}>
                      By signing up, you agree to our{' '}
                      <Link to="/terms" style={{ color: '#D97742', textDecoration: 'none', fontFamily: "'Josefin Sans', sans-serif" }}>Terms</Link> and{' '}
                      <Link to="/privacy" style={{ color: '#D97742', textDecoration: 'none', fontFamily: "'Josefin Sans', sans-serif" }}>Privacy Policy</Link>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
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
