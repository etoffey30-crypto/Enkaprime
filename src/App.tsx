import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Menu, X, Phone, Mail, MapPin,
  CheckCircle, ChevronDown, Database, Tag, ShieldCheck, GraduationCap, ShieldAlert, Briefcase,
  Facebook, Linkedin, MessageCircle
} from 'lucide-react';
import { supabase } from './lib/supabase';
import {
  SITE_DEFAULT_SETTINGS,
  DEFAULT_SERVICES_LIST,
  CmsService,
  fetchSiteSettingsFromSupabase,
  fetchServicesFromSupabase,
  parseServicesMeta,
  mergeServiceWithMeta,
  sortCmsServices,
} from './lib/cms';
import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Training from './pages/Training';
import About from './pages/About';
import Admin from './pages/Admin';
import Blogs from './pages/Blogs';
import BlogPost from './pages/BlogPost';
import Team from './pages/Team';

const NAV_LINKS = [
  { label: 'Home', href: 'home' },
  { label: 'About Us', href: 'about' },
  { label: 'Services', href: 'services', hasDropdown: true },
  { label: 'Upcoming Training', href: 'upcoming-training' },
  { label: 'Blogs', href: 'blogs' },
  { label: 'Contact Us', href: 'contact' },
];

const SERVICE_ICON_BY_SLUG: Record<string, any> = {
  'system-safety': ShieldAlert,
  iso: ShieldCheck,
  training: GraduationCap,
  records: Database,
  asset: Tag,
};

function getServiceNavTarget(slug: string): string {
  if (slug === 'training') return 'training';
  return `service-${slug}`;
}

function renderSplitGoldTitle(fullTitle: string) {
  const words = fullTitle.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return fullTitle;
  const splitAt = words.length >= 4 ? words.length - 2 : words.length - 1;
  return (
    <>
      {words.slice(0, splitAt).join(' ')}{' '}
      <span style={{ color: GOLD }}>{words.slice(splitAt).join(' ')}</span>
    </>
  );
}

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

function getPageFromPath(): string {
  // Prefer clean pathname; only use hash as fallback for legacy hash URLs
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').trim();
  if (path) return path;
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  return hash || 'home';
}

interface ContactPageProps {
  dbSettings: Record<string, string>;
  submitted: boolean;
  formData: { name: string; email: string; organization: string; message: string };
  nameRef: React.RefObject<HTMLInputElement>;
  emailRef: React.RefObject<HTMLInputElement>;
  orgRef: React.RefObject<HTMLInputElement>;
  messageRef: React.RefObject<HTMLTextAreaElement>;
  onSubmit: (e: React.FormEvent) => void;
}

function ContactPage({
  dbSettings,
  submitted,
  formData,
  nameRef,
  emailRef,
  orgRef,
  messageRef,
  onSubmit,
}: ContactPageProps) {
  return (
    <div className="min-h-screen bg-white font-sans pt-20">
      <section className="relative py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={dbSettings.contact_hero_image || SITE_DEFAULT_SETTINGS.contact_hero_image}
            alt="Professionals in consultation meeting"
            className="w-full h-full object-cover object-[center_20%]"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY}D9, ${NAVY}B8)` }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg max-w-4xl leading-tight">
            {renderSplitGoldTitle(dbSettings.contact_page_title || SITE_DEFAULT_SETTINGS.contact_page_title)}
          </h1>
          <p className="text-blue-100 text-base sm:text-xl max-w-3xl drop-shadow-md leading-relaxed">
            {dbSettings.contact_page_subtitle || SITE_DEFAULT_SETTINGS.contact_page_subtitle}
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-6"
                style={{ background: `${GOLD}22`, color: GOLD }}>
                Get In Touch
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6" style={{ color: NAVY }}>
                We're Here<br />to Help
              </h2>
              <p className="text-gray-600 mb-10 leading-relaxed">
                Contact our consulting and advisory team to discuss system safety, human factors, management systems, training &amp; capacity building, records digitalisation or asset register development for your organisation.
              </p>

              <div className="space-y-4">
                {[
                  { icon: Mail, label: 'Email Us', value: dbSettings.contact_email || 'info@enkaprime.com', href: `mailto:${dbSettings.contact_email || 'info@enkaprime.com'}` },
                  { icon: Phone, label: 'Call Us', value: dbSettings.contact_phone || '+233 20 076 9146', href: `tel:${(dbSettings.contact_phone || '+233200769146').replace(/[^+\d]/g, '')}` },
                  { icon: MapPin, label: 'Service Area', value: dbSettings.contact_location || 'In-House — Nationwide Delivery (Ghana & West Africa)', href: undefined },
                ].map(({ icon: Icon, label, value, href }) => {
                  const Wrapper: any = href ? 'a' : 'div';
                  return (
                    <Wrapper
                      key={label}
                      {...(href ? { href } : {})}
                      className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors group break-words"
                    >
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${NAVY}08` }}>
                        <Icon size={20} style={{ color: NAVY }} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs text-gray-500 font-medium mb-0.5">{label}</div>
                        <div className={`font-semibold text-[15px] ${href ? 'group-hover:underline' : ''}`} style={{ color: NAVY }}>{value}</div>
                      </div>
                    </Wrapper>
                  );
                })}
              </div>
            </div>

            <div className="relative z-10">
              {submitted ? (
                <div className="h-full min-h-80 flex flex-col items-center justify-center text-center p-10 rounded-2xl"
                  style={{ background: `${NAVY}05`, border: `1px solid ${GOLD}35` }}>
                  <CheckCircle size={48} style={{ color: GOLD }} className="mb-4" />
                  <h3 className="text-2xl font-bold mb-2" style={{ color: NAVY }}>Message Received</h3>
                  <p className="text-gray-500">Thank you for reaching out. Our team will be in touch with you shortly.</p>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5">
                  {[
                    { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Your full name', autoComplete: 'name' },
                    { name: 'email', label: 'Email Address', type: 'email', placeholder: 'your@email.com', autoComplete: 'email' },
                    { name: 'organization', label: 'Organisation', type: 'text', placeholder: 'Your organisation name', autoComplete: 'organization' },
                  ].map(field => {
                    const id = `contact-${field.name}`;
                    return (
                      <div key={field.name}>
                        <label htmlFor={id} className="block text-sm font-semibold mb-2" style={{ color: NAVY }}>
                          {field.label}
                        </label>
                        <input
                          id={id}
                          ref={field.name === 'name' ? nameRef : field.name === 'email' ? emailRef : orgRef}
                          name={field.name}
                          type={field.type}
                          required
                          autoComplete={field.autoComplete}
                          placeholder={field.placeholder}
                          defaultValue={formData[field.name as keyof typeof formData]}
                          onKeyDown={e => e.stopPropagation()}
                          onKeyUp={e => e.stopPropagation()}
                          onInput={e => e.stopPropagation()}
                          onMouseDown={e => e.stopPropagation()}
                          onTouchStart={e => e.stopPropagation()}
                          onFocus={e => e.stopPropagation()}
                          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 text-gray-800 bg-gray-50 placeholder-gray-400 transition-all"
                        />
                      </div>
                    );
                  })}
                  <div>
                    <label htmlFor="contact-message" className="block text-sm font-semibold mb-2" style={{ color: NAVY }}>
                      Training Interest / Message
                    </label>
                    <textarea
                      id="contact-message"
                      ref={messageRef}
                      name="message"
                      rows={4}
                      required
                      autoComplete="off"
                      placeholder="Which programmes are you interested in? Any specific requirements?"
                      defaultValue={formData.message}
                      onKeyDown={e => e.stopPropagation()}
                      onKeyUp={e => e.stopPropagation()}
                      onInput={e => e.stopPropagation()}
                      onMouseDown={e => e.stopPropagation()}
                      onTouchStart={e => e.stopPropagation()}
                      onFocus={e => e.stopPropagation()}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-100 text-gray-800 bg-gray-50 placeholder-gray-400 resize-none transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-4 font-bold text-base rounded-xl transition-all duration-200 hover:scale-[1.02] hover:shadow-lg text-white"
                    style={{ background: NAVY }}
                  >
                    Send Enquiry
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(getPageFromPath);
  const [menuOpen, setMenuOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', organization: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [peopleSubOpen, setPeopleSubOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const aboutDropdownRef = useRef<HTMLDivElement>(null);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  // Listen for both hash and popstate navigation
  useEffect(() => {
    const onNav = () => setCurrentPage(getPageFromPath());
    window.addEventListener('hashchange', onNav);
    window.addEventListener('popstate', onNav);
    return () => {
      window.removeEventListener('hashchange', onNav);
      window.removeEventListener('popstate', onNav);
    };
  }, []);

  // Database-driven data (Word-doc defaults -> local fallback -> Supabase live DB)
  const [dbSettings, setDbSettings] = useState<Record<string, string>>(() => ({ ...SITE_DEFAULT_SETTINGS }));
  const [dbServices, setDbServices] = useState<CmsService[]>(() => DEFAULT_SERVICES_LIST);

  const bannerConfig = (() => {
    const defaults = {
      is_active: true,
      link_text: 'Click here',
      text: 'to download the 2026 Enka Prime Training Calendar',
      cta_link: '',
      file_data: '',
      file_name: '',
    };
    try {
      const raw = dbSettings.download_banner;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed) return { ...defaults, ...parsed };
      }
    } catch { /* use defaults */ }
    return defaults;
  })();

  const showBanner = Boolean(bannerConfig.is_active) && !announcementDismissed;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--announcement-height', showBanner ? '44px' : '0px');
  }, [showBanner]);

  const loadPublicData = useCallback(async () => {
    // 1. Hydrate from local cache only if there are pending offline admin edits
    const hasUnsyncedSettings = localStorage.getItem('enka_settings_dirty') === 'true';
    const localMap: Record<string, string> = {};
    try {
      const rawMap = localStorage.getItem('local_settings_map');
      if (rawMap) {
        Object.assign(localMap, JSON.parse(rawMap));
      } else {
        const rawArr = localStorage.getItem('local_settings');
        if (rawArr) {
          JSON.parse(rawArr).forEach((s: any) => { if (s?.key) localMap[s.key] = s.value; });
        }
      }
    } catch { /* ignore */ }

    let mergedSettings: Record<string, string> = {
      ...SITE_DEFAULT_SETTINGS,
      ...(hasUnsyncedSettings ? localMap : {}),
    };

    // 2. Always fetch live site_settings from Supabase as the authoritative source
    const { settings: remoteSettings } = await fetchSiteSettingsFromSupabase();
    if (remoteSettings && Object.keys(remoteSettings).length > 0 && !hasUnsyncedSettings) {
      mergedSettings = { ...SITE_DEFAULT_SETTINGS, ...remoteSettings };
    }
    setDbSettings(mergedSettings);

    // 3. Load services with group & strategic role metadata (live Supabase first)
    const metaMap = parseServicesMeta(mergedSettings.services_meta);
    const hasUnsyncedServices = localStorage.getItem('enka_services_dirty') === 'true';

    let loadedServices: CmsService[] | null = null;
    if (!hasUnsyncedServices) {
      const { services: remoteServices } = await fetchServicesFromSupabase(true, metaMap);
      if (remoteServices && remoteServices.length > 0) {
        loadedServices = remoteServices;
      }
    }
    if (!loadedServices && hasUnsyncedServices) {
      try {
        const localSvcRaw = localStorage.getItem('local_services');
        if (localSvcRaw) {
          const parsed = JSON.parse(localSvcRaw);
          const active = parsed
            .filter((s: any) => s.is_active !== false)
            .map((s: any) => mergeServiceWithMeta(s, metaMap));
          if (active.length > 0) loadedServices = sortCmsServices(active);
        }
      } catch { /* ignore */ }
    }
    setDbServices(loadedServices && loadedServices.length > 0 ? loadedServices : DEFAULT_SERVICES_LIST);
  }, []);

  useEffect(() => {
    loadPublicData();
    const onCmsUpdated = () => { loadPublicData(); };
    window.addEventListener('enka-cms-updated', onCmsUpdated);
    return () => window.removeEventListener('enka-cms-updated', onCmsUpdated);
  }, [loadPublicData]);

  // One-time migration: push any localStorage visitors & contacts into Supabase
  useEffect(() => {
    const MIGRATED_KEY = 'enka_ls_migrated_v1';
    if (localStorage.getItem(MIGRATED_KEY)) return;

    const migrateData = async () => {
      try {
        // Migrate visitors
        const localVisitors: any[] = JSON.parse(localStorage.getItem('local_visitors') || '[]');
        if (localVisitors.length > 0) {
          const rows = localVisitors.map((v: any) => ({
            page:       v.page || '#home',
            user_agent: v.ua || '',
            referrer:   '',
            visited_at: v.time || new Date().toISOString(),
          }));
          // Insert in batches of 100
          for (let i = 0; i < rows.length; i += 100) {
            await supabase.from('page_visits').insert(rows.slice(i, i + 100));
          }
        }

        // Migrate contact submissions
        const localContacts: any[] = JSON.parse(localStorage.getItem('local_contacts') || '[]');
        if (localContacts.length > 0) {
          const rows = localContacts.map((c: any) => ({
            name:         c.name || '',
            email:        c.email || '',
            phone:        c.phone || '',
            organization: c.organization || '',
            message:      c.message || '',
            source_page:  'contact',
            created_at:   c.time || new Date().toISOString(),
          }));
          await supabase.from('contact_submissions').insert(rows);
        }

        localStorage.setItem(MIGRATED_KEY, 'true');
        console.log(`Migrated ${localVisitors.length} visits and ${localContacts.length} contacts to Supabase.`);
      } catch (e) {
        // Silently fail — will retry next load
        console.warn('Migration to Supabase failed, will retry next load:', e);
      }
    };

    migrateData();
  }, []);

  // Close both nav dropdowns on any outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(target)) {
        setServicesDropdownOpen(false);
      }
      if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(target)) {
        setAboutDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Global delegated handler: when clicking any element with .fly-trigger,
  // animate all .fly-target elements within the same section with a fly-in effect.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const trigger = target.closest('.fly-trigger');
      // Avoid triggering animations when interacting with form controls
      if (!trigger) return;
      const clickedControl = target.closest('input,textarea,select,button') as HTMLElement | null;
      if (clickedControl) return;
      if ((target as HTMLElement).isContentEditable) return;
      const scope = (trigger.closest('section') as HTMLElement) || document.documentElement;
      const nodes = Array.from(scope.querySelectorAll<HTMLElement>('.fly-target'));
      const active = document.activeElement as HTMLElement | null;
      nodes.forEach((el, i) => {
        // reset to allow re-trigger
        el.classList.remove('fly-in');
        void el.offsetWidth; // force reflow
        setTimeout(() => el.classList.add('fly-in'), i * 80);
        // cleanup after animation
        setTimeout(() => el.classList.remove('fly-in'), 1000 + i * 80);
      });
      // if a form control had focus before the animation, restore it after animations finish
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
        setTimeout(() => {
          try { active.focus(); } catch (e) { /* ignore */ }
        }, 1000 + nodes.length * 80 + 10);
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  // Dynamic Design System Variable & Font Injection
  useEffect(() => {
    try {
      const ds = dbSettings.design_system ? JSON.parse(dbSettings.design_system) : {};

      const primary = ds.primary_color || '#0F2044';
      const secondary = ds.secondary_color || '#C9A84C';
      const accent = ds.accent_color || '#F3F4F6';
      const baseFontSize = ds.base_font_size || '16px';
      const fontFamily = ds.font_family || 'Inter';
      const spacingDensity = ds.spacing_density || 'comfortable';
      const buttonPreset = ds.button_preset || 'rounded';

      // Map spacing density to multiplier
      let spacingMultiplier = '1';
      if (spacingDensity === 'compact') spacingMultiplier = '0.75';
      if (spacingDensity === 'loose') spacingMultiplier = '1.25';

      // Map button preset to border-radius
      let borderRadius = '4px';
      if (buttonPreset === 'pill') borderRadius = '9999px';
      if (buttonPreset === 'square') borderRadius = '0px';
      if (buttonPreset === 'rounded-lg') borderRadius = '12px';

      const root = document.documentElement;
      root.style.setProperty('--primary-color', primary);
      root.style.setProperty('--secondary-color', secondary);
      root.style.setProperty('--accent-color', accent);
      root.style.setProperty('--base-font-size', baseFontSize);
      root.style.setProperty('--font-family', `'${fontFamily}', sans-serif`);
      root.style.setProperty('--spacing-multiplier', spacingMultiplier);
      root.style.setProperty('--button-border-radius', borderRadius);

      // Inject Google Font
      const fontId = 'dynamic-google-font';
      let linkElement = document.getElementById(fontId) as HTMLLinkElement;
      if (!linkElement) {
        linkElement = document.createElement('link');
        linkElement.id = fontId;
        linkElement.rel = 'stylesheet';
        document.head.appendChild(linkElement);
      }
      linkElement.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, '+')}:wght@300;400;500;600;700;800&display=swap`;

    } catch (e) {
      console.error('Error applying dynamic design tokens:', e);
    }
  }, [dbSettings]);

  // Dynamic Navigation menu
  const getNavLinks = useCallback(() => {
    return NAV_LINKS;
  }, []);

  const navLinks = getNavLinks();

  // Parse dynamic footer config with authoritative Word doc defaults
  const getFooterConfig = useCallback(() => {
    const currentYear = new Date().getFullYear();
    const defaults = {
      description:
        dbSettings.footer_description ||
        SITE_DEFAULT_SETTINGS.footer_description,
      contact_email: dbSettings.contact_email || 'info@enkaprime.com',
      contact_phone: dbSettings.contact_phone || '+233 20 076 9146',
      contact_website: dbSettings.contact_website || 'www.enkaprime.com',
      linkedin_url: dbSettings.linkedin_url || 'https://www.linkedin.com/company/112230912/',
      copyright_text: `© ${currentYear} Enka Prime Consulting Ltd. All rights reserved.`,
      tagline:
        dbSettings.footer_tagline ||
        dbSettings.about_tagline ||
        'Building systems today for resilient organisations tomorrow.',
    };
    try {
      if (dbSettings.footer_config) {
        const parsed = JSON.parse(dbSettings.footer_config);
        return {
          ...defaults,
          ...parsed,
          copyright_text: `© ${currentYear} Enka Prime Consulting Ltd. All rights reserved.`,
        };
      }
    } catch {
      // ignore
    }
    return defaults;
  }, [dbSettings]);

  const footerConfig = getFooterConfig();
  const footerDescription =
    footerConfig.description || SITE_DEFAULT_SETTINGS.footer_description;
  const socialLinks = [
    {
      label: 'LinkedIn',
      href: dbSettings.linkedin_url || 'https://www.linkedin.com/company/112230912/',
      icon: Linkedin,
      className: 'bg-[#0A66C2] hover:bg-[#084f98]',
    },
    {
      label: 'Facebook',
      href: dbSettings.facebook_url || 'https://web.facebook.com/profile.php?id=61583772788947',
      icon: Facebook,
      className: 'bg-[#1877F2] hover:bg-[#0f66d8]',
    },
    {
      label: 'WhatsApp',
      href: dbSettings.whatsapp_url || 'https://wa.me/233200769146',
      icon: MessageCircle,
      className: 'bg-[#25D366] hover:bg-[#1fb557]',
    },
  ];

  const handleNavClick = (link: { label: string; href: string; link_type?: string }) => {
    if (link.href === 'upcoming-training') {
      navigate('training');
      setTimeout(() => {
        const el = document.getElementById('training-catalogue');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 300);
    } else if (link.link_type === 'external') {
      window.open(link.href, '_blank');
    } else if (link.link_type === 'section') {
      navigate('home');
      setTimeout(() => {
        const targetId = link.href.replace('#', '');
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    } else {
      navigate(link.href);
    }
  };

  // Update Open Graph / Twitter meta tags at runtime using DB-driven settings
  useEffect(() => {
    if (currentPage.startsWith('blogs/')) return;
    try {
      const logo = dbSettings.header_logo || dbSettings.site_logo || dbSettings.site_logo || dbSettings.hero_image || '';
      const title = dbSettings.site_title || 'Enka Prime Consulting Ltd | Business Advisory, Records Digitalisation & Corporate Training';
      const desc = dbSettings.site_tagline || dbSettings.hero_description || 'Enka Prime Consulting Ltd is a Ghana-based consulting firm providing business advisory, records digitalisation, asset tagging, corporate training, ISO management systems implementation, and operational excellence solutions that help organisations improve performance, strengthen compliance, and enhance operational efficiency.';

      const setMeta = (key: string, value: string, isProperty = false) => {
        if (!value) return;
        const selector = isProperty ? `meta[property="${key}"]` : `meta[name="${key}"]`;
        let el = document.head.querySelector(selector) as HTMLMetaElement | null;
        if (!el) {
          el = document.createElement('meta');
          if (isProperty) el.setAttribute('property', key);
          else el.setAttribute('name', key);
          document.head.appendChild(el);
        }
        el.setAttribute('content', value);
      };

      // Titles / descriptions
      document.title = title;
      setMeta('og:title', title, true);
      setMeta('og:description', desc, true);
      setMeta('twitter:title', title);
      setMeta('twitter:description', desc);

      // Images (prefer logo over hero banner)
      if (logo) {
        setMeta('og:image', logo, true);
        setMeta('twitter:image', logo);
      }
    } catch (e) {
      console.error('Error updating social meta tags:', e);
    }
  }, [dbSettings, currentPage]);



  useEffect(() => {
    setMenuOpen(false);
    setAboutDropdownOpen(false);
    window.scrollTo(0, 0);
  }, [currentPage]);

  useEffect(() => {
    document.body.classList.toggle('mobile-menu-open', menuOpen);
    return () => document.body.classList.remove('mobile-menu-open');
  }, [menuOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: nameRef.current?.value || '',
      email: emailRef.current?.value || '',
      organization: orgRef.current?.value || '',
      message: messageRef.current?.value || '',
    };

    setSubmitted(true);
    // Save to localStorage for admin tracking
    try {
      const lead = { id: Math.random().toString(36).slice(2), time: new Date().toISOString(), ...payload };
      const existing = JSON.parse(localStorage.getItem('local_contacts') || '[]');
      localStorage.setItem('local_contacts', JSON.stringify([...existing, lead]));
    } catch (e) { /* ignore */ }
    // Also save to Supabase
    try {
      await supabase.from('contact_submissions').insert({
        name: payload.name, email: payload.email,
        organization: payload.organization, message: payload.message,
        source_page: 'contact',
      });
    } catch (e) { /* ignore — localStorage already saved */ }
    try {
      const res = await fetch('https://formspree.io/f/maqznnrw', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        // show a brief failure then reset submitted state
        console.error('Formspree error', res.statusText);
        setTimeout(() => setSubmitted(false), 2000);
        return;
      }

      // Success — clear fields
      if (nameRef.current) nameRef.current.value = '';
      if (emailRef.current) emailRef.current.value = '';
      if (orgRef.current) orgRef.current.value = '';
      if (messageRef.current) messageRef.current.value = '';

      // Optionally you can notify the team or log here. Formspree will forward to the configured email (ernest@enkaprime.com).
      setTimeout(() => setSubmitted(false), 2500);
    } catch (err) {
      console.error('Network error sending contact form', err);
      setTimeout(() => setSubmitted(false), 2000);
    }
  };

  // Refs for uncontrolled inputs
  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const orgRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);



  const navigate = (page: string, prefilledMessage?: string) => {
    if (prefilledMessage) {
      setFormData(prev => ({ ...prev, message: prefilledMessage }));
      if (messageRef.current) {
        messageRef.current.value = prefilledMessage;
      }
    }
    // Use clean URL routing with pushState — 404.html handles refreshes
    const url = page === 'home' ? '/' : `/${page}`;
    window.history.pushState(null, '', url);
    setCurrentPage(page);

    // Update page title and canonical for SEO (BlogPost manages its own article metadata)
    if (!page.startsWith('blogs/')) {
      const titles: Record<string, string> = {
        home: 'Enka Prime Consulting Ltd | System Safety, Human Factors & Management Systems',
        about: 'About Enka Prime Consulting Ltd | Systems Thinking & P.R.I.M.E. Approach™',
        services: 'Our Practice Areas & Services | Enka Prime Consulting Ltd',
        'service-system-safety': 'System Safety & Human Factors | Enka Prime Consulting Ltd',
        'service-iso': 'Management Systems & Operational Assurance | Enka Prime Consulting Ltd',
        'service-management-systems': 'Management Systems & Operational Assurance | Enka Prime Consulting Ltd',
        'service-records': 'Records Digitalisation & Document Management | Enka Prime Consulting Ltd',
        'service-asset': 'Asset Tagging & Asset Register Development | Enka Prime Consulting Ltd',
        training: 'Training & Capacity Building | Corporate Programmes | Enka Prime',
        'upcoming-training': 'Training & Capacity Building | Corporate Programmes | Enka Prime',
        programmes: 'Training & Capacity Building | Corporate Programmes | Enka Prime',
        blogs: 'Corporate Insights & Blogs | Enka Prime Consulting',
        contact: 'Contact Us | Enka Prime Consulting Ltd',
        team: 'Our People & Partners | Enka Prime Consulting Ltd',
      };
      document.title = titles[page] || titles.home;
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', `https://enkaprime.com${url}`);
    }

    // Track page visit in localStorage and Supabase
    try {
      const visit = { id: Math.random().toString(36).slice(2), time: new Date().toISOString(), page: url, ua: navigator.userAgent.slice(0, 80) };
      const visits = JSON.parse(localStorage.getItem('local_visitors') || '[]');
      localStorage.setItem('local_visitors', JSON.stringify([...visits, visit].slice(-500)));
      supabase.from('page_visits').insert({ page: url, user_agent: navigator.userAgent.slice(0, 200), referrer: document.referrer.slice(0, 200) }).then(() => {}, () => {});
    } catch (e) { /* ignore */ }
    if (page !== 'admin') loadPublicData();
  };

  // Admin pages have their own layout
  if (currentPage === 'admin' || currentPage === 'cms') {
    return <Admin onNavigate={navigate} />;
  }

  const renderPage = () => {
    if (currentPage.startsWith('blogs/')) {
      const slug = currentPage.slice('blogs/'.length);
      if (slug) {
        return <BlogPost slug={slug} onNavigate={navigate} />;
      }
    }
    if (currentPage === 'service-management-systems') {
      return <ServiceDetail serviceKey="iso" services={dbServices} onNavigate={navigate} />;
    }
    if (currentPage.startsWith('service-')) {
      const serviceSlug = currentPage.slice('service-'.length);
      if (serviceSlug) {
        return <ServiceDetail serviceKey={serviceSlug} services={dbServices} onNavigate={navigate} />;
      }
    }
    switch (currentPage) {
      case 'home':
        return <Home onNavigate={navigate} settings={dbSettings} servicesList={dbServices} />;
      case 'services':
        return <Services onNavigate={navigate} servicesList={dbServices} />;
      case 'training':
      case 'upcoming-training':
      case 'programmes':
        return <Training onNavigate={navigate} />;
      case 'blogs':
        return <Blogs onNavigate={navigate} />;
      case 'about':
        return <About onNavigate={navigate} settings={dbSettings} />;
      case 'team':
        return <Team onNavigate={navigate} settings={dbSettings} />;
      case 'contact':
        return (
          <ContactPage
            dbSettings={dbSettings}
            submitted={submitted}
            formData={formData}
            nameRef={nameRef}
            emailRef={emailRef}
            orgRef={orgRef}
            messageRef={messageRef}
            onSubmit={handleSubmit}
          />
        );
      default:
        return <Home onNavigate={navigate} settings={dbSettings} servicesList={dbServices} />;
    }
  };

  const principalNavServices = dbServices.filter((s) => s.service_group === 'principal');
  const supportingNavServices = dbServices.filter((s) => s.service_group !== 'principal');

  // Build People & Partners sub-items from active section flags
  const peopleSubItems = (() => {
    const items: { label: string; desc: string }[] = [];
    if (dbSettings.section_founder_active === 'true')
      items.push({ label: 'Founder Profile', desc: 'Founding leadership' });
    if (dbSettings.section_board_active === 'true')
      items.push({ label: 'Board of Directors', desc: 'Governance & strategy' });
    if (dbSettings.section_consultants_active === 'true')
      items.push({ label: 'Associate Consultants', desc: 'Local & international specialists' });
    if (dbSettings.section_partners_active === 'true')
      items.push({ label: 'Strategic Partners', desc: 'Our collaboration network' });
    if (dbSettings.section_clients_active === 'true')
      items.push({ label: 'Clients & Testimonials', desc: 'What our clients say' });
    if (dbSettings.section_case_studies_active === 'true')
      items.push({ label: 'Projects & Case Studies', desc: 'Selected engagements' });
    return items;
  })();
  // Show About dropdown when at least one People & Partners section is active
  const hasPeopleSection = peopleSubItems.length > 0;
  const hasAboutDropdown = hasPeopleSection;

  const NavBar = () => (
    <nav 
      className="fixed left-0 right-0 z-40 bg-white/95 shadow-sm py-1 font-custom transition-all duration-300 backdrop-blur-md"
      style={{ top: showBanner ? '44px' : '0px' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
        <button onClick={() => handleNavClick({ label: 'Home', href: 'home', link_type: 'page' })} className="flex items-center gap-3">
          <img src={dbSettings.header_logo || "/biglogo.png"} alt="Enka Prime Consulting Ltd" className="corporate-logo h-12 sm:h-14 lg:h-16 w-auto object-contain" />
        </button>

        <div className="hidden lg:flex items-center gap-8">
          {navLinks.map((link: any) => {
            // ── Services dropdown (existing) ─────────────────────────────────
            if (link.hasDropdown || link.href === 'services') {
              return (
                <div
                  key={link.href}
                  className="relative"
                  ref={dropdownRef}
                  onMouseEnter={() => { setServicesDropdownOpen(true); setAboutDropdownOpen(false); }}
                  onMouseLeave={() => setServicesDropdownOpen(false)}
                >
                  <button
                    onClick={() => { navigate('services'); setServicesDropdownOpen(false); }}
                    className="flex items-center gap-1 text-[15px] font-semibold tracking-wide text-gray-800 hover:text-[#9A7420] transition-colors duration-200 py-2"
                  >
                    {link.label}
                    <ChevronDown size={14} className={`transition-transform duration-200 ${servicesDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Grouped Services Dropdown */}
                  {servicesDropdownOpen && (
                    <div
                      className="absolute top-full left-0 mt-1 w-80 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-fade-in"
                      style={{ boxShadow: '0 10px 25px rgba(15,32,68,0.10)' }}
                    >
                      {principalNavServices.length > 0 && (
                        <>
                          <div className="px-4 py-1 text-[10px] font-extrabold tracking-widest uppercase text-custom-secondary">
                            Principal Consulting Practices
                          </div>
                          {principalNavServices.map((svc) => {
                            const Icon = SERVICE_ICON_BY_SLUG[svc.slug] || ShieldCheck;
                            return (
                              <button
                                key={svc.slug}
                                onClick={() => { navigate(getServiceNavTarget(svc.slug)); setServicesDropdownOpen(false); }}
                                className="w-full flex items-start gap-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-custom-secondary transition-colors group"
                              >
                                <Icon size={15} className="mt-0.5 flex-shrink-0 text-custom-secondary" />
                                <div>
                                  <div className="font-semibold leading-snug">{svc.title}</div>
                                  {svc.strategic_role && <div className="text-[11px] text-gray-400">{svc.strategic_role}</div>}
                                </div>
                              </button>
                            );
                          })}
                          <div className="border-t border-gray-100 my-1.5" />
                        </>
                      )}
                      {supportingNavServices.length > 0 && (
                        <>
                          <div className="px-4 py-1 text-[10px] font-extrabold tracking-widest uppercase text-gray-400">
                            Capacity &amp; Supporting Services
                          </div>
                          {supportingNavServices.map((svc) => {
                            const Icon = SERVICE_ICON_BY_SLUG[svc.slug] || Briefcase;
                            return (
                              <button
                                key={svc.slug}
                                onClick={() => { navigate(getServiceNavTarget(svc.slug)); setServicesDropdownOpen(false); }}
                                className="w-full flex items-start gap-3 px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-custom-secondary transition-colors group"
                              >
                                <Icon size={15} className="mt-0.5 flex-shrink-0 text-gray-400 group-hover:text-custom-secondary transition-colors" />
                                <span className="font-semibold leading-snug">{svc.title}</span>
                              </button>
                            );
                          })}
                          <div className="border-t border-gray-100 my-1.5" />
                        </>
                      )}
                      <button
                        onClick={() => { navigate('services'); setServicesDropdownOpen(false); }}
                        className="w-full px-4 py-2 text-left text-xs font-bold text-custom-primary hover:bg-gray-50 hover:text-custom-secondary transition-colors"
                      >
                        View All 5 Practice Areas →
                      </button>
                    </div>
                  )}
                </div>
              );
            }

            // ── About Us dropdown (dynamic — appears when sections are ON) ───
            if (link.href === 'about') {
              if (!hasAboutDropdown) {
                // Plain link when no People & Partners sections are active
                return (
                  <button
                    key={link.href}
                    onClick={() => navigate('about')}
                    className="text-[15px] font-semibold tracking-wide text-gray-800 hover:text-[#9A7420] transition-colors duration-200"
                  >
                    {link.label}
                  </button>
                );
              }
              return (
                <div
                  key={link.href}
                  className="relative"
                  ref={aboutDropdownRef}
                  onMouseEnter={() => { setAboutDropdownOpen(true); setServicesDropdownOpen(false); }}
                  onMouseLeave={() => { setAboutDropdownOpen(false); setPeopleSubOpen(false); }}
                >
                  <button
                    onClick={() => { navigate('about'); setAboutDropdownOpen(false); setPeopleSubOpen(false); }}
                    className="flex items-center gap-1 text-[15px] font-semibold tracking-wide text-gray-800 hover:text-[#9A7420] transition-colors duration-200 py-2"
                  >
                    {link.label}
                    <ChevronDown size={14} className={`transition-transform duration-200 ${aboutDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {aboutDropdownOpen && (
                    <div
                      className="absolute top-full left-0 mt-1 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-fade-in"
                      style={{ boxShadow: '0 10px 25px rgba(15,32,68,0.10)' }}
                    >
                      {/* About Enka Prime */}
                      <button
                        onClick={() => { navigate('about'); setAboutDropdownOpen(false); setPeopleSubOpen(false); }}
                        className="w-full flex flex-col px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-custom-secondary transition-colors border-b border-gray-100 mb-1"
                      >
                        <span className="font-semibold leading-snug">About Enka Prime</span>
                        <span className="text-[11px] text-gray-400 mt-0.5">Our story, mission &amp; values</span>
                      </button>

                      {/* People & Partners — flyout trigger */}
                      <div
                        className="relative"
                        onMouseEnter={() => setPeopleSubOpen(true)}
                        onMouseLeave={() => setPeopleSubOpen(false)}
                      >
                        <button
                          onClick={() => { navigate('team'); setAboutDropdownOpen(false); setPeopleSubOpen(false); }}
                          className="w-full flex items-center justify-between px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-custom-secondary transition-colors"
                        >
                          <div>
                            <span className="font-semibold leading-snug block">People &amp; Partners</span>
                            <span className="text-[11px] text-gray-400">Our team &amp; network</span>
                          </div>
                          <ChevronDown size={13} className="-rotate-90 text-gray-400 flex-shrink-0 ml-2" />
                        </button>

                        {/* Sub-dropdown flyout */}
                        {peopleSubOpen && (
                          <div
                            className="absolute top-0 left-full ml-1 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-fade-in"
                            style={{ boxShadow: '0 10px 25px rgba(15,32,68,0.10)' }}
                          >
                            {peopleSubItems.map((sub) => (
                              <button
                                key={sub.label}
                                onClick={() => { navigate('team'); setAboutDropdownOpen(false); setPeopleSubOpen(false); }}
                                className="w-full flex flex-col px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 hover:text-custom-secondary transition-colors"
                              >
                                <span className="font-semibold leading-snug">{sub.label}</span>
                                <span className="text-[11px] text-gray-400 mt-0.5">{sub.desc}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            // ── All other plain links ────────────────────────────────────────
            return (
              <button
                key={link.href}
                onClick={() => handleNavClick(link)}
                className="text-[15px] font-semibold tracking-wide text-gray-800 hover:text-[#9A7420] transition-colors duration-200"
              >
                {link.label}
              </button>
            );
          })}
        </div>

        <button
          className="lg:hidden p-2 rounded text-gray-800 hover:bg-gray-100 transition-colors"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div 
          className="lg:hidden fixed left-0 right-0 overflow-y-auto bg-white shadow-2xl border-t border-gray-100 px-4 py-4 animate-fade-in-down"
          style={{ 
            top: showBanner ? '109px' : '65px',
            maxHeight: showBanner ? 'calc(100dvh - 109px)' : 'calc(100dvh - 65px)'
          }}
        >
          {/* Services section expanded in mobile */}
          <div className="py-2 border-b border-gray-100">
            <div className="text-[10px] font-extrabold tracking-widest uppercase text-custom-secondary mb-2">Principal Consulting Practices</div>
            {principalNavServices.map((svc) => {
              const Icon = SERVICE_ICON_BY_SLUG[svc.slug] || ShieldCheck;
              return (
                <button
                  key={svc.slug}
                  onClick={() => { navigate(getServiceNavTarget(svc.slug)); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-gray-700 hover:bg-gray-50 hover:text-yellow-600 transition-colors text-left"
                >
                  <Icon size={15} className="text-custom-secondary flex-shrink-0" />
                  <div>
                    <div className="text-sm font-semibold">{svc.title}</div>
                    {svc.strategic_role && <div className="text-[11px] text-gray-400">{svc.strategic_role}</div>}
                  </div>
                </button>
              );
            })}
            <div className="text-[10px] font-extrabold tracking-widest uppercase text-gray-400 mt-3 mb-2">Capacity &amp; Supporting Services</div>
            {supportingNavServices.map((svc) => {
              const Icon = SERVICE_ICON_BY_SLUG[svc.slug] || Briefcase;
              return (
                <button
                  key={svc.slug}
                  onClick={() => { navigate(getServiceNavTarget(svc.slug)); setMenuOpen(false); }}
                  className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-gray-700 hover:bg-gray-50 hover:text-yellow-600 transition-colors text-left"
                >
                  <Icon size={15} className="text-gray-400 flex-shrink-0" />
                  <div>
                    <div className="text-sm font-semibold">{svc.title}</div>
                    {svc.strategic_role && <div className="text-[11px] text-gray-400">{svc.strategic_role}</div>}
                  </div>
                </button>
              );
            })}
          </div>
          {navLinks.filter((l: any) => !l.hasDropdown && l.href !== 'services').map((link: any) => {
            // About Us in mobile — show People & Partners group when sections are active
            if (link.href === 'about' && hasAboutDropdown) {
              return (
                <div key={link.href} className="border-b border-gray-100">
                  <button
                    onClick={() => { navigate('about'); setMenuOpen(false); }}
                    className="block w-full text-left px-3 py-3.5 text-gray-800 font-semibold hover:text-custom-secondary transition-colors"
                  >
                    {link.label}
                  </button>
                  {/* People & Partners heading */}
                  <div className="px-3 pb-1">
                    <button
                      onClick={() => { navigate('team'); setMenuOpen(false); }}
                      className="block w-full text-left px-3 py-2.5 text-gray-700 font-semibold text-sm bg-gray-50 rounded-lg hover:text-custom-secondary transition-colors mb-1"
                    >
                      People &amp; Partners
                    </button>
                    {/* Sub-items indented */}
                    {peopleSubItems.map((item) => (
                      <button
                        key={item.label}
                        onClick={() => { navigate('team'); setMenuOpen(false); }}
                        className="flex flex-col w-full text-left pl-7 pr-3 py-2 text-gray-600 hover:text-custom-secondary hover:bg-gray-50 transition-colors rounded-lg"
                      >
                        <span className="text-sm font-semibold">{item.label}</span>
                        <span className="text-[11px] text-gray-400">{item.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <button
                key={link.href}
                onClick={() => handleNavClick(link)}
                className="block w-full text-left px-3 py-3.5 text-gray-800 font-semibold border-b border-gray-100 hover:text-custom-secondary transition-colors"
              >
                {link.label}
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );

  const SocialRail = () => (
    <div className="fixed right-3 bottom-6 z-20 hidden lg:flex flex-col gap-2.5 sm:right-4">
      {socialLinks.map(({ label, href, icon: Icon, className }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className={`flex h-10 w-10 items-center justify-center rounded-full text-white shadow-md ring-1 ring-white/25 transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 ${className}`}
        >
          <Icon size={18} strokeWidth={2.1} />
        </a>
      ))}
    </div>
  );

  // Announcement bar component — style: dark gradient, "Click here" in gold, rest in white
  const AnnouncementBar = () => {
    if (!showBanner) return null;

    const href = bannerConfig.file_data || bannerConfig.cta_link || null;
    const fileName = bannerConfig.file_name || 'enkaprime-brochure';
    const linkText = bannerConfig.link_text || 'Click here';
    const restText = bannerConfig.text || 'to download the 2026 Enka Prime Training Calendar';

    return (
      <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 shadow-md animate-fade-in"
        style={{ height: '44px', background: 'linear-gradient(90deg, #0a1628 0%, #0F2044 60%, #1a3a6b 100%)' }}>
        <div className="flex-1 flex items-center justify-center gap-1.5 text-xs sm:text-sm min-w-0 truncate">
          {href ? (
            <>
              <a href={href}
                download={bannerConfig.file_data ? fileName : undefined}
                target={bannerConfig.file_data ? undefined : '_blank'}
                rel="noopener noreferrer"
                className="font-bold underline underline-offset-2 hover:opacity-80 transition-opacity flex-shrink-0"
                style={{ color: '#C9A84C' }}>
                {linkText}
              </a>
              <span className="text-white font-medium truncate">{restText}</span>
            </>
          ) : (
            <>
              <span className="font-bold underline-offset-2 flex-shrink-0" style={{ color: '#C9A84C' }}>{linkText}</span>
              <span className="text-white font-medium truncate">{restText}</span>
            </>
          )}
        </div>
        <button onClick={() => setAnnouncementDismissed(true)}
          className="p-1 rounded-full hover:bg-white/10 transition-colors flex-shrink-0 text-white/60 hover:text-white ml-3"
          aria-label="Dismiss">
          <X size={15} />
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      <AnnouncementBar />
      <NavBar />
      <SocialRail />
      <div 
        style={{ paddingTop: showBanner ? '44px' : '0px' }} 
        className="transition-all duration-300 flex flex-col min-h-screen"
      >
        <div className="flex-1">
          {renderPage()}
        </div>

      {/* Footer */}
      <footer className="bg-custom-primary pt-14 pb-8 border-t border-white/10 font-custom text-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-10 pb-10 border-b border-white/10">
            <div className="md:col-span-2">
              <img src={dbSettings.footer_logo || "/white-enka-prime-logo.png"} alt="Enka Prime Consulting Ltd" className="corporate-logo h-16 w-auto mb-4 object-contain" />
              <p className="text-gray-200 text-[15px] leading-relaxed mt-4 max-w-md">
                {footerDescription}
              </p>
              <div className="flex items-center gap-3 mt-5">
                {socialLinks.map(({ label, href, icon: Icon, className }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform hover:scale-105 ${className}`}
                  >
                    <Icon size={17} />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-xs tracking-widest uppercase text-custom-secondary">Quick Links</h4>
              <div className="space-y-2.5">
                {navLinks.map(link => (
                  <button
                    key={link.href}
                    onClick={() => handleNavClick(link)}
                    className="block text-gray-200 text-[15px] hover:text-white transition-colors text-left"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-bold mb-4 text-xs tracking-widest uppercase text-custom-secondary">Contact</h4>
              <div className="space-y-3 text-[15px]">
                <div className="flex items-center gap-2.5 text-gray-200">
                  <Mail size={16} className="text-custom-secondary flex-shrink-0" />
                  <a href={`mailto:${footerConfig.contact_email}`} className="hover:text-white transition-colors">
                    {footerConfig.contact_email}
                  </a>
                </div>
                <div className="flex items-center gap-2.5 text-gray-200">
                  <Phone size={16} className="text-custom-secondary flex-shrink-0" />
                  <a href={`tel:${(footerConfig.contact_phone || '+233200769146').replace(/[^+\d]/g, '')}`} className="hover:text-white transition-colors">
                    {footerConfig.contact_phone}
                  </a>
                </div>
                <div className="flex items-center gap-2.5 text-gray-200">
                  <MapPin size={16} className="text-custom-secondary flex-shrink-0" />
                  <a
                    href={`https://${(footerConfig.contact_website || 'www.enkaprime.com').replace(/^https?:\/\//, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    {footerConfig.contact_website || 'www.enkaprime.com'}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-gray-300 text-sm">
              {footerConfig.copyright_text}
            </p>
            <p className="text-[15px] font-semibold italic text-custom-secondary text-center md:text-right">
              {footerConfig.tagline}
            </p>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
