/**
 * AdminSEO.tsx — SEO Management admin tab.
 * Manages per-page title, meta description, slug, OG image/description,
 * Twitter card, noindex toggle, and sitemap generation/download.
 */
import { useState, useEffect } from 'react';
import { Save, Download, RefreshCw, Globe, Search, FileText, ExternalLink } from 'lucide-react';
import {
  PageSeoConfig, DEFAULT_PAGE_SEO,
  fetchSeoConfigs, saveSeoConfigs,
  generateSitemapXml, buildSitemapEntries, saveSitemapToSettings,
} from '../lib/seo';
import { loadPublishedBlogs } from '../lib/blogs';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

const BASE_URL = 'https://enkaprime.com';

const EDITABLE_PAGES: Array<{ key: string; label: string; path: string }> = [
  { key: 'home',       label: 'Home',                      path: '/' },
  { key: 'about',      label: 'About Us',                  path: '/about' },
  { key: 'services',   label: 'Services',                  path: '/services' },
  { key: 'training',   label: 'Training & Capacity Building', path: '/training' },
  { key: 'blogs',      label: 'Blogs (listing)',            path: '/blogs' },
  { key: 'contact',    label: 'Contact Us',                 path: '/contact' },
  { key: 'team',       label: 'Our People & Partners',      path: '/team' },
  { key: 'service-system-safety', label: 'Service: System Safety & Human Factors', path: '/service-system-safety' },
  { key: 'service-iso',           label: 'Service: Management Systems',             path: '/service-iso' },
  { key: 'service-records',       label: 'Service: Records Digitalisation',          path: '/service-records' },
  { key: 'service-asset',         label: 'Service: Asset Tagging',                  path: '/service-asset' },
  { key: 'service-training',      label: 'Service: Training',                        path: '/service-training' },
];

function FieldInput({ label, value, onChange, multiline = false, placeholder = '', hint = '' }: {
  label: string; value: string; onChange: (v: string) => void;
  multiline?: boolean; placeholder?: string; hint?: string;
}) {
  const base = 'w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 bg-white text-gray-800';
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      {multiline
        ? <textarea className={base} rows={3} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
        : <input type="text" className={base} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />}
      {hint && <p className="text-[11px] text-gray-400">{hint}</p>}
    </div>
  );
}

function charCountColor(len: number, min: number, max: number) {
  if (len === 0) return 'text-gray-400';
  if (len < min || len > max) return 'text-red-500';
  return 'text-green-600';
}

interface AdminSEOProps {
  settings: Record<string, string>;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function AdminSEO({ settings, showToast }: AdminSEOProps) {
  const [configs, setConfigs] = useState<Record<string, PageSeoConfig>>({});
  const [selectedPage, setSelectedPage] = useState<string>('home');
  const [form, setForm] = useState<PageSeoConfig | null>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [blogSlugs, setBlogSlugs] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const [cfgs, blogs] = await Promise.all([
        fetchSeoConfigs(),
        loadPublishedBlogs(),
      ]);
      setConfigs(cfgs);
      setBlogSlugs(blogs.map((b) => b.slug).filter(Boolean));
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!loading) {
      const def = DEFAULT_PAGE_SEO[selectedPage];
      const existing = configs[selectedPage];
      setForm(existing ?? (def ? { ...def, page_key: selectedPage } : {
        page_key: selectedPage,
        title: '', meta_description: '', slug: selectedPage === 'home' ? '' : selectedPage,
        og_image: '', og_description: '', twitter_image: '', twitter_description: '',
        noindex: false, canonical_url: '',
      }));
    }
  }, [selectedPage, loading]);

  const updateForm = (k: keyof PageSeoConfig, v: any) => setForm((f) => f ? { ...f, [k]: v } : f);

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    const next = { ...configs, [form.page_key]: { ...form, updated_at: new Date().toISOString() } };
    const { ok, error } = await saveSeoConfigs(next);
    setSaving(false);
    if (ok) {
      setConfigs(next);
      showToast('SEO settings saved');
    } else {
      showToast(error || 'Failed to save', 'error');
    }
  };

  const handleGenerateSitemap = async () => {
    setGenerating(true);
    try {
      const enabledSections: Record<string, boolean> = {};
      Object.entries(settings).forEach(([k, v]) => {
        if (k.startsWith('section_')) enabledSections[k] = v === 'true';
      });

      const entries = await buildSitemapEntries(configs, blogSlugs, enabledSections);
      const xml = generateSitemapXml(entries, BASE_URL);
      await saveSitemapToSettings(xml);
      showToast('Sitemap generated and saved');
    } catch (e: any) {
      showToast(e?.message || 'Sitemap generation failed', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadSitemap = async () => {
    setGenerating(true);
    try {
      const enabledSections: Record<string, boolean> = {};
      Object.entries(settings).forEach(([k, v]) => {
        if (k.startsWith('section_')) enabledSections[k] = v === 'true';
      });
      const entries = await buildSitemapEntries(configs, blogSlugs, enabledSections);
      const xml = generateSitemapXml(entries, BASE_URL);
      const blob = new Blob([xml], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'sitemap.xml';
      document.body.appendChild(a); a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
      showToast('Sitemap downloaded');
    } catch (e: any) {
      showToast(e?.message || 'Download failed', 'error');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-40"><div className="animate-spin w-8 h-8 border-4 border-t-transparent rounded-full" style={{ borderColor: GOLD, borderTopColor: 'transparent' }} /></div>;
  }

  const titleLen = form?.title?.length ?? 0;
  const descLen  = form?.meta_description?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: NAVY }}>SEO Management</h2>
          <p className="text-sm text-gray-500 mt-0.5">Page titles, meta descriptions, slugs, social sharing images and search indexing.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleGenerateSitemap} disabled={generating}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-60">
            <RefreshCw size={13} className={generating ? 'animate-spin' : ''} /> Regenerate Sitemap
          </button>
          <button onClick={handleDownloadSitemap} disabled={generating}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg" style={{ background: NAVY, color: 'white' }}>
            <Download size={13} /> Download Sitemap
          </button>
        </div>
      </div>

      {/* Page selector */}
      <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
        <div className="p-3 bg-gray-50 border-b border-gray-100">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Select Page</p>
        </div>
        <div className="p-2 flex flex-wrap gap-1.5">
          {EDITABLE_PAGES.map((p) => {
            const cfg = configs[p.key];
            return (
              <button key={p.key} onClick={() => setSelectedPage(p.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${selectedPage === p.key ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                style={selectedPage === p.key ? { background: NAVY } : {}}>
                {p.label}
                {cfg?.noindex && <span className="ml-1 text-red-400">🚫</span>}
              </button>
            );
          })}
        </div>
      </div>

      {form && (
        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
            <div>
              <span className="font-bold text-sm" style={{ color: NAVY }}>{EDITABLE_PAGES.find(p => p.key === selectedPage)?.label}</span>
              <span className="ml-2 text-xs text-gray-500">{BASE_URL}{EDITABLE_PAGES.find(p => p.key === selectedPage)?.path}</span>
            </div>
            <button onClick={handleSave} disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg text-white disabled:opacity-60"
              style={{ background: NAVY }}>
              <Save size={13} /> {saving ? 'Saving…' : 'Save'}
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* SEO Section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Search size={15} style={{ color: NAVY }} />
                <span className="font-bold text-sm" style={{ color: NAVY }}>Search Engine Settings</span>
              </div>
              <div className="space-y-4 pl-5">
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Page Title</label>
                    <span className={`text-xs font-semibold ${charCountColor(titleLen, 50, 60)}`}>{titleLen}/60</span>
                  </div>
                  <input type="text" className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 bg-white"
                    value={form.title} onChange={(e) => updateForm('title', e.target.value)}
                    placeholder="Page Title — appears in browser tab and Google results" />
                  <p className="text-[11px] text-gray-400">Recommended 50–60 characters.</p>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Meta Description</label>
                    <span className={`text-xs font-semibold ${charCountColor(descLen, 120, 160)}`}>{descLen}/160</span>
                  </div>
                  <textarea className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 bg-white" rows={3}
                    value={form.meta_description} onChange={(e) => updateForm('meta_description', e.target.value)}
                    placeholder="Brief description shown in Google search results…" />
                  <p className="text-[11px] text-gray-400">Recommended 120–160 characters.</p>
                </div>

                <FieldInput label="URL Slug (path)" value={form.slug}
                  onChange={(v) => updateForm('slug', v.toLowerCase().replace(/[^a-z0-9-/]/g, '-').replace(/--+/g, '-'))}
                  placeholder="about" hint="Leave blank for homepage. E.g. 'about', 'service-iso'." />

                <FieldInput label="Canonical URL (optional)" value={form.canonical_url}
                  onChange={(v) => updateForm('canonical_url', v)}
                  placeholder={`${BASE_URL}/${form.slug || ''}`}
                  hint="Only set if this page has a canonical different from its slug URL." />

                {/* Search Indexing toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-gray-50">
                  <div>
                    <div className="text-sm font-bold" style={{ color: NAVY }}>Search Engine Indexing</div>
                    <div className="text-xs text-gray-500 mt-0.5">{form.noindex ? '🚫 This page is excluded from Google (noindex)' : '✅ This page is included in Google search results'}</div>
                  </div>
                  <button type="button" onClick={() => updateForm('noindex', !form.noindex)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.noindex ? 'bg-red-400' : 'bg-green-500'}`}>
                    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${form.noindex ? 'translate-x-1' : 'translate-x-6'}`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Open Graph / Social */}
            <div className="border-t border-gray-100 pt-5">
              <div className="flex items-center gap-2 mb-3">
                <Globe size={15} style={{ color: NAVY }} />
                <span className="font-bold text-sm" style={{ color: NAVY }}>Social Sharing (Open Graph / Facebook)</span>
              </div>
              <div className="space-y-4 pl-5">
                <FieldInput label="OG Image URL" value={form.og_image} onChange={(v) => updateForm('og_image', v)}
                  placeholder="https://enkaprime.com/enkaprime-logo.png"
                  hint="Recommended: 1200×630px. Leave blank to use the page title image." />
                <FieldInput label="OG Description" value={form.og_description} onChange={(v) => updateForm('og_description', v)}
                  multiline placeholder="Description shown when this page is shared on Facebook/LinkedIn…" />
              </div>
            </div>

            {/* Twitter Card */}
            <div className="border-t border-gray-100 pt-5">
              <div className="flex items-center gap-2 mb-3">
                <FileText size={15} style={{ color: NAVY }} />
                <span className="font-bold text-sm" style={{ color: NAVY }}>Twitter / X Card</span>
              </div>
              <div className="space-y-4 pl-5">
                <FieldInput label="Twitter Image URL" value={form.twitter_image} onChange={(v) => updateForm('twitter_image', v)}
                  placeholder="https://enkaprime.com/enkaprime-logo.png" />
                <FieldInput label="Twitter Description" value={form.twitter_description} onChange={(v) => updateForm('twitter_description', v)}
                  multiline placeholder="Description shown on Twitter/X when this page is shared…" />
              </div>
            </div>

            {/* Google preview simulation */}
            <div className="border-t border-gray-100 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-3">Google Result Preview</p>
              <div className="bg-white rounded-xl border border-gray-100 p-4 max-w-xl">
                <div className="text-[13px] text-blue-700 hover:underline cursor-pointer leading-snug mb-0.5 font-medium truncate">
                  {form.title || 'Page Title'}
                </div>
                <div className="text-xs text-green-700 mb-1">
                  {BASE_URL}{form.slug ? `/${form.slug}` : '/'}
                </div>
                <div className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                  {form.meta_description || 'Meta description will appear here…'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sitemap info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h3 className="font-bold text-sm text-blue-800 mb-1 flex items-center gap-2"><RefreshCw size={14} /> Automatic Sitemap</h3>
        <p className="text-xs text-blue-700 leading-relaxed mb-3">
          The sitemap is regenerated automatically whenever you publish a new blog post or activate a new section.
          It excludes all pages marked as "noindex" and all hidden sections. Click "Regenerate Sitemap" after making changes, then download the updated file and deploy it to <code className="bg-blue-100 px-1 rounded">/public/sitemap.xml</code>.
        </p>
        <div className="flex gap-2 flex-wrap">
          <a href={`${BASE_URL}/sitemap.xml`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline">
            <ExternalLink size={12} /> View live sitemap
          </a>
        </div>
      </div>
    </div>
  );
}
