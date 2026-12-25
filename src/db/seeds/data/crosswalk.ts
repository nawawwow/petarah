export interface CrosswalkSeed {
  studyProgramCode: string;
  occupationCode: string;
  relevanceWeight: number;
  notes: string;
  validatedBy: string;
}

const CURATOR = "petarah-starter-curator (pending Guru BK & practitioner peer review)";

export const CROSSWALK_SEEDS: readonly CrosswalkSeed[] = [
  // Computing & Cyber
  { studyProgramCode: "PRG-S1-IF", occupationCode: "OCC-CYB-01", relevanceWeight: 0.95, notes: "Core CS security track", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-IF", occupationCode: "OCC-SFT-03", relevanceWeight: 1.0, notes: "Primary software architecture route", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-IF", occupationCode: "OCC-CLD-02", relevanceWeight: 0.85, notes: "Infrastructure & cloud ops", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-IF", occupationCode: "OCC-QA-33", relevanceWeight: 0.8, notes: "Quality automation pathway", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-SIBER", occupationCode: "OCC-CYB-01", relevanceWeight: 1.0, notes: "Direct applied security vocational counterpart", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-SIBER", occupationCode: "OCC-GRC-35", relevanceWeight: 0.8, notes: "Cyber governance & compliance", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D3-JRG", occupationCode: "OCC-NET-16", relevanceWeight: 1.0, notes: "Hands-on networking diploma", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D3-JRG", occupationCode: "OCC-CLD-02", relevanceWeight: 0.85, notes: "Entry infrastructure operations", validatedBy: CURATOR },
  { studyProgramCode: "PRG-CERT-CLD", occupationCode: "OCC-CLD-02", relevanceWeight: 0.9, notes: "Modular certification path", validatedBy: CURATOR },
  { studyProgramCode: "PRG-CERT-CLD", occupationCode: "OCC-NET-16", relevanceWeight: 0.85, notes: "Fast vocational entry", validatedBy: CURATOR },
  { studyProgramCode: "PRG-CERT-CLD", occupationCode: "OCC-QA-33", relevanceWeight: 0.72, notes: "Automation testing certification", validatedBy: CURATOR },

  // Information Systems & Data
  { studyProgramCode: "PRG-S1-SI", occupationCode: "OCC-DAT-04", relevanceWeight: 0.92, notes: "Enterprise data & governance", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-SI", occupationCode: "OCC-PM-26", relevanceWeight: 0.92, notes: "Product & transformation track", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-SI", occupationCode: "OCC-GRC-35", relevanceWeight: 0.88, notes: "IT governance & privacy", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-SI", occupationCode: "OCC-QA-33", relevanceWeight: 0.82, notes: "QA & systems audit", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-STAT", occupationCode: "OCC-DAT-04", relevanceWeight: 1.0, notes: "Applied statistics & analytics", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-STAT", occupationCode: "OCC-AKT-05", relevanceWeight: 0.9, notes: "Quantitative risk modeling", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-STAT", occupationCode: "OCC-BIZ-34", relevanceWeight: 0.82, notes: "Market research analytics", validatedBy: CURATOR },

  // Finance, Law & Governance
  { studyProgramCode: "PRG-S1-AKT", occupationCode: "OCC-AUD-06", relevanceWeight: 1.0, notes: "Core audit route", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-AKT", occupationCode: "OCC-TAX-07", relevanceWeight: 0.95, notes: "Tax & SME advisory", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-AKT", occupationCode: "OCC-GRC-35", relevanceWeight: 0.8, notes: "Financial risk & GRC", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-AKP", occupationCode: "OCC-AUD-06", relevanceWeight: 0.95, notes: "Applied public audit counterpart", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-AKP", occupationCode: "OCC-TAX-07", relevanceWeight: 0.88, notes: "Vocational tax practice", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-AKTU", occupationCode: "OCC-AKT-05", relevanceWeight: 1.0, notes: "Direct actuarial path", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-AKTU", occupationCode: "OCC-DAT-04", relevanceWeight: 0.82, notes: "Quantitative data modeling", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-HKM", occupationCode: "OCC-LAW-25", relevanceWeight: 1.0, notes: "Digital & regulatory law", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-HKM", occupationCode: "OCC-GRC-35", relevanceWeight: 0.86, notes: "UU PDP & privacy governance", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-HKM", occupationCode: "OCC-ESG-31", relevanceWeight: 0.72, notes: "Environmental & corporate compliance", validatedBy: CURATOR },

  // Business, Logistics & Communications
  { studyProgramCode: "PRG-S1-MNJ", occupationCode: "OCC-PM-26", relevanceWeight: 0.9, notes: "Business transformation", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-MNJ", occupationCode: "OCC-BIZ-34", relevanceWeight: 0.88, notes: "Market strategy", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-MNJ", occupationCode: "OCC-HR-23", relevanceWeight: 0.82, notes: "People & talent ops", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-MNJ", occupationCode: "OCC-SCM-09", relevanceWeight: 0.78, notes: "Operations management", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-LOG", occupationCode: "OCC-SCM-09", relevanceWeight: 1.0, notes: "Applied logistics counterpart", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-LOG", occupationCode: "OCC-OPS-08", relevanceWeight: 0.75, notes: "Industrial supply systems", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-IKM", occupationCode: "OCC-COM-29", relevanceWeight: 1.0, notes: "PR & crisis communication", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-IKM", occupationCode: "OCC-BIZ-34", relevanceWeight: 0.78, notes: "Audience & market research", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-DKV", occupationCode: "OCC-DKV-28", relevanceWeight: 1.0, notes: "Visual brand systems", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-DKV", occupationCode: "OCC-UX-27", relevanceWeight: 0.9, notes: "UI/UX & accessibility design", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D3-PAR", occupationCode: "OCC-HSP-30", relevanceWeight: 1.0, notes: "Vocational ecotourism path", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D3-PAR", occupationCode: "OCC-COM-29", relevanceWeight: 0.7, notes: "Hospitality guest relations", validatedBy: CURATOR },

  // Engineering, Energy, Trades & Environment
  { studyProgramCode: "PRG-S1-TS", occupationCode: "OCC-CIV-17", relevanceWeight: 1.0, notes: "Core civil infrastructure", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-TS", occupationCode: "OCC-ENV-11", relevanceWeight: 0.78, notes: "Water & drainage systems", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-TI", occupationCode: "OCC-OPS-08", relevanceWeight: 1.0, notes: "Process optimization", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-TI", occupationCode: "OCC-SCM-09", relevanceWeight: 0.9, notes: "Supply chain systems", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-TI", occupationCode: "OCC-ESG-31", relevanceWeight: 0.78, notes: "Green operations & ESG", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-TL", occupationCode: "OCC-ENV-11", relevanceWeight: 1.0, notes: "Environmental systems", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-TL", occupationCode: "OCC-ESG-31", relevanceWeight: 0.92, notes: "Sustainability reporting & audits", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-TL", occupationCode: "OCC-K3-10", relevanceWeight: 0.78, notes: "Industrial EHS crossover", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-ET", occupationCode: "OCC-ENE-12", relevanceWeight: 1.0, notes: "Renewable energy applied engineering", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-ET", occupationCode: "OCC-ENV-11", relevanceWeight: 0.8, notes: "Clean infrastructure", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-MEKA", occupationCode: "OCC-MEK-13", relevanceWeight: 1.0, notes: "Applied robotics & automation", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-MEKA", occupationCode: "OCC-ENE-12", relevanceWeight: 0.8, notes: "Energy control systems", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D3-ELEK", occupationCode: "OCC-ELK-14", relevanceWeight: 1.0, notes: "Factory instrumentation diploma", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D3-ELEK", occupationCode: "OCC-MEK-13", relevanceWeight: 0.85, notes: "Automation maintenance", validatedBy: CURATOR },
  { studyProgramCode: "PRG-CERT-HVAC", occupationCode: "OCC-HVAC-15", relevanceWeight: 1.0, notes: "Direct HVAC skilled-trade certification", validatedBy: CURATOR },
  { studyProgramCode: "PRG-CERT-HVAC", occupationCode: "OCC-ELK-14", relevanceWeight: 0.78, notes: "Industrial electrical maintenance", validatedBy: CURATOR },

  // Safety, Agriculture, Health, Psychology & Education
  { studyProgramCode: "PRG-S1-K3", occupationCode: "OCC-K3-10", relevanceWeight: 1.0, notes: "Primary EHS specialist", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-K3", occupationCode: "OCC-ESG-31", relevanceWeight: 0.8, notes: "ESG safety & compliance", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-K3", occupationCode: "OCC-K3-10", relevanceWeight: 1.0, notes: "Applied EHS vocational counterpart", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D4-K3", occupationCode: "OCC-CIV-17", relevanceWeight: 0.7, notes: "Site safety inspection", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-AGB", occupationCode: "OCC-AGR-18", relevanceWeight: 0.95, notes: "Sustainable agri-tech & business", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-AGB", occupationCode: "OCC-BIO-32", relevanceWeight: 0.8, notes: "Food quality value chain", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-KEP", occupationCode: "OCC-NUR-19", relevanceWeight: 1.0, notes: "Core nursing pathway", validatedBy: CURATOR },
  { studyProgramCode: "PRG-D3-RAD", occupationCode: "OCC-RAD-20", relevanceWeight: 1.0, notes: "Medical imaging diploma", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-GZ", occupationCode: "OCC-NUT-21", relevanceWeight: 1.0, notes: "Clinical nutrition pathway", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-GZ", occupationCode: "OCC-BIO-32", relevanceWeight: 0.82, notes: "Food safety & quality labs", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-PSI", occupationCode: "OCC-PSY-22", relevanceWeight: 1.0, notes: "Behavioral & org research", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-PSI", occupationCode: "OCC-HR-23", relevanceWeight: 0.88, notes: "People & talent operations", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-PSI", occupationCode: "OCC-UX-27", relevanceWeight: 0.76, notes: "Human-factors UX research", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-PGSD", occupationCode: "OCC-EDU-24", relevanceWeight: 1.0, notes: "Core educator & LX designer", validatedBy: CURATOR },
  { studyProgramCode: "PRG-S1-PGSD", occupationCode: "OCC-HR-23", relevanceWeight: 0.72, notes: "Corporate L&D transition", validatedBy: CURATOR },
];
