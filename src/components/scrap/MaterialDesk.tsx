import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Camera } from 'lucide-react';
import { materialGuides } from '@/data/materialGuides';
import { useScrapExperience } from './ScrapExperience';
import './material-desk.css';

const guideByName = new Map(materialGuides.map(guide => [guide.name, guide]));
const materials = [
  { guide: 'Copper scrap', symbol: 'Cu', tone: 'copper' },
  { guide: 'Aluminium scrap', symbol: 'Al', tone: 'aluminium' },
  { guide: 'Iron & steel scrap', symbol: 'Fe', tone: 'steel' },
  { guide: 'Brass scrap', symbol: 'Cu/Zn', tone: 'brass' },
] as const;

const copy = {
  en: {
    title: 'Prepare a material enquiry',
    select: 'Choose your metal',
    prompt: 'Details to photograph',
    guide: 'Read the guide',
    enquire: 'Prepare an enquiry',
    note: 'I would like an assessment of',
    names: ['Copper', 'Aluminium', 'Iron & steel', 'Brass'],
    photos: [
      'Show the wire or pipe, its insulation and any fittings.',
      'Show the section or sheet edges and any attached hardware.',
      'Show the full lot, individual sections and loading access.',
      'Show the item, its surface finish and any attached parts.',
    ],
  },
  hi: {
    title: 'सामग्री की पूछताछ तैयार करें',
    select: 'अपनी धातु चुनें',
    prompt: 'फ़ोटो में क्या दिखाएँ',
    guide: 'गाइड पढ़ें (अंग्रेज़ी)',
    enquire: 'पूछताछ तैयार करें',
    note: 'कृपया इस सामग्री का आकलन करें',
    names: ['तांबा', 'एल्युमिनियम', 'लोहा और स्टील', 'पीतल'],
    details: ['नंगे तार, पाइप और इंसुलेटेड केबल का अलग विवरण दें।', 'सेक्शन, शीट और ढले हुए हिस्सों का अलग विवरण दें।', 'माइल्ड स्टील, कच्चा लोहा और स्टेनलेस स्टील का अलग वजन बताएं।', 'ठोस पीतल, प्लेटिंग वाले और मिश्रित हिस्सों का विवरण दें।'],
    photos: ['तार या पाइप, इंसुलेशन और फिटिंग दिखाएँ।', 'सेक्शन या शीट के किनारे और लगी हुई फिटिंग दिखाएँ।', 'पूरा लॉट, अलग-अलग हिस्से और लोडिंग का रास्ता दिखाएँ।', 'सामान, उसकी सतह और जुड़े हुए हिस्से दिखाएँ।'],
  },
  ml: {
    title: 'സാമഗ്രിയെക്കുറിച്ചുള്ള അന്വേഷണം തയ്യാറാക്കുക',
    select: 'ലോഹം തിരഞ്ഞെടുക്കുക',
    prompt: 'ഫോട്ടോയിൽ കാണിക്കേണ്ടത്',
    guide: 'ഗൈഡ് വായിക്കുക (ഇംഗ്ലീഷ്)',
    enquire: 'അന്വേഷണം തയ്യാറാക്കുക',
    note: 'ഈ സാമഗ്രിയുടെ വിലയിരുത്തൽ ആവശ്യമാണ്',
    names: ['ചെമ്പ്', 'അലുമിനിയം', 'ഇരുമ്പും സ്റ്റീലും', 'പിച്ചള'],
    details: ['കമ്പി, പൈപ്പ്, ഇൻസുലേഷനുള്ള കേബിൾ എന്നിവ വേർതിരിച്ച് വിവരിക്കുക.', 'സെക്ഷനുകൾ, ഷീറ്റുകൾ, കാസ്റ്റ് ഭാഗങ്ങൾ എന്നിവ വേർതിരിച്ച് വിവരിക്കുക.', 'മൈൽഡ് സ്റ്റീൽ, കാസ്റ്റ് അയൺ, സ്റ്റെയിൻലെസ് സ്റ്റീൽ എന്നിവയുടെ ഭാരം വേർതിരിച്ച് പറയുക.', 'ഖര പിച്ചള, പ്ലേറ്റിങ്ങുള്ള ഭാഗങ്ങൾ, മിശ്രിത ലോഹഭാഗങ്ങൾ എന്നിവ തിരിച്ചറിയുക.'],
    photos: ['കമ്പിയോ പൈപ്പോ, ഇൻസുലേഷൻ, ഫിറ്റിങ്ങുകൾ എന്നിവ കാണിക്കുക.', 'സെക്ഷന്റെയോ ഷീറ്റിന്റെയോ അരികുകളും ഘടിപ്പിച്ച ഭാഗങ്ങളും കാണിക്കുക.', 'മുഴുവൻ ശേഖരവും ഓരോ ഭാഗവും ലോഡിങ്ങിനുള്ള വഴിയും കാണിക്കുക.', 'വസ്തുവും അതിന്റെ ഉപരിതലവും ഘടിപ്പിച്ച ഭാഗങ്ങളും കാണിക്കുക.'],
  },
};

export default function MaterialDesk() {
  const { language, openQuote } = useScrapExperience();
  const [index, setIndex] = useState(0);
  const material = materials[index];
  const guide = guideByName.get(material.guide)!;
  const text = copy[language];
  const summary = 'details' in text ? text.details[index] : guide.description;

  return (
    <section className="material-desk" lang={language} aria-labelledby="material-desk-heading">
      <div className="material-desk-layout container mx-auto px-5 md:px-8">
        <div>
          <h2 id="material-desk-heading">{text.title}</h2>
          <fieldset>
            <legend>{text.select}</legend>
            <div className="material-desk-choices">
              {materials.map((item, i) => (
                <label key={item.guide} className="material-desk-choice">
                  <input type="radio" name="desk-material" checked={index === i} onChange={() => setIndex(i)} />
                  <span>{text.names[i]}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="material-desk-brief">
          <div className="material-desk-spec" aria-live="polite" aria-atomic="true">
            <div className="material-desk-top">
              <span className={'material-desk-sample ' + material.tone} aria-hidden="true">{material.symbol}</span>
              <h3>{text.names[index]}</h3>
            </div>
            <p>{summary}</p>
            <div className="material-desk-photo"><Camera aria-hidden="true" size={17} /><div><strong>{text.prompt}</strong><p>{text.photos[index]}</p></div></div>
          </div>
          <div className="material-desk-actions">
            <button type="button" onClick={() => openQuote(undefined, text.note + ' ' + text.names[index] + '.')}>{text.enquire}<ArrowRight aria-hidden size={16}/></button>
            <Link to={guide.href}><BookOpen aria-hidden size={16} />{text.guide}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
