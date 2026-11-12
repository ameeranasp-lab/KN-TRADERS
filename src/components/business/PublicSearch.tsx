import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { discoveryShortcuts, searchPublicPages } from '@/lib/publicDiscovery';

export default function PublicSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const returnFocus = useRef<HTMLElement | null>(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const results = searchPublicPages(query);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setOpen(value => !value);
      }
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  useEffect(() => { setOpen(false); setQuery(''); }, [pathname]);
  const go = (path: string) => { setOpen(false); setQuery(''); navigate(path); };
  return <Dialog open={open} onOpenChange={value => { setOpen(value); if (!value) setQuery(''); }}>
    <DialogTrigger asChild><Button variant="ghost" className="public-search-trigger" aria-label="Search services and guides" onClick={event => { returnFocus.current = event.currentTarget; }}><Search size={19} aria-hidden /><span className="hidden sm:inline">Search</span><kbd className="hidden xl:inline text-xs text-muted-foreground">⌘ K</kbd></Button></DialogTrigger>
    <DialogContent className="public-command p-0 gap-0 max-w-xl" onCloseAutoFocus={event => { event.preventDefault(); if (returnFocus.current?.isConnected) returnFocus.current.focus(); }}>
      <div className="px-5 pt-6 pb-4"><DialogTitle>Discover KN TRADERS</DialogTitle><DialogDescription className="mt-2">Services, material guides and your next step.</DialogDescription></div>
      <Command shouldFilter={false}><CommandInput aria-label="Search services and guides" placeholder="Search copper, freight, property…" maxLength={100} value={query} onValueChange={setQuery} />
        <CommandList className="max-h-[55dvh] p-2" aria-label="Public search results">
          {query.trim() ? <><p role="status" className="px-3 py-3 text-xs text-muted-foreground">{results.length ? `${results.length} matching pages` : 'No matching pages. Try a material or service name.'}</p><CommandGroup heading="Public pages">{results.map(result => <CommandItem key={result.path} value={result.path} onSelect={() => go(result.path)} className="min-h-14 gap-3 cursor-pointer"><div className="min-w-0"><span className="block font-medium">{result.title}</span><span className="block text-xs text-muted-foreground mt-1 line-clamp-2">{result.description}</span></div><ArrowUpRight size={16} className="ml-auto shrink-0" /></CommandItem>)}</CommandGroup></> : <CommandGroup heading="Start here">{discoveryShortcuts.map(shortcut => <CommandItem key={shortcut.path} value={shortcut.path} onSelect={() => go(shortcut.path)} className="min-h-12 cursor-pointer justify-between">{shortcut.label}<ArrowUpRight size={17} /></CommandItem>)}</CommandGroup>}
        </CommandList>
      </Command><div className="px-5 py-4 border-t border-border text-xs text-muted-foreground">Public information only. Property availability requires team confirmation.</div>
    </DialogContent>
  </Dialog>;
}
