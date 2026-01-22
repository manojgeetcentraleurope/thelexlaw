export interface LegalTemplate {
  id: string;
  title: string;
  category: 'notice' | 'agreement' | 'petition' | 'complaint' | 'affidavit';
  description: string;
  useCase: string;
  content: string;
}

export const legalTemplates: LegalTemplate[] = [
  {
    id: 'legal-notice-recovery',
    title: 'Legal Notice for Money Recovery',
    category: 'notice',
    description: 'Formal demand letter for recovery of dues from a debtor.',
    useCase: 'When someone owes you money and refuses to pay despite verbal reminders.',
    content: `LEGAL NOTICE

To,
[Name of the Debtor]
[Address]

Subject: Legal Notice for Recovery of Rs. [Amount]/-

Under instructions from and on behalf of my client, [Your Name], residing at [Your Address], I hereby serve upon you the following legal notice:

FACTS:
1. That my client had advanced a sum of Rs. [Amount]/- to you on [Date] for [Purpose].
2. That you had agreed to repay the said amount by [Due Date].
3. That despite repeated requests and reminders, you have failed to repay the said amount.

DEMAND:
You are hereby called upon to pay the said sum of Rs. [Amount]/- along with interest at [X]% per annum within 15 days of receipt of this notice, failing which my client shall be constrained to initiate appropriate legal proceedings against you for recovery of the said amount along with costs and interest, at your risk and consequences.

Place: [City]
Date: [Date]

[Advocate Name]
Advocate for [Client Name]
[Bar Council Registration No.]

⚖️ Disclaimer: This is a general template for educational purposes only. Modify according to your specific circumstances and consult a qualified advocate.`,
  },
  {
    id: 'rent-agreement',
    title: 'Rent Agreement',
    category: 'agreement',
    description: 'Standard residential rental agreement between landlord and tenant.',
    useCase: 'When renting out or taking a property on rent.',
    content: `RENT AGREEMENT

This Rent Agreement is made and executed on this [Date] at [City]

BETWEEN

[Landlord Name], aged [Age] years, S/o [Father's Name], residing at [Address], hereinafter called the "LESSOR/LANDLORD"

AND

[Tenant Name], aged [Age] years, S/o [Father's Name], residing at [Address], hereinafter called the "LESSEE/TENANT"

WHEREAS the Lessor is the lawful owner of the property situated at [Property Address] and has agreed to let out the same to the Lessee.

NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:

1. TERM: The Lessor hereby lets out the said premises to the Lessee for a period of [Duration] months commencing from [Start Date] to [End Date].

2. RENT: The Lessee shall pay a monthly rent of Rs. [Amount]/- payable on or before the [Date] of every English calendar month.

3. SECURITY DEPOSIT: The Lessee has paid a sum of Rs. [Amount]/- as security deposit, refundable at the time of vacating the premises.

4. UTILITIES: [Electricity/Water/Maintenance] charges shall be borne by the [Landlord/Tenant].

5. SUBLETTING: The Lessee shall not sublet the premises without prior written consent of the Lessor.

6. NOTICE PERIOD: Either party may terminate this agreement by giving [X] month(s) prior written notice.

IN WITNESS WHEREOF, the parties have signed this agreement on the date mentioned above.

LESSOR: ________________          LESSEE: ________________

WITNESS 1: ________________      WITNESS 2: ________________

⚖️ Disclaimer: This is a general template. Please ensure registration as per applicable state laws.`,
  },
  {
    id: 'cheque-bounce-notice',
    title: 'Legal Notice for Cheque Bounce (Sec. 138 NI Act)',
    category: 'notice',
    description: 'Statutory notice required before filing case under Section 138 of Negotiable Instruments Act.',
    useCase: 'When a cheque issued to you bounces due to insufficient funds.',
    content: `LEGAL NOTICE UNDER SECTION 138 OF THE NEGOTIABLE INSTRUMENTS ACT, 1881

To,
[Name of Drawer]
[Address]

Subject: Legal Notice under Section 138 of the Negotiable Instruments Act, 1881

Under instructions from and on behalf of my client, [Your Name], I hereby serve upon you the following notice:

FACTS:
1. That you had issued Cheque No. [Number] dated [Date] for Rs. [Amount]/- drawn on [Bank Name], Branch [Branch Name] in favour of my client towards [Purpose of Payment].

2. That when my client presented the said cheque for encashment, the same was returned unpaid by the bank with the remark "[Reason - e.g., Insufficient Funds]" as per the return memo dated [Date].

LEGAL NOTICE:
You are hereby called upon to make the payment of the said cheque amount of Rs. [Amount]/- within 15 days from the date of receipt of this notice.

In case of your failure to make the payment within the stipulated period, my client shall be constrained to initiate criminal proceedings against you under Section 138 of the Negotiable Instruments Act, 1881, at your risk, cost and consequences.

Place: [City]
Date: [Date]

[Advocate Name]
Advocate for [Client Name]

⚖️ Disclaimer: This notice must be sent within 30 days of receiving the dishonour memo. Consult an advocate for proper filing.`,
  },
  {
    id: 'consumer-complaint',
    title: 'Consumer Complaint',
    category: 'complaint',
    description: 'Complaint format for filing before Consumer Forum.',
    useCase: 'When you face deficiency in service or defective goods.',
    content: `BEFORE THE DISTRICT CONSUMER DISPUTES REDRESSAL FORUM AT [DISTRICT]

COMPLAINT NO. _____ OF 20___

IN THE MATTER OF:

[Complainant Name]
S/o [Father's Name]
R/o [Address]                                    ... COMPLAINANT

VERSUS

[Opposite Party Name/Company]
[Address]                                        ... OPPOSITE PARTY

COMPLAINT UNDER SECTION 35 OF THE CONSUMER PROTECTION ACT, 2019

RESPECTFULLY SHOWETH:

1. That the complainant is a consumer as defined under Section 2(7) of the Consumer Protection Act, 2019.

2. That the opposite party is engaged in the business of [Nature of Business] at [Address].

3. That on [Date], the complainant purchased/availed [Product/Service] from the opposite party for a consideration of Rs. [Amount]/-.

4. That the [Product/Service] was found to be [defective/deficient] as:
   a) [Detail 1]
   b) [Detail 2]

5. That despite repeated complaints, the opposite party failed to [provide refund/replace/rectify].

6. That the above acts of the opposite party constitute deficiency in service/unfair trade practice.

PRAYER:
It is therefore prayed that this Hon'ble Forum may be pleased to:
a) Direct the opposite party to refund Rs. [Amount]/-
b) Award compensation of Rs. [Amount]/- for mental agony
c) Award costs of the proceedings
d) Grant any other relief deemed fit

Place: [City]
Date: [Date]

COMPLAINANT

⚖️ Disclaimer: Ensure you have documentary evidence. Court fees vary by state.`,
  },
  {
    id: 'general-affidavit',
    title: 'General Affidavit',
    category: 'affidavit',
    description: 'Format for sworn statement for various purposes.',
    useCase: 'For declarations, address proof, name change, etc.',
    content: `AFFIDAVIT

I, [Full Name], S/o / D/o / W/o [Father's/Husband's Name], aged [Age] years, resident of [Full Address], do hereby solemnly affirm and declare as under:

1. That I am the deponent of this affidavit and am competent to swear this affidavit.

2. That [State the facts you are declaring, e.g., "my correct name is [Name] as per my [Document]"]

3. That [Additional fact if needed]

4. That the contents of this affidavit are true and correct to the best of my knowledge and belief.

5. That I have not concealed any material fact from this Hon'ble Court/Authority.

DEPONENT

VERIFICATION

I, [Name], the above-named deponent, do hereby verify that the contents of this affidavit are true and correct to my knowledge. No part of it is false and nothing material has been concealed.

Verified at [Place] on this [Date].

DEPONENT

BEFORE ME
NOTARY PUBLIC / OATH COMMISSIONER

⚖️ Disclaimer: This affidavit must be executed on stamp paper (value varies by state) and notarized.`,
  },
  {
    id: 'divorce-petition-mutual',
    title: 'Mutual Consent Divorce Petition',
    category: 'petition',
    description: 'Joint petition for divorce by mutual consent under Section 13B of Hindu Marriage Act.',
    useCase: 'When both spouses agree to end marriage amicably.',
    content: `IN THE FAMILY COURT AT [CITY]

MATRIMONIAL PETITION NO. _____ OF 20___

IN THE MATTER OF:

[Husband Name]
S/o [Father's Name]
Aged [Age] years
R/o [Address]                                    ... PETITIONER NO. 1

AND

[Wife Name]
D/o [Father's Name]
Aged [Age] years
R/o [Address]                                    ... PETITIONER NO. 2

JOINT PETITION UNDER SECTION 13-B OF THE HINDU MARRIAGE ACT, 1955

MOST RESPECTFULLY SHOWETH:

1. That the parties were married on [Date] at [Place] according to Hindu rites and ceremonies.

2. That no child was born out of the said wedlock / One child was born namely [Name], aged [Age].

3. That due to irreconcilable differences and incompatibility of temperament, the parties have been living separately since [Date].

4. That the parties have mutually agreed to dissolve the marriage.

5. That the parties have settled all matters including:
   - Permanent alimony: [Amount/Nil]
   - Child custody: [Details if applicable]
   - Return of Stridhan: [Details]

PRAYER:
It is prayed that this Hon'ble Court be pleased to pass a decree of divorce by mutual consent under Section 13-B of the Hindu Marriage Act, 1955.

PETITIONER NO. 1                    PETITIONER NO. 2

Through Counsel:
[Advocate Name]

⚖️ Disclaimer: Mutual consent divorce requires 6-18 months cooling period. Consult a family law advocate.`,
  },
];

export const templateCategories = [
  { id: 'notice', label: 'Legal Notices', icon: 'FileWarning' },
  { id: 'agreement', label: 'Agreements', icon: 'Handshake' },
  { id: 'petition', label: 'Petitions', icon: 'ScrollText' },
  { id: 'complaint', label: 'Complaints', icon: 'AlertCircle' },
  { id: 'affidavit', label: 'Affidavits', icon: 'FileCheck' },
];
