import { useEffect, useState, useCallback } from 'react';
import { ArrowRight, ChevronLeft, CheckCircle, AlertTriangle, Wrench, TrendingUp, Phone, Mail, Info } from 'lucide-react';
import { CmsService, DEFAULT_SERVICES_LIST, fetchServicesFromSupabase } from '../lib/cms';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

interface ServiceDetailProps {
  serviceKey: string;
  services?: CmsService[];
  onNavigate: (page: string) => void;
}

export default function ServiceDetail({ serviceKey, services, onNavigate }: ServiceDetailProps) {
  const [svc, setSvc] = useState<CmsService | null>(() => {
    const match = (services || DEFAULT_SERVICES_LIST).find((s) => s.slug === serviceKey);
    return match || null;
  });
  const [loading, setLoading] = useState(!svc);

  const loadServiceData = useCallback(async () => {
    const fromProp = (services || []).find((s) => s.slug === serviceKey);
    if (fromProp) {
      setSvc(fromProp);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { services: remoteServices } = await fetchServicesFromSupabase(true);
    const fromRemote = (remoteServices || []).find((s) => s.slug === serviceKey);
    if (fromRemote) {
      setSvc(fromRemote);
      setLoading(false);
      return;
    }

    const fromDefault = DEFAULT_SERVICES_LIST.find((s) => s.slug === serviceKey) || null;
    setSvc(fromDefault);
    setLoading(false);
  }, [serviceKey, services]);

  useEffect(() => {
    loadServiceData();
  }, [loadServiceData]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white" style={{ color: NAVY }}>
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-gray-500 font-custom">Loading service details...</p>
        </div>
      </div>
    );
  }

  if (!svc) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20" style={{ color: NAVY }}>
        <div className="text-center px-6">
          <h2 className="text-2xl font-bold mb-4">Service not found</h2>
          <button onClick={() => onNavigate('services')} className="text-sm font-bold underline">
            ← Back to Services
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans pt-20 overflow-hidden">
      {/* SECTION 1: HERO */}
      <section className="relative py-16 sm:py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={svc.image_url} alt={svc.title} className="w-full h-full object-cover scale-105" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY}F2 0%, ${NAVY}CC 100%)` }} />
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'linear-gradient(rgba(201,168,76,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.3) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <button
            onClick={() => onNavigate('services')}
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-lg text-white font-semibold hover:bg-white/10 transition-colors"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <ChevronLeft size={16} /> All Practice Areas
          </button>

          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase"
              style={{ background: `${GOLD}25`, color: GOLD, border: `1px solid ${GOLD}40` }}>
              {svc.service_group === 'principal' ? 'Principal Consulting Practice' : 'Capacity & Supporting Service'}
            </div>
            {svc.strategic_role && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold text-blue-100"
                style={{ background: 'rgba(255,255,255,0.12)' }}>
                {svc.strategic_role}
              </div>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-5 leading-tight max-w-4xl">
            {svc.title}
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 max-w-3xl italic leading-relaxed">
            {svc.tagline || svc.short_description}
          </p>

          {svc.governance_note && (
            <div className="mt-7 max-w-3xl p-4 rounded-lg bg-white/10 border border-white/25 text-slate-100 text-sm flex items-start gap-3 leading-relaxed">
              <Info size={18} className="mt-0.5 flex-shrink-0 text-slate-200" />
              <span>{svc.governance_note}</span>
            </div>
          )}
        </div>
      </section>

      {/* Overview description if long_description exists */}
      {svc.long_description && (
        <section className="py-10 bg-white border-b border-gray-100">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <p className="text-gray-700 text-base sm:text-lg leading-relaxed">{svc.long_description}</p>
          </div>
        </section>
      )}

      {/* SECTION 2: SERVICE COMPONENTS */}
      {svc.components.length > 0 && (
        <section className="py-14 sm:py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
                  style={{ background: `${GOLD}18`, color: GOLD }}>
                  What We Deliver
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold mb-6" style={{ color: NAVY }}>
                  Scope of <span style={{ color: GOLD }}>Practice</span>
                </h2>
                <p className="text-gray-500 mb-8 leading-relaxed">
                  Our engagement is structured and systems-focused — covering assessment, implementation and measurable organisational learning.
                </p>
                <div className="space-y-3">
                  {svc.components.map((item, i) => (
                    <div
                      key={i}
                      className="fly-target fly-trigger flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-100 hover:border-yellow-300 hover:shadow-sm transition-all duration-200"
                    >
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: `${GOLD}20` }}>
                        <CheckCircle size={14} style={{ color: GOLD }} />
                      </div>
                      <span className="text-gray-700 text-sm leading-relaxed font-medium">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative hidden lg:block">
                <div className="rounded-3xl overflow-hidden h-[500px] shadow-2xl bg-gray-100 relative">
                  <img
                    src={svc.image_url}
                    alt={svc.title}
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 rounded-3xl"
                    style={{ background: `linear-gradient(to top, ${NAVY}99, transparent 50%)` }} />
                </div>
                <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl border border-gray-100 max-w-xs">
                  <div className="text-4xl font-black mb-1" style={{ color: GOLD }}>{svc.components.length}</div>
                  <div className="text-sm font-bold" style={{ color: NAVY }}>Delivery Components</div>
                  <div className="text-xs text-gray-500 mt-1">Structured engagement scope</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: PAIN POINTS */}
      {svc.pain_points.length > 0 && (
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
                style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}>
                <AlertTriangle size={12} /> The Challenge
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-3" style={{ color: NAVY }}>
                What Organisations Are <span className="text-red-600">Addressing</span>
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {svc.pain_points.map((point, i) => (
                <div key={i} className="flex items-start gap-3 p-4 sm:p-5 rounded-xl sm:rounded-2xl border transition-all duration-200 hover:shadow-md"
                  style={{ background: '#fff5f5', borderColor: '#fecaca' }}>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 bg-red-100">
                    <AlertTriangle size={14} className="text-red-500" />
                  </div>
                  <span className="text-gray-700 text-sm leading-relaxed">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: WHAT WE FIX */}
      {svc.solutions.length > 0 && (
        <section className="py-14 sm:py-20" style={{ background: `${NAVY}06` }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
                style={{ background: '#f0fdf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>
                <Wrench size={12} /> Our Approach
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-3" style={{ color: NAVY }}>
                How <span style={{ color: GOLD }}>Enka Prime</span> Intervenes
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
              {svc.solutions.map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-4 sm:p-5 bg-white rounded-xl sm:rounded-2xl border border-green-100 hover:shadow-md hover:border-green-200 transition-all duration-200">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-extrabold"
                    style={{ background: '#dcfce7', color: '#16a34a' }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <span className="text-gray-700 text-sm leading-relaxed pt-1">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 5: BENEFITS */}
      {svc.benefits.length > 0 && (
        <section className="py-14 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4"
                style={{ background: `${GOLD}18`, color: GOLD }}>
                <TrendingUp size={12} /> Tangible Outcomes
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold mb-3" style={{ color: NAVY }}>
                Benefits for Your <span style={{ color: GOLD }}>Organisation</span>
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {svc.benefits.map((benefit, i) => (
                <div key={i} className="p-5 sm:p-6 rounded-xl sm:rounded-2xl border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 bg-gradient-to-br from-white to-gray-50">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center mb-4 font-bold text-xs"
                    style={{ background: NAVY, color: GOLD }}>
                    ✓
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed font-medium">{benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: BOTTOM CTA */}
      <section className="py-14 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1a3a6b 100%)` }} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to Strengthen Your <span style={{ color: GOLD }}>Systems?</span>
          </h2>
          <p className="text-blue-100 text-base sm:text-lg mb-8">
            Let&apos;s discuss scope, technical leadership and practical delivery for {svc.title}.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-base shadow-lg hover:scale-105 transition-transform"
              style={{ background: GOLD, color: NAVY }}
            >
              Request Consultation <ArrowRight size={18} />
            </button>
            <a
              href="tel:+233200769146"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-base text-white border border-white/25 hover:bg-white/10 transition-colors"
            >
              <Phone size={18} /> +233 20 076 9146
            </a>
            <a
              href="mailto:info@enkaprime.com"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold text-base text-white border border-white/25 hover:bg-white/10 transition-colors"
            >
              <Mail size={18} /> info@enkaprime.com
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
