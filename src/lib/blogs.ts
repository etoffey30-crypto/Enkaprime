import { supabase } from './supabase';

export interface BlogArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  featured_image_url: string;
  slug: string;
  is_published: boolean;
  published_at: string;
  sort_order: number;
  category?: string;
}

export const BLOG_CATEGORIES = ['All', 'Training', 'Leadership', 'Compliance', 'Digital', 'Services'];

export const FALLBACK_BLOGS: BlogArticle[] = [
  {
    id: 'fb-t1',
    title: 'Why In-House Training Delivers Greater ROI Than Public Workshops',
    excerpt: 'Sending staff to public training events is costly and often irrelevant. Discover why customised in-house programmes produce measurable results and deeper behavioural change across your organisation.',
    content: `Organisations across Africa spend billions every year on training, yet studies consistently show that less than 20% of workshop content is retained and applied after 30 days. Why? Because generic public programmes are designed for the lowest common denominator, not for your specific culture, challenges, or strategic goals.

### The Case for In-House, Customised Training

In-house training programmes are delivered at your facility, using your real-world scenarios, your terminology, and your people. This context makes learning immediately applicable — not abstract theory that participants struggle to connect to daily work.

### Key Advantages of In-House Delivery

1. **Customised Content:** Every module is tailored to address your actual challenges. A bank's customer service training looks very different from a manufacturer's, and it should be treated that way.
2. **Peer-to-Peer Learning:** When an entire department learns together, cross-functional understanding grows. Colleagues share challenges, align on solutions, and hold each other accountable after the training.
3. **Cost Efficiency at Scale:** Once you train 10 or more staff, the per-head cost of in-house training almost always beats equivalent public programmes, often at a ratio of 3:1.
4. **Management Alignment:** Senior leaders can attend or observe, ensuring that what is taught aligns with company direction and can be reinforced in performance conversations.

### What Enka Prime Delivers

Our in-house training catalogue spans Leadership & Management, Customer Excellence, Health, Safety & Environment (HSE), Finance for Non-Finance Managers, Digital Literacy, and much more. Every programme is preceded by a needs assessment to ensure the content hits the mark.

The result: measurable behavioural change, improved team performance, and a clear return on your training investment.`,
    featured_image_url: 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg',
    slug: 'in-house-training-roi',
    is_published: true,
    published_at: '2026-06-10T08:00:00Z',
    sort_order: 1,
    category: 'Training',
  },
  {
    id: 'fb-t2',
    title: 'Building a Leadership Pipeline: Training Your Next Generation of Managers',
    excerpt: 'Every high-performing organisation is only as strong as its leadership bench. Learn how structured management development programmes prevent talent gaps and drive succession readiness.',
    content: `Leadership vacuums are silent killers of organisational growth. When a senior manager departs unexpectedly, companies without a prepared successor often experience productivity losses, team anxiety, and cultural drift for months — sometimes years.

The solution is a proactive Leadership Pipeline: a deliberate, structured programme that identifies high-potential employees and equips them with the managerial competencies they need before they are placed in leadership roles.

### The Three Levels of Leadership Development

1. **Individual Contributor to Team Leader:** The first transition is often the hardest. New supervisors must shift from doing work themselves to enabling others. Our training at this level focuses on delegation, coaching conversations, and setting performance expectations.
2. **Team Leader to Departmental Manager:** At this level, participants learn to think strategically, manage budgets, resolve conflicts, and communicate across functions. Business acumen and emotional intelligence become critical success factors.
3. **Department Manager to Senior Executive:** Future executives must understand organisational design, stakeholder management, risk governance, and how to lead through uncertainty and change.

### Measuring Leadership Development Impact

Unlike many soft-skills programmes, leadership development impact can be measured:

* **360-degree feedback** collected before and 6 months after the programme reveals measurable shifts in management behaviour.
* **Succession readiness scores** tracked by HR show how quickly bench strength is building.
* **Retention rates** for high-potential employees who receive investment in their growth consistently exceed those who don't.

Enka Prime's Leadership & Management Development programmes are built on these principles. We partner with your HR team to identify the right cohort, design the right curriculum, and measure what matters.`,
    featured_image_url: 'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg',
    slug: 'leadership-pipeline-training',
    is_published: true,
    published_at: '2026-06-07T10:30:00Z',
    sort_order: 2,
    category: 'Leadership',
  },
  {
    id: 'fb-t3',
    title: 'Customer Service Excellence: How Training Transforms Your Frontline Staff',
    excerpt: 'One poor service interaction can lose a customer forever. How targeted training in emotional intelligence, active listening, and complaint handling turns frontline teams into loyalty builders.',
    content: `Research from the Harvard Business Review shows that customers who have had a positive service recovery experience become more loyal than customers who never had a problem at all. This insight is the foundation of world-class customer service training: it's not about scripted smiles, it's about genuine empathy and skilled resolution.

### The Real Skills Behind Service Excellence

Exceptional customer service is a craft. It requires a specific, learnable set of competencies:

1. **Active Listening:** Staff must be trained to listen for what is not being said — the frustration beneath a complaint, the hesitation behind a request. Active listening techniques, practised through role-play, build this muscle.
2. **Emotional Intelligence (EQ):** High-EQ frontline staff can regulate their own reactions to difficult customers while still meeting the customer's emotional need to feel heard and valued.
3. **Structured Problem Solving:** A consistent framework (such as Acknowledge, Clarify, Explore, Resolve, Follow-up) ensures that every complaint is handled methodically, not reactively.
4. **Brand Representation:** Every customer interaction is a brand statement. Training helps staff understand the link between their personal service behaviour and the organisation's reputation.

### The Business Case

* Organisations with highly engaged customer-facing staff show **63% lower customer churn** rates.
* A trained team handles escalations faster, reducing the cost-per-resolution by up to 40%.
* Customer satisfaction scores (NPS, CSAT) consistently improve within 90 days of targeted service training.

Enka Prime's Customer Service Excellence programmes are available for retail, banking, hospitality, healthcare, and government-facing teams. We combine classroom learning with live service audits and follow-up coaching to embed lasting change.`,
    featured_image_url: 'https://images.pexels.com/photos/3184298/pexels-photo-3184298.jpeg',
    slug: 'customer-service-excellence-training',
    is_published: true,
    published_at: '2026-06-09T13:00:00Z',
    sort_order: 3,
    category: 'Training',
  },
  {
    id: 'fb-t4',
    title: 'Health, Safety & Environment (HSE) Training: Compliance Is the Floor, Not the Ceiling',
    excerpt: 'Regulatory HSE compliance is a legal baseline — but true safety culture goes far deeper. Explore how behaviour-based safety training builds zero-incident mindsets across operations.',
    content: `Every year, workplace injuries cost African economies billions in lost productivity, medical bills, insurance claims, and reputational damage. Yet research shows that over 85% of workplace accidents are caused by human behaviour, not equipment failure. This insight shifts the entire safety conversation: the most important safety tool you own is a well-trained workforce.

### Beyond the Safety Poster: Building a Safety Culture

Rules and posters create compliance. Training creates culture. The difference is profound:

* **Compliance** means workers wear PPE because they are told to.
* **Culture** means workers wear PPE and remind each other to, because they genuinely value going home safely.

Our HSE training programmes move organisations along this spectrum through structured, practical learning — not passive classroom lectures.

### Key Components of Effective HSE Training

1. **Hazard Identification & Risk Assessment (HIRA):** Workers are trained to see hazards before they become incidents. Practical walkthroughs and near-miss reporting systems are established.
2. **Permit to Work (PTW) Systems:** For high-risk operations (confined spaces, hot work, electrical isolation), workers must understand the PTW process and their role in it.
3. **Emergency Response & Evacuation:** Simulated drills, combined with training, ensure that panic is replaced by practiced procedure during a real emergency.
4. **Behaviour-Based Safety (BBS):** Supervisors and peers are trained to observe and positively reinforce safe behaviour — catching people doing things right, not just wrong.

### HSE Training Standards We Align To

Our HSE training content is aligned to ISO 45001 (Occupational Health & Safety Management), NEBOSH frameworks, and Ghana's Factories, Offices and Shops Act. This means your training investment is not only good for your people — it is audit-ready documentation of your compliance journey.`,
    featured_image_url: 'https://images.pexels.com/photos/8961370/pexels-photo-8961370.jpeg',
    slug: 'hse-training-safety-culture',
    is_published: true,
    published_at: '2026-06-06T09:00:00Z',
    sort_order: 4,
    category: 'Training',
  },
  {
    id: 'fb-s1',
    title: 'The Roadmap to Successful Records Digitalisation in Corporate Ghana',
    excerpt: 'Transitioning from paper to digital records is more than just scanning documents. Learn the critical steps to design secure, compliant, and highly accessible document management workflows.',
    content: `In today's fast-paced corporate environment, information is one of the most valuable assets an organisation possesses. Yet, many businesses in Ghana and across West Africa still rely heavily on paper records. This reliance creates inefficiencies, security vulnerabilities, and compliance risks.

Digitalisation is the process of converting physical documents into digital formats and structuring them within an enterprise document management system (DMS). However, a successful transition involves much more than just buying a high-speed scanner.

### The Pillars of Records Digitalisation

1. **Comprehensive Auditing & Classification:** Before scanning a single sheet, you must understand what files you have, where they are stored, and their legal retention requirements. Classify records based on departments, security clearances, and access frequencies.
2. **Metadata Tagging & Indexing:** Digital files are useless if they cannot be found. Implementing a robust taxonomy with custom metadata fields (e.g., invoice number, client name, audit date) ensures that searches yield instantaneous, precise results.
3. **Information Security & Access Controls:** Digital records must be protected from unauthorized access. Establishing role-based access permissions ensures that sensitive financial or HR records are only visible to authorized personnel.
4. **Integration with Existing Workflows:** Your DMS should not be an isolated island. Integrating it with your ERP, CRM, and communication tools makes it a natural extension of your daily operations.

### Immediate Business Benefits

* **Up to 80% Time Saved:** Staff no longer spend hours digging through filing cabinets. Document retrieval takes seconds.
* **Physical Space Recovery:** Free up expensive office real estate previously occupied by filing rooms.
* **Enhanced Audit Readiness:** Instant compliance checks and zero missing paperwork make external audits smooth and stress-free.

Investing in records digitalisation is not a cost — it is a foundational strategic step toward operational excellence.`,
    featured_image_url: 'https://images.pexels.com/photos/7688336/pexels-photo-7688336.jpeg',
    slug: 'records-digitalisation-roadmap',
    is_published: true,
    published_at: '2026-06-01T10:00:00Z',
    sort_order: 5,
    category: 'Digital',
  },
  {
    id: 'fb-s2',
    title: 'Asset Tagging & Lifecycle Management: Safeguarding Institutional Assets',
    excerpt: 'An accurate asset register is vital for financial health and audit compliance. Explore how barcode and QR code systems prevent asset leakage and streamline audits.',
    content: `Every growing enterprise faces a major logistical challenge: keeping track of physical assets. From IT hardware and office furniture to industrial equipment and vehicles, institutional assets represent a massive capital investment. Without a structured tracking system, assets get lost, stolen, or improperly depreciated.

Asset tagging is the foundation of modern asset lifecycle management. By assigning a unique physical identifier (such as a barcode, QR code, or RFID tag) to every asset, companies can build an immutable, real-time register.

### Key Stages of Asset Register Development

1. **Physical Enumeration & Verification:** A field team audits all offices, branches, and facilities to locate and record every asset, noting its serial number, model, location, and custodian.
2. **Tag Selection & Installation:** Choose tags suited to the environment. An office laptop requires a tamper-evident foil label, while outdoor industrial valves need heavy-duty metal plate tags.
3. **Software Configuration & Integration:** Connect the physical tags to a centralized asset register system. Ensure it integrates with your accounting software for accurate depreciation tracking.
4. **Lifecycle Tracking Protocols:** Document all changes in custodian, maintenance logs, asset movements, and eventual disposals.

### The Strategic Value of Tagging

* **Eliminate Ghost Assets:** Stop paying insurance and property taxes on assets that no longer exist or are out of service.
* **Prevent Unauthorised Movements:** Instantly scan tags to verify if an item is permitted to leave a facility.
* **Accurate Financial Reporting:** Align the physical reality of your assets with the balance sheet, ensuring audit compliance.

Maintaining a clear register is not just a regulatory requirement; it is a critical practice for protecting institutional value and making smart procurement decisions.`,
    featured_image_url: 'https://images.pexels.com/photos/6169668/pexels-photo-6169668.jpeg',
    slug: 'asset-tagging-lifecycle',
    is_published: true,
    published_at: '2026-06-05T14:30:00Z',
    sort_order: 6,
    category: 'Services',
  },
  {
    id: 'fb-s3',
    title: 'Why ISO Certification is a Competitive Advantage for Ghanaian SMEs',
    excerpt: 'Understanding ISO 9001 (Quality), ISO 27001 (Information Security), and ISO 45001 (HSE). How structured compliance unlocks international tenders and boosts credibility.',
    content: `For small and medium enterprises (SMEs) in Ghana, standing out in a crowded market is crucial. While many view ISO certification as a complex hurdle reserved for multinational conglomerates, it is actually one of the most powerful growth tools available to local businesses.

ISO standards provide internationally recognized frameworks for quality, safety, security, and efficiency. Implementing these standards signals to clients, partners, and regulators that your business operates at global standards.

### The Top 3 ISO Frameworks for Growth

1. **ISO 9001: Quality Management System (QMS):** Focuses on customer satisfaction, structured processes, and continuous improvement. It ensures you deliver consistent quality, every single time.
2. **ISO 27001: Information Security Management System (ISMS):** Vital in the digital age. It protects your data, customer information, and intellectual property from cyber threats and breaches.
3. **ISO 45001: Occupational Health & Safety (OHS):** Minimizes workplace accidents, protects your staff, and ensures you conform to safety regulations.

### Unlocking Growth with Compliance

* **Access to Premium Tenders:** Many large corporates and international organizations require ISO compliance as a mandatory pre-qualification for bidding.
* **Reduced Operating Costs:** Standardised workflows eliminate mistakes, reduce waste, and improve operational throughput.
* **Enhanced Brand Trust:** Globally certified quality establishes instant credibility with international partners looking to invest in West Africa.

ISO implementation is a structured journey of audit, adaptation, and training. Done correctly, it builds a resilient organizational structure that supports sustainable scaling.`,
    featured_image_url: 'https://images.pexels.com/photos/5716001/pexels-photo-5716001.jpeg',
    slug: 'iso-certification-competitive-advantage',
    is_published: true,
    published_at: '2026-06-08T09:15:00Z',
    sort_order: 7,
    category: 'Compliance',
  },
  {
    id: 'fb-t5',
    title: 'Finance for Non-Finance Managers: Why Every Leader Needs Financial Fluency',
    excerpt: 'You don\'t need to be an accountant to make great financial decisions. See how training non-financial managers to read budgets, interpret P&Ls, and track KPIs transforms business outcomes.',
    content: `One of the most common and costly gaps in management teams is financial literacy. Non-finance managers make decisions every day that have financial consequences — budget approvals, headcount requests, procurement choices, project prioritisation — yet many have never been formally taught how to read a profit & loss statement or evaluate a capital expenditure proposal.

This gap creates friction: finance teams grow frustrated that business managers don't understand the numbers, and business managers feel excluded from strategic conversations dominated by financial jargon.

### What "Finance for Non-Finance Managers" Covers

1. **Understanding Financial Statements:** Learn to read the Income Statement, Balance Sheet, and Cash Flow Statement — and know which numbers matter most for your role.
2. **Budget Preparation & Management:** Build a departmental budget from the ground up. Understand the difference between CAPEX and OPEX, and how to justify spend.
3. **Interpreting Key Performance Indicators (KPIs):** Revenue per employee, EBITDA margins, working capital ratios — how to track and act on financial metrics relevant to your function.
4. **Cost-Benefit Analysis:** Apply a simple but rigorous framework to evaluate investment decisions and make a compelling financial case to leadership.
5. **Understanding Profitability:** Grasp contribution margins, break-even analysis, and pricing impact — critical for managers in commercial, operations, or product roles.

### The Transformation We've Witnessed

Organisations that invest in financial literacy training for their middle management consistently report:

* Faster budget approval cycles (managers submit better-prepared requests).
* Reduced budget overruns (managers track spend proactively, not reactively).
* Better cross-functional collaboration between finance and operations.

This is one of the highest-leverage training investments any organisation can make.`,
    featured_image_url: 'https://images.pexels.com/photos/7681340/pexels-photo-7681340.jpeg',
    slug: 'finance-for-non-finance-managers',
    is_published: true,
    published_at: '2026-06-11T07:00:00Z',
    sort_order: 8,
    category: 'Training',
  },
];

export function slugifyBlogTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function stripHtml(content: string): string {
  return content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function isHtmlContent(content: string): boolean {
  return /<\/?(p|h1|h2|h3|h4|ul|ol|li|blockquote|strong|em|u|a|br|div)\b/i.test(content);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineMarkdownToHtml(text: string): string {
  return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

export function markdownToHtml(content: string): string {
  if (!content) return '';
  if (isHtmlContent(content)) return content;

  const blocks = content.split(/\n\n+/);
  return blocks
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('### ')) {
        return `<h3>${inlineMarkdownToHtml(trimmed.slice(4))}</h3>`;
      }
      if (trimmed.startsWith('## ')) {
        return `<h2>${inlineMarkdownToHtml(trimmed.slice(3))}</h2>`;
      }
      const lines = trimmed.split('\n');
      if (lines.every((l) => l.trim().startsWith('* ') || l.trim().startsWith('- '))) {
        const items = lines
          .map((l) => `<li>${inlineMarkdownToHtml(l.trim().slice(2))}</li>`)
          .join('');
        return `<ul>${items}</ul>`;
      }
      if (lines.every((l) => /^\d+\.\s+/.test(l.trim()))) {
        const items = lines
          .map((l) => `<li>${inlineMarkdownToHtml(l.trim().replace(/^\d+\.\s+/, ''))}</li>`)
          .join('');
        return `<ol>${items}</ol>`;
      }
      return `<p>${inlineMarkdownToHtml(trimmed).replace(/\n/g, '<br>')}</p>`;
    })
    .filter(Boolean)
    .join('');
}

export function getReadingTime(content: string): number {
  const plain = isHtmlContent(content) ? stripHtml(content) : content;
  const words = plain.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatBlogDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function normalizeSlug(value: string): string {
  let decoded = value || '';
  try {
    decoded = decodeURIComponent(decoded);
  } catch { /* keep raw if malformed URI */ }
  return decoded.trim().replace(/^\/+|\/+$/g, '').toLowerCase();
}

export function isBlogPublished(blog: Partial<BlogArticle> | null | undefined): boolean {
  if (!blog) return false;
  const val: unknown = blog.is_published;
  return val === true || val === 'true' || val === 1;
}

export function isUuid(value: string | undefined | null): boolean {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function fetchSupabaseBlogs(publishedOnly: boolean): Promise<BlogArticle[] | null> {
  try {
    let query = supabase.from('blogs').select('*');
    if (publishedOnly) {
      query = query.eq('is_published', true);
    }
    const { data, error } = await query
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      return data as BlogArticle[];
    }

    // Retry without sort_order/created_at in case table schema omits those columns
    let fallbackQuery = supabase.from('blogs').select('*');
    if (publishedOnly) {
      fallbackQuery = fallbackQuery.eq('is_published', true);
    }
    const fallbackRes = await fallbackQuery;
    if (!fallbackRes.error && Array.isArray(fallbackRes.data)) {
      return fallbackRes.data as BlogArticle[];
    }
  } catch { /* offline or unreachable */ }
  return null;
}

export async function fetchAllBlogsForAdmin(): Promise<{ blogs: BlogArticle[] | null; error?: string }> {
  try {
    const { data, error } = await supabase
      .from('blogs')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      return { blogs: data as BlogArticle[] };
    }
    const retry = await supabase.from('blogs').select('*');
    if (!retry.error && Array.isArray(retry.data)) {
      return { blogs: retry.data as BlogArticle[] };
    }
    return { blogs: null, error: error?.message || retry.error?.message };
  } catch (e: any) {
    return { blogs: null, error: e?.message || 'Network error' };
  }
}

export async function upsertBlogToSupabase(post: BlogArticle): Promise<{ data?: BlogArticle; error?: string }> {
  const payload: Record<string, any> = {
    title: post.title,
    slug: normalizeSlug(post.slug) || slugifyBlogTitle(post.title),
    excerpt: post.excerpt || '',
    content: post.content || '',
    featured_image_url: post.featured_image_url || '',
    category: post.category || 'General',
    is_published: Boolean(post.is_published),
    published_at: post.published_at || new Date().toISOString(),
    sort_order: typeof post.sort_order === 'number' ? post.sort_order : 0,
    updated_at: new Date().toISOString(),
  };

  try {
    if (isUuid(post.id)) {
      const { data, error } = await supabase
        .from('blogs')
        .upsert({ id: post.id, ...payload }, { onConflict: 'slug' })
        .select()
        .single();
      if (!error && data) return { data: data as BlogArticle };
      if (error) return { error: error.message };
    } else {
      const { data, error } = await supabase
        .from('blogs')
        .upsert(payload, { onConflict: 'slug' })
        .select()
        .single();
      if (!error && data) return { data: data as BlogArticle };
      if (error) return { error: error.message };
    }
  } catch (e: any) {
    return { error: e?.message || 'Failed to save to database' };
  }
  return { error: 'Unknown error saving to database' };
}

export async function deleteBlogFromSupabase(post: BlogArticle): Promise<{ error?: string }> {
  try {
    if (isUuid(post.id)) {
      const { error } = await supabase.from('blogs').delete().eq('id', post.id);
      if (error) return { error: error.message };
      return {};
    }
    if (post.slug) {
      const { error } = await supabase.from('blogs').delete().eq('slug', normalizeSlug(post.slug));
      if (error) return { error: error.message };
    }
    return {};
  } catch (e: any) {
    return { error: e?.message || 'Failed to delete from database' };
  }
}

function readLocalBlogsRaw(): BlogArticle[] {
  try {
    const raw = localStorage.getItem('local_blogs') || localStorage.getItem('local_blogs_cms');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch { /* ignore */ }
  return [];
}

function readHiddenLocalSlugs(): Set<string> {
  const hidden = new Set<string>();
  try {
    const rawRemoved = localStorage.getItem('local_blogs_removed_slugs');
    if (rawRemoved) {
      const parsed = JSON.parse(rawRemoved);
      if (Array.isArray(parsed)) {
        parsed.forEach((s) => hidden.add(normalizeSlug(String(s))));
      }
    }
    // Also treat explicitly drafted local articles as hidden locally
    const localAll = readLocalBlogsRaw();
    localAll.forEach((b) => {
      if (!isBlogPublished(b) && b.slug) {
        hidden.add(normalizeSlug(b.slug));
      }
    });
  } catch { /* ignore */ }
  return hidden;
}

export async function loadPublishedBlogs(): Promise<BlogArticle[]> {
  const localAll = readLocalBlogsRaw();
  const localPublished = localAll.filter((b) => isBlogPublished(b));
  const hiddenSlugs = readHiddenLocalSlugs();

  const dbBlogs = await fetchSupabaseBlogs(true);
  const dbPublished = (dbBlogs || []).filter((b) => isBlogPublished(b));

  if (dbPublished.length > 0 || localPublished.length > 0) {
    const merged: BlogArticle[] = [];
    const seen = new Set<string>();

    // Prefer local published edits first (so immediate local admin changes show right away),
    // then include all published rows from Supabase not hidden/overridden locally.
    for (const item of [...localPublished, ...dbPublished]) {
      const slugKey = normalizeSlug(item.slug || slugifyBlogTitle(item.title || '') || item.id || '');
      if (!slugKey || seen.has(slugKey)) continue;
      if (hiddenSlugs.has(slugKey) && !localPublished.some((l) => normalizeSlug(l.slug || l.id) === slugKey)) {
        continue;
      }
      seen.add(slugKey);
      merged.push({
        ...item,
        slug: normalizeSlug(item.slug) || slugifyBlogTitle(item.title || '') || item.id,
      });
    }

    if (merged.length > 0) {
      return merged;
    }
  }

  // Fallback to built-in articles if neither database nor local storage has published posts
  return FALLBACK_BLOGS.filter((b) => !hiddenSlugs.has(normalizeSlug(b.slug)));
}

export async function findPublishedBlogBySlug(slug: string): Promise<{ article: BlogArticle | null; all: BlogArticle[] }> {
  const all = await loadPublishedBlogs();
  const normalized = normalizeSlug(slug);
  let match =
    all.find((b) => normalizeSlug(b.slug || '') === normalized) ||
    all.find((b) => normalizeSlug(b.id || '') === normalized) ||
    all.find((b) => slugifyBlogTitle(b.title || '') === normalized) ||
    null;

  // Direct single-post Supabase lookup safety net
  if (!match && normalized) {
    try {
      const { data } = await supabase
        .from('blogs')
        .select('*')
        .ilike('slug', normalized)
        .eq('is_published', true)
        .limit(1);
      if (Array.isArray(data) && data.length > 0 && isBlogPublished(data[0])) {
        match = data[0] as BlogArticle;
      }
    } catch { /* ignore */ }
  }

  return { article: match, all };
}
