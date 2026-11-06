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

const AboutUs = () => {
  const navigate = useNavigate();


  const services = [
    {
      icon: Truck,
      title: "Doorstep Scrap Pickup",
      description: "Share your location, material and approximate quantity. Our Pattambi team reviews collection feasibility and discusses transport arrangements before a pickup is confirmed."
    },
    {
      icon: Scale,
      title: "Scrap Buying & Selling",
      description: "Discuss metal, machinery and industrial scrap with our team. Acceptance depends on the material, grade, condition, quantity and location. Special or regulated goods require separate review."
    },
    {
      icon: Recycle,
      title: "Metal Scrap Handling",
      description: "Discuss aluminium, copper, brass, steel and iron lots with our team. Share the grade where known, condition, approximate quantity and any mixed materials."
    },
    {
      icon: Building2,
      title: "MS Scrap & Industrial Materials",
      description: "For factory and industrial lots, send an inventory, location and site-access details. The team reviews the material, scope, handling and transport requirements before agreeing to proceed."
    },
    {
      icon: Shield,
      title: "Electronic Scrap (E-Waste)",
      description: "Electrical and electronic equipment needs individual review. Disclose batteries, fluids, condition and other relevant contents. Regulated materials require specific approval and appropriate handling arrangements."
    },
    {
      icon: Users,
      title: "Old Machinery & Transformers",
      description: "For installed or heavy assets, share the equipment description, condition, dimensions, photographs and access restrictions. Decommissioning, loading and other responsibilities must be agreed separately."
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
      title: "Pickup Assessment",
      description: "Our team reviews your location, materials and loading access before confirming pickup availability and transport charges."
    },
    {
      step: 3,
      icon: ClipboardCheck,
      title: "Select Scrap Items",
      description: "Choose your material and approximate quantity. Where a public rate is available, the calculator provides an indicative estimate; the team confirms the actual quotation."
    },
    {
      step: 4,
      icon: Clock,
      title: "Schedule Pickup",
      description: "Share a preferred date and time window. A submitted preference is not an appointment; our team confirms availability and collection arrangements separately."
    },
    {
      step: 5,
      icon: Truck,
      title: "Doorstep Collection",
      description: "Confirm who provides loading, lifting equipment, safe access and transport before a collection is arranged. A website enquiry alone does not provide those services."
    },
    {
      step: 6,
      icon: Scale,
      title: "Inspection & Weighing",
      description: "Discuss inspection, material grade and the weighing method before agreeing to a transaction. Ask the team how the weight and any deductions will be recorded for your lot."
    },
    {
      step: 7,
      icon: Wallet,
      title: "Fair Pricing & Payment",
      description: "The final amount depends on the assessed grade, quantity and agreed terms. Confirm the payment method, timing, recipient and any transport arrangements with the team before proceeding."
    },
    {
      step: 8,
      icon: ThumbsUp,
      title: "Service Completion",
      description: "Agree how the transaction, weighing and payment will be recorded. Retain the confirmed quotation and any records issued for your transaction."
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
      description: "Published figures are indicative. Ask the team to confirm the applicable grade, quantity, market conditions and commercial terms for your material before proceeding."
    },
    {
      icon: Heart,
      title: "Customer Satisfaction",
      description: "Your satisfaction drives everything we do. We go above and beyond to ensure a smooth, hassle-free experience for every customer, every time."
    },
    {
      icon: CheckCircle,
      title: "Reliability",
      description: "Clear material details and location help our team assess your request. Confirm the scope, timing and responsibilities directly before making an arrangement."
    },
    {
      icon: Shield,
      title: "Safety First",
      description: "Describe site conditions, access restrictions and any special handling concerns in advance. The team will review the requirement before agreeing to any collection or handling arrangement."
    },
    {
      icon: Leaf,
      title: "Environmental Responsibility",
      description: "Provide accurate material information and discuss safe handling before proceeding. Confirm the appropriate arrangements for the specific lot rather than assuming every item is accepted."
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
            Your trusted partner for scrap collection and recycling enquiries across India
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
                <strong className="text-foreground">KN TRADERS</strong> is a professionally managed scrap trading company headquartered in <strong className="text-foreground">Pattambi, Palakkad District, Kerala</strong>. Metal and industrial scrap trading is our primary activity. We also receive logistics and real-estate enquiries, with each requirement reviewed separately by our team.
              </p>
              
              <p className="text-base md:text-lg leading-relaxed">
                Our operations are centered around our Pattambi location, from where we serve customers across India, with collection subject to confirmation. We take pride in offering doorstep pickup services that make scrap selling convenient and hassle-free for households, businesses, and industries alike.
              </p>
              
              <p className="text-base md:text-lg leading-relaxed">
                Our website helps you prepare a clear enquiry. Material prices are indicative, and acceptance, inspection, weighing, payment and transport terms require confirmation. We do not guarantee collection at every address.
              </p>
              
              <p className="text-base md:text-lg leading-relaxed">
                Separating materials and sharing accurate details helps the assessment process. Ask our team about the handling arrangements for your specific lot, especially where special permissions or treatment may be required.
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
            <h2 className="text-2xl md:text-4xl font-bold text-foreground mb-4">Materials for Assessment</h2>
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
                      <h3 className="text-xl md:text-2xl font-bold">India-wide Pickup Enquiries</h3>
                      <p className="opacity-90">Transport and timing confirmed for each request</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 md:p-8 space-y-6">
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-foreground flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      Enquiries Across India
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      We accept <strong className="text-foreground">scrap enquiries across India</strong> from households, businesses and industries. Share your city, state, PIN code and material details so our team can assess collection.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-foreground flex items-center gap-2">
                      <Calculator className="w-5 h-5 text-primary" />
                      Pickup Assessment
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      When you submit your address, our team <strong className="text-foreground">reviews the collection requirements</strong> for your location. Transport charges remain pending until a quote is agreed with you.
                    </p>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold text-lg text-foreground flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-orange-500" />
                      Collection and Transport Terms
                    </h4>
                    <p className="text-muted-foreground leading-relaxed">
                      For each request, our team provides a <strong className="text-foreground">collection assessment</strong> based on location, material quantity and access. Before a pickup is confirmed:
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                      <li>Any transport charges are <strong className="text-foreground">quoted for your request</strong> and agreed with you</li>
                      <li>Material grades, estimated weight and loading arrangements are reviewed</li>
                      <li>The team confirms applicable charges before collection is scheduled</li>
                      <li>You can review the quote before accepting the collection arrangements</li>
                    </ul>
                  </div>
                  
                  <div className="bg-accent/50 rounded-xl p-5 mt-6">
                    <h4 className="font-bold text-foreground mb-2">Transparent Pricing Promise</h4>
                    <p className="text-muted-foreground text-sm">
                      Website values are material estimates before transport. Our team will confirm the applicable quote and collection terms <strong className="text-foreground">before scheduling your pickup</strong>. Submitting a request does not guarantee collection.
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
                    To become India’s most trusted scrap trading company, known for our integrity, customer-centric approach, and commitment to environmental responsibility. We envision a future where every recyclable item finds its way back into the production cycle, creating a cleaner and greener world.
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
            Experience the easiest way to sell scrap across India. Send your material details and location for a quote and pickup assessment.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              variant="secondary" 
              size="lg"
              className="font-bold"
              onClick={() => navigate('/booking')}
            >
              Request Pickup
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
                  <a href="mailto:info@kntraders.com" className="block text-sm text-primary hover:underline">
                    info@kntraders.com
                  </a>
                  <a href="mailto:kntraders1975@gmail.com" className="block text-sm text-primary hover:underline">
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

