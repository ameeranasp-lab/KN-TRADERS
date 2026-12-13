import { Localized } from '../lib/siteLanguage';
import { Link } from 'react-router-dom';
import BrandMark from '../components/BrandMark';
import MaterialPhotoAssistant from '../components/MaterialPhotoAssistant';
import PhotoAssistantGuide from '../components/PhotoAssistantGuide';
export default function IdentifyScrapPage(){return <Localized>{<div className="min-h-screen bg-background"><header className="border-b"><div className="container max-w-6xl mx-auto p-5 flex justify-between items-center gap-4"><Link to="/" aria-label="KN TRADERS home"><BrandMark className="kn-brand-header"/></Link><Link className="min-h-11 inline-flex items-center underline" to="/rates">Scrap rates</Link></div></header><main className="container max-w-5xl mx-auto px-5 py-10 space-y-8"><h1 className="text-3xl md:text-5xl font-semibold">AI scrap material photo identification</h1><MaterialPhotoAssistant initiallyOpen/><PhotoAssistantGuide/></main></div>}</Localized>}
