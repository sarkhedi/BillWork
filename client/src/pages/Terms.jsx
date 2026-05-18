import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Scale, Shield, UserCheck, CreditCard, FileText, Database, Ban, AlertTriangle, Mail } from 'lucide-react';

export default function Terms() {
  const sections = [
    { icon: UserCheck, title: "1. Acceptance of Terms", desc: "By creating an account with BillWork, you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our service." },
    { icon: FileText, title: "2. Description of Service", desc: "BillWork provides online invoicing solutions, allowing users to create, manage, and track professional invoices and estimates. We reserve the right to modify or discontinue any feature at any time." },
    { icon: UserCheck, title: "3. User Accounts", items: ["You must be at least 18 years old to use BillWork", "You are responsible for maintaining the confidentiality of your account credentials", "You agree to provide accurate and complete information", "One account per user - multiple accounts are not permitted"] },
    { icon: CreditCard, title: "4. Payment Terms", items: ["Payments are processed securely through our payment partners", "All fees are charged in Indian Rupees (INR) unless otherwise specified", "Pro plans auto-renew monthly/annually unless cancelled", "You can upgrade, downgrade, or cancel your plan at any time"] },
    { icon: Scale, title: "5. GST & Tax Compliance", desc: "BillWork helps generate GST-compliant invoices as per Indian regulations. However, users are responsible for ensuring their invoicing complies with applicable tax laws." },
    { icon: Database, title: "6. Data & Privacy", items: ["Your data is stored securely on our servers", "We do not sell your personal or business data to third parties", "You retain ownership of all data you create", "Account deletion removes all your data permanently"] },
    { icon: Ban, title: "7. Prohibited Uses", items: ["Using BillWork for any illegal purpose", "Attempting to gain unauthorized access", "Spamming or abusive behavior", "Sharing account credentials"] },
    { icon: AlertTriangle, title: "8. Limitation of Liability", desc: "BillWork is provided 'as is' without warranties. We are not liable for any indirect, incidental, or consequential damages arising from your use of the service." },
    { icon: Ban, title: "9. Termination", desc: "We reserve the right to terminate accounts that violate these terms. Free accounts inactive for 3+ months may be deleted." },
    { icon: Mail, title: "10. Contact Us", desc: "For questions about these Terms, contact us at support@billwork.in" }
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#FDF8F4', padding: '2rem', fontFamily: "'Josefin Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Silkscreen:wght@400;700&family=Josefin+Sans:wght@400;500;600;700&display=swap');
        
        .terms-section {
          background: '#fff';
          padding: '2rem';
          borderRadius: '16px';
          marginBottom: '1.5rem';
          transition: all 0.3s ease;
          border: '1px solid #EBE4DF';
        }
        .terms-section:hover {
          boxShadow: '0 8px 30px rgba(217, 119, 66, 0.1)';
          borderColor: '#D97742';
        }
        .terms-icon {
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
        <h1 style={{ fontFamily: "'Silkscreen', cursive", fontSize: '2.5rem', color: '#4A403A', marginBottom: '0.5rem', textAlign: 'center' }}>Terms & Conditions</h1>
        <p style={{ color: '#8A817C', textAlign: 'center', marginBottom: '3rem' }}>Last updated: May 2026</p>

        {sections.map((section, index) => (
          <div key={index} className="terms-section">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
              <div className="terms-icon">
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
                      <li key={i}>{item}</li>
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