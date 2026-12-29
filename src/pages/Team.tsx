/**
 * Team.tsx — Public page rendering:
 *   • Founder Profile
 *   • Board of Directors
 *   • Associate Consultants (Local & International)
 *   • Strategic Partners
 *   • Clients & Testimonials
 *   • Projects & Case Studies
 *
 * Each section has an ON/OFF toggle in the admin; hidden sections are excluded
 * from this page and from search-engine indexing.
 */
import { useState, useEffect } from 'react';
import { Linkedin, ChevronLeft, Star, ExternalLink, Users, Globe, MessageSquare, Briefcase } from 'lucide-react';
import {
  PersonProfile, StrategicPartner, ClientTestimonial, CaseStudy,
  fetchPeople, fetchPartners, fetchTestimonials, fetchCaseStudies,
} from '../lib/people';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

interface TeamProps {
  onNavigate: (page: string) => void;
  settings: Record<string, string>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function isSectionActive(settings: Record<string, string>, key: string): boolean {
  const val = settings[key];
  if (val === undefined) return false;
  return val === 'true' || val === '1';
}

function PhotoCard({ person }: { person: PersonProfile }) {
  const quals = person.qualifications
    ? person.qualifications.split(',').map((q) => q.trim()).filter(Boolean)
    : [];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden flex flex-col">
      {/* Photo */}
      <div className="relative h-56 bg-gray-100 flex-shrink-0 overflow-hidden">
        {person.photo_url ? (
          <img
            src={person.photo_url}
            alt={person.photo_alt || person.name}
            className="w-full h-full object-cover object-top"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: `${NAVY}0A` }}>
            <Users size={48} style={{ color: `${NAVY}40` }} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-bold leading-snug mb-0.5" style={{ color: NAVY }}>{person.name}</h3>
        <p className="text-sm font-semibold mb-3" style={{ color: GOLD }}>{person.designation}</p>

        {person.bio && (
          <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-4">{person.bio}</p>
        )}

        {quals.length > 0 && (
          <div className="mb-3">
            <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Qualifications</div>
            <div className="flex flex-wrap gap-1.5">
              {quals.map((q, i) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full border font-medium"
                  style={{ background: `${GOLD}15`, borderColor: `${GOLD}40`, color: NAVY }}>
                  {q}
                </span>
              ))}
            </div>
          </div>
        )}

        {person.linkedin_url && (
          <a
            href={person.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold mt-auto pt-2 border-t border-gray-100"
            style={{ color: '#0A66C2' }}
          >
            <Linkedin size={14} /> LinkedIn Profile
          </a>
        )}
      </div>
    </div>
  );
}

function SectionHeader({ badge, title, subtitle }: { badge: string; title: string; subtitle?: string }) {
  return (
    <div className="text-center mb-10 sm:mb-14">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
        style={{ background: `${GOLD}22`, color: GOLD }}>
        {badge}
      </div>
      <h2 className="text-3xl sm:text-4xl font-bold mb-3 leading-tight" style={{ color: NAVY }}>{title}</h2>
      {subtitle && <p className="text-gray-600 max-w-2xl mx-auto text-base sm:text-lg leading-relaxed">{subtitle}</p>}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Team({ onNavigate, settings }: TeamProps) {
  const [founders, setFounders]         = useState<PersonProfile[]>([]);
  const [directors, setDirectors]       = useState<PersonProfile[]>([]);
  const [localConsultants, setLocalC]   = useState<PersonProfile[]>([]);
  const [intlConsultants, setIntlC]     = useState<PersonProfile[]>([]);
  const [partners, setPartners]         = useState<StrategicPartner[]>([]);
  const [testimonials, setTestimonials] = useState<ClientTestimonial[]>([]);
  const [caseStudies, setCaseStudies]   = useState<CaseStudy[]>([]);
  const [loading, setLoading]           = useState(true);

  const showFounder    = isSectionActive(settings, 'section_founder_active');
  const showBoard      = isSectionActive(settings, 'section_board_active');
  const showConsult    = isSectionActive(settings, 'section_consultants_active');
  const showPartners   = isSectionActive(settings, 'section_partners_active');
  const showClients    = isSectionActive(settings, 'section_clients_active');
  const showCaseStudies = isSectionActive(settings, 'section_case_studies_active');

  const hasAnySection = showFounder || showBoard || showConsult || showPartners || showClients || showCaseStudies;

  useEffect(() => {
    (async () => {
      const [all, prt, test, cases] = await Promise.all([
        fetchPeople(),
        fetchPartners(),
        fetchTestimonials(),
        fetchCaseStudies(),
      ]);
      setFounders(all.filter((p) => p.person_type === 'founder' && p.is_active));
      setDirectors(all.filter((p) => p.person_type === 'director' && p.is_active));
      setLocalC(all.filter((p) => p.person_type === 'consultant_local' && p.is_active));
      setIntlC(all.filter((p) => p.person_type === 'consultant_international' && p.is_active));
      setPartners(prt.filter((p) => p.is_active));
      setTestimonials(test.filter((t) => t.is_active));
      setCaseStudies(cases.filter((c) => c.is_active));
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="animate-spin w-8 h-8 border-4 border-t-transparent rounded-full" style={{ borderColor: GOLD, borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (!hasAnySection) {
    return (
      <div className="min-h-screen bg-white pt-20 flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: `${GOLD}20` }}>
            <Users size={32} style={{ color: GOLD }} />
          </div>
          <h1 className="text-2xl font-bold mb-3" style={{ color: NAVY }}>This page is coming soon.</h1>
          <p className="text-gray-500 mb-6">We are updating this section. Please check back shortly.</p>
          <button onClick={() => onNavigate('home')} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-white" style={{ background: NAVY }}>
            <ChevronLeft size={16} /> Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans pt-20 overflow-hidden">
      {/* Page Hero */}
      <section className="relative py-16 sm:py-20 overflow-hidden">
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #152d5e 100%)` }} />
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: `linear-gradient(rgba(201,168,76,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.3) 1px, transparent 1px)`, backgroundSize: '60px 60px' }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <button onClick={() => onNavigate('about')} className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors font-semibold">
            <ChevronLeft size={16} /> Back to About
          </button>
          <h1 className="text-3xl sm:text-5xl font-bold text-white mb-4 leading-tight">
            Our <span style={{ color: GOLD }}>People &amp; Partners</span>
          </h1>
          <p className="text-blue-100 text-lg max-w-3xl leading-relaxed">
            The professionals, advisors and organisations that strengthen our consulting practice.
          </p>
        </div>
      </section>

      {/* ── Founder ──────────────────────────────────────────────────────────── */}
      {showFounder && founders.length > 0 && (
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <SectionHeader badge="Founder" title="Our Founder" />
            <div className="grid md:grid-cols-2 gap-8 items-center">
              {founders.slice(0, 1).map((p) => (
                <div key={p.id} className="flex flex-col items-center md:items-start gap-6 md:flex-row">
                  {/* Large founder photo */}
                  <div className="w-48 h-48 sm:w-60 sm:h-60 rounded-2xl overflow-hidden border-4 shadow-xl flex-shrink-0" style={{ borderColor: `${GOLD}60` }}>
                    {p.photo_url ? (
                      <img src={p.photo_url} alt={p.photo_alt || p.name} className="w-full h-full object-cover object-top" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ background: `${NAVY}0A` }}>
                        <Users size={56} style={{ color: `${NAVY}30` }} />
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold mb-1" style={{ color: NAVY }}>{p.name}</h3>
                    <p className="font-semibold text-base mb-4" style={{ color: GOLD }}>{p.designation}</p>
                    {p.bio && <p className="text-gray-700 leading-relaxed mb-4">{p.bio}</p>}
                    {p.qualifications && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {p.qualifications.split(',').map((q, i) => (
                          <span key={i} className="text-xs px-2.5 py-1 rounded-full font-semibold"
                            style={{ background: `${GOLD}18`, color: NAVY, border: `1px solid ${GOLD}40` }}>
                            {q.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                    {p.linkedin_url && (
                      <a href={p.linkedin_url} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm text-white"
                        style={{ background: '#0A66C2' }}>
                        <Linkedin size={16} /> LinkedIn
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Board of Directors ───────────────────────────────────────────────── */}
      {showBoard && directors.length > 0 && (
        <section className="py-14 sm:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <SectionHeader badge="Governance" title="Board of Directors" subtitle="Experienced leaders guiding our strategic direction." />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {directors.map((p) => <PhotoCard key={p.id} person={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ── Associate Consultants ────────────────────────────────────────────── */}
      {showConsult && (localConsultants.length > 0 || intlConsultants.length > 0) && (
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <SectionHeader badge="Expertise" title="Associate Consultants" subtitle="Specialist professionals collaborating on client engagements." />

            {localConsultants.length > 0 && (
              <div className="mb-14">
                <div className="mb-6 border-b border-gray-200 pb-3">
                  <span className="text-xs font-extrabold uppercase tracking-widest" style={{ color: GOLD }}>Local Associates</span>
                  <h3 className="text-xl font-bold mt-1" style={{ color: NAVY }}>Ghana-Based Specialists</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {localConsultants.map((p) => <PhotoCard key={p.id} person={p} />)}
                </div>
              </div>
            )}

            {intlConsultants.length > 0 && (
              <div>
                <div className="mb-6 border-b border-gray-200 pb-3">
                  <span className="text-xs font-extrabold uppercase tracking-widest text-gray-500">International Associates</span>
                  <h3 className="text-xl font-bold mt-1" style={{ color: NAVY }}>International Specialists</h3>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {intlConsultants.map((p) => <PhotoCard key={p.id} person={p} />)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── Strategic Partners ───────────────────────────────────────────────── */}
      {showPartners && partners.length > 0 && (
        <section className="py-14 sm:py-20" style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #152d5e 100%)` }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10 sm:mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
                style={{ background: `${GOLD}28`, color: GOLD }}>
                <Globe size={12} /> Collaboration
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">Strategic Partners</h2>
              <p className="text-blue-100 max-w-2xl mx-auto leading-relaxed">Organisations we collaborate with to extend our capabilities and reach.</p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {partners.map((p) => (
                <div key={p.id} className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl p-6 hover:bg-white/15 transition-all">
                  {p.logo_url && (
                    <img src={p.logo_url} alt={p.logo_alt || p.name} className="h-12 object-contain mb-4" />
                  )}
                  <h3 className="font-bold text-lg text-white mb-2">{p.name}</h3>
                  {p.description && <p className="text-blue-100 text-sm leading-relaxed mb-4">{p.description}</p>}
                  {p.website_url && (
                    <a href={p.website_url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold" style={{ color: GOLD }}>
                      <ExternalLink size={12} /> Visit Website
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Clients & Testimonials ───────────────────────────────────────────── */}
      {showClients && testimonials.length > 0 && (
        <section className="py-14 sm:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <SectionHeader badge="Client Voices" title="What Our Clients Say" subtitle="Feedback from organisations we have supported." />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {testimonials.map((t) => (
                <div key={t.id} className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                  <MessageSquare size={24} className="mb-4 opacity-30" style={{ color: NAVY }} />
                  <p className="text-gray-700 leading-relaxed text-sm flex-1 mb-5 italic">"{t.testimonial_text}"</p>
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} fill={i < t.rating ? GOLD : 'none'} style={{ color: GOLD }} />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    {t.client_logo_url && (
                      <img src={t.client_logo_url} alt={t.client_logo_alt || t.client_organisation} className="h-8 w-8 rounded object-contain" />
                    )}
                    <div>
                      <div className="font-bold text-sm" style={{ color: NAVY }}>{t.client_name}</div>
                      <div className="text-xs text-gray-500">{t.client_title}{t.client_title && t.client_organisation ? ' · ' : ''}{t.client_organisation}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Case Studies ─────────────────────────────────────────────────────── */}
      {showCaseStudies && caseStudies.length > 0 && (
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <SectionHeader badge="Projects" title="Projects & Case Studies" subtitle="Selected engagements that illustrate our approach and outcomes." />
            <div className="grid md:grid-cols-2 gap-8">
              {caseStudies.map((cs) => (
                <div key={cs.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col">
                  {cs.image_url && (
                    <div className="h-52 overflow-hidden relative bg-gray-100">
                      <img src={cs.image_url} alt={cs.image_alt || cs.title} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      {cs.sector && (
                        <span className="absolute bottom-3 left-4 text-xs font-bold px-2.5 py-1 rounded"
                          style={{ background: GOLD, color: NAVY }}>
                          {cs.sector}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold mb-1 leading-snug" style={{ color: NAVY }}>{cs.title}</h3>
                    {cs.client_name && <p className="text-sm font-semibold mb-4" style={{ color: GOLD }}>{cs.client_name}</p>}

                    <div className="space-y-3 flex-1">
                      {cs.challenge && (
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">The Challenge</div>
                          <p className="text-gray-700 text-sm leading-relaxed">{cs.challenge}</p>
                        </div>
                      )}
                      {cs.approach && (
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Our Approach</div>
                          <p className="text-gray-700 text-sm leading-relaxed">{cs.approach}</p>
                        </div>
                      )}
                      {cs.outcome && (
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">Outcome</div>
                          <p className="text-gray-700 text-sm leading-relaxed">{cs.outcome}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-14 sm:py-20 bg-gray-50 border-t border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <Briefcase size={36} className="mx-auto mb-4" style={{ color: GOLD }} />
          <h2 className="text-2xl sm:text-3xl font-bold mb-4" style={{ color: NAVY }}>
            Work with Our Team
          </h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Interested in partnering with Enka Prime or engaging our consulting team? We'd welcome a conversation.
          </p>
          <button onClick={() => onNavigate('contact')} className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white hover:scale-105 transition-all"
            style={{ background: NAVY }}>
            Get In Touch
          </button>
        </div>
      </section>
    </div>
  );
}
