import { CheckCircle, Award, Target, Users, ChevronLeft, ArrowRight, Compass, Layers, Eye } from 'lucide-react';
import {
  DEFAULT_PRIME_CORE_VALUES,
  DEFAULT_PRIME_SYSTEMS_APPROACH,
  SITE_DEFAULT_SETTINGS,
  parsePrimeItems,
} from '../lib/cms';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

interface AboutProps {
  onNavigate: (page: string) => void;
  settings: Record<string, string>;
}

function isSectionEnabled(settings: Record<string, string>): boolean {
  return ['section_founder_active', 'section_board_active', 'section_consultants_active',
          'section_partners_active', 'section_clients_active', 'section_case_studies_active']
    .some((k) => settings[k] === 'true');
}

export default function About({ onNavigate, settings }: AboutProps) {
  const pageTitle = settings.about_page_title || SITE_DEFAULT_SETTINGS.about_page_title;
  const pageSubtitle = settings.about_page_subtitle || SITE_DEFAULT_SETTINGS.about_page_subtitle;
  const storyHeading = settings.about_story_heading || SITE_DEFAULT_SETTINGS.about_story_heading;
  const storyParagraphs = (settings.about_story_description || SITE_DEFAULT_SETTINGS.about_story_description)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const extendedParagraphs = (settings.about_story_extended || SITE_DEFAULT_SETTINGS.about_story_extended)
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  const tagline = settings.about_tagline || SITE_DEFAULT_SETTINGS.about_tagline;
  const mission = settings.about_mission || SITE_DEFAULT_SETTINGS.about_mission;
  const vision = settings.about_vision || SITE_DEFAULT_SETTINGS.about_vision;

  const primeValues = parsePrimeItems(settings.prime_core_values, DEFAULT_PRIME_CORE_VALUES);
  const primeApproach = parsePrimeItems(settings.prime_systems_approach, DEFAULT_PRIME_SYSTEMS_APPROACH);
  const hasTeamSection = isSectionEnabled(settings);

  return (
    <div className="min-h-screen bg-white font-sans pt-20 overflow-hidden">
      {/* Hero Header */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={settings.about_hero_image || SITE_DEFAULT_SETTINGS.about_hero_image}
            alt="Multidisciplinary industrial operations professionals"
            className="w-full h-full object-cover object-[center_18%]"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY}DF, ${NAVY}B8)` }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-lg backdrop-blur-sm text-white font-semibold hover:bg-white/10 transition-colors animate-fade-in-down"
            style={{ background: 'rgba(255,255,255,0.1)' }}
          >
            <ChevronLeft size={18} /> Back to Home
          </button>
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg animate-fade-in-up max-w-4xl leading-tight">
            {pageTitle.includes('Enka Prime') ? (
              <>
                {pageTitle.split('Enka Prime')[0]}
                <span style={{ color: GOLD }}>Enka Prime{pageTitle.split('Enka Prime')[1]}</span>
              </>
            ) : (
              pageTitle
            )}
          </h1>
          <p className="text-blue-100 text-lg sm:text-xl max-w-3xl drop-shadow-md animate-fade-in-up">
            {pageSubtitle}
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-14 sm:py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start mb-16 sm:mb-20">
            <div className="animate-fade-in-left">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
                style={{ background: `${GOLD}22`, color: GOLD }}>
                Our Story
              </div>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight" style={{ color: NAVY }}>
                {storyHeading}
              </h2>
              <div className="space-y-4 mb-5">
                {storyParagraphs.map((p, idx) => (
                  <p key={idx} className="text-gray-700 leading-relaxed text-base sm:text-lg">
                    {p}
                  </p>
                ))}
              </div>
              <div className="space-y-4 mb-6">
                {extendedParagraphs.map((p, idx) => (
                  <p key={idx} className="text-gray-600 leading-relaxed text-sm sm:text-base">
                    {p}
                  </p>
                ))}
              </div>
              <div className="inline-block px-4 py-2.5 rounded-xl border text-sm font-bold italic"
                style={{ background: `${GOLD}14`, borderColor: `${GOLD}45`, color: NAVY }}>
                “{tagline}”
              </div>
            </div>

            <div className="animate-fade-in-right lg:sticky lg:top-28 space-y-5">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl group">
                <img
                  src={settings.about_image || SITE_DEFAULT_SETTINGS.about_image}
                  alt={settings.about_image_alt || SITE_DEFAULT_SETTINGS.about_image_alt}
                  className="w-full h-72 sm:h-[420px] object-cover object-[center_20%] transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/50 to-transparent" />
                <div className="absolute inset-0 border-2 rounded-2xl pointer-events-none" style={{ borderColor: `${GOLD}40` }} />
              </div>

              <div className="p-5 rounded-2xl border border-gray-100 bg-gray-50">
                <div className="text-xs font-extrabold uppercase tracking-wider mb-1.5" style={{ color: GOLD }}>
                  Focus Sectors
                </div>
                <p className="text-sm font-semibold" style={{ color: NAVY }}>
                  Aviation · Mining · Oil &amp; Gas · Maritime · Safety-Critical &amp; Regulated Organisations
                </p>
              </div>
            </div>
          </div>

          {/* Mission & Vision */}
          <div className="grid md:grid-cols-2 gap-6 sm:gap-10">
            {[
              {
                title: 'Our Mission',
                icon: Target,
                content: mission,
                footnote: tagline,
              },
              {
                title: 'Our Vision',
                icon: Eye,
                content: vision,
                footnote: 'Ghana & West African Regional Excellence',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 sm:p-10 rounded-xl sm:rounded-2xl border-2 transition-all duration-500 hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between"
                  style={{
                    background: `${NAVY}03`,
                    borderColor: `${GOLD}45`,
                    animation: `slideInUp 0.6s ease-out ${idx * 100}ms both`,
                  }}
                >
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${GOLD}22` }}>
                        <Icon size={24} style={{ color: GOLD }} />
                      </div>
                      <h3 className="text-2xl font-bold" style={{ color: NAVY }}>{item.title}</h3>
                    </div>
                    <p className="text-gray-700 leading-relaxed mb-5 text-base">{item.content}</p>
                  </div>
                  <div className="text-sm italic font-semibold" style={{ color: GOLD }}>
                    {item.footnote}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Our P.R.I.M.E. Systems Approach™ */}
      <section className="py-14 sm:py-24 bg-gray-50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
              style={{ background: `${GOLD}22`, color: GOLD }}>
              <Layers size={13} /> Enka Prime&apos;s SHELL-Informed Consulting Approach
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3" style={{ color: NAVY }}>
              Our <span style={{ color: GOLD }}>P.R.I.M.E. Systems Approach™</span>
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
              Combining systems thinking, practical implementation, targeted capacity development and qualified specialist collaboration.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {primeApproach.map((step, idx) => (
              <div
                key={`${step.letter}-${step.title}-${idx}`}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-2xl shadow-sm"
                    style={{ background: NAVY, color: GOLD }}
                  >
                    {step.letter}
                  </span>
                  <span className="text-xs font-bold text-gray-300">0{idx + 1}</span>
                </div>
                <h3 className="text-lg font-extrabold mb-2" style={{ color: NAVY }}>
                  {step.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed flex-1">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our PRIME Core Values */}
      <section className="py-14 sm:py-24 relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #152d5e 100%)` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
              style={{ background: `${GOLD}28`, color: GOLD }}>
              <Compass size={13} /> Operating Principles
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 text-white">
              Our <span style={{ color: GOLD }}>PRIME Core Values</span>
            </h2>
            <p className="text-blue-100 max-w-2xl mx-auto text-sm sm:text-base">
              Five core values anchoring every advisory engagement, investigation support, management system build and capacity programme.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {primeValues.map((val, idx) => (
              <div
                key={`${val.letter}-${val.title}-${idx}`}
                className="rounded-2xl p-6 bg-white/10 backdrop-blur-sm border border-white/15 hover:bg-white/15 transition-all duration-300 flex flex-col"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center font-black text-2xl mb-4 shadow"
                  style={{ background: GOLD, color: NAVY }}
                >
                  {val.letter}
                </div>
                <h3 className="text-lg font-extrabold text-white mb-2">{val.title}</h3>
                <p className="text-xs sm:text-sm text-blue-100/85 leading-relaxed flex-1">
                  {val.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-14 sm:py-24 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{ color: NAVY }}>
              Why Organisations Choose <span style={{ color: GOLD }}>Enka Prime</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {[
              { icon: CheckCircle, title: 'Systems-Focused Approach', desc: 'Addressing organisational conditions, workflows and human performance together.' },
              { icon: Award, title: 'Specialist Collaboration', desc: 'Technical leads and sector permissions verified before safety-critical work proceeds.' },
              { icon: Target, title: 'Operational Resilience', desc: 'Connecting ISO compliance, assurance controls and learning from operations.' },
              { icon: Users, title: 'Tailored Capability Building', desc: 'Customised in-house programmes embedded within your organisation’s reality.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-gray-50 p-6 sm:p-7 rounded-xl sm:rounded-2xl border border-gray-100 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: `${GOLD}22` }}>
                  <Icon size={24} style={{ color: GOLD }} />
                </div>
                <h4 className="font-bold text-lg mb-2" style={{ color: NAVY }}>{title}</h4>
                <p className="text-gray-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team link — only shown when at least one people section is enabled */}
      {hasTeamSection && (
        <section className="py-10 sm:py-14 bg-gray-50 border-t border-gray-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
              style={{ background: `${GOLD}22`, color: GOLD }}>
              Our People
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold mb-4" style={{ color: NAVY }}>
              Meet Our Founder, Board & Associate Consultants
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed max-w-2xl mx-auto">
              The professionals and organisations that strengthen our consulting practice.
            </p>
            <button onClick={() => onNavigate('team')}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-white hover:scale-105 transition-all"
              style={{ background: NAVY }}>
              View Our People &amp; Partners <ArrowRight size={18} />
            </button>
          </div>
        </section>
      )}

      {/* Contact CTA */}
      <section className="py-14 sm:py-20 relative overflow-hidden">        <div className="absolute inset-0">
          <img
            src={settings.about_cta_image || 'https://images.pexels.com/photos/3532554/pexels-photo-3532554.jpeg'}
            alt="Partnership"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY}F0, ${NAVY}CC)` }} />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10 animate-fade-in">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 drop-shadow-lg">
            Building Systems Today for <span style={{ color: GOLD }}>Resilient Organisations Tomorrow</span>
          </h2>
          <p className="text-blue-100 text-lg mb-10 drop-shadow-md">
            Speak with our consulting team to explore system safety, management systems assurance, or customised capacity development.
          </p>
          <button
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center justify-center gap-2 px-8 sm:px-10 py-4 font-bold text-base sm:text-lg rounded tracking-wide transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:-translate-y-1 w-full sm:w-auto"
            style={{ background: GOLD, color: NAVY }}
          >
            Get In Touch <ArrowRight size={20} />
          </button>
        </div>
      </section>
    </div>
  );
}
