import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { nextSteps, type NextStepDivision } from '@/lib/publicDiscovery';
import { EnquiryChoices } from './EnquiryAssistance';
import BrandReveal from '@/components/brand/BrandMotion';

export default function NextStepLauncher({ selectedDivision, onDivisionChange }: { selectedDivision?: NextStepDivision; onDivisionChange?: (division: NextStepDivision) => void } = {}) {
  const [localDivision, setDivision] = useState<NextStepDivision>('scrap');
  const division = selectedDivision ?? localDivision;
  const [intent, setIntent] = useState(0);
  useEffect(() => { setIntent(0); }, [division]);
  const choices = nextSteps[division];
  const selected = choices.intents[intent] ?? choices.intents[0];
  return <section id="next-step" className="next-step-section" aria-labelledby="next-step-title"><div className="container mx-auto px-5 md:px-8">
    <BrandReveal className="next-step-heading"><p className="business-eyebrow">A USEFUL PLACE TO START</p><h2 id="next-step-title">Find your next step.</h2><p>Choose what you need. Bring the right details to the conversation.</p></BrandReveal>
    <div className="next-step-layout"><div className="space-y-8">
      <fieldset><legend className="text-sm font-semibold mb-3">Your business area</legend><div className="flex flex-wrap gap-2">{(Object.keys(nextSteps) as NextStepDivision[]).map(key => <Button key={key} variant={division === key ? 'default' : 'outline'} aria-pressed={division === key} onClick={() => { setDivision(key); setIntent(0); onDivisionChange?.(key); }}>{nextSteps[key].name}</Button>)}</div></fieldset>
      <EnquiryChoices label="What would you like to do?" values={choices.intents.map(choice => choice.name)} value={selected.name} onChange={name => setIntent(choices.intents.findIndex(choice => choice.name === name))} />
    </div><div className="next-step-result" aria-live="polite"><h3 className="text-xl font-semibold mb-5">Have these details ready</h3><ul className="space-y-3 mb-7">{selected.checklist.map(item => <li className="flex items-start gap-3 text-sm text-muted-foreground" key={item}><Check size={17} className="shrink-0 mt-1 text-primary" aria-hidden />{item}</li>)}</ul><Button asChild className="h-auto min-h-12 py-3 whitespace-normal"><Link to={selected.href}>{selected.action}<ArrowUpRight size={18} /></Link></Button><p className="text-xs text-muted-foreground mt-4">Availability, assessment and commercial terms are confirmed by the team.</p></div></div>
  </div></section>;
}
