import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, X, ArrowRight, Search } from 'lucide-react';
import { Link } from 'wouter';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { trackClick } from '@/lib/analytics';
import { blogPosts } from '@/data/blog-posts';
import { getPostDateMeta, getPostSortTimestamp } from '@/lib/blog-post-utils';

// Categories for filtering
const categories = ["All", ...Array.from(new Set(blogPosts.map(post => post.category))).sort()];

export default function Blog() {
  const postsByNewest = useMemo(
    () =>
      [...blogPosts].sort(
        (a, b) => getPostSortTimestamp(b) - getPostSortTimestamp(a),
      ),
    [],
  );
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Track category filtering interactions.
  useEffect(() => {
    if (selectedCategory !== "All") {
      trackClick(`blog_category_${selectedCategory}`, 'blog_navigation');
    }
  }, [selectedCategory]);

  const query = search.trim().toLowerCase();
  const filteredPosts = postsByNewest.filter(post =>
    (selectedCategory === "All" || post.category === selectedCategory) &&
    [post.title, post.excerpt, post.author, post.category].join(" ").toLowerCase().includes(query)
  );

  return (
    <div className="min-h-screen bg-light">
      <Header />
      <main id="main-content" tabIndex={-1}>
      <section className="bg-white py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto" id="blog-header">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-dark mb-6 animate-slideUp">
              Canary Foundation <span className="text-primary animate-text-glow">News</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8 leading-relaxed animate-fadeIn animate-stagger-1">
              Explore research updates, conference reports and announcements from Canary Foundation.
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filter */}
      <section className="py-7 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 focus-within:ring-2 focus-within:ring-slate-700">
              <Search aria-hidden="true" size={20} />
              <input aria-label="Search news" type="search" placeholder="Search news by topic or author" value={search}
                onChange={event => setSearch(event.target.value)} className="h-12 min-w-0 flex-1 outline-none" />
              {search && <button aria-label="Clear search" type="button" className="p-3" onClick={() => setSearch("")}><X size={18} /></button>}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Filter by category" id="category-filter">
              {categories.map(category => (
                <Button
                  key={category}
                  aria-pressed={selectedCategory === category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-2 sm:px-5 ${selectedCategory === category ? "bg-primary text-dark" : ""}`}
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-8 bg-light">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <p role="status" className="mb-5 text-sm font-semibold">{filteredPosts.length} {filteredPosts.length === 1 ? "article" : "articles"}</p>
            {filteredPosts.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post) => {
                  const dateMeta = getPostDateMeta(post);
                  return (
                  <Card 
                    key={post.id} 
                    className="relative flex bg-white news-result"
                    id={`blog-post-${post.id}`}
                  >
                    <CardContent className="flex flex-col p-6">
                      <div className="flex items-center gap-2 mb-4 flex-wrap">
                        <Badge variant="outline" className="animate-shimmer">
                          {post.category}
                        </Badge>
                        {post.featured && (
                          <Badge className="bg-primary text-dark">Featured</Badge>
                        )}
                        <span className="text-sm text-gray-500">{post.readTime}</span>
                      </div>
                      
                      <h2 className="text-xl font-semibold text-dark mb-3 leading-tight">
                        {post.title}
                      </h2>
                      
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {post.excerpt}
                      </p>

                      <div className="space-y-2 mb-3">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar className="w-4 h-4" />
                          <span>{`${dateMeta.primaryLabel}: ${dateMeta.primaryDate}`}</span>
                        </div>
                        {dateMeta.secondaryLabel && dateMeta.secondaryDate && (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <Calendar className="w-4 h-4" />
                            <span>{`${dateMeta.secondaryLabel}: ${dateMeta.secondaryDate}`}</span>
                          </div>
                        )}
                      </div>

                      <Link href={`/blog/${post.slug}`} aria-label={`Read ${post.title}`} className="more-link mt-auto after:absolute after:inset-0"
                        onClick={() => trackClick(`blog_post_${post.id}`, "blog_engagement")}>
                        Read article <ArrowRight aria-hidden="true" size={17} />
                      </Link>
                    </CardContent>
                  </Card>
                );
                })}
              </div>
            ) : (
              <div className="text-center py-12" id="no-results">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h2 className="text-xl font-semibold text-dark mb-2">No articles found</h2>
                <p className="text-gray-600">Try another search or category.</p>
                <Button className="mt-5" onClick={() => { setSelectedCategory("All"); setSearch(""); }}>Show all articles</Button>
              </div>
            )}
          </div>
        </div>
      </section>
      </main>

      <Footer />
    </div>
  );
}
