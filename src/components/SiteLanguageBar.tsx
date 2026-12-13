import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteLanguage, validLanguage } from '../lib/siteLanguage';
export default function SiteLanguageBar() {
 const {language,setLanguage,t} = useSiteLanguage();
 const {pathname,search,hash} = useLocation();
 useEffect(()=>{const explicit=new URLSearchParams(search).get('language')||new URLSearchParams(hash.replace(/^#/, '')).get('language');if(validLanguage(explicit))setLanguage(explicit);},[search,hash,setLanguage]);
 if (pathname.startsWith('/admin') || pathname === '/auth' || pathname.startsWith('/.lovable/')) return null;
 return <div className="kn-language-bar border-b bg-background px-3 py-1" style={{zIndex:45}}><div className="container mx-auto flex flex-wrap justify-end items-center gap-2"><span className="kn-language-label text-xs text-muted-foreground">{t('Website language')}</span><div role="group" aria-label={t('Website language')} className="flex flex-wrap">{(['en','hi','ml'] as const).map((value,index)=><button type="button" key={value} lang={value} aria-pressed={language===value} className={`min-h-11 rounded-md px-3 text-sm ${language===value?'bg-primary text-primary-foreground':'hover:bg-accent'}`} onClick={()=>setLanguage(value)}>{['English','हिंदी','മലയാളം'][index]}</button>)}</div></div></div>;
}
