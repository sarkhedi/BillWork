import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Shield, User, CreditCard, BarChart3, Cookie, AlertCircle, Mail, FileText, CheckCircle } from 'lucide-react';

export default function PrivacyPolicy() {
  const sections = [
    { icon: Shield, title: "1. Introduction", desc: "At BillWork, we value your privacy. This Privacy Policy explains how we collect, use, and protect your information when you use our invoicing platform." },
    { icon: User, title: "2. Information We Collect", items: ["Account Information: Name, email, phone number, business details", "Business Data: Client information, invoices, estimates you create", "Payment Information: Billing details (processed securely via payment partners)", "Usage Data: How you interact with our platform"] },
    { icon: BarChart3, title: "3. How We Use Your Information", items: ["To provide and maintain our invoicing services", "To process your payments and subscriptions", "To send important account updates and invoices", "To improve our product based on user feedback", "To comply with legal obligations (GST, tax compliance)"] },
    { icon: Shield, title: "4. Data Protection", desc: "We implement industry-standard security measures including encryption, secure servers, and regular security audits to protect your data." },
    { icon: AlertCircle, title: "5. Data Sharing", desc: "We do NOT sell your personal or business data to third parties. We only share data with payment processors (for billing), when required by law, or with your explicit consent." },
    { icon: CheckCircle, title: "6. Your Rights", items: ["Access your personal data anytime", "Request data corrections", "Delete your account and all associated data", "Export your data in standard formats"] },
    { icon: FileText, title: "7. Data Retention", desc: "We retain your data as long as your account is active. After deletion, all data is permanently removed within 30 days. Inactive free accounts may be deleted after 3 months." },
    { icon: Cookie, title: "8. Cookies", desc: "We use essential cookies to keep you logged in and improve your experience. You can disable cookies in your browser settings." },
    { icon: User, title: "9. Children's Privacy", desc: "BillWork is not intended for users under 18 years of age. We do not knowingly collect information from minors." },
    { icon: AlertCircle, title: "10. Changes to This Policy", desc: "We may update this policy periodically. We will notify you of significant changes via email or platform notification." },
    { icon: Mail, title: "11. Contact Us", desc: "For privacy-related questions, contact us at privacy@billwork.in" }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#FDF8F4', padding: '2rem', fontFamily: "'Josefin Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Josefin+Sans:wght@400;500;600;700&display=swap');
        
        .privacy-section {
          background: '#fff';
          padding: '2rem';
          borderRadius: '16px';
          marginBottom: '1.5rem';
          transition: all 0.3s ease;
          border: '1px solid #EBE4DF';
        }
        .privacy-section:hover {
          boxShadow: '0 8px 30px rgba(217, 119, 66, 0.1)';
          borderColor: '#D97742';
        }
        .privacy-icon {
          width: 48px;
          height: 48px;
          background: '#F9DCC5';
          borderRadius: '12px';
          display: flex;
          alignItems: 'center';
          justifyContent: 'center';
          marginBottom: '1rem';
        }
      `}</style>

      <Link to="/signup" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#5C534E', textDecoration: 'none', marginBottom: '2rem', fontWeight: 600 }}>
        <ChevronLeft size={20} /> Back to Sign Up
      </Link>

      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <h1 style={{ fontFamily: "'Silkscreen', cursive", fontSize: '2.5rem', color: '#4A403A', marginBottom: '0.5rem', textAlign: 'center' }}>Privacy Policy</h1>
        <p style={{ color: '#8A817C', textAlign: 'center', marginBottom: '3rem' }}>Last updated: May 2026</p>

        {sections.map((section, index) => (
          <div key={index} className="privacy-section">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              <div className="privacy-icon">
                <section.icon size={24} color="#D97742" />
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontFamily: "'Josefin Sans', sans-serif", fontSize: '1.25rem', color: '#4A403A', fontWeight: 700, marginBottom: '0.75rem' }}>{section.title}</h2>
                {section.desc && (
                  <p style={{ color: '#5C534E', lineHeight: 1.7, marginBottom: 0 }}>{section.desc}</p>
                )}
                {section.items && (
                  <ul style={{ paddingLeft: '1.25rem', color: '#5C534E', lineHeight: 1.9, marginBottom: 0 }}>
                    {section.items.map((item, i) => (
                      <li key={i} style={{ marginBottom: '0.5rem' }}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}