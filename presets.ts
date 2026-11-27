export interface PresetTemplate {
  id: string;
  name: string;
  category: 'Employment' | 'Freelance' | 'Property' | 'Corporate' | 'IP';
  documentType: string;
  parties: string;
  terms: string;
  effectiveDate: string;
  jurisdiction: string;
  companyName: string;
  description: string;
}

export const PRESET_TEMPLATES: PresetTemplate[] = [
  {
    id: 'freelance-contract',
    name: 'Freelance Work Contract',
    category: 'Freelance',
    documentType: 'Freelance Work Contract',
    parties: 'Jane Doe (Service Provider), TechNova Inc. (Client)',
    terms:
      'Work must be delivered by May 15, 2025; Payment will be made within 7 days of invoice; The client retains intellectual property rights; Confidentiality must be maintained at all times; Either party may terminate with 14 days written notice',
    effectiveDate: 'April 15, 2025',
    jurisdiction: 'State of California, USA',
    companyName: 'TechNova Inc.',
    description: 'Standard freelance contract with milestones, payment, IP transfer, and confidentiality.',
  },
  {
    id: 'startup-employment',
    name: 'Startup Employment Contract',
    category: 'Employment',
    documentType: 'Employment Contract',
    parties: 'Apex Dynamics Corp (Employer), Alex Mercer (Employee)',
    terms:
      'Position of Senior Software Architect; Base annual salary of $145,000 USD paid bi-weekly; Standard 90-day probationary period; Comprehensive proprietary information and non-solicitation covenants; Health, dental, and 401(k) benefits commencing on day 30',
    effectiveDate: 'June 1, 2025',
    jurisdiction: 'State of Delaware, USA',
    companyName: 'Apex Dynamics Corp',
    description: 'Comprehensive employment agreement for startups covering role, compensation, and IP assignment.',
  },
  {
    id: 'freelancer-nda',
    name: 'Unilateral Non-Disclosure Agreement (NDA)',
    category: 'IP',
    documentType: 'Non-Disclosure Agreement',
    parties: 'Vanguard Systems LLC (Disclosing Party), David Kim (Receiving Party)',
    terms:
      'Definition of Confidential Information includes source code, proprietary algorithms, and customer roadmaps; 3-year term of confidentiality obligation from disclosure; Return or certified destruction of all materials upon request; Injunctive relief available for actual or threatened breaches',
    effectiveDate: 'May 10, 2025',
    jurisdiction: 'State of New York, USA',
    companyName: 'Vanguard Systems LLC',
    description: 'Protects proprietary code, product secrets, and trade information between parties.',
  },
  {
    id: 'residential-lease',
    name: 'Residential Lease Agreement',
    category: 'Property',
    documentType: 'Residential Lease Agreement',
    parties: 'XYZ Realty LLC (Landlord), Alice Smith & Mark Smith (Tenants)',
    terms:
      'Premises located at 742 Evergreen Terrace, Springfield; Monthly rent of $2,400 due on the 1st of each month; Security deposit of $3,000 payable upon signing; No subletting without prior written landlord approval; Strict no-smoking policy on premises; 30 days written notice required prior to lease expiration',
    effectiveDate: 'July 1, 2025',
    jurisdiction: 'State of Washington, USA',
    companyName: 'XYZ Realty LLC',
    description: 'Residential property lease specifying tenancy terms, security deposit, and utilities.',
  },
  {
    id: 'consulting-agreement',
    name: 'Independent Consulting Agreement',
    category: 'Corporate',
    documentType: 'Consulting Services Agreement',
    parties: 'Beacon Strategy Partners (Consultant), OmniCorp Global (Client)',
    terms:
      'Consultant to provide enterprise security auditing and risk advisory; Retainer of $8,500/month plus pre-approved travel expenses; Independent contractor status without employee benefits; Non-compete limited to direct competitive products during engagement; Mutual indemnification for gross negligence',
    effectiveDate: 'August 1, 2025',
    jurisdiction: 'State of Texas, USA',
    companyName: 'OmniCorp Global',
    description: 'Professional advisory and strategic consulting contract with retainer structure.',
  },
];
