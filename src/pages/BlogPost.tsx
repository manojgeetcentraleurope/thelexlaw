import { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { PageLayout } from '@/components/layout/PageLayout';
import { SEOHead, createArticleSchema } from '@/components/seo/SEOHead';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BlogTopAd, BlogMiddleAd, BlogBottomAd, SidebarAd } from '@/components/ads/SmartAd';
import { ArrowLeft, Clock, Eye, Calendar, Share2, BookOpen } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface BlogData {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  reading_time_minutes: number;
  views_count: number;
  published_at: string;
  updated_at: string;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string[] | null;
  tags: string[];
  category: { name: string; slug: string } | null;
}

interface RelatedPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
}

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const [post, setPost] = useState<BlogData | null>(null);
  const [relatedPosts, setRelatedPosts] = useState<RelatedPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const loadPost = async () => {
      if (!slug) return;

      const { data, error } = await supabase
        .from('blogs')
        .select(`
          id,
          title,
          slug,
          excerpt,
          content,
          featured_image,
          reading_time_minutes,
          views_count,
          published_at,
          updated_at,
          meta_title,
          meta_description,
          meta_keywords,
          tags,
          category:blog_categories(name, slug)
        `)
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (error || !data) {
        setNotFound(true);
        setIsLoading(false);
        return;
      }

      setPost(data as BlogData);

      // Increment view count
      await supabase
        .from('blogs')
        .update({ views_count: (data.views_count || 0) + 1 })
        .eq('id', data.id);

      // Load related posts from same category
      if (data.category) {
        const { data: related } = await supabase
          .from('blogs')
          .select('id, title, slug, excerpt')
          .eq('status', 'published')
          .neq('id', data.id)
          .limit(3);

        if (related) setRelatedPosts(related);
      }

      setIsLoading(false);
    };

    loadPost();
  }, [slug]);

  const handleShare = async () => {
    if (navigator.share && post) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt || '',
          url: window.location.href,
        });
      } catch {
        await navigator.clipboard.writeText(window.location.href);
        toast({
          title: 'Link Copied',
          description: 'Article link copied to clipboard.',
        });
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast({
        title: 'Link Copied',
        description: 'Article link copied to clipboard.',
      });
    }
  };

  // Split content into sections for ad insertion
  const insertAdsInContent = (content: string): JSX.Element[] => {
    const paragraphs = content.split('\n\n').filter(p => p.trim());
    const elements: JSX.Element[] = [];
    const adInterval = Math.floor(paragraphs.length / 3);

    paragraphs.forEach((para, index) => {
      elements.push(
        <p key={`p-${index}`} className="mb-4 leading-relaxed">
          {para}
        </p>
      );

      if (adInterval > 0 && (index + 1) === adInterval && index < paragraphs.length - 1) {
        elements.push(<BlogMiddleAd key={`ad-${index}`} />);
      }
    });

    return elements;
  };

  if (notFound) {
    return <Navigate to="/404" replace />;
  }

  if (isLoading || !post) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-3/4" />
            <div className="h-4 bg-muted rounded w-1/4" />
            <div className="h-64 bg-muted rounded" />
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-4 bg-muted rounded" />
              ))}
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  const articleSchema = createArticleSchema({
    title: post.title,
    description: post.excerpt || '',
    author: 'TheLexLaw India',
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
    image: post.featured_image || undefined,
    url: typeof window !== 'undefined' ? window.location.href : '',
  });

  return (
    <PageLayout>
      <SEOHead
        title={post.meta_title || post.title}
        description={post.meta_description || post.excerpt || ''}
        keywords={post.meta_keywords || post.tags}
        ogType="article"
        ogImage={post.featured_image || undefined}
        author="TheLexLaw India"
        publishedTime={post.published_at}
        modifiedTime={post.updated_at}
        jsonLd={articleSchema}
      />

      <article className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Link to="/blog" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to Blog
            </Link>

            <BlogTopAd />

            <header className="mb-8">
              {post.category && (
                <Badge variant="secondary" className="mb-4">
                  {post.category.name}
                </Badge>
              )}
              
              <h1 className="font-serif text-3xl md:text-4xl font-bold text-foreground mb-4">
                {post.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                <span>By TheLexLaw India</span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {new Date(post.published_at).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {post.reading_time_minutes} min read
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  {post.views_count} views
                </span>
              </div>

              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
            </header>

            {post.featured_image && (
              <div className="mb-8 rounded-xl overflow-hidden">
                <img 
                  src={post.featured_image} 
                  alt={post.title}
                  className="w-full h-auto object-cover"
                />
              </div>
            )}

            <div className="prose prose-lg max-w-none">
              {insertAdsInContent(post.content)}
            </div>

            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-8 pt-8 border-t">
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}

            <BlogBottomAd />

            {relatedPosts.length > 0 && (
              <div className="mt-12">
                <h2 className="font-serif text-2xl font-bold mb-6">Related Articles</h2>
                <div className="grid md:grid-cols-3 gap-4">
                  {relatedPosts.map((related) => (
                    <Link key={related.id} to={`/blog/${related.slug}`}>
                      <Card className="h-full hover:shadow-lg transition-shadow">
                        <CardContent className="pt-6">
                          <h3 className="font-semibold mb-2 line-clamp-2 hover:text-secondary transition-colors">
                            {related.title}
                          </h3>
                          {related.excerpt && (
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {related.excerpt}
                            </p>
                          )}
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1 space-y-6">
            <SidebarAd />
            
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-secondary" />
                  Quick Links
                </h3>
                <div className="space-y-2 text-sm">
                  <Link to="/" className="block text-muted-foreground hover:text-secondary">
                    AI Legal Assistant
                  </Link>
                  <Link to="/ipc" className="block text-muted-foreground hover:text-secondary">
                    IPC Explorer
                  </Link>
                  <Link to="/bare-acts" className="block text-muted-foreground hover:text-secondary">
                    Bare Acts Library
                  </Link>
                  <Link to="/templates" className="block text-muted-foreground hover:text-secondary">
                    Legal Templates
                  </Link>
                </div>
              </CardContent>
            </Card>

            <SidebarAd />
          </aside>
        </div>
      </article>
    </PageLayout>
  );
};

export default BlogPost;
