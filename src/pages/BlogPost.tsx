import { useEffect, useState } from 'react';
import DOMPurify from 'dompurify';
import {
  ChevronLeft, BookOpen, Clock, Calendar, ArrowRight, Share2, Check
} from 'lucide-react';
import {
  BlogArticle,
  findPublishedBlogBySlug,
  formatBlogDate,
  getReadingTime,
  markdownToHtml,
} from '../lib/blogs';

const GOLD = '#C9A84C';
const NAVY = '#0F2044';

interface BlogPostProps {
  slug: string;
  onNavigate: (page: string, message?: string) => void;
}

export default function BlogPost({ slug, onNavigate }: BlogPostProps) {
  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [related, setRelated] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const loadPost = () => {
      setLoading(true);
      findPublishedBlogBySlug(slug).then(({ article: found, all }) => {
        if (!active) return;
        setArticle(found);
        if (found) {
          const others = all.filter((b) => b.id !== found.id && b.slug !== found.slug);
          const sameCategory = others.filter((b) => b.category === found.category);
          const rest = others.filter((b) => b.category !== found.category);
          setRelated([...sameCategory, ...rest].slice(0, 3));

          // Update SEO title & Open Graph meta tags for this specific article
          document.title = `${found.title} | Enka Prime Consulting`;
          const setMeta = (key: string, value: string, isProp = false) => {
            if (!value) return;
            const selector = isProp ? `meta[property="${key}"]` : `meta[name="${key}"]`;
            const el = document.head.querySelector(selector);
            if (el) el.setAttribute('content', value);
          };
          setMeta('description', found.excerpt);
          setMeta('og:title', found.title, true);
          setMeta('og:description', found.excerpt, true);
          setMeta('og:url', `https://enkaprime.com/blogs/${found.slug}`, true);
          if (found.featured_image_url) {
            setMeta('og:image', found.featured_image_url, true);
            setMeta('twitter:image', found.featured_image_url);
          }
          setMeta('twitter:title', found.title);
          setMeta('twitter:description', found.excerpt);
          const canonical = document.querySelector('link[rel="canonical"]');
          if (canonical) canonical.setAttribute('href', `https://enkaprime.com/blogs/${found.slug}`);
        } else {
          document.title = 'Article Not Found | Enka Prime Consulting';
        }
        setLoading(false);
      });
    };

    loadPost();
    window.addEventListener('enka-blogs-updated', loadPost);
    window.addEventListener('storage', loadPost);
    return () => {
      active = false;
      window.removeEventListener('enka-blogs-updated', loadPost);
      window.removeEventListener('storage', loadPost);
    };
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share && article) {
        await navigator.share({ title: article.title, text: article.excerpt, url: shareUrl });
        return;
      }
    } catch { /* fall back to clipboard */ }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white font-sans pt-28 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-10 h-10 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400 text-sm font-semibold">Loading article…</p>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-white font-sans pt-28 pb-20 flex items-center justify-center">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
            style={{ background: `${GOLD}20`, color: NAVY }}
          >
            <BookOpen size={30} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mb-3" style={{ color: NAVY }}>
            Article Not Found
          </h1>
          <p className="text-gray-500 text-sm sm:text-base mb-8">
            The blog post you are looking for may have been moved or unpublished.
          </p>
          <a
            href="/blogs"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('blogs');
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm text-white transition-all hover:opacity-90"
            style={{ background: NAVY }}
          >
            <ChevronLeft size={16} /> Back to All Articles
          </a>
        </div>
      </div>
    );
  }

  const sanitizedHtml = DOMPurify.sanitize(markdownToHtml(article.content), {
    ADD_ATTR: ['target', 'rel'],
  });

  return (
    <article className="min-h-screen bg-white font-sans pt-20 overflow-x-hidden">
      {/* ── ARTICLE HERO HEADER ── */}
      <header className="relative py-12 sm:py-20 overflow-hidden" style={{ background: NAVY }}>
        {article.featured_image_url && (
          <div className="absolute inset-0">
            <img
              src={article.featured_image_url}
              alt={article.title}
              className="w-full h-full object-cover opacity-25"
            />
            <div
              className="absolute inset-0"
              style={{ background: `linear-gradient(135deg, ${NAVY}F5 0%, ${NAVY}D9 60%, ${NAVY}EB 100%)` }}
            />
          </div>
        )}

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 sm:mb-8">
            <a
              href="/blogs"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('blogs');
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-white text-xs sm:text-sm font-semibold hover:bg-white/15 transition-colors"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)' }}
            >
              <ChevronLeft size={16} /> Back to All Articles
            </a>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition-colors"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.16)' }}
            >
              {copied ? <Check size={15} style={{ color: GOLD }} /> : <Share2 size={15} style={{ color: GOLD }} />}
              <span>{copied ? 'Link Copied' : 'Share Article'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs font-bold uppercase tracking-wider mb-4">
            {article.category && (
              <span
                className="px-3 py-1 rounded-full"
                style={{ background: GOLD, color: NAVY }}
              >
                {article.category}
              </span>
            )}
            <span className="flex items-center gap-1.5 text-blue-100 bg-white/10 px-3 py-1 rounded-full">
              <Calendar size={12} style={{ color: GOLD }} />
              {formatBlogDate(article.published_at || new Date().toISOString())}
            </span>
            <span className="flex items-center gap-1.5 text-blue-100 bg-white/10 px-3 py-1 rounded-full">
              <Clock size={12} style={{ color: GOLD }} />
              {getReadingTime(article.content)} min read
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight drop-shadow-md">
            {article.title}
          </h1>
        </div>
      </header>

      {/* ── FEATURED IMAGE & ARTICLE BODY ── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-14">
        {article.featured_image_url && (
          <div className="mb-8 sm:mb-10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-gray-100 bg-gray-100 aspect-[16/9] max-h-[460px] w-full">
            <img
              src={article.featured_image_url}
              alt={article.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {article.excerpt && (
          <div
            className="border-l-4 pl-4 sm:pl-6 py-3 sm:py-4 pr-4 mb-8 sm:mb-10 italic text-slate-600 bg-gray-50 rounded-r-2xl text-sm sm:text-lg leading-relaxed"
            style={{ borderColor: GOLD }}
          >
            {article.excerpt}
          </div>
        )}

        <div
          className="blog-prose text-slate-700 text-base sm:text-[17px] leading-relaxed"
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />

        {/* ── IN-ARTICLE CONSULTATION CTA ── */}
        <div
          className="mt-12 sm:mt-16 p-6 sm:p-8 rounded-2xl border border-gray-200 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div>
            <p className="text-slate-900 font-extrabold text-base sm:text-lg">
              Want to implement these strategies?
            </p>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">
              Connect with our consulting team for bespoke in-house training and advisory support.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto flex-shrink-0">
            <a
              href="/training"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('training');
              }}
              className="px-5 py-3 rounded-xl text-xs sm:text-sm font-bold border text-center transition-all hover:bg-white"
              style={{ borderColor: NAVY, color: NAVY }}
            >
              View Training
            </a>
            <button
              type="button"
              onClick={() =>
                onNavigate(
                  'contact',
                  `Hello Enka Prime, I read your article: "${article.title}" and would like to speak to a consultant about this topic.`
                )
              }
              className="px-5 py-3 rounded-xl text-xs sm:text-sm font-bold text-white text-center transition-all hover:opacity-90 shadow-sm"
              style={{ background: NAVY }}
            >
              Connect with Consultants
            </button>
          </div>
        </div>
      </div>

      {/* ── RELATED ARTICLES ── */}
      {related.length > 0 && (
        <section className="py-12 sm:py-16 bg-gray-50 border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
              <div>
                <span
                  className="text-xs font-extrabold tracking-widest uppercase block mb-1"
                  style={{ color: GOLD }}
                >
                  Keep Reading
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold" style={{ color: NAVY }}>
                  Related Insights
                </h2>
              </div>
              <a
                href="/blogs"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('blogs');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-bold hover:underline"
                style={{ color: NAVY }}
              >
                All Articles <ArrowRight size={15} />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {related.map((item) => {
                const postUrl = `/blogs/${item.slug}`;
                return (
                  <a
                    key={item.id}
                    href={postUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`blogs/${item.slug}`);
                    }}
                    className="group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-gray-100 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full text-left"
                  >
                    <div className="relative h-44 sm:h-48 bg-gray-100 overflow-hidden flex-shrink-0">
                      {item.featured_image_url ? (
                        <img
                          src={item.featured_image_url}
                          alt={item.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-900 text-yellow-600">
                          <BookOpen size={36} />
                        </div>
                      )}
                      {item.category && (
                        <span
                          className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] font-extrabold tracking-widest uppercase"
                          style={{ background: GOLD, color: NAVY }}
                        >
                          {item.category}
                        </span>
                      )}
                    </div>
                    <div className="p-5 sm:p-6 flex flex-col flex-1">
                      <div className="flex items-center gap-3 text-xs text-gray-400 mb-3 font-bold uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} className="text-yellow-600" />
                          {formatBlogDate(item.published_at || new Date().toISOString())}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} className="text-yellow-600" />
                          {getReadingTime(item.content)} min
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold mb-2 leading-snug text-slate-800 group-hover:text-yellow-600 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-500 text-xs sm:text-sm leading-relaxed mb-4 flex-1 line-clamp-3">
                        {item.excerpt}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-yellow-600 group-hover:gap-2.5 transition-all">
                        Read Article <ArrowRight size={14} />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
