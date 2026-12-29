/**
 * backup.ts — Backup & Recovery helpers
 * Provides: manual export to JSON, download utility, Supabase snapshot save.
 */
import { supabase } from './supabase';

export interface BackupSnapshot {
  version: string;
  created_at: string;
  site_settings: Record<string, string>;
  services: any[];
  programmes: any[];
  trainings: any[];
  blogs: any[];
  people: any[];
  partners: any[];
  testimonials: any[];
  case_studies: any[];
  media: any[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Collect all data from Supabase into one snapshot object
// ─────────────────────────────────────────────────────────────────────────────
export async function collectBackupSnapshot(): Promise<BackupSnapshot> {
  const fetchTable = async (table: string): Promise<any[]> => {
    try {
      const { data, error } = await supabase.from(table).select('*');
      if (!error && Array.isArray(data)) return data;
    } catch { /* fall through */ }
    return [];
  };

  const [
    settingsRows,
    services,
    programmes,
    trainings,
    blogs,
    people,
    partners,
    testimonials,
    caseStudies,
    media,
  ] = await Promise.all([
    fetchTable('site_settings'),
    fetchTable('services'),
    fetchTable('programmes'),
    fetchTable('trainings'),
    fetchTable('blogs'),
    fetchTable('people_profiles'),
    fetchTable('strategic_partners'),
    fetchTable('client_testimonials'),
    fetchTable('case_studies'),
    fetchTable('media_library'),
  ]);

  const site_settings: Record<string, string> = {};
  settingsRows.forEach((row: any) => { if (row.key) site_settings[row.key] = row.value ?? ''; });

  return {
    version: '1.0',
    created_at: new Date().toISOString(),
    site_settings,
    services,
    programmes,
    trainings,
    blogs,
    people,
    partners,
    testimonials,
    case_studies: caseStudies,
    media,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Also include localStorage data (for offline / dirty content)
// ─────────────────────────────────────────────────────────────────────────────
export function collectLocalBackup(): Record<string, any> {
  const LS_KEYS = [
    'local_settings_map',
    'local_settings',
    'local_services',
    'local_programmes',
    'local_trainings',
    'local_blogs',
    'local_blogs_cms',
    'local_contacts',
    'local_visitors',
    'local_heroes',
    'local_media',
    'enka_people',
    'enka_partners',
    'enka_testimonials',
    'enka_case_studies',
    'enka_seo_configs',
    'enka_sitemap_xml',
  ];

  const result: Record<string, any> = { created_at: new Date().toISOString() };
  for (const key of LS_KEYS) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) result[key] = JSON.parse(raw);
    } catch { /* ignore */ }
  }
  return result;
}

// ─────────────────────────────────────────────────────────────────────────────
// Download a JSON file in the browser
// ─────────────────────────────────────────────────────────────────────────────
export function downloadJson(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
}

// ─────────────────────────────────────────────────────────────────────────────
// Save snapshot to Supabase site_settings (as a compressed JSON string)
// Key: 'db_backup_latest'
// ─────────────────────────────────────────────────────────────────────────────
export async function saveBackupToSettings(snapshot: BackupSnapshot): Promise<{ ok: boolean; error?: string }> {
  try {
    const value = JSON.stringify(snapshot);
    const { error } = await supabase
      .from('site_settings')
      .upsert(
        { key: 'db_backup_latest', value, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      );
    if (error) return { ok: false, error: error.message };
    localStorage.setItem('enka_last_backup', new Date().toISOString());
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || 'Failed to save backup' };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Restore from a JSON snapshot (overwrites Supabase rows)
// ─────────────────────────────────────────────────────────────────────────────
export async function restoreFromSnapshot(snapshot: BackupSnapshot): Promise<{ ok: boolean; errors: string[] }> {
  const errors: string[] = [];

  const upsertRows = async (table: string, rows: any[], conflictCol = 'id') => {
    if (!rows || rows.length === 0) return;
    try {
      const { error } = await supabase.from(table).upsert(rows, { onConflict: conflictCol });
      if (error) errors.push(`${table}: ${error.message}`);
    } catch (e: any) {
      errors.push(`${table}: ${e?.message}`);
    }
  };

  // Restore site_settings
  if (snapshot.site_settings && Object.keys(snapshot.site_settings).length > 0) {
    const rows = Object.entries(snapshot.site_settings).map(([key, value]) => ({
      key, value, updated_at: new Date().toISOString(),
    }));
    await upsertRows('site_settings', rows, 'key');
  }

  await upsertRows('services', snapshot.services, 'slug');
  await upsertRows('programmes', snapshot.programmes, 'code');
  await upsertRows('trainings', snapshot.trainings);
  await upsertRows('blogs', snapshot.blogs, 'slug');
  await upsertRows('people_profiles', snapshot.people);
  await upsertRows('strategic_partners', snapshot.partners);
  await upsertRows('client_testimonials', snapshot.testimonials);
  await upsertRows('case_studies', snapshot.case_studies, 'slug');
  await upsertRows('media_library', snapshot.media);

  return { ok: errors.length === 0, errors };
}

// ─────────────────────────────────────────────────────────────────────────────
// List recent backups stored in site_settings
// ─────────────────────────────────────────────────────────────────────────────
export async function fetchLatestBackupMeta(): Promise<{ created_at: string | null; size_kb: number }> {
  try {
    const { data } = await supabase
      .from('site_settings')
      .select('value, updated_at')
      .eq('key', 'db_backup_latest')
      .single();
    if (data) {
      return {
        created_at: data.updated_at || null,
        size_kb: Math.round((data.value?.length || 0) / 1024),
      };
    }
  } catch { /* ignore */ }
  const local = localStorage.getItem('enka_last_backup');
  return { created_at: local, size_kb: 0 };
}
