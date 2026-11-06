import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { publicPaths, getPageSeo } from '@/lib/seo';
import { businessPaths, businessPreviewPages } from '@/lib/businessPreview';
const entries=[...publicPaths.map(path=>({path,...getPageSeo(path)!})),...businessPaths.filter(path=>!publicPaths.includes(path) && path!=='/services').map(path=>({path,...businessPreviewPages[path]}))];
export default function PublicSearch() {
 const [query,setQuery]=useState('');
 const term=query.trim().toLowerCase();
 const results=term.length>=2?entries.filter(e=>`${e.title} ${e.description}`.toLowerCase().includes(term)).slice(0,8):[];
 return <details className="corporate-search" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();e.currentTarget.open=false;e.currentTarget.querySelector('summary')?.focus();}}}><summary className="cursor-pointer inline-flex gap-2 items-center min-h-11"><Search size={16} aria-hidden="true"/>Search</summary><div className="corporate-search-panel"><label htmlFor="company-search" className="block text-sm font-medium mb-2">Search services and guides</label><input id="company-search" type="search" maxLength={100} className="w-full border rounded-md p-3 bg-background text-foreground" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try copper or logistics"/><p role="status" className="text-xs text-muted-foreground my-3">{term.length<2?'Enter at least two characters.':results.length?`${results.length} matching pages`:'No matching pages. Try a material or service name.'}</p><ul className="space-y-2">{results.map(r=><li key={r.path}><Link to={r.path} className="block py-2 text-sm underline underline-offset-4" onClick={e=>{e.currentTarget.closest('details')?.removeAttribute('open');setQuery('');}}>{r.title}</Link></li>)}</ul><p className="text-xs text-muted-foreground mt-4">Searches public pages only. For current property availability, contact the team.</p></div></details>;
}
