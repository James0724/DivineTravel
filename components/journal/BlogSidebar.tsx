import { Link } from "@/i18n/navigation";
import OptimizedImage from "@/components/ui/OptimizedImage";
import type { TocEntry } from "@/lib/blog/richLayout";
import type { JournalPost, Safari } from "@/types";

interface BlogSidebarProps {
  toc: TocEntry[];
  tours: Safari[];
  posts: JournalPost[];
}

function tourLength(s: Safari): string {
  if (s.durationLabel) return s.durationLabel;
  if (!s.duration) return "";
  return s.duration < 1 ? "Day trip" : `${s.duration} day${s.duration === 1 ? "" : "s"}`;
}

/**
 * Sticky sidebar for articles with photo layouts: "In this guide" contents
 * (the current section is highlighted by RichArticleEffects), the tours
 * picked for the article, related reading and a planning call to action.
 * Plain links throughout, so search engines can follow every one.
 */
export default function BlogSidebar({ toc, tours, posts }: BlogSidebarProps) {
  return (
    <aside className="article-aside" aria-label="In this article">
      <div className="aside-inner">
        {toc.length > 2 && (
          <nav className="side-card toc" aria-labelledby="toc-heading">
            <div id="toc-heading" className="side-title">
              In this guide
            </div>
            <ol>
              {toc.map((t) => (
                <li key={t.id}>
                  <a href={`#${t.id}`} data-toc={t.id}>
                    {t.text}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {tours.length > 0 && (
          <div className="side-card">
            <div className="side-title">Tours for this article</div>
            <ul className="side-tours">
              {tours.slice(0, 3).map((s) => (
                <li key={s._id}>
                  <Link href={`/safaris/${s.slug}`}>
                    {s.coverImage && (
                      <OptimizedImage
                        src={s.coverImage}
                        alt={s.name}
                        width={72}
                        height={56}
                        thumbSize={144}
                        className="thumb"
                      />
                    )}
                    <span>
                      <b>{s.name}</b>
                      {tourLength(s) && <small>{tourLength(s)}</small>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {posts.length > 0 && (
          <div className="side-card">
            <div className="side-title">Related reading</div>
            <ul className="side-links">
              {posts.slice(0, 4).map((p) => (
                <li key={p._id}>
                  <Link href={`/african-travel-blog/${p.slug}`}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="side-card side-cta">
          <div className="side-title">Plan your safari</div>
          <p>Tell us your dates and budget. Our team replies with a free, tailored itinerary.</p>
          <Link href="/plan-my-safari" className="side-btn">
            Get a free quote →
          </Link>
        </div>
      </div>
    </aside>
  );
}
