/**
 * seo.ts — SEO management helpers
 * Handles: page meta, slugs, image alt, social previews, robots, sitemap generation.
 */
import { supabase } from './supabase';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────
export interface PageSeoConfig {
  page_key: string;         // e.g. 'home', 'about', 'blogs/my-slug'
  title: string;
  meta_description: string;
  slug: string;             // the URL path segment
  og_image: string;
  og_description: string;
  twitter_image: string;
  twitter_description: string;
  noindex: boolean;         // true = exclude from search engines
  canonical_url: string;
  updated_at?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Built-in defaults for the core pages
// ─────────────────────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_SEO: Record<string, Omit<PageSeoConfig, 'page_key'>> = {
  home: {
    title: 'Enka Prime Consulting Ltd | System Safety, Human Factors & Management Systems',
    meta_description: 'Enka Prime Consulting Ltd is a Ghana-based consulting firm specialising in system safety, human factors, management systems, operational assurance and professional capacity development.',
    slug: '',
    og_image: 'https://enkaprime.com/enkaprime-logo.png',
    og_description: 'Strengthening operational systems, human performance and organisational resilience across Ghana and West Africa.',
    twitter_image: 'https://enkaprime.com/enkaprime-logo.png',
    twitter_description: 'System safety, human factors and management systems consulting for safety-critical industries.',
    noindex: false,
    canonical_url: 'https://enkaprime.com/',
  },
  about: {
    title: 'About Enka Prime Consulting Ltd | P.R.I.M.E. Systems Approach™',
    meta_description: 'Learn about Enka Prime Consulting Ltd — a Ghana-based firm advancing system safety, human factors and management systems through the SHELL-informed P.R.I.M.E. Systems Approach™.',
    slug: 'about',
    og_image: 'https://enkaprime.com/enkaprime-logo.png',
    og_description: 'Our story, mission, vision and the P.R.I.M.E. Systems Approach™ that guides our work.',
    twitter_image: 'https://enkaprime.com/enkaprime-logo.png',
    twitter_description: 'About Enka Prime Consulting Ltd — systems thinking, human factors and operational resilience.',
    noindex: false,
    canonical_url: 'https://enkaprime.com/about',
  },
  services: {
    title: 'Our Practice Areas & Services | Enka Prime Consulting Ltd',
    meta_description: 'Two principal consulting practices — System Safety & Human Factors and Management Systems & Operational Assurance — supported by training, records digitalisation and asset management services.',
    slug: 'services',
    og_image: 'https://enkaprime.com/enkaprime-logo.png',
    og_description: 'Explore Enka Prime practice areas: system safety, ISO management systems, training and more.',
    twitter_image: 'https://enkaprime.com/enkaprime-logo.png',
    twitter_description: 'Practice areas and services — Enka Prime Consulting Ltd.',
    noindex: false,
    canonical_url: 'https://enkaprime.com/services',
  },
  training: {
    title: 'Training & Capacity Building | Corporate Programmes | Enka Prime',
    meta_description: 'Tailored in-house corporate training in leadership, HSE, ISO management systems, finance for non-finance managers, records digitalisation and more.',
    slug: 'training',
    og_image: 'https://enkaprime.com/enkaprime-logo.png',
    og_description: 'Bespoke corporate training programmes for teams across Ghana and West Africa.',
    twitter_image: 'https://enkaprime.com/enkaprime-logo.png',
    twitter_description: 'Corporate training and capacity building — Enka Prime Consulting Ltd.',
    noindex: false,
    canonical_url: 'https://enkaprime.com/training',
  },
  blogs: {
    title: 'Insights & Articles | Enka Prime Consulting Ltd',
    meta_description: 'Expert insights on system safety, management systems, records digitalisation, asset management, ISO compliance and corporate training in Ghana and West Africa.',
    slug: 'blogs',
    og_image: 'https://enkaprime.com/enkaprime-logo.png',
    og_description: 'Read the latest insights from Enka Prime on safety, systems, compliance and capacity building.',
    twitter_image: 'https://enkaprime.com/enkaprime-logo.png',
    twitter_description: 'Expert articles and insights — Enka Prime Consulting Ltd.',
    noindex: false,
    canonical_url: 'https://enkaprime.com/blogs',
  },
  contact: {
    title: "Contact Enka Prime Consulting Ltd | Let's Discuss Your Organisation's Needs",
    meta_description: 'Get in touch with Enka Prime Consulting Ltd to discuss system safety, management systems, training, records digitalisation or asset management for your organisation.',
    slug: 'contact',
    og_image: 'https://enkaprime.com/enkaprime-logo.png',
    og_description: "Contact Enka Prime Consulting Ltd to explore how we can support your organisation's performance.",
    twitter_image: 'https://enkaprime.com/enkaprime-logo.png',
    twitter_description: 'Contact Enka Prime Consulting Ltd.',
    noindex: false,
    canonical_url: 'https://enkaprime.com/contact',
  },
};

// ─────────────────────────────────────────────────────────────────────────────
// Fetch all SEO configs (from site_settings key 'page_seo_configs')
// ─────────────────────────────────────────────────────────────────────────────
export async function fetchSeoConfigs(): Promise<Record<string, PageSeoConfig>> {
  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'page_seo_configs')
      .single();
    if (!error && data?.value) {
      const parsed = JSON.parse(data.value);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch { /* fall through to localStorage */ }
  try {
    const raw = localStorage.getItem('enka_seo_configs');
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  // Return defaults keyed by page_key
  return Object.fromEntries(
    Object.entries(DEFAULT_PAGE_SEO).map(([key, cfg]) => [key, { ...cfg, page_key: key }])
  );
}

export async function saveSeoConfigs(
  configs: Record<string, PageSeoConfig>
): Promise<{ ok: boolean; error?: string }> {
  const value = JSON.stringify(configs);
  localStorage.setItem('enka_seo_configs', value);
  try {
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key: 'page_seo_configs', value, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) return { ok: false, error: error.message };
  } catch (e: any) {
    return { ok: false, error: e?.message };
  }
  return { ok: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// Apply SEO meta tags to <head> at runtime
// ─────────────────────────────────────────────────────────────────────────────
export function applyPageSeo(cfg: Partial<PageSeoConfig>, domain = 'https://enkaprime.com') {
  if (!cfg) return;

  const setMeta = (selector: string, content: string, attr = 'content') => {
    if (!content) return;
    let el = document.head.querySelector(selector) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      const [attrName, attrVal] = selector.replace('meta[', '').replace(']', '').split('="');
      el.setAttribute(attrName, attrVal.replace('"', ''));
      document.head.appendChild(el);
    }
    el.setAttribute(attr, content);
  };

  if (cfg.title) document.title = cfg.title;

  if (cfg.meta_description) setMeta('meta[name="description"]', cfg.meta_description);
  if (cfg.noindex) {
    setMeta('meta[name="robots"]', 'noindex, nofollow');
  } else {
    setMeta('meta[name="robots"]', 'index, follow');
  }
  if (cfg.canonical_url || cfg.slug !== undefined) {
    const href = cfg.canonical_url || (cfg.slug ? `${domain}/${cfg.slug}` : `${domain}/`);
    let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = href;
  }

  if (cfg.title) setMeta('meta[property="og:title"]', cfg.title);
  if (cfg.og_description) setMeta('meta[property="og:description"]', cfg.og_description);
  if (cfg.og_image) setMeta('meta[property="og:image"]', cfg.og_image);

  if (cfg.title) setMeta('meta[name="twitter:title"]', cfg.title);
  if (cfg.twitter_description) setMeta('meta[name="twitter:description"]', cfg.twitter_description);
  if (cfg.twitter_image) setMeta('meta[name="twitter:image"]', cfg.twitter_image);
}

// ─────────────────────────────────────────────────────────────────────────────
// Sitemap XML generation (client-side, for download/admin-push)
// ─────────────────────────────────────────────────────────────────────────────
export interface SitemapEntry {
  url: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
  noindex?: boolean;
}

export function generateSitemapXml(entries: SitemapEntry[], domain = 'https://enkaprime.com'): string {
  const today = new Date().toISOString().split('T')[0];
  const rows = entries
    .filter((e) => !e.noindex)
    .map((e) => {
      const loc = e.url.startsWith('http') ? e.url : `${domain}/${e.url}`.replace(/\/\//g, '/').replace(':/', '://');
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${e.lastmod || today}</lastmod>`,
        `    <changefreq>${e.changefreq || 'monthly'}</changefreq>`,
        `    <priority>${(e.priority ?? 0.6).toFixed(1)}</priority>`,
        '  </url>',
      ].join('\n');
    });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...rows,
    '</urlset>',
  ].join('\n');
}

// Build sitemap entries from live data (blogs + published sections)
export async function buildSitemapEntries(
  seoConfigs: Record<string, PageSeoConfig>,
  publishedBlogSlugs: string[],
  enabledSections: Record<string, boolean>
): Promise<SitemapEntry[]> {
  const domain = 'https://enkaprime.com';
  const today = new Date().toISOString().split('T')[0];

  const staticEntries: SitemapEntry[] = [
    { url: `${domain}/`, changefreq: 'weekly', priority: 1.0 },
    { url: `${domain}/about`, changefreq: 'monthly', priority: 0.8 },
    { url: `${domain}/services`, changefreq: 'monthly', priority: 0.9 },
    { url: `${domain}/service-system-safety`, changefreq: 'monthly', priority: 0.8 },
    { url: `${domain}/service-iso`, changefreq: 'monthly', priority: 0.8 },
    { url: `${domain}/service-records`, changefreq: 'monthly', priority: 0.8 },
    { url: `${domain}/service-asset`, changefreq: 'monthly', priority: 0.8 },
    { url: `${domain}/service-training`, changefreq: 'monthly', priority: 0.8 },
    { url: `${domain}/training`, changefreq: 'weekly', priority: 0.9 },
    { url: `${domain}/blogs`, changefreq: 'weekly', priority: 0.8 },
    { url: `${domain}/contact`, changefreq: 'monthly', priority: 0.7 },
  ];

  // Apply noindex from SEO configs
  const entriesWithNoindex = staticEntries.map((e) => {
    const path = e.url.replace(domain, '').replace(/^\//, '') || 'home';
    const cfg = seoConfigs[path];
    return { ...e, noindex: cfg?.noindex || false };
  });

  // Optional pages (only if section is active)
  const optionalPages: Array<{ key: string; url: string }> = [
    { key: 'section_founder_active',      url: `${domain}/about` },
    { key: 'section_board_active',        url: `${domain}/about` },
    { key: 'section_consultants_active',  url: `${domain}/about` },
    { key: 'section_partners_active',     url: `${domain}/partners` },
    { key: 'section_clients_active',      url: `${domain}/clients` },
    { key: 'section_case_studies_active', url: `${domain}/case-studies` },
  ];

  const conditionalEntries: SitemapEntry[] = optionalPages
    .filter((p) => enabledSections[p.key])
    .map((p) => ({ url: p.url, changefreq: 'monthly' as const, priority: 0.7 }));

  // Blog articles
  const blogEntries: SitemapEntry[] = publishedBlogSlugs.map((slug) => ({
    url: `${domain}/blogs/${slug}`,
    lastmod: today,
    changefreq: 'monthly' as const,
    priority: 0.6,
  }));

  return [...entriesWithNoindex, ...conditionalEntries, ...blogEntries];
}

// Push the generated sitemap to Supabase site_settings for download
export async function saveSitemapToSettings(xml: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key: 'generated_sitemap', value: xml, updated_at: new Date().toISOString() }, { onConflict: 'key' });
    if (error) return { ok: false, error: error.message };
  } catch (e: any) {
    return { ok: false, error: e?.message };
  }
  localStorage.setItem('enka_sitemap_xml', xml);
  return { ok: true };
}
