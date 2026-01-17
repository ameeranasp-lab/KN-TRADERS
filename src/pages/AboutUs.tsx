import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  MapPin, 
  Phone, 
  Mail, 
  Truck, 
  Scale, 
  Recycle, 
  Shield, 
  Target, 
  Eye, 
  Heart, 
  CheckCircle, 
  ArrowRight,
  Building2,
  Users,
  Leaf,
  Clock,
  Calculator,
  ClipboardCheck,
  Wallet,
  ThumbsUp,
  Home
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import logo from "@/assets/kn-traders-logo-new.png";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const AboutUs = () => {
  const navigate = useNavigate();

  useDocumentMeta({
    title: "About KN Traders | Trusted Scrap Dealers Since 1975 | Palakkad, Kerala",
    description: "KN Traders - Kerala's trusted scrap dealer with 40+ years experience. Professional recycling services in Pattambi, Palakkad. 5km free pickup, transparent pricing, instant payment.",
    keywords: "kn traders pattambi, scrap dealer palakkad, trusted kabadiwala kerala, recycling company, raddi dealer near me, scrap buyer reviews, best scrap company kerala",
    canonicalUrl: "https://sell-your-scrap.lovable.app/about"
  });

  const services = [
    {
      icon: Truck,
      title: "Doorstep Scrap Pickup",
      description: "We offer convenient doorstep pickup services, saving you time and effort. Our trained collection team arrives at your location to collect scrap materials directly from your home or business premises."
    },
    {
      icon: Scale,
      title: "Scrap Buying & Selling",
      description: "We buy all types of scrap materials at competitive market rates. Our transparent pricing ensures you receive fair value for your recyclable items. We also supply quality scrap materials to industries and manufacturers."
    },
    {
      icon: Recycle,
      title: "Metal Scrap Handling",
      description: "Specializing in ferrous and non-ferrous metals including Aluminium, Copper, Brass, Steel, and Iron. We process and recycle metals responsibly to minimize environmental impact."
    },
    {
      icon: Building2,
      title: "MS Scrap & Industrial Materials",
      description: "We handle Mild Steel (MS) scrap, industrial cables, machinery scrap, and heavy industrial materials. Our equipment and expertise allow us to manage large-scale industrial scrap collection."
    },
    {
      icon: Shield,
      title: "Electronic Scrap (E-Waste)",
      description: "Safe and responsible handling of electronic waste including mobile phones, laptops, computer components, PCB boards, televisions, and cables. We follow proper e-waste recycling protocols."
    },
    {
      icon: Users,
      title: "Old Machinery & Transformers",
      description: "We purchase and dismantle old machinery, transformers, motors, radiators, and heavy equipment. Our team has the expertise to handle complex industrial equipment safely."
    }
  ];

  const processSteps = [
    {
      step: 1,
      icon: Home,
      title: "Enter Your Details",
      description: "Provide your name, phone number, email, and complete address including city, state, and pincode. This information helps us locate you accurately."
    },
    {
      step: 2,
      icon: Calculator,
      title: "Automatic Distance Calculation",
      description: "Our system automatically calculates the distance from our Pattambi location to your address. This determines whether you qualify for free pickup or if distance-based charges apply."
    },
    {
      step: 3,
      icon: ClipboardCheck,
      title: "Select Scrap Items",
      description: "Choose the type and estimated quantity of scrap materials you want to sell. Our system provides real-time price estimates based on current market rates."
    },
    {
      step: 4,
      icon: Clock,
      title: "Schedule Pickup",
      description: "Select your preferred date and time slot for pickup. Our team will arrive during your chosen time window for maximum convenience."
    },
    {
      step: 5,
      icon: Truck,
      title: "Doorstep Collection",
      description: "Our trained collection team arrives at your doorstep with proper equipment. We handle all the heavy lifting and loading of scrap materials."
    },
    {
      step: 6,
      icon: Scale,
      title: "Inspection & Weighing",
      description: "All materials are carefully inspected for quality and accurately weighed using calibrated equipment. You can witness the entire weighing process for complete transparency."
    },
    {
      step: 7,
      icon: Wallet,
      title: "Fair Pricing & Payment",
      description: "Based on material type, quality, and weight, we calculate the final amount using our transparent pricing system. Payment is made immediately upon completion."
    },
    {
      step: 8,
      icon: ThumbsUp,
      title: "Service Completion",
      description: "Once payment is done, you receive a digital receipt. We ensure your premises are left clean after collection. Your satisfaction is our priority."
    }
  ];

  const coreValues = [
    {
      icon: Shield,
      title: "Transparency",
      description: "We believe in complete transparency in all our dealings. From pricing to weighing, every aspect of our service is visible and verifiable by our customers."
    },
    {
      icon: Scale,
      title: "Fair Pricing",
      description: "We offer competitive market rates for all scrap materials. Our pricing is updated regularly to reflect current market conditions, ensuring you always get fair value."
    },
    {
      icon: Heart,
      title: "Customer Satisfaction",
      description: "Your satisfaction drives everything we do. We go above and beyond to ensure a smooth, hassle-free experience for every customer, every time."
    },
    {
      icon: CheckCircle,
      title: "Reliability",
      description: "When we commit to a pickup time, we honor it. Our reliable service has earned the trust of thousands of customers across the region."
    },
    {
      icon: Shield,
      title: "Safety First",
      description: "We prioritize safety in all our operations. Our team is trained in proper handling procedures, especially for electronic and industrial scrap materials."
    },
    {
      icon: Leaf,
      title: "Environmental Responsibility",
      description: "We are committed to responsible recycling practices. Every piece of scrap we collect is processed in an environmentally friendly manner, contributing to a greener planet."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground py-4 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <img src={logo} alt="KN Traders Logo" className="h-10 w-auto" />
            <span className="font-bold text-lg">KN TRADERS</span>
          </div>
          <Button 
            variant="secondary" 
            size="sm"
            onClick={() => navigate('/')}
          >
            <Home className="w-4 h-4 mr-2" />
            Home
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/20 to-secondary/10 py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-6 animate-fade-in">
            About KN TRADERS
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto animate-fade-in" style={{ animationDelay: '0.1s' }}>
            Your trusted partner for scrap collection and recycling services in Kerala
          </p>
          <div className="flex items-center justify-center gap-2 mt-6 text-primary animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <MapPin className="w-5 h-5" />
            <span className="font-medium">Pattambi, Palakkad, Kerala</span>
          </div>
        </div>
      </section>

      {/* Company Background */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">Who We Are</h2>
              <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
            </div>
            
            <div className="prose prose-lg max-w-none space-y-6 text-muted-foreground">
              <p className="text-base md:text-lg leading-relaxed">
                <strong className="text-foreground">KN TRADERS</strong> is a professionally managed scrap trading company headquartered in <strong className="text-foreground">Pattambi, Palakkad District, Kerala</strong>. With years of experience in the recycling industry, we have established ourselves as a reliable name in the collection, purchase, and processing of various scrap materials across the region.
              </p>
              
              <p className="text-base md:text-lg leading-relaxed">
                Our operations are centered around our Pattambi location, from where we serve customers throughout Palakkad and surrounding areas. We take pride in offering doorstep pickup services that make scrap selling convenient and hassle-free for households, businesses, and industries alike.
              </p>
              
              <p className="text-base md:text-lg leading-relaxed">
                What sets us apart is our commitment to transparency, fair pricing, and customer satisfaction. We use modern equipment for accurate weighing, maintain up-to-date market rates, and ensure prompt payment to all our customers. Our trained team handles all types of scrap materials with expertise and care.
              </p>
              
              <p className="text-base md:text-lg leading-relaxed">
                At KN TRADERS, we believe that responsible recycling is not just a business—it's our contribution to environmental sustainability. Every piece of scrap we collect is processed through proper channels, reducing waste and promoting a circular economy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-12 md:py-20 bg-accent/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">Our Services</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We offer comprehensive scrap collection and trading services to meet all your recycling needs
            </p>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full mt-4"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <Card 
                  key={service.title} 
                  className="border-none shadow-lg hover:shadow-xl transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-foreground mb-2">{service.title}</h3>
                        <p className="text-muted-foreground text-sm leading-relaxed">{service.description}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Materials We Handle */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">Materials We Handle</h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                "Aluminium", "Copper", "Brass", "Steel", "Iron",
                "MS Scrap", "Transformers", "Motors", "Radiators",
                "Industrial Cables", "Lead Batteries", "Machinery Scrap",
                "Mobile Phones", "Laptops", "Computer Scrap", "PCB Boards",
                "TVs", "Cables", "Newspaper", "Cardboard",
                "Books", "PET Bottles", "HDPE Plastic", "Containers"
              ].map((material, index) => (
                <div 
                  key={material}
                  className="flex items-center gap-2 p-3 bg-accent/50 rounded-lg animate-fade-in"
                  style={{ animationDelay: `${index * 0.03}s` }}
                >
                  <CheckCircle className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm font-medium text-foreground">{material}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pickup Policy */}
      <section className="py-12 md:py-20 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">Our Pickup Policy</h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>
          
          <div className="max-w-4xl mx-auto">
            <Card className="border-none shadow-xl overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-primary text-primary-foreground p-6 md:p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 rounded-full bg-primary-foreground/20">
                      <Truck className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-xl md:text-2xl font-bold">Free Doorstep Pickup</h3>
                      <p className="opacity-90">Within 5 km radius from Pattambi</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 md:p-8 space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-foreground flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Free Pickup Zone (0-5 km)
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      We offer <strong className="text-foreground">completely free doorstep pickup</strong> for all customers located within a 5 kilometer radius from our Pattambi location. There are no hidden charges or minimum order requirements for customers in this zone.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-foreground flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-primary" />
                      Automatic Distance Calculation
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      When you enter your address in our booking system, our platform <strong className="text-foreground">automatically calculates the distance</strong> from our Pattambi location to your address. This calculation is transparent and displayed clearly on your booking summary.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-foreground flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-orange-500" />
                      Beyond 5 km - Extended Pickup Zone
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      If your address is located beyond the 5 km free pickup limit, you will receive a <strong className="text-foreground">clear message</strong> informing you that your location falls outside the free pickup range. In such cases:
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                      <li>A nominal pickup fee of <strong className="text-foreground">₹10 per kilometer</strong> beyond 5 km may apply</li>
                      <li>Alternatively, scrap rates may be adjusted to accommodate the additional transportation cost</li>
                      <li>All charges are calculated and displayed transparently before you confirm your booking</li>
                      <li>You can review the complete cost breakdown before finalizing your pickup request</li>
                    </ul>
                  </div>
                  
                  <div className="bg-accent/50 rounded-xl p-5 mt-6">
                    <h4 className="font-bold text-foreground mb-2">Transparent Pricing Promise</h4>
                    <p className="text-muted-foreground text-sm">
                      Our website automatically handles all distance calculations and displays appropriate messages about pickup charges or rate adjustments. You will always see the final estimated amount <strong className="text-foreground">before confirming your booking</strong>, ensuring complete transparency with no surprises.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Customer Process */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our simple 8-step process ensures a smooth and transparent experience from start to finish
            </p>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full mt-4"></div>
          </div>
          
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {processSteps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div 
                    key={step.step}
                    className="flex gap-4 p-5 bg-card rounded-xl shadow-md border border-border/50 animate-slide-up hover:shadow-lg transition-shadow"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="shrink-0">
                      <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                        {step.step}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="w-5 h-5 text-primary" />
                        <h3 className="font-bold text-foreground">{step.title}</h3>
                      </div>
                      <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Values */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-primary/5 via-accent/10 to-secondary/5">
        <div className="container mx-auto px-4">
          {/* Mission & Vision */}
          <div className="max-w-4xl mx-auto mb-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card className="border-none shadow-xl">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                      <Target className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">Our Mission</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    To provide convenient, transparent, and fair scrap collection services that empower communities to participate in responsible recycling. We aim to make scrap selling easy and rewarding for everyone while contributing to environmental sustainability through proper waste management practices.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="border-none shadow-xl">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                      <Eye className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground">Our Vision</h3>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">
                    To become Kerala's most trusted scrap trading company, known for our integrity, customer-centric approach, and commitment to environmental responsibility. We envision a future where every recyclable item finds its way back into the production cycle, creating a cleaner and greener world.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* Core Values */}
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">Our Core Values</h2>
            <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {coreValues.map((value, index) => {
              const Icon = value.icon;
              return (
                <Card 
                  key={value.title}
                  className="border-none shadow-lg hover:shadow-xl transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardContent className="p-6 text-center">
                    <div className="inline-flex p-4 rounded-full bg-primary/10 text-primary mb-4">
                      <Icon className="w-7 h-7" />
                    </div>
                    <h3 className="font-bold text-lg text-foreground mb-3">{value.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-4xl font-bold mb-4">Ready to Sell Your Scrap?</h2>
          <p className="text-lg opacity-90 max-w-2xl mx-auto mb-8">
            Experience the easiest way to sell scrap in Kerala. Book your free doorstep pickup today and get the best rates for your recyclables.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="secondary" 
              size="lg"
              className="font-bold"
              onClick={() => navigate('/booking')}
            >
              Book Free Pickup
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
              onClick={() => navigate('/rates')}
            >
              Check Current Rates
            </Button>
          </div>
        </div>
      </section>

      {/* Contact Info */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">Contact Us</h2>
              <div className="w-24 h-1 bg-primary mx-auto rounded-full"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="border-none shadow-lg">
                <CardContent className="p-6 text-center">
                  <div className="inline-flex p-4 rounded-full bg-primary/10 text-primary mb-4">
                    <Phone className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">Phone</h3>
                  <a href="tel:+919497871067" className="text-primary hover:underline">
                    +91 9497871067
                  </a>
                </CardContent>
              </Card>
              
              <Card className="border-none shadow-lg">
                <CardContent className="p-6 text-center">
                  <div className="inline-flex p-4 rounded-full bg-primary/10 text-primary mb-4">
                    <Mail className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">Email</h3>
                  <a href="mailto:kntraders1975@gmail.com" className="text-primary hover:underline text-sm">
                    kntraders1975@gmail.com
                  </a>
                </CardContent>
              </Card>
              
              <Card className="border-none shadow-lg">
                <CardContent className="p-6 text-center">
                  <div className="inline-flex p-4 rounded-full bg-primary/10 text-primary mb-4">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">Location</h3>
                  <p className="text-muted-foreground text-sm">
                    Pattambi, Palakkad<br />Kerala, India
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-6">
        <div className="container mx-auto px-4 text-center">
          <img src={logo} alt="KN Traders Logo" className="h-14 w-auto mx-auto mb-3" />
          <h3 className="text-lg font-bold mb-1">KN TRADERS</h3>
          <p className="text-sm opacity-80">© 2026 KN Traders. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default AboutUs;
