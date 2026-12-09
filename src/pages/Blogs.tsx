import { useEffect, useState, useCallback } from 'react';
import { ChevronLeft, BookOpen, Clock, Calendar, ArrowRight, Tag } from 'lucide-react';
import {
  BlogArticle,
  BLOG_CATEGORIES,
  formatBlogDate,
  getReadingTime,
  loadPublishedBlogs,
} from '../lib/blogs';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

interface BlogsProps {
  onNavigate: (page: string, message?: string) => void;
}

export default function Blogs({ onNavigate }: BlogsProps) {
  const [blogs, setBlogs] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const items = await loadPublishedBlogs();
      setBlogs(items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
    const onSync = () => fetchBlogs();
    window.addEventListener('enka-blogs-updated', onSync);
    window.addEventListener('storage', onSync);
    return () => {
      window.removeEventListener('enka-blogs-updated', onSync);
      window.removeEventListener('storage', onSync);
    };
  }, [fetchBlogs]);

  const filteredBlogs =
    activeCategory === 'All'
      ? blogs
      : blogs.filter((b) => (b.category || 'General') === activeCategory);

  const featuredArticle = filteredBlogs[0] ?? null;
  const restArticles = filteredBlogs.slice(1);

  const goToArticle = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    onNavigate(`blogs/${slug}`);
  };

  return (
    <div className="min-h-screen bg-white font-sans pt-20 overflow-x-hidden">
      {/* ── HERO HEADER ── */}
      <section className="relative py-12 sm:py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/3182811/pexels-photo-3182811.jpeg"
            alt="Corporate Insights & Blogs"
            className="w-full h-full object-cover scale-105"
          />
          <div
            className="absolute inset-0"
            style={{ background: `linear-gradient(135deg, ${NAVY}F2 0%, ${NAVY}C8 100%)` }}
          />
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(${GOLD} 1px, transparent 1px)`,
              backgroundSize: '32px 32px',
            }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-2 px-4 py-2 mb-6 sm:mb-8 rounded-lg text-white text-sm font-semibold hover:bg-white/10 transition-colors"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}
          >
            <ChevronLeft size={16} /> Back to Home
          </button>

          <div>
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-4 sm:mb-5"
              style={{ background: `${GOLD}25`, color: GOLD, border: `1px solid ${GOLD}40` }}
            >
              Knowledge Hub
            </div>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-4 sm:mb-6 leading-tight">
            Corporate <span style={{ color: GOLD }}>Insights</span> & Blogs
          </h1>
          <p className="text-blue-100 text-base sm:text-xl max-w-2xl leading-relaxed">
            Expert articles on corporate training, leadership development, records management, compliance, and capacity building — written by our consulting team.
          </p>
        </div>
      </section>

      {/* ── CATEGORY FILTER ── */}
      <div className="bg-white border-b border-gray-100 sticky top-14 sm:top-[72px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 overflow-x-auto no-scrollbar">
          <Tag size={14} className="text-gray-400 flex-shrink-0" />
          <div className="flex gap-2 flex-shrink-0">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className="px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200"
                style={
                  activeCategory === cat
                    ? { background: NAVY, color: 'white' }
                    : { background: '#f3f4f6', color: '#374151' }
                }
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── ARTICLES GRID ── */}
      <section className="py-10 sm:py-16 lg:py-20 bg-gray-50 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          {loading ? (
            <div className="text-center py-20">
              <div className="w-10 h-10 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-400 text-sm font-semibold">Loading insights…</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen size={40} className="mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500 font-semibold">No articles in this category yet.</p>
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="mt-4 text-sm font-bold underline"
                style={{ color: NAVY }}
              >
                View all articles
              </button>
            </div>
          ) : (
            <>
              {/* ── FEATURED ARTICLE (direct link to /blogs/:slug) ── */}
              {featuredArticle && (
                <a
                  href={`/blogs/${featuredArticle.slug}`}
                  onClick={(e) => goToArticle(e, featuredArticle.slug)}
                  className="group mb-8 sm:mb-12 bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl border border-gray-100 transition-all duration-500 hover:-translate-y-1 flex flex-col lg:flex-row text-left"
                  style={{ animation: 'slideInUp 0.5s ease-out both' }}
                >
                  <div className="relative lg:w-1/2 h-52 sm:h-72 lg:h-auto lg:min-h-[360px] bg-gray-100 overflow-hidden flex-shrink-0">
                    {featuredArticle.featured_image_url ? (
                      <img
                        src={featuredArticle.featured_image_url}
                        alt={featuredArticle.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900 text-yellow-600">
                        <BookOpen size={48} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <span
                      className="absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest uppercase"
                      style={{ background: GOLD, color: NAVY }}
                    >
                      Featured
                    </span>
                  </div>
                  <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-12 lg:w-1/2">
                    {featuredArticle.category && (
                      <span
                        className="inline-block px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest uppercase mb-3 sm:mb-4 self-start"
                        style={{ background: `${NAVY}0d`, color: NAVY }}
                      >
                        {featuredArticle.category}
                      </span>
                    )}
                    <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-800 mb-3 sm:mb-4 leading-snug group-hover:text-yellow-600 transition-colors">
                      {featuredArticle.title}
                    </h2>
                    <p className="text-gray-500 text-sm leading-relaxed mb-5 sm:mb-6 line-clamp-3">
                      {featuredArticle.excerpt}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400 font-semibold mb-5 sm:mb-6">
                      <span className="flex items-center gap-1">
                        <Calendar size={12} className="text-yellow-600" />
                        {formatBlogDate(featuredArticle.published_at)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={12} className="text-yellow-600" />
                        {getReadingTime(featuredArticle.content)} min read
                      </span>
                    </div>
                    <span
                      className="self-start inline-flex items-center gap-2 text-sm font-bold transition-all group-hover:gap-3"
                      style={{ color: NAVY }}
                    >
                      Read Article <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </a>
              )}

              {/* ── REMAINING ARTICLES GRID ── */}
              {restArticles.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {restArticles.map((article, idx) => (
                    <a
                      key={article.id}
                      href={`/blogs/${article.slug}`}
                      onClick={(e) => goToArticle(e, article.slug)}
                      className="group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-md hover:shadow-2xl border border-gray-100 transition-all duration-500 hover:-translate-y-2 flex flex-col h-full text-left"
                      style={{ animation: `slideInUp 0.5s ease-out ${(idx + 1) * 80}ms both` }}
                    >
                      {/* Card Cover Image */}
                      <div className="relative h-48 sm:h-56 bg-gray-100 overflow-hidden flex-shrink-0">
                        {article.featured_image_url ? (
                          <img
                            src={article.featured_image_url}
                            alt={article.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-slate-900 text-yellow-600">
                            <BookOpen size={40} />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        {article.category && (
                          <span
                            className="absolute top-4 left-4 px-2.5 py-1 rounded-full text-[9px] font-extrabold tracking-widest uppercase"
                            style={{ background: GOLD, color: NAVY }}
                          >
                            {article.category}
                          </span>
                        )}
                      </div>

                      {/* Card content */}
                      <div className="p-5 sm:p-7 flex flex-col flex-1">
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400 mb-3 sm:mb-4 font-bold uppercase tracking-wider">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} className="text-yellow-600" />
                            {formatBlogDate(article.published_at || new Date().toISOString())}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12} className="text-yellow-600" />
                            {getReadingTime(article.content)} min
                          </span>
                        </div>

                        <h3 className="text-lg sm:text-xl font-extrabold mb-3 leading-snug text-slate-800 group-hover:text-yellow-600 transition-colors">
                          {article.title}
                        </h3>

                        <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-5 sm:mb-6 flex-1 line-clamp-3">
                          {article.excerpt}
                        </p>

                        <span className="self-start inline-flex items-center gap-2 text-xs font-bold transition-all group-hover:gap-3 text-yellow-600 hover:text-yellow-700">
                          Read Article <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section
        className="py-12 sm:py-20 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${NAVY} 0%, #1a3a7a 100%)` }}
      >
        <div
          className="absolute inset-0 opacity-5"
          style={{ backgroundImage: `radial-gradient(${GOLD} 1px, transparent 1px)`, backgroundSize: '28px 28px' }}
        />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase mb-5"
            style={{ background: `${GOLD}22`, color: GOLD, border: `1px solid ${GOLD}40` }}
          >
            Training Enquiries
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-4 leading-tight">
            Ready to Train Your <span style={{ color: GOLD }}>Team?</span>
          </h2>
          <p className="text-blue-200 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            All our programmes are delivered in-house, customised for your organisation. Contact us to get started.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              type="button"
              onClick={() => onNavigate('training')}
              className="px-8 py-4 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-105 hover:shadow-lg"
              style={{ background: GOLD, color: NAVY }}
            >
              View Training Catalogue
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="px-8 py-4 rounded-xl font-bold text-sm transition-all duration-300 hover:scale-105 hover:shadow-lg text-white border border-white/25 hover:bg-white/10"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
