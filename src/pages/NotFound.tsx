import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import BrandMark from '@/components/BrandMark';

export default function NotFound() {
 return <main className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
  <div className="max-w-xl text-center space-y-6">
   <BrandMark className="mx-auto" />
   <p className="text-sm font-semibold text-muted-foreground">404 · Page not found</p>
   <h1 className="text-3xl md:text-4xl font-bold">Let’s find the right place.</h1>
   <p className="text-muted-foreground">This page is unavailable. Explore our businesses or speak with the team.</p>
   <Button asChild><Link to="/">Return to Home</Link></Button>
   <nav aria-label="Find a service" className="flex flex-wrap justify-center gap-5 text-sm"><Link className="underline" to="/scrap-trading">Scrap Trading</Link><Link className="underline" to="/logistics">Logistics</Link><Link className="underline" to="/real-estate">Real Estate</Link><Link className="underline" to="/contact">Contact</Link></nav>
  </div>
 </main>;
}
