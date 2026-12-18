import StaffEnquirySummary from './StaffEnquirySummary';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { workspaceClient, workspaceStorageOrigin, type Workspace, type WorkspaceMember, type ServiceRequest, type RequestAlert, type RequestHistory, type RequestQuote, type RequestAttachment } from '@/hooks/useWorkspaces';

const services = [
  ['CONTACT', 'Contact enquiries'], ['SCRAP_QUOTE', 'Scrap quotations'], ['PICKUP', 'Pickup requests'],
  ['BULK', 'Bulk industrial scrap'], ['LOGISTICS', 'Logistics'], ['PROPERTY', 'Property'], ['INTERNATIONAL', 'International'],
] as const;
const statuses = ['received', 'reviewing', 'quoted', 'scheduled', 'in_progress', 'completed', 'cancelled'] as const;
const selectClass = 'min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
const pageSize = 20;
const requestFields = 'id,workspace_id,reference,service,status,name,phone,email,details,assigned_to,follow_up_at,created_at,updated_at';
const label = (value: string) => value.replace(/_/g, ' ').replace(/^\w/, first => first.toUpperCase());
const serviceLabel = (value: string) => services.find(([key]) => key === value)?.[1] ?? label(value);
const memberLabel = (value: WorkspaceMember) => `${value.user_id.slice(0, 8)}… · ${value.role}`;
function dateLabel(value: string | null) {
  if (!value) return 'Not set';
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST' : 'Date unavailable';
}
export function followUpInput(value: string | null) {
  if (!value || !Number.isFinite(new Date(value).getTime())) return '';
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(value));
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
}
export function followUpIso(value: string): string | null | undefined {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return undefined;
  const date = new Date(value + '+05:30');
  return Number.isFinite(date.getTime()) && followUpInput(date.toISOString()) === value ? date.toISOString() : undefined;
}
function quoteAmount(quote: RequestQuote) {
  try { return new Intl.NumberFormat('en-IN', { style: 'currency', currency: quote.currency }).format(quote.amount); }
  catch { return `${quote.currency} ${quote.amount}`; }
}

export default function ServiceRequestDashboard({ workspace, pickupsOnly = false }: { workspace: Workspace | null; pickupsOnly?: boolean }) {
  if (!workspace) return <Card><CardHeader><CardTitle>Service requests</CardTitle></CardHeader><CardContent><p className="text-sm text-muted-foreground">Select a workspace you belong to before reviewing requests.</p></CardContent></Card>;
  // A workspace change destroys all request, editor and alert state immediately.
  return <WorkspaceQueue key={workspace.id + String(pickupsOnly)} workspace={workspace} pickupsOnly={pickupsOnly} />;
}

function WorkspaceQueue({ workspace, pickupsOnly }: { workspace: Workspace; pickupsOnly: boolean }) {
  const queueGeneration = useRef(0);
  const auxiliaryGeneration = useRef(0);
  const mounted = useRef(true);
  const [rows, setRows] = useState<ServiceRequest[]>([]);
  const [members, setMembers] = useState<WorkspaceMember[]>([]);
  const [alerts, setAlerts] = useState<RequestAlert[]>([]);
  const [alertFilter, setAlertFilter] = useState('all');
  const [service, setService] = useState(pickupsOnly ? 'PICKUP' : 'all');
  const [status, setStatus] = useState('all');
  const [assignment, setAssignment] = useState('all');
  const [searchDraft, setSearchDraft] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(true);
  const [membersReady, setMembersReady] = useState(false);
  const [error, setError] = useState('');
  const [membersError, setMembersError] = useState('');
  const [alertsError, setAlertsError] = useState('');
  const [acknowledging, setAcknowledging] = useState('');
  const [alertNotice, setAlertNotice] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; queueGeneration.current += 1; auxiliaryGeneration.current += 1; };
  }, []);

  const loadRows = useCallback(async (background = false) => {
    const current = ++queueGeneration.current;
    if (!background) { setBusy(true); setError(''); }
    try {
      let query = workspaceClient.from('service_requests').select(requestFields, { count: 'exact' }).eq('workspace_id', workspace.id).order('created_at', { ascending: false }).order('id', { ascending: false }).range(page * pageSize, (page + 1) * pageSize - 1);
      if (service !== 'all') query = query.eq('service', service);
      if (status !== 'all') query = query.eq('status', status);
      if (assignment === 'unassigned') query = query.is('assigned_to', null);
      else if (assignment !== 'all') query = query.eq('assigned_to', assignment);
      const term = search.trim().replace(/[^\p{L}\p{N} @+._-]/gu, '').slice(0, 100);
      if (term) query = query.or(`reference.ilike.%${term}%,name.ilike.%${term}%,phone.ilike.%${term}%,email.ilike.%${term}%`);
      const result = await query;
      if (!mounted.current || current !== queueGeneration.current) return;
      if (result.error) throw result.error;
      setError(''); setRows(result.data ?? []); setCount(result.count ?? 0);
    } catch {
      if (mounted.current && current === queueGeneration.current) {
        if (!background) { setRows([]); setCount(0); }
        setError('Requests could not be loaded. Refresh and check your workspace access.');
      }
    } finally { if (mounted.current && current === queueGeneration.current) setBusy(false); }
  }, [assignment, page, search, service, status, workspace.id]);

  const loadAuxiliary = useCallback(async () => {
    const current = ++auxiliaryGeneration.current;
    setMembersReady(false); setMembersError(''); setAlertsError('');
    let alertQuery = workspaceClient.from('alert_jobs').select('id,workspace_id,request_id,state,attempts,last_error,next_attempt_at,acknowledged_at,created_at').eq('workspace_id', workspace.id).order('created_at', { ascending: false }).limit(20);
    if (alertFilter === 'needs_attention') alertQuery = alertQuery.in('state', ['retry', 'dead']);
    if (alertFilter === 'unacknowledged') alertQuery = alertQuery.in('state', ['pending', 'processing', 'delivered', 'retry', 'dead']);
    if (alertFilter === 'acknowledged') alertQuery = alertQuery.eq('state', 'acknowledged');
    const results = await Promise.allSettled([
      workspaceClient.from('workspace_memberships').select('workspace_id,user_id,role').eq('workspace_id', workspace.id).order('user_id'),
      alertQuery,
    ]);
    if (!mounted.current || current !== auxiliaryGeneration.current) return;
    const team = results[0];
    if (team.status === 'fulfilled' && !team.value.error) {
      setMembers(team.value.data ?? []); setMembersReady(true);
    } else { setMembers([]); setMembersError('The team list could not be verified. Editing is paused until it loads.'); }
    const jobs = results[1];
    if (jobs.status === 'fulfilled' && !jobs.value.error) setAlerts(jobs.value.data ?? []);
    else { setAlerts([]); setAlertsError('Staff alert jobs could not be loaded.'); }
  }, [alertFilter, workspace.id]);

  useEffect(() => { void loadRows(); }, [loadRows]);
  useEffect(() => { void loadAuxiliary(); }, [loadAuxiliary]);
  useEffect(() => {
    if (!pickupsOnly || busy || page !== 0) return;
    let running = false;
    const check = async () => {
      if (running || document.hidden || !mounted.current) return;
      running = true;
      try { await loadRows(true); } finally { running = false; }
    };
    const timer = window.setInterval(check, 30000);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [pickupsOnly, busy, page, loadRows]);
  const refresh = () => { void loadRows(); void loadAuxiliary(); };

  async function acknowledge(job: RequestAlert) {
    setAcknowledging(job.id); setAlertsError(''); setAlertNotice('');
    try {
      const result = await workspaceClient.rpc('staff_ack_alert', { p_workspace: workspace.id, p_job: job.id });
      if (result.error) throw result.error;
      if (!mounted.current) return;
      setAlertNotice('Staff acknowledgement saved.');
      await loadAuxiliary();
    } catch { if (mounted.current) setAlertsError('Acknowledgement was not confirmed. Refresh before trying again.'); }
    finally { if (mounted.current) setAcknowledging(''); }
  }

  return <Card><CardHeader className="p-4 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><CardTitle>{pickupsOnly ? 'Website pickup requests' : 'All service requests'}</CardTitle><p className="mt-2 text-sm text-muted-foreground">{workspace.name} · {label(workspace.role)} workspace access</p></div><Button variant="outline" onClick={refresh} disabled={busy || !!acknowledging} className="min-h-11"><RefreshCw className="mr-2 h-4 w-4" aria-hidden />Refresh queue</Button></div></CardHeader><CardContent className="space-y-6 p-4 pt-0 sm:p-6 sm:pt-0">
    <div className="grid gap-4 sm:grid-cols-3"><div><Label htmlFor="request-service-filter">Service</Label><select id="request-service-filter" disabled={pickupsOnly} className={selectClass} value={service} onChange={event => { setService(event.target.value); setPage(0); }}><option value="all">All services</option>{services.map(([value, name]) => <option key={value} value={value}>{name}</option>)}</select></div><div><Label htmlFor="request-status-filter">Status</Label><select id="request-status-filter" className={selectClass} value={status} onChange={event => { setStatus(event.target.value); setPage(0); }}><option value="all">All statuses</option>{statuses.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></div><div><Label htmlFor="request-assignment-filter">Assigned to</Label><select id="request-assignment-filter" className={selectClass} value={assignment} onChange={event => { setAssignment(event.target.value); setPage(0); }}><option value="all">Anyone</option><option value="unassigned">Unassigned</option>{members.map(member => <option key={member.user_id} value={member.user_id}>{memberLabel(member)}</option>)}</select></div></div>
    <form className="flex flex-col items-end gap-3 sm:flex-row" onSubmit={event => { event.preventDefault(); setSearch(searchDraft); setPage(0); }}><div className="w-full"><Label htmlFor="request-search">Reference, customer, phone or email</Label><Input id="request-search" className="min-h-11" value={searchDraft} maxLength={100} onChange={event => setSearchDraft(event.target.value)} /></div><Button variant="outline" type="submit" className="min-h-11 w-full sm:w-auto">Search requests</Button></form>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{membersError && <p role="alert" className="text-sm text-destructive">{membersError}</p>}
    <p role="status" className="text-sm text-muted-foreground">{busy ? 'Loading requests…' : error ? 'Requests unavailable' : `${count} requests match these filters. Showing ${rows.length} on this page.`}</p>
    {!busy && !error && rows.length === 0 && <p className="rounded-lg border border-dashed p-6 text-sm">No requests match these filters.</p>}
    <div className="space-y-4" aria-busy={busy}>{rows.map(row => <article key={row.id} className="min-w-0 rounded-xl border p-4 sm:p-5" aria-labelledby={`request-${row.id}`}>
      <div className="flex flex-wrap justify-between gap-3"><div><h3 id={`request-${row.id}`} className="break-words font-semibold">{row.reference}</h3><p className="mt-1 text-xs text-muted-foreground">{serviceLabel(row.service)} · Received {dateLabel(row.created_at)}</p></div><span className="self-start rounded-full bg-secondary px-3 py-1 text-xs font-semibold">{label(row.status)}</span></div>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 break-all text-sm"><span className="font-medium">{row.name}</span><a className="underline underline-offset-4" href={`tel:${row.phone.replace(/[^+\d]/g, '')}`}>{row.phone}</a>{row.email && <a className="underline underline-offset-4" href={`mailto:${row.email}`}>{row.email}</a>}</p>
      <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2"><div><dt className="text-muted-foreground">Assigned staff</dt><dd className="mt-1">{row.assigned_to ? members.find(member => member.user_id === row.assigned_to) ? memberLabel(members.find(member => member.user_id === row.assigned_to)!) : `Member ${row.assigned_to.slice(0, 8)}…` : 'Unassigned'}</dd></div><div><dt className="text-muted-foreground">Follow-up</dt><dd className={`mt-1 ${row.follow_up_at && Date.parse(row.follow_up_at) < Date.now() && !['completed', 'cancelled'].includes(row.status) ? 'font-semibold text-destructive' : ''}`}>{dateLabel(row.follow_up_at)}</dd></div></dl>
      <RequestEditor row={row} workspace={workspace} members={members} membersReady={membersReady && !busy} onUpdated={loadRows} />
    </article>)}</div>
    <div className="flex flex-wrap items-center justify-between gap-3"><Button variant="outline" className="min-h-11" disabled={page === 0 || busy} onClick={() => setPage(value => value - 1)}>Previous page</Button><span className="text-sm">Page {page + 1}</span><Button variant="outline" className="min-h-11" disabled={busy || (page + 1) * pageSize >= count} onClick={() => setPage(value => value + 1)}>Next page</Button></div>
    <section className="space-y-4 border-t pt-6" aria-labelledby="staff-alert-jobs"><h3 id="staff-alert-jobs" className="font-semibold">Staff alert delivery</h3><p className="text-sm text-muted-foreground">Latest 20 jobs matching this filter in this workspace. Provider accepted means the notification provider accepted an attempt; it does not prove a phone displayed it. Acknowledge an alert after your team has reviewed the request.</p><div className="max-w-sm"><Label htmlFor="staff-alert-filter">Alert status</Label><select id="staff-alert-filter" className={selectClass} value={alertFilter} onChange={event => setAlertFilter(event.target.value)}><option value="all">All alert jobs</option><option value="needs_attention">Retries and failed delivery</option><option value="unacknowledged">Not acknowledged</option><option value="acknowledged">Acknowledged</option></select></div>
      {alertsError && <p role="alert" className="text-sm text-destructive">{alertsError}</p>}{alertNotice && <p role="status" className="text-sm">{alertNotice}</p>}
      {!alertsError && alerts.length === 0 && <p className="text-sm text-muted-foreground">No alert jobs to display.</p>}
      <ul className="space-y-3">{alerts.map(job => <li key={job.id} className="rounded-lg border p-4 text-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><p className="flex items-center gap-2 font-medium">{job.state === 'acknowledged' ? <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0" /> : <AlertCircle aria-hidden className="h-4 w-4 shrink-0" />}{job.state === 'delivered' ? 'Provider accepted' : job.state === 'dead' ? 'Delivery attempts exhausted' : label(job.state)}</p><p className="mt-1 break-all text-xs text-muted-foreground">{rows.find(row => row.id === job.request_id)?.reference ?? `Request ${job.request_id}`} · {job.attempts} attempts</p></div>{job.state !== 'acknowledged' && <Button variant="outline" className="min-h-11" disabled={!!acknowledging} onClick={() => void acknowledge(job)}>Acknowledge alert<span className="sr-only"> {job.id}</span></Button>}</div>{job.last_error && <p className="mt-3 break-words text-xs text-destructive">Last attempt: {job.last_error.slice(0, 300)}</p>}{job.state === 'acknowledged' ? <p className="mt-2 text-xs text-muted-foreground">Acknowledged {dateLabel(job.acknowledged_at)}</p> : job.next_attempt_at && <p className="mt-2 text-xs text-muted-foreground">Next scheduled check: {dateLabel(job.next_attempt_at)}</p>}</li>)}</ul>
    </section>
  </CardContent></Card>;
}

function RequestEditor({ row, workspace, members, membersReady, onUpdated }: { row: ServiceRequest; workspace: Workspace; members: WorkspaceMember[]; membersReady: boolean; onUpdated: () => Promise<void> }) {
  const mounted = useRef(true);
  const recordGeneration = useRef(0);
  const [status, setStatus] = useState(row.status);
  const [assigned, setAssigned] = useState(row.assigned_to ?? '');
  const [followUp, setFollowUp] = useState(followUpInput(row.follow_up_at));
  const [publicMessage, setPublicMessage] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [quoteText, setQuoteText] = useState('');
  const [history, setHistory] = useState<RequestHistory[]>([]);
  const [quotes, setQuotes] = useState<RequestQuote[]>([]);
  const [attachments, setAttachments] = useState<RequestAttachment[]>([]);
  const [attachmentLinks, setAttachmentLinks] = useState<Record<string, { url: string; expiresAt: number }>>({});
  const [attachmentError, setAttachmentError] = useState('');
  const [linkBusy, setLinkBusy] = useState('');
  const [recordsLoading, setRecordsLoading] = useState(false);
  const [recordsLoaded, setRecordsLoaded] = useState(false);
  const [recordsError, setRecordsError] = useState('');
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const field = (name: string) => `${name}-${row.id}`;

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; recordGeneration.current += 1; }; }, []);
  useEffect(() => { setStatus(row.status); setAssigned(row.assigned_to ?? ''); setFollowUp(followUpInput(row.follow_up_at)); }, [row.assigned_to, row.follow_up_at, row.status]);
  useEffect(() => {
    const expiries = Object.values(attachmentLinks).map(item => item.expiresAt);
    if (expiries.length === 0) return;
    const timer = window.setTimeout(() => setAttachmentLinks(previous => Object.fromEntries(Object.entries(previous).filter(([, value]) => value.expiresAt > Date.now()))), Math.max(0, Math.min(...expiries) - Date.now()));
    return () => window.clearTimeout(timer);
  }, [attachmentLinks]);
  const loadRecords = useCallback(async () => {
    const current = ++recordGeneration.current;
    setRecordsLoading(true); setRecordsError(''); setAttachmentError(''); setAttachmentLinks({});
    const results = await Promise.allSettled([
      workspaceClient.from('request_history').select('id,workspace_id,request_id,event,public_message,internal_note,created_at').eq('workspace_id', workspace.id).eq('request_id', row.id).order('created_at', { ascending: false }).limit(50),
      workspaceClient.from('request_quotes').select('id,workspace_id,request_id,revision,amount,currency,text,status,created_at').eq('workspace_id', workspace.id).eq('request_id', row.id).order('revision', { ascending: false }).limit(20),
      workspaceClient.from('request_attachments').select('id,workspace_id,request_id,file_name,kind,object_path,status,created_at').eq('workspace_id', workspace.id).eq('request_id', row.id).order('created_at', { ascending: false }).limit(6),
    ]);
    if (!mounted.current || current !== recordGeneration.current) return;
    const events = results[0], revisions = results[1];
    if (events.status === 'fulfilled' && !events.value.error && revisions.status === 'fulfilled' && !revisions.value.error) {
      setHistory(events.value.data ?? []); setQuotes(revisions.value.data ?? []); setRecordsLoaded(true);
    } else { setHistory([]); setQuotes([]); setRecordsLoaded(false); setRecordsError('History and quotation revisions could not be loaded. Try again.'); }
    const uploads = results[2];
    if (uploads.status === 'fulfilled' && !uploads.value.error) setAttachments(uploads.value.data ?? []);
    else { setAttachments([]); setAttachmentError('Private attachment records could not be loaded. Refresh history to try again.'); }
    setRecordsLoading(false);
  }, [row.id, workspace.id]);

  async function prepareAttachment(attachment: RequestAttachment) {
    setAttachmentError('');
    const parts = attachment.object_path.split('/');
    if (attachment.status !== 'uploaded' || attachment.workspace_id !== workspace.id || attachment.request_id !== row.id
      || parts.length !== 3 || parts[0] !== workspace.id || parts[1] !== row.id || parts.some(part => !part || part === '.' || part === '..')) {
      setAttachmentError('This file is not available for this request. Refresh history to check its upload status.'); return;
    }
    const current = recordGeneration.current;
    setLinkBusy(attachment.id);
    try {
      const result = await workspaceClient.storage.from('request-files').createSignedUrl(attachment.object_path, 60);
      if (result.error || !result.data?.signedUrl) throw result.error ?? new Error('unconfirmed');
      const url = new URL(result.data.signedUrl);
      if (url.origin !== workspaceStorageOrigin || !url.pathname.startsWith('/storage/v1/object/sign/request-files/') || !['https:', 'http:'].includes(url.protocol)) throw new Error('unconfirmed');
      if (mounted.current && current === recordGeneration.current) setAttachmentLinks(previous => ({ ...previous, [attachment.id]: { url: url.href, expiresAt: Date.now() + 60_000 } }));
    } catch { if (mounted.current && current === recordGeneration.current) setAttachmentError('A secure file link could not be prepared. Refresh history and check your workspace access.'); }
    finally { if (mounted.current) setLinkBusy(''); }
  }

  async function update(event: FormEvent) {
    event.preventDefault(); setError(''); setNotice('');
    if (!membersReady || saving || row.workspace_id !== workspace.id) return;
    const followup = followUpIso(followUp);
    if (!statuses.some(value => value === status) || followup === undefined || (assigned && !members.some(member => member.workspace_id === workspace.id && member.user_id === assigned))) {
      setError('Choose a valid status, current workspace member and follow-up time.'); return;
    }
    setSaving('update');
    try {
      const result = await workspaceClient.rpc('staff_update_request', { p_workspace: workspace.id, p_request: row.id, p_status: status, p_assigned: assigned || null, p_followup: followup, p_public_message: publicMessage.trim(), p_internal_note: internalNote.trim() });
      if (result.error) throw result.error;
      if (!mounted.current) return;
      setPublicMessage(''); setInternalNote(''); setNotice('Request update confirmed.');
      await Promise.all([onUpdated(), loadRecords()]);
    } catch { if (mounted.current) setError('The update was not confirmed. Refresh the request before retrying.'); }
    finally { if (mounted.current) setSaving(''); }
  }

  async function issueQuote(event: FormEvent) {
    event.preventDefault(); setError(''); setNotice('');
    if (!membersReady || saving || row.workspace_id !== workspace.id) return;
    const numeric = Number(amount);
    if (!/^\d{1,12}(\.\d{1,2})?$/.test(amount) || !Number.isFinite(numeric) || numeric < 0 || !/^[A-Z]{3}$/.test(currency) || quoteText.trim().length < 1 || quoteText.trim().length > 4000) {
      setError('Enter a non-negative amount with up to two decimal places, a three-letter currency and quotation terms of up to 4,000 characters.'); return;
    }
    setSaving('quote');
    try {
      const result = await workspaceClient.rpc('staff_issue_quote', { p_workspace: workspace.id, p_request: row.id, p_amount: numeric, p_currency: currency, p_text: quoteText.trim() });
      if (result.error || typeof result.data !== 'number' || !Number.isInteger(result.data) || result.data < 1) throw result.error ?? new Error('Missing revision');
      if (!mounted.current) return;
      setAmount(''); setQuoteText(''); setNotice(`Quotation revision ${result.data} issued. It is available in private customer tracking.`);
      await Promise.all([onUpdated(), loadRecords()]);
    } catch { if (mounted.current) setError('Quotation issuance was not confirmed. Refresh the revisions before retrying to avoid issuing a duplicate.'); }
    finally { if (mounted.current) setSaving(''); }
  }

  return <details className="mt-4 border-t pt-2" onToggle={event => { if (event.currentTarget.open && !recordsLoaded && !recordsLoading) void loadRecords(); }}><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Review request, assignment and quotations</summary>
    <div className="space-y-6 pt-3">
      <StaffEnquirySummary key={`${row.id}-${row.updated_at}`} workspaceId={workspace.id} requestId={row.id} />
      <section aria-labelledby={field('details-heading')}><h4 id={field('details-heading')} className="mb-3 font-semibold">Request details</h4><dl className="grid gap-4 text-sm sm:grid-cols-2">{row.details && typeof row.details === 'object' && !Array.isArray(row.details) ? Object.entries(row.details).map(([key, value]) => <div className="min-w-0" key={key}><dt className="text-xs text-muted-foreground">{label(key)}</dt><dd className="mt-1 whitespace-pre-wrap break-words">{typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value ?? '—')}</dd></div>) : <div><dt className="sr-only">Submitted details</dt><dd className="whitespace-pre-wrap break-words">{String(row.details ?? 'No additional details.')}</dd></div>}</dl></section>
      <section className="space-y-3 border-t pt-5" aria-labelledby={field('attachments-heading')}><h4 id={field('attachments-heading')} className="font-semibold">Private attachments</h4><p className="text-xs text-muted-foreground">Files stay in private storage. Prepare a temporary link only when you need to review a file; each link expires after one minute.</p>{attachmentError && <p role="alert" className="text-sm text-destructive">{attachmentError}</p>}{!recordsLoading && !attachmentError && attachments.length === 0 && <p className="text-sm text-muted-foreground">No attachments recorded.</p>}<ul className="space-y-3">{attachments.map(attachment => <li key={attachment.id} className="rounded-lg border p-3"><p className="break-all text-sm font-medium">{attachment.file_name}</p><p className="mt-1 text-xs text-muted-foreground">{label(attachment.kind)} · {attachment.status === 'uploaded' ? 'Upload confirmed' : 'Upload awaiting confirmation'} · {dateLabel(attachment.created_at)}</p>{attachment.status === 'uploaded' && <div className="mt-3 flex flex-wrap items-center gap-3"><Button type="button" variant="outline" className="min-h-11 h-auto whitespace-normal" disabled={!!linkBusy || recordsLoading} onClick={() => void prepareAttachment(attachment)}>{linkBusy === attachment.id ? 'Preparing secure link…' : 'Prepare secure file link'}<span className="sr-only">: {attachment.file_name}</span></Button>{attachmentLinks[attachment.id] && <a href={attachmentLinks[attachment.id].url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="inline-flex min-h-11 items-center rounded-md border px-4 py-2 text-sm font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Open private file<span className="sr-only">: {attachment.file_name}</span></a>}</div>}</li>)}</ul></section>
      <form onSubmit={event => void update(event)} className="space-y-4"><fieldset disabled={!membersReady || !!saving} className="min-w-0 space-y-4"><legend className="mb-3 font-semibold">Update request</legend><div className="grid gap-4 sm:grid-cols-3"><div><Label htmlFor={field('status')}>Request status</Label><select id={field('status')} value={status} onChange={event => setStatus(event.target.value)} className={selectClass}>{statuses.map(value => <option key={value} value={value}>{label(value)}</option>)}</select></div><div><Label htmlFor={field('assignment')}>Assign staff</Label><select id={field('assignment')} value={assigned} onChange={event => setAssigned(event.target.value)} className={selectClass}><option value="">Unassigned</option>{assigned && !members.some(member => member.user_id === assigned) && <option value={assigned}>Previous member · choose a current member</option>}{members.map(member => <option key={member.user_id} value={member.user_id}>{memberLabel(member)}</option>)}</select></div><div><Label htmlFor={field('followup')}>Follow-up (India time)</Label><Input className="min-h-11" id={field('followup')} type="datetime-local" value={followUp} onChange={event => setFollowUp(event.target.value)} /></div></div><div><Label htmlFor={field('public-message')}>Customer update</Label><Textarea id={field('public-message')} value={publicMessage} maxLength={2000} onChange={event => setPublicMessage(event.target.value)} aria-describedby={field('public-help')} /><p id={field('public-help')} className="mt-1 text-xs text-muted-foreground">This message is visible in private customer tracking.</p></div><div><Label htmlFor={field('internal-note')}>Internal staff note</Label><Textarea id={field('internal-note')} value={internalNote} maxLength={2000} onChange={event => setInternalNote(event.target.value)} aria-describedby={field('internal-help')} /><p id={field('internal-help')} className="mt-1 text-xs text-muted-foreground">For workspace staff only. Keep customer-facing information in the update above.</p></div><Button type="submit" className="min-h-11">{saving === 'update' ? 'Saving update…' : 'Save request update'}</Button></fieldset></form>
      <form onSubmit={event => void issueQuote(event)} className="space-y-4 border-t pt-5"><fieldset disabled={!membersReady || !!saving} className="min-w-0 space-y-4"><legend className="mb-3 font-semibold">Issue a quotation revision</legend><p className="text-xs text-muted-foreground">Issuing creates a new customer-visible revision. Earlier revisions remain in the history; a quotation is separate from an indicative calculator estimate.</p><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor={field('quote-amount')}>Quotation amount</Label><Input id={field('quote-amount')} inputMode="decimal" value={amount} maxLength={15} onChange={event => setAmount(event.target.value)} placeholder="0.00" /></div><div><Label htmlFor={field('quote-currency')}>Currency</Label><Input id={field('quote-currency')} value={currency} maxLength={3} onChange={event => setCurrency(event.target.value.toUpperCase())} autoCapitalize="characters" /></div></div><div><Label htmlFor={field('quote-text')}>Customer quotation and terms</Label><Textarea id={field('quote-text')} value={quoteText} onChange={event => setQuoteText(event.target.value)} maxLength={4000} /></div><Button type="submit" className="min-h-11">{saving === 'quote' ? 'Issuing quotation…' : 'Issue quotation revision'}</Button></fieldset></form>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{notice && <p role="status" className="text-sm">{notice}</p>}
      <section className="space-y-4 border-t pt-5" aria-labelledby={field('history-heading')}><div className="flex flex-wrap items-center justify-between gap-3"><h4 id={field('history-heading')} className="font-semibold">Quotation revisions and activity</h4><Button type="button" variant="outline" className="min-h-11" disabled={recordsLoading || !!saving} onClick={() => void loadRecords()}>Refresh history</Button></div>{recordsLoading && <p role="status" className="text-sm">Loading history…</p>}{recordsError && <p role="alert" className="text-sm text-destructive">{recordsError}</p>}{recordsLoaded && <><h5 className="text-sm font-medium">Latest 20 quotation revisions</h5>{quotes.length === 0 ? <p className="text-sm text-muted-foreground">No quotation revisions recorded.</p> : <ol className="space-y-3">{quotes.map(quote => <li className="rounded-lg border p-4 text-sm" key={quote.id}><p className="font-semibold">Revision {quote.revision} · {quoteAmount(quote)} · {label(quote.status)}</p><p className="mt-1 text-xs text-muted-foreground">{dateLabel(quote.created_at)}</p><p className="mt-3 whitespace-pre-wrap break-words">{quote.text}</p></li>)}</ol>}<h5 className="text-sm font-medium">Latest 50 activity events</h5>{history.length === 0 ? <p className="text-sm text-muted-foreground">No activity events recorded.</p> : <ol className="space-y-3">{history.map(item => <li key={item.id} className="border-l-2 border-border pl-4 text-sm"><p className="font-medium">{label(item.event)}</p><p className="mt-1 text-xs text-muted-foreground">{dateLabel(item.created_at)}</p>{item.public_message && <p className="mt-2 whitespace-pre-wrap break-words"><span className="font-medium">Customer update: </span>{item.public_message}</p>}{item.internal_note && <p className="mt-2 whitespace-pre-wrap break-words text-muted-foreground"><span className="font-medium">Internal note: </span>{item.internal_note}</p>}</li>)}</ol>}</>}</section>
    </div>
  </details>;
}

