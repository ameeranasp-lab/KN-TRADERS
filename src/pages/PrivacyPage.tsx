import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import CorporateNavigation from '@/components/business/CorporateNavigation';
import PrivacyContent from '@/components/PrivacyContent';
import { businessDetails } from '@/lib/businessDetails';
import '@/components/business/business.css';
import '@/components/business/public-content.css';

export default function PrivacyPage() {
  return <div className="business-preview corporate-experience min-h-screen bg-background text-foreground">
    <a className="corporate-skip" href="#privacy-main">Skip to content</a>
    <CorporateNavigation />
    <main id="privacy-main" className="privacy-main container mx-auto px-5 md:px-8">
      <Link to="/" className="privacy-back"><ArrowLeft size={15} aria-hidden />KN TRADERS home</Link>
      <p className="business-eyebrow">KN TRADERS</p>
      <h1>Privacy and your information</h1>
      <PrivacyContent />
    </main>
    <footer className="privacy-footer"><div className="container mx-auto px-5 md:px-8"><p>{businessDetails.name} · {businessDetails.location}</p><Link to="/contact">Contact the team</Link><Link to="/track-request">Track a request</Link></div></footer>
  </div>;
}
