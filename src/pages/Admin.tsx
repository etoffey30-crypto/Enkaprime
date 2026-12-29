import { useState, useEffect, useRef, useCallback } from 'react';
import {
  LayoutDashboard, Home, Info, Briefcase, GraduationCap, BookOpen,
  Phone, Settings, LogOut, Menu, X, Save, Plus, Trash2, Edit3,
  Image as ImageIcon, Users, Eye, CheckCircle, AlertCircle,
  Mail, Clock, Download, ExternalLink, Search, Globe, Database, RefreshCw,
  ArrowUp, ArrowDown, Layers, Compass, HardDrive
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { uploadImageToStorage } from '../lib/storage';
import { DEFAULT_PROGRAMMES } from '../lib/defaults';
import {
  SITE_DEFAULT_SETTINGS,
  DEFAULT_SERVICES_LIST,
  DEFAULT_TRAININGS_LIST,
  DEFAULT_PRIME_CORE_VALUES,
  DEFAULT_PRIME_SYSTEMS_APPROACH,
  parsePrimeItems,
  parseHeroStats,
  parseIndustriesList,
  parseWhyPartnerItems,
  parseServicesMeta,
  mergeServiceWithMeta,
  sortCmsServices,
  createUuid,
  fetchSiteSettingsFromSupabase,
  upsertSiteSettingsToSupabase,
  fetchServicesFromSupabase,
  upsertServiceToSupabase,
  deleteServiceFromSupabase,
  fetchTrainingsFromSupabase,
  upsertTrainingToSupabase,
  deleteTrainingFromSupabase,
  fetchProgrammesFromSupabase,
  upsertProgrammeToSupabase,
  deleteProgrammeFromSupabase,
  CmsService,
  PrimeItem,
  HeroStatItem,
  IndustryCardItem,
  WhyPartnerItem,
  ServiceGroup,
  ServiceMeta,
} from '../lib/cms';
import {
  FALLBACK_BLOGS,
  slugifyBlogTitle,
  normalizeSlug,
  isBlogPublished,
  getReadingTime,
  formatBlogDate,
  stripHtml,
  generateUuid,
  fetchAllBlogsForAdmin,
  upsertBlogToSupabase,
  deleteBlogFromSupabase,
} from '../lib/blogs';
import RichTextEditor from '../components/RichTextEditor';
import AdminPeople from './AdminPeople';
import AdminSEO from './AdminSEO';
import AdminBackup from './AdminBackup';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';
const ADMIN_PASS = 'enkaprime2026';

// ── helpers ──────────────────────────────────────────────────────────────────
const ls = {
  get: (k: string, fallback: any = null) => {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  },
  set: (k: string, v: any): boolean => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch (err) {
      console.error(`Failed to save "${k}" to localStorage:`, err);
      return false;
    }
  },
};

function uid() { return Math.random().toString(36).slice(2, 10); }

function imgToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onerror = rej;
    reader.onload = () => {
      const raw = reader.result as string;
      const img = new Image();
      img.onerror = () => res(raw);
      img.onload = () => {
        const MAX = 1000;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, w, h);
        res(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = raw;
    };
    reader.readAsDataURL(file);
  });
}

// ── default data aliases from shared CMS ──────────────────────────────────────
const DEFAULT_SETTINGS = SITE_DEFAULT_SETTINGS;
const DEFAULT_SERVICES = DEFAULT_SERVICES_LIST;
const DEFAULT_TRAININGS = DEFAULT_TRAININGS_LIST;

// ── sub-components ────────────────────────────────────────────────────────────
function Toast({ msg, type }: { msg: string; type: 'success' | 'error' }) {
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl text-white text-sm font-semibold animate-fade-in-up`}
      style={{ background: type === 'success' ? '#16a34a' : '#dc2626' }}>
      {type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
      {msg}
    </div>
  );
}

function ImageUpload({ label, value, onChange, useStorage = false }: { label: string; value: string; onChange: (v: string) => void; useStorage?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (f: File) => {
    setUploading(true);
    try {
      if (useStorage) {
        try {
          const publicUrl = await uploadImageToStorage(f, 'media', 'blogs');
          onChange(publicUrl);
          return;
        } catch {
          // Fall back to compressed data URL if storage bucket is unavailable
        }
      }
      onChange(await imgToDataUrl(f));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      <div className="flex gap-3 items-start">
        <div
          onClick={() => !uploading && ref.current?.click()}
          className="w-24 h-16 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center cursor-pointer hover:border-yellow-400 transition-colors overflow-hidden flex-shrink-0 bg-gray-50"
        >
          {value
            ? <img src={value} alt="" className="w-full h-full object-cover" />
            : <ImageIcon size={20} className="text-gray-300" />}
        </div>
        <div className="flex-1 space-y-1.5">
          <button type="button" disabled={uploading} onClick={() => ref.current?.click()}
            className="px-3 py-1.5 text-xs font-bold rounded-lg text-white disabled:opacity-60"
            style={{ background: NAVY }}>
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
          {value && (
            <button type="button" onClick={() => onChange('')}
              className="ml-2 px-3 py-1.5 text-xs font-bold rounded-lg bg-red-50 text-red-600">
              Remove
            </button>
          )}
          <p className="text-[10px] text-gray-400">{useStorage ? 'Uploads to Supabase Storage (or compresses locally)' : 'JPG, PNG — auto-compressed'}</p>
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={async e => { const f = e.target.files?.[0]; if (f) await handleFile(f); }} />
    </div>
  );
}

function SlideUpload({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      <div
        onClick={() => ref.current?.click()}
        className="relative w-full h-32 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center cursor-pointer hover:border-yellow-400 transition-colors overflow-hidden bg-gray-50 group"
      >
        {value ? (
          <>
            <img src={value} alt={label} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <span className="text-white text-xs font-bold bg-black/50 px-3 py-1.5 rounded-lg">Change Image</span>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-1 text-gray-300">
            <ImageIcon size={28} />
            <span className="text-[11px] font-semibold">Click to upload</span>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => ref.current?.click()}
          className="px-3 py-1.5 text-xs font-bold rounded-lg text-white flex-1"
          style={{ background: NAVY }}>
          Upload Image
        </button>
        {value && (
          <button type="button" onClick={() => onChange('')}
            className="px-3 py-1.5 text-xs font-bold rounded-lg bg-red-50 text-red-600">
            Remove
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={async e => { const f = e.target.files?.[0]; if (f) onChange(await imgToDataUrl(f)); }} />
    </div>
  );
}

function Field({ label, value, onChange, multiline = false, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; multiline?: boolean; rows?: number }) {
  const cls = "w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 bg-white text-gray-800";
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      {multiline
        ? <textarea className={cls} rows={rows} value={value} onChange={e => onChange(e.target.value)} />
        : <input type="text" className={cls} value={value} onChange={e => onChange(e.target.value)} />}
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────
export default function Admin({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [authed, setAuthed] = useState(false);
  const [loginMode, setLoginMode] = useState<'supabase' | 'local'>('supabase');
  const [loginEmail, setLoginEmail] = useState('admin@enkaprime.com');
  const [pw, setPw] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [dbSession, setDbSession] = useState<any>(null);
  const [dbSyncedSlugs, setDbSyncedSlugs] = useState<Set<string>>(new Set());
  const [showDbAuthModal, setShowDbAuthModal] = useState(false);
  const [globalDbEmail, setGlobalDbEmail] = useState('admin@enkaprime.com');
  const [globalDbPassword, setGlobalDbPassword] = useState('');
  const [globalDbBusy, setGlobalDbBusy] = useState(false);
  const [globalDbErr, setGlobalDbErr] = useState('');
  const [cmsSyncing, setCmsSyncing] = useState(false);
  const [settingsVersion, setSettingsVersion] = useState(0);
  const [tab, setTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // data
  const [settings, setSettings] = useState<Record<string, string>>(() => ({
    ...DEFAULT_SETTINGS, ...ls.get('local_settings_map', {}),
  }));
  const [services, setServices] = useState<CmsService[]>(() => {
    const raw = ls.get('local_services', DEFAULT_SERVICES);
    return sortCmsServices(raw.map((s: any) => mergeServiceWithMeta(s)));
  });
  const [blogs, setBlogs] = useState<any[]>(() => ls.get('local_blogs_cms', ls.get('local_blogs', FALLBACK_BLOGS)));
  const [trainings, setTrainings] = useState<any[]>(() => ls.get('local_trainings', DEFAULT_TRAININGS));
  const [contacts, setContacts] = useState<any[]>(() => ls.get('local_contacts', []));
  const [visitors, setVisitors] = useState<any[]>(() => ls.get('local_visitors', []));
  const [programmes, setProgrammes] = useState<any[]>(() => ls.get('local_programmes', DEFAULT_PROGRAMMES));

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3800);
  }, []);

  const persistServicesMeta = useCallback(async (list: CmsService[], baseSettings?: Record<string, string>) => {
    const metaObj: Record<string, ServiceMeta> = {};
    list.forEach((svc) => {
      if (!svc.slug) return;
      metaObj[svc.slug] = {
        group: svc.service_group === 'principal' ? 'principal' : 'supporting',
        strategic_role: svc.strategic_role || '',
        ...(svc.governance_note ? { governance_note: svc.governance_note } : {}),
      };
    });
    const metaJson = JSON.stringify(metaObj);
    const merged = { ...(baseSettings || settings), services_meta: metaJson };
    setSettings(merged);
    ls.set('local_settings_map', merged);
    ls.set('local_settings', Object.entries(merged).map(([k, v]) => ({ key: k, value: v })));
    return upsertSiteSettingsToSupabase({ services_meta: metaJson });
  }, [settings]);

  const saveSettings = useCallback(async (updates: Record<string, string>): Promise<boolean> => {
    const next = { ...settings, ...updates };
    setSettings(next);
    setSettingsVersion((v) => v + 1);
    const okMap = ls.set('local_settings_map', next);
    const arr = Object.entries(next).map(([k, v]) => ({ key: k, value: v }));
    const okArr = ls.set('local_settings', arr);
    window.dispatchEvent(new Event('enka-cms-updated'));

    if (!okMap || !okArr) {
      showToast('Browser storage quota exceeded — trying live database sync.', 'error');
    }

    const { ok, error } = await upsertSiteSettingsToSupabase(updates);
    if (ok) {
      localStorage.removeItem('enka_settings_dirty');
      showToast('Saved & synced to live database');
      return true;
    }

    localStorage.setItem('enka_settings_dirty', 'true');
    if (!dbSession?.user) setShowDbAuthModal(true);
    showToast(`Saved locally only — connect Live DB to publish (${error || 'auth required'})`, 'error');
    return false;
  }, [settings, dbSession, showToast]);

  const saveServices = useCallback(async (
    nextRaw: CmsService[],
    changedItems?: CmsService[],
    deletedService?: CmsService
  ): Promise<boolean> => {
    const sorted = sortCmsServices(nextRaw.map((item) => mergeServiceWithMeta(item)));
    setServices(sorted);
    ls.set('local_services', sorted);
    window.dispatchEvent(new Event('enka-cms-updated'));

    let syncErrorMsg = '';
    if (deletedService) {
      const delRes = await deleteServiceFromSupabase(deletedService);
      if (!delRes.ok && delRes.error) syncErrorMsg = delRes.error;
    }

    const targets = changedItems && changedItems.length > 0 ? changedItems : sorted;
    const syncedBySlug = new Map<string, CmsService>();
    for (const item of targets) {
      const res = await upsertServiceToSupabase(item);
      if (res.data && !res.error) {
        syncedBySlug.set(res.data.slug, mergeServiceWithMeta({ ...item, ...res.data }));
      } else if (res.error) {
        syncErrorMsg = res.error;
      }
    }

    if (syncedBySlug.size > 0) {
      const reconciled = sortCmsServices(sorted.map((s) => syncedBySlug.get(s.slug) || s));
      setServices(reconciled);
      ls.set('local_services', reconciled);
    }

    const metaRes = await persistServicesMeta(sorted);
    if (!metaRes.ok && metaRes.error && !syncErrorMsg) {
      syncErrorMsg = metaRes.error;
    }

    if (syncErrorMsg) {
      localStorage.setItem('enka_services_dirty', 'true');
      if (!dbSession?.user) setShowDbAuthModal(true);
      showToast(`Saved services locally only — connect Live DB (${syncErrorMsg})`, 'error');
      return false;
    }

    localStorage.removeItem('enka_services_dirty');
    window.dispatchEvent(new Event('enka-cms-updated'));
    showToast(deletedService ? 'Service deleted from live database' : 'Services saved & synced to live database');
    return true;
  }, [dbSession, persistServicesMeta, showToast]);

  const saveBlogs = useCallback((b: any[]): boolean => {
    setBlogs(b);
    const okCms = ls.set('local_blogs_cms', b);
    const okPub = ls.set('local_blogs', b);
    // Keep track of slugs that are explicitly unpublished or removed locally
    const hiddenSlugs = b
      .filter((item) => !isBlogPublished(item) && item.slug)
      .map((item) => normalizeSlug(item.slug));
    const existingRemoved: string[] = ls.get('local_blogs_removed_slugs', []);
    const activePublishedSlugs = new Set(
      b.filter((item) => isBlogPublished(item) && item.slug).map((item) => normalizeSlug(item.slug))
    );
    const nextRemoved = Array.from(
      new Set([
        ...existingRemoved.filter((s) => !activePublishedSlugs.has(normalizeSlug(s))),
        ...hiddenSlugs,
      ])
    );
    ls.set('local_blogs_removed_slugs', nextRemoved);
    window.dispatchEvent(new Event('enka-blogs-updated'));
    return okCms && okPub;
  }, []);

  const saveTrainings = useCallback(async (
    nextList: any[],
    changedItem?: any,
    deletedId?: string
  ): Promise<boolean> => {
    setTrainings(nextList);
    ls.set('local_trainings', nextList);
    window.dispatchEvent(new Event('enka-cms-updated'));

    let errMsg = '';
    if (deletedId) {
      const delRes = await deleteTrainingFromSupabase(deletedId);
      if (!delRes.ok && delRes.error) errMsg = delRes.error;
    }
    if (changedItem) {
      const res = await upsertTrainingToSupabase(changedItem);
      if (res.data && !res.error) {
        const synced = nextList.map((t) => (t.id === changedItem.id ? res.data : t));
        setTrainings(synced);
        ls.set('local_trainings', synced);
      } else if (res.error) {
        errMsg = res.error;
      }
    }

    if (errMsg) {
      localStorage.setItem('enka_trainings_dirty', 'true');
      if (!dbSession?.user) setShowDbAuthModal(true);
      showToast(`Saved locally only — connect Live DB (${errMsg})`, 'error');
      return false;
    }
    localStorage.removeItem('enka_trainings_dirty');
    showToast(deletedId ? 'Course deleted from live database' : 'Training course saved & synced live');
    return true;
  }, [dbSession, showToast]);

  const saveProgrammes = useCallback(async (
    nextList: any[],
    changedItem?: any,
    deletedItem?: any
  ): Promise<boolean> => {
    setProgrammes(nextList);
    ls.set('local_programmes', nextList);
    window.dispatchEvent(new Event('enka-cms-updated'));

    let errMsg = '';
    if (deletedItem) {
      const delRes = await deleteProgrammeFromSupabase(deletedItem);
      if (!delRes.ok && delRes.error) errMsg = delRes.error;
    }
    if (changedItem) {
      const res = await upsertProgrammeToSupabase(changedItem);
      if (res.data && !res.error) {
        const synced = nextList.map((p) => (p.code === res.data.code || p.id === changedItem.id ? res.data : p));
        setProgrammes(synced);
        ls.set('local_programmes', synced);
      } else if (res.error) {
        errMsg = res.error;
      }
    }

    if (errMsg) {
      localStorage.setItem('enka_programmes_dirty', 'true');
      if (!dbSession?.user) setShowDbAuthModal(true);
      showToast(`Saved locally only — connect Live DB (${errMsg})`, 'error');
      return false;
    }
    localStorage.removeItem('enka_programmes_dirty');
    showToast(deletedItem ? 'Programme deleted from live database' : 'Programme saved & synced live');
    return true;
  }, [dbSession, showToast]);

  const refreshBlogsFromDb = useCallback(async (autoPushUnsynced = false) => {
    const { blogs: dbRows } = await fetchAllBlogsForAdmin();
    if (!dbRows) return 0;

    const syncedSet = new Set<string>(
      dbRows.map((row) => normalizeSlug(row.slug || row.id)).filter(Boolean)
    );

    const localRows: any[] = ls.get('local_blogs_cms', ls.get('local_blogs', []));
    const mergedMap = new Map<string, any>();

    for (const row of dbRows) {
      const key = normalizeSlug(row.slug || row.id);
      if (key) mergedMap.set(key, row);
    }

    let pushedCount = 0;
    for (const localRow of localRows) {
      const key = normalizeSlug(localRow.slug || localRow.id);
      if (!key || mergedMap.has(key)) continue;
      if (autoPushUnsynced) {
        const { data, error } = await upsertBlogToSupabase(localRow);
        if (data && !error) {
          const syncedKey = normalizeSlug(data.slug || data.id);
          if (syncedKey) syncedSet.add(syncedKey);
          mergedMap.set(syncedKey || key, data);
          pushedCount += 1;
          continue;
        }
      }
      mergedMap.set(key, localRow);
    }

    setDbSyncedSlugs(syncedSet);
    if (mergedMap.size === 0) return pushedCount;

    const merged = Array.from(mergedMap.values());
    setBlogs(merged);
    ls.set('local_blogs_cms', merged);
    ls.set('local_blogs', merged);
    if (pushedCount > 0) {
      window.dispatchEvent(new Event('enka-blogs-updated'));
    }
    return pushedCount;
  }, []);

  const refreshAllCmsFromDb = useCallback(async (autoPushDirty = false) => {
    setCmsSyncing(true);
    try {
      // 1. Site settings
      const settingsDirty = localStorage.getItem('enka_settings_dirty') === 'true';
      if (autoPushDirty && settingsDirty) {
        const localMap = ls.get('local_settings_map', {});
        const res = await upsertSiteSettingsToSupabase(localMap);
        if (res.ok) localStorage.removeItem('enka_settings_dirty');
      }
      const { settings: remoteSettings } = await fetchSiteSettingsFromSupabase();
      const stillSettingsDirty = localStorage.getItem('enka_settings_dirty') === 'true';
      const activeSettings = stillSettingsDirty
        ? { ...DEFAULT_SETTINGS, ...(remoteSettings || {}), ...ls.get('local_settings_map', {}) }
        : { ...DEFAULT_SETTINGS, ...(remoteSettings || {}) };
      setSettings(activeSettings);
      setSettingsVersion((v) => v + 1);
      if (!stillSettingsDirty) {
        ls.set('local_settings_map', activeSettings);
        ls.set('local_settings', Object.entries(activeSettings).map(([k, v]) => ({ key: k, value: v })));
      }

      // 2. Services
      const metaMap = parseServicesMeta(activeSettings.services_meta);
      const servicesDirty = localStorage.getItem('enka_services_dirty') === 'true';
      if (autoPushDirty && servicesDirty) {
        const localSvcs: any[] = ls.get('local_services', []);
        let allSvcsOk = true;
        for (const s of localSvcs) {
          const r = await upsertServiceToSupabase(s);
          if (r.error) allSvcsOk = false;
        }
        if (allSvcsOk) localStorage.removeItem('enka_services_dirty');
      }
      const { services: remoteServices } = await fetchServicesFromSupabase(false, metaMap);
      if (localStorage.getItem('enka_services_dirty') !== 'true') {
        const list = remoteServices && remoteServices.length > 0
          ? remoteServices
          : sortCmsServices(DEFAULT_SERVICES.map((s) => mergeServiceWithMeta(s, metaMap)));
        setServices(list);
        ls.set('local_services', list);
      }

      // 3. Trainings
      if (autoPushDirty && localStorage.getItem('enka_trainings_dirty') === 'true') {
        const localTr: any[] = ls.get('local_trainings', []);
        let trOk = true;
        for (const t of localTr) {
          const r = await upsertTrainingToSupabase(t);
          if (r.error) trOk = false;
        }
        if (trOk) localStorage.removeItem('enka_trainings_dirty');
      }
      const { trainings: remoteTrainings } = await fetchTrainingsFromSupabase(false);
      if (localStorage.getItem('enka_trainings_dirty') !== 'true' && remoteTrainings && remoteTrainings.length > 0) {
        setTrainings(remoteTrainings);
        ls.set('local_trainings', remoteTrainings);
      }

      // 4. Programmes
      if (autoPushDirty && localStorage.getItem('enka_programmes_dirty') === 'true') {
        const localPr: any[] = ls.get('local_programmes', []);
        let prOk = true;
        for (const p of localPr) {
          const r = await upsertProgrammeToSupabase(p);
          if (r.error) prOk = false;
        }
        if (prOk) localStorage.removeItem('enka_programmes_dirty');
      }
      const { programmes: remoteProgs } = await fetchProgrammesFromSupabase(false);
      if (localStorage.getItem('enka_programmes_dirty') !== 'true' && remoteProgs && remoteProgs.length > 0) {
        setProgrammes(remoteProgs);
        ls.set('local_programmes', remoteProgs);
      }

      // 5. Contacts & Visitors (read when authenticated)
      if (autoPushDirty) {
        try {
          const { data: contactRows } = await supabase
            .from('contact_submissions')
            .select('*')
            .order('created_at', { ascending: true });
          if (contactRows && contactRows.length > 0) {
            setContacts(contactRows.map((c: any) => ({ ...c, time: c.created_at || c.time })));
          }
          const { data: visitRows } = await supabase
            .from('page_visits')
            .select('*')
            .order('visited_at', { ascending: true })
            .limit(500);
          if (visitRows && visitRows.length > 0) {
            setVisitors(visitRows.map((v: any) => ({ ...v, time: v.visited_at || v.time })));
          }
        } catch { /* ignore */ }
      }

      // 6. Blogs
      const pushedBlogs = await refreshBlogsFromDb(autoPushDirty);
      window.dispatchEvent(new Event('enka-cms-updated'));
      return pushedBlogs || 0;
    } finally {
      setCmsSyncing(false);
    }
  }, [refreshBlogsFromDb]);

  // Listen for Supabase Auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const s = data?.session || null;
      setDbSession(s);
      if (s?.user) setAuthed(true);
    }).catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setDbSession(nextSession || null);
      if (nextSession?.user) setAuthed(true);
    });
    return () => {
      try { sub.subscription.unsubscribe(); } catch { /* ignore */ }
    };
  }, []);

  useEffect(() => {
    if (authed) {
      refreshAllCmsFromDb(Boolean(dbSession?.user));
    }
  }, [authed, dbSession, refreshAllCmsFromDb]);

  const handleGlobalDbConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalDbBusy(true);
    setGlobalDbErr('');
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: globalDbEmail.trim(),
        password: globalDbPassword,
      });
      if (error) {
        setGlobalDbErr(error.message);
        showToast(error.message, 'error');
        return;
      }
      setShowDbAuthModal(false);
      setGlobalDbPassword('');
      const pushedBlogs = (await refreshAllCmsFromDb(true)) || 0;
      showToast(
        pushedBlogs > 0
          ? `Connected to live DB & synced ${pushedBlogs} local post${pushedBlogs === 1 ? '' : 's'}`
          : 'Connected & synced with live database'
      );
    } catch (err: any) {
      const msg = err?.message || 'Could not sign in to live database';
      setGlobalDbErr(msg);
      showToast(msg, 'error');
    } finally {
      setGlobalDbBusy(false);
    }
  };

  // track visitor on mount
  useEffect(() => {
    const visit = { id: uid(), time: new Date().toISOString(), page: window.location.hash || '#home', ua: navigator.userAgent.slice(0, 80) };
    const updated = [...ls.get('local_visitors', []), visit].slice(-500);
    ls.set('local_visitors', updated);
    setVisitors(updated);
  }, []);

  // check auth
  useEffect(() => {
    if (ls.get('admin_authed') === true) setAuthed(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr('');
    if (loginMode === 'supabase') {
      setLoginBusy(true);
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: loginEmail.trim(),
          password: pw,
        });
        if (error) {
          setPwErr(error.message);
        } else if (data?.session) {
          setDbSession(data.session);
          setAuthed(true);
          ls.set('admin_authed', true);
        }
      } catch (err: any) {
        setPwErr(err?.message || 'Sign in failed');
      } finally {
        setLoginBusy(false);
      }
      return;
    }

    if (pw === ADMIN_PASS) { setAuthed(true); ls.set('admin_authed', true); }
    else { setPwErr('Incorrect password'); setTimeout(() => setPwErr(''), 2000); }
  };

  const handleLogout = async () => {
    try { await supabase.auth.signOut(); } catch { /* ignore */ }
    setDbSession(null);
    setAuthed(false);
    ls.set('admin_authed', false);
    onNavigate('home');
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <img src="/biglogo.png" alt="Enka Prime" className="h-16 mx-auto mb-4 object-contain" />
            <h1 className="text-2xl font-bold" style={{ color: NAVY }}>Admin Portal</h1>
            <p className="text-gray-400 text-sm mt-1">Sign in to manage content and publish articles</p>
          </div>
          <form onSubmit={handleLogin} className="bg-white p-7 rounded-2xl shadow-lg border border-gray-100">
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-gray-100 rounded-xl mb-5">
              <button
                type="button"
                onClick={() => { setLoginMode('supabase'); setPwErr(''); }}
                className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                  loginMode === 'supabase' ? 'bg-white shadow-sm text-slate-900' : 'text-gray-500'
                }`}
              >
                Live DB Login
              </button>
              <button
                type="button"
                onClick={() => { setLoginMode('local'); setPwErr(''); }}
                className={`py-2 text-xs font-bold rounded-lg transition-colors ${
                  loginMode === 'local' ? 'bg-white shadow-sm text-slate-900' : 'text-gray-500'
                }`}
              >
                Portal Password
              </button>
            </div>
            {pwErr && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-xs sm:text-sm flex items-center gap-2"><AlertCircle size={14} className="flex-shrink-0" />{pwErr}</div>}
            {loginMode === 'supabase' && (
              <>
                <label className="block text-sm font-semibold mb-1.5" style={{ color: NAVY }}>Admin Email</label>
                <input
                  type="email"
                  value={loginEmail}
                  onChange={e => setLoginEmail(e.target.value)}
                  required
                  placeholder="admin@enkaprime.com"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 mb-4 text-gray-800"
                />
              </>
            )}
            <label className="block text-sm font-semibold mb-1.5" style={{ color: NAVY }}>Password</label>
            <input type="password" value={pw} onChange={e => setPw(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 mb-5 text-gray-800" />
            <button type="submit" disabled={loginBusy} className="w-full py-3.5 font-bold rounded-xl text-white disabled:opacity-60" style={{ background: NAVY }}>
              {loginBusy ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
          <button onClick={() => onNavigate('home')} className="w-full mt-4 text-gray-400 text-sm hover:text-gray-600 transition-colors">← Back to Website</button>
        </div>
      </div>
    );
  }

  const TABS = [
    { id: 'dashboard',  label: 'Dashboard',          icon: LayoutDashboard },
    { id: 'home',       label: 'Home Page',           icon: Home },
    { id: 'about',      label: 'About Page',          icon: Info },
    { id: 'services',   label: 'Services',            icon: Briefcase },
    { id: 'trainings',  label: 'Training Courses',    icon: GraduationCap },
    { id: 'programmes', label: 'Training Calendar',   icon: BookOpen },
    { id: 'blogs',      label: 'Blogs',               icon: BookOpen },
    { id: 'people',     label: 'People & Partners',   icon: Users },
    { id: 'contact',    label: 'Contact',             icon: Phone },
    { id: 'banner',     label: 'Download Banner',     icon: Download },
    { id: 'seo',        label: 'SEO Management',      icon: Globe },
    { id: 'backup',     label: 'Backup & Recovery',   icon: HardDrive },
    { id: 'visitors',   label: 'Visitors & Leads',    icon: Eye },
    { id: 'settings',   label: 'Site Settings',       icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-white border-r border-gray-100 shadow-xl transition-all duration-300 ${sidebarOpen ? 'w-60' : 'w-16'} overflow-hidden`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-100 h-16 flex-shrink-0">
          {sidebarOpen && <span className="font-bold text-sm" style={{ color: NAVY }}>Enka CMS</span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors ml-auto">
            {sidebarOpen ? <X size={18} className="text-gray-500" /> : <Menu size={18} className="text-gray-500" />}
          </button>
        </div>
        <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto">
          {TABS.map(t => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => { setTab(t.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-all ${active ? 'text-white' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`}
                style={active ? { background: NAVY } : {}}>
                <Icon size={18} className="flex-shrink-0" />
                {sidebarOpen && <span>{t.label}</span>}
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-gray-100">
          <button onClick={handleLogout} className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors`}>
            <LogOut size={18} />
            {sidebarOpen && 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 ml-16 flex flex-col min-h-screen min-w-0">
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between gap-2 px-4 sm:px-6 sticky top-0 z-30">
          <h1 className="font-bold text-base sm:text-lg truncate" style={{ color: NAVY }}>{TABS.find(t => t.id === tab)?.label}</h1>
          <div className="flex items-center gap-2 flex-shrink-0">
            {dbSession?.user ? (
              <button
                type="button"
                disabled={cmsSyncing}
                onClick={() => refreshAllCmsFromDb(true).then(() => showToast('Synced latest content with live database'))}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
                title="Connected to live Supabase DB — click to refresh & sync"
              >
                <span className={`w-2 h-2 rounded-full bg-green-500 ${cmsSyncing ? 'animate-ping' : ''}`} />
                <span className="hidden sm:inline">{cmsSyncing ? 'Syncing...' : 'Live DB Connected'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowDbAuthModal(true)}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 hover:bg-amber-100 transition-colors"
              >
                <Database size={13} />
                <span>Local Only · Connect Live DB</span>
              </button>
            )}
            <button onClick={() => onNavigate('home')}
              className="flex items-center gap-2 text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors flex-shrink-0" style={{ color: NAVY }}>
              <Eye size={16} /> <span className="hidden sm:inline">Preview Site</span>
            </button>
          </div>
        </header>

        {showDbAuthModal && !dbSession?.user && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold" style={{ color: NAVY }}>Connect Live Database</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Sign in once with your Supabase admin account so all page edits, services, trainings and blogs save directly to the live database.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDbAuthModal(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>
              {globalDbErr && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{globalDbErr}</span>
                </div>
              )}
              <form onSubmit={handleGlobalDbConnect} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Admin Email</label>
                  <input
                    type="email"
                    required
                    value={globalDbEmail}
                    onChange={(e) => setGlobalDbEmail(e.target.value)}
                    placeholder="admin@enkaprime.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Password</label>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={globalDbPassword}
                    onChange={(e) => setGlobalDbPassword(e.target.value)}
                    placeholder="Enter your Supabase admin password"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-800 focus:outline-none focus:border-yellow-500"
                  />
                </div>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowDbAuthModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={globalDbBusy}
                    className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white disabled:opacity-60"
                    style={{ background: NAVY }}
                  >
                    {globalDbBusy ? 'Connecting & Syncing...' : 'Sign In & Sync Live'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {tab === 'dashboard' && <DashboardTab services={services} blogs={blogs} trainings={trainings} contacts={contacts} visitors={visitors} setTab={setTab} />}
          {tab === 'home' && <HomeTab key={`home-${settingsVersion}`} settings={settings} saveSettings={saveSettings} />}
          {tab === 'about' && <AboutTab key={`about-${settingsVersion}`} settings={settings} saveSettings={saveSettings} />}
          {tab === 'services' && <ServicesTab services={services} saveServices={saveServices} showToast={showToast} />}
          {tab === 'trainings' && <TrainingsTab trainings={trainings} saveTrainings={saveTrainings} showToast={showToast} />}
          {tab === 'programmes' && <ProgrammesTab programmes={programmes} saveProgrammes={saveProgrammes} showToast={showToast} />}
          {tab === 'blogs' && (
            <BlogsTab
              blogs={blogs}
              saveBlogs={saveBlogs}
              showToast={showToast}
              onNavigate={onNavigate}
              dbSession={dbSession}
              dbSyncedSlugs={dbSyncedSlugs}
              setDbSyncedSlugs={setDbSyncedSlugs}
              showDbAuth={showDbAuthModal}
              setShowDbAuth={setShowDbAuthModal}
            />
          )}
          {tab === 'people' && (
            <AdminPeople
              settings={settings}
              onSaveSettings={async (updates) => {
                const ok = await saveSettings(updates);
                return ok;
              }}
              showToast={showToast}
            />
          )}
          {tab === 'contact' && <ContactTab key={`contact-${settingsVersion}`} settings={settings} saveSettings={saveSettings} contacts={contacts} />}
          {tab === 'banner' && <BannerTab key={`banner-${settingsVersion}`} settings={settings} saveSettings={saveSettings} />}
          {tab === 'seo' && (
            <AdminSEO
              settings={settings}
              showToast={showToast}
            />
          )}
          {tab === 'backup' && <AdminBackup showToast={showToast} />}
          {tab === 'visitors' && <VisitorsTab visitors={visitors} contacts={contacts} />}
          {tab === 'settings' && <SiteSettingsTab key={`settings-${settingsVersion}`} settings={settings} saveSettings={saveSettings} />}
        </div>
      </main>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
function DashboardTab({ services, blogs, trainings, contacts, visitors, setTab }: any) {
  const today = visitors.filter((v: any) => v.time?.startsWith(new Date().toISOString().slice(0, 10))).length;
  const stats = [
    { label: 'Total Visitors', value: visitors.length, icon: Eye, color: '#3b82f6', tab: 'visitors' },
    { label: 'Today\'s Visits', value: today, icon: Clock, color: '#10b981', tab: 'visitors' },
    { label: 'Contact Leads', value: contacts.length, icon: Mail, color: GOLD, tab: 'contact' },
    { label: 'Published Blogs', value: blogs.filter((b: any) => b.is_published).length, icon: BookOpen, color: '#8b5cf6', tab: 'blogs' },
  ];
  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => {
          const Icon = s.icon;
          return (
            <button key={s.label} onClick={() => setTab(s.tab)}
              className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all text-left group">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-gray-400 uppercase">{s.label}</span>
                <Icon size={18} style={{ color: s.color }} />
              </div>
              <div className="text-3xl font-extrabold" style={{ color: NAVY }}>{s.value}</div>
            </button>
          );
        })}
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { label: 'Active Services', count: services.filter((s: any) => s.is_active).length, tab: 'services', icon: Briefcase },
          { label: 'Training Courses', count: trainings.filter((t: any) => t.is_active).length, tab: 'trainings', icon: GraduationCap },
          { label: 'Blog Articles', count: blogs.length, tab: 'blogs', icon: BookOpen },
        ].map(c => {
          const Icon = c.icon;
          return (
            <button key={c.label} onClick={() => setTab(c.tab)}
              className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all text-left flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${NAVY}10` }}>
                <Icon size={22} style={{ color: NAVY }} />
              </div>
              <div>
                <div className="text-xs text-gray-400 font-bold uppercase">{c.label}</div>
                <div className="text-2xl font-extrabold" style={{ color: NAVY }}>{c.count}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent contacts */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-bold text-base mb-4" style={{ color: NAVY }}>Recent Contact Submissions</h3>
        {contacts.length === 0
          ? <p className="text-gray-400 text-sm">No submissions yet.</p>
          : <div className="space-y-2 max-h-64 overflow-y-auto">
            {[...contacts].reverse().slice(0, 5).map((c: any) => (
              <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <div className="font-semibold text-sm text-gray-800">{c.name} — <span className="text-gray-500 text-xs">{c.email}</span></div>
                  <div className="text-xs text-gray-400 mt-0.5">{c.message?.slice(0, 60)}…</div>
                </div>
                <div className="text-[10px] text-gray-400 flex-shrink-0 ml-3">{new Date(c.time).toLocaleDateString()}</div>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
}

// ── HOME PAGE TAB ─────────────────────────────────────────────────────────────
const INDUSTRY_ICON_OPTIONS = [
  'Plane', 'HardHat', 'Flame', 'Ship', 'Building',
  'Landmark', 'Users2', 'Database', 'Briefcase', 'Shield', 'ShieldAlert', 'Award',
];

function HomeTab({ settings, saveSettings }: any) {
  const [form, setForm] = useState({ ...settings });
  const s = (k: string) => form[k] || '';
  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  // Parse slides array from settings
  const getSlides = (): string[] => {
    try {
      const parsed = JSON.parse(form.hero_slides || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch { /* ignore */ }
    return [
      form.hero_image || '/company1.jpg',
      'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1600',
      'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1600',
      'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1600',
    ];
  };

  const updateSlide = (index: number, value: string) => {
    const slides = getSlides();
    slides[index] = value;
    setForm((f: any) => ({ ...f, hero_slides: JSON.stringify(slides), hero_image: slides[0] }));
  };

  const slides = getSlides();
  const heroStats: HeroStatItem[] = parseHeroStats(form.hero_stats);
  const industries: IndustryCardItem[] = parseIndustriesList(form.industries_list);
  const whyItems: WhyPartnerItem[] = parseWhyPartnerItems(form.why_partner_items);

  const updateHeroStat = (idx: number, patch: Partial<HeroStatItem>) => {
    const next = heroStats.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    set('hero_stats', JSON.stringify(next));
  };

  const updateIndustry = (idx: number, patch: Partial<IndustryCardItem>) => {
    const next = industries.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    set('industries_list', JSON.stringify(next));
  };

  const moveIndustry = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= industries.length) return;
    const next = [...industries];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    set('industries_list', JSON.stringify(next));
  };

  const addIndustry = () => {
    const next: IndustryCardItem[] = [
      ...industries,
      {
        id: `ind-${Date.now()}`,
        title: 'New Industry Sector',
        desc: 'Describe how Enka Prime supports organisations in this sector.',
        image: 'https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg?auto=compress&cs=tinysrgb&w=1200',
        image_alt: 'Industry sector representative image',
        icon: 'Briefcase',
        is_active: true,
      },
    ];
    set('industries_list', JSON.stringify(next));
  };

  const removeIndustry = (idx: number) => {
    if (!confirm('Remove this industry card?')) return;
    set('industries_list', JSON.stringify(industries.filter((_, i) => i !== idx)));
  };

  const updateWhyItem = (idx: number, patch: Partial<WhyPartnerItem>) => {
    const next = whyItems.map((item, i) => (i === idx ? { ...item, ...patch } : item));
    set('why_partner_items', JSON.stringify(next));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <Section title="Hero Slider Images">
        <p className="text-xs text-gray-500 -mt-2">All 4 images rotate automatically every 8 seconds with a Pause/Play button.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {slides.map((src, i) => (
            <SlideUpload
              key={i}
              label={`Slide ${i + 1}${i === 0 ? ' (First / Main)' : ''}`}
              value={src}
              onChange={v => updateSlide(i, v)}
            />
          ))}
        </div>
      </Section>

      <Section title="Hero Text Content">
        <Field label="Hero Title" value={s('hero_title')} onChange={v => set('hero_title', v)} />
        <Field label="Badge Text" value={s('hero_badge_text')} onChange={v => set('hero_badge_text', v)} />
        <Field label="Description" value={s('hero_description')} onChange={v => set('hero_description', v)} multiline rows={3} />
        <Field label="Rotating Words (comma separated)" value={s('hero_rotator_words')} onChange={v => set('hero_rotator_words', v)} />
      </Section>

      <Section title="Homepage Hero Statistics (3 Cards)">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {heroStats.slice(0, 3).map((stat, idx) => (
            <div key={idx} className="p-3.5 rounded-xl border border-gray-200 bg-gray-50 space-y-2">
              <Field label={`Card ${idx + 1} Number`} value={stat.value} onChange={v => updateHeroStat(idx, { value: v })} />
              <Field label="Label" value={stat.label} onChange={v => updateHeroStat(idx, { label: v })} />
              <Field label="Sub-label (optional)" value={stat.small || ''} onChange={v => updateHeroStat(idx, { small: v })} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="CTA Banner Section">
        <ImageUpload label="CTA Background Image" value={s('cta_image')} onChange={v => set('cta_image', v)} />
        <Field label="CTA Title" value={s('cta_title')} onChange={v => set('cta_title', v)} />
        <Field label="Highlighted Text" value={s('cta_discipline_highlight')} onChange={v => set('cta_discipline_highlight', v)} />
        <Field label="CTA Description" value={s('cta_description')} onChange={v => set('cta_description', v)} multiline />
      </Section>

      <Section title="Who We Are (Homepage About Preview)">
        <ImageUpload label="Representative Consulting Image" value={s('about_image')} onChange={v => set('about_image', v)} />
        <Field label="Image Alt Text (Accessibility)" value={s('about_image_alt') || 'Collaborative Systems Consulting'} onChange={v => set('about_image_alt', v)} />
        <Field label="About Title" value={s('about_title')} onChange={v => set('about_title', v)} />
        <Field label="About Subtitle" value={s('about_subtitle')} onChange={v => set('about_subtitle', v)} />
        <Field label="Description" value={s('about_description')} onChange={v => set('about_description', v)} multiline rows={4} />
        <Field label="Extended Text" value={s('about_extended')} onChange={v => set('about_extended', v)} multiline rows={4} />
        <Field label="Bullet Points (comma separated)" value={s('about_bullets')} onChange={v => set('about_bullets', v)} multiline rows={3} />
        <Field label="Pull Quote" value={s('about_pull_quote')} onChange={v => set('about_pull_quote', v)} multiline />
      </Section>

      <Section title="Our Expertise Section Headings">
        <Field label="Section Label" value={s('expertise_section_label')} onChange={v => set('expertise_section_label', v)} />
        <Field label="Section Heading" value={s('expertise_section_heading')} onChange={v => set('expertise_section_heading', v)} />
        <Field label="Introductory Description" value={s('expertise_section_description')} onChange={v => set('expertise_section_description', v)} multiline rows={2} />
      </Section>

      <Section title="Industries & Markets Section (9 Cards)">
        <Field label="Section Label" value={s('industries_section_label')} onChange={v => set('industries_section_label', v)} />
        <Field label="Section Heading" value={s('industries_section_heading')} onChange={v => set('industries_section_heading', v)} />
        <Field label="Introductory Description" value={s('industries_section_description')} onChange={v => set('industries_section_description', v)} multiline rows={3} />
        <div className="space-y-4 pt-2">
          {industries.map((ind, idx) => (
            <div key={ind.id || idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase text-gray-500">
                  Card {idx + 1}: {ind.title || 'Untitled'}
                </span>
                <div className="flex items-center gap-1.5">
                  <button type="button" disabled={idx === 0} onClick={() => moveIndustry(idx, -1)} className="p-1.5 rounded bg-white border border-gray-200 disabled:opacity-30" title="Move Up"><ArrowUp size={13} /></button>
                  <button type="button" disabled={idx === industries.length - 1} onClick={() => moveIndustry(idx, 1)} className="p-1.5 rounded bg-white border border-gray-200 disabled:opacity-30" title="Move Down"><ArrowDown size={13} /></button>
                  <button
                    type="button"
                    onClick={() => updateIndustry(idx, { is_active: !ind.is_active })}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${ind.is_active !== false ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'}`}
                  >
                    {ind.is_active !== false ? 'Visible' : 'Hidden'}
                  </button>
                  <button type="button" onClick={() => removeIndustry(idx)} className="p-1.5 rounded text-red-500 hover:bg-red-50" title="Delete Card"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Title" value={ind.title} onChange={v => updateIndustry(idx, { title: v })} />
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Icon</label>
                  <select
                    value={ind.icon || 'Briefcase'}
                    onChange={e => updateIndustry(idx, { icon: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white text-gray-800"
                  >
                    {INDUSTRY_ICON_OPTIONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                </div>
              </div>
              <Field label="Description" value={ind.desc} onChange={v => updateIndustry(idx, { desc: v })} multiline rows={2} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ImageUpload label="Industry Photo" value={ind.image || ''} onChange={v => updateIndustry(idx, { image: v })} />
                <Field label="Image URL (or upload left)" value={ind.image || ''} onChange={v => updateIndustry(idx, { image: v })} />
              </div>
              <Field label="Image Alt Text" value={ind.image_alt || ind.title} onChange={v => updateIndustry(idx, { image_alt: v })} />
            </div>
          ))}
          <button
            type="button"
            onClick={addIndustry}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold text-white"
            style={{ background: NAVY }}
          >
            <Plus size={14} /> Add Industry Card
          </button>
        </div>
      </Section>

      <Section title="Why Partner With Enka Prime? (5 Cards)">
        <Field label="Section Label" value={s('why_partner_label')} onChange={v => set('why_partner_label', v)} />
        <Field label="Section Heading" value={s('why_partner_heading')} onChange={v => set('why_partner_heading', v)} />
        <div className="space-y-3 pt-2">
          {whyItems.map((item, idx) => (
            <div key={item.id || idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50 space-y-2.5">
              <Field label={`Card ${idx + 1} Heading`} value={item.title} onChange={v => updateWhyItem(idx, { title: v })} />
              <Field label="Description" value={item.desc} onChange={v => updateWhyItem(idx, { desc: v })} multiline rows={2} />
            </div>
          ))}
        </div>
      </Section>

      <SaveBar onSave={() => saveSettings(form)} />
    </div>
  );
}

// ── ABOUT TAB ─────────────────────────────────────────────────────────────────
function PrimeItemsEditor({
  title,
  subtitle,
  icon: Icon,
  items,
  onChange,
}: {
  title: string;
  subtitle: string;
  icon: any;
  items: PrimeItem[];
  onChange: (next: PrimeItem[]) => void;
}) {
  const updateRow = (idx: number, patch: Partial<PrimeItem>) => {
    const next = items.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    onChange(next);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
      <div className="flex items-start gap-2.5 border-b pb-3">
        <Icon size={18} className="mt-0.5 flex-shrink-0" style={{ color: GOLD }} />
        <div>
          <h3 className="font-bold text-sm uppercase tracking-wider text-gray-600">{title}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div className="space-y-3">
        {items.map((item, idx) => (
          <div key={idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-2.5">
            <div className="grid grid-cols-12 gap-2.5">
              <div className="col-span-3 sm:col-span-2">
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Letter</label>
                <input
                  type="text"
                  maxLength={3}
                  value={item.letter}
                  onChange={(e) => updateRow(idx, { letter: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-black text-center rounded-lg border border-gray-200 bg-white text-gray-800 focus:outline-none focus:border-yellow-400"
                />
              </div>
              <div className="col-span-9 sm:col-span-10">
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Heading / Name</label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => updateRow(idx, { title: e.target.value })}
                  className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-gray-200 bg-white text-gray-800 focus:outline-none focus:border-yellow-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Description</label>
              <textarea
                rows={2}
                value={item.description}
                onChange={(e) => updateRow(idx, { description: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white text-gray-800 focus:outline-none focus:border-yellow-400"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AboutTab({ settings, saveSettings }: any) {
  const [form, setForm] = useState({ ...settings });
  const s = (k: string) => form[k] || '';
  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  const coreValues = parsePrimeItems(form.prime_core_values, DEFAULT_PRIME_CORE_VALUES);
  const primeApproach = parsePrimeItems(form.prime_systems_approach, DEFAULT_PRIME_SYSTEMS_APPROACH);

  return (
    <div className="space-y-6 max-w-3xl">
      <Section title="About Page Hero">
        <ImageUpload label="About Hero Image" value={s('about_hero_image')} onChange={v => set('about_hero_image', v)} />
        <Field label="Page Title" value={s('about_page_title')} onChange={v => set('about_page_title', v)} />
        <Field label="Subtitle" value={s('about_page_subtitle')} onChange={v => set('about_page_subtitle', v)} />
      </Section>
      <Section title="Our Story Section">
        <Field label="Heading" value={s('about_story_heading')} onChange={v => set('about_story_heading', v)} />
        <Field label="Main Description" value={s('about_story_description')} onChange={v => set('about_story_description', v)} multiline rows={6} />
        <Field label="Extended Description" value={s('about_story_extended')} onChange={v => set('about_story_extended', v)} multiline rows={6} />
        <Field label="Tagline" value={s('about_tagline')} onChange={v => set('about_tagline', v)} />
      </Section>
      <Section title="Mission & Vision">
        <Field label="Mission Statement" value={s('about_mission')} onChange={v => set('about_mission', v)} multiline rows={3} />
        <Field label="Vision Statement" value={s('about_vision')} onChange={v => set('about_vision', v)} multiline rows={3} />
      </Section>
      <PrimeItemsEditor
        title="Our PRIME Core Values"
        subtitle="Displayed on both the Homepage and About Page."
        icon={Compass}
        items={coreValues}
        onChange={(next) => set('prime_core_values', JSON.stringify(next))}
      />
      <PrimeItemsEditor
        title="Our P.R.I.M.E. Systems Approach™"
        subtitle="SHELL-informed methodology showcased across Homepage and About Page."
        icon={Layers}
        items={primeApproach}
        onChange={(next) => set('prime_systems_approach', JSON.stringify(next))}
      />
      <SaveBar onSave={() => saveSettings(form)} />
    </div>
  );
}

// ── SERVICES TAB ──────────────────────────────────────────────────────────────
function ServicesTab({ services, saveServices, showToast }: any) {
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({});
  const [saving, setSaving] = useState(false);

  const openEdit = (svc: CmsService) => { setEditing(svc); setForm({ ...svc }); };
  const openNew = () => {
    const n: CmsService = {
      id: createUuid(),
      slug: '',
      title: '',
      tagline: '',
      short_description: '',
      long_description: '',
      image_url: '',
      is_active: true,
      sort_order: services.length + 1,
      service_group: 'supporting',
      strategic_role: 'Supporting operational service',
      governance_note: '',
      components: [],
      pain_points: [],
      solutions: [],
      benefits: [],
    };
    setEditing(n);
    setForm(n);
  };

  const handleSave = async () => {
    if (!(form.title || '').trim()) {
      showToast('Please enter a service title', 'error');
      return;
    }
    const cleanSlug = (form.slug || form.title || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (!cleanSlug) {
      showToast('Please enter a valid slug', 'error');
      return;
    }

    const nextSvc: CmsService = mergeServiceWithMeta({
      ...form,
      slug: cleanSlug,
      id: form.id || createUuid(),
    });

    const exists = services.some((s: CmsService) => s.id === nextSvc.id || s.slug === nextSvc.slug);
    const updated = exists
      ? services.map((s: CmsService) => (s.id === nextSvc.id || s.slug === nextSvc.slug ? nextSvc : s))
      : [...services, nextSvc];

    setSaving(true);
    await saveServices(updated, [nextSvc]);
    setSaving(false);
    setEditing(null);
  };

  const handleDelete = async (svc: CmsService) => {
    if (!confirm(`Delete "${svc.title}"?`)) return;
    await saveServices(
      services.filter((s: CmsService) => s.id !== svc.id && s.slug !== svc.slug),
      undefined,
      svc
    );
  };

  const toggleActive = async (svc: CmsService) => {
    const toggled = { ...svc, is_active: !svc.is_active };
    const updated = services.map((s: CmsService) => (s.slug === svc.slug ? toggled : s));
    await saveServices(updated, [toggled]);
  };

  const moveWithinGroup = async (group: ServiceGroup, indexInGroup: number, direction: -1 | 1) => {
    const groupList = services.filter((s: CmsService) => s.service_group === group);
    const targetIdx = indexInGroup + direction;
    if (targetIdx < 0 || targetIdx >= groupList.length) return;

    const reorderedGroup = [...groupList];
    const [moved] = reorderedGroup.splice(indexInGroup, 1);
    reorderedGroup.splice(targetIdx, 0, moved);

    const otherGroup = services.filter((s: CmsService) => s.service_group !== group);
    const combined = group === 'principal'
      ? [...reorderedGroup, ...otherGroup]
      : [...otherGroup, ...reorderedGroup];

    const normalized = combined.map((item, idx) => ({ ...item, sort_order: idx + 1 }));
    await saveServices(normalized, normalized);
  };

  if (editing) return (
    <div className="max-w-2xl space-y-5">
      <button onClick={() => setEditing(null)} className="text-sm font-semibold text-gray-500 hover:text-gray-800 flex items-center gap-1">← Back to Services</button>
      <h2 className="text-xl font-bold" style={{ color: NAVY }}>{form.id && services.find((s: any) => s.id === form.id) ? 'Edit Service' : 'New Service'}</h2>
      <Section title="Hierarchy & Classification">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Practice Group</label>
            <select
              value={form.service_group || 'supporting'}
              onChange={(e) => setForm((f: any) => ({ ...f, service_group: e.target.value as ServiceGroup }))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800"
            >
              <option value="principal">Principal Consulting Practice</option>
              <option value="supporting">Capacity Development &amp; Supporting Service</option>
            </select>
          </div>
          <Field
            label="Strategic Role Label"
            value={form.strategic_role || ''}
            onChange={(v) => setForm((f: any) => ({ ...f, strategic_role: v }))}
          />
        </div>
        <Field
          label="Engagement Governance / Qualification Note (optional)"
          value={form.governance_note || ''}
          onChange={(v) => setForm((f: any) => ({ ...f, governance_note: v }))}
          multiline
          rows={2}
        />
      </Section>
      <Section title="Service Details">
        <ImageUpload label="Service Image" value={form.image_url || ''} onChange={v => setForm((f: any) => ({ ...f, image_url: v }))} />
        <Field label="Title" value={form.title || ''} onChange={v => setForm((f: any) => ({ ...f, title: v }))} />
        <Field label="Slug (url key)" value={form.slug || ''} onChange={v => setForm((f: any) => ({ ...f, slug: v }))} />
        <Field label="Tagline" value={form.tagline || ''} onChange={v => setForm((f: any) => ({ ...f, tagline: v }))} />
        <Field label="Short Description" value={form.short_description || ''} onChange={v => setForm((f: any) => ({ ...f, short_description: v }))} multiline rows={3} />
        <Field label="Full Description" value={form.long_description || ''} onChange={v => setForm((f: any) => ({ ...f, long_description: v }))} multiline rows={6} />
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 cursor-pointer">
          <input type="checkbox" checked={form.is_active !== false} onChange={e => setForm((f: any) => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-yellow-500" />
          Active (visible on site)
        </label>
      </Section>
      <ArrayEditor label="Scope of Service (What We Deliver)" items={form.components || []} onChange={v => setForm((f: any) => ({ ...f, components: v }))} />
      <ArrayEditor label="Pain Points (What Organisations Struggle With)" items={form.pain_points || []} onChange={v => setForm((f: any) => ({ ...f, pain_points: v }))} />
      <ArrayEditor label="Our Approach (How Enka Prime Intervenes)" items={form.solutions || []} onChange={v => setForm((f: any) => ({ ...f, solutions: v }))} />
      <ArrayEditor label="Benefits & Outcomes" items={form.benefits || []} onChange={v => setForm((f: any) => ({ ...f, benefits: v }))} />
      <div className="flex gap-3">
        <button disabled={saving} onClick={handleSave} className="px-6 py-2.5 rounded-xl text-white font-bold disabled:opacity-60" style={{ background: NAVY }}>
          {saving ? 'Saving & Syncing...' : 'Save & Sync Live'}
        </button>
        <button onClick={() => setEditing(null)} className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold">Cancel</button>
      </div>
    </div>
  );

  const principalGroup = services.filter((s: CmsService) => s.service_group === 'principal');
  const supportingGroup = services.filter((s: CmsService) => s.service_group !== 'principal');

  const renderGroupList = (group: ServiceGroup, label: string, items: CmsService[]) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-extrabold uppercase tracking-widest" style={{ color: group === 'principal' ? GOLD : '#6b7280' }}>
          {label} ({items.length})
        </h3>
      </div>
      {items.map((s: CmsService, idx: number) => (
        <div key={s.slug || s.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
          <div className="w-full sm:w-16 h-32 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
            {s.image_url && <img src={s.image_url} alt={s.title} className="w-full h-full object-cover" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-gray-800">{s.title}</span>
              {s.strategic_role && (
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  {s.strategic_role}
                </span>
              )}
            </div>
            <div className="text-xs text-gray-400 mt-0.5 line-clamp-2">{s.short_description}</div>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0 justify-end">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => moveWithinGroup(group, idx, -1)}
              title="Move Up"
              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30"
            >
              <ArrowUp size={14} className="text-gray-600" />
            </button>
            <button
              type="button"
              disabled={idx === items.length - 1}
              onClick={() => moveWithinGroup(group, idx, 1)}
              title="Move Down"
              className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30"
            >
              <ArrowDown size={14} className="text-gray-600" />
            </button>
            <button onClick={() => toggleActive(s)}
              className={`px-3 py-1 rounded-full text-xs font-bold ${s.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
              {s.is_active ? 'Active' : 'Hidden'}
            </button>
            <button onClick={() => openEdit(s)} className="p-2 rounded-lg hover:bg-gray-100 transition-colors"><Edit3 size={15} className="text-gray-500" /></button>
            <button onClick={() => handleDelete(s)} className="p-2 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={15} className="text-red-400" /></button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: NAVY }}>Services &amp; Practice Hierarchy ({services.length})</h2>
          <p className="text-xs text-gray-400 mt-0.5">Reorder services within their group or edit details — every save syncs directly to the live DB.</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold" style={{ background: NAVY }}>
          <Plus size={16} /> Add Service
        </button>
      </div>
      {renderGroupList('principal', '1. Principal Consulting Practices', principalGroup)}
      {renderGroupList('supporting', '2. Capacity Development & Supporting Services', supportingGroup)}
    </div>
  );
}

// ── TRAININGS TAB ─────────────────────────────────────────────────────────────
function TrainingsTab({ trainings, saveTrainings, showToast }: any) {
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({});

  const openEdit = (t: any) => { setEditing(t); setForm({ ...t }); };
  const openNew = () => { const n = { id: createUuid(), title: '', short_summary: '', synopsis: '', image_url: '', category: 'Leadership', duration: '2 Days', is_active: true, sort_order: trainings.length + 1 }; setEditing(n); setForm(n); };

  const handleSave = async () => {
    if (!(form.title || '').trim()) {
      showToast('Course title is required', 'error');
      return;
    }
    const updated = trainings.find((t: any) => t.id === form.id)
      ? trainings.map((t: any) => t.id === form.id ? form : t)
      : [...trainings, form];
    await saveTrainings(updated, form);
    setEditing(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course?')) return;
    await saveTrainings(trainings.filter((t: any) => t.id !== id), undefined, id);
  };

  const CATS = ['Leadership', 'Customer Service', 'HSE', 'Finance', 'Digital', 'General'];

  if (editing) return (
    <div className="max-w-2xl space-y-5">
      <button onClick={() => setEditing(null)} className="text-sm font-semibold text-gray-500 hover:text-gray-800">← Back to Trainings</button>
      <h2 className="text-xl font-bold" style={{ color: NAVY }}>Edit Training Course</h2>
      <Section title="">
        <ImageUpload label="Course Image" value={form.image_url || ''} onChange={v => setForm((f: any) => ({ ...f, image_url: v }))} />
        <Field label="Title" value={form.title || ''} onChange={v => setForm((f: any) => ({ ...f, title: v }))} />
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Category</label>
          <select value={form.category || 'Leadership'} onChange={e => setForm((f: any) => ({ ...f, category: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800">
            {CATS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <Field label="Duration (e.g. 3 Days)" value={form.duration || ''} onChange={v => setForm((f: any) => ({ ...f, duration: v }))} />
        <Field label="Short Summary" value={form.short_summary || ''} onChange={v => setForm((f: any) => ({ ...f, short_summary: v }))} multiline rows={3} />
        <Field label="Full Synopsis" value={form.synopsis || ''} onChange={v => setForm((f: any) => ({ ...f, synopsis: v }))} multiline rows={6} />
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 cursor-pointer">
          <input type="checkbox" checked={form.is_active} onChange={e => setForm((f: any) => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-yellow-500" />
          Active
        </label>
      </Section>
      <div className="flex gap-3">
        <button onClick={handleSave} className="px-6 py-2.5 rounded-xl text-white font-bold" style={{ background: NAVY }}>Save</button>
        <button onClick={() => setEditing(null)} className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold">Cancel</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold" style={{ color: NAVY }}>Training Courses ({trainings.length})</h2>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold" style={{ background: NAVY }}>
          <Plus size={16} /> Add Course
        </button>
      </div>
      {trainings.map((t: any) => (
        <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex gap-4 items-center">
          <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
            {t.image_url && <img src={t.image_url} alt={t.title} className="w-full h-full object-cover" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-gray-800">{t.title}</div>
            <div className="flex gap-2 mt-1">
              <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-600 font-bold">{t.category}</span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-gray-100 text-gray-500 font-bold">{t.duration}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={() => openEdit(t)} className="p-2 rounded-lg hover:bg-gray-100"><Edit3 size={15} className="text-gray-500" /></button>
            <button onClick={() => handleDelete(t.id)} className="p-2 rounded-lg hover:bg-red-50"><Trash2 size={15} className="text-red-400" /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── BLOGS TAB ─────────────────────────────────────────────────────────────────
function BlogsTab({ blogs, saveBlogs, showToast, onNavigate, dbSession, dbSyncedSlugs, setDbSyncedSlugs, showDbAuth, setShowDbAuth }: any) {
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({});
  const [slugTouched, setSlugTouched] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');

  const CATS = ['Training', 'Leadership', 'Compliance', 'Digital', 'Services', 'General'];
  const isDbConnected = Boolean(dbSession?.user);

  const handleDbSignOut = async () => {
    await supabase.auth.signOut();
    showToast('Disconnected from Supabase Auth');
  };

  const handleSyncAllToDb = async () => {
    if (!isDbConnected) {
      setShowDbAuth(true);
      showToast('Sign in to Supabase first to sync articles live', 'error');
      return;
    }
    setSyncing(true);
    setSyncError('');
    let synced = 0;
    let failed = 0;
    let lastError = '';
    const nextList = [...blogs];
    const nextSyncedSet = new Set<string>(dbSyncedSlugs);
    for (let i = 0; i < nextList.length; i++) {
      const { data, error } = await upsertBlogToSupabase(nextList[i]);
      if (data && !error) {
        nextList[i] = data;
        nextSyncedSet.add(normalizeSlug(data.slug || data.id));
        synced += 1;
      } else {
        failed += 1;
        if (error) lastError = error;
      }
    }
    setDbSyncedSlugs(nextSyncedSet);
    saveBlogs(nextList);
    setSyncing(false);
    if (failed > 0) {
      setSyncError(`Synced ${synced} articles, but ${failed} failed (${lastError || 'check RLS/auth'}).`);
      showToast(`Synced ${synced} articles (${failed} failed)`, 'error');
    } else {
      showToast(`All ${synced} articles synced to live Supabase database`);
    }
  };

  const openEdit = (b: any) => {
    setEditing(b);
    setForm({ ...b });
    setSlugTouched(Boolean(b.slug));
  };

  const openNew = () => {
    const n = {
      id: generateUuid(),
      title: '',
      excerpt: '',
      content: '',
      featured_image_url: '',
      category: 'Training',
      slug: '',
      is_published: true,
      published_at: new Date().toISOString(),
      sort_order: 0,
    };
    setEditing(n);
    setForm(n);
    setSlugTouched(false);
  };

  const handleTitleChange = (title: string) => {
    setForm((f: any) => ({
      ...f,
      title,
      slug: slugTouched ? f.slug : slugifyBlogTitle(title),
    }));
  };

  const handleSave = async (publishOverride?: boolean) => {
    const title = (form.title || '').trim();
    if (!title) {
      showToast('Please enter an article title', 'error');
      return;
    }

    const baseSlug = slugifyBlogTitle(form.slug || title) || `post-${form.id}`;
    // Ensure unique slug across other posts
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (blogs.some((b: any) => b.id !== form.id && normalizeSlug(b.slug || '') === normalizeSlug(uniqueSlug))) {
      uniqueSlug = `${baseSlug}-${counter}`;
      counter += 1;
    }

    const nextIsPublished = typeof publishOverride === 'boolean' ? publishOverride : Boolean(form.is_published);
    const plainContent = stripHtml(form.content || '');
    const autoExcerpt =
      (form.excerpt || '').trim() ||
      (plainContent ? `${plainContent.slice(0, 160)}${plainContent.length > 160 ? '...' : ''}` : '');

    let nextPost = {
      ...form,
      title,
      slug: normalizeSlug(uniqueSlug),
      excerpt: autoExcerpt,
      is_published: nextIsPublished,
      published_at: form.published_at || new Date().toISOString(),
    };

    setSaving(true);
    let dbSynced = false;
    let dbErr = '';

    const { data, error } = await upsertBlogToSupabase(nextPost);
    if (data && !error) {
      nextPost = data;
      dbSynced = true;
      setSyncError('');
      const nextSynced = new Set<string>(dbSyncedSlugs);
      nextSynced.add(normalizeSlug(data.slug || data.id));
      setDbSyncedSlugs(nextSynced);
    } else if (error) {
      dbErr = error;
    }

    const exists = blogs.some((b: any) => b.id === nextPost.id || normalizeSlug(b.slug) === normalizeSlug(nextPost.slug));
    const updated = exists
      ? blogs.map((b: any) => (b.id === nextPost.id || normalizeSlug(b.slug) === normalizeSlug(nextPost.slug) ? nextPost : b))
      : [nextPost, ...blogs];

    const localSaved = saveBlogs(updated);
    setSaving(false);

    if (!localSaved && !dbSynced) {
      showToast('Storage quota exceeded! Please paste an image URL instead of uploading a large image, or connect Supabase.', 'error');
      return;
    }

    setEditing(null);
    if (dbSynced) {
      showToast(nextIsPublished ? 'Article published to live database' : 'Draft saved to database');
    } else {
      const msg = dbErr
        ? `Saved in this browser only — live database sync failed (${dbErr}). Sign in via Connect Live DB below to publish to all visitors.`
        : 'Saved in this browser only — sign in via Connect Live DB below to publish to all visitors.';
      setSyncError(msg);
      if (!isDbConnected) setShowDbAuth(true);
      showToast('Saved locally only — connect Live DB to publish across browsers', 'error');
    }
  };

  const handleDelete = async (b: any) => {
    if (!confirm('Delete this article?')) return;
    const slugKey = normalizeSlug(b.slug || '');
    if (dbSyncedSlugs.has(slugKey) || isDbConnected) {
      const { error } = await deleteBlogFromSupabase(b);
      if (error) {
        setSyncError(`Database delete failed: ${error}`);
        if (!isDbConnected) setShowDbAuth(true);
        showToast(`Database delete failed: ${error}`, 'error');
        return;
      }
      const nextSynced = new Set<string>(dbSyncedSlugs);
      nextSynced.delete(slugKey);
      setDbSyncedSlugs(nextSynced);
    }
    const existingRemoved: string[] = ls.get('local_blogs_removed_slugs', []);
    if (b.slug) {
      ls.set('local_blogs_removed_slugs', Array.from(new Set([...existingRemoved, slugKey])));
    }
    saveBlogs(blogs.filter((item: any) => item.id !== b.id));
    showToast('Article deleted');
  };

  const togglePublish = async (b: any) => {
    const nextState = !isBlogPublished(b);
    let nextPost = { ...b, is_published: nextState };
    const { data, error } = await upsertBlogToSupabase(nextPost);
    if (data && !error) {
      nextPost = data;
      setSyncError('');
      const nextSynced = new Set<string>(dbSyncedSlugs);
      nextSynced.add(normalizeSlug(data.slug || data.id));
      setDbSyncedSlugs(nextSynced);
    } else if (error) {
      setSyncError(`Updated locally only — database sync failed (${error}). Sign in via Connect Live DB to sync.`);
      if (!isDbConnected) setShowDbAuth(true);
      showToast(`Saved locally only (${error})`, 'error');
    }
    const ok = saveBlogs(blogs.map((item: any) => (item.id === b.id ? nextPost : item)));
    if (!ok && error) {
      showToast('Browser storage full — could not save change locally.', 'error');
      return;
    }
    if (!error) {
      showToast(nextState ? 'Article published to live database' : 'Moved to drafts');
    }
  };

  if (editing) {
    const isExisting = blogs.some((b: any) => b.id === form.id);
    const previewSlug = slugifyBlogTitle(form.slug || form.title || '') || 'your-article-slug';
    const wordCount = stripHtml(form.content || '').split(/\s+/).filter(Boolean).length;
    const readingMins = getReadingTime(form.content || '');
    const dateInputVal = (() => {
      try {
        return new Date(form.published_at || Date.now()).toISOString().slice(0, 10);
      } catch {
        return new Date().toISOString().slice(0, 10);
      }
    })();

    return (
      <div className="max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-sm font-semibold text-gray-500 hover:text-gray-800"
          >
            ← Back to Articles
          </button>
          {isExisting && form.is_published && form.slug && (
            <button
              type="button"
              onClick={() => onNavigate(`blogs/${form.slug}`)}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors"
              style={{ color: NAVY }}
            >
              <ExternalLink size={14} /> View Live Page
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold" style={{ color: NAVY }}>
              {isExisting ? 'Edit Article' : 'Write New Article'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              {wordCount} words · ~{readingMins} min read
            </p>
          </div>
          <span
            className={`text-xs px-3 py-1 rounded-full font-bold ${
              form.is_published ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
            }`}
          >
            {form.is_published ? 'Published' : 'Draft'}
          </span>
        </div>

        {/* Title, Slug & Metadata */}
        <Section title="Article Details">
          <Field
            label="Headline / Title"
            value={form.title || ''}
            onChange={handleTitleChange}
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                URL Slug
              </label>
              <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                <Globe size={11} /> /blogs/{previewSlug}
              </span>
            </div>
            <input
              type="text"
              value={form.slug || ''}
              onChange={(e) => {
                setSlugTouched(true);
                setForm((f: any) => ({ ...f, slug: e.target.value }));
              }}
              placeholder="e.g. building-a-leadership-pipeline"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 bg-white text-gray-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Category</label>
              <select
                value={form.category || 'General'}
                onChange={(e) => setForm((f: any) => ({ ...f, category: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800"
              >
                {CATS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Publish Date</label>
              <input
                type="date"
                value={dateInputVal}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    setForm((f: any) => ({ ...f, published_at: new Date(`${val}T09:00:00Z`).toISOString() }));
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800"
              />
            </div>
          </div>

          <Field
            label="Excerpt (short summary shown on cards & article intro)"
            value={form.excerpt || ''}
            onChange={(v) => setForm((f: any) => ({ ...f, excerpt: v }))}
            multiline
            rows={3}
          />
        </Section>

        {/* Featured Image */}
        <Section title="Featured Image">
          <ImageUpload
            label="Upload Cover Image"
            value={form.featured_image_url || ''}
            onChange={(v) => setForm((f: any) => ({ ...f, featured_image_url: v }))}
            useStorage={isDbConnected}
          />
          <Field
            label="Or Paste Image URL"
            value={form.featured_image_url || ''}
            onChange={(v) => setForm((f: any) => ({ ...f, featured_image_url: v }))}
          />
        </Section>

        {/* Rich Text Editor */}
        <Section title="Article Content (Rich Text Editor)">
          <RichTextEditor
            value={form.content || ''}
            onChange={(html) => setForm((f: any) => ({ ...f, content: html }))}
            placeholder="Start writing your article... Use the toolbar above for headings, bold text, bullet points, quotes, and links."
          />
        </Section>

        {/* Publish Actions */}
        <div className="sticky bottom-0 bg-white border border-gray-100 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <label className="flex items-center gap-2.5 text-sm font-semibold text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.is_published)}
              onChange={(e) => setForm((f: any) => ({ ...f, is_published: e.target.checked }))}
              className="w-4 h-4 accent-yellow-500"
            />
            Publish immediately on website
          </label>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm font-bold hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-800 text-sm font-bold hover:bg-gray-50 disabled:opacity-60"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-bold shadow-md hover:opacity-90 disabled:opacity-60"
              style={{ background: NAVY }}
            >
              <Save size={15} /> {saving ? 'Saving...' : form.is_published ? 'Save & Publish' : 'Publish Article'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = blogs.filter((b: any) => isBlogPublished(b)).length;
  const draftCount = blogs.length - publishedCount;
  const filteredBlogs = blogs.filter((b: any) => {
    const pub = isBlogPublished(b);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'published' && pub) ||
      (statusFilter === 'draft' && !pub);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (b.title || '').toLowerCase().includes(q) ||
      (b.category || '').toLowerCase().includes(q) ||
      (b.slug || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: NAVY }}>
            Blog Articles ({blogs.length})
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {publishedCount} published · {draftCount} drafts — each post opens at its own <code className="text-gray-600">/blogs/slug</code> URL
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isDbConnected ? (
            <>
              <button
                type="button"
                disabled={syncing}
                onClick={handleSyncAllToDb}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border border-green-200 bg-green-50 text-green-800 hover:bg-green-100 disabled:opacity-60"
                title={`Synced as ${dbSession.user.email}`}
              >
                <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
                {syncing ? 'Syncing...' : 'Sync All to DB'}
              </button>
              <button
                type="button"
                onClick={handleDbSignOut}
                className="px-3 py-2.5 rounded-xl text-xs font-bold border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                Disconnect DB
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setShowDbAuth((v: boolean) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            >
              <Database size={14} style={{ color: NAVY }} />
              {showDbAuth ? 'Close DB Sign In' : 'Connect Live DB'}
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-bold shadow-sm hover:opacity-90"
            style={{ background: NAVY }}
          >
            <Plus size={16} /> Write New Article
          </button>
        </div>
      </div>

      {syncError && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start justify-between gap-3 text-xs sm:text-sm text-red-800">
          <div className="flex items-start gap-2.5">
            <AlertCircle size={17} className="mt-0.5 flex-shrink-0 text-red-600" />
            <span>{syncError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSyncError('')}
            className="text-red-500 hover:text-red-700 flex-shrink-0"
            aria-label="Dismiss alert"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-3 sm:p-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between shadow-sm">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search articles by title, category, or slug..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-200 focus:outline-none focus:border-yellow-400 bg-gray-50 text-gray-800"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-colors"
              style={
                statusFilter === st
                  ? { background: NAVY, color: 'white' }
                  : { background: '#f3f4f6', color: '#4b5563' }
              }
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Articles List */}
      {filteredBlogs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-10 text-center text-gray-400 text-sm">
          No matching blog articles found.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBlogs.map((b: any) => {
            const pub = isBlogPublished(b);
            const cleanSlug = normalizeSlug(b.slug || slugifyBlogTitle(b.title || '') || b.id);
            const inLiveDb = dbSyncedSlugs.has(cleanSlug);
            return (
            <div
              key={b.id || cleanSlug}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center"
            >
              <div className="w-full sm:w-20 h-36 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                {b.featured_image_url ? (
                  <img src={b.featured_image_url} alt={b.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300">
                    <BookOpen size={22} />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="font-bold text-gray-800 text-sm sm:text-base leading-snug">{b.title}</div>
                <div className="text-[11px] text-gray-400 mt-0.5 truncate">/blogs/{cleanSlug}</div>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-600 font-bold">
                    {b.category || 'General'}
                  </span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                      pub ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {pub ? 'Published' : 'Draft'}
                  </span>
                  {pub && !inLiveDb && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!isDbConnected) {
                          setShowDbAuth(true);
                        } else {
                          handleSyncAllToDb();
                        }
                      }}
                      className="text-[10px] px-2 py-0.5 rounded font-bold bg-red-50 text-red-600 hover:bg-red-100 underline decoration-dotted cursor-pointer"
                      title="Click to connect Live DB and publish this article across all browsers"
                    >
                      Local Only (Not in Live DB) · Fix Now
                    </button>
                  )}
                  <span className="text-[10px] text-gray-400">
                    {formatBlogDate(b.published_at)} · {getReadingTime(b.content || '')} min read
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 justify-end">
                <button
                  type="button"
                  onClick={() => togglePublish(b)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold border border-gray-200 hover:bg-gray-50 text-gray-600"
                >
                  {pub ? 'Unpublish' : 'Publish'}
                </button>
                {pub && cleanSlug && (
                  <button
                    type="button"
                    onClick={() => onNavigate(`blogs/${cleanSlug}`)}
                    title="View Live Article"
                    className="p-2 rounded-lg hover:bg-blue-50 text-blue-600"
                  >
                    <ExternalLink size={15} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  title="Edit Article"
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  <Edit3 size={15} className="text-gray-500" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(b)}
                  title="Delete Article"
                  className="p-2 rounded-lg hover:bg-red-50"
                >
                  <Trash2 size={15} className="text-red-400" />
                </button>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── CONTACT TAB ───────────────────────────────────────────────────────────────
function ContactTab({ settings, saveSettings, contacts }: any) {
  const [form, setForm] = useState({ ...settings });
  const s = (k: string) => form[k] || '';
  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-6 max-w-3xl">
      <Section title="Contact Page Content">
        <ImageUpload label="Contact Hero Image" value={s('contact_hero_image')} onChange={v => set('contact_hero_image', v)} />
        <Field label="Page Title" value={s('contact_page_title') || "Let's Start a Conversation"} onChange={v => set('contact_page_title', v)} />
        <Field label="Page Subtitle" value={s('contact_page_subtitle') || 'Contact us today to discuss your needs.'} onChange={v => set('contact_page_subtitle', v)} />
        <Field label="Email Address" value={s('contact_email')} onChange={v => set('contact_email', v)} />
        <Field label="Phone Number" value={s('contact_phone') || '0200 769 146'} onChange={v => set('contact_phone', v)} />
        <Field label="Location / Address" value={s('contact_location') || 'In-House — Nationwide Delivery'} onChange={v => set('contact_location', v)} />
      </Section>
      <SaveBar onSave={() => saveSettings(form)} />

      {/* Submissions */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-bold text-base mb-4" style={{ color: NAVY }}>Contact Form Submissions ({contacts.length})</h3>
        {contacts.length === 0
          ? <p className="text-gray-400 text-sm">No submissions yet.</p>
          : <div className="space-y-3 max-h-96 overflow-y-auto">
            {[...contacts].reverse().map((c: any) => (
              <div key={c.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="font-bold text-sm text-gray-800">{c.name}</span>
                    {c.organization && <span className="text-xs text-gray-500 ml-2">— {c.organization}</span>}
                  </div>
                  <span className="text-[10px] text-gray-400">{new Date(c.time).toLocaleString()}</span>
                </div>
                <div className="text-xs text-gray-500 mb-1">{c.email} · {c.phone || 'No phone'}</div>
                <div className="text-sm text-gray-700 leading-relaxed">{c.message}</div>
              </div>
            ))}
          </div>
        }
      </div>
    </div>
  );
}

// ── VISITORS TAB ──────────────────────────────────────────────────────────────
function VisitorsTab({ visitors, contacts }: any) {
  const today = new Date().toISOString().slice(0, 10);
  const todayVisits = visitors.filter((v: any) => v.time?.startsWith(today)).length;
  const thisWeek = visitors.filter((v: any) => {
    const d = new Date(v.time); const now = new Date();
    return (now.getTime() - d.getTime()) < 7 * 24 * 60 * 60 * 1000;
  }).length;

  const byPage: Record<string, number> = {};
  visitors.forEach((v: any) => { byPage[v.page || '#home'] = (byPage[v.page || '#home'] || 0) + 1; });
  const pageStats = Object.entries(byPage).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Visits', value: visitors.length, color: '#3b82f6' },
          { label: 'Today', value: todayVisits, color: '#10b981' },
          { label: 'This Week', value: thisWeek, color: GOLD },
        ].map(s => (
          <div key={s.label} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <div className="text-xs font-bold text-gray-400 uppercase mb-2">{s.label}</div>
            <div className="text-3xl font-extrabold" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-bold text-base mb-4" style={{ color: NAVY }}>Top Pages</h3>
        <div className="space-y-2">
          {pageStats.slice(0, 10).map(([page, count]) => (
            <div key={page} className="flex items-center gap-3">
              <div className="text-sm text-gray-600 flex-1 font-medium">{page}</div>
              <div className="text-sm font-bold" style={{ color: NAVY }}>{count}</div>
              <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${Math.round((count / visitors.length) * 100)}%`, background: GOLD }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-bold text-base mb-4" style={{ color: NAVY }}>Contact Leads ({contacts.length})</h3>
        {contacts.length === 0
          ? <p className="text-gray-400 text-sm">No leads yet.</p>
          : <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {['Name', 'Email', 'Organisation', 'Date', 'Message'].map(h => (
                    <th key={h} className="text-left py-2 pr-4 text-xs font-bold text-gray-400 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...contacts].reverse().map((c: any) => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-2 pr-4 font-semibold text-gray-800">{c.name}</td>
                    <td className="py-2 pr-4 text-gray-500">{c.email}</td>
                    <td className="py-2 pr-4 text-gray-500">{c.organization || '—'}</td>
                    <td className="py-2 pr-4 text-gray-400 text-xs">{new Date(c.time).toLocaleDateString()}</td>
                    <td className="py-2 text-gray-500 max-w-xs truncate">{c.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  );
}

// ── BANNER TAB ────────────────────────────────────────────────────────────────
interface BannerConfig {
  is_active: boolean;
  link_text: string;
  text: string;
  cta_link: string;
  file_data: string;
  file_name: string;
}

function BannerTab({ settings, saveSettings }: any) {
  const fileRef = useRef<HTMLInputElement>(null);

  const getBanner = () => {
    try { return JSON.parse(settings.download_banner || '{}'); } catch { return {}; }
  };
  const [banner, setBannerState] = useState<BannerConfig>(() => ({
    is_active: true,
    link_text: 'Click here',
    text: 'to download the 2026 Enka Prime Training Calendar',
    cta_link: '',
    file_data: '',
    file_name: '',
    ...getBanner(),
  }));

  const save = () => {
    saveSettings({ ...settings, download_banner: JSON.stringify(banner) });
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBannerState(b => ({ ...b, file_data: reader.result as string, file_name: file.name, cta_link: '' }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div className="bg-white rounded-2xl border-2 border-yellow-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <Download size={18} style={{ color: GOLD }} />
          <h3 className="font-bold text-base" style={{ color: NAVY }}>Download Banner Settings</h3>
        </div>

        {/* Live preview */}
        <div className="rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 text-sm" style={{ height: '44px', background: 'linear-gradient(90deg, #0a1628 0%, #0F2044 60%, #1a3a6b 100%)' }}>
            <div className="flex-1 flex items-center justify-center gap-1.5">
              <span className="font-bold underline underline-offset-2" style={{ color: '#C9A84C' }}>{banner.link_text || 'Click here'}</span>
              <span className="text-white font-medium">{banner.text || 'to download...'}</span>
            </div>
            <span className="text-white/40 text-xs ml-3">× dismiss</span>
          </div>
          <div className="text-[10px] text-center text-gray-400 py-1 bg-gray-50">↑ Live preview</div>
        </div>

        {/* Toggle */}
        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
          <div className={`w-11 h-6 rounded-full transition-colors relative ${banner.is_active ? 'bg-green-500' : 'bg-gray-300'}`}>
            <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${banner.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </div>
          <span className="font-semibold text-sm text-gray-700">{banner.is_active ? 'Banner is VISIBLE on site' : 'Banner is HIDDEN'}</span>
          <input type="checkbox" checked={banner.is_active} onChange={e => setBannerState(b => ({ ...b, is_active: e.target.checked }))} className="hidden" />
        </label>

        {/* Text fields */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">"Click here" link text</label>
          <input type="text" value={banner.link_text} onChange={e => setBannerState(b => ({ ...b, link_text: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800" />
        </div>
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Rest of message</label>
          <input type="text" value={banner.text} onChange={e => setBannerState(b => ({ ...b, text: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800" />
        </div>

        {/* Upload file */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Upload Document / PDF / Image</label>
          <div onClick={() => fileRef.current?.click()}
            className="w-full border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center gap-2 cursor-pointer hover:border-yellow-400 transition-colors bg-gray-50">
            <Download size={24} className="text-gray-300" />
            <span className="text-sm font-semibold text-gray-500">
              {banner.file_name ? `✓ ${banner.file_name}` : 'Click to upload PDF, Word doc, image…'}
            </span>
            <span className="text-xs text-gray-400">File is stored in browser — visitors download directly</span>
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.svg,.zip" className="hidden" onChange={handleFile} />
          {banner.file_name && (
            <div className="flex items-center justify-between p-2.5 bg-green-50 rounded-lg border border-green-200">
              <span className="text-xs font-semibold text-green-700">📎 {banner.file_name}</span>
              <button onClick={() => setBannerState(b => ({ ...b, file_data: '', file_name: '' }))}
                className="text-xs text-red-500 hover:underline">Remove</button>
            </div>
          )}
        </div>

        {/* OR external URL */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">— OR — External URL (e.g. Google Drive link)</label>
          <input type="text" value={banner.cta_link} onChange={e => setBannerState(b => ({ ...b, cta_link: e.target.value, file_data: '', file_name: '' }))}
            placeholder="https://drive.google.com/..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800" />
        </div>
      </div>

      {/* Sticky save */}
      <div className="sticky bottom-0 bg-white border-t border-gray-100 -mx-6 px-6 py-4 flex justify-end shadow-lg">
        <button onClick={save} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-sm shadow-md hover:opacity-90"
          style={{ background: NAVY }}>
          <Save size={16} /> Save Banner
        </button>
      </div>
    </div>
  );
}

// ── SITE SETTINGS TAB ─────────────────────────────────────────────────────────
function SiteSettingsTab({ settings, saveSettings }: any) {
  const [form, setForm] = useState({ ...settings });
  const s = (k: string) => form[k] || '';
  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  // Parse download_banner JSON
  const getBanner = () => {
    try { return JSON.parse(form.download_banner || '{}'); } catch { return {}; }
  };
  const setBanner = (b: any) => set('download_banner', JSON.stringify(b));
  const banner = getBanner();

  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setBanner({
        ...banner,
        file_data: reader.result as string,
        file_name: file.name,
        file_type: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 max-w-3xl">

      {/* ── DOWNLOAD / BROCHURE BANNER ── */}
      <div className="bg-white rounded-2xl border-2 border-yellow-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2 border-b pb-3">
          <Download size={18} style={{ color: GOLD }} />
          <h3 className="font-bold text-sm uppercase tracking-wider text-gray-700">Download Banner / Brochure</h3>
        </div>
        <p className="text-xs text-gray-400">Upload a PDF, image, or document. A banner will appear at the top of the site with a download button.</p>

        {/* Upload area */}
        <div
          onClick={() => fileRef.current?.click()}
          className="w-full border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-yellow-400 transition-colors bg-gray-50"
        >
          <Download size={28} className="text-gray-300" />
          <span className="text-sm font-semibold text-gray-500">
            {banner.file_name ? `✓ ${banner.file_name}` : 'Click to upload PDF, image, or document'}
          </span>
          <span className="text-xs text-gray-400">PDF, JPG, PNG, DOCX — stored locally</span>
        </div>
        <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.svg" className="hidden" onChange={handleFileUpload} />

        <Field label="'Click here' Link Text" value={banner.link_text || 'Click here'} onChange={v => setBanner({ ...banner, link_text: v })} />
        <Field label="Rest of message text" value={banner.text || 'to download the 2026 training calendar'} onChange={v => setBanner({ ...banner, text: v })} />
        <Field label="Button / Link Text" value={banner.cta_text || 'Download Now'} onChange={v => setBanner({ ...banner, cta_text: v })} />

        {/* Or use external URL instead of uploaded file */}
        <Field label="External URL (optional — overrides uploaded file)" value={banner.cta_link || ''} onChange={v => setBanner({ ...banner, cta_link: v })} />

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 cursor-pointer">
            <input type="checkbox" checked={banner.is_active === true} onChange={e => setBanner({ ...banner, is_active: e.target.checked })} className="w-4 h-4 accent-yellow-500" />
            Show banner on site
          </label>
          {banner.file_data && (
            <button type="button" onClick={() => setBanner({ ...banner, file_data: undefined, file_name: undefined })}
              className="text-xs text-red-500 hover:underline">Remove file</button>
          )}
        </div>

        {/* Preview */}
        {banner.is_active && (
          <div className="rounded-xl p-3 flex items-center justify-between text-sm"
            style={{ background: 'linear-gradient(90deg, #0a1628 0%, #0F2044 60%, #1a3a6b 100%)' }}>
            <span>
              <span className="font-bold underline" style={{ color: '#C9A84C' }}>{banner.link_text || 'Click here'}</span>
              <span className="text-white ml-1">{banner.text || 'to download the 2026 training calendar'}</span>
            </span>
            <span className="text-white/40 text-xs">× preview</span>
          </div>
        )}
      </div>

      <Section title="Site Identity & Footer Content">
        <ImageUpload label="Header Logo" value={s('header_logo')} onChange={v => set('header_logo', v)} />
        <ImageUpload label="Footer Logo (white)" value={s('footer_logo')} onChange={v => set('footer_logo', v)} />
        <Field label="Site Title" value={s('site_title') || 'Enka Prime Consulting Ltd'} onChange={v => set('site_title', v)} />
        <Field label="Footer Corporate Description" value={s('footer_description') || SITE_DEFAULT_SETTINGS.footer_description} onChange={v => set('footer_description', v)} multiline rows={3} />
        <Field label="Footer Tagline" value={s('footer_tagline')} onChange={v => set('footer_tagline', v)} />
        <Field label="Footer Email" value={s('contact_email')} onChange={v => set('contact_email', v)} />
        <Field label="Footer Telephone" value={s('contact_phone')} onChange={v => set('contact_phone', v)} />
        <Field label="Website URL" value={s('contact_website') || 'www.enkaprime.com'} onChange={v => set('contact_website', v)} />
      </Section>
      <Section title="Social Media Links">
        <Field label="LinkedIn URL" value={s('linkedin_url')} onChange={v => set('linkedin_url', v)} />
        <Field label="Facebook URL" value={s('facebook_url')} onChange={v => set('facebook_url', v)} />
        <Field label="WhatsApp URL" value={s('whatsapp_url')} onChange={v => set('whatsapp_url', v)} />
      </Section>
      <Section title="Legacy Announcement Bar">
        <Field label="Announcement Text" value={s('announcement_text') || 'June 2026 Training Programmes Now Open — Enroll Today'} onChange={v => set('announcement_text', v)} />
        <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 cursor-pointer">
          <input type="checkbox" checked={s('announcement_bar_enabled') === 'true'} onChange={e => set('announcement_bar_enabled', e.target.checked ? 'true' : 'false')} className="w-4 h-4 accent-yellow-500" />
          Show Announcement Bar (legacy — use Download Banner above instead)
        </label>
      </Section>
      <SaveBar onSave={() => saveSettings(form)} />
    </div>
  );
}

// ── PROGRAMMES TAB (Training Calendar) ───────────────────────────────────────
function ProgrammesTab({ programmes, saveProgrammes, showToast }: any) {
  const [editing, setEditing] = useState<any | null>(null);
  const [form, setForm] = useState<any>({});
  const [filterCat, setFilterCat] = useState('All');
  const CATS = ['All', 'Leadership', 'Customer Service', 'HSE', 'Finance', 'Digital', 'General'];

  const openEdit = (p: any) => { setEditing(p); setForm({ ...p }); };
  const openNew = () => {
    const n = { id: createUuid(), code: '', title: '', days: 1, category: 'General', description: '', upcoming_date: '', is_active: true, is_featured: false };
    setEditing(n); setForm(n);
  };
  const handleSave = async () => {
    if (!form.code?.trim() || !form.title?.trim()) { showToast('Code and title are required', 'error'); return; }
    const updated = programmes.find((p: any) => p.id === form.id || p.code === form.code)
      ? programmes.map((p: any) => (p.id === form.id || p.code === form.code) ? form : p)
      : [...programmes, form];
    await saveProgrammes(updated, form);
    setEditing(null);
  };
  const handleDelete = async (p: any) => {
    if (!confirm('Delete this programme?')) return;
    await saveProgrammes(programmes.filter((item: any) => item.id !== p.id && item.code !== p.code), undefined, p);
  };
  const toggleActive = async (id: string) => {
    const target = programmes.find((p: any) => p.id === id);
    if (!target) return;
    const next = { ...target, is_active: !target.is_active };
    await saveProgrammes(programmes.map((p: any) => p.id === id ? next : p), next);
  };
  const toggleFeatured = async (id: string) => {
    const target = programmes.find((p: any) => p.id === id);
    if (!target) return;
    const next = { ...target, is_featured: !target.is_featured };
    await saveProgrammes(programmes.map((p: any) => p.id === id ? next : p), next);
  };

  const filtered = filterCat === 'All' ? programmes : programmes.filter((p: any) => p.category === filterCat);

  if (editing) return (
    <div className="max-w-2xl space-y-5">
      <button onClick={() => setEditing(null)} className="text-sm font-semibold text-gray-500 hover:text-gray-800">← Back to Calendar</button>
      <h2 className="text-xl font-bold" style={{ color: NAVY }}>{programmes.find((p: any) => p.id === form.id) ? 'Edit Programme' : 'New Programme'}</h2>
      <Section title="Programme Details">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Programme Code" value={form.code || ''} onChange={v => setForm((f: any) => ({ ...f, code: v }))} />
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Days</label>
            <input type="number" min={1} max={10} value={form.days || 1} onChange={e => setForm((f: any) => ({ ...f, days: parseInt(e.target.value) || 1 }))}
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800" />
          </div>
        </div>
        <Field label="Title" value={form.title || ''} onChange={v => setForm((f: any) => ({ ...f, title: v }))} />
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Category</label>
          <select value={form.category || 'General'} onChange={e => setForm((f: any) => ({ ...f, category: e.target.value }))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800">
            {CATS.filter(c => c !== 'All').map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <Field label="Upcoming Date (e.g. June 17-19, 2026)" value={form.upcoming_date || ''} onChange={v => setForm((f: any) => ({ ...f, upcoming_date: v }))} />
        <Field label="Description" value={form.description || ''} onChange={v => setForm((f: any) => ({ ...f, description: v }))} multiline rows={3} />
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 cursor-pointer">
            <input type="checkbox" checked={form.is_active} onChange={e => setForm((f: any) => ({ ...f, is_active: e.target.checked }))} className="w-4 h-4 accent-yellow-500" />
            Active
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 cursor-pointer">
            <input type="checkbox" checked={form.is_featured} onChange={e => setForm((f: any) => ({ ...f, is_featured: e.target.checked }))} className="w-4 h-4 accent-yellow-500" />
            Featured
          </label>
        </div>
      </Section>
      <div className="flex gap-3">
        <button onClick={handleSave} className="px-6 py-2.5 rounded-xl text-white font-bold" style={{ background: NAVY }}>Save</button>
        <button onClick={() => setEditing(null)} className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-bold">Cancel</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="text-xl font-bold" style={{ color: NAVY }}>Training Calendar ({programmes.length} programmes)</h2>
          <p className="text-xs text-gray-400 mt-0.5">These appear in the Upcoming Training section of the website</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-sm font-bold" style={{ background: NAVY }}>
          <Plus size={16} /> Add Programme
        </button>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2">
        {CATS.map(c => (
          <button key={c} onClick={() => setFilterCat(c)}
            className="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
            style={filterCat === c ? { background: NAVY, color: 'white' } : { background: '#f3f4f6', color: '#374151' }}>
            {c} {c !== 'All' && `(${programmes.filter((p: any) => p.category === c).length})`}
          </button>
        ))}
      </div>

      {/* Programme list */}
      <div className="space-y-2">
        {filtered.map((p: any) => (
          <div key={p.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-extrabold px-2 py-0.5 rounded bg-slate-100 text-slate-700">{p.code}</span>
                <span className="text-xs px-2 py-0.5 rounded font-bold" style={{ background: '#dbeafe', color: '#1d4ed8' }}>{p.category}</span>
                <span className="text-xs text-gray-500">{p.days} {p.days === 1 ? 'Day' : 'Days'}</span>
                {p.upcoming_date && <span className="text-xs text-gray-400">📅 {p.upcoming_date}</span>}
              </div>
              <div className="font-semibold text-sm text-gray-800 mt-1">{p.title}</div>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button onClick={() => toggleFeatured(p.id)}
                className={`px-2 py-1 rounded-full text-[10px] font-bold ${p.is_featured ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-400'}`}>
                ★
              </button>
              <button onClick={() => toggleActive(p.id)}
                className={`px-2 py-1 rounded-full text-[10px] font-bold ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {p.is_active ? 'On' : 'Off'}
              </button>
              <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-gray-100"><Edit3 size={14} className="text-gray-500" /></button>
              <button onClick={() => handleDelete(p)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={14} className="text-red-400" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── shared UI helpers ─────────────────────────────────────────────────────────
function ArrayEditor({ label, items, onChange }: { label: string; items: string[]; onChange: (v: string[]) => void }) {
  const [newItem, setNewItem] = useState('');
  const addItem = () => {
    if (!newItem.trim()) return;
    onChange([...items, newItem.trim()]);
    setNewItem('');
  };
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b pb-2">{label}</h4>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2 group">
            <input
              type="text"
              value={item}
              onChange={e => { const next = [...items]; next[i] = e.target.value; onChange(next); }}
              className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800"
            />
            <button onClick={() => onChange(items.filter((_, j) => j !== i))}
              className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={newItem}
          onChange={e => setNewItem(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addItem()}
          placeholder="Add new item..."
          className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 bg-white text-gray-800"
        />
        <button onClick={addItem} className="px-3 py-1.5 rounded-lg text-white text-sm font-bold flex-shrink-0" style={{ background: NAVY }}>
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
      {title && <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400 border-b pb-3">{title}</h3>}
      {children}
    </div>
  );
}

function SaveBar({ onSave }: { onSave: () => void }) {
  return (
    <div className="sticky bottom-0 bg-white border-t border-gray-100 -mx-6 px-6 py-4 flex justify-end shadow-lg">
      <button onClick={onSave} className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-bold text-sm shadow-md hover:opacity-90 transition-opacity" style={{ background: NAVY }}>
        <Save size={16} /> Save Changes
      </button>
    </div>
  );
}
