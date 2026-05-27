export interface PracticeArea {
  slug: string; // url slug e.g. "criminal-lawyer"
  label: string; // "Criminal Lawyer"
  specialization: string; // matches lawyers.specializations e.g. "criminal"
  h1Prefix: string; // "Top Criminal Lawyers"
  intro: (location: string) => string;
  whenYouNeed: string[];
  relevantLaws: { name: string; description: string }[];
  faqs: { q: string; a: (location: string) => string }[];
  keywords: (location: string) => string[];
}

export const practiceAreas: PracticeArea[] = [
  {
    slug: 'criminal-lawyer',
    label: 'Criminal Lawyer',
    specialization: 'criminal',
    h1Prefix: 'Top Criminal Lawyers',
    intro: (loc) =>
      `Facing an FIR, arrest, bail hearing or trial in ${loc}? Connect with experienced criminal defence advocates handling IPC, CrPC and BNS matters — from anticipatory bail to High Court appeals.`,
    whenYouNeed: [
      'FIR has been filed against you or a family member',
      'You need anticipatory or regular bail',
      'Arrest is imminent — police notice u/s 41A CrPC / 35 BNSS',
      '498A, dowry, or domestic violence allegations',
      'POCSO, NDPS, or economic offence cases',
      'Appeal against conviction in Sessions / High Court',
    ],
    relevantLaws: [
      { name: 'Bharatiya Nyaya Sanhita (BNS) 2023', description: 'Replaces IPC — defines offences and punishments.' },
      { name: 'Bharatiya Nagarik Suraksha Sanhita (BNSS) 2023', description: 'Replaces CrPC — investigation, bail, trial procedure.' },
      { name: 'Code of Criminal Procedure 1973', description: 'Still applies to pending pre-2024 matters.' },
    ],
    faqs: [
      {
        q: 'How much does a criminal lawyer charge?',
        a: (loc) =>
          `In ${loc}, criminal lawyer fees typically range from ₹5,000–₹25,000 for a bail application and ₹50,000+ for full trial representation. Senior advocates and High Court matters cost more. Many lawyers on TheLexLaw offer a free first consultation.`,
      },
      {
        q: 'Can I get anticipatory bail before arrest?',
        a: () =>
          `Yes. Under Section 482 BNSS (earlier Section 438 CrPC) you can move the Sessions Court or High Court for anticipatory bail if you reasonably apprehend arrest in a non-bailable offence. Act quickly — apply before the police summon you.`,
      },
      {
        q: 'What should I do immediately after an FIR is registered?',
        a: () =>
          `Get a certified copy of the FIR, do not give any statement without your lawyer present, and immediately consult a criminal advocate to evaluate quashing under Section 528 BNSS (482 CrPC) or anticipatory bail.`,
      },
    ],
    keywords: (loc) => [
      `criminal lawyer in ${loc}`,
      `best criminal advocate ${loc}`,
      `bail lawyer ${loc}`,
      `FIR lawyer ${loc}`,
      `498A lawyer ${loc}`,
      `anticipatory bail ${loc}`,
      `criminal defence ${loc}`,
    ],
  },
  {
    slug: 'divorce-lawyer',
    label: 'Divorce Lawyer',
    specialization: 'family',
    h1Prefix: 'Top Divorce & Family Lawyers',
    intro: (loc) =>
      `Going through separation, mutual divorce, contested divorce, child custody, or maintenance dispute in ${loc}? Get matched with verified family-law advocates who handle Hindu Marriage Act, Special Marriage Act and personal-law matters.`,
    whenYouNeed: [
      'Mutual consent divorce — fastest route, usually 6–18 months',
      'Contested divorce on grounds of cruelty, desertion or adultery',
      'Child custody and visitation disputes',
      'Maintenance under Section 125 CrPC / Section 144 BNSS',
      'Domestic Violence Act protection orders',
      '498A cross-cases and quashing',
      'Restitution of conjugal rights / judicial separation',
    ],
    relevantLaws: [
      { name: 'Hindu Marriage Act 1955', description: 'Governs Hindu, Sikh, Jain and Buddhist marriages and divorce.' },
      { name: 'Special Marriage Act 1954', description: 'Inter-faith and civil marriages and divorces.' },
      { name: 'Protection of Women from Domestic Violence Act 2005', description: 'Civil remedies including residence and monetary relief.' },
      { name: 'Muslim Personal Law (Shariat) Application Act 1937', description: 'Talaq, khula, mubarat and maintenance for Muslims.' },
    ],
    faqs: [
      {
        q: 'How long does a mutual divorce take?',
        a: (loc) =>
          `In ${loc} family courts, mutual divorce usually takes 6–18 months including the 6-month cooling-off period. The Supreme Court (Amardeep Singh v. Harveen Kaur, 2017) allows the court to waive the cooling-off period in deserving cases.`,
      },
      {
        q: 'What is the cost of divorce in India?',
        a: () =>
          `Mutual divorce typically costs ₹15,000–₹50,000 in lawyer fees. Contested divorce can range from ₹50,000 to several lakhs depending on complexity, duration and the lawyer's seniority.`,
      },
      {
        q: 'Can I claim maintenance if I have my own income?',
        a: () =>
          `Yes. Maintenance under Section 125 CrPC / 144 BNSS is based on the standard of living during marriage and the husband's income. Your own income reduces but does not automatically eliminate the claim.`,
      },
    ],
    keywords: (loc) => [
      `divorce lawyer in ${loc}`,
      `family lawyer ${loc}`,
      `mutual divorce ${loc}`,
      `child custody lawyer ${loc}`,
      `maintenance lawyer ${loc}`,
      `498A defence ${loc}`,
      `domestic violence lawyer ${loc}`,
    ],
  },
  {
    slug: 'cheque-bounce-lawyer',
    label: 'Cheque Bounce Lawyer',
    specialization: 'civil',
    h1Prefix: 'Top Cheque Bounce (Section 138) Lawyers',
    intro: (loc) =>
      `Cheque dishonoured? Whether you are filing a Section 138 NI Act complaint or defending one in ${loc}, get matched with specialist advocates who handle cheque bounce, debt recovery, and money suit matters.`,
    whenYouNeed: [
      'Cheque returned unpaid — "insufficient funds" or "account closed"',
      'Statutory demand notice within 30 days of return memo',
      'Filing Section 138 NI Act complaint within 30 days of notice expiry',
      'Defending a cheque bounce case — accused side',
      'Quashing of Section 138 complaint u/s 528 BNSS',
      'Recovery of loan, unpaid invoice or business dues',
    ],
    relevantLaws: [
      { name: 'Negotiable Instruments Act 1881 — Section 138', description: 'Criminal liability for cheque dishonour: up to 2 years imprisonment + fine up to 2x cheque amount.' },
      { name: 'NI Act Sections 139, 140, 141, 142', description: 'Presumption in favour of holder, vicarious liability of company directors, jurisdiction.' },
      { name: 'Bharatiya Nyaya Sanhita 2023', description: 'Cheating provisions where dishonest intention is provable.' },
    ],
    faqs: [
      {
        q: 'What is the time limit to file a cheque bounce case?',
        a: () =>
          `Send statutory demand notice within 30 days of receiving the bank return memo. The drawer has 15 days to pay. If unpaid, file the complaint within 30 days of expiry of those 15 days (i.e. within ~75 days total). Missing any deadline is fatal.`,
      },
      {
        q: 'How much does a cheque bounce case cost?',
        a: (loc) =>
          `In ${loc}, lawyer fees for filing a Section 138 case typically range ₹10,000–₹35,000. Court fees are minimal. Defence representation costs ₹15,000–₹50,000+ depending on stages and trial length.`,
      },
      {
        q: 'How long does a cheque bounce case take in India?',
        a: () =>
          `Statutorily a Section 138 trial should conclude within 6 months, but in practice it takes 1–3 years. Summary trial procedure and recent SC directions are speeding this up.`,
      },
    ],
    keywords: (loc) => [
      `cheque bounce lawyer ${loc}`,
      `section 138 NI act lawyer ${loc}`,
      `cheque dishonour case ${loc}`,
      `debt recovery lawyer ${loc}`,
      `money recovery lawyer ${loc}`,
      `cheque bounce notice ${loc}`,
    ],
  },
  {
    slug: 'property-lawyer',
    label: 'Property Lawyer',
    specialization: 'property',
    h1Prefix: 'Top Property & Real Estate Lawyers',
    intro: (loc) =>
      `Buying, selling, inheriting or disputing property in ${loc}? Get experienced property advocates for title verification, sale deed registration, partition, encroachment, RERA complaints and land disputes.`,
    whenYouNeed: [
      'Title verification before purchase / due diligence',
      'Drafting and registration of sale deed, gift deed, will',
      'Partition suit between co-owners or family members',
      'Encroachment, illegal possession, eviction',
      'RERA complaints against builder for delay / defects',
      'Mutation, succession certificate, legal heir certificate',
    ],
    relevantLaws: [
      { name: 'Transfer of Property Act 1882', description: 'Governs sale, mortgage, lease, gift and exchange of property.' },
      { name: 'Registration Act 1908', description: 'Mandatory registration of deeds above ₹100 value.' },
      { name: 'Real Estate (Regulation and Development) Act 2016', description: 'RERA — protection for home buyers against builder defaults.' },
      { name: 'Indian Succession Act 1925', description: 'Wills, intestate succession (non-Hindu).' },
    ],
    faqs: [
      {
        q: 'How do I verify property title before buying?',
        a: () =>
          `Get a 30-year title search done by a property lawyer — covers chain of ownership, encumbrance certificate, mutation records, approved building plan, RERA registration (for new projects) and pending litigation check.`,
      },
      {
        q: 'What is a partition suit and how long does it take?',
        a: (loc) =>
          `A partition suit divides jointly-owned property among co-owners. In ${loc} civil courts it usually takes 3–7 years. Family settlement deeds or mediation are faster alternatives if all parties agree.`,
      },
      {
        q: 'Can I file a RERA complaint for project delay?',
        a: () =>
          `Yes. Any homebuyer can file a RERA complaint for delay in possession, deviation from sanctioned plan, or refund. RERA authority must decide within 60 days. Builder is liable to pay interest at SBI MCLR + 2%.`,
      },
    ],
    keywords: (loc) => [
      `property lawyer ${loc}`,
      `real estate lawyer ${loc}`,
      `title verification ${loc}`,
      `partition suit lawyer ${loc}`,
      `RERA lawyer ${loc}`,
      `sale deed lawyer ${loc}`,
    ],
  },
  {
    slug: 'consumer-lawyer',
    label: 'Consumer Lawyer',
    specialization: 'consumer',
    h1Prefix: 'Top Consumer Court Lawyers',
    intro: (loc) =>
      `Cheated by a builder, e-commerce site, bank, hospital, insurance company or service provider in ${loc}? File a complaint under the Consumer Protection Act 2019 with help from specialist consumer advocates.`,
    whenYouNeed: [
      'Defective product, unfair trade practice or service deficiency',
      'Insurance claim rejection',
      'Medical negligence',
      'Builder default — possession delay, defective construction',
      'E-commerce fraud, refund denial, fake products',
      'Bank charges, wrongful debits, loan disputes',
    ],
    relevantLaws: [
      { name: 'Consumer Protection Act 2019', description: 'Three-tier redressal: District, State and National Commissions.' },
    ],
    faqs: [
      {
        q: 'How much can I claim and which forum?',
        a: () =>
          `District Commission: up to ₹50 lakh. State Commission: ₹50 lakh to ₹2 crore. National Commission: above ₹2 crore. Includes refund, compensation, punitive damages and litigation costs.`,
      },
      {
        q: 'Is a lawyer mandatory for consumer court?',
        a: () =>
          `No. You can appear in person. But complex cases — medical negligence, builder disputes, insurance — benefit from a lawyer who knows precedent and procedure.`,
      },
    ],
    keywords: (loc) => [
      `consumer court lawyer ${loc}`,
      `consumer protection lawyer ${loc}`,
      `medical negligence lawyer ${loc}`,
      `insurance claim lawyer ${loc}`,
      `RERA consumer ${loc}`,
    ],
  },
];

// Locations supported in landing URLs. "india" = national / no location filter.
export const supportedLocations = [
  { slug: 'india', name: 'India', isNational: true },
  { slug: 'delhi', name: 'Delhi' },
  { slug: 'mumbai', name: 'Mumbai' },
  { slug: 'bangalore', name: 'Bangalore' },
  { slug: 'bengaluru', name: 'Bengaluru' },
  { slug: 'kolkata', name: 'Kolkata' },
  { slug: 'chennai', name: 'Chennai' },
  { slug: 'hyderabad', name: 'Hyderabad' },
  { slug: 'pune', name: 'Pune' },
  { slug: 'allahabad', name: 'Allahabad' },
  { slug: 'prayagraj', name: 'Prayagraj' },
  { slug: 'lucknow', name: 'Lucknow' },
  { slug: 'noida', name: 'Noida' },
  { slug: 'gurgaon', name: 'Gurgaon' },
  { slug: 'gurugram', name: 'Gurugram' },
  { slug: 'jaipur', name: 'Jaipur' },
  { slug: 'ahmedabad', name: 'Ahmedabad' },
  { slug: 'chandigarh', name: 'Chandigarh' },
  { slug: 'kanpur', name: 'Kanpur' },
  { slug: 'varanasi', name: 'Varanasi' },
  { slug: 'patna', name: 'Patna' },
  { slug: 'bhopal', name: 'Bhopal' },
  { slug: 'indore', name: 'Indore' },
  { slug: 'nagpur', name: 'Nagpur' },
  { slug: 'surat', name: 'Surat' },
];

export function parsePracticeSlug(fullSlug: string): { area: PracticeArea; locationSlug: string; locationName: string; isNational: boolean } | null {
  if (!fullSlug) return null;
  const lower = fullSlug.toLowerCase();
  for (const area of practiceAreas) {
    const prefix = area.slug + '-';
    if (lower.startsWith(prefix)) {
      const locSlug = lower.slice(prefix.length);
      const loc = supportedLocations.find(l => l.slug === locSlug);
      if (loc) {
        return { area, locationSlug: loc.slug, locationName: loc.name, isNational: !!loc.isNational };
      }
    }
  }
  return null;
}

export function getAllPracticeAreaSlugs(): string[] {
  const out: string[] = [];
  for (const area of practiceAreas) {
    for (const loc of supportedLocations) {
      out.push(`${area.slug}-${loc.slug}`);
    }
  }
  return out;
}
