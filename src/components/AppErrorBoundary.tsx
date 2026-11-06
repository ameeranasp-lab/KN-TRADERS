import React, { Component, type ReactNode } from 'react';
import logo from '@/assets/kn-traders-logo-new.png';

/** Branded recovery for failed lazy imports/rendering; no stack traces or customer data. */
export default class AppErrorBoundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(){
  let robots=document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.appendChild(robots);}
  robots.content='noindex, follow';
  window.dispatchEvent(new CustomEvent('kn:application-error',{detail:{code:'view_unavailable'}}));
 }
 render(){
  if(!this.state.failed)return this.props.children;
  return <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
   <div className="max-w-lg text-center space-y-6"><img src={logo} alt="KN TRADERS" className="h-24 w-auto mx-auto"/>
    <h1 className="text-3xl font-bold">This view could not load.</h1>
    <p className="text-muted-foreground">Reload the page or contact our team for help.</p>
    <div className="flex flex-wrap justify-center gap-4"><button className="rounded-md px-5 py-3 bg-primary text-primary-foreground font-semibold" onClick={()=>window.location.reload()}>Reload page</button><a className="inline-flex items-center underline" href="/">Company home</a><a className="inline-flex items-center underline" href="tel:+919497871067">Call KN TRADERS</a></div>
   </div>
  </main>;
 }
}
