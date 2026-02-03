export type CaseCategory = 'criminal' | 'property' | 'matrimonial' | 'constitutional' | 'contract' | 'consumer';

export interface SampleCase {
  id: string;
  title: string;
  category: CaseCategory;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  summary: string;
  facts: string;
  issues: string[];
  suggestedMode: 'beginner' | 'practice' | 'strategy' | 'quiz';
}

export const caseCategories: { id: CaseCategory; label: string; description: string }[] = [
  { id: 'criminal', label: 'Criminal Law', description: 'IPC offenses, bail, anticipatory bail, quashing' },
  { id: 'property', label: 'Property Disputes', description: 'Title disputes, partition, specific performance' },
  { id: 'matrimonial', label: 'Matrimonial', description: 'Divorce, maintenance, custody, domestic violence' },
  { id: 'constitutional', label: 'Constitutional', description: 'Writ petitions, fundamental rights, PIL' },
  { id: 'contract', label: 'Contract Law', description: 'Breach, damages, specific performance' },
  { id: 'consumer', label: 'Consumer Protection', description: 'Deficiency in service, defective goods' },
];

export const sampleCases: SampleCase[] = [
  // Criminal Cases
  {
    id: 'crim-001',
    title: 'Section 420 IPC - Property Fraud',
    category: 'criminal',
    difficulty: 'beginner',
    summary: 'Client accused of cheating in a property sale transaction',
    facts: `Your client, Ramesh Kumar, is accused under Section 420 IPC. The complainant alleges that Ramesh sold him a property worth ₹50 lakhs but the sale deed was forged. The complainant paid ₹45 lakhs via bank transfer. Ramesh claims he is the rightful owner and the documents are genuine. FIR was filed 3 months after the transaction. Ramesh has no prior criminal history.`,
    issues: ['Whether ingredients of Section 420 IPC are made out?', 'Whether FIR is barred by limitation?', 'Whether this is a civil dispute criminalized?'],
    suggestedMode: 'beginner',
  },
  {
    id: 'crim-002',
    title: 'Anticipatory Bail - Section 498A/406 IPC',
    category: 'criminal',
    difficulty: 'intermediate',
    summary: 'Husband seeking anticipatory bail in matrimonial dispute',
    facts: `Your client Vikram Singh has been booked under Sections 498A and 406 IPC by his wife Priya. They were married for 2 years. Priya alleges dowry demands of ₹25 lakhs and mental cruelty. Vikram denies all allegations and claims Priya left the matrimonial home voluntarily. He has messages showing cordial relations until recently. Priya has filed for divorce simultaneously.`,
    issues: ['Whether anticipatory bail should be granted?', 'Whether allegations are vague and general?', 'Whether this is a case of counter-blast to divorce proceedings?'],
    suggestedMode: 'practice',
  },
  {
    id: 'crim-003',
    title: 'Quashing of FIR - Section 482 CrPC',
    category: 'criminal',
    difficulty: 'advanced',
    summary: 'Seeking quashing of cheating FIR arising from business dispute',
    facts: `Your client's company entered into a supply contract worth ₹2 crores. Due to COVID-19, the client could not fulfill the contract. The buyer filed an FIR under Sections 406, 420, 120B IPC alleging criminal conspiracy. Client has returned ₹1.5 crores already. Charge sheet has been filed. Trial is at initial stage.`,
    issues: ['Whether pure civil dispute can be criminalized?', 'Whether ingredients of cheating are made out?', 'Whether quashing is appropriate at this stage?'],
    suggestedMode: 'strategy',
  },
  
  // Property Cases
  {
    id: 'prop-001',
    title: 'Title Dispute - Ancestral Property',
    category: 'property',
    difficulty: 'beginner',
    summary: 'Dispute over ancestral agricultural land among siblings',
    facts: `Your client Suresh is one of 4 siblings. Their father died intestate in 2018 leaving 10 acres of agricultural land. Elder brother Mahesh has been in possession and refuses to partition. Mahesh claims oral gift from father. No registered gift deed exists. Revenue records show father as owner. Mutation was done in Mahesh's name after father's death.`,
    issues: ['Whether oral gift of immovable property is valid?', 'Whether mutation confers title?', 'What is the share of each legal heir?'],
    suggestedMode: 'beginner',
  },
  {
    id: 'prop-002',
    title: 'Specific Performance - Agreement to Sell',
    category: 'property',
    difficulty: 'intermediate',
    summary: 'Buyer seeking specific performance of agreement to sell',
    facts: `Your client paid ₹20 lakhs as advance for a flat worth ₹80 lakhs. Agreement to sell was executed in 2022. Balance was to be paid within 6 months. Seller now refuses to execute sale deed claiming property prices have increased. Client was ready and willing to pay balance. Seller has not returned the advance.`,
    issues: ['Whether specific performance can be granted?', 'Whether time was essence of contract?', 'Whether client was ready and willing?'],
    suggestedMode: 'practice',
  },
  
  // Matrimonial Cases
  {
    id: 'mat-001',
    title: 'Contested Divorce - Mental Cruelty',
    category: 'matrimonial',
    difficulty: 'beginner',
    summary: 'Wife seeking divorce on grounds of mental cruelty',
    facts: `Your client Meera has been married for 5 years. She alleges constant taunts about her looks, restrictions on meeting her parents, and husband's extramarital affair. Husband denies everything and says Meera is influenced by her parents. One child aged 3 years. Meera is working and earning ₹60,000/month. Husband earns ₹1.5 lakhs/month.`,
    issues: ['Whether mental cruelty is established?', 'Who should get custody of the child?', 'What should be the maintenance amount?'],
    suggestedMode: 'beginner',
  },
  {
    id: 'mat-002',
    title: 'Maintenance under Section 125 CrPC',
    category: 'matrimonial',
    difficulty: 'intermediate',
    summary: 'Wife and children seeking maintenance from husband',
    facts: `Your client Seema has been living separately for 2 years. Husband Ajay is a businessman with undisclosed income. Bank statements show transactions of ₹50 lakhs/year. Ajay claims he earns only ₹30,000/month. Two children studying in private school. Seema is unemployed. Ajay owns 2 cars and a flat.`,
    issues: ['How to prove husband\'s actual income?', 'What should be the quantum of maintenance?', 'Whether children\'s education expenses should be included?'],
    suggestedMode: 'strategy',
  },
  
  // Constitutional Cases
  {
    id: 'const-001',
    title: 'Writ Petition - Service Matter',
    category: 'constitutional',
    difficulty: 'intermediate',
    summary: 'Government employee challenging suspension order',
    facts: `Your client, a government teacher, was suspended pending enquiry for alleged misconduct. No charge sheet has been issued for 6 months. Subsistence allowance is being paid at 50%. Client denies all allegations. The suspension order does not mention specific charges. Client was not given any opportunity to be heard before suspension.`,
    issues: ['Whether suspension order is valid without specific charges?', 'Whether principles of natural justice are violated?', 'What relief can be sought under Article 226?'],
    suggestedMode: 'practice',
  },
  
  // Contract Cases
  {
    id: 'cont-001',
    title: 'Breach of Contract - Service Agreement',
    category: 'contract',
    difficulty: 'beginner',
    summary: 'IT company suing employee for breach of bond',
    facts: `Your client joined an IT company with a 2-year bond. After 8 months, client resigned for a better opportunity. Company is claiming ₹5 lakhs as bond amount. Client argues the training provided was minimal and bond amount is unconscionable. No training certificate was issued. Client's salary was ₹4 lakhs/year.`,
    issues: ['Whether employment bond is enforceable?', 'Whether bond amount is reasonable?', 'Whether there was adequate consideration?'],
    suggestedMode: 'beginner',
  },
  
  // Consumer Cases
  {
    id: 'cons-001',
    title: 'Deficiency in Service - Hospital Negligence',
    category: 'consumer',
    difficulty: 'advanced',
    summary: 'Medical negligence claim against hospital',
    facts: `Your client's mother was admitted for routine surgery. Post-surgery, she developed complications and was shifted to ICU. After 10 days, she passed away. Medical records show delay in shifting to ICU. Hospital claims they followed standard protocol. Client spent ₹15 lakhs on treatment. Mother was 55 years old and earning member.`,
    issues: ['Whether there was medical negligence?', 'Whether hospital is liable for deficiency in service?', 'What compensation can be claimed?'],
    suggestedMode: 'strategy',
  },
];

export const getDifficultyColor = (difficulty: SampleCase['difficulty']) => {
  switch (difficulty) {
    case 'beginner':
      return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'intermediate':
      return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
    case 'advanced':
      return 'bg-red-500/10 text-red-500 border-red-500/20';
  }
};

export const getModeLabel = (mode: SampleCase['suggestedMode']) => {
  switch (mode) {
    case 'beginner':
      return 'Beginner Mode';
    case 'practice':
      return 'Practice Mode';
    case 'strategy':
      return 'Strategy Mode';
    case 'quiz':
      return 'Quiz Mode';
  }
};
