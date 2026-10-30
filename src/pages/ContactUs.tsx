import { Link } from 'react-router-dom';
import EnquirySubmission from '@/components/business/EnquirySubmission';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Mail, Phone, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ContactVerification from '@/components/ContactVerification';
import logo from '@/assets/kn-traders-logo-new.png';
import { motion } from 'framer-motion';
import { fadeInUp, fadeInLeft, fadeInRight, staggerContainer, mobileViewport } from '@/hooks/useMobileAnimations';

export default function ContactUs() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [division,setDivision] = useState('General business');
  const [loading, setLoading] = useState(false);

  const [token, setToken] = useState('');
  const [verificationKey, setVerificationKey] = useState(0);
  const [status, setStatus] = useState('');
  const request = useRef<{fingerprint:string;id:string} | null>(null);
  const emailEnabled = import.meta.env.VITE_CONTACT_EMAIL_ENABLED === 'true' && Boolean(import.meta.env.VITE_TURNSTILE_SITE_KEY);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailEnabled || !token || loading) return;
    setLoading(true); setStatus('');
    const fingerprint = JSON.stringify({division,...formData});
    if (request.current?.fingerprint !== fingerprint) request.current = {fingerprint,id:crypto.randomUUID()};
    try {
      const { data, error } = await supabase.functions.invoke('contact-enquiry', {body:{...formData,message:`Area of enquiry: ${division}\n\n${formData.message}`, token, requestId:request.current.id}});
      if (error || data?.accepted !== true) throw new Error('Submission not confirmed');
      setStatus('Your enquiry has been accepted for email delivery. Our team will reply using your contact details.');
      setFormData({ name: '', email: '', phone: '', message: '' });
      request.current = null;
    } catch {
      setStatus('We could not confirm submission. Your message is still here. Please retry, call or WhatsApp our team.');
      toast({title:'Submission not confirmed',description:'Please retry or contact us directly.',variant:'destructive'});
    } finally {
      setLoading(false);setToken('');setVerificationKey(value=>value+1);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/20">
      <motion.header 
        className="bg-primary text-primary-foreground py-4 shadow-lg"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <motion.div whileTap={{ scale: 0.9 }}>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => navigate('/')}
                className="text-primary-foreground hover:bg-primary-foreground/20"
                aria-label="Go back to home"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </motion.div>
            <motion.img 
              src={logo} 
              alt="KN Traders - Scrap Buyers Across India"
              className="h-10 w-auto"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.2 }}
            />
            <motion.h1 
              className="text-2xl font-bold"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              Contact Us
            </motion.h1>
          </div>
        </div>
      </motion.header>

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={fadeInLeft}>
            <Card className="shadow-medium">
              <CardHeader>
                <CardTitle>Get In Touch</CardTitle>
                <CardDescription>Choose a business division and tell us what you need.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <fieldset disabled={loading} className="space-y-4">
                  <div className="space-y-2"><Label htmlFor="contact-division">Area of enquiry</Label><select id="contact-division" className="w-full border rounded-md bg-background p-3" value={division} onChange={e=>setDivision(e.target.value)}>{['General business','Scrap Trading','Logistics','Real Estate','International Enquiry'].map(d=><option key={d}>{d}</option>)}</select><p className="text-xs text-muted-foreground">For more detail, use our <Link className="underline" to="/logistics#contact">transport brief</Link> or <Link className="underline" to="/real-estate#contact">property brief</Link>.</p></div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Label htmlFor="name">Name</Label>
                    <Input
                      id="name"
                      minLength={2} maxLength={100}
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      maxLength={254}
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      maxLength={30}
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      minLength={10} maxLength={5000}
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </motion.div>
                  <motion.div 
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    {emailEnabled && <ContactVerification key={verificationKey} onToken={setToken} />}
                    <Button type="submit" className="w-full" disabled={loading || !emailEnabled || !token}>
                      {loading ? 'Submitting...' : 'Send Enquiry'}
                    </Button>
                  </motion.div>
                  </fieldset>
                  {!emailEnabled && <p className="text-sm text-muted-foreground">Email enquiries are being connected. Please <a className="underline" href="tel:+919497871067">call</a>, <a className="underline" href="https://wa.me/919497871067">WhatsApp</a> or <a className="underline" href="mailto:kntraders1975@gmail.com">email us directly</a>.</p>}
                  <EnquirySubmission division="CORPORATE" values={{name:formData.name,phone:formData.phone,email:formData.email,company:'',service:division,location:'',requirement:formData.message}} />
                  {status && <p role="status" className="text-sm text-muted-foreground">{status}</p>}
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div 
            className="space-y-6"
            variants={fadeInRight}
          >
            <motion.div
              whileHover={{ scale: 1.02, y: -5 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <Card className="shadow-medium">
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <motion.div 
                    className="flex items-start gap-3"
                    whileHover={{ x: 5 }}
                  >
                    <Mail className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Email</p>
                      <a href="mailto:info@kntraders.com" className="block break-all text-sm text-muted-foreground hover:text-primary transition-colors">
                        info@kntraders.com
                      </a>
                      <a href="mailto:kntraders1975@gmail.com" className="block break-all text-sm text-muted-foreground hover:text-primary transition-colors">
                        kntraders1975@gmail.com
                      </a>
                    </div>
                  </motion.div>
                  <motion.div 
                    className="flex items-start gap-3"
                    whileHover={{ x: 5 }}
                  >
                    <Phone className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Phone</p>
                      <a href="tel:+919497871067" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                        +91 9497871067
                      </a>
                    </div>
                  </motion.div>
                  <motion.div 
                    className="flex items-start gap-3"
                    whileHover={{ x: 5 }}
                  >
                    <MapPin className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-sm text-muted-foreground">
                        Kerala, Palakkad, Pattambi
                      </p>
                    </div>
                  </motion.div>
                  <motion.div 
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.02 }}
                  >
                    <Button 
                      className="w-full mt-4" 
                      onClick={() => window.location.href = 'tel:+919497871067'}
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call Now
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02, y: -5 }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, delay: 0.3 }}
            >
              <Card className="shadow-medium">
                <CardHeader>
                  <CardTitle>Business Hours</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <motion.div 
                      className="flex justify-between"
                      whileHover={{ x: 5 }}
                    >
                      <span className="text-muted-foreground">Monday - Friday</span>
                      <span className="font-medium">9:00 AM - 6:00 PM</span>
                    </motion.div>
                    <motion.div 
                      className="flex justify-between"
                      whileHover={{ x: 5 }}
                    >
                      <span className="text-muted-foreground">Saturday</span>
                      <span className="font-medium">9:00 AM - 4:00 PM</span>
                    </motion.div>
                    <motion.div 
                      className="flex justify-between"
                      whileHover={{ x: 5 }}
                    >
                      <span className="text-muted-foreground">Sunday</span>
                      <span className="font-medium">Closed</span>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

