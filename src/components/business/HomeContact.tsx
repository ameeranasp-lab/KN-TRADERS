import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { businessDetails } from '@/lib/businessDetails';
import './home-contact.css';

const CorporateEnquiry = lazy(() => import('./CorporateEnquiry'));
const InternationalEnquiry = lazy(() => import('./InternationalEnquiry'));

type EnquiryKind = 'general' | 'international';

const enquiries = [
  {
    kind: 'general' as const,
    label: 'General enquiry',
    detail: 'Tell us what you have in mind.',
    description: 'Prepare a business enquiry for KN TRADERS. Review your message before sharing it with our team.',
  },
  {
    kind: 'international' as const,
    label: 'International enquiry',
    detail: 'Discuss countries, scope and feasibility.',
    description: 'Share an international business requirement. Our team will review the service scope and feasibility separately.',
  },
];

/** Keep the homepage concise; load the existing full enquiry journey on request. */
export default function HomeContact() {
  const [active, setActive] = useState<EnquiryKind | null>(null);

  return <section id="contact" className="home-contact" aria-labelledby="home-contact-title">
    <div className="container mx-auto px-5 md:px-8 home-contact-layout">
      <div className="home-contact-copy">
        <p className="business-eyebrow">LET’S TALK</p>
        <h2 id="home-contact-title">Let’s get your<br />requirement moving.</h2>
        <p>Speak with KN TRADERS about materials, transport, property or a business proposal.</p>
        <div className="home-contact-details">
          <a href={`tel:${businessDetails.telephone}`}><Phone size={17} aria-hidden />{businessDetails.phone}</a>
          <a href={`mailto:${businessDetails.email}`}><Mail size={17} aria-hidden />{businessDetails.email}</a>
        </div>
      </div>
      <div className="home-contact-actions">
        {enquiries.map(enquiry => <Dialog key={enquiry.kind} open={active === enquiry.kind} onOpenChange={open => setActive(open ? enquiry.kind : null)}>
          <DialogTrigger asChild>
            <Button type="button" variant="outline" className="home-contact-action" aria-label={enquiry.label} aria-describedby={`home-${enquiry.kind}-detail`}>
              <span><span className="home-contact-action-title">{enquiry.label}</span><span className="home-contact-action-detail" id={`home-${enquiry.kind}-detail`}>{enquiry.detail}</span></span>
              <ArrowUpRight size={21} aria-hidden />
            </Button>
          </DialogTrigger>
          <DialogContent className="home-contact-dialog kn-public-dialog business-preview">
            <div className="home-contact-dialog-scroll">
              <header className="home-contact-dialog-header">
                <DialogTitle>{enquiry.label}</DialogTitle>
                <DialogDescription>{enquiry.description}</DialogDescription>
              </header>
              {active === enquiry.kind && <Suspense fallback={<p className="home-contact-loading" role="status">Loading the enquiry form…</p>}>
                {enquiry.kind === 'general' ? <CorporateEnquiry sectionId="home-general-enquiry" /> : <InternationalEnquiry sectionId="home-international-enquiry" />}
              </Suspense>}
            </div>
          </DialogContent>
        </Dialog>)}
        <p className="home-contact-note">Choose a detailed enquiry, or contact the team directly. Availability and terms are confirmed separately.</p>
      </div>
    </div>
  </section>;
}
