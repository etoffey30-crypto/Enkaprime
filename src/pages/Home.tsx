import { useEffect, useState } from 'react';
import {
  ArrowRight, ChevronRight, Zap, Award, Shield, ShieldAlert,
  TrendingUp, Monitor, BookOpen, CheckCircle, Building,
  Briefcase, Landmark, HardHat, Database, Users2, Tag, GraduationCap, Info
} from 'lucide-react';
import {
  CmsService,
  DEFAULT_PRIME_CORE_VALUES,
  DEFAULT_PRIME_SYSTEMS_APPROACH,
  DEFAULT_SERVICES_LIST,
  SITE_DEFAULT_SETTINGS,
  parsePrimeItems,
  sortCmsServices,
} from '../lib/cms';

interface HomeProps {
  onNavigate: (page: string) => void;
  settings: Record<string, string>;
  servicesList?: CmsService[];
}

// Industries served data
const INDUSTRIES = [
  { icon: HardHat, title: 'Aviation, Mining, Oil & Gas & Maritime', desc: 'System safety, human factors, hazard controls, operational assurance and resilience in safety-critical sectors.', image: 'https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg' },
  { icon: Briefcase, title: 'SMEs & Growing Enterprises', desc: 'Practical management systems, records governance, asset control and people-capability support for structured growth.', image: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg' },
  { icon: Landmark, title: 'Financial & Professional Services', desc: 'Governance, documentation, ISO operational controls and audit readiness for regulated environments.', image: 'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg' },
  { icon: Users2, title: 'Public Sector & NGOs', desc: 'Transparent institutional systems, compliant digital records and workforce capacity-building for public value.', image: 'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg' },
  { icon: Building, title: 'Manufacturing & Operations', desc: 'Reliable workflows, safety culture, asset lifecycle controls and ISO management system conformance.', image: 'https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg' },
  { icon: Database, title: 'Technology & Telecommunications', desc: 'Information security governance, digital records architecture, service continuity and high-performance teams.', image: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg' },
];

const DEFAULT_HERO_SLIDES = [
  '/company1.jpg',
  'https://images.pexels.com/photos/3182812/pexels-photo-3182812.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=1600',
  'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1600',
];

export default function Home({ onNavigate, settings, servicesList }: HomeProps) {
  const [visibleStats, setVisibleStats] = useState<boolean>(false);
  const [activeSlide, setActiveSlide] = useState(0);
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

  const primeValues = parsePrimeItems(settings.prime_core_values, DEFAULT_PRIME_CORE_VALUES);
  const primeApproach = parsePrimeItems(settings.prime_systems_approach, DEFAULT_PRIME_SYSTEMS_APPROACH);

  const [particles] = useState(() =>
    Array.from({ length: 25 }, (_, i) => ({
      id: i,
      size: Math.random() * 4 + 2,
      left: Math.random() * 100,
      top: Math.random() * 100,
      delay: Math.random() * 6,
      duration: Math.random() * 8 + 6,
      opacity: Math.random() * 0.4 + 0.15,
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setWordIndex((prev) => (prev + 1) % phrases.length);
        setIsTransitioning(false);
      }, 400);
    }, 3500);
    return () => clearInterval(interval);
  }, [phrases.length]);

  useEffect(() => {
    if (HERO_SLIDES.length <= 1) return;
    const t = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(t);
  }, [HERO_SLIDES.length]);

  const safeActiveSlide = HERO_SLIDES.length > 0 ? activeSlide % HERO_SLIDES.length : 0;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setVisibleStats(true);
        });
      },
      { threshold: 0.1 }
    );
    const statsEl = document.getElementById('stats-section');
    if (statsEl) observer.observe(statsEl);
    return () => observer.disconnect();
  }, []);

  const services = sortCmsServices(
    servicesList && servicesList.length > 0 ? servicesList : DEFAULT_SERVICES_LIST
  );
  const principalServices = services.filter((s) => s.service_group === 'principal');
  const supportingServices = services.filter((s) => s.service_group !== 'principal');

  const stats = [
    { value: String(services.length || 5), label: 'Practice & Service Areas' },
    { value: '2', label: 'Principal Consulting Practices', small: 'Safety & Operational Assurance' },
    { value: '100%', label: 'Systems-Focused Delivery' },
  ];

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

  const renderHero = () => (
    <section key="hero" id="hero" className="relative min-h-[100svh] flex items-center justify-center overflow-hidden pt-12 lg:pt-16">
      <div className="absolute inset-0">
        {HERO_SLIDES.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${src})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: i === safeActiveSlide ? 1 : 0,
              transition: 'opacity 1s ease-in-out',
              zIndex: i === safeActiveSlide ? 1 : 0,
            }}
          />
        ))}
        <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(15,32,68,0.68) 0%, rgba(15,32,68,0.52) 100%)', zIndex: 2 }} />
        <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 3 }}>
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute rounded-full bg-yellow-400/80 animate-float"
              style={{
                width: `${p.size}px`, height: `${p.size}px`,
                left: `${p.left}%`, top: `${p.top}%`,
                opacity: p.opacity,
                animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
                boxShadow: '0 0 8px rgba(201,168,76,0.6)',
              }}
            />
          ))}
        </div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-yellow-400/10 rounded-full filter blur-3xl animate-float opacity-40" style={{ zIndex: 3 }} />
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-yellow-400/10 rounded-full filter blur-3xl animate-float opacity-40 animate-delay-300" style={{ zIndex: 3 }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-32 flex flex-col justify-center min-h-[100svh] w-full animate-fade-in" style={{ zIndex: 10 }}>
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center justify-center w-full mt-6 lg:mt-0">
          <div className="lg:col-span-10 lg:col-start-2 flex flex-col items-center text-center w-full">
            <div
              className="button-custom inline-flex items-center gap-2 px-4 py-2 text-xs font-bold tracking-widest uppercase mb-6 backdrop-blur-md animate-fade-in-down hover:scale-105 hover:bg-yellow-400/20 transition-all duration-300 self-center border border-custom-secondary/40"
              style={{ background: 'rgba(201,168,76,0.25)', color: 'var(--secondary-color)' }}
            >
              <Zap size={12} className="animate-pulse text-custom-secondary flex-shrink-0" />
              <span>{settings.hero_badge_text || SITE_DEFAULT_SETTINGS.hero_badge_text}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-bold text-white leading-tight mb-4 drop-shadow-lg animate-fade-in-up text-center max-w-4xl">
              {settings.hero_title || SITE_DEFAULT_SETTINGS.hero_title}
            </h1>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 drop-shadow-md animate-fade-in-up flex flex-wrap items-center justify-center gap-2 text-center text-custom-secondary">
              Advancing{' '}
              <span className="relative inline-block min-w-[210px] text-center sm:text-left">
                <span className={`inline-block transition-all duration-400 transform ${isTransitioning ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'}`}>
                  {phrases[wordIndex % phrases.length]}
                </span>
                <span className="absolute bottom-0 left-0 w-full h-[2px] rounded-full bg-gradient-to-r from-yellow-500/20 via-yellow-400 to-yellow-500/20" />
              </span>
            </h2>

            <p className="text-base md:text-lg text-blue-100 max-w-3xl mb-8 leading-relaxed drop-shadow-md animate-fade-in-up text-center">
              {settings.hero_description || SITE_DEFAULT_SETTINGS.hero_description}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up w-full sm:w-auto">
              <button
                onClick={() => onNavigate('services')}
                className="button-custom bg-custom-secondary text-custom-primary group flex items-center justify-center gap-2 px-8 py-4 font-bold text-base tracking-wide transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(201,168,76,0.4)] hover:-translate-y-0.5 w-full sm:w-auto"
              >
                Explore Practice Areas
                <ArrowRight size={18} className="transition-transform duration-300 group-hover:translate-x-1.5" />
              </button>
              <button
                onClick={() => onNavigate('contact')}
                className="button-custom flex items-center justify-center gap-2 px-8 py-4 font-bold text-base tracking-wide border-2 border-white/40 text-white transition-all duration-300 hover:bg-white/10 hover:border-yellow-400/50 backdrop-blur-sm hover:scale-105 hover:-translate-y-0.5 w-full sm:w-auto"
              >
                Contact Us <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        <div id="stats-section" className="mt-10 lg:mt-20 flex flex-wrap justify-center items-center gap-3 sm:gap-5 mx-auto w-full max-w-3xl">
          {stats.map((stat, idx) => (
            <div
              key={stat.label}
              className="group text-center p-4 sm:p-6 rounded-xl sm:rounded-2xl backdrop-blur-sm transition-all duration-500 hover:scale-105"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(201,168,76,0.3)',
                animation: visibleStats ? `slideInUp 0.6s ease-out ${idx * 100}ms both` : 'none',
                minWidth: '160px',
                flex: '1 1 180px',
              }}
            >
              <div className="text-2xl md:text-4xl font-bold mb-1 group-hover:scale-110 transition-transform duration-300 text-custom-secondary">{stat.value}</div>
              <div className="text-xs sm:text-sm text-blue-200 font-medium group-hover:text-white transition-colors duration-300">
                {stat.label}
                {stat.small && <div className="text-[10px] mt-1">{stat.small}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2" style={{ zIndex: 20 }}>
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveSlide(i)}
            aria-label={`Slide ${i + 1}`}
            style={{
              width: i === safeActiveSlide ? '28px' : '8px',
              height: '8px',
              borderRadius: '9999px',
              background: i === safeActiveSlide ? '#C9A84C' : 'rgba(255,255,255,0.5)',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              padding: 0,
            }}
          />
        ))}
      </div>

      <button
        onClick={() => setActiveSlide((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
        aria-label="Previous slide"
        className="hidden sm:flex items-center justify-center"
        style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 20, width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', cursor: 'pointer' }}
      >
        <ChevronRight size={18} style={{ transform: 'rotate(180deg)' }} />
      </button>
      <button
        onClick={() => setActiveSlide((i) => (i + 1) % HERO_SLIDES.length)}
        aria-label="Next slide"
        className="hidden sm:flex items-center justify-center"
        style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', zIndex: 20, width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(0,0,0,0.35)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', cursor: 'pointer' }}
      >
        <ChevronRight size={18} />
      </button>

      <div
        className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2 opacity-50 hover:opacity-100 transition-opacity duration-300 cursor-pointer"
        style={{ zIndex: 20 }}
        onClick={() => document.getElementById('hero')?.nextElementSibling?.scrollIntoView({ behavior: 'smooth' })}
      >
        <div className="w-6 h-10 border-2 border-white/60 rounded-full flex justify-center p-1">
          <div className="w-1 h-2 bg-custom-secondary rounded-full animate-bounce" />
        </div>
        <span className="text-white text-[9px] font-bold tracking-widest uppercase">Scroll Down</span>
      </div>
    </section>
  );

  const renderCTA = () => (
    <section key="cta" className="py-14 sm:py-20 relative overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={settings.cta_image || SITE_DEFAULT_SETTINGS.cta_image}
          alt="Practice Areas"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'rgba(15,32,68,0.88)' }} />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10 animate-fade-in">
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
          {settings.cta_title || SITE_DEFAULT_SETTINGS.cta_title}<br />
          <span className="text-custom-secondary">{settings.cta_discipline_highlight || SITE_DEFAULT_SETTINGS.cta_discipline_highlight}</span>
        </h2>
        <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto drop-shadow-md">
          {settings.cta_description || SITE_DEFAULT_SETTINGS.cta_description}
        </p>
        <button
          onClick={() => onNavigate('services')}
          className="button-custom bg-custom-secondary text-custom-primary inline-flex items-center justify-center gap-2 px-8 sm:px-10 py-4 font-bold text-base sm:text-lg tracking-wide transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:-translate-y-1 w-full sm:w-auto"
        >
          Explore Solutions <ArrowRight size={20} />
        </button>
      </div>
    </section>
  );

  const renderAboutPreview = () => {
    const extParagraphs = (settings.about_extended || SITE_DEFAULT_SETTINGS.about_extended)
      .split(/\n\n+/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <section key="about_preview" className="py-16 sm:py-24 bg-white relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-1/2 pointer-events-none z-0 flex items-center">
          <svg viewBox="0 0 600 800" className="h-full w-full mix-blend-multiply" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <defs>
              <linearGradient id="goldBrush" x1="0%" x2="100%" y1="0%" y2="100%">
                <stop offset="0%" stopColor="#C9A84C" />
                <stop offset="100%" stopColor="#E7C77A" />
              </linearGradient>
              <filter id="softBlur">
                <feGaussianBlur stdDeviation="18" />
              </filter>
            </defs>
            <rect x="0" y="0" width="600" height="800" fill="rgba(201,168,76,0.10)" />
            <g opacity="0.6" filter="url(#softBlur)" stroke="url(#goldBrush)" strokeWidth="260" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M40 120 C140 200 80 420 40 640" />
              <path d="M160 60 C260 190 220 420 160 640" />
              <path d="M320 80 C420 220 380 500 320 720" />
              <path d="M80 40 C220 120 260 260 180 420" />
            </g>
            <rect x="0" y="0" width="600" height="800" fill="transparent" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-16">
          <div>
            <div className="text-center mb-8 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
                style={{ background: 'rgba(201,168,76,0.12)', color: 'var(--secondary-color)' }}>
                About Enka Prime Consulting Ltd
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight text-custom-primary">
                {settings.about_title || SITE_DEFAULT_SETTINGS.about_title}
              </h2>
              <p className="mt-2 text-lg text-custom-secondary font-semibold">
                {settings.about_subtitle || SITE_DEFAULT_SETTINGS.about_subtitle}
              </p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 relative">
                <div className="rounded-3xl overflow-hidden shadow-2xl relative">
                  <img
                    src={settings.about_image || SITE_DEFAULT_SETTINGS.about_image}
                    alt="Enka Prime Consulting team"
                    className="w-full h-[380px] sm:h-[440px] object-cover object-[center_20%] transition-transform duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(135deg, rgba(201,168,76,0.22), rgba(15,32,68,0.12))', mixBlendMode: 'multiply' }} />
                </div>
                <div className="mt-4 flex gap-3">
                  <div className="w-28 h-20 rounded-lg overflow-hidden shadow-md border-4 border-white flex-shrink-0">
                    <img src={settings.team_image || 'https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg'} alt="Team" className="w-full h-full object-cover object-top" />
                  </div>
                  <div className="flex-1 bg-white rounded-lg shadow-md p-4 flex flex-col justify-center">
                    <div className="text-xs uppercase tracking-wider text-gray-400 font-bold">SHELL-Informed Methodology</div>
                    <div className="text-base sm:text-lg font-bold text-custom-secondary">P.R.I.M.E. Systems Approach™</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-100">
                  <p className="text-gray-700 leading-relaxed text-base mb-4">
                    {settings.about_description || SITE_DEFAULT_SETTINGS.about_description}
                  </p>
                  {extParagraphs.map((para, idx) => (
                    <p key={idx} className="text-gray-600 leading-relaxed text-sm sm:text-base mb-4">
                      {para}
                    </p>
                  ))}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
                    {bullets.map((item, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div className="mt-0.5 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center bg-custom-secondary text-white text-xs font-bold">✓</div>
                        <div className="text-sm text-gray-700 font-medium leading-snug">{item}</div>
                      </div>
                    ))}
                  </div>

                  <blockquote className="text-sm italic text-gray-600 border-l-4 border-custom-secondary pl-4 py-2 mb-6 bg-gray-50 rounded-r-lg">
                    {pullQuote}
                  </blockquote>

                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => onNavigate('about')} className="px-6 py-3 rounded-lg bg-custom-secondary text-white font-bold hover:shadow-lg transition-shadow">
                      Learn More About Us
                    </button>
                    <button onClick={() => onNavigate('contact')} className="px-6 py-3 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors">
                      Contact Us
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* P.R.I.M.E. Systems Approach & PRIME Core Values Showcase */}
          <div className="grid lg:grid-cols-2 gap-8 pt-4">
            <div className="rounded-3xl p-6 sm:p-8 border border-gray-100 bg-slate-50 shadow-sm">
              <div className="text-xs font-extrabold uppercase tracking-widest text-custom-secondary mb-2">
                SHELL-Informed Framework
              </div>
              <h3 className="text-2xl font-extrabold text-custom-primary mb-2">
                Our P.R.I.M.E. Systems Approach™
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 mb-5">
                Integrating human factors, risk governance and operational systems into one continuous cycle.
              </p>
              <div className="space-y-3">
                {primeApproach.map((item) => (
                  <div key={`${item.letter}-${item.title}`} className="flex items-start gap-3.5 bg-white p-3.5 rounded-xl border border-gray-100">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-base flex-shrink-0"
                      style={{ background: '#0F2044', color: '#C9A84C' }}
                    >
                      {item.letter}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-custom-primary">{item.title}</div>
                      {item.description && <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl p-6 sm:p-8 text-white shadow-xl" style={{ background: 'linear-gradient(135deg, #0F2044 0%, #173063 100%)' }}>
              <div className="text-xs font-extrabold uppercase tracking-widest text-custom-secondary mb-2">
                What Defines Us
              </div>
              <h3 className="text-2xl font-extrabold text-white mb-2">
                Our PRIME Core Values
              </h3>
              <p className="text-xs sm:text-sm text-blue-100/80 mb-5">
                The principles guiding our consulting practice, specialist collaborations and client delivery.
              </p>
              <div className="space-y-3">
                {primeValues.map((item) => (
                  <div key={`${item.letter}-${item.title}`} className="flex items-start gap-3.5 bg-white/10 backdrop-blur-sm p-3.5 rounded-xl border border-white/10">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center font-black text-base flex-shrink-0"
                      style={{ background: '#C9A84C', color: '#0F2044' }}
                    >
                      {item.letter}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-white">{item.title}</div>
                      {item.description && <p className="text-xs text-blue-100/80 mt-0.5 leading-relaxed">{item.description}</p>}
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
          className={`group relative overflow-hidden rounded-xl sm:rounded-2xl shadow-md transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 border flex flex-col bg-white text-left ${
            featured ? 'border-amber-200/80 hover:border-custom-secondary' : 'border-gray-100 hover:border-custom-secondary/40'
          }`}
        >
          <div className={`relative overflow-hidden bg-gray-200 ${featured ? 'h-56' : 'h-48'}`}>
            <img
              src={service.image_url}
              alt={service.title}
              className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            {service.strategic_role && (
              <div className="absolute top-4 left-4 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md"
                style={{ background: featured ? '#C9A84C' : 'rgba(15,32,68,0.85)', color: featured ? '#0F2044' : '#FFFFFF' }}>
                {service.strategic_role}
              </div>
            )}
            <div className="absolute top-4 right-4 w-11 h-11 rounded-xl flex items-center justify-center bg-white/95 shadow-lg group-hover:bg-custom-secondary transition-colors duration-300">
              <Icon size={20} className="text-custom-primary group-hover:text-white" />
            </div>
          </div>

          <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-custom-primary mb-2.5 transition-colors duration-300 group-hover:text-custom-secondary">
                {service.title}
              </h3>
              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-4">
                {service.short_description}
              </p>
              {service.governance_note && (
                <div className="mb-4 p-2.5 rounded-lg bg-amber-50 border border-amber-200/70 text-[11px] text-amber-900 flex items-start gap-2">
                  <Info size={13} className="mt-0.5 flex-shrink-0 text-amber-600" />
                  <span>{service.governance_note}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => onNavigate(targetPage)}
              className="flex items-center gap-1.5 text-xs font-bold text-custom-secondary mt-2 hover:gap-2.5 transition-all"
            >
              Learn More <ArrowRight size={14} />
            </button>
          </div>
        </div>
      );
    };

    return (
      <section key="services" className="py-14 sm:py-24 bg-gray-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-400/5 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-12">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
              style={{ background: 'rgba(201,168,76,0.12)', color: 'var(--secondary-color)' }}>
              Our 5 Service Practice Areas
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-custom-primary">
              Consulting Practices &amp; <span className="text-custom-secondary">Supporting Services</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto mt-3 text-sm sm:text-base">
              Led by two principal consulting practices and supported by three cross-cutting operational and capacity-building services.
            </p>
          </div>

          {principalServices.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-custom-secondary">01 · Principal Consulting Practices</span>
                  <h3 className="text-xl font-bold text-custom-primary">Core Strategic Advisory</h3>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
                {principalServices.map((svc) => renderCard(svc, true))}
              </div>
            </div>
          )}

          {supportingServices.length > 0 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-gray-500">02 · Capacity Development &amp; Supporting Services</span>
                  <h3 className="text-xl font-bold text-custom-primary">Operational &amp; Capability Solutions</h3>
                </div>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
                {supportingServices.map((svc) => renderCard(svc, false))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderIndustriesBlock = () => (
    <section key="industries" className="py-14 sm:py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
            style={{ background: 'rgba(201,168,76,0.12)', color: 'var(--secondary-color)' }}>
            Sectors We Serve
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-custom-primary">
            Target <span className="text-custom-secondary">Industries</span>
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto mt-3 text-sm">
            Supporting safety-critical, regulated and growing organisations across Ghana and the wider West African region.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon;
            return (
              <div
                key={ind.title}
                className="group overflow-hidden rounded-xl border border-gray-100 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-custom-secondary/40 hover:shadow-xl"
              >
                <div className="relative h-44 overflow-hidden">
                  <img
                    src={ind.image}
                    alt={ind.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-custom-primary/90 via-custom-primary/30 to-transparent" />
                  <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/95 text-custom-primary shadow-lg transition-colors duration-300 group-hover:bg-custom-secondary group-hover:text-white">
                    <Icon size={21} />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="mb-2 text-lg font-bold text-custom-primary transition-colors duration-300 group-hover:text-custom-secondary">
                    {ind.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-gray-600">{ind.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );

  const renderWhyChooseUsBlock = () => (
    <section key="why_choose_us" className="py-14 sm:py-24 bg-gray-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
            style={{ background: 'rgba(201,168,76,0.12)', color: 'var(--secondary-color)' }}>
            The Enka Prime Advantage
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-custom-primary animate-delay-100">
            Why Partner With <span className="text-custom-secondary">Enka Prime?</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-5 sm:gap-6">
          {[
            {
              title: 'SHELL-Informed Systems Thinking',
              desc: 'We analyse people, processes, technology and organisational conditions together rather than isolating errors.',
            },
            {
              title: 'Specialist-Led Governance',
              desc: 'Safety-critical and human factors engagements proceed strictly with qualified technical leads and defined sector permissions.',
            },
            {
              title: 'Integrated Management Systems',
              desc: 'Our ISO implementation, operational assurance and internal audit practices build cohesive resilience across functions.',
            },
            {
              title: 'Practical Supporting Services',
              desc: 'Tailored workforce training, records digitalisation and asset register systems reinforce daily execution.',
            },
            {
              title: 'Professionalism, Integrity & Mastery',
              desc: 'Every engagement reflects our PRIME Core Values — transparent conduct, strict confidentiality and lasting outcomes.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-white p-6 sm:p-7 rounded-xl sm:rounded-2xl shadow-sm hover:shadow-lg border border-gray-100 hover:border-custom-secondary/40 transition-all duration-300 text-left group"
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-custom-secondary/15 text-custom-secondary mb-4 group-hover:scale-110 transition-transform">
                <CheckCircle size={20} />
              </div>
              <h4 className="font-bold text-sm text-custom-primary mb-3 group-hover:text-custom-secondary transition-colors">
                {item.title}
              </h4>
              <p className="text-gray-500 text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-white overflow-hidden font-custom text-gray-800">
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
