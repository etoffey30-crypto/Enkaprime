/**
 * AdminPeople.tsx — Admin sub-panel for all "People & Partners" sections.
 * Rendered as tabs within the main Admin dashboard.
 *
 * Covers:
 *  • Founder Profile
 *  • Board of Directors
 *  • Associate Consultants (Local & International)
 *  • Strategic Partners
 *  • Clients & Testimonials
 *  • Projects & Case Studies
 *
 * Each section has an ON/OFF toggle that writes to site_settings.
 * Individual entries have their own is_active toggle.
 */
import { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit3, Save, X, Eye, EyeOff, Linkedin, Star, Users, Globe, MessageSquare, Briefcase } from 'lucide-react';
import {
  PersonProfile, StrategicPartner, ClientTestimonial, CaseStudy,
  PersonType,
  fetchPeople, upsertPerson, deletePerson,
  fetchPartners, upsertPartner, deletePartner,
  fetchTestimonials, upsertTestimonial, deleteTestimonial,
  fetchCaseStudies, upsertCaseStudy, deleteCaseStudy,
  newId,
  PEOPLE_SECTION_KEYS,
} from '../lib/people';
import { uploadImageToStorage } from '../lib/storage';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

// ─── Shared helpers ───────────────────────────────────────────────────────────
function cls(...args: (string | boolean | undefined | null)[]): string {
  return args.filter(Boolean).join(' ');
}

function FieldInput({ label, value, onChange, multiline = false, placeholder = '', rows = 3, hint = '' }: {
  label: string; value: string; onChange: (v: string) => void;
  multiline?: boolean; placeholder?: string; rows?: number; hint?: string;
}) {
  const base = 'w-full px-3 py-2 text-sm rounded-lg border border-gray-200 focus:outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100 bg-white text-gray-800';
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
      {multiline
        ? <textarea className={base} rows={rows} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />
        : <input type="text" className={base} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)} />}
      {hint && <p className="text-[11px] text-gray-400">{hint}</p>}
    </div>
  );
}

function SectionToggle({ label, description, active, onChange }: {
  label: string; description: string; active: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-gray-100 bg-white">
      <div>
        <div className="font-bold text-sm" style={{ color: NAVY }}>{label}</div>
        <div className="text-xs text-gray-500 mt-0.5">{description}</div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!active)}
        className={cls(
          'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
          active ? 'bg-green-500' : 'bg-gray-300'
        )}
      >
        <span className={cls(
          'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
          active ? 'translate-x-6' : 'translate-x-1'
        )} />
      </button>
    </div>
  );
}

// ─── Photo upload helper ───────────────────────────────────────────────────────
async function uploadPhoto(file: File): Promise<string> {
  try {
    return await uploadImageToStorage(file, 'media', 'people');
  } catch {
    // Fall back to base64
    return new Promise((res) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 800;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
          res(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    });
  }
}

// ─── PersonCard list row ───────────────────────────────────────────────────────
function PersonRow({ person, onEdit, onDelete, onToggle }: {
  person: PersonProfile;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: (active: boolean) => void;
}) {
  return (
    <div className={cls('flex items-center gap-3 p-3 rounded-xl border transition-all', person.is_active ? 'bg-white border-gray-100' : 'bg-gray-50 border-gray-100 opacity-60')}>
      <div className="w-12 h-12 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0 bg-gray-100">
        {person.photo_url
          ? <img src={person.photo_url} alt={person.name} className="w-full h-full object-cover object-top" />
          : <div className="w-full h-full flex items-center justify-center"><Users size={16} className="text-gray-300" /></div>}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-sm truncate" style={{ color: NAVY }}>{person.name}</div>
        <div className="text-xs text-gray-500 truncate">{person.designation}</div>
        {person.linkedin_url && (
          <a href={person.linkedin_url} target="_blank" rel="noopener noreferrer"
            className="text-[11px] text-blue-600 hover:underline inline-flex items-center gap-1">
            <Linkedin size={10} /> LinkedIn
          </a>
        )}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button onClick={() => onToggle(!person.is_active)}
          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors" title={person.is_active ? 'Hide' : 'Show'}>
          {person.is_active ? <Eye size={15} className="text-green-600" /> : <EyeOff size={15} className="text-gray-400" />}
        </button>
        <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"><Edit3 size={15} style={{ color: GOLD }} /></button>
        <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={15} className="text-red-500" /></button>
      </div>
    </div>
  );
}

// ─── PersonEditor modal ────────────────────────────────────────────────────────
function PersonEditor({ initial, personType, onSave, onCancel, saving }: {
  initial: PersonProfile | null;
  personType: PersonType;
  onSave: (p: PersonProfile) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState<PersonProfile>(
    initial ?? {
      id: newId(), person_type: personType,
      name: '', designation: '', bio: '', qualifications: '',
      linkedin_url: '', photo_url: '', photo_alt: '', sort_order: 10, is_active: true,
    }
  );
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (k: keyof PersonProfile, v: any) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-bold text-lg" style={{ color: NAVY }}>{initial ? 'Edit Profile' : 'Add Profile'}</h3>
          <button onClick={onCancel}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
        </div>
        <div className="p-5 space-y-4">
          {/* Photo */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl overflow-hidden border border-gray-200 bg-gray-100 flex-shrink-0">
              {form.photo_url
                ? <img src={form.photo_url} alt="Photo" className="w-full h-full object-cover object-top" />
                : <div className="w-full h-full flex items-center justify-center"><Users size={24} className="text-gray-300" /></div>}
            </div>
            <div className="space-y-2">
              <button type="button" disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="px-3 py-1.5 text-xs font-bold rounded-lg text-white disabled:opacity-60"
                style={{ background: NAVY }}>
                {uploading ? 'Uploading…' : 'Upload Photo'}
              </button>
              {form.photo_url && (
                <button type="button" onClick={() => update('photo_url', '')}
                  className="ml-2 px-3 py-1.5 text-xs font-bold rounded-lg bg-red-50 text-red-600">Remove</button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setUploading(true);
                try { update('photo_url', await uploadPhoto(f)); } finally { setUploading(false); }
              }} />
              <p className="text-[10px] text-gray-400">JPG / PNG — auto-compressed</p>
            </div>
          </div>

          <FieldInput label="Full Name" value={form.name} onChange={(v) => update('name', v)} placeholder="Dr. Jane Doe" />
          <FieldInput label="Designation / Title" value={form.designation} onChange={(v) => update('designation', v)} placeholder="Managing Director" />
          <FieldInput label="Professional Biography" value={form.bio} onChange={(v) => update('bio', v)} multiline rows={5} placeholder="Describe their background, expertise and role…" />
          <FieldInput label="Qualifications" value={form.qualifications} onChange={(v) => update('qualifications', v)}
            placeholder="MSc Human Factors, Certified ISO Lead Auditor"
            hint="Separate qualifications with commas — they will appear as tags." />
          <FieldInput label="LinkedIn Profile URL" value={form.linkedin_url} onChange={(v) => update('linkedin_url', v)} placeholder="https://linkedin.com/in/…" />
          <FieldInput label="Photo Alt Text" value={form.photo_alt} onChange={(v) => update('photo_alt', v)} placeholder="Dr. Jane Doe — Human Factors Specialist" />
          <FieldInput label="Sort Order (lower = first)" value={String(form.sort_order)} onChange={(v) => update('sort_order', parseInt(v) || 0)} />

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
              <input type="checkbox" checked={form.is_active} onChange={(e) => update('is_active', e.target.checked)}
                className="w-4 h-4 rounded border-gray-300" />
              Visible on website
            </label>
          </div>
        </div>
        <div className="flex justify-end gap-3 p-5 border-t border-gray-100">
          <button onClick={onCancel} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-800">Cancel</button>
          <button onClick={() => onSave(form)} disabled={saving || !form.name}
            className="flex items-center gap-2 px-5 py-2 text-sm font-bold rounded-xl text-white disabled:opacity-50"
            style={{ background: NAVY }}>
            <Save size={14} /> {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Main exported component
// ═══════════════════════════════════════════════════════════════════════════════
interface AdminPeopleProps {
  settings: Record<string, string>;
  onSaveSettings: (updates: Record<string, string>) => Promise<boolean>;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function AdminPeople({ settings, onSaveSettings, showToast }: AdminPeopleProps) {
  const [activeTab, setActiveTab] = useState<'sections' | 'founder' | 'board' | 'consultants' | 'partners' | 'clients' | 'cases'>('sections');

  // ── People data ────────────────────────────────────────────────────────────
  const [people, setPeople]             = useState<PersonProfile[]>([]);
  const [partners, setPartners]         = useState<StrategicPartner[]>([]);
  const [testimonials, setTestimonials] = useState<ClientTestimonial[]>([]);
  const [caseStudies, setCaseStudies]   = useState<CaseStudy[]>([]);
  const [loading, setLoading]           = useState(true);
  const [saving, setSaving]             = useState(false);

  // ── Editor state ───────────────────────────────────────────────────────────
  const [editPerson,    setEditPerson]    = useState<PersonProfile | null>(null);
  const [addingPerson,  setAddingPerson]  = useState(false);
  const [editPartner,   setEditPartner]   = useState<StrategicPartner | null>(null);
  const [editTestim,    setEditTestim]    = useState<ClientTestimonial | null>(null);
  const [editCase,      setEditCase]      = useState<CaseStudy | null>(null);
  const [currentType,   setCurrentType]  = useState<PersonType>('founder');

  useEffect(() => {
    (async () => {
      const [all, prt, test, cases] = await Promise.all([
        fetchPeople(), fetchPartners(), fetchTestimonials(), fetchCaseStudies(),
      ]);
      setPeople(all);
      setPartners(prt);
      setTestimonials(test);
      setCaseStudies(cases);
      setLoading(false);
    })();
  }, []);

  const isSectionOn = (key: string) => settings[key] === 'true';

  const toggleSection = async (key: string, val: boolean) => {
    await onSaveSettings({ [key]: String(val) });
    showToast(val ? 'Section enabled' : 'Section hidden');
  };

  // ── People CRUD ────────────────────────────────────────────────────────────
  const handleSavePerson = async (p: PersonProfile) => {
    setSaving(true);
    const { data, error } = await upsertPerson(p);
    setSaving(false);
    if (error) showToast(error, 'error');
    else {
      setPeople((prev) => { const idx = prev.findIndex((x) => x.id === p.id); return idx >= 0 ? [...prev.slice(0, idx), data!, ...prev.slice(idx + 1)] : [...prev, data!]; });
      setEditPerson(null);
      showToast('Profile saved');
    }
  };

  const handleDeletePerson = async (id: string) => {
    if (!confirm('Delete this profile?')) return;
    await deletePerson(id);
    setPeople((prev) => prev.filter((p) => p.id !== id));
    showToast('Profile deleted');
  };

  const handleTogglePerson = async (p: PersonProfile, active: boolean) => {
    await upsertPerson({ ...p, is_active: active });
    setPeople((prev) => prev.map((x) => x.id === p.id ? { ...x, is_active: active } : x));
  };

  // ── Partner CRUD ───────────────────────────────────────────────────────────
  const EmptyPartner = (): StrategicPartner => ({
    id: newId(), name: '', description: '', logo_url: '', logo_alt: '', website_url: '', sort_order: 10, is_active: true,
  });
  const handleSavePartner = async (item: StrategicPartner) => {
    setSaving(true);
    const { data, error } = await upsertPartner(item);
    setSaving(false);
    if (error) showToast(error, 'error');
    else {
      setPartners((prev) => { const idx = prev.findIndex((x) => x.id === item.id); return idx >= 0 ? [...prev.slice(0, idx), data!, ...prev.slice(idx + 1)] : [...prev, data!]; });
      setEditPartner(null);
      showToast('Partner saved');
    }
  };
  const handleDeletePartner = async (id: string) => {
    if (!confirm('Delete this partner?')) return;
    await deletePartner(id);
    setPartners((prev) => prev.filter((p) => p.id !== id));
    showToast('Partner deleted');
  };

  // ── Testimonial CRUD ───────────────────────────────────────────────────────
  const EmptyTestim = (): ClientTestimonial => ({
    id: newId(), client_name: '', client_title: '', client_organisation: '', client_logo_url: '', client_logo_alt: '',
    testimonial_text: '', rating: 5, sort_order: 10, is_active: true,
  });
  const handleSaveTestim = async (item: ClientTestimonial) => {
    setSaving(true);
    const { data, error } = await upsertTestimonial(item);
    setSaving(false);
    if (error) showToast(error, 'error');
    else {
      setTestimonials((prev) => { const idx = prev.findIndex((x) => x.id === item.id); return idx >= 0 ? [...prev.slice(0, idx), data!, ...prev.slice(idx + 1)] : [...prev, data!]; });
      setEditTestim(null);
      showToast('Testimonial saved');
    }
  };
  const handleDeleteTestim = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    await deleteTestimonial(id);
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    showToast('Testimonial deleted');
  };

  // ── Case Study CRUD ────────────────────────────────────────────────────────
  const EmptyCase = (): CaseStudy => ({
    id: newId(), title: '', client_name: '', sector: '', challenge: '', approach: '', outcome: '',
    image_url: '', image_alt: '', slug: '', sort_order: 10, is_active: true,
  });
  const handleSaveCase = async (item: CaseStudy) => {
    setSaving(true);
    const { data, error } = await upsertCaseStudy(item);
    setSaving(false);
    if (error) showToast(error, 'error');
    else {
      setCaseStudies((prev) => { const idx = prev.findIndex((x) => x.id === item.id); return idx >= 0 ? [...prev.slice(0, idx), data!, ...prev.slice(idx + 1)] : [...prev, data!]; });
      setEditCase(null);
      showToast('Case study saved');
    }
  };
  const handleDeleteCase = async (id: string) => {
    if (!confirm('Delete this case study?')) return;
    await deleteCaseStudy(id);
    setCaseStudies((prev) => prev.filter((c) => c.id !== id));
    showToast('Case study deleted');
  };

  // ── Tabs ───────────────────────────────────────────────────────────────────
  const TABS = [
    { key: 'sections',    label: 'Section On/Off' },
    { key: 'founder',     label: 'Founder' },
    { key: 'board',       label: 'Board' },
    { key: 'consultants', label: 'Consultants' },
    { key: 'partners',    label: 'Partners' },
    { key: 'clients',     label: 'Clients' },
    { key: 'cases',       label: 'Case Studies' },
  ] as const;

  if (loading) {
    return <div className="flex items-center justify-center h-40"><div className="animate-spin w-8 h-8 border-4 border-t-transparent rounded-full" style={{ borderColor: GOLD, borderTopColor: 'transparent' }} /></div>;
  }

  const renderPeopleSection = (type: PersonType, label: string) => {
    const list = people.filter((p) => p.person_type === type);
    return (
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold" style={{ color: NAVY }}>{label}</h3>
          <button onClick={() => { setCurrentType(type); setAddingPerson(true); setEditPerson(null); }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg"
            style={{ background: GOLD, color: NAVY }}>
            <Plus size={13} /> Add Profile
          </button>
        </div>
        {list.length === 0 ? (
          <div className="text-center py-8 text-gray-400 border border-dashed border-gray-200 rounded-xl text-sm">No profiles yet. Click "Add Profile" to get started.</div>
        ) : (
          <div className="space-y-2">
            {list.map((p) => (
              <PersonRow key={p.id} person={p}
                onEdit={() => { setCurrentType(type); setEditPerson(p); setAddingPerson(false); }}
                onDelete={() => handleDeletePerson(p.id)}
                onToggle={(active) => handleTogglePerson(p, active)} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold" style={{ color: NAVY }}>People &amp; Partners</h2>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-1 p-1 bg-gray-100 rounded-xl">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setActiveTab(t.key as any)}
            className={cls('px-3 py-1.5 text-xs font-bold rounded-lg transition-colors',
              activeTab === t.key ? 'bg-white shadow-sm text-slate-900' : 'text-gray-500 hover:text-gray-700')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Sections On/Off ─────────────────────────────────────────────────── */}
      {activeTab === 'sections' && (
        <div className="space-y-3">
          <p className="text-sm text-gray-500">Use these toggles to show or hide entire sections on the website. Hidden sections are also excluded from search engine indexing.</p>
          <SectionToggle label="Founder Profile" description="Show the founder's biography, photo and LinkedIn on the Team page."
            active={isSectionOn(PEOPLE_SECTION_KEYS.founder)} onChange={(v) => toggleSection(PEOPLE_SECTION_KEYS.founder, v)} />
          <SectionToggle label="Board of Directors" description="Show director profiles with photos, bios and qualifications."
            active={isSectionOn(PEOPLE_SECTION_KEYS.board)} onChange={(v) => toggleSection(PEOPLE_SECTION_KEYS.board, v)} />
          <SectionToggle label="Associate Consultants" description="Show local and international associate consultant profiles."
            active={isSectionOn(PEOPLE_SECTION_KEYS.consultants)} onChange={(v) => toggleSection(PEOPLE_SECTION_KEYS.consultants, v)} />
          <SectionToggle label="Strategic Partners" description="Show partner organisations, logos and website links."
            active={isSectionOn(PEOPLE_SECTION_KEYS.partners)} onChange={(v) => toggleSection(PEOPLE_SECTION_KEYS.partners, v)} />
          <SectionToggle label="Clients & Testimonials" description="Show client testimonials and star ratings."
            active={isSectionOn(PEOPLE_SECTION_KEYS.clients)} onChange={(v) => toggleSection(PEOPLE_SECTION_KEYS.clients, v)} />
          <SectionToggle label="Projects & Case Studies" description="Show project case studies with challenge, approach and outcome."
            active={isSectionOn(PEOPLE_SECTION_KEYS.case_studies)} onChange={(v) => toggleSection(PEOPLE_SECTION_KEYS.case_studies, v)} />
        </div>
      )}

      {/* ── Founder ──────────────────────────────────────────────────────────── */}
      {activeTab === 'founder' && renderPeopleSection('founder', 'Founder Profile')}

      {/* ── Board ────────────────────────────────────────────────────────────── */}
      {activeTab === 'board' && renderPeopleSection('director', 'Board of Directors')}

      {/* ── Consultants ──────────────────────────────────────────────────────── */}
      {activeTab === 'consultants' && (
        <div className="space-y-8">
          {renderPeopleSection('consultant_local', 'Local Associate Consultants (Ghana-Based)')}
          {renderPeopleSection('consultant_international', 'International Associate Consultants')}
        </div>
      )}

      {/* ── Partners ─────────────────────────────────────────────────────────── */}
      {activeTab === 'partners' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold" style={{ color: NAVY }}>Strategic Partners</h3>
            <button onClick={() => setEditPartner(EmptyPartner())}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg" style={{ background: GOLD, color: NAVY }}>
              <Plus size={13} /> Add Partner
            </button>
          </div>
          {partners.length === 0 ? (
            <div className="text-center py-8 text-gray-400 border border-dashed border-gray-200 rounded-xl text-sm">No partners yet.</div>
          ) : (
            <div className="space-y-2">
              {partners.map((p) => (
                <div key={p.id} className={cls('flex items-center gap-3 p-3 rounded-xl border', p.is_active ? 'bg-white border-gray-100' : 'bg-gray-50 opacity-60')}>
                  {p.logo_url ? <img src={p.logo_url} alt={p.name} className="h-10 w-16 object-contain rounded" /> : <Globe size={28} className="text-gray-200" />}
                  <div className="flex-1">
                    <div className="font-bold text-sm" style={{ color: NAVY }}>{p.name}</div>
                    <div className="text-xs text-gray-500 truncate">{p.description}</div>
                  </div>
                  <div className="flex gap-1.5">
                    <button onClick={() => setEditPartner(p)} className="p-1.5 rounded-lg hover:bg-gray-100"><Edit3 size={14} style={{ color: GOLD }} /></button>
                    <button onClick={() => handleDeletePartner(p.id)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={14} className="text-red-500" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Clients ──────────────────────────────────────────────────────────── */}
      {activeTab === 'clients' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold" style={{ color: NAVY }}>Clients &amp; Testimonials</h3>
            <button onClick={() => setEditTestim(EmptyTestim())}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg" style={{ background: GOLD, color: NAVY }}>
              <Plus size={13} /> Add Testimonial
            </button>
          </div>
          {testimonials.length === 0 ? (
            <div className="text-center py-8 text-gray-400 border border-dashed border-gray-200 rounded-xl text-sm">No testimonials yet.</div>
          ) : (
            <div className="space-y-2">
              {testimonials.map((t) => (
                <div key={t.id} className={cls('flex items-start gap-3 p-3 rounded-xl border', t.is_active ? 'bg-white border-gray-100' : 'bg-gray-50 opacity-60')}>
                  <MessageSquare size={20} className="mt-0.5 flex-shrink-0 text-gray-300" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm" style={{ color: NAVY }}>{t.client_name} {t.client_organisation && <span className="font-normal text-gray-500">· {t.client_organisation}</span>}</div>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2 italic">"{t.testimonial_text}"</p>
                    <div className="flex items-center gap-0.5 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={10} fill={i < t.rating ? GOLD : 'none'} style={{ color: GOLD }} />
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => setEditTestim(t)} className="p-1.5 rounded-lg hover:bg-gray-100"><Edit3 size={14} style={{ color: GOLD }} /></button>
                    <button onClick={() => handleDeleteTestim(t.id)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={14} className="text-red-500" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Case Studies ─────────────────────────────────────────────────────── */}
      {activeTab === 'cases' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold" style={{ color: NAVY }}>Projects &amp; Case Studies</h3>
            <button onClick={() => setEditCase(EmptyCase())}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg" style={{ background: GOLD, color: NAVY }}>
              <Plus size={13} /> Add Case Study
            </button>
          </div>
          {caseStudies.length === 0 ? (
            <div className="text-center py-8 text-gray-400 border border-dashed border-gray-200 rounded-xl text-sm">No case studies yet.</div>
          ) : (
            <div className="space-y-2">
              {caseStudies.map((cs) => (
                <div key={cs.id} className={cls('flex items-center gap-3 p-3 rounded-xl border', cs.is_active ? 'bg-white border-gray-100' : 'bg-gray-50 opacity-60')}>
                  <Briefcase size={20} className="flex-shrink-0 text-gray-300" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm" style={{ color: NAVY }}>{cs.title}</div>
                    <div className="text-xs text-gray-500">{cs.sector}{cs.sector && cs.client_name ? ' · ' : ''}{cs.client_name}</div>
                  </div>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button onClick={() => setEditCase(cs)} className="p-1.5 rounded-lg hover:bg-gray-100"><Edit3 size={14} style={{ color: GOLD }} /></button>
                    <button onClick={() => handleDeleteCase(cs.id)} className="p-1.5 rounded-lg hover:bg-red-50"><Trash2 size={14} className="text-red-500" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Modals ─────────────────────────────────────────────────────────────── */}
      {(addingPerson || editPerson !== null) && (
        <PersonEditor
          initial={addingPerson ? null : editPerson}
          personType={currentType}
          saving={saving}
          onSave={(p) => { handleSavePerson(p); setAddingPerson(false); }}
          onCancel={() => { setEditPerson(null); setAddingPerson(false); }}
        />
      )}

      {/* Partner modal */}
      {editPartner && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditPartner(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className="font-bold text-lg" style={{ color: NAVY }}>Strategic Partner</h3>
              <button onClick={() => setEditPartner(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <FieldInput label="Partner Name" value={editPartner.name} onChange={(v) => setEditPartner({ ...editPartner, name: v })} />
              <FieldInput label="Description" value={editPartner.description} onChange={(v) => setEditPartner({ ...editPartner, description: v })} multiline rows={3} />
              <FieldInput label="Logo URL" value={editPartner.logo_url} onChange={(v) => setEditPartner({ ...editPartner, logo_url: v })} placeholder="https://…" />
              <FieldInput label="Logo Alt Text" value={editPartner.logo_alt} onChange={(v) => setEditPartner({ ...editPartner, logo_alt: v })} />
              <FieldInput label="Website URL" value={editPartner.website_url} onChange={(v) => setEditPartner({ ...editPartner, website_url: v })} placeholder="https://…" />
              <FieldInput label="Sort Order" value={String(editPartner.sort_order)} onChange={(v) => setEditPartner({ ...editPartner, sort_order: parseInt(v) || 0 })} />
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input type="checkbox" checked={editPartner.is_active} onChange={(e) => setEditPartner({ ...editPartner, is_active: e.target.checked })} /> Visible on website
              </label>
            </div>
            <div className="flex justify-end gap-3 p-5 border-t">
              <button onClick={() => setEditPartner(null)} className="px-4 py-2 text-sm font-semibold text-gray-600">Cancel</button>
              <button onClick={() => handleSavePartner(editPartner)} disabled={saving}
                className="flex items-center gap-2 px-5 py-2 text-sm font-bold rounded-xl text-white" style={{ background: NAVY }}>
                <Save size={14} /> {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Testimonial modal */}
      {editTestim && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditTestim(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className="font-bold text-lg" style={{ color: NAVY }}>Client Testimonial</h3>
              <button onClick={() => setEditTestim(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <FieldInput label="Client Name" value={editTestim.client_name} onChange={(v) => setEditTestim({ ...editTestim, client_name: v })} />
              <FieldInput label="Job Title" value={editTestim.client_title} onChange={(v) => setEditTestim({ ...editTestim, client_title: v })} />
              <FieldInput label="Organisation" value={editTestim.client_organisation} onChange={(v) => setEditTestim({ ...editTestim, client_organisation: v })} />
              <FieldInput label="Testimonial Text" value={editTestim.testimonial_text} onChange={(v) => setEditTestim({ ...editTestim, testimonial_text: v })} multiline rows={4} />
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Star Rating (1–5)</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setEditTestim({ ...editTestim, rating: n })}>
                      <Star size={22} fill={n <= editTestim.rating ? GOLD : 'none'} style={{ color: GOLD }} />
                    </button>
                  ))}
                </div>
              </div>
              <FieldInput label="Client Logo URL (optional)" value={editTestim.client_logo_url} onChange={(v) => setEditTestim({ ...editTestim, client_logo_url: v })} placeholder="https://…" />
              <FieldInput label="Sort Order" value={String(editTestim.sort_order)} onChange={(v) => setEditTestim({ ...editTestim, sort_order: parseInt(v) || 0 })} />
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input type="checkbox" checked={editTestim.is_active} onChange={(e) => setEditTestim({ ...editTestim, is_active: e.target.checked })} /> Visible on website
              </label>
            </div>
            <div className="flex justify-end gap-3 p-5 border-t">
              <button onClick={() => setEditTestim(null)} className="px-4 py-2 text-sm font-semibold text-gray-600">Cancel</button>
              <button onClick={() => handleSaveTestim(editTestim)} disabled={saving}
                className="flex items-center gap-2 px-5 py-2 text-sm font-bold rounded-xl text-white" style={{ background: NAVY }}>
                <Save size={14} /> {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Case Study modal */}
      {editCase && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setEditCase(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-5 border-b">
              <h3 className="font-bold text-lg" style={{ color: NAVY }}>Case Study / Project</h3>
              <button onClick={() => setEditCase(null)}><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <FieldInput label="Project Title" value={editCase.title} onChange={(v) => setEditCase({ ...editCase, title: v })} />
              <FieldInput label="Client Name (optional)" value={editCase.client_name} onChange={(v) => setEditCase({ ...editCase, client_name: v })} />
              <FieldInput label="Sector" value={editCase.sector} onChange={(v) => setEditCase({ ...editCase, sector: v })} placeholder="Aviation, Mining, Oil & Gas…" />
              <FieldInput label="The Challenge" value={editCase.challenge} onChange={(v) => setEditCase({ ...editCase, challenge: v })} multiline rows={3} />
              <FieldInput label="Our Approach" value={editCase.approach} onChange={(v) => setEditCase({ ...editCase, approach: v })} multiline rows={3} />
              <FieldInput label="Outcome / Results" value={editCase.outcome} onChange={(v) => setEditCase({ ...editCase, outcome: v })} multiline rows={3} />
              <FieldInput label="Featured Image URL" value={editCase.image_url} onChange={(v) => setEditCase({ ...editCase, image_url: v })} placeholder="https://…" />
              <FieldInput label="Image Alt Text" value={editCase.image_alt} onChange={(v) => setEditCase({ ...editCase, image_alt: v })} />
              <FieldInput label="URL Slug" value={editCase.slug} onChange={(v) => setEditCase({ ...editCase, slug: v })} placeholder="aviation-sms-review" hint="Used for SEO. Lowercase, hyphens only." />
              <FieldInput label="Sort Order" value={String(editCase.sort_order)} onChange={(v) => setEditCase({ ...editCase, sort_order: parseInt(v) || 0 })} />
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer">
                <input type="checkbox" checked={editCase.is_active} onChange={(e) => setEditCase({ ...editCase, is_active: e.target.checked })} /> Visible on website
              </label>
            </div>
            <div className="flex justify-end gap-3 p-5 border-t">
              <button onClick={() => setEditCase(null)} className="px-4 py-2 text-sm font-semibold text-gray-600">Cancel</button>
              <button onClick={() => handleSaveCase(editCase)} disabled={saving}
                className="flex items-center gap-2 px-5 py-2 text-sm font-bold rounded-xl text-white" style={{ background: NAVY }}>
                <Save size={14} /> {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
