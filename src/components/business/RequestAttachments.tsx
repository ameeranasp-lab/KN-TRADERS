import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react';
import { CheckCircle2, FileUp, LockKeyhole, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { validTrackingAccess, type RequestLanguage } from '@/lib/serviceRequests';
import { useFeature } from '@/hooks/useSiteSettings';

const copy = {
  en: {
    title: 'Add photos or an inventory', inventoryTitle: 'Add an inventory', intro: 'Optional attachments for this saved request. You can continue without uploading files.',
    privacy: 'Files are private and accessible to the request team. Upload only files you are entitled to share; avoid identity documents and unnecessary personal information.',
    photos: 'Material photos', photoHelp: 'Up to 5 JPEG, PNG or WebP photos. Maximum 5 MB per file.',
    inventory: 'Inventory document', inventoryHelp: 'One PDF or CSV inventory. Maximum 5 MB.',
    selected: 'Selected files', ready: 'Ready to upload', uploading: 'Uploading…', uploaded: 'Upload confirmed', failed: 'Upload not confirmed',
    upload: 'Upload selected files', retry: 'Retry this file', remove: 'Remove selected file',
    fileType: 'Choose JPEG, PNG or WebP photos, or a PDF/CSV inventory.', fileSize: 'Each file must contain data and be no larger than 5 MB.',
    inventoryFileType: 'Choose a PDF or CSV inventory.', inventoryLimit: 'You can attach one inventory to this request.',
    limit: 'You can attach up to 5 photos and one inventory to this request.', duplicate: 'This file is already selected.',
    browser: 'Secure file selection is unavailable. Use a current browser over HTTPS.',
    unavailable: 'A valid saved receipt is required before attaching files.',
    unconfirmed: 'We could not confirm this upload. Keep the selected file and retry; the same upload key will be reused.',
    progress: '{done} of {total} selected files have confirmed uploads.',
  },
  hi: {
    title: 'फ़ोटो या सामग्री की सूची जोड़ें', inventoryTitle: 'सामग्री की सूची जोड़ें', intro: 'इस सहेजे गए अनुरोध के साथ फ़ाइलें जोड़ना वैकल्पिक है। आप बिना फ़ाइलें भेजे आगे बढ़ सकते हैं।',
    privacy: 'फ़ाइलें निजी हैं और अनुरोध की समीक्षा करने वाली टीम ही इन्हें देख सकती है। केवल वे फ़ाइलें भेजें जिन्हें साझा करने का अधिकार आपके पास है। पहचान दस्तावेज़ और अनावश्यक निजी जानकारी न भेजें।',
    photos: 'सामग्री की फ़ोटो', photoHelp: 'अधिकतम 5 JPEG, PNG या WebP फ़ोटो। प्रत्येक फ़ाइल अधिकतम 5 MB।',
    inventory: 'सामग्री की सूची का दस्तावेज़', inventoryHelp: 'एक PDF या CSV सूची। अधिकतम 5 MB।',
    selected: 'चुनी गई फ़ाइलें', ready: 'अपलोड के लिए तैयार', uploading: 'अपलोड हो रहा है…', uploaded: 'अपलोड की पुष्टि हुई', failed: 'अपलोड की पुष्टि नहीं हुई',
    upload: 'चुनी गई फ़ाइलें अपलोड करें', retry: 'यह फ़ाइल फिर भेजें', remove: 'चुनी गई फ़ाइल हटाएँ',
    fileType: 'फ़ोटो के लिए JPEG, PNG या WebP और सूची के लिए PDF/CSV चुनें।', fileSize: 'प्रत्येक फ़ाइल खाली नहीं होनी चाहिए और 5 MB से बड़ी नहीं होनी चाहिए।',
    inventoryFileType: 'सामग्री की सूची के लिए PDF या CSV चुनें।', inventoryLimit: 'इस अनुरोध में सामग्री की एक सूची जोड़ सकते हैं।',
    limit: 'इस अनुरोध में अधिकतम 5 फ़ोटो और एक सामग्री सूची जोड़ सकते हैं।', duplicate: 'यह फ़ाइल पहले से चुनी गई है।',
    browser: 'सुरक्षित फ़ाइल चयन उपलब्ध नहीं है। HTTPS के साथ नया ब्राउज़र संस्करण उपयोग करें।',
    unavailable: 'फ़ाइलें जोड़ने से पहले सहेजे गए अनुरोध की मान्य प्राप्ति-पुष्टि आवश्यक है।',
    unconfirmed: 'इस अपलोड की पुष्टि नहीं हो सकी। चुनी हुई फ़ाइल बनाए रखें और फिर प्रयास करें; वही अपलोड कुंजी दोबारा उपयोग होगी।',
    progress: 'चुनी गई {total} फ़ाइलों में से {done} के अपलोड की पुष्टि हुई है।',
  },
  ml: {
    title: 'ഫോട്ടോകളോ വസ്തുക്കളുടെ പട്ടികയോ ചേർക്കുക', inventoryTitle: 'വസ്തുക്കളുടെ പട്ടിക ചേർക്കുക', intro: 'സൂക്ഷിച്ച ഈ അപേക്ഷയിലേക്ക് ഫയലുകൾ ചേർക്കുന്നത് നിർബന്ധമില്ല. ഫയലുകൾ അയയ്ക്കാതെയും തുടരാം.',
    privacy: 'ഫയലുകൾ സ്വകാര്യമാണ്; അപേക്ഷ പരിശോധിക്കുന്ന സംഘത്തിനാണ് പ്രവേശനം. പങ്കിടാൻ അവകാശമുള്ള ഫയലുകൾ മാത്രം അയയ്ക്കുക. തിരിച്ചറിയൽ രേഖകളും ആവശ്യമില്ലാത്ത വ്യക്തിവിവരങ്ങളും ഒഴിവാക്കുക.',
    photos: 'വസ്തുക്കളുടെ ഫോട്ടോകൾ', photoHelp: 'പരമാവധി 5 JPEG, PNG അല്ലെങ്കിൽ WebP ഫോട്ടോകൾ. ഓരോ ഫയലും പരമാവധി 5 MB.',
    inventory: 'വസ്തുക്കളുടെ പട്ടിക', inventoryHelp: 'ഒരു PDF അല്ലെങ്കിൽ CSV പട്ടിക. പരമാവധി 5 MB.',
    selected: 'തിരഞ്ഞെടുത്ത ഫയലുകൾ', ready: 'അപ്‌ലോഡിന് തയ്യാറാണ്', uploading: 'അപ്‌ലോഡ് ചെയ്യുന്നു…', uploaded: 'അപ്‌ലോഡ് സ്ഥിരീകരിച്ചു', failed: 'അപ്‌ലോഡ് സ്ഥിരീകരിച്ചിട്ടില്ല',
    upload: 'തിരഞ്ഞെടുത്ത ഫയലുകൾ അപ്‌ലോഡ് ചെയ്യുക', retry: 'ഈ ഫയൽ വീണ്ടും അയയ്ക്കുക', remove: 'തിരഞ്ഞെടുത്ത ഫയൽ നീക്കുക',
    fileType: 'ഫോട്ടോകൾക്ക് JPEG, PNG അല്ലെങ്കിൽ WebP; പട്ടികയ്ക്ക് PDF/CSV തിരഞ്ഞെടുക്കുക.', fileSize: 'ഓരോ ഫയലിലും വിവരങ്ങൾ ഉണ്ടായിരിക്കണം; വലുപ്പം 5 MB-യിൽ കൂടരുത്.',
    inventoryFileType: 'വസ്തുക്കളുടെ പട്ടികയ്ക്ക് PDF അല്ലെങ്കിൽ CSV തിരഞ്ഞെടുക്കുക.', inventoryLimit: 'ഈ അപേക്ഷയിൽ ഒരു വസ്തുപട്ടിക ചേർക്കാം.',
    limit: 'ഈ അപേക്ഷയിൽ പരമാവധി 5 ഫോട്ടോകളും ഒരു വസ്തുപട്ടികയും ചേർക്കാം.', duplicate: 'ഈ ഫയൽ നേരത്തെ തിരഞ്ഞെടുത്തതാണ്.',
    browser: 'സുരക്ഷിത ഫയൽ തിരഞ്ഞെടുക്കൽ ലഭ്യമല്ല. HTTPS വഴി ബ്രൗസറിന്റെ പുതിയ പതിപ്പ് ഉപയോഗിക്കുക.',
    unavailable: 'ഫയലുകൾ ചേർക്കുന്നതിന് സൂക്ഷിച്ച അപേക്ഷയുടെ സാധുവായ കൈപ്പറ്റ് പകർപ്പ് ആവശ്യമാണ്.',
    unconfirmed: 'ഈ അപ്‌ലോഡ് സ്ഥിരീകരിക്കാനായില്ല. തിരഞ്ഞെടുത്ത ഫയൽ നിലനിർത്തി വീണ്ടും ശ്രമിക്കുക; അതേ അപ്‌ലോഡ് താക്കോൽ വീണ്ടും ഉപയോഗിക്കും.',
    progress: 'തിരഞ്ഞെടുത്ത {total} ഫയലുകളിൽ {done} എണ്ണത്തിന്റെ അപ്‌ലോഡ് സ്ഥിരീകരിച്ചു.',
  },
} as const;
type ErrorKey = 'fileType' | 'fileSize' | 'limit' | 'duplicate' | 'browser' | 'unconfirmed';
type Attachment = { uploadId: string; file: File; kind: 'photo' | 'inventory'; state: 'ready' | 'uploading' | 'uploaded' | 'error'; confirmedName?: string; error?: ErrorKey };
const maxFileSize = 5 * 1024 * 1024;

function accepted(file: File, kind: Attachment['kind']) {
  if (kind === 'photo') return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && /\.(jpe?g|png|webp)$/i.test(file.name);
  return file.type === 'application/pdf' && /\.pdf$/i.test(file.name)
    || /\.csv$/i.test(file.name) && ['', 'text/csv', 'application/csv', 'application/vnd.ms-excel', 'text/plain'].includes(file.type);
}

export default function RequestAttachments({ reference, secret, language }: { reference: string; secret: string; language: RequestLanguage }) {
  return <AttachmentQueue key={reference} reference={reference} secret={secret} language={language} />;
}

function AttachmentQueue({ reference, secret, language }: { reference: string; secret: string; language: RequestLanguage }) {
  const text = copy[language];
  const id = useId();
  const generation = useRef(0);
  const uploading = useRef(false);
  const photosEnabled = useFeature('photoUpload');
  const photosAllowed = useRef(photosEnabled);
  photosAllowed.current = photosEnabled;
  const [files, setFiles] = useState<Attachment[]>([]);
  const selectedFiles = useRef(files);
  selectedFiles.current = files;
  const [error, setError] = useState<ErrorKey | ''>('');
  const [busy, setBusy] = useState(false);
  const permitted = validTrackingAccess(reference, secret);
  useEffect(() => { generation.current += 1; uploading.current = false; setFiles([]); setError(''); setBusy(false); return () => { generation.current += 1; }; }, [reference, secret]);
  useEffect(() => { if (!photosEnabled) { setFiles(previous => previous.filter(entry => entry.kind !== 'photo')); setError(''); } }, [photosEnabled]);

  function select(kind: Attachment['kind'], event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';
    setError('');
    if (busy || !permitted || selected.length === 0 || kind === 'photo' && !photosAllowed.current) return;
    if (!globalThis.crypto?.randomUUID) { setError('browser'); return; }
    if (files.filter(file => file.kind === kind).length + selected.length > (kind === 'photo' ? 5 : 1)) { setError('limit'); return; }
    if (selected.some(file => file.size === 0 || file.size > maxFileSize)) { setError('fileSize'); return; }
    if (selected.some(file => !accepted(file, kind))) { setError('fileType'); return; }
    const identities = new Set(files.map(entry => `${entry.kind}:${entry.file.name}:${entry.file.size}:${entry.file.lastModified}`));
    if (selected.some(file => {
      const identity = `${kind}:${file.name}:${file.size}:${file.lastModified}`;
      if (identities.has(identity)) return true;
      identities.add(identity); return false;
    })) { setError('duplicate'); return; }
    try {
      const additions = selected.map(file => ({ uploadId: crypto.randomUUID(), file, kind, state: 'ready' as const }));
      setFiles(previous => [...previous, ...additions]);
    }
    catch { setError('browser'); }
  }

  async function upload(entries: Attachment[]) {
    if (uploading.current || !permitted || entries.length === 0) return;
    uploading.current = true;
    const current = generation.current;
    setBusy(true); setError('');
    for (const entry of entries) {
      if (current !== generation.current) return;
      if (!selectedFiles.current.some(item => item.uploadId === entry.uploadId) || entry.kind === 'photo' && !photosAllowed.current) continue;
      setFiles(previous => previous.map(item => item.uploadId === entry.uploadId ? { ...item, state: 'uploading', error: undefined } : item));
      try {
        const body = new FormData();
        body.set('reference', reference); body.set('secret', secret); body.set('uploadId', entry.uploadId); body.set('kind', entry.kind); body.set('file', entry.file);
        const { data, error: failure } = await supabase.functions.invoke('service-request-attachment', { body, timeout: 30000 });
        if (current !== generation.current) return;
        if (failure || !data || typeof data !== 'object' || data.stored !== true || typeof data.attachmentId !== 'string'
          || !/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(data.attachmentId)
          || typeof data.fileName !== 'string' || data.fileName.length < 1 || data.fileName.length > 255) throw new Error('unconfirmed');
        setFiles(previous => previous.map(item => item.uploadId === entry.uploadId ? { ...item, state: 'uploaded', confirmedName: data.fileName } : item));
      } catch {
        if (current !== generation.current) return;
        setFiles(previous => previous.map(item => item.uploadId === entry.uploadId ? { ...item, state: 'error', error: 'unconfirmed' } : item));
        break;
      }
    }
    if (current === generation.current) { uploading.current = false; setBusy(false); }
  }

  const visibleFiles = photosEnabled ? files : files.filter(file => file.kind !== 'photo');
  const pending = visibleFiles.filter(file => file.state === 'ready');
  const confirmed = visibleFiles.filter(file => file.state === 'uploaded').length;
  const errorText = (key: ErrorKey) => !photosEnabled && key === 'fileType' ? text.inventoryFileType : !photosEnabled && key === 'limit' ? text.inventoryLimit : text[key];
  return <section lang={language} className="space-y-4 rounded-xl border p-4 sm:p-5" aria-labelledby={`${id}-title`} aria-busy={busy}>
    <h3 id={`${id}-title`} className="flex items-start gap-2 font-semibold"><FileUp aria-hidden className="h-5 w-5 shrink-0" />{photosEnabled ? text.title : text.inventoryTitle}</h3>
    <p className="text-sm text-muted-foreground">{text.intro}</p><p className="flex gap-2 text-xs leading-relaxed text-muted-foreground"><LockKeyhole aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />{text.privacy}</p>
    {!permitted && <p role="alert" className="text-sm text-destructive">{text.unavailable}</p>}
    <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2" disabled={busy || !permitted}>
      {photosEnabled && <div className="min-w-0 space-y-2"><Label htmlFor={`${id}-photos`}>{text.photos}</Label><input id={`${id}-photos`} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => select('photo', event)} aria-describedby={`${id}-photo-help`} className="block min-h-11 w-full min-w-0 rounded-md border bg-background p-2 text-xs file:mr-2 file:rounded file:border-0 file:bg-secondary file:p-2 file:text-secondary-foreground" /><p id={`${id}-photo-help`} className="text-xs text-muted-foreground">{text.photoHelp}</p></div>}
      <div className="min-w-0 space-y-2"><Label htmlFor={`${id}-inventory`}>{text.inventory}</Label><input id={`${id}-inventory`} type="file" accept="application/pdf,text/csv,.csv" onChange={event => select('inventory', event)} aria-describedby={`${id}-inventory-help`} className="block min-h-11 w-full min-w-0 rounded-md border bg-background p-2 text-xs file:mr-2 file:rounded file:border-0 file:bg-secondary file:p-2 file:text-secondary-foreground" /><p id={`${id}-inventory-help`} className="text-xs text-muted-foreground">{text.inventoryHelp}</p></div>
    </fieldset>
    {error && <p role="alert" className="text-sm text-destructive">{errorText(error)}</p>}
    {visibleFiles.length > 0 && <><h4 className="text-sm font-medium">{text.selected}</h4><ul className="space-y-3">{visibleFiles.map(entry => <li key={entry.uploadId} className="rounded-lg border p-3"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0 flex-1"><p className="break-all text-sm font-medium">{entry.confirmedName ?? entry.file.name}</p><p className="mt-1 text-xs text-muted-foreground">{entry.kind === 'photo' ? text.photos : text.inventory} · {(entry.file.size / 1024 / 1024).toFixed(2)} MB</p><p className="mt-2 flex items-center gap-2 text-xs">{entry.state === 'uploaded' && <CheckCircle2 aria-hidden className="h-4 w-4" />}{entry.state === 'uploaded' ? text.uploaded : entry.state === 'uploading' ? text.uploading : entry.state === 'error' ? text.failed : text.ready}</p></div>{entry.state !== 'uploaded' && <Button variant="ghost" type="button" size="icon" className="h-11 w-11 shrink-0" disabled={busy} aria-label={`${text.remove}: ${entry.file.name}`} onClick={() => setFiles(previous => previous.filter(item => item.uploadId !== entry.uploadId))}><X aria-hidden className="h-4 w-4" /></Button>}</div>{entry.error && <p role="alert" className="mt-3 text-xs text-destructive">{errorText(entry.error)}</p>}{entry.state === 'error' && <Button type="button" variant="outline" className="mt-3 min-h-11 h-auto whitespace-normal" disabled={busy} onClick={() => void upload([entry])}>{text.retry}<span className="sr-only">: {entry.file.name}</span></Button>}</li>)}</ul><p role="status" className="text-sm text-muted-foreground">{text.progress.replace('{done}', String(confirmed)).replace('{total}', String(visibleFiles.length))}</p></>}
    {pending.length > 0 && <Button type="button" className="min-h-11 h-auto whitespace-normal" disabled={busy || !permitted} onClick={() => void upload(pending)}>{busy ? text.uploading : text.upload}</Button>}
  </section>;
}
