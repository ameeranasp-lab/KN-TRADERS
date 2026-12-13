import { Localized } from '../../lib/siteLanguage';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, Route, Building2 } from 'lucide-react';
import { serviceGuides, serviceProfiles } from '../../data/serviceProfiles';
import LogisticsScope from './LogisticsScope';

type Path = keyof typeof serviceGuides;

/** The same useful service information is visible to customers and in initial HTML. */
export default function ServiceOverview({ path }: { path: Path }) {
  const guide = serviceGuides[path];
  const profile = serviceProfiles[path];
  const Icon = path === '/logistics' ? Route : Building2;
  return <Localized>{<>{path==='/logistics'&&<LogisticsScope/>}<section aria-labelledby="division-overview" className="border-b border-border bg-secondary/40">
    <div className="container mx-auto px-5 md:px-8">
      <div className="max-w-3xl mb-8">
        <p className="business-eyebrow">{guide.eyebrow}</p>
        <h2 id="division-overview" className="text-3xl md:text-4xl font-bold mb-5">{guide.heading}</h2>
        <p className="text-muted-foreground leading-relaxed">{guide.introduction}</p>
      </div>
      <ol className="grid md:grid-cols-3 gap-5">
        {guide.steps.map((step, index) => <li key={step.title} className="business-process-card">
          <div className="flex items-center justify-between mb-6"><Icon size={24} aria-hidden="true" /><span className="text-sm text-muted-foreground">0{index + 1}</span></div>
          <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{step.text}</p>
        </li>)}
      </ol>
      <div className="grid md:grid-cols-2 gap-8 mt-8 pt-8 border-t border-border">
        <div>
          <h3 className="font-semibold text-xl mb-4 flex items-center gap-2"><ClipboardList size={20} aria-hidden="true" />{guide.checklistHeading}</h3>
          <ul className="list-disc pl-5 space-y-3 text-sm text-muted-foreground">{guide.checklist.map(text => <li key={text}>{text}</li>)}</ul>
        </div>
        <div className="space-y-5">
          <p className="text-sm text-muted-foreground leading-relaxed">{guide.limitation}</p>
          <Link className="business-text-link" to={profile.actionHref}>{profile.action}<ArrowRight size={16} aria-hidden="true" /></Link>
          <p className="text-sm"><Link className="underline underline-offset-4" to="/contact">Speak with KN TRADERS</Link> in Pattambi, Palakkad, Kerala.</p>
        </div>
      </div>
    </div>
  </section></>}</Localized>;
}

