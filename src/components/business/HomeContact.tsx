import { Link } from 'react-router-dom';
import { ArrowUpRight, ContactRound, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { businessDetails } from '@/lib/businessDetails';
import OfficeHours from './OfficeHours';
import './home-contact.css';

const enquiries = [
  { service: 'CONTACT', label: 'General enquiry', detail: 'Send a requirement directly through this website.' },
  { service: 'INTERNATIONAL', label: 'International enquiry', detail: 'Discuss countries, scope and feasibility.' },
];

const contactCard = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  `FN:${businessDetails.name}`,
  `N:${businessDetails.name};;;;`,
  `ORG:${businessDetails.name}`,
  `TEL;TYPE=WORK,VOICE:${businessDetails.telephone}`,
  `EMAIL;TYPE=WORK:${businessDetails.email}`,
  'URL:https://kntraders.com/',
  'END:VCARD',
  '',
].join('\r\n');

/** Direct website intake is available without opening a separate messaging app. */
export default function HomeContact() {
  return <section id="contact" className="home-contact" aria-labelledby="home-contact-title">
    <div className="container mx-auto px-5 md:px-8 home-contact-layout">
      <div className="home-contact-copy">
        <p className="business-eyebrow">CONTACT KN TRADERS</p>
        <h2 id="home-contact-title">Speak with our team.</h2>
        <p>Speak with KN TRADERS about materials, transport, property or a business proposal.</p>
        <div className="home-contact-details">
          <a href={`tel:${businessDetails.telephone}`}><Phone size={17} aria-hidden />{businessDetails.phone}</a>
          <a href={`mailto:${businessDetails.email}`}><Mail size={17} aria-hidden />{businessDetails.email}</a>
          <a href={`data:text/vcard;charset=utf-8,${encodeURIComponent(contactCard)}`} download="KN-Traders.vcf"><ContactRound size={17} aria-hidden />Save contact</a>
        </div>
        <OfficeHours />
      </div>
      <div className="home-contact-actions">
        {enquiries.map(enquiry => <Button key={enquiry.service} asChild variant="outline" className="home-contact-action">
          <Link to={`/enquiry?service=${enquiry.service}`} aria-label={enquiry.label} aria-describedby={`home-${enquiry.service}-detail`}>
            <span><span className="home-contact-action-title">{enquiry.label}</span><span className="home-contact-action-detail" id={`home-${enquiry.service}-detail`}>{enquiry.detail}</span></span><ArrowUpRight size={21} aria-hidden />
          </Link>
        </Button>)}
        <p className="home-contact-note">No customer account is required. Availability and terms are confirmed separately. <Link to="/privacy" className="underline underline-offset-4">Privacy information</Link></p>
      </div>
    </div>
  </section>;
}
