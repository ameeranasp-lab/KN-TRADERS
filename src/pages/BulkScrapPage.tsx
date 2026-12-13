import { Localized } from '../lib/siteLanguage';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import BulkScrapContent from '@/components/BulkScrapContent';
import BrandMark from '@/components/BrandMark';

export default function BulkScrapPage() {
  return <Localized>{<div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
    <header className="quiet-public-header py-4">
      <div className="container mx-auto px-4 flex items-center justify-between gap-4">
        <Link to="/" className="inline-flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="KN TRADERS home">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <BrandMark className="kn-brand-header" />
        </Link>
        <Link to="/rates" className="font-semibold text-sm underline underline-offset-4">Scrap rates</Link>
      </div>
    </header>
    <main className="container mx-auto px-4 py-8 md:py-12 max-w-6xl">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground mb-6"><Link to="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><span aria-current="page">Bulk industrial scrap</span></nav>
      <div className="max-w-3xl mb-8 md:mb-12">
        <p className="text-sm font-semibold text-accent-foreground mb-3">KN TRADERS · Nationwide enquiries</p>
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Bulk industrial scrap buyers in India</h1>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed">Discuss factory metal scrap, fabrication offcuts and machinery lots with KN TRADERS. Share your inventory and location for an assessment of buying terms, weighing and transport.</p>
      </div>
      <BulkScrapContent />
    </main>
  </div>}</Localized>;
}

