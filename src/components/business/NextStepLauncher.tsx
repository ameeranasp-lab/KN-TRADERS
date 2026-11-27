import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Download } from 'lucide-react';
import BrandReveal from '@/components/brand/BrandMotion';
import { Button } from '@/components/ui/button';
import { companyPresentation } from '@/data/companyPresentation';
import { nextSteps, type NextStepDivision } from '@/lib/publicDiscovery';
import { SITE_URL } from '@/lib/seo';
import { EnquiryChoices } from './EnquiryAssistance';
import './next-step-planner.css';

type LauncherProps = {
  selectedDivision?: NextStepDivision;
  onDivisionChange?: (division: NextStepDivision) => void;
};

type Choice = (typeof nextSteps)[NextStepDivision]['intents'][number];

function PreparationChecklist({ choice, divisionName, checked, onToggle }: {
  choice: Choice;
  divisionName: string;
  checked: string[];
  onToggle: (item: string) => void;
}) {
  const { name, checklist, action, href } = choice;
  const summary = [
    'KN TRADERS | Enquiry preparation',
    divisionName + ' / ' + name,
    '',
    ...checklist.map(item => (checked.includes(item) ? '[Ready] ' : '[To gather] ') + item),
    '',
    action,
    new URL(href, SITE_URL).href,
  ].join('\n');

  return (
    <div className="planner-sheet">
      <div className="planner-sheet-heading">
        <div>
          <p className="planner-caption">{divisionName}</p>
          <h3>Your preparation checklist</h3>
        </div>
        <p className="planner-count" role="status" aria-live="polite">{checked.length} of {checklist.length} ready</p>
      </div>
      <progress aria-label="Preparation progress" max={checklist.length} value={checked.length} />
      <ul className="planner-items" aria-label={name + ' preparation'}>
        {checklist.map(item => (
          <li key={item}>
            <label>
              <input type="checkbox" checked={checked.includes(item)} onChange={() => onToggle(item)} />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="planner-actions">
        <Link className="planner-proceed" to={href}>{action}<ArrowUpRight size={17} aria-hidden /></Link>
        <a className="planner-download" href={'data:text/plain;charset=utf-8,' + encodeURIComponent(summary)}
          download={'kn-traders-' + name.toLowerCase().replace(/\s+/g, '-') + '-checklist.txt'}>
          <Download size={16} aria-hidden />Save checklist
        </a>
      </div>
      <p className="planner-terms">Availability, assessment and commercial terms are confirmed by the team.</p>
    </div>
  );
}

export default function NextStepLauncher({ selectedDivision, onDivisionChange }: LauncherProps = {}) {
  const [localDivision, setDivision] = useState<NextStepDivision>('scrap');
  const division = selectedDivision ?? localDivision;
  const [intent, setIntent] = useState({ division, name: '' });
  const [progress, setProgress] = useState<Record<string, string[]>>({});
  const choices = nextSteps[division];
  const selected = (intent.division === division && choices.intents.find(choice => choice.name === intent.name))
    || choices.intents[0];

  // A change made through the hero starts with the new division's first action.
  useEffect(() => { setIntent({ division, name: '' }); }, [division]);

  const planKey = division + '/' + selected.name;
  function toggleItem(item: string) {
    setProgress(previous => {
      const items = previous[planKey] ?? [];
      const next = items.includes(item) ? items.filter(value => value !== item) : [...items, item];
      return { ...previous, [planKey]: next };
    });
  }

  return (
    <section id="next-step" className="next-step-section enquiry-planner" aria-labelledby="next-step-title">
      <div className="container mx-auto px-5 md:px-8">
        <BrandReveal className="next-step-heading">
          <p className="business-eyebrow">Enquiry planner</p>
          <h2 id="next-step-title">{companyPresentation.nextStepTitle}</h2>
          <p>{companyPresentation.nextStepDescription}</p>
        </BrandReveal>
        <div className="planner-layout">
          <div className="planner-choices">
            <fieldset>
              <legend>Your business area</legend>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(nextSteps) as NextStepDivision[]).map(key => (
                  <Button type="button" key={key} variant="outline" aria-pressed={division === key}
                    onClick={() => { setDivision(key); onDivisionChange?.(key); }}>
                    {nextSteps[key].name}
                  </Button>
                ))}
              </div>
            </fieldset>
            <EnquiryChoices label="What would you like to do?" values={choices.intents.map(choice => choice.name)}
              value={selected.name} onChange={name => setIntent({ division, name })} />
          </div>
          <PreparationChecklist choice={selected} divisionName={choices.name} checked={progress[planKey] ?? []} onToggle={toggleItem} />
        </div>
      </div>
    </section>
  );
}
