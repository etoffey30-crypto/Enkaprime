import { supabase } from './supabase';

export type ServiceGroup = 'principal' | 'supporting';

export interface PrimeItem {
  letter: string;
  title: string;
  description: string;
}

export interface HeroStatItem {
  value: string;
  label: string;
  small?: string;
}

export interface IndustryCardItem {
  id: string;
  title: string;
  desc: string;
  image: string;
  image_alt?: string;
  icon: string;
  is_active: boolean;
}

export interface WhyPartnerItem {
  id: string;
  title: string;
  desc: string;
}

export interface ServiceMeta {
  group: ServiceGroup;
  strategic_role: string;
  governance_note?: string;
}

export interface CmsService {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  short_description: string;
  long_description: string;
  image_url: string;
  components: string[];
  pain_points: string[];
  solutions: string[];
  benefits: string[];
  sort_order: number;
  is_active: boolean;
  service_group?: ServiceGroup;
  strategic_role?: string;
  governance_note?: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export const DEFAULT_PRIME_CORE_VALUES: PrimeItem[] = [
  {
    letter: 'P',
    title: 'Professionalism',
    description: 'Upholding technical rigour, ethical conduct, objectivity and accountability in every client engagement.',
  },
  {
    letter: 'R',
    title: 'Reliability',
    description: 'Delivering consistent, responsive and dependable operational outcomes that leadership teams can trust.',
  },
  {
    letter: 'I',
    title: 'Integrity',
    description: 'Operating with transparency, confidentiality and honest, evidence-informed advisory at all times.',
  },
  {
    letter: 'M',
    title: 'Mastery',
    description: 'Advancing deep capability in systems thinking, human factors, assurance and operational improvement.',
  },
  {
    letter: 'E',
    title: 'Excellence',
    description: 'Setting high standards in practical execution, system quality and measurable organisational resilience.',
  },
];

export const DEFAULT_PRIME_SYSTEMS_APPROACH: PrimeItem[] = [
  {
    letter: 'P',
    title: 'People',
    description: 'Understanding human capability, workload, competence and the workplace conditions shaping human performance.',
  },
  {
    letter: 'R',
    title: 'Risk',
    description: 'Identifying systemic hazards, operational vulnerabilities and practical controls before failures or incidents occur.',
  },
  {
    letter: 'I',
    title: 'Integration',
    description: 'Aligning people, processes, technology and governance across operational functions using SHELL-informed thinking.',
  },
  {
    letter: 'M',
    title: 'Management Systems',
    description: 'Establishing repeatable standards, operational assurance frameworks, documented controls and compliance routines.',
  },
  {
    letter: 'E',
    title: 'Evaluation',
    description: 'Monitoring real-world performance, learning from operations and driving continuous organisational resilience.',
  },
];

export const DEFAULT_HERO_STATS: HeroStatItem[] = [
  { value: '5', label: 'Practice & Service Areas' },
  { value: '2', label: 'Principal Consulting Practices' },
  { value: '4', label: 'Priority Safety-Critical Sectors' },
];

export const DEFAULT_INDUSTRIES_LIST: IndustryCardItem[] = [
  {
    id: 'ind-aviation',
    icon: 'Plane',
    title: 'Aviation',
    desc: 'System safety, human factors, safety management systems and operational resilience support for aviation operations.',
    image: 'https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Aviation operations and aircraft ground environment',
    is_active: true,
  },
  {
    id: 'ind-mining',
    icon: 'HardHat',
    title: 'Mining',
    desc: 'Human and organisational performance, hazard controls, operational assurance and safety culture support for mining operations.',
    image: 'https://images.pexels.com/photos/2101137/pexels-photo-2101137.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Mining and industrial extraction operations',
    is_active: true,
  },
  {
    id: 'ind-oil-gas',
    icon: 'Flame',
    title: 'Oil & Gas',
    desc: 'Process safety culture, human factors, management systems and assurance frameworks for high-consequence energy operations.',
    image: 'https://images.pexels.com/photos/257700/pexels-photo-257700.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Oil and gas industrial refinery infrastructure',
    is_active: true,
  },
  {
    id: 'ind-maritime',
    icon: 'Ship',
    title: 'Maritime Operations',
    desc: 'Operational safety, crew human factors, risk governance and assurance support across port and maritime environments.',
    image: 'https://images.pexels.com/photos/906982/pexels-photo-906982.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Maritime container port and vessel operations',
    is_active: true,
  },
  {
    id: 'ind-manufacturing',
    icon: 'Building',
    title: 'Manufacturing & Industrial Operations',
    desc: 'Reliable workflows, safety culture, asset lifecycle controls and ISO management system conformance.',
    image: 'https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Industrial operations and manufacturing team',
    is_active: true,
  },
  {
    id: 'ind-financial',
    icon: 'Landmark',
    title: 'Financial & Professional Services',
    desc: 'Governance, documentation, ISO operational controls and audit readiness for regulated environments.',
    image: 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Financial and professional services advisory team',
    is_active: true,
  },
  {
    id: 'ind-public',
    icon: 'Users2',
    title: 'Public Sector & NGOs',
    desc: 'Transparent institutional systems, compliant digital records and workforce capacity-building for public value.',
    image: 'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Public sector and institutional collaboration',
    is_active: true,
  },
  {
    id: 'ind-tech',
    icon: 'Database',
    title: 'Technology & Telecommunications',
    desc: 'Information security governance, digital records architecture, service continuity and high-performance teams.',
    image: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'Technology and telecommunications professionals',
    is_active: true,
  },
  {
    id: 'ind-sme',
    icon: 'Briefcase',
    title: 'SMEs & Growing Enterprises',
    desc: 'Practical management systems, records governance, asset control and people-capability support for structured growth.',
    image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1200',
    image_alt: 'SME leadership and enterprise planning session',
    is_active: true,
  },
];

export const DEFAULT_WHY_PARTNER_ITEMS: WhyPartnerItem[] = [
  {
    id: 'wp-1',
    title: 'SHELL-Informed Systems Thinking',
    desc: 'We examine the interactions between people, processes, technology and organisational conditions rather than considering individual errors in isolation.',
  },
  {
    id: 'wp-2',
    title: 'Qualified Specialist Collaboration',
    desc: 'Specialist engagements are undertaken with appropriately qualified technical leads, clearly defined delivery responsibilities and applicable sector permissions.',
  },
  {
    id: 'wp-3',
    title: 'Integrated Management Systems',
    desc: 'We support organisations in strengthening governance, operational controls, internal assurance and management systems to improve organisational effectiveness and resilience.',
  },
  {
    id: 'wp-4',
    title: 'Practical Implementation Support',
    desc: 'Our workforce training, records digitalisation and asset management support services help organisations translate documented requirements into effective operational practices.',
  },
  {
    id: 'wp-5',
    title: 'Commitment to PRIME Core Values',
    desc: 'Our consulting activities and specialist collaborations are guided by Professionalism, Reliability, Integrity, Mastery and Excellence.',
  },
];

export const DEFAULT_SERVICES_META: Record<string, ServiceMeta> = {
  'system-safety': {
    group: 'principal',
    strategic_role: 'Specialist brand differentiation',
    governance_note:
      'Specialist safety and human factors engagements are undertaken only after appropriately qualified technical leads, delivery scope and applicable sector permissions have been confirmed.',
  },
  iso: {
    group: 'principal',
    strategic_role: 'Core consulting practice',
  },
  training: {
    group: 'supporting',
    strategic_role: 'Cross-cutting capability development',
  },
  records: {
    group: 'supporting',
    strategic_role: 'Supporting operational service',
  },
  asset: {
    group: 'supporting',
    strategic_role: 'Supporting operational service',
  },
};

export const SITE_DEFAULT_SETTINGS: Record<string, string> = {
  // Hero
  hero_image: '/company1.jpg',
  hero_slides: JSON.stringify([
    '/company1.jpg',
    'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1600',
    'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1600',
    'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1600',
  ]),
  hero_title: 'Building Safer, More Resilient Organisations.',
  hero_badge_text: 'System Safety, Human Factors & Operational Resilience',
  hero_description:
    'Enka Prime Consulting Ltd helps organisations strengthen operational systems, improve human performance and build sustainable organisational resilience through management systems consulting, specialist-led advisory services and professional capacity development.',
  hero_rotator_words:
    'System Safety, Human Factors, Management Systems, Operational Assurance, Organisational Resilience',

  // CTA Banner Section
  cta_image: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg',
  cta_title: 'Explore Our',
  cta_discipline_highlight: 'Practice Areas',
  cta_description:
    'Explore our integrated consulting, training and capacity-building services designed to strengthen system safety, human performance, management systems and organisational resilience.',

  // Homepage About Preview
  about_image: 'https://images.pexels.com/photos/3184431/pexels-photo-3184431.jpeg',
  about_image_alt: 'Collaborative Systems Consulting',
  about_title: 'Who We Are',
  about_subtitle: 'Systems-Focused. Human-Centred.',
  about_description:
    'Enka Prime Consulting Ltd is a Ghana-based consulting, training and capacity-building firm focused on strengthening management systems and organisational performance, with a growing specialist focus on system safety, human factors and operational resilience.',
  about_extended:
    'Our approach is grounded in the understanding that sustainable safety and organisational performance depend on the interaction between people, processes, technology and organisational conditions.\n\nGuided by our SHELL-informed P.R.I.M.E. Systems Approach™, we combine systems thinking, practical management systems improvement, targeted training, capacity development and appropriately qualified specialist collaboration to address operational challenges and strengthen organisational resilience.',
  about_bullets:
    'System Safety & Human Factors, Management Systems & Operational Assurance, Training & Capacity Building, Records Digitalisation & Document Management Systems, Asset Tagging & Asset Register Development',
  about_pull_quote:
    'Sustainable safety and organisational performance depend not only on individual competence and compliance, but also on the quality of the systems and organisational conditions within which people work.',

  // Homepage Section Labels & Headings
  hero_stats: JSON.stringify(DEFAULT_HERO_STATS),
  expertise_section_label: 'Our Expertise',
  expertise_section_heading: 'Consulting Practices & Supporting Services',
  expertise_section_description:
    'Led by two principal consulting practices and supported by three cross-cutting operational and capacity-building services.',
  industries_section_label: 'Sectors We Serve',
  industries_section_heading: 'Industries & Markets',
  industries_section_description:
    'Our strategic focus is on safety-critical industries, supported by management systems, operational assurance and capacity-building solutions for regulated institutions and growing enterprises across Ghana and the wider West African region.',
  industries_list: JSON.stringify(DEFAULT_INDUSTRIES_LIST),
  why_partner_label: 'The Enka Prime Advantage',
  why_partner_heading: 'Why Partner With Enka Prime?',
  why_partner_items: JSON.stringify(DEFAULT_WHY_PARTNER_ITEMS),

  // About Page Hero & Story
  about_hero_image: 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg',
  about_page_title: 'About Enka Prime Consulting Ltd',
  about_page_subtitle: 'Connecting People, Systems, Safety and Organisational Performance.',
  about_story_heading: 'Built on Experience. Driven by Systems Thinking.',
  about_story_description:
    'Enka Prime Consulting Ltd is a Ghana-based management consulting and capacity-building firm with a foundation in management systems, operational improvement and professional development, and a growing specialist focus on system safety, human factors and operational resilience.\n\nEstablished in 2026, we help organisations strengthen their systems, improve human and organisational performance, enhance compliance and build the capabilities required for safer, more effective and resilient operations.',
  about_story_extended:
    'Our philosophy is grounded in the understanding that sustainable safety and organisational performance depend on the interaction between people, processes, technology and the conditions within which work is performed.\n\nThrough our SHELL-informed P.R.I.M.E. Systems Approach™ — People, Risk, Integration, Management Systems and Evaluation — we combine systems thinking, practical implementation, targeted capacity development and appropriately qualified specialist collaboration to address organisational challenges.\n\nOur strategic direction is focused on aviation, mining, oil and gas, maritime and other safety-critical industries, complemented by our existing services in ISO management systems implementation and audit support, records digitalisation, document management, asset tagging, asset register development and tailored corporate training.',
  about_tagline: 'Building systems today for resilient organisations tomorrow.',
  about_mission:
    'To strengthen operational systems and human performance through evidence-informed consulting, management system improvement, professional capacity development and appropriately qualified specialist collaboration.',
  about_vision:
    'To become a trusted Ghana-based specialist consultancy advancing system safety, human performance and operational resilience across Ghana and the wider West African region.',

  // Brand Differentiators (editable JSON lists)
  prime_core_values: JSON.stringify(DEFAULT_PRIME_CORE_VALUES),
  prime_systems_approach: JSON.stringify(DEFAULT_PRIME_SYSTEMS_APPROACH),
  services_meta: JSON.stringify(DEFAULT_SERVICES_META),

  // Contact Page Content
  contact_hero_image: 'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg',
  contact_page_title: "Let's Discuss Your Organisation's Needs",
  contact_page_subtitle:
    'Whether you are looking to enhance safety and human performance, strengthen management systems, develop workforce capability or improve operational effectiveness, we welcome the opportunity to understand your needs and explore practical, sustainable solutions.',
  contact_email: 'info@enkaprime.com',
  contact_phone: '+233 20 076 9146',
  contact_website: 'www.enkaprime.com',
  contact_location: 'In-House — Nationwide Delivery (Ghana & West Africa)',

  // Download Banner & Footer / Identity
  download_banner: JSON.stringify({
    is_active: true,
    link_text: 'Click here',
    text: 'to download the 2026 Enka Prime Training Calendar',
    cta_link: '',
    file_data: '',
    file_name: '',
  }),
  site_title: 'Enka Prime Consulting Ltd | System Safety, Human Factors & Management Systems',
  footer_description:
    'Enka Prime Consulting Ltd is a Ghana-based consulting and capacity-building firm focused on system safety, human factors, management systems and operational resilience.',
  footer_tagline: 'Building systems today for resilient organisations tomorrow.',
  header_logo: '/biglogo.png',
  footer_logo: '/white-enka-prime-logo.png',
  facebook_url: 'https://web.facebook.com/profile.php?id=61583772788947',
  linkedin_url: 'https://www.linkedin.com/company/112230912/',
  whatsapp_url: 'https://wa.me/233200769146',
};

export const DEFAULT_SERVICES_LIST: CmsService[] = [
  {
    id: '00000000-0000-4000-8000-000000000101',
    slug: 'system-safety',
    title: 'System Safety & Human Factors',
    tagline: 'Integrating human factors, safety management and organisational learning across safety-critical operations.',
    short_description:
      'Specialist-led advisory and capacity development in human factors, systems-based accident and incident investigation, safety management, human and organisational performance, and organisational learning.',
    long_description:
      'Our System Safety & Human Factors practice supports organisations operating in high-consequence and operational environments—such as aviation, mining, oil and gas, maritime and energy—to understand how workplace systems, human capability and organisational conditions interact. Specialist safety and human factors engagements are undertaken only after appropriately qualified technical leads, delivery scope and applicable sector permissions have been confirmed.',
    image_url: 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg',
    sort_order: 1,
    is_active: true,
    service_group: 'principal',
    strategic_role: 'Specialist brand differentiation',
    governance_note: DEFAULT_SERVICES_META['system-safety'].governance_note,
    components: [
      'Human Factors & Ergonomics (HFE) operational integration aligned with SHELL-informed frameworks',
      'Systems-based accident, incident and near-miss investigation support (beyond blame)',
      'Safety Management System (SMS) design, maturity review and operational assurance',
      'Human & Organisational Performance (HOP) diagnostics and learning reviews',
      'Organisational learning frameworks, safety culture workshops and leadership alignment',
      'Scoped collaboration with appropriately qualified technical specialists and sector leads',
    ],
    pain_points: [
      'Recurring incidents treated solely as individual human error rather than systemic conditions',
      'Compliance-on-paper safety systems disconnected from how frontline work is actually performed',
      'Fragmented communication between operational teams, procedures, equipment and leadership',
      'Investigation reports that stop at disciplinary action instead of organisational learning',
      'Weak operational assurance visibility across high-risk, safety-critical interfaces',
    ],
    solutions: [
      'Confirm qualified technical lead oversight, clear delivery scope and required sector permissions prior to engagement',
      'Apply our SHELL-informed P.R.I.M.E. Systems Approach™ to map people, procedures, equipment and conditions',
      'Facilitate structured, non-punitive learning reviews and systemic root-cause analyses',
      'Align safety management controls with practical frontline work realities and operational risk profiles',
      'Build internal leadership and workforce capability in human performance and safety assurance',
    ],
    benefits: [
      'Proactive identification of systemic hazards before incidents occur',
      'Stronger operational safety margins and human performance reliability',
      'Clearer learning loops that translate incident insights into lasting system improvements',
      'Improved alignment between procedures, technology and real operational conditions',
      'Higher stakeholder confidence across safety-critical and regulated industries',
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000102',
    slug: 'iso',
    title: 'Management Systems & Operational Assurance',
    tagline: 'Integrated management systems, ISO readiness and operational controls that strengthen resilience.',
    short_description:
      'ISO management systems implementation, internal audit support, integrated management systems, operational controls, process improvement and organisational resilience.',
    long_description:
      'We partner with organisations to build practical, audit-ready management systems and operational assurance frameworks across ISO 9001, ISO 14001, ISO 45001 and ISO 27001 — reducing operational friction while embedding measurable consistency.',
    image_url: 'https://images.pexels.com/photos/5716001/pexels-photo-5716001.jpeg',
    sort_order: 2,
    is_active: true,
    service_group: 'principal',
    strategic_role: 'Core consulting practice',
    components: [
      'ISO gap analysis and readiness roadmaps (ISO 9001, 14001, 45001, 27001)',
      'Integrated Management Systems (IMS) architecture and alignment',
      'Operational control design, process mapping and Standard Operating Procedures (SOPs)',
      'Internal audit programme design, execution and CAPA governance',
      'Operational assurance reviews and management review facilitation',
      'Pre-certification readiness assessments and external audit support',
    ],
    pain_points: [
      'Unclear processes — teams operating from informal habits rather than defined controls',
      'Repeated operational errors and rework with weak root-cause follow-through',
      'Clients, regulators or tenders requiring verified ISO management system conformance',
      'Siloed quality, safety and compliance frameworks creating duplicated work',
      'Audit findings closing slowly with no sustained operational learning',
    ],
    solutions: [
      'Establish an accurate baseline through structured management system gap assessments',
      'Streamline overlapping quality, OHS and environmental controls into one integrated framework',
      'Co-develop usable SOPs, risk registers and assurance routines that frontline teams actually follow',
      'Train internal auditors and process owners to sustain conformance independently',
      'Guide leadership through pre-certification reviews and continual improvement cycles',
    ],
    benefits: [
      'Audit-ready ISO and integrated management systems that win institutional trust',
      'Reduced operational rework, variation and compliance exposure',
      'Single cohesive governance rhythm replacing fragmented spreadsheets and policies',
      'Stronger organisational resilience and operational assurance across sites',
      'Competitive advantage in regulated procurement and international tenders',
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000103',
    slug: 'training',
    title: 'Training & Capacity Building',
    tagline: 'Workforce competence and operational capability that stick.',
    short_description:
      'Tailored professional development programmes designed to strengthen workforce competence, leadership, operational performance, safety awareness and management systems capability.',
    long_description:
      'Bespoke corporate training across leadership, safety awareness, management systems, finance, customer excellence and digital workflows — designed around your operational reality and delivered in-house or through focused cohorts.',
    image_url: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg',
    sort_order: 3,
    is_active: true,
    service_group: 'supporting',
    strategic_role: 'Cross-cutting capability development',
    components: [
      'Training needs assessment and workforce capability gap analysis',
      'Customised programme design aligned with operational and safety goals',
      'Leadership, supervisory and management development programmes',
      'Safety awareness, human performance and HSE capability building',
      'Management systems, internal auditor and ISO awareness training',
      'Finance for non-finance managers, customer service and digital productivity',
      'Post-training evaluation and workplace transfer reinforcement',
    ],
    pain_points: [
      'Generic off-the-shelf courses disconnected from real workplace systems and hazards',
      'Training completed with no measurable change in daily behaviour or performance',
      'Leadership and supervisory gaps undermining team accountability',
      'Inconsistent safety and compliance awareness across operational departments',
      'High cost of sending multiple staff to external public venues',
    ],
    solutions: [
      'Conduct structured capability diagnostics before designing curriculum',
      'Use your organisation’s real procedures, scenarios and terminology in every module',
      'Deliver practical, interactive sessions in-house or via targeted cohorts',
      'Equip supervisors and managers to reinforce new practices back on the job',
      'Evaluate competence gains and operational impact after delivery',
    ],
    benefits: [
      'Immediately applicable workplace skills and stronger safety & quality awareness',
      'Consistent capability standards across departments and operational teams',
      'Cost-effective team delivery at your premises or preferred schedule',
      'Higher staff engagement, leadership bench strength and operational reliability',
      'Visible improvement in audit readiness and daily execution discipline',
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000104',
    slug: 'records',
    title: 'Records Digitalisation & Document Management Systems',
    tagline: 'Turning paper trails into structured, governed digital intelligence.',
    short_description:
      'Records classification, document digitalisation, indexing, secure retrieval, document management systems implementation and information governance support.',
    long_description:
      'We transform paper-heavy filing systems into structured, searchable digital repositories. Our team handles classification frameworks, scanning, metadata indexing, role-based access controls, retention governance and DMS deployment.',
    image_url: 'https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg',
    sort_order: 4,
    is_active: true,
    service_group: 'supporting',
    strategic_role: 'Supporting operational service',
    components: [
      'Records audit, classification taxonomy and information governance framework',
      'Controlled document digitalisation, QA checks and metadata indexing',
      'Document Management System (DMS) architecture and deployment',
      'Workflow automation for document routing, approvals and version control',
      'Role-based access permissions and audit trail logging',
      'Retention schedules, archiving policies and staff DMS enablement',
    ],
    pain_points: [
      'Critical physical records scattered across cabinets with slow retrieval',
      'Lost or damaged documents creating regulatory, legal and audit risks',
      'Staff unknowingly using outdated SOPs or contracts due to missing version control',
      'Distributed teams unable to retrieve verified records securely and quickly',
      'No structured retention schedule causing compliance exposure and clutter',
    ],
    solutions: [
      'Audit existing repositories to classify, prioritise and index records accurately',
      'Establish a clean functional taxonomy aligned with operational departments',
      'Configure cloud or on-premise DMS tools with searchable metadata and permissions',
      'Automate document review, approval and retention lifecycles',
      'Train staff on document control protocols and ongoing information governance',
    ],
    benefits: [
      'Rapid, accurate document retrieval — cutting search time dramatically',
      'Complete version history and defensible audit trails',
      'Stronger regulatory compliance and business continuity protection',
      'Controlled, secure remote access for authorised personnel',
      'Recovered office space and lower physical archiving costs',
    ],
  },
  {
    id: '00000000-0000-4000-8000-000000000105',
    slug: 'asset',
    title: 'Asset Tagging & Asset Register Development',
    tagline: 'End-to-end physical and financial visibility over every institutional asset.',
    short_description:
      'Physical asset verification, barcode and QR code tagging, asset register development, reconciliation and asset information management support.',
    long_description:
      'Complete asset information lifecycle support from physical verification through durable barcode/QR tagging, structured asset register build, finance reconciliation and movement tracking protocols.',
    image_url: 'https://images.pexels.com/photos/6169668/pexels-photo-6169668.jpeg',
    sort_order: 5,
    is_active: true,
    service_group: 'supporting',
    strategic_role: 'Supporting operational service',
    components: [
      'Physical asset verification, condition assessment and location mapping',
      'Durable barcode or QR code tagging across equipment, fleet and facilities',
      'Structured asset register design aligned with accounting classifications',
      'Reconciliation between physical asset counts and financial ledgers',
      'Custodian assignment, transfer and disposal governance workflows',
      'Team training on ongoing asset information management',
    ],
    pain_points: [
      'No reliable central register of what assets the organisation owns or where they sit',
      'Discrepancies between physical equipment counts and financial statements',
      'Unexplained asset losses, transfers or unrecorded disposals',
      'External audits delayed by incomplete or inconsistent fixed asset schedules',
      'Equipment replaced prematurely or missed for maintenance due to missing lifecycle data',
    ],
    solutions: [
      'Deploy verification teams to inspect, count and catalogue every physical asset',
      'Apply durable barcode or QR asset tags tied to unique register IDs',
      'Reconcile physical records cleanly against finance charts of accounts',
      'Implement clear transfer, custodian sign-off and disposal procedures',
      'Equip management with an organised, audit-ready asset information register',
    ],
    benefits: [
      'Clean, verified, audit-ready fixed asset registers',
      'Reduced shrinkage, loss and unrecorded asset movements',
      'Accurate depreciation schedules and financial statement integrity',
      'Faster internal and external audit cycles',
      'Better capital replacement planning and departmental accountability',
    ],
  },
];

export const DEFAULT_TRAININGS_LIST = [
  {
    id: '00000000-0000-4000-8000-000000000201',
    title: 'Advanced Records Management & Digitalisation',
    short_summary: 'Master the transition from physical to governed digital records.',
    synopsis: 'Covers EDMS configuration, metadata design, access controls, and audit compliance.',
    image_url: 'https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg',
    category: 'Digital',
    duration: '3 Days',
    is_active: true,
    sort_order: 1,
  },
  {
    id: '00000000-0000-4000-8000-000000000202',
    title: 'Executive Leadership & Corporate Governance',
    short_summary: 'Empower senior management with systems thinking and governance tools.',
    synopsis: 'Strategic planning, ethical oversight, risk governance, and organisational resilience.',
    image_url: 'https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg',
    category: 'Leadership',
    duration: '3 Days',
    is_active: true,
    sort_order: 2,
  },
  {
    id: '00000000-0000-4000-8000-000000000203',
    title: 'Human Factors & Operational Safety Awareness',
    short_summary: 'Understand how systems and human conditions shape operational safety.',
    synopsis: 'Practical introduction to SHELL-informed human factors, safety culture and organisational learning.',
    image_url: 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg',
    category: 'HSE',
    duration: '2 Days',
    is_active: true,
    sort_order: 3,
  },
];

export function parsePrimeItems(raw: string | undefined, fallback: PrimeItem[]): PrimeItem[] {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => ({
        letter: String(item.letter || fallback[idx]?.letter || '').trim(),
        title: String(item.title || fallback[idx]?.title || '').trim(),
        description: String(item.description || '').trim(),
      }));
    }
  } catch {
    // ignore malformed JSON
  }
  return fallback;
}

export function parseHeroStats(raw: string | undefined): HeroStatItem[] {
  if (!raw) return DEFAULT_HERO_STATS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item) => ({
        value: String(item.value ?? '').trim(),
        label: String(item.label ?? '').trim(),
        small: item.small ? String(item.small).trim() : '',
      }));
    }
  } catch {
    // ignore
  }
  return DEFAULT_HERO_STATS;
}

export function parseIndustriesList(raw: string | undefined): IndustryCardItem[] {
  if (!raw) return DEFAULT_INDUSTRIES_LIST;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => ({
        id: String(item.id || `ind-${idx + 1}`),
        icon: String(item.icon || 'Briefcase'),
        title: String(item.title || '').trim(),
        desc: String(item.desc || '').trim(),
        image: String(item.image || ''),
        image_alt: item.image_alt ? String(item.image_alt) : String(item.title || ''),
        is_active: item.is_active !== false,
      }));
    }
  } catch {
    // ignore
  }
  return DEFAULT_INDUSTRIES_LIST;
}

export function parseWhyPartnerItems(raw: string | undefined): WhyPartnerItem[] {
  if (!raw) return DEFAULT_WHY_PARTNER_ITEMS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => ({
        id: String(item.id || `wp-${idx + 1}`),
        title: String(item.title || '').trim(),
        desc: String(item.desc || '').trim(),
      }));
    }
  } catch {
    // ignore
  }
  return DEFAULT_WHY_PARTNER_ITEMS;
}

export function parseServicesMeta(raw: string | undefined): Record<string, ServiceMeta> {
  if (!raw) return DEFAULT_SERVICES_META;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...DEFAULT_SERVICES_META, ...parsed };
    }
  } catch {
    // ignore malformed JSON
  }
  return DEFAULT_SERVICES_META;
}

export function mergeServiceWithMeta(
  svc: any,
  metaMap: Record<string, ServiceMeta> = DEFAULT_SERVICES_META
): CmsService {
  const slug = String(svc.slug || '').trim();
  const meta = metaMap[slug] || DEFAULT_SERVICES_META[slug];
  const group: ServiceGroup =
    svc.service_group === 'principal' || svc.service_group === 'supporting'
      ? svc.service_group
      : meta?.group || (slug === 'system-safety' || slug === 'iso' ? 'principal' : 'supporting');

  return {
    id: String(svc.id || createUuid()),
    slug,
    title: String(svc.title || ''),
    tagline: String(svc.tagline || ''),
    short_description: String(svc.short_description || ''),
    long_description: String(svc.long_description || ''),
    image_url: String(svc.image_url || ''),
    components: Array.isArray(svc.components) ? svc.components : [],
    pain_points: Array.isArray(svc.pain_points) ? svc.pain_points : [],
    solutions: Array.isArray(svc.solutions) ? svc.solutions : [],
    benefits: Array.isArray(svc.benefits) ? svc.benefits : [],
    sort_order: typeof svc.sort_order === 'number' ? svc.sort_order : Number(svc.sort_order) || 0,
    is_active: svc.is_active !== false,
    service_group: group,
    strategic_role: svc.strategic_role || meta?.strategic_role || (group === 'principal' ? 'Principal Consulting Practice' : 'Supporting Service'),
    governance_note: svc.governance_note ?? meta?.governance_note,
  };
}

export function sortCmsServices(list: CmsService[]): CmsService[] {
  return [...list].sort((a, b) => {
    const gA = a.service_group === 'principal' ? 0 : 1;
    const gB = b.service_group === 'principal' ? 0 : 1;
    if (gA !== gB) return gA - gB;
    return (a.sort_order || 0) - (b.sort_order || 0);
  });
}

// ── Live Supabase CRUD Helpers ────────────────────────────────────────────────

export async function fetchSiteSettingsFromSupabase(): Promise<{
  settings: Record<string, string> | null;
  error?: string;
}> {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('key, value');

    if (error) {
      return { settings: null, error: error.message };
    }

    const map: Record<string, string> = {};
    (data || []).forEach((row: { key?: string; value?: string }) => {
      if (row.key) map[row.key] = row.value ?? '';
    });
    return { settings: map };
  } catch (err: any) {
    return { settings: null, error: err?.message || 'Failed to load site settings' };
  }
}

export async function upsertSiteSettingsToSupabase(
  updates: Record<string, string>
): Promise<{ ok: boolean; error?: string }> {
  try {
    const rows = Object.entries(updates)
      .filter(([key, value]) => Boolean(key) && typeof value === 'string')
      .map(([key, value]) => ({
        key,
        value,
        updated_at: new Date().toISOString(),
      }));

    if (rows.length === 0) return { ok: true };

    const { error } = await supabase
      .from('site_settings')
      .upsert(rows, { onConflict: 'key' });

    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to sync settings to Supabase' };
  }
}

export async function fetchServicesFromSupabase(
  activeOnly = false,
  metaMap?: Record<string, ServiceMeta>
): Promise<{ services: CmsService[] | null; error?: string }> {
  try {
    let query = supabase
      .from('services')
      .select('*')
      .order('sort_order', { ascending: true });

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) {
      return { services: null, error: error.message };
    }

    const resolvedMeta = metaMap || DEFAULT_SERVICES_META;
    const mapped = (data || []).map((row: any) => mergeServiceWithMeta(row, resolvedMeta));
    return { services: sortCmsServices(mapped) };
  } catch (err: any) {
    return { services: null, error: err?.message || 'Failed to load services' };
  }
}

export async function upsertServiceToSupabase(
  svc: Partial<CmsService>
): Promise<{ data: CmsService | null; error?: string }> {
  try {
    const cleanSlug = String(svc.slug || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '');

    if (!cleanSlug) {
      return { data: null, error: 'Service slug is required' };
    }

    const payload = {
      slug: cleanSlug,
      title: String(svc.title || '').trim(),
      tagline: String(svc.tagline || ''),
      short_description: String(svc.short_description || ''),
      long_description: String(svc.long_description || ''),
      image_url: String(svc.image_url || ''),
      components: Array.isArray(svc.components) ? svc.components : [],
      pain_points: Array.isArray(svc.pain_points) ? svc.pain_points : [],
      solutions: Array.isArray(svc.solutions) ? svc.solutions : [],
      benefits: Array.isArray(svc.benefits) ? svc.benefits : [],
      sort_order: typeof svc.sort_order === 'number' ? svc.sort_order : Number(svc.sort_order) || 0,
      is_active: svc.is_active !== false,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('services')
      .upsert(payload, { onConflict: 'slug' })
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }

    return {
      data: mergeServiceWithMeta({
        ...data,
        service_group: svc.service_group,
        strategic_role: svc.strategic_role,
        governance_note: svc.governance_note,
      }),
    };
  } catch (err: any) {
    return { data: null, error: err?.message || 'Failed to sync service' };
  }
}

export async function deleteServiceFromSupabase(
  svc: { id?: string; slug?: string }
): Promise<{ ok: boolean; error?: string }> {
  try {
    let query = supabase.from('services').delete();
    if (isValidUuid(svc.id)) {
      query = query.eq('id', svc.id);
    } else if (svc.slug) {
      query = query.eq('slug', svc.slug);
    } else {
      return { ok: true };
    }
    const { error } = await query;
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to delete service' };
  }
}

export async function fetchTrainingsFromSupabase(activeOnly = false): Promise<{
  trainings: any[] | null;
  error?: string;
}> {
  try {
    let query = supabase.from('trainings').select('*').order('sort_order', { ascending: true });
    if (activeOnly) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) return { trainings: null, error: error.message };
    return { trainings: data || [] };
  } catch (err: any) {
    return { trainings: null, error: err?.message || 'Failed to load trainings' };
  }
}

export async function upsertTrainingToSupabase(t: any): Promise<{ data: any | null; error?: string }> {
  try {
    const payload: Record<string, any> = {
      title: String(t.title || '').trim(),
      short_summary: String(t.short_summary || ''),
      synopsis: String(t.synopsis || ''),
      image_url: String(t.image_url || ''),
      category: String(t.category || 'General'),
      duration: String(t.duration || '2 Days'),
      sort_order: typeof t.sort_order === 'number' ? t.sort_order : Number(t.sort_order) || 0,
      is_active: t.is_active !== false,
      updated_at: new Date().toISOString(),
    };
    if (isValidUuid(t.id)) {
      payload.id = t.id;
    }

    const { data, error } = await supabase
      .from('trainings')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();

    if (error) return { data: null, error: error.message };
    return { data };
  } catch (err: any) {
    return { data: null, error: err?.message || 'Failed to sync training' };
  }
}

export async function deleteTrainingFromSupabase(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!isValidUuid(id)) return { ok: true };
  try {
    const { error } = await supabase.from('trainings').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to delete training' };
  }
}

export async function fetchProgrammesFromSupabase(activeOnly = false): Promise<{
  programmes: any[] | null;
  error?: string;
}> {
  try {
    let query = supabase
      .from('programmes')
      .select('*')
      .order('category', { ascending: true })
      .order('code', { ascending: true });
    if (activeOnly) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) return { programmes: null, error: error.message };
    return { programmes: data || [] };
  } catch (err: any) {
    return { programmes: null, error: err?.message || 'Failed to load programmes' };
  }
}

export async function upsertProgrammeToSupabase(p: any): Promise<{ data: any | null; error?: string }> {
  try {
    const code = String(p.code || '').trim();
    if (!code) return { data: null, error: 'Programme code is required' };
    const payload = {
      code,
      title: String(p.title || '').trim(),
      days: typeof p.days === 'number' ? p.days : parseInt(String(p.days || '1'), 10) || 1,
      category: String(p.category || 'General'),
      description: String(p.description || ''),
      upcoming_date: String(p.upcoming_date || ''),
      image_url: String(p.image_url || ''),
      is_active: p.is_active !== false,
      is_featured: Boolean(p.is_featured),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('programmes')
      .upsert(payload, { onConflict: 'code' })
      .select()
      .single();
    if (error) return { data: null, error: error.message };
    return { data };
  } catch (err: any) {
    return { data: null, error: err?.message || 'Failed to sync programme' };
  }
}

export async function deleteProgrammeFromSupabase(p: { id?: string; code?: string }): Promise<{ ok: boolean; error?: string }> {
  try {
    let query = supabase.from('programmes').delete();
    if (isValidUuid(p.id)) {
      query = query.eq('id', p.id);
    } else if (p.code) {
      query = query.eq('code', p.code);
    } else {
      return { ok: true };
    }
    const { error } = await query;
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Failed to delete programme' };
  }
}
