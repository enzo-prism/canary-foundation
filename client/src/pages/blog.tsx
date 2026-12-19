import { useEffect, useRef, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { trackClick } from "@/lib/analytics";
import { blogPosts } from "@/data/blog-posts";
import { getPostDateMeta, getPostSortTimestamp } from "@/lib/blog-post-utils";

const categories = ["All", ...Array.from(new Set(blogPosts.map(post => post.category))).sort()];
const postsByNewest = [...blogPosts].sort((a, b) => getPostSortTimestamp(b) - getPostSortTimestamp(a));

export default function Blog() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const searchInput = useRef<HTMLInputElement>(null);

  // Keep searches out of URLs and analytics. Restore the list on browser Back.
  useEffect(() => {
    const saved = window.history.state?.news;
    if (!saved || typeof saved.search !== "string" || !categories.includes(saved.category)) {
      window.scrollTo(0, 0);
      return;
    }
    setSearch(saved.search);
    setSelectedCategory(saved.category);
    const frame = requestAnimationFrame(() => {
      const result = document.getElementById(`blog-post-${saved.id}`);
      result?.focus({ preventScroll: true });
      result?.scrollIntoView({ block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function chooseCategory(category: string) {
    setSelectedCategory(category);
    if (category !== "All" && category !== selectedCategory) {
      trackClick(`blog_category_${category}`, "blog_navigation");
    }
  }

  function clearSearch() {
    setSearch("");
    searchInput.current?.focus();
  }

  const query = search.trim().toLowerCase();
  const filteredPosts = postsByNewest.filter(post =>
    (selectedCategory === "All" || post.category === selectedCategory) &&
    [post.title, post.excerpt, post.author, post.category].join(" ").toLowerCase().includes(query)
  );

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main id="main-content" tabIndex={-1}>
        <section className="news-intro">
          <div className="page-width">
            <p className="eyebrow mb-4">Canary Foundation</p>
            <h1 className="text-dark">News</h1>
            <p className="mt-3 text-slate-600">
              Explore research updates, conference reports and announcements from Canary Foundation.
            </p>
          </div>
        </section>
        <section className="page-width pb-16" aria-label="News archive">
          <div className="news-tools">
            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-input bg-white pl-4 pr-1 focus-within:ring-2 focus-within:ring-slate-700">
              <Search aria-hidden="true" size={19} />
              <input ref={searchInput} aria-label="Search news" type="search" placeholder="Search by topic or author"
                value={search} onChange={event => setSearch(event.target.value)}
                className="h-12 min-w-0 flex-1 outline-none placeholder:text-slate-500" />
              {search && (
                <button aria-label="Clear search" type="button" className="grid h-11 w-11 place-items-center rounded-lg" onClick={clearSearch}>
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <select aria-label="Filter by category" className="min-h-11 min-w-0 rounded-xl border border-input bg-white px-3 lg:hidden"
              value={selectedCategory} onChange={event => chooseCategory(event.target.value)}>
              {categories.map(category => (
                <option key={category} value={category}>{category === "All" ? "All categories" : category}</option>
              ))}
            </select>
            <div className="hidden flex-wrap gap-1 lg:flex" role="group" aria-label="Filter by category" id="category-filter">
              {categories.map(category => (
                <Button key={category} aria-pressed={selectedCategory === category}
                  variant={selectedCategory === category ? "default" : "ghost"}
                  onClick={() => chooseCategory(category)} className="px-3">
                  {category}
                </Button>
              ))}
            </div>
            <p role="status" className="text-sm font-medium text-slate-600">
              {filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}
            </p>
          </div>
          {filteredPosts.map(post => {
            const date = getPostDateMeta(post);
            return (
              <Link key={post.id} id={`blog-post-${post.id}`} className="news-result" href={`/blog/${post.slug}`}
                aria-label={`Read ${post.title}`}
                onClick={() => {
                  const news = { id: post.id, category: selectedCategory, search };
                  try {
                    window.history.replaceState({ ...window.history.state, news }, "");
                  } catch {
                    // History may be restricted. The article link still works.
                  }
                  trackClick(`blog_post_${post.id}`, "blog_engagement");
                }}>
                <div className="news-meta">
                  <span className="font-semibold text-primary">{post.category}</span>
                  <span>{date.primaryDate}</span>
                  {date.secondaryLabel && <span>{date.secondaryLabel} {date.secondaryDate}</span>}
                  <span>{post.readTime}</span>
                  {post.featured && <span className="font-semibold text-primary">Featured</span>}
                </div>
                <div>
                  <h2>{post.title}</h2>
                  <p className="mt-3 leading-relaxed text-slate-600">{post.excerpt}</p>
                </div>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            );
          })}
          {!filteredPosts.length && (
            <div className="border-t py-12 text-center" id="no-results">
              <h2 className="mb-2 text-xl font-semibold">No articles found</h2>
              <p className="text-gray-600">Try another search or category.</p>
              <Button className="mt-5" onClick={() => { setSelectedCategory("All"); clearSearch(); }}>Show all articles</Button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
