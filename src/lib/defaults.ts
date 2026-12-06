export interface ProgrammeItem {
  id: string;
  code: string;
  title: string;
  days: number;
  category: string;
  description: string;
  upcoming_date: string;
  is_active: boolean;
  is_featured: boolean;
}

export const DEFAULT_PROGRAMMES: ProgrammeItem[] = [
  { id: 'prog-lmt-100', code: 'LMT 100', title: 'Leadership Fundamentals & Team Management', days: 3, category: 'Leadership', description: 'Core leadership skills for team leads and managers.', upcoming_date: 'June 10-12, 2026', is_active: true, is_featured: true },
  { id: 'prog-lmt-101', code: 'LMT 101', title: 'Strategic Leadership & Corporate Governance', days: 3, category: 'Leadership', description: 'Strategic thinking, governance and board advisory skills.', upcoming_date: 'July 8-10, 2026', is_active: true, is_featured: false },
  { id: 'prog-lmt-102', code: 'LMT 102', title: 'Supervisory Skills & People Management', days: 2, category: 'Leadership', description: 'Practical supervisory skills for frontline managers.', upcoming_date: 'June 17-19, 2026', is_active: true, is_featured: false },
  { id: 'prog-cst-200', code: 'CST 200', title: 'Customer Service Excellence', days: 2, category: 'Customer Service', description: 'Active listening, complaint handling and service recovery.', upcoming_date: 'June 11-12, 2026', is_active: true, is_featured: true },
  { id: 'prog-cst-201', code: 'CST 201', title: 'Professional Communication & Business Writing', days: 2, category: 'Customer Service', description: 'Clear, effective written and verbal business communication.', upcoming_date: 'June 15-16, 2026', is_active: true, is_featured: false },
  { id: 'prog-hse-300', code: 'HSE 300', title: 'Workplace Health, Safety & Environment (Fundamentals)', days: 2, category: 'HSE', description: 'Core HSE principles, hazard identification and incident reporting.', upcoming_date: 'June 8-9, 2026', is_active: true, is_featured: true },
  { id: 'prog-hse-301', code: 'HSE 301', title: 'ISO 45001 — Occupational Health & Safety Lead Implementer', days: 3, category: 'HSE', description: 'Design and maintain OHS management systems to ISO 45001.', upcoming_date: 'July 15-17, 2026', is_active: true, is_featured: false },
  { id: 'prog-hse-303', code: 'HSE 303', title: 'Risk Assessment & Permit to Work Systems', days: 2, category: 'HSE', description: 'Hazard identification, risk matrices and PTW procedures.', upcoming_date: 'June 15-16, 2026', is_active: true, is_featured: false },
  { id: 'prog-aft-400', code: 'AFT 400', title: 'Finance for Non-Finance Managers', days: 3, category: 'Finance', description: 'Read financial statements, manage budgets and track KPIs.', upcoming_date: 'June 10-12, 2026', is_active: true, is_featured: true },
  { id: 'prog-aft-401', code: 'AFT 401', title: 'Budget Preparation & Cost Control', days: 2, category: 'Finance', description: 'Build and manage departmental budgets with confidence.', upcoming_date: 'July 13-14, 2026', is_active: true, is_featured: false },
  { id: 'prog-aft-402', code: 'AFT 402', title: 'Procurement & Supply Chain Management', days: 3, category: 'Finance', description: 'Procurement best practices, supplier management and contract fundamentals.', upcoming_date: 'June 24-26, 2026', is_active: true, is_featured: false },
  { id: 'prog-ddt-500', code: 'DDT 500', title: 'Advanced Records Management & Digitalisation', days: 3, category: 'Digital', description: 'EDMS configuration, metadata design and document workflow automation.', upcoming_date: 'June 15-17, 2026', is_active: true, is_featured: true },
  { id: 'prog-ddt-501', code: 'DDT 501', title: 'Asset Verification & Register Development', days: 2, category: 'Digital', description: 'Physical asset counting, QR/barcode tagging and register build.', upcoming_date: 'June 22-24, 2026', is_active: true, is_featured: false },
  { id: 'prog-ddt-502', code: 'DDT 502', title: 'ISO 9001:2015 QMS Lead Implementer', days: 5, category: 'Digital', description: 'Full QMS design, internal audit and certification readiness.', upcoming_date: 'June 23-27, 2026', is_active: true, is_featured: false },
  { id: 'prog-gen-600', code: 'GEN 600', title: 'Report Writing & Business Communication', days: 3, category: 'General', description: 'Structured report formats, executive summaries and professional writing.', upcoming_date: 'June 17-19, 2026', is_active: true, is_featured: false },
  { id: 'prog-gen-601', code: 'GEN 601', title: 'Time Management & Personal Effectiveness', days: 2, category: 'General', description: 'Prioritisation, delegation and high-performance work habits.', upcoming_date: 'June 22-23, 2026', is_active: true, is_featured: false },
  { id: 'prog-gen-602', code: 'GEN 602', title: 'Project Management Fundamentals', days: 3, category: 'General', description: 'Project planning, monitoring, risk management and closeout.', upcoming_date: 'June 25-27, 2026', is_active: true, is_featured: false },
];
