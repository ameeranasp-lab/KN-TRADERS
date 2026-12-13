import { Localized } from '../lib/siteLanguage';
import { Calendar, TrendingUp, Phone, Clock, Building2, FileText, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useFeature } from "@/hooks/useSiteSettings";
import { useScrapExperience } from "@/components/scrap/ScrapExperience";

export default function QuickNavigation() {
  const { t } = useScrapExperience();
  const reduced = useReducedMotion();
  const cinematic = useFeature("cinematicAnimations") && !reduced;
  const actions = [
    { icon: Calendar, title: t.heroSell, description: "Share your materials and pickup location", path: "/booking" },
    { icon: TrendingUp, title: "Check Rates", description: "Compare current indicative prices", path: "/rates" },
    { icon: Phone, title: "Contact Us", description: "Discuss your requirement with the team", path: "/contact" },
    { icon: Clock, title: "Order History", description: "Review your pickup requests", path: "/order-history" },
    { icon: Building2, title: "About Us", description: "Get to know KN TRADERS", path: "/about" },
    { icon: FileText, title: "Tips & Blog", description: "Understand materials and grades", path: "/blog" },
  ];
  return <Localized>{<section className="scrap-quick-navigation" aria-labelledby="scrap-actions-title"><div className="container mx-auto px-5 md:px-8">
    <div className="scrap-actions-heading"><p className="scrap-eyebrow">YOUR SCRAP JOURNEY</p><h2 id="scrap-actions-title">Take the next step.</h2></div>
    <ul className="scrap-action-list">{actions.map(item => {
      const Icon = item.icon;
      const content = <><Icon className="scrap-action-icon" aria-hidden /><span><span className="scrap-action-title">{item.title}</span><span className="scrap-action-description">{item.description}</span></span><ArrowUpRight className="scrap-action-arrow" aria-hidden /></>;
      return <motion.li key={item.path} initial={false} whileHover={cinematic ? { y: -2 } : undefined} transition={{ duration: .2 }}><Link to={item.path}>{content}</Link></motion.li>;
    })}</ul>
  </div></section>}</Localized>;
}

