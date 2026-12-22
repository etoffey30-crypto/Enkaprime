import { ArrowRight, ChevronLeft, Database, Tag, ShieldCheck, GraduationCap, ShieldAlert, Info } from 'lucide-react';
import { CmsService, DEFAULT_SERVICES_LIST, sortCmsServices } from '../lib/cms';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

const ICON_MAP: Record<string, any> = {
  'system-safety': ShieldAlert,
  iso: ShieldCheck,
  training: GraduationCap,
  records: Database,
  asset: Tag,
};

interface ServicesProps {
  onNavigate: (page: string) => void;
  servicesList?: CmsService[];
}

export default function Services({ onNavigate, servicesList }: ServicesProps) {
  const services = sortCmsServices(
    servicesList && servicesList.length > 0 ? servicesList : DEFAULT_SERVICES_LIST
  );
  const principalPractices = services.filter((s) => s.service_group === 'principal');
  const supportingServices = services.filter((s) => s.service_group !== 'principal');

  const navigateService = (svc: CmsService) => {
    if (svc.slug === 'training') {
      onNavigate('training');
      return;
    }
    onNavigate(`service-${svc.slug}`);
  };

  const renderCard = (svc: CmsService, idx: number, isPrincipal: boolean) => {
    const Icon = ICON_MAP[svc.slug] || ShieldCheck;
    return (
      <div
        key={svc.slug}
        className={`group relative bg-white rounded-xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 flex flex-col border ${
          isPrincipal ? 'border-amber-200/80' : 'border-gray-100'
        }`}
        style={{ animation: `slideInUp 0.5s ease-out ${idx * 100}ms both` }}
      >
        <div className={`relative overflow-hidden bg-gray-200 flex-shrink-0 ${isPrincipal ? 'h-56 sm:h-64' : 'h-48 sm:h-56'}`}>
          <img
            src={svc.image_url}
            alt={svc.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 transition-all duration-500"
            style={{ background: `linear-gradient(to top, ${NAVY}CC 0%, transparent 60%)` }}
          />
          <div className="absolute top-5 right-5 w-12 h-12 rounded-2xl flex items-center justify-center backdrop-blur-sm"
            style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.25)' }}>
            <Icon size={22} className="text-white" />
          </div>
          <div className="absolute top-5 left-5 flex items-center gap-2 flex-wrap">
            <span className="text-[10px] font-extrabold tracking-widest uppercase px-2.5 py-1 rounded"
              style={{ background: GOLD, color: NAVY }}>
              0{idx + 1}
            </span>
            {svc.strategic_role && (
              <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded backdrop-blur-md"
                style={{ background: 'rgba(15,32,68,0.82)', color: '#FFFFFF' }}>
                {svc.strategic_role}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-8 flex flex-col flex-1">
          <h3 className="text-xl font-extrabold mb-3 leading-snug transition-colors duration-300 group-hover:text-yellow-600"
            style={{ color: NAVY }}>
            {svc.title}
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-5">
            {svc.short_description}
          </p>

          {svc.governance_note && (
            <div className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 flex items-start gap-2 leading-relaxed">
              <Info size={14} className="mt-0.5 flex-shrink-0 text-amber-600" />
              <span>{svc.governance_note}</span>
            </div>
          )}

          <button
            onClick={() => navigateService(svc)}
            className="self-start inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 hover:gap-4 hover:shadow-lg hover:scale-105"
            style={{ background: NAVY, color: 'white' }}
          >
            Learn More <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white font-sans pt-20 overflow-hidden">
      {/* Hero Header */}
      <section className="relative py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg"
            alt="Our Core Practice Areas"
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY}F0 0%, ${NAVY}CC 60%, ${NAVY}99 100%)` }} />
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: 'linear-gradient(rgba(201,168,76,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.3) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-lg text-white font-semibold hover:bg-white/10 transition-colors"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <ChevronLeft size={16} /> Back to Home
          </button>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
            style={{ background: `${GOLD}25`, color: GOLD, border: `1px solid ${GOLD}40` }}>
            Five Integrated Practice &amp; Service Areas
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
            Our Practice <span style={{ color: GOLD }}>Areas</span>
          </h1>
          <p className="text-blue-100 text-lg sm:text-xl max-w-3xl leading-relaxed">
            Two principal consulting practices in System Safety &amp; Human Factors and Management Systems &amp; Operational Assurance, supported by tailored training, records digitalisation and asset management services.
          </p>
        </div>
      </section>

      {/* Principal Consulting Practices + Supporting Services */}
      <section className="py-14 sm:py-24 bg-gray-50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full opacity-5 blur-3xl" style={{ background: GOLD }} />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full opacity-5 blur-3xl" style={{ background: NAVY }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-16">
          {/* Group 1: Principal Consulting Practices */}
          {principalPractices.length > 0 && (
            <div>
              <div className="mb-8 border-b border-gray-200 pb-4">
                <div className="text-xs font-extrabold uppercase tracking-widest mb-1.5" style={{ color: GOLD }}>
                  Principal Consulting Practices
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: NAVY }}>
                  System Safety, Human Factors &amp; Operational Assurance
                </h2>
              </div>

              <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
                {principalPractices.map((svc, idx) => renderCard(svc, idx, true))}
              </div>
            </div>
          )}

          {/* Group 2: Capacity Development & Supporting Services */}
          {supportingServices.length > 0 && (
            <div>
              <div className="mb-8 border-b border-gray-200 pb-4">
                <div className="text-xs font-extrabold uppercase tracking-widest text-gray-500 mb-1.5">
                  Capacity Development &amp; Supporting Services
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: NAVY }}>
                  Training, Records Governance &amp; Asset Systems
                </h2>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {supportingServices.map((svc, idx) => renderCard(svc, principalPractices.length + idx, false))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Strategic Hierarchy Summary */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-14">
            <h2 className="text-3xl font-extrabold mb-3" style={{ color: NAVY }}>
              Why Organisations Choose <span style={{ color: GOLD }}>Enka Prime</span>
            </h2>
            <p className="text-gray-500 max-w-lg mx-auto text-sm">
              Structured systems improvement across safety-critical and operational institutions in Ghana and West Africa.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-5 sm:gap-8">
            {[
              { stat: String(services.length || 5), label: 'Integrated Service Areas', desc: 'Principal Practices & Supporting Solutions' },
              { stat: 'P.R.I.M.E.', label: 'Systems Approach™', desc: 'People, Risk, Integration, Management Systems & Evaluation' },
              { stat: '100%', label: 'Qualified Delivery', desc: 'Governed scope & technical oversight' },
            ].map((item) => (
              <div key={item.label} className="text-center p-6 sm:p-8 rounded-xl sm:rounded-2xl border border-gray-100 hover:shadow-lg transition-all duration-300">
                <div className="text-3xl sm:text-4xl font-black mb-2" style={{ color: GOLD }}>{item.stat}</div>
                <div className="font-bold text-base mb-1" style={{ color: NAVY }}>{item.label}</div>
                <div className="text-gray-500 text-sm">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-14 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.pexels.com/photos/3184418/pexels-photo-3184418.jpeg" alt="CTA" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${NAVY}F0, ${NAVY}CC)` }} />
        </div>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-5">
            Not sure where to <span style={{ color: GOLD }}>start?</span>
          </h2>
          <p className="text-blue-100 text-lg mb-10">
            Book a consultation to discuss your safety, management system, capacity development, records or asset challenges.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center justify-center gap-2 px-8 sm:px-10 py-4 font-bold text-base rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl"
              style={{ background: GOLD, color: NAVY }}
            >
              Request Consultation <ArrowRight size={18} />
            </button>
            <button
              onClick={() => onNavigate('training')}
              className="inline-flex items-center justify-center gap-2 px-8 sm:px-10 py-4 font-bold text-base rounded-xl transition-all duration-300 hover:scale-105"
              style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.25)' }}
            >
              View Training Calendar <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
