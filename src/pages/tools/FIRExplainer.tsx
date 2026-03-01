import { useState } from 'react';
import { PageLayout } from '@/components/layout/PageLayout';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const sectionDB: Record<string, { title: string; meaning: string; bailable: boolean; maxPunishment: string; prosecution: string; defences: string; related: string[] }> = {
  '302': { title: 'Murder', meaning: 'Someone has been accused of intentionally causing the death of another person.', bailable: false, maxPunishment: 'Death or Life Imprisonment', prosecution: 'Intent to kill, evidence of act causing death, motive', defences: 'Self-defence, insanity, accident, provocation', related: ['307', '304', '201'] },
  '307': { title: 'Attempt to Murder', meaning: 'Someone tried to kill another person but the victim survived.', bailable: false, maxPunishment: 'Life Imprisonment', prosecution: 'Intent to kill and an overt act towards that end', defences: 'Lack of intent, self-defence, accident', related: ['302', '324', '326'] },
  '376': { title: 'Rape', meaning: 'Sexual intercourse with a woman against her will or consent.', bailable: false, maxPunishment: 'Life Imprisonment', prosecution: 'Lack of consent, penetration, identification', defences: 'Consent (with limitations), alibi, false accusation', related: ['354', '354A', '376A'] },
  '420': { title: 'Cheating', meaning: 'Someone cheated you and dishonestly took your money or property by making false promises.', bailable: true, maxPunishment: '7 years + fine', prosecution: 'Deception, inducement, delivery of property/valuable', defences: 'Genuine transaction, no dishonest intent, civil dispute', related: ['406', '467', '468', '471'] },
  '406': { title: 'Criminal Breach of Trust', meaning: 'Someone was entrusted with property or money and misused or refused to return it.', bailable: true, maxPunishment: '3 years + fine', prosecution: 'Entrustment, dishonest misappropriation', defences: 'No entrustment, bona fide claim of right', related: ['420', '408', '409'] },
  '498A': { title: 'Cruelty by Husband', meaning: 'Your husband or his relatives have been subjecting you to cruelty - physical or mental harassment, especially related to dowry demands.', bailable: false, maxPunishment: '3 years + fine', prosecution: 'Marriage, cruelty, dowry demand evidence', defences: 'False allegations, reconciliation, no cruelty', related: ['304B', '306', '354'] },
  '323': { title: 'Voluntarily Causing Hurt', meaning: 'Someone intentionally caused you physical pain or injury (not grievous).', bailable: true, maxPunishment: '1 year + ₹1000 fine', prosecution: 'Voluntary act, hurt caused, intent', defences: 'Self-defence, provocation, accident', related: ['324', '325', '341'] },
  '379': { title: 'Theft', meaning: 'Someone took your movable property without your consent with dishonest intention.', bailable: true, maxPunishment: '3 years + fine', prosecution: 'Taking of property, without consent, dishonest intention', defences: 'Claim of right, consent, no dishonest intent', related: ['380', '381', '411'] },
  '506': { title: 'Criminal Intimidation', meaning: 'Someone has threatened you with harm to your person, property, or reputation.', bailable: true, maxPunishment: '2 years + fine', prosecution: 'Threat made, intent to cause alarm', defences: 'No threat made, misunderstanding, context', related: ['503', '504', '507'] },
  '120B': { title: 'Criminal Conspiracy', meaning: 'Two or more persons agreed to commit an illegal act together.', bailable: false, maxPunishment: 'Same as abetment of the offence', prosecution: 'Agreement between persons, illegal act planned', defences: 'No agreement, mere discussion, withdrawal', related: ['34', '109', '149'] },
};

const FIRExplainer = () => {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<Array<typeof sectionDB[string] & { section: string }>>([]);

  const handleExplain = () => {
    const sections = input.match(/\d+[A-Z]*/g) || [];
    const found = sections
      .map(s => {
        const data = sectionDB[s];
        return data ? { ...data, section: s } : null;
      })
      .filter(Boolean) as Array<typeof sectionDB[string] & { section: string }>;
    setResults(found);
  };

  const nonBailable = results.filter(r => !r.bailable).length;

  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground mb-2">
          Understand Your FIR - <span className="text-secondary">Plain English Explanation</span>
        </h1>
        <p className="text-muted-foreground mb-8">Paste the sections mentioned in your FIR and get a plain language breakdown</p>

        <Textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="e.g., 420, 406, 120B IPC"
          rows={3}
          className="mb-4"
        />
        <Button onClick={handleExplain} className="bg-secondary text-secondary-foreground hover:bg-secondary/90 mb-8">
          Explain Sections
        </Button>

        {results.length > 0 && (
          <>
            {/* Summary */}
            <div className="legal-card mb-6 bg-muted/50">
              <h3 className="font-serif font-bold text-foreground mb-3">📋 Summary</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div><span className="text-muted-foreground">Total Sections:</span> <span className="font-bold text-foreground">{results.length}</span></div>
                <div><span className="text-muted-foreground">Non-Bailable:</span> <span className="font-bold text-destructive">{nonBailable}</span></div>
                <div>
                  <span className="text-muted-foreground">Recommended:</span>
                  <span className="font-bold text-foreground ml-1">
                    {nonBailable > 0 ? 'Seek Anticipatory Bail' : 'Cooperate with Investigation'}
                  </span>
                </div>
              </div>
            </div>

            {/* Section Details */}
            <div className="space-y-4">
              {results.map((r, i) => (
                <div key={i} className="legal-card">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Section {r.section} IPC</p>
                      <h3 className="font-serif text-lg font-bold text-foreground">{r.title}</h3>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${r.bailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {r.bailable ? 'Bailable' : 'Non-Bailable'}
                    </span>
                  </div>
                  <p className="text-foreground mb-3">💡 <strong>In plain language:</strong> {r.meaning}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="p-3 bg-muted rounded-lg"><span className="text-muted-foreground">Max Punishment:</span><p className="font-semibold text-foreground">{r.maxPunishment}</p></div>
                    <div className="p-3 bg-muted rounded-lg"><span className="text-muted-foreground">Prosecution Must Prove:</span><p className="font-semibold text-foreground">{r.prosecution}</p></div>
                    <div className="p-3 bg-muted rounded-lg"><span className="text-muted-foreground">Common Defences:</span><p className="font-semibold text-foreground">{r.defences}</p></div>
                    <div className="p-3 bg-muted rounded-lg"><span className="text-muted-foreground">Related Sections:</span><p className="font-semibold text-foreground">{r.related.join(', ')}</p></div>
                  </div>
                </div>
              ))}
            </div>

            <Link to="/lawyers" className="block mt-6">
              <Button className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90">
                Find Criminal Lawyer →
              </Button>
            </Link>
          </>
        )}
      </div>
    </PageLayout>
  );
};

export default FIRExplainer;
