import { Localized } from '../lib/siteLanguage';
import ServiceRequestPage from './ServiceRequestPage';

/** Contact shares the acknowledged request and private receipt flow. */
export default function ContactUs() { return <Localized>{<ServiceRequestPage />}</Localized>; }

