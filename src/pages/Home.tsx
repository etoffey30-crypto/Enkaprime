import { useEffect, useState } from 'react';
import {
  ArrowRight, ChevronRight, ChevronLeft, Pause, Play, Award, Shield, ShieldAlert,
  TrendingUp, Monitor, BookOpen, CheckCircle, Building,
  Briefcase, Landmark, HardHat, Database, Users2, Tag, GraduationCap, Info,
  Plane, Flame, Ship
} from 'lucide-react';
import {
  CmsService,
  DEFAULT_PRIME_CORE_VALUES,
  DEFAULT_PRIME_SYSTEMS_APPROACH,
  DEFAULT_SERVICES_LIST,
  SITE_DEFAULT_SETTINGS,
  parsePrimeItems,
  parseHeroStats,
  parseIndustriesList,
  parseWhyPartnerItems,
  sortCmsServices,
} from '../lib/cms';

interface HomeProps {
  onNavigate: (page: string) => void;
  settings: Record<string, string>;
  servicesList?: CmsService[];
}

const INDUSTRY_ICON_MAP: Record<string, any> = {
  Plane,
  HardHat,
  Flame,
  Ship,
  Building,
  Landmark,
  Users2,
  Database,
  Briefcase,
  Shield,
  ShieldAlert,
  Award,
};

const DEFAULT_HERO_SLIDES = [
  '/company1.jpg',
  'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1600',
];

export default function Home({ onNavigate, settings, servicesList }: HomeProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const HERO_SLIDES = (() => {
    try {
      const raw = settings.hero_slides || SITE_DEFAULT_SETTINGS.hero_slides;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed.filter(Boolean);
    } catch { /* ignore */ }
    return DEFAULT_HERO_SLIDES;
  })();

  const bulletsString = settings.about_bullets || SITE_DEFAULT_SETTINGS.about_bullets;
  const bullets = bulletsString.split(',').map((s) => s.trim()).filter(Boolean);
  const pullQuote = settings.about_pull_quote || SITE_DEFAULT_SETTINGS.about_pull_quote;

  const phrasesString = settings.hero_rotator_words || SITE_DEFAULT_SETTINGS.hero_rotator_words;
  const phrases = phrasesString.split(',').map((s) => {
    const trimmed = s.trim();
    return trimmed.endsWith('.') ? trimmed : `${trimmed}.`;
  });

  const stats = parseHeroStats(settings.hero_stats);
  const primeValues = parsePrimeItems(settings.prime_core_values, DEFAULT_PRIME_CORE_VALUES);
  const primeApproach = parsePrimeItems(settings.prime_systems_approach, DEFAULT_PRIME_SYSTEMS_APPROACH);
  const industries = parseIndustriesList(settings.industries_list).filter((i) => i.is_active !== false);
  const whyPartnerItems = parseWhyPartnerItems(settings.why_partner_items);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % phrases.length);
        setIsTransitioning(false);
      }, 350);
    }, 4000);
    return () => clearInterval(interval);
  }, [phrases.length]);

  // 8-second hero carousel interval with accessible pause control
  useEffect(() => {
    if (HERO_SLIDES.length <= 1 || carouselPaused) return;
    const t = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 8000);
    return () => clearInterval(t);
  }, [HERO_SLIDES.length, carouselPaused]);

  const safeActiveSlide = HERO_SLIDES.length > 0 ? activeSlide % HERO_SLIDES.length : 0;

  const services = sortCmsServices(
    servicesList && servicesList.length > 0 ? servicesList : DEFAULT_SERVICES_LIST
  );
  const principalServices = services.filter((s) => s.service_group === 'principal');
  const supportingServices = services.filter((s) => s.service_group !== 'principal');

  const getModules = () => {
    try {
      if (settings.homepage_modules) {
        const modulesData = JSON.parse(settings.homepage_modules);
        if (Array.isArray(modulesData) && modulesData.length > 0) {
          return modulesData;
        }
      }
    } catch { /* ignore */ }
    return [
      { id: 'hero', type: 'hero', is_visible: true },
      { id: 'cta', type: 'cta', is_visible: true },
      { id: 'about_preview', type: 'about_preview', is_visible: true },
      { id: 'services', type: 'services', is_visible: true },
      { id: 'industries', type: 'industries', is_visible: true },
      { id: 'why_choose_us', type: 'why_choose_us', is_visible: true },
    ];
  };

  const modules = getModules();

  // 1. HERO SECTION — refined, clear imagery, no floating particles, 8s carousel + pause
  const renderHero = () => (
    <section
      key="hero"
      id="hero"
      aria-label="Hero showcase"
      className="relative min-h-[92svh] flex items-center justify-center overflow-hidden pt-20 pb-12"
    >
      <div className="absolute inset-0">
        {HERO_SLIDES.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt={`Enka Prime operational environment slide ${i + 1}`}
            className="absolute inset-0 w-full h-full object-cover object-[center_22%] transition-opacity duration-1000"
            style={{
              opacity: i === safeActiveSlide ? 1 : 0,
              zIndex: i === safeActiveSlide ? 1 : 0,
            }}
          />
        ))}
        {/* Clean navy scrim balanced for readability without hiding subjects */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(15,32,68,0.62) 0%, rgba(15,32,68,0.56) 55%, rgba(15,32,68,0.74) 100%)',
            zIndex: 2,
          }}
        />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 lg:px-14 py-12 lg:py-20 flex flex-col items-center text-center w-full">
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-[13px] font-bold tracking-wider uppercase mb-6 border border-[#C9A84C]/50"
          style={{ background: 'rgba(15,32,68,0.65)', color: '#E8CC7A' }}
        >
          {settings.hero_badge_text || SITE_DEFAULT_SETTINGS.hero_badge_text}
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-[52px] xl:text-[56px] font-bold text-white leading-[1.12] tracking-tight mb-4 max-w-4xl">
          {settings.hero_title || SITE_DEFAULT_SETTINGS.hero_title}
        </h1>

        <h2 className="text-xl sm:text-2xl lg:text-[28px] font-semibold mb-6 flex flex-wrap items-center justify-center gap-2 text-[#E8CC7A]">
          Advancing{' '}
          <span className="relative inline-block min-w-[220px] text-center sm:text-left">
            <span className={`inline-block transition-all duration-300 ${isTransitioning ? 'opacity-0 -translate-y-1' : 'opacity-100 translate-y-0'}`}>
              {phrases[wordIndex % phrases.length]}
            </span>
          </span>
        </h2>

        <p className="text-base sm:text-lg lg:text-[18px] text-slate-100 max-w-3xl mb-9 leading-[1.65]">
          {settings.hero_description || SITE_DEFAULT_SETTINGS.hero_description}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
          <button
            onClick={() => onNavigate('services')}
            className="bg-[#C9A84C] text-[#0F2044] hover:bg-[#d6b65c] inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg font-bold text-base tracking-wide transition-colors w-full sm:w-auto"
          >
            Explore Practice Areas
            <ArrowRight size={18} />
          </button>
          <button
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg font-bold text-base tracking-wide border border-white/60 text-white hover:bg-white/10 transition-colors w-full sm:w-auto"
          >
            Contact Us <ChevronRight size={18} />
          </button>
        </div>

        {/* Standardised 3-column Hero Statistic Cards (CMS-editable) */}
        <div
          id="stats-section"
          className="mt-12 lg:mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 w-full max-w-3xl items-stretch"
        >
          {stats.slice(0, 3).map((stat) => (
            <div
              key={`${stat.value}-${stat.label}`}
              className="flex flex-col items-center justify-center text-center px-5 py-6 rounded-xl border border-white/25 bg-[#0F2044]/60 backdrop-blur-sm min-h-[120px]"
            >
              <div className="text-3xl sm:text-4xl font-bold text-[#E8CC7A] leading-none mb-2">
                {stat.value}
              </div>
              <div className="text-sm sm:text-[15px] text-slate-100 font-medium leading-snug">
                {stat.label}
              </div>
              {stat.small && (
                <div className="text-xs text-slate-300 mt-1">{stat.small}</div>
              )}
            </div>
          ))}
        </div>

        {/* Accessible Carousel Controls: Prev / Dots / Pause / Next */}
        {HERO_SLIDES.length > 1 && (
          <div className="mt-8 flex items-center justify-center gap-3" role="group" aria-label="Hero slide controls">
            <button
              type="button"
              onClick={() => setActiveSlide((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              aria-label="Previous slide"
              className="w-9 h-9 rounded-full bg-[#0F2044]/70 hover:bg-[#0F2044] border border-white/30 text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex items-center gap-2 px-1">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveSlide(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === safeActiveSlide ? 'true' : undefined}
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: i === safeActiveSlide ? '28px' : '8px',
                    background: i === safeActiveSlide ? '#C9A84C' : 'rgba(255,255,255,0.55)',
                  }}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setCarouselPaused((p) => !p)}
              aria-label={carouselPaused ? 'Resume slideshow' : 'Pause slideshow'}
              title={carouselPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="w-9 h-9 rounded-full bg-[#0F2044]/70 hover:bg-[#0F2044] border border-white/30 text-white flex items-center justify-center transition-colors"
            >
              {carouselPaused ? <Play size={14} /> : <Pause size={14} />}
            </button>
            <button
              type="button"
              onClick={() => setActiveSlide((i) => (i + 1) % HERO_SLIDES.length)}
              aria-label="Next slide"
              className="w-9 h-9 rounded-full bg-[#0F2044]/70 hover:bg-[#0F2044] border border-white/30 text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </section>
  );

  // 2. CTA BANNER
  const renderCTA = () => (
    <section key="cta" className="py-16 sm:py-20 bg-[#0F2044] text-white">
      <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-white mb-5 leading-tight">
          {settings.cta_title || SITE_DEFAULT_SETTINGS.cta_title}{' '}
          <span className="text-[#E8CC7A]">
            {settings.cta_discipline_highlight || SITE_DEFAULT_SETTINGS.cta_discipline_highlight}
          </span>
        </h2>
        <p className="text-slate-200 text-base sm:text-lg lg:text-[19px] leading-relaxed mb-9 max-w-2xl mx-auto">
          {settings.cta_description || SITE_DEFAULT_SETTINGS.cta_description}
        </p>
        <button
          onClick={() => onNavigate('services')}
          className="bg-[#C9A84C] text-[#0F2044] hover:bg-[#d6b65c] inline-flex items-center justify-center gap-2 px-8 py-4 rounded-lg font-bold text-base transition-colors w-full sm:w-auto"
        >
          Explore Solutions <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );

  // 3. WHO WE ARE + P.R.I.M.E. SYSTEMS APPROACH & CORE VALUES
  const renderAboutPreview = () => {
    const extParagraphs = (settings.about_extended || SITE_DEFAULT_SETTINGS.about_extended)
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <section key="about_preview" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 space-y-16">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-slate-100 text-gold-readable border border-slate-200">
              About Enka Prime Consulting Ltd
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold leading-tight text-[#0F2044]">
              {settings.about_title || SITE_DEFAULT_SETTINGS.about_title}
            </h2>
            <p className="mt-2.5 text-lg sm:text-[19px] text-gold-readable font-semibold">
              {settings.about_subtitle || SITE_DEFAULT_SETTINGS.about_subtitle}
            </p>
          </div>

          {/* Aligned 2-column photo + text panel (no gold wash, no small portrait thumbnail) */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                <img
                  src={settings.about_image || SITE_DEFAULT_SETTINGS.about_image}
                  alt={settings.about_image_alt || SITE_DEFAULT_SETTINGS.about_image_alt}
                  className="w-full h-[320px] sm:h-[380px] object-cover object-[center_20%]"
                />
              </div>
              <div className="bg-slate-50 rounded-xl border border-slate-200 p-5">
                <div className="text-xs uppercase tracking-wider text-slate-500 font-bold mb-1">
                  Enka Prime&apos;s SHELL-Informed Consulting Approach
                </div>
                <div className="text-lg font-bold text-[#0F2044]">
                  P.R.I.M.E. Systems Approach™
                </div>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                  People · Risk · Integration · Management Systems · Evaluation
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-5">
                <p className="text-slate-800 leading-[1.65] text-base sm:text-[17px]">
                  {settings.about_description || SITE_DEFAULT_SETTINGS.about_description}
                </p>
                {extParagraphs.map((para, idx) => (
                  <p key={idx} className="text-slate-700 leading-[1.65] text-base sm:text-[17px]">
                    {para}
                  </p>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {bullets.map((item, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <CheckCircle size={18} className="mt-1 flex-shrink-0 text-gold-readable" />
                      <span className="text-[15px] text-slate-800 font-medium leading-snug">{item}</span>
                    </div>
                  ))}
                </div>

                <blockquote className="text-[15px] sm:text-base italic text-slate-700 border-l-4 border-[#C9A84C] pl-4 py-2.5 bg-slate-50 rounded-r-lg leading-[1.6]">
                  {pullQuote}
                </blockquote>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => onNavigate('about')}
                    className="px-6 py-3 rounded-lg bg-[#0F2044] text-white font-semibold text-[15px] hover:bg-[#1a3161] transition-colors"
                  >
                    Learn More About Us
                  </button>
                  <button
                    onClick={() => onNavigate('contact')}
                    className="px-6 py-3 rounded-lg border border-slate-300 text-slate-800 font-semibold text-[15px] hover:bg-slate-50 transition-colors"
                  >
                    Contact Us
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Visually Distinct P.R.I.M.E. Systems Approach™ & PRIME Core Values */}
          <div className="grid lg:grid-cols-2 gap-8 pt-4 items-stretch">
            <div className="rounded-2xl p-6 sm:p-8 border border-slate-200 bg-slate-50 flex flex-col">
              <div className="text-xs font-bold uppercase tracking-widest text-gold-readable mb-2">
                SHELL-Informed Consulting Approach
              </div>
              <h3 className="text-2xl sm:text-[26px] font-bold text-[#0F2044] mb-2">
                Our P.R.I.M.E. Systems Approach™
              </h3>
              <p className="text-[15px] text-slate-600 mb-6 leading-relaxed">
                Integrating human factors, risk governance and operational systems into one continuous cycle.
              </p>
              <div className="space-y-3 flex-1">
                {primeApproach.map((item) => (
                  <div key={`${item.letter}-${item.title}`} className="flex items-start gap-4 bg-white p-4 rounded-xl border border-slate-200">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg flex-shrink-0 bg-[#0F2044] text-[#E8CC7A]">
                      {item.letter}
                    </div>
                    <div>
                      <div className="font-bold text-[16px] text-[#0F2044]">{item.title}</div>
                      {item.description && <p className="text-[15px] text-slate-600 mt-0.5 leading-relaxed">{item.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl p-6 sm:p-8 bg-[#0F2044] text-white flex flex-col">
              <div className="text-xs font-bold uppercase tracking-widest text-[#E8CC7A] mb-2">
                What Defines Us
              </div>
              <h3 className="text-2xl sm:text-[26px] font-bold text-white mb-2">
                Our PRIME Core Values
              </h3>
              <p className="text-[15px] text-slate-200 mb-6 leading-relaxed">
                The principles guiding our consulting practice, specialist collaborations and client delivery.
              </p>
              <div className="space-y-3 flex-1">
                {primeValues.map((item) => (
                  <div key={`${item.letter}-${item.title}`} className="flex items-start gap-4 bg-white/10 p-4 rounded-xl border border-white/15">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg flex-shrink-0 bg-[#C9A84C] text-[#0F2044]">
                      {item.letter}
                    </div>
                    <div>
                      <div className="font-bold text-[16px] text-white">{item.title}</div>
                      {item.description && <p className="text-[15px] text-slate-200 mt-0.5 leading-relaxed">{item.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  };

  // 4. CONSULTING PRACTICES & SUPPORTING SERVICES
  const renderServicesBlock = () => {
    const iconMap: Record<string, any> = {
      'system-safety': ShieldAlert,
      iso: Shield,
      training: GraduationCap,
      records: Database,
      asset: Tag,
      LMT: Users2,
      CST: Award,
      HSE: Shield,
      AFT: TrendingUp,
      DDT: Monitor,
      GEN: BookOpen,
    };

    const renderCard = (service: CmsService, featured = false) => {
      const Icon = iconMap[service.slug] || BookOpen;
      const targetPage = service.slug === 'training' ? 'training' : `service-${service.slug}`;
      return (
        <div
          key={service.slug}
          className={`group rounded-2xl overflow-hidden bg-white flex flex-col h-full border transition-shadow duration-200 hover:shadow-md ${
            featured ? 'border-[#0F2044]/20 shadow-sm' : 'border-slate-200'
          }`}
        >
          <div className={`relative overflow-hidden bg-slate-100 ${featured ? 'h-56' : 'h-48'}`}>
            <img
              src={service.image_url}
              alt={service.title}
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2044]/60 via-transparent to-transparent" />
            {service.strategic_role && (
              <div
                className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider"
                style={{
                  background: featured ? '#C9A84C' : 'rgba(15,32,68,0.88)',
                  color: featured ? '#0F2044' : '#FFFFFF',
                }}
              >
                {service.strategic_role}
              </div>
            )}
            <div className="absolute top-4 right-4 w-10 h-10 rounded-lg flex items-center justify-center bg-white/95 shadow-sm">
              <Icon size={20} className="text-[#0F2044]" />
            </div>
          </div>

          <div className="p-6 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-[19px] sm:text-xl font-bold text-[#0F2044] mb-3 leading-snug">
                {service.title}
              </h3>
              <p className="text-slate-700 text-[15px] sm:text-base leading-[1.6] mb-4">
                {service.short_description}
              </p>
              {service.governance_note && (
                <div className="mb-5 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 flex items-start gap-2.5 leading-relaxed">
                  <Info size={16} className="mt-0.5 flex-shrink-0 text-slate-500" />
                  <span>{service.governance_note}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => onNavigate(targetPage)}
              className="self-start inline-flex items-center gap-2 text-[15px] font-bold text-[#0F2044] hover:text-gold-readable transition-colors mt-2"
            >
              Learn More <ArrowRight size={16} />
            </button>
          </div>
        </div>
      );
    };

    return (
      <section key="services" className="py-16 sm:py-24 bg-slate-50 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 space-y-12">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-white text-gold-readable border border-slate-200">
              {settings.expertise_section_label || SITE_DEFAULT_SETTINGS.expertise_section_label}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0F2044] leading-tight">
              {settings.expertise_section_heading || SITE_DEFAULT_SETTINGS.expertise_section_heading}
            </h2>
            <p className="text-slate-600 mt-3 text-base sm:text-lg lg:text-[19px] leading-relaxed">
              {settings.expertise_section_description || SITE_DEFAULT_SETTINGS.expertise_section_description}
            </p>
          </div>

          {principalServices.length > 0 && (
            <div className="space-y-5">
              <div className="border-b border-slate-200 pb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-gold-readable">
                  01 · Principal Consulting Practices
                </span>
                <h3 className="text-2xl font-bold text-[#0F2044] mt-1">Core Strategic Advisory</h3>
              </div>
              <div className="grid md:grid-cols-2 gap-6 sm:gap-8 items-stretch">
                {principalServices.map((svc) => renderCard(svc, true))}
              </div>
            </div>
          )}

          {supportingServices.length > 0 && (
            <div className="space-y-5">
              <div className="border-b border-slate-200 pb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-600">
                  02 · Capacity Development &amp; Supporting Services
                </span>
                <h3 className="text-2xl font-bold text-[#0F2044] mt-1">Operational &amp; Capability Solutions</h3>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {supportingServices.map((svc) => renderCard(svc, false))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  };

  // 5. INDUSTRIES & MARKETS — 9 individual cards in clean 3x3 layout (CMS-editable)
  const renderIndustriesBlock = () => (
    <section key="industries" className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <div className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-slate-100 text-gold-readable border border-slate-200">
            {settings.industries_section_label || SITE_DEFAULT_SETTINGS.industries_section_label}
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0F2044] leading-tight">
            {settings.industries_section_heading || SITE_DEFAULT_SETTINGS.industries_section_heading}
          </h2>
          <p className="text-slate-600 mt-3 text-base sm:text-lg lg:text-[19px] leading-relaxed">
            {settings.industries_section_description || SITE_DEFAULT_SETTINGS.industries_section_description}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {industries.map((ind) => {
            const Icon = INDUSTRY_ICON_MAP[ind.icon] || Briefcase;
            return (
              <div
                key={ind.id || ind.title}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white flex flex-col h-full transition-shadow duration-200 hover:shadow-md"
              >
                <div className="relative h-48 overflow-hidden bg-slate-100">
                  <img
                    src={ind.image}
                    alt={ind.image_alt || ind.title}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F2044]/65 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/95 text-[#0F2044] shadow-sm">
                    <Icon size={20} />
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="mb-2.5 text-[19px] font-bold text-[#0F2044] leading-snug">
                    {ind.title}
                  </h3>
                  <p className="text-[15px] sm:text-base leading-[1.6] text-slate-700">
                    {ind.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );

  // 6. WHY PARTNER WITH ENKA PRIME — 5 cards (CMS-editable)
  const renderWhyChooseUsBlock = () => (
    <section key="why_choose_us" className="py-16 sm:py-24 bg-slate-50 border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <div className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 bg-white text-gold-readable border border-slate-200">
            {settings.why_partner_label || SITE_DEFAULT_SETTINGS.why_partner_label}
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[40px] font-bold text-[#0F2044] leading-tight">
            {settings.why_partner_heading || SITE_DEFAULT_SETTINGS.why_partner_heading}
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-5 items-stretch">
          {whyPartnerItems.map((item) => (
            <div
              key={item.id || item.title}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full text-left"
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-slate-100 text-gold-readable mb-4 flex-shrink-0">
                <CheckCircle size={20} />
              </div>
              <h3 className="font-bold text-[18px] text-[#0F2044] mb-3 leading-snug">
                {item.title}
              </h3>
              <p className="text-slate-700 text-[15px] leading-[1.6] flex-1">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-white overflow-x-hidden font-custom text-gray-800">
      {modules.map((mod) => {
        if (!mod.is_visible) return null;
        switch (mod.type) {
          case 'hero':
            return renderHero();
          case 'cta':
            return renderCTA();
          case 'about_preview':
            return renderAboutPreview();
          case 'services':
            return renderServicesBlock();
          case 'industries':
            return renderIndustriesBlock();
          case 'why_choose_us':
            return renderWhyChooseUsBlock();
          default:
            return null;
        }
      })}
    </div>
  );
}
