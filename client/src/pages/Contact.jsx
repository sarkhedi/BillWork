import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, Send, Check, MessageCircle, Headphones, Zap } from 'lucide-react';

const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 }
  }
};

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#FDF8F4',
      color: '#3D342F',
      fontFamily: "'Josefin Sans', sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Josefin+Sans:wght@400;500;600;700&display=swap');
      `}</style>

      {/* Navbar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1.5rem 5%',
        background: 'rgba(253, 248, 244, 0.9)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid #EBE4DF'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40 }}>
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" style={{ position: 'absolute' }}>
              <path d="M12 2L21.196 7V17L12 22L2.804 17V7L12 2Z" stroke="#D97742" strokeWidth="2" strokeLinejoin="round"/>
            </svg>
            <span style={{ 
              fontSize: '1.3rem', 
              fontWeight: 900, 
              color: '#D97742', 
              fontFamily: "'Josefin Sans', sans-serif",
              zIndex: 1,
              marginTop: '2px'
            }}>B</span>
          </div>
          <Link to="/" style={{ textDecoration: 'none', color: '#3D342F', fontFamily: "'Silkscreen', cursive", fontSize: '1.5rem', fontWeight: 400 }}>
            BillWork
          </Link>
        </div>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <Link to="/login" style={{
            color: '#5C534E', textDecoration: 'none', fontWeight: 700, fontSize: '0.95rem',
            transition: 'color 0.2s', fontFamily: "'Josefin Sans', sans-serif"
          }} onMouseOver={(e) => e.target.style.color = '#D97742'} onMouseOut={(e) => e.target.style.color = '#5C534E'}>
            Sign In
          </Link>
          <Link to="/signup" style={{
            background: '#F9DCC5', color: '#9E5931', padding: '0.7rem 1.5rem', borderRadius: '99px',
            textDecoration: 'none', fontWeight: 800, fontSize: '0.95rem',
            transition: 'transform 0.2s, background 0.2s', fontFamily: "'Silkscreen', cursive"
          }} onMouseOver={(e) => { e.target.style.transform = 'translateY(-2px)'; e.target.style.background = '#F5CBAE'; }} onMouseOut={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.background = '#F9DCC5'; }}>
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{
        paddingTop: '8rem', paddingBottom: '4rem',
        textAlign: 'center', padding: '8rem 20px 4rem'
      }}>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          style={{ maxWidth: '800px', margin: '0 auto' }}
        >
          <motion.div variants={fadeInUp}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.25rem',
              background: '#F9DCC5', border: '1.5px solid #F5CBAE', color: '#9E5931',
              borderRadius: '99px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'capitalize', letterSpacing: '0.05em'
            }}>
              <MessageCircle size={16} color="#D97742" />
              <span>Get in touch with us</span>
            </div>
          </motion.div>

          <motion.h1 variants={fadeInUp} style={{
            fontFamily: "'Josefin Sans', sans-serif",
            fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 900, lineHeight: 1.1,
            color: '#4A403A', marginTop: '1.5rem', marginBottom: '1.5rem', letterSpacing: '-0.02em'
          }}>
            We'd love to <span style={{ color: '#D97742', fontFamily: "'Josefin Sans', sans-serif", textTransform: 'uppercase' }}>hear</span> from you
          </motion.h1>

          <motion.p variants={fadeInUp} style={{
            fontSize: 'clamp(1.1rem, 2vw, 1.25rem)', color: '#5C534E', maxWidth: '600px',
            margin: '0 auto 3rem', lineHeight: 1.6, fontWeight: 500
          }}>
            Have questions about our invoicing platform? Our team is here to help you with everything you need.
          </motion.p>
        </motion.div>
      </section>

      {/* Contact Cards */}
      <section style={{ padding: '2rem 5% 6rem', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
            {[
              { icon: Mail, title: 'Email Us', desc: 'Send us an email anytime', value: 'support@billwork.in', color: '#D97742' },
              { icon: Phone, title: 'Call Us', desc: 'Mon-Fri from 9am to 6pm', value: '+91 98765 43210', color: '#C06635' },
              { icon: MapPin, title: 'Visit Us', desc: 'Come say hello at our office', value: 'Bengaluru, Karnataka, India', color: '#A6562A' },
              { icon: Clock, title: 'Working Hours', desc: 'We are always ready to help', value: 'Mon - Sat: 9:00 AM - 7:00 PM', color: '#9E5931' }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                style={{
                  background: '#FFF',
                  border: '1.5px solid #EBE4DF',
                  borderRadius: '24px',
                  padding: '2rem',
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = '#D97742';
                  e.currentTarget.style.transform = 'translateY(-5px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = '#EBE4DF';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{
                  width: '60px', height: '60px', borderRadius: '50%',
                  background: '#F9DCC5', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1.5rem'
                }}>
                  <item.icon size={28} color={item.color} />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#4A403A', marginBottom: '0.5rem' }}>{item.title}</h3>
                <p style={{ color: '#8A817C', fontSize: '0.9rem', marginBottom: '0.5rem' }}>{item.desc}</p>
                <p style={{ color: '#D97742', fontWeight: 700, fontSize: '1rem' }}>{item.value}</p>
              </motion.div>
            ))}
          </div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{
              background: '#FFF',
              borderRadius: '32px',
              padding: '3rem',
              border: '1.5px solid #EBE4DF',
              maxWidth: '800px',
              margin: '0 auto'
            }}
          >
            <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
              <h2 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '2rem', color: '#4A403A', fontWeight: 900, marginBottom: '0.5rem' }}>
                Send us a Message
              </h2>
              <p style={{ color: '#5C534E', fontSize: '1rem' }}>
                Fill out the form below and we'll get back to you as soon as possible.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, color: '#4A403A', fontSize: '0.95rem' }}>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter your name"
                    style={{
                      width: '100%',
                      padding: '1rem 1.25rem',
                      borderRadius: '12px',
                      border: '1.5px solid #DCD4CE',
                      fontSize: '1rem',
                      fontFamily: "'Josefin Sans', sans-serif",
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#D97742'}
                    onBlur={(e) => e.target.style.borderColor = '#DCD4CE'}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, color: '#4A403A', fontSize: '0.95rem' }}>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter your email"
                    style={{
                      width: '100%',
                      padding: '1rem 1.25rem',
                      borderRadius: '12px',
                      border: '1.5px solid #DCD4CE',
                      fontSize: '1rem',
                      fontFamily: "'Josefin Sans', sans-serif",
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#D97742'}
                    onBlur={(e) => e.target.style.borderColor = '#DCD4CE'}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, color: '#4A403A', fontSize: '0.95rem' }}>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    style={{
                      width: '100%',
                      padding: '1rem 1.25rem',
                      borderRadius: '12px',
                      border: '1.5px solid #DCD4CE',
                      fontSize: '1rem',
                      fontFamily: "'Josefin Sans', sans-serif",
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#D97742'}
                    onBlur={(e) => e.target.style.borderColor = '#DCD4CE'}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, color: '#4A403A', fontSize: '0.95rem' }}>Subject</label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    style={{
                      width: '100%',
                      padding: '1rem 1.25rem',
                      borderRadius: '12px',
                      border: '1.5px solid #DCD4CE',
                      fontSize: '1rem',
                      fontFamily: "'Josefin Sans', sans-serif",
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box',
                      background: '#FFF',
                      cursor: 'pointer'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#D97742'}
                    onBlur={(e) => e.target.style.borderColor = '#DCD4CE'}
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="support">Technical Support</option>
                    <option value="billing">Billing Question</option>
                    <option value="partnership">Partnership</option>
                    <option value="feedback">Feedback</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 700, color: '#4A403A', fontSize: '0.95rem' }}>Message</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Tell us how we can help you..."
                  rows={5}
                  style={{
                    width: '100%',
                    padding: '1rem 1.25rem',
                    borderRadius: '12px',
                    border: '1.5px solid #DCD4CE',
                    fontSize: '1rem',
                    fontFamily: "'Josefin Sans', sans-serif",
                    outline: 'none',
                    transition: 'border-color 0.2s',
                    boxSizing: 'border-box',
                    resize: 'vertical'
                  }}
                  onFocus={(e) => e.target.style.borderColor = '#D97742'}
                  onBlur={(e) => e.target.style.borderColor = '#DCD4CE'}
                />
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  background: isSubmitted ? '#22C55E' : '#D97742',
                  color: '#FFF',
                  padding: '1.1rem 2rem',
                  borderRadius: '99px',
                  border: 'none',
                  fontSize: '1.05rem',
                  fontWeight: 800,
                  fontFamily: "'Silkscreen', cursive",
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  if (!isSubmitted) e.currentTarget.style.background = '#C06635';
                }}
                onMouseOut={(e) => {
                  if (!isSubmitted) e.currentTarget.style.background = '#D97742';
                }}
              >
                {isSubmitted ? (
                  <>
                    <Check size={20} />
                    Message Sent!
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={20} />
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Quick Support Section */}
      <section style={{ padding: '4rem 2rem', background: '#F9DCC5', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div style={{
              width: '70px', height: '70px', borderRadius: '50%',
              background: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 1.5rem'
            }}>
              <Headphones size={32} color="#D97742" />
            </div>
            <h2 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '2rem', color: '#4A403A', fontWeight: 900, marginBottom: '1rem' }}>
              Need immediate assistance?
            </h2>
            <p style={{ color: '#9E5931', fontSize: '1.1rem', fontWeight: 500, marginBottom: '2rem', maxWidth: '500px', margin: '0 auto 2rem' }}>
              Check out our help center or join our community of Indian freelancers.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href="#" style={{
                background: '#FFF', color: '#D97742',
                padding: '1rem 2rem', borderRadius: '99px', textDecoration: 'none',
                fontWeight: 800, fontSize: '1rem',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                transition: 'all 0.2s', border: '1.5px solid #D97742'
              }} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}>
                <Zap size={18} />
                Help Center
              </a>
              <a href="#" style={{
                background: '#D97742', color: '#FFF',
                padding: '1rem 2rem', borderRadius: '99px', textDecoration: 'none',
                fontWeight: 800, fontSize: '1rem',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                transition: 'all 0.2s'
              }} onMouseOver={(e) => { e.currentTarget.style.background = '#C06635'; e.currentTarget.style.transform = 'translateY(-2px)'; }} onMouseOut={(e) => { e.currentTarget.style.background = '#D97742'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                <MessageCircle size={18} />
                Community
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '3rem 5%', borderTop: '1px solid #EBE4DF',
        display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '2rem',
        position: 'relative', zIndex: 10, background: '#FDF8F4'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 40, height: 40 }}>
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" style={{ position: 'absolute' }}>
              <path d="M12 2L21.196 7V17L12 22L2.804 17V7L12 2Z" stroke="#D97742" strokeWidth="2" strokeLinejoin="round"/>
            </svg>
            <span style={{ 
              fontSize: '1.3rem', 
              fontWeight: 900, 
              color: '#D97742', 
              fontFamily: "'Josefin Sans', sans-serif",
              zIndex: 1,
              marginTop: '2px'
            }}>B</span>
          </div>
          <Link to="/" style={{ textDecoration: 'none', color: '#3D342F', fontFamily: "'Silkscreen', cursive", fontSize: '1.5rem', fontWeight: 400 }}>
            BillWork
          </Link>
        </div>

        <div style={{ color: '#A39C97', fontSize: '0.9rem', fontWeight: 500, fontFamily: "'Josefin Sans', sans-serif" }}>
          &copy; {new Date().getFullYear()} BillWork. All rights reserved.
        </div>

        <div style={{ display: 'flex', gap: '1.5rem' }}>
          {['Terms', 'Privacy', 'Contact'].map(link => (
            <Link key={link} to={link === 'Contact' ? '/contact' : `/${link.toLowerCase()}`} style={{ color: '#A39C97', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600, transition: 'color 0.2s', fontFamily: "'Josefin Sans', sans-serif" }} onMouseOver={(e) => e.target.style.color = '#D97742'} onMouseOut={(e) => e.target.style.color = '#A39C97'}>
              {link}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  );
}