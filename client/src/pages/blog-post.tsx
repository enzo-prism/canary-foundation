import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  Clock, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  User, 
  Link as LinkIcon,
  Twitter,
  Linkedin,
  Facebook,
  Mail
} from 'lucide-react';
import Header from '@/components/header';
import Footer from '@/components/footer';
import NotFound from '@/pages/not-found';
import { blogPosts } from '@/data/blog-posts';
import { trackPageView, trackClick } from '@/lib/analytics';
import { getPostDateMeta, getPostSortTimestamp } from '@/lib/blog-post-utils';
import { useToast } from '@/hooks/use-toast';

export default function BlogPost() {
  const params = useParams();
  const { toast } = useToast();
  const progressBar = useRef<HTMLDivElement>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  
  const postsByNewest = useMemo(
    () =>
      [...blogPosts].sort(
        (a, b) => getPostSortTimestamp(b) - getPostSortTimestamp(a),
      ),
    [],
  );

  const slug = params.slug as string;
  const post = postsByNewest.find(p => p.slug === slug);
  
  // Find previous and next posts
  const currentIndex = postsByNewest.findIndex(p => p.slug === slug);
  const prevPost = currentIndex > 0 ? postsByNewest[currentIndex - 1] : null;
  const nextPost =
    currentIndex >= 0 && currentIndex < postsByNewest.length - 1
      ? postsByNewest[currentIndex + 1]
      : null;
  
  // Related posts - get 3 posts from same category or with similar tags
  const relatedPosts = postsByNewest
    .filter(p => p.slug !== slug && (
      p.category === post?.category || 
      p.tags.some(tag => post?.tags.includes(tag))
    ))
    .slice(0, 3);
  
  useEffect(() => {
    if (!post) return;

    // Track page view
    trackPageView(`/blog/${slug}`);
    
    // Scroll to top
    window.scrollTo(0, 0);
    
    // Measure to the end of the article, excluding recommendations and footer.
    const article = document.querySelector("article");
    const updateProgress = () => {
      const end = article?.getBoundingClientRect().bottom ?? document.body.scrollHeight;
      const distance = Math.max(1, window.scrollY + end - window.innerHeight);
      const ratio = Math.max(0, Math.min(window.scrollY / distance, 1));
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${ratio})`;
      setShowScrollTop(window.scrollY > 500);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [post, slug]);
  
  if (!post) {
    return <NotFound />;
  }

  const dateMeta = getPostDateMeta(post);
  
  const handleShare = async (platform: string) => {
    const url = window.location.href;
    const title = post.title;
    
    let shareUrl = '';
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`;
        break;
      case 'copy':
        try {
          await navigator.clipboard.writeText(url);
          toast({ title: "Article link copied" });
        } catch {
          toast({ title: "Couldn’t copy the link", description: "Copy the address from your browser instead." });
        }
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
    
    trackClick(`share_${platform}`, 'blog_engagement');
  };
  
  const scrollToTop = () => {
    document.getElementById("main-content")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "auto" });
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-light to-white">
      <Header />
      
      {/* Reading Progress Bar */}
      <div className="fixed left-0 top-0 z-[60] h-1 w-full bg-gray-200">
        <div 
          ref={progressBar} aria-hidden="true" className="h-full origin-left scale-x-0 bg-primary"
        />
      </div>
      
      <main id="main-content" tabIndex={-1}>
        <section className="bg-gradient-to-b from-primary/10 to-transparent py-10 pb-8">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              {/* Breadcrumbs */}
              <nav aria-label="Breadcrumb" className="mb-6 flex min-w-0 items-center text-sm text-gray-600">
                <Link href="/" className="-my-3 shrink-0 py-3 transition-colors hover:text-primary">
                  Home
                </Link>
                <ChevronRight className="mx-2 h-4 w-4 shrink-0" />
                <Link href="/blog" className="-my-3 shrink-0 py-3 transition-colors hover:text-primary">
                  News
                </Link>
                <ChevronRight className="mx-2 h-4 w-4 shrink-0" />
                <span className="truncate font-medium text-gray-900">
                  {post.title}
                </span>
              </nav>
              
              {/* Article Header */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="bg-primary">
                    {post.category}
                  </Badge>
                  {post.featured && (
                    <Badge variant="outline" className="border-primary text-primary">
                      Featured
                    </Badge>
                  )}
                </div>
                
                <h1 id="article-title" className="text-3xl md:text-4xl lg:text-5xl font-bold text-dark leading-tight">
                  {post.title}
                </h1>
                
                <p className="text-lg text-gray-600 leading-relaxed">
                  {post.excerpt}
                </p>
                
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    <span>{post.author}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>{dateMeta.primaryLabel}: <time dateTime={post.publishedDate ?? post.date}>{dateMeta.primaryDate}</time></span>
                  </div>
                  {dateMeta.secondaryLabel && dateMeta.secondaryDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>{dateMeta.secondaryLabel}: <time dateTime={post.date}>{dateMeta.secondaryDate}</time></span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{post.readTime}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Article Content */}
        <section className="py-8">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <div className="grid lg:grid-cols-[minmax(0,1fr)_260px] gap-8">
                {/* Main Content */}
                <article aria-labelledby="article-title" className="article-copy prose prose-lg max-w-none">
                  <div 
                    className="text-gray-700 leading-relaxed space-y-6"
                    dangerouslySetInnerHTML={{ __html: post.fullContent.replace(/<(\/?)h1(\s[^>]*|>)/gi, "<$1h2$2") }}
                  />
                  
                  {/* Tags */}
                  <div className="mt-12 pt-8 border-t border-gray-200">
                    <div className="flex flex-wrap gap-2">
                      <span className="text-sm font-semibold text-gray-600 mr-2">Tags:</span>
                      {post.tags.map(tag => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  {/* Author Bio */}
                  {post.authorBio && (
                    <Card className="mt-8 bg-light">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 shrink-0 bg-primary rounded-full flex items-center justify-center">
                            <User className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h2 className="!mb-2 !mt-0 text-lg font-semibold text-dark">About {post.author}</h2>
                            <p className="!my-0 text-sm text-gray-600">{post.authorBio}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </article>
                
                {/* Sidebar */}
                <aside className="space-y-6">
                  {/* Share Buttons */}
                  <Card>
                    <CardContent className="p-6">
                      <h2 className="mb-4 text-base font-semibold text-dark">Share Article</h2>
                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShare('twitter')}
                          className="hover:bg-primary hover:text-dark"
                        >
                          <Twitter aria-hidden="true" className="h-4 w-4" />
                          Twitter
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShare('linkedin')}
                          className="hover:bg-primary hover:text-dark"
                        >
                          <Linkedin aria-hidden="true" className="h-4 w-4" />
                          LinkedIn
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShare('facebook')}
                          className="hover:bg-primary hover:text-dark"
                        >
                          <Facebook aria-hidden="true" className="h-4 w-4" />
                          Facebook
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShare('email')}
                          className="hover:bg-primary hover:text-dark"
                        >
                          <Mail aria-hidden="true" className="h-4 w-4" />
                          Email
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleShare('copy')}
                          className="hover:bg-primary hover:text-dark sm:col-span-2 lg:col-span-1"
                        >
                          <LinkIcon aria-hidden="true" className="h-4 w-4" />
                          Copy Link
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                  
                  {/* Reading Stats */}
                  <Card>
                    <CardContent className="p-6">
                      <h2 className="mb-4 text-base font-semibold text-dark">Article Info</h2>
                      <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Reading Time</span>
                          <span className="font-medium">{post.readTime}</span>
                        </div>
                        {post.wordCount && (
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Word Count</span>
                            <span className="font-medium">{post.wordCount} words</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Category</span>
                          <Badge variant="outline">{post.category}</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </aside>
              </div>
              
              {/* Navigation */}
              <div className="mt-12 pt-8 border-t border-gray-200">
                <div className="grid md:grid-cols-2 gap-6">
                  {prevPost ? (
                    <Link href={`/blog/${prevPost.slug}`}>
                      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <ChevronLeft className="w-6 h-6 text-primary" />
                            <div className="flex-1">
                              <p className="text-sm text-gray-600 mb-1">Previous Article</p>
                              <p className="font-semibold text-dark">
                                {prevPost.title}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ) : (
                    <div />
                  )}
                  
                  {nextPost ? (
                    <Link href={`/blog/${nextPost.slug}`}>
                      <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="flex-1 text-right">
                              <p className="text-sm text-gray-600 mb-1">Next Article</p>
                              <p className="font-semibold text-dark">
                                {nextPost.title}
                              </p>
                            </div>
                            <ChevronRight className="w-6 h-6 text-primary" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ) : (
                    <div />
                  )}
                </div>
              </div>
              
              {/* Related Posts */}
              {relatedPosts.length > 0 && (
                <div className="mt-12">
                  <h2 className="text-2xl font-bold text-dark mb-6">Related Articles</h2>
                  <div className="grid md:grid-cols-3 gap-6">
                    {relatedPosts.map(relatedPost => {
                      const relatedDateMeta = getPostDateMeta(relatedPost);
                      return (
                        <Link key={relatedPost.id} href={`/blog/${relatedPost.slug}`}>
                          <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                            <CardContent className="p-6">
                              <Badge variant="outline" className="mb-3">
                                {relatedPost.category}
                              </Badge>
                              <h3 className="font-semibold text-dark mb-2 line-clamp-2">
                                {relatedPost.title}
                              </h3>
                              <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                                {relatedPost.excerpt}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <Calendar className="w-3 h-3" />
                                <span>{`${relatedDateMeta.primaryLabel}: ${relatedDateMeta.primaryDate}`}</span>
                                <Clock className="w-3 h-3" />
                                <span>{relatedPost.readTime}</span>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {/* Back to Blog */}
              <div className="mt-12 text-center">
                <Link href="/blog" className="more-link">
                  <ArrowLeft aria-hidden="true" size={18} /> Back to all articles
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      {/* Scroll to Top Button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-40 rounded-full bg-primary p-3 text-dark shadow-lg transition-all duration-300 hover:bg-primary-dark"
          aria-label="Scroll to top"
        >
          <ChevronLeft className="w-6 h-6 rotate-90" />
        </button>
      )}
      
      <Footer />
    </div>
  );
}
