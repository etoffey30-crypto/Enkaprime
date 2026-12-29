/**
 * people.ts — Types, defaults, and Supabase CRUD helpers for:
 *   • Founder Profile
 *   • Board of Directors
 *   • Associate Consultants (Local & International)
 *   • Strategic Partners
 *   • Clients & Testimonials
 *   • Projects & Case Studies
 */
import { supabase } from './supabase';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type PersonType = 'founder' | 'director' | 'consultant_local' | 'consultant_international';

export interface PersonProfile {
  id: string;
  person_type: PersonType;
  name: string;
  designation: string;
  bio: string;
  qualifications: string;        // comma-separated or free text
  linkedin_url: string;
  photo_url: string;
  photo_alt: string;
  sort_order: number;
  is_active: boolean;            // hide/show individual profile
  created_at?: string;
  updated_at?: string;
}

export interface StrategicPartner {
  id: string;
  name: string;
  description: string;
  logo_url: string;
  logo_alt: string;
  website_url: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ClientTestimonial {
  id: string;
  client_name: string;
  client_title: string;
  client_organisation: string;
  client_logo_url: string;
  client_logo_alt: string;
  testimonial_text: string;
  rating: number;               // 1–5
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  client_name: string;
  sector: string;
  challenge: string;
  approach: string;
  outcome: string;
  image_url: string;
  image_alt: string;
  slug: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Section visibility flags stored in site_settings
// ─────────────────────────────────────────────────────────────────────────────
export const PEOPLE_SECTION_KEYS = {
  founder:        'section_founder_active',
  board:          'section_board_active',
  consultants:    'section_consultants_active',
  partners:       'section_partners_active',
  clients:        'section_clients_active',
  case_studies:   'section_case_studies_active',
} as const;

// ─────────────────────────────────────────────────────────────────────────────
// Default seed data (shown until admin populates DB)
// ─────────────────────────────────────────────────────────────────────────────
export const DEFAULT_FOUNDER: PersonProfile = {
  id: 'default-founder-001',
  person_type: 'founder',
  name: 'Founder Name',
  designation: 'Founder & Managing Director',
  bio: 'Provide a professional biography for the founder here. Describe their background, expertise and vision for Enka Prime.',
  qualifications: 'e.g. MSc Human Factors, Certified ISO Lead Auditor',
  linkedin_url: '',
  photo_url: '',
  photo_alt: 'Enka Prime Founder',
  sort_order: 1,
  is_active: false,
};

export const DEFAULT_DIRECTORS: PersonProfile[] = [];
export const DEFAULT_CONSULTANTS: PersonProfile[] = [];
export const DEFAULT_PARTNERS: StrategicPartner[] = [];
export const DEFAULT_TESTIMONIALS: ClientTestimonial[] = [];
export const DEFAULT_CASE_STUDIES: CaseStudy[] = [];

// ─────────────────────────────────────────────────────────────────────────────
// Table existence check (used to show migration banner in admin)
// ─────────────────────────────────────────────────────────────────────────────
export async function checkPeopleTablesExist(): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('people_profiles')
      .select('id')
      .limit(1);
    if (error && isMissingTable(error)) return false;
    return true;
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Local-storage helpers (offline / mock mode)
// ─────────────────────────────────────────────────────────────────────────────
const LS_KEYS = {
  people:       'enka_people',
  partners:     'enka_partners',
  testimonials: 'enka_testimonials',
  case_studies: 'enka_case_studies',
};

function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch { /* ignore */ }
  return fallback;
}

function lsSet(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
}

// ─────────────────────────────────────────────────────────────────────────────
// UUID helper
// ─────────────────────────────────────────────────────────────────────────────
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// PEOPLE CRUD
// ─────────────────────────────────────────────────────────────────────────────

/** Returns true when the Supabase error means the table simply doesn't exist yet */
function isMissingTable(error: any): boolean {
  if (!error) return false;
  const msg = String(error?.message || error?.code || '');
  return (
    msg.includes('schema cache') ||
    msg.includes('does not exist') ||
    msg.includes('42P01') ||          // PostgreSQL undefined_table
    msg.includes('PGRST200') ||       // PostgREST schema-cache miss
    msg.includes('relation') ||
    msg.includes('people_profiles') ||
    msg.includes('strategic_partners') ||
    msg.includes('client_testimonials') ||
    msg.includes('case_studies')
  );
}

export async function fetchPeople(type?: PersonType): Promise<PersonProfile[]> {
  try {
    let q = supabase.from('people_profiles').select('*').order('sort_order', { ascending: true });
    if (type) q = q.eq('person_type', type);
    const { data, error } = await q;
    if (error && isMissingTable(error)) {
      // Table not created yet — return localStorage data silently
      const all = lsGet<PersonProfile[]>(LS_KEYS.people, []);
      return type ? all.filter((p) => p.person_type === type) : all;
    }
    if (!error && Array.isArray(data) && data.length > 0) return data as PersonProfile[];
  } catch { /* fall through to localStorage */ }
  const all = lsGet<PersonProfile[]>(LS_KEYS.people, []);
  return type ? all.filter((p) => p.person_type === type) : all;
}

export async function upsertPerson(person: PersonProfile): Promise<{ data: PersonProfile | null; error?: string; missingTable?: boolean }> {
  try {
    const payload = {
      id:            person.id,
      person_type:   person.person_type,
      name:          person.name.trim(),
      designation:   person.designation,
      bio:           person.bio,
      qualifications:person.qualifications,
      linkedin_url:  person.linkedin_url,
      photo_url:     person.photo_url,
      photo_alt:     person.photo_alt || person.name,
      sort_order:    person.sort_order || 0,
      is_active:     person.is_active !== false,
      updated_at:    new Date().toISOString(),
    };
    const { data, error } = await supabase
      .from('people_profiles')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (error && isMissingTable(error)) {
      _syncPersonLS(person);
      return { data: person, missingTable: true };
    }
    if (!error && data) {
      _syncPersonLS(data as PersonProfile);
      return { data: data as PersonProfile };
    }
    if (error) {
      _syncPersonLS(person);
      return { data: person, error: error.message };
    }
  } catch (e: any) {
    _syncPersonLS(person);
    return { data: person, error: e?.message };
  }
  return { data: null, error: 'Unknown error' };
}

export async function deletePerson(id: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('people_profiles').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
  } catch { /* ignore */ }
  _removePersonLS(id);
  return { ok: true };
}

function _syncPersonLS(person: PersonProfile) {
  const list = lsGet<PersonProfile[]>(LS_KEYS.people, []);
  const idx = list.findIndex((p) => p.id === person.id);
  if (idx >= 0) list[idx] = person; else list.push(person);
  lsSet(LS_KEYS.people, list);
}

function _removePersonLS(id: string) {
  const list = lsGet<PersonProfile[]>(LS_KEYS.people, []).filter((p) => p.id !== id);
  lsSet(LS_KEYS.people, list);
}

// ─────────────────────────────────────────────────────────────────────────────
// PARTNERS CRUD
// ─────────────────────────────────────────────────────────────────────────────
export async function fetchPartners(): Promise<StrategicPartner[]> {
  try {
    const { data, error } = await supabase
      .from('strategic_partners')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error && isMissingTable(error)) return lsGet<StrategicPartner[]>(LS_KEYS.partners, DEFAULT_PARTNERS);
    if (!error && Array.isArray(data) && data.length > 0) return data as StrategicPartner[];
  } catch { /* fall through */ }
  return lsGet<StrategicPartner[]>(LS_KEYS.partners, DEFAULT_PARTNERS);
}

export async function upsertPartner(partner: StrategicPartner): Promise<{ data: StrategicPartner | null; error?: string; missingTable?: boolean }> {
  try {
    const payload = { ...partner, updated_at: new Date().toISOString() };
    const { data, error } = await supabase
      .from('strategic_partners')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (error && isMissingTable(error)) { _syncPartnerLS(partner); return { data: partner, missingTable: true }; }
    if (!error && data) {
      _syncPartnerLS(data as StrategicPartner);
      return { data: data as StrategicPartner };
    }
    if (error) {
      _syncPartnerLS(partner);
      return { data: partner, error: error.message };
    }
  } catch (e: any) {
    _syncPartnerLS(partner);
    return { data: partner, error: e?.message };
  }
  return { data: null, error: 'Unknown error' };
}

export async function deletePartner(id: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('strategic_partners').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
  } catch { /* ignore */ }
  _removePartnerLS(id);
  return { ok: true };
}

function _syncPartnerLS(item: StrategicPartner) {
  const list = lsGet<StrategicPartner[]>(LS_KEYS.partners, []);
  const idx = list.findIndex((p) => p.id === item.id);
  if (idx >= 0) list[idx] = item; else list.push(item);
  lsSet(LS_KEYS.partners, list);
}

function _removePartnerLS(id: string) {
  lsSet(LS_KEYS.partners, lsGet<StrategicPartner[]>(LS_KEYS.partners, []).filter((p) => p.id !== id));
}

// ─────────────────────────────────────────────────────────────────────────────
// TESTIMONIALS CRUD
// ─────────────────────────────────────────────────────────────────────────────
export async function fetchTestimonials(): Promise<ClientTestimonial[]> {
  try {
    const { data, error } = await supabase
      .from('client_testimonials')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error && isMissingTable(error)) return lsGet<ClientTestimonial[]>(LS_KEYS.testimonials, DEFAULT_TESTIMONIALS);
    if (!error && Array.isArray(data) && data.length > 0) return data as ClientTestimonial[];
  } catch { /* fall through */ }
  return lsGet<ClientTestimonial[]>(LS_KEYS.testimonials, DEFAULT_TESTIMONIALS);
}

export async function upsertTestimonial(item: ClientTestimonial): Promise<{ data: ClientTestimonial | null; error?: string; missingTable?: boolean }> {
  try {
    const payload = { ...item, updated_at: new Date().toISOString() };
    const { data, error } = await supabase
      .from('client_testimonials')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (error && isMissingTable(error)) { _syncTestimLS(item); return { data: item, missingTable: true }; }
    if (!error && data) {
      _syncTestimLS(data as ClientTestimonial);
      return { data: data as ClientTestimonial };
    }
    if (error) {
      _syncTestimLS(item);
      return { data: item, error: error.message };
    }
  } catch (e: any) {
    _syncTestimLS(item);
    return { data: item, error: e?.message };
  }
  return { data: null, error: 'Unknown error' };
}

export async function deleteTestimonial(id: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('client_testimonials').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
  } catch { /* ignore */ }
  _removeTestimLS(id);
  return { ok: true };
}

function _syncTestimLS(item: ClientTestimonial) {
  const list = lsGet<ClientTestimonial[]>(LS_KEYS.testimonials, []);
  const idx = list.findIndex((t) => t.id === item.id);
  if (idx >= 0) list[idx] = item; else list.push(item);
  lsSet(LS_KEYS.testimonials, list);
}

function _removeTestimLS(id: string) {
  lsSet(LS_KEYS.testimonials, lsGet<ClientTestimonial[]>(LS_KEYS.testimonials, []).filter((t) => t.id !== id));
}

// ─────────────────────────────────────────────────────────────────────────────
// CASE STUDIES CRUD
// ─────────────────────────────────────────────────────────────────────────────
export async function fetchCaseStudies(): Promise<CaseStudy[]> {
  try {
    const { data, error } = await supabase
      .from('case_studies')
      .select('*')
      .order('sort_order', { ascending: true });
    if (error && isMissingTable(error)) return lsGet<CaseStudy[]>(LS_KEYS.case_studies, DEFAULT_CASE_STUDIES);
    if (!error && Array.isArray(data) && data.length > 0) return data as CaseStudy[];
  } catch { /* fall through */ }
  return lsGet<CaseStudy[]>(LS_KEYS.case_studies, DEFAULT_CASE_STUDIES);
}

export async function upsertCaseStudy(item: CaseStudy): Promise<{ data: CaseStudy | null; error?: string; missingTable?: boolean }> {
  try {
    const payload = { ...item, updated_at: new Date().toISOString() };
    const { data, error } = await supabase
      .from('case_studies')
      .upsert(payload, { onConflict: 'id' })
      .select()
      .single();
    if (error && isMissingTable(error)) { _syncCaseLS(item); return { data: item, missingTable: true }; }
    if (!error && data) {
      _syncCaseLS(data as CaseStudy);
      return { data: data as CaseStudy };
    }
    if (error) {
      _syncCaseLS(item);
      return { data: item, error: error.message };
    }
  } catch (e: any) {
    _syncCaseLS(item);
    return { data: item, error: e?.message };
  }
  return { data: null, error: 'Unknown error' };
}

export async function deleteCaseStudy(id: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabase.from('case_studies').delete().eq('id', id);
    if (error) return { ok: false, error: error.message };
  } catch { /* ignore */ }
  _removeCaseLS(id);
  return { ok: true };
}

function _syncCaseLS(item: CaseStudy) {
  const list = lsGet<CaseStudy[]>(LS_KEYS.case_studies, []);
  const idx = list.findIndex((c) => c.id === item.id);
  if (idx >= 0) list[idx] = item; else list.push(item);
  lsSet(LS_KEYS.case_studies, list);
}

function _removeCaseLS(id: string) {
  lsSet(LS_KEYS.case_studies, lsGet<CaseStudy[]>(LS_KEYS.case_studies, []).filter((c) => c.id !== id));
}
