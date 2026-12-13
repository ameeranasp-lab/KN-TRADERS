import { Localized } from '../lib/siteLanguage';
import MaterialPhotoAssistant from '@/components/MaterialPhotoAssistant';
import { Link } from 'react-router-dom';
import { Truck } from 'lucide-react';
import BrandMark from '@/components/BrandMark';
import MaterialsContent from '@/components/MaterialsContent';

export default function MaterialsPage() {
  return <Localized>{<div className="bg-background min-h-screen">
    <header className="border-b"><div className="container max-w-6xl mx-auto px-5 py-4 flex items-center justify-between gap-4"><Link to="/" aria-label="KN TRADERS home"><BrandMark className="kn-brand-header" /></Link><Link to="/booking" className="inline-flex min-h-11 gap-2 items-center font-semibold text-primary"><Truck size={18} aria-hidden="true" />Pickup</Link></div></header>
    <main className="container max-w-6xl mx-auto px-5 py-10 md:py-16 space-y-6"><h1 className="text-3xl md:text-5xl font-semibold">Scrap materials &amp; grades</h1><MaterialPhotoAssistant /><MaterialsContent /></main>
  </div>}</Localized>;
}
