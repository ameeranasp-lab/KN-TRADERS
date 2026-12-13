import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { Fragment, createElement, cloneElement, isValidElement } from 'react';
import { translateSiteText } from './siteTranslations';
export type SiteLanguage = 'en' | 'hi' | 'ml';
export const languageEvent = 'kn:language-change';
export const languageKey = 'kn-scrap-language';
let memory: SiteLanguage = 'en';
export const validLanguage = (value: unknown): value is SiteLanguage => value === 'en' || value === 'hi' || value === 'ml';
function snapshot(): SiteLanguage { try { const saved = localStorage.getItem(languageKey); return validLanguage(saved) ? saved : 'en'; } catch { return memory; } }
function subscribe(update: () => void) { window.addEventListener(languageEvent, update); window.addEventListener('storage', update); return () => { window.removeEventListener(languageEvent, update); window.removeEventListener('storage', update); }; }
export function setSiteLanguage(value: SiteLanguage) { if (!validLanguage(value)) return; memory = value; try { localStorage.setItem(languageKey, value); } catch { /* In-memory selection still works. */ } if (typeof window !== 'undefined') window.dispatchEvent(new Event(languageEvent)); }
const Context = createContext(false);
export function SiteLanguageProvider({children}: {children: ReactNode}) {
 const language = useSyncExternalStore(subscribe, snapshot, () => 'en' as const);
 useEffect(() => { document.documentElement.lang = language; }, [language]);
 return <Context.Provider value={true}>{children}</Context.Provider>;
}
export function useSiteLanguage() {
 const shared = useContext(Context);
 const language = useSyncExternalStore(subscribe, snapshot, () => 'en' as const);
 return {language, setLanguage: setSiteLanguage, shared, t: useMemo(() => (text: string) => translateSiteText(text, language), [language])};
}
/** Translate React text and accessible display labels, never DOM nodes, input values or URLs. */
export function localizeTree(node: ReactNode, language: SiteLanguage): ReactNode {
 if (typeof node === 'string') return translateSiteText(node, language);
 if (Array.isArray(node)) return node.map((child,index) => { const translated=localizeTree(child,language);return isValidElement(translated)&&translated.key===null?cloneElement(translated,{key:index}):translated; });
 if (!isValidElement(node)) return node;
 const props = node.props as Record<string, unknown>;
 if (props.translate === 'no' || ['script','style'].includes(String(node.type))) return node;
 const updates: Record<string, unknown> = {};
 for (const key of ['aria-label','placeholder','title','alt']) if (typeof props[key] === 'string') updates[key] = translateSiteText(props[key] as string, language);
 // Native options without a value inherit it from their text. Preserve the business value when translating its label.
 if (node.type === 'option' && props.value === undefined && typeof props.children === 'string') updates.value = props.children;
 if (node.type !== 'textarea' && 'children' in props) updates.children = localizeTree(props.children as ReactNode, language);
 return cloneElement(node, updates);
}
export function Localized({children}: {children: ReactNode}) { const {language} = useSiteLanguage(); return createElement(Fragment, null, localizeTree(children, language)); }
