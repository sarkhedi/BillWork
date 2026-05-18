import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence, useMotionValueEvent } from 'framer-motion';
import {
  FileText, Users, BarChart3, Mail, Shield, Clock,
  IndianRupee, Check, ArrowRight, Sparkles, Zap, ChevronRight, Hexagon
} from 'lucide-react';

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

export default function Home() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 1000], [0, 150]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -150]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);

  const [isScrolled, setIsScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious();
    if (latest > previous && latest > 150) {
      setHidden(true);
    } else {
      setHidden(false);
    }
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#FDF8F4',
      color: '#3D342F',
      overflow: 'hidden',
      fontFamily: "'Josefin Sans', sans-serif"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Josefin+Sans:wght@400;500;600;700&display=swap');
        
        .feature-card {
          background: transparent;
          border: 1.5px solid #DCD4CE;
          border-radius: 24px;
          padding: 2.5rem;
          transition: all 0.3s ease;
        }
        .feature-card:hover {
          border-color: #D97742;
          background: rgba(249, 220, 197, 0.3);
          transform: translateY(-5px);
        }
      `}</style>

      {/* Background Shapes (Aesthetic Peach Theme) */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <motion.div style={{ y: y1 }}>
          <div style={{
            position: 'absolute', top: '-10%', left: '-10%', width: '50vw', height: '50vw',
            background: 'radial-gradient(circle, rgba(249,220,197,0.6) 0%, rgba(253,248,244,0) 70%)',
            filter: 'blur(60px)', borderRadius: '50%'
          }} />
        </motion.div>
        <motion.div style={{ y: y2 }}>
          <div style={{
            position: 'absolute', bottom: '-20%', right: '-10%', width: '60vw', height: '60vw',
            background: 'radial-gradient(circle, rgba(217,119,66,0.15) 0%, rgba(253,248,244,0) 70%)',
            filter: 'blur(80px)', borderRadius: '50%'
          }} />
        </motion.div>
      </div>

      {/* Navbar */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: hidden ? -100 : 0 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '1.5rem 5%',
          background: isScrolled ? 'rgba(253, 248, 244, 0.9)' : 'transparent',
          backdropFilter: isScrolled ? 'blur(20px)' : 'none',
          borderBottom: isScrolled ? '1px solid #EBE4DF' : '1px solid transparent',
          transition: 'all 0.3s ease'
        }}
      >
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
      </motion.nav>

      {/* Hero Section */}
      <section style={{
        position: 'relative', zIndex: 10, paddingTop: '10rem', paddingBottom: '4rem',
        minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        textAlign: 'center', padding: '0 20px'
      }}>
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          style={{ maxWidth: '900px', width: '100%' }}
        >
          <motion.div variants={fadeInUp} style={{ marginBottom: '2rem' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1.25rem',
              background: '#F9DCC5', border: '1.5px solid #F5CBAE', color: '#9E5931',
              borderRadius: '99px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'capitalize', letterSpacing: '0.05em'
            }}>
              <Sparkles size={16} color="#D97742" />
              <span>The new standard for indian freelancers</span>
            </div>
          </motion.div>

          <motion.h1 variants={fadeInUp} style={{
            fontFamily: "'Josefin Sans', sans-serif",
            fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', fontWeight: 900, lineHeight: 1.1,
            color: '#4A403A', marginBottom: '1.5rem', letterSpacing: '-0.02em'
          }}>
            GST-Compliant Invoicing <br />
            <span style={{ color: '#D97742', fontFamily: "'Josefin Sans', sans-serif", textTransform: 'uppercase' }}>Made Effortless.</span>
          </motion.h1>

          <motion.p variants={fadeInUp} style={{
            fontSize: 'clamp(1.1rem, 2vw, 1.25rem)', color: '#5C534E', maxWidth: '650px',
            margin: '0 auto 3rem', lineHeight: 1.6, fontWeight: 500
          }}>
            Create stunning professional invoices, manage clients effortlessly, track your payments, and get paid faster. All in one premium platform.
          </motion.p>

          <motion.div variants={fadeInUp} style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/signup" style={{
              background: '#D97742', color: '#fff',
              padding: '1.1rem 2.5rem', borderRadius: '99px', textDecoration: 'none',
              fontWeight: 800, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
              transition: 'transform 0.2s, background 0.2s'
            }} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.background = '#C06635'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = '#D97742'; }}>
              Start Free Trial <ArrowRight size={20} />
            </Link>
            <a href="#features" style={{
              background: 'transparent', color: '#4A403A', border: '1.5px solid #DCD4CE',
              padding: '1.1rem 2.5rem', borderRadius: '99px', textDecoration: 'none',
              fontWeight: 800, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem',
              transition: 'all 0.2s'
            }} onMouseOver={(e) => { e.currentTarget.style.borderColor = '#D97742'; e.currentTarget.style.background = 'rgba(249, 220, 197, 0.3)'; }} onMouseOut={(e) => { e.currentTarget.style.borderColor = '#DCD4CE'; e.currentTarget.style.background = 'transparent'; }}>
              View Features
            </a>
          </motion.div>
        </motion.div>

        {/* Floating Illustration instead of Dark Mockup */}
        <motion.div
          style={{ opacity }}
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <div style={{
            marginTop: '4rem', position: 'relative', width: '100%', maxWidth: '700px',
            display: 'flex', justifyContent: 'center', alignItems: 'center'
          }}>
            <div style={{
              position: 'absolute', bottom: '0', width: '80%', height: '80%',
              background: '#F9DCC5', borderRadius: '50%', zIndex: 0,
              filter: 'blur(20px)', opacity: 0.6
            }}></div>
            <img
              src="https://illustrations.popsy.co/amber/product-launch.svg"
              alt="Launch Illustration"
              style={{ width: '100%', height: 'auto', position: 'relative', zIndex: 10, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.1))' }}
            />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section style={{ padding: '4rem 2rem', position: 'relative', zIndex: 10, borderTop: '1px solid #EBE4DF', borderBottom: '1px solid #EBE4DF', background: '#FDF8F4' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', textAlign: 'center' }}>
          {[
            { value: '50K+', label: 'Invoices Generated' },
            { value: '₹10Cr+', label: 'Revenue Tracked' },
            { value: '5K+', label: 'Active Users' },
            { value: '99.9%', label: 'Uptime' }
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.6 }}
            >
              <div style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '3.5rem', fontWeight: 900, color: '#D97742', marginBottom: '0.5rem' }}>{stat.value}</div>
              <div style={{ color: '#5C534E', fontWeight: 800, letterSpacing: '0.05em', textTransform: 'uppercase', fontSize: '0.85rem' }}>{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ padding: '8rem 2rem', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
            <h2 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', color: '#4A403A', fontWeight: 900, marginBottom: '1rem', letterSpacing: '-0.02em' }}>
              Everything you need to <span style={{ color: '#D97742', fontFamily: "'Josefin Sans', sans-serif", textTransform: 'uppercase' }}>scale</span>
            </h2>
            <p style={{ color: '#5C534E', fontSize: '1.15rem', fontWeight: 500, maxWidth: '600px', margin: '0 auto' }}>
              We've built the most powerful, easy-to-use invoicing platform specifically tailored for Indian businesses.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
            {[
              { icon: FileText, title: 'GST Intelligent', desc: 'Auto-calculates CGST/SGST for intra-state and IGST for inter-state transactions seamlessly.', color: '#D97742' },
              { icon: Users, title: 'Smart Client Management', desc: 'Store, validate, and manage client details including GSTIN and PAN effortlessly.', color: '#C06635' },
              { icon: BarChart3, title: 'Advanced Analytics', desc: 'Get deep insights into your revenue, outstanding payments, and growth trends.', color: '#A6562A' },
              { icon: Shield, title: 'Bank-Grade Security', desc: 'Your financial data is encrypted and stored securely with industry-leading protocols.', color: '#9E5931' },
              { icon: Zap, title: 'Instant PDF Generation', desc: 'Generate pixel-perfect, beautifully branded PDF invoices in milliseconds.', color: '#E88B58' },
              { icon: Clock, title: 'Automated Reminders', desc: 'Set up automatic email reminders for due and overdue invoices so you never miss a payment.', color: '#D97742' }
            ].map(({ icon: Icon, title, desc, color }, idx) => (
              <motion.div
                key={idx}
                className="feature-card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
              >
                <div style={{
                  width: '60px', height: '60px', borderRadius: '16px', background: '#F9DCC5',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem',
                }}>
                  <Icon size={28} color={color} />
                </div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '1rem', color: '#4A403A' }}>{title}</h3>
                <p style={{ color: '#5C534E', lineHeight: 1.6 }}>{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" style={{ padding: '6rem 2rem', position: 'relative', zIndex: 10, background: '#FFF' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', color: '#4A403A', fontWeight: 900, marginBottom: '1rem', letterSpacing: '-0.02em' }}>
              Simple, transparent <span style={{ color: '#D97742', fontFamily: "'Josefin Sans', sans-serif", textTransform: 'uppercase' }}>pricing</span>
            </h2>
            <p style={{ color: '#5C534E', fontSize: '1.15rem', fontWeight: 500, maxWidth: '600px', margin: '0 auto' }}>
              Choose the perfect plan that scales with your business needs.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'center' }}>
            {[
              {
                name: 'Starter', price: 'Free', period: '',
                desc: 'Perfect for freelancers just getting started.',
                features: ['Up to 5 invoices/month', 'Basic invoice templates', 'Client management', 'Standard support'],
                popular: false, btnText: 'Get Started Free'
              },
              {
                name: 'Professional', price: '₹499', period: '/month',
                desc: 'For growing businesses needing more power.',
                features: ['Unlimited invoices', 'Advanced analytics', 'Auto-calculate GST', 'Payment reminders', 'Priority support'],
                popular: true, btnText: 'Start Pro Trial'
              },
              {
                name: 'Agency', price: '₹1499', period: '/month',
                desc: 'Advanced features for larger teams.',
                features: ['Everything in Pro', 'Multiple team members', 'Custom domain', 'White-label invoices', 'Dedicated account manager'],
                popular: false, btnText: 'Contact Sales'
              }
            ].map((plan, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                style={{
                  background: plan.popular ? '#F9DCC5' : '#FDF8F4',
                  border: `1.5px solid ${plan.popular ? '#D97742' : '#DCD4CE'}`,
                  borderRadius: '24px',
                  padding: '3rem 2rem',
                  position: 'relative',
                  transform: plan.popular ? 'scale(1.05)' : 'scale(1)',
                  zIndex: plan.popular ? 2 : 1,
                  boxShadow: plan.popular ? '0 20px 40px rgba(217,119,66,0.15)' : 'none'
                }}
              >
                {plan.popular && (
                  <div style={{
                    position: 'absolute', top: '-15px', left: '50%', transform: 'translateX(-50%)',
                    background: '#D97742', color: '#FFF', padding: '0.4rem 1.2rem', borderRadius: '99px',
                    fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em'
                  }}>
                    Most Popular
                  </div>
                )}

                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#4A403A', marginBottom: '0.5rem' }}>{plan.name}</h3>
                <p style={{ color: plan.popular ? '#9E5931' : '#8A817C', fontSize: '0.95rem', marginBottom: '2rem', minHeight: '40px' }}>{plan.desc}</p>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.2rem', marginBottom: '2rem' }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 900, color: '#4A403A', fontFamily: "'Josefin Sans', sans-serif" }}>{plan.price}</span>
                  <span style={{ color: '#8A817C', fontWeight: 600 }}>{plan.period}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
                  {plan.features.map((feature, fIdx) => (
                    <div key={fIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ background: plan.popular ? '#FFF' : '#F9DCC5', borderRadius: '50%', padding: '0.2rem', display: 'flex' }}>
                        <Check size={14} color="#D97742" strokeWidth={3} />
                      </div>
                      <span style={{ color: '#4A403A', fontWeight: 600, fontSize: '0.95rem' }}>{feature}</span>
                    </div>
                  ))}
                </div>

                <Link to="/signup" style={{
                  display: 'block', width: '100%', textAlign: 'center',
                  background: plan.popular ? '#D97742' : 'transparent',
                  color: plan.popular ? '#FFF' : '#D97742',
                  border: `1.5px solid #D97742`,
                  padding: '1rem', borderRadius: '99px',
                  textDecoration: 'none', fontWeight: 800, fontSize: '1rem',
                  transition: 'all 0.2s', fontFamily: "'Silkscreen', cursive"
                }} onMouseOver={(e) => {
                  if (!plan.popular) {
                    e.currentTarget.style.background = '#F9DCC5';
                  } else {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.background = '#C06635';
                  }
                }} onMouseOut={(e) => {
                  if (!plan.popular) {
                    e.currentTarget.style.background = 'transparent';
                  } else {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.background = '#D97742';
                  }
                }}>
                  {plan.btnText}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '6rem 2rem', position: 'relative', zIndex: 10 }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          style={{
            maxWidth: '1000px', margin: '0 auto', background: '#F9DCC5',
            borderRadius: '40px', padding: '5rem 2rem', textAlign: 'center', position: 'relative', overflow: 'hidden',
            border: '1.5px solid #F5CBAE'
          }}
        >
          {/* Decorative shapes */}
          <div style={{ position: 'absolute', top: '-50%', left: '-10%', width: '300px', height: '300px', background: '#fff', borderRadius: '50%', filter: 'blur(60px)', opacity: 0.5 }} />
          <div style={{ position: 'absolute', bottom: '-50%', right: '-10%', width: '300px', height: '300px', background: '#D97742', borderRadius: '50%', filter: 'blur(60px)', opacity: 0.2 }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', fontWeight: 900, color: '#4A403A', marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
              Ready to modernize your billing?
            </h2>
            <p style={{ color: '#9E5931', fontSize: '1.25rem', fontWeight: 600, maxWidth: '600px', margin: '0 auto 3rem' }}>
              Join thousands of forward-thinking freelancers and agencies managing their business with BillWork.
            </p>
            <Link to="/signup" style={{
              background: '#D97742', color: '#fff', padding: '1.2rem 2.5rem', borderRadius: '99px',
              textDecoration: 'none', fontWeight: 800, fontSize: '1.1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              transition: 'transform 0.2s, background 0.2s', fontFamily: "'Silkscreen', cursive"
            }} onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.background = '#C06635'; }} onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.background = '#D97742'; }}>
              Get Started for Free <ChevronRight size={20} />
            </Link>
          </div>
        </motion.div>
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
