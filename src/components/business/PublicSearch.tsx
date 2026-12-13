import { Localized } from '../../lib/siteLanguage';
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { discoveryShortcuts, searchCategories, searchPublicPages } from '@/lib/publicDiscovery';

export default function PublicSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const returnFocus = useRef<HTMLElement | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const results = searchPublicPages(query);
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!event.defaultPrevented && !event.repeat && !event.isComposing && !event.altKey && !event.shiftKey
        && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!open) returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setOpen(!open);
        if (open) setQuery('');
      }
    };
    // Capture before cmdk's own Ctrl+K navigation, so the advertised shortcut toggles consistently.
    document.addEventListener('keydown', shortcut, true);
    return () => document.removeEventListener('keydown', shortcut, true);
  }, [open]);
  useEffect(() => { setOpen(false); setQuery(''); }, [pathname, hash]);
  const go = (path: string) => { setOpen(false); setQuery(''); navigate(path); };
  const hasQuery = Boolean(query.trim());
  const showShortcuts = !hasQuery || results.length === 0;
  return <Localized>{<Dialog open={open} onOpenChange={value => { setOpen(value); if (!value) setQuery(''); }}>
    <DialogTrigger asChild><Button ref={trigger} variant="ghost" className="public-search-trigger" aria-label="Search services and guides" aria-keyshortcuts="Control+K Meta+K" onClick={event => { returnFocus.current = event.currentTarget; }}><Search size={19} aria-hidden /><span className="hidden sm:inline">Search</span><kbd aria-hidden className="hidden xl:inline text-xs text-muted-foreground">Ctrl / ⌘ K</kbd></Button></DialogTrigger>
    <DialogContent className="public-command kn-public-dialog p-0 gap-0 max-w-xl" onOpenAutoFocus={event => { event.preventDefault(); input.current?.focus(); }} onCloseAutoFocus={event => { event.preventDefault(); (returnFocus.current?.isConnected ? returnFocus.current : trigger.current)?.focus(); }}>
      <div className="px-5 pt-6 pb-4"><DialogTitle>Discover KN TRADERS</DialogTitle><DialogDescription className="mt-2">Services, material guides and your next step.</DialogDescription></div>
      <Command label="Search services and guides" shouldFilter={false} loop><CommandInput ref={input} aria-label="Search services and guides" placeholder="Search copper, freight, property…" maxLength={100} value={query} onValueChange={setQuery} />
        <p role="status" aria-live="polite" aria-atomic="true" className="px-5 py-3 text-xs text-muted-foreground">{hasQuery ? results.length ? `${results.length} matching ${results.length === 1 ? 'page' : 'pages'}` : 'No matching pages. Try a material or service name, or choose a next step below.' : 'Choose a next step or search our public services and guides.'}</p>
        <CommandList className="max-h-[55dvh] p-2" label="Public search results">
          {!showShortcuts && searchCategories.map(category => {
            const pages = results.filter(result => result.category === category);
            return pages.length > 0 && <CommandGroup key={category} heading={category}>{pages.map(result => <CommandItem key={result.path} value={result.path} onSelect={() => go(result.path)} className="min-h-14 gap-3 cursor-pointer"><div className="min-w-0"><span className="block font-medium">{result.title}</span><span className="block text-xs text-muted-foreground mt-1 line-clamp-2">{result.description}</span></div><ArrowUpRight aria-hidden size={16} className="ml-auto shrink-0" /></CommandItem>)}</CommandGroup>;
          })}
          {showShortcuts && <CommandGroup heading={hasQuery ? 'Try a next step' : 'Start here'}>{discoveryShortcuts.map(shortcut => <CommandItem key={shortcut.path} value={shortcut.path} onSelect={() => go(shortcut.path)} className="min-h-12 cursor-pointer justify-between">{shortcut.label}<ArrowUpRight aria-hidden size={17} /></CommandItem>)}</CommandGroup>}
        </CommandList>
      </Command><div className="px-5 py-4 border-t border-border text-xs text-muted-foreground">Public information only. Property availability requires team confirmation.</div>
    </DialogContent>
  </Dialog>}</Localized>;
}

