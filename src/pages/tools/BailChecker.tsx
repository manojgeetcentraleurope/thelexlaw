import { useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const ipcSections: Record<string, { title: string; description: string; bailable: boolean; cognizable: boolean; maxPunishment: string; minPunishment: string; triableBy: string; compoundable: boolean; bns: string }> = {
  '302': { title: 'Murder', description: 'Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.', bailable: false, cognizable: true, maxPunishment: 'Death or Life Imprisonment', minPunishment: 'Life Imprisonment', triableBy: 'Court of Session', compoundable: false, bns: 'Section 103 BNS' },
  '304': { title: 'Culpable Homicide not amounting to Murder', description: 'Culpable homicide not amounting to murder.', bailable: false, cognizable: true, maxPunishment: 'Life Imprisonment or 10 years + fine', minPunishment: 'Varies', triableBy: 'Court of Session', compoundable: false, bns: 'Section 105 BNS' },
  '306': { title: 'Abetment of Suicide', description: 'If any person commits suicide, whoever abets the commission of such suicide.', bailable: false, cognizable: true, maxPunishment: '10 years + fine', minPunishment: 'Varies', triableBy: 'Court of Session', compoundable: false, bns: 'Section 108 BNS' },
  '354': { title: 'Assault or Criminal Force to Woman with Intent to Outrage Modesty', description: 'Assault or use of criminal force to any woman, intending to outrage her modesty.', bailable: false, cognizable: true, maxPunishment: '5 years + fine', minPunishment: '1 year', triableBy: 'Any Magistrate', compoundable: false, bns: 'Section 74 BNS' },
  '376': { title: 'Rape', description: 'Whoever commits rape shall be punished.', bailable: false, cognizable: true, maxPunishment: 'Life Imprisonment', minPunishment: '10 years rigorous imprisonment', triableBy: 'Court of Session', compoundable: false, bns: 'Section 63 BNS' },
  '379': { title: 'Theft', description: 'Whoever commits theft shall be punished with imprisonment up to 3 years, or fine, or both.', bailable: true, cognizable: false, maxPunishment: '3 years + fine', minPunishment: 'Fine', triableBy: 'Any Magistrate', compoundable: true, bns: 'Section 303 BNS' },
  '380': { title: 'Theft in Dwelling House', description: 'Theft in any building used as a human dwelling.', bailable: false, cognizable: true, maxPunishment: '7 years + fine', minPunishment: 'Varies', triableBy: 'Any Magistrate', compoundable: false, bns: 'Section 305 BNS' },
  '384': { title: 'Extortion', description: 'Whoever commits extortion.', bailable: false, cognizable: true, maxPunishment: '3 years + fine', minPunishment: 'Varies', triableBy: 'Any Magistrate', compoundable: false, bns: 'Section 308 BNS' },
  '392': { title: 'Robbery', description: 'Whoever commits robbery.', bailable: false, cognizable: true, maxPunishment: '10 years + fine', minPunishment: 'Varies', triableBy: 'Court of Session', compoundable: false, bns: 'Section 309 BNS' },
  '406': { title: 'Criminal Breach of Trust', description: 'Whoever commits criminal breach of trust.', bailable: true, cognizable: false, maxPunishment: '3 years + fine', minPunishment: 'Varies', triableBy: 'Any Magistrate', compoundable: true, bns: 'Section 316 BNS' },
  '420': { title: 'Cheating and Dishonestly Inducing Delivery of Property', description: 'Whoever cheats and thereby dishonestly induces the person deceived to deliver any property.', bailable: true, cognizable: false, maxPunishment: '7 years + fine', minPunishment: 'Varies', triableBy: 'Any Magistrate', compoundable: false, bns: 'Section 318 BNS' },
  '498A': { title: 'Cruelty by Husband or Relatives', description: 'Whoever, being the husband or relative of the husband of a woman, subjects her to cruelty.', bailable: false, cognizable: true, maxPunishment: '3 years + fine', minPunishment: 'Varies', triableBy: 'Magistrate First Class', compoundable: false, bns: 'Section 85 BNS' },
  '304B': { title: 'Dowry Death', description: 'Where the death of a woman is caused by burns or bodily injury within seven years of marriage.', bailable: false, cognizable: true, maxPunishment: 'Life Imprisonment', minPunishment: '7 years', triableBy: 'Court of Session', compoundable: false, bns: 'Section 80 BNS' },
  '307': { title: 'Attempt to Murder', description: 'Whoever does any act with intent or knowledge to cause death.', bailable: false, cognizable: true, maxPunishment: 'Life Imprisonment', minPunishment: 'Varies', triableBy: 'Court of Session', compoundable: false, bns: 'Section 109 BNS' },
  '323': { title: 'Voluntarily Causing Hurt', description: 'Whoever voluntarily causes hurt.', bailable: true, cognizable: true, maxPunishment: '1 year + ₹1000 fine', minPunishment: 'Fine', triableBy: 'Any Magistrate', compoundable: true, bns: 'Section 115 BNS' },
  '325': { title: 'Voluntarily Causing Grievous Hurt', description: 'Whoever voluntarily causes grievous hurt.', bailable: true, cognizable: true, maxPunishment: '7 years + fine', minPunishment: 'Varies', triableBy: 'Any Magistrate', compoundable: true, bns: 'Section 117 BNS' },
  '341': { title: 'Wrongful Restraint', description: 'Whoever wrongfully restrains any person.', bailable: true, cognizable: false, maxPunishment: '1 month + ₹500 fine', minPunishment: 'Fine', triableBy: 'Any Magistrate', compoundable: true, bns: 'Section 126 BNS' },
  '354A': { title: 'Sexual Harassment', description: 'Physical contact and advances involving unwelcome and explicit sexual overtures.', bailable: false, cognizable: true, maxPunishment: '3 years + fine', minPunishment: '1 year', triableBy: 'Any Magistrate', compoundable: false, bns: 'Section 75 BNS' },
  '363': { title: 'Kidnapping', description: 'Whoever kidnaps any person from India or from lawful guardianship.', bailable: false, cognizable: true, maxPunishment: '7 years + fine', minPunishment: 'Varies', triableBy: 'Magistrate First Class', compoundable: false, bns: 'Section 137 BNS' },
  '138NI': { title: 'Cheque Bounce (NI Act)', description: 'Dishonour of cheque for insufficiency of funds.', bailable: true, cognizable: false, maxPunishment: '2 years + fine (twice the cheque amount)', minPunishment: 'Fine', triableBy: 'Magistrate', compoundable: true, bns: 'N/A (Special Act)' },
  '120B': { title: 'Criminal Conspiracy', description: 'When two or more persons agree to do an illegal act.', bailable: false, cognizable: true, maxPunishment: 'Same as abetment', minPunishment: 'Varies', triableBy: 'Court of Session', compoundable: false, bns: 'Section 61 BNS' },
  '34': { title: 'Common Intention', description: 'Acts done by several persons in furtherance of common intention.', bailable: true, cognizable: true, maxPunishment: 'Depends on substantive offence', minPunishment: 'Varies', triableBy: 'Depends on offence', compoundable: false, bns: 'Section 3(5) BNS' },
  '500': { title: 'Defamation', description: 'Whoever defames another shall be punished.', bailable: true, cognizable: false, maxPunishment: '2 years + fine', minPunishment: 'Fine', triableBy: 'Magistrate', compoundable: true, bns: 'Section 356 BNS' },
  '506': { title: 'Criminal Intimidation', description: 'Whoever commits criminal intimidation.', bailable: true, cognizable: false, maxPunishment: '2 years + fine', minPunishment: 'Fine', triableBy: 'Any Magistrate', compoundable: true, bns: 'Section 351 BNS' },
  '509': { title: 'Word, Gesture or Act Intended to Insult Modesty of a Woman', description: 'Whoever intending to insult the modesty of any woman.', bailable: true, cognizable: true, maxPunishment: '3 years + fine', minPunishment: '1 year', triableBy: 'Any Magistrate', compoundable: false, bns: 'Section 79 BNS' },
};

const BailChecker = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<typeof ipcSections[string] & { section: string } | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleCheck = () => {
    const cleaned = query.replace(/[^0-9A-Za-z]/g, '').toUpperCase();
    const found = ipcSections[cleaned] || ipcSections[query.trim()];
    if (found) {
      setResult({ ...found, section: cleaned });
      setNotFound(false);
    } else {
      setResult(null);
      setNotFound(true);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-2">
          Is This Offence <span className="text-secondary">Bailable?</span> Check Instantly
        </h1>
        <p className="text-muted-foreground mb-8">Enter an IPC section number or offence name</p>

        <div className="flex gap-3 mb-8">
          <Input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCheck()}
            placeholder="e.g. 420, 302, 498A, 138NI"
            className="text-lg"
          />
          <Button onClick={handleCheck} className="bg-secondary text-secondary-foreground hover:bg-secondary/90 px-6">
            Check
          </Button>
        </div>

        {notFound && (
          <div className="legal-card text-center py-8">
            <p className="text-muted-foreground">Section not found. Try a different IPC section number (e.g., 302, 420, 498A).</p>
          </div>
        )}

        {result && (
          <div className="legal-card space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-sm text-muted-foreground">Section {result.section} IPC</p>
                <h2 className="font-serif text-xl font-bold text-foreground">{result.title}</h2>
              </div>
              <span className={`px-4 py-2 rounded-full text-sm font-bold ${result.bailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                {result.bailable ? '✅ BAILABLE' : '❌ NON-BAILABLE'}
              </span>
            </div>

            <p className="text-foreground">{result.description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-muted rounded-lg">
                <span className="text-muted-foreground">Cognizable</span>
                <p className="font-semibold text-foreground">{result.cognizable ? 'Yes (Police can arrest without warrant)' : 'No (Warrant needed)'}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <span className="text-muted-foreground">Maximum Punishment</span>
                <p className="font-semibold text-foreground">{result.maxPunishment}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <span className="text-muted-foreground">Minimum Punishment</span>
                <p className="font-semibold text-foreground">{result.minPunishment}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <span className="text-muted-foreground">Triable By</span>
                <p className="font-semibold text-foreground">{result.triableBy}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <span className="text-muted-foreground">Compoundable</span>
                <p className="font-semibold text-foreground">{result.compoundable ? 'Yes' : 'No'}</p>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <span className="text-muted-foreground">BNS Equivalent</span>
                <p className="font-semibold text-foreground">{result.bns}</p>
              </div>
            </div>

            <Link to="/chat">
              <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                Ask AI for Strategy →
              </Button>
            </Link>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default BailChecker;
