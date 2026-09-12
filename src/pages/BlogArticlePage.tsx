import { useParams, useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Calendar, Clock, ChevronRight, Share2, Phone } from "lucide-react";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { motion } from "framer-motion";
import { getArticleBySlug, getRelatedArticles } from "@/data/blogArticles";
import logo from "@/assets/kn-traders-logo-new.png";
import { toast } from "sonner";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

export default function BlogArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  
  const article = getArticleBySlug(slug || "");
  const relatedArticles = getRelatedArticles(slug || "", 3);

  useDocumentMeta({
    title: article ? `${article.title} | KN TRADERS` : "Article Not Found | KN TRADERS",
    description: "Sell scrap in Pattambi & Palakkad at best rates. Free doorstep pickup for copper, aluminium, iron, e-waste, paper & plastic. Instant payment.",
    keywords: article?.keywords.join(", ") || "",
    canonicalUrl: `https://sell-your-scrap.lovable.app/blog/${slug}`,
    ogType: "article",
    publishedTime: article?.publishedDate,
    author: article?.author
  });

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: article?.title,
          text: article?.excerpt,
          url: url
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    }
  };

  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Article Not Found</h1>
          <Button onClick={() => navigate('/blog')}>Back to Blog</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      {/* Header */}
      <header className="bg-primary text-primary-foreground py-4 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => navigate('/blog')}
              className="text-primary-foreground hover:bg-primary-foreground/20"
              aria-label="Back to all blog articles"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Link to="/" className="flex items-center gap-2" aria-label="KN Traders home">
              <img src={logo} alt="KN Traders - Scrap Buyers in Kerala" className="h-10 w-auto" />
              <div className="hidden sm:block">
                <span className="text-lg font-bold block">KN TRADERS</span>
                <p className="text-xs opacity-90">Blog</p>
              </div>
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost"
              size="icon"
              onClick={handleShare}
              className="text-primary-foreground hover:bg-primary-foreground/20"
              aria-label="Share this article"
            >
              <Share2 className="h-5 w-5" />
            </Button>
            <Button 
              onClick={() => navigate('/booking')}
              className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
            >
              Sell Scrap
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Article Header */}
        <motion.article 
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
        >
          <header className="mb-8">
            <Badge variant="secondary" className="mb-4">{article.category}</Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
              {article.title}
            </h1>
            <p className="text-lg text-muted-foreground mb-4">
              {article.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(article.publishedDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {article.readTime}
              </span>
              <span>By {article.author}</span>
            </div>
          </header>

          {/* Article Content */}
          <div 
            className="prose prose-lg max-w-none 
              prose-headings:text-foreground prose-headings:font-bold
              prose-h2:text-2xl prose-h2:mt-8 prose-h2:mb-4
              prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-strong:text-foreground
              prose-ul:text-muted-foreground prose-ol:text-muted-foreground
              prose-li:my-1
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-table:border prose-table:border-border
              prose-th:bg-muted prose-th:p-3 prose-th:text-left prose-th:font-semibold
              prose-td:p-3 prose-td:border-t prose-td:border-border"
            dangerouslySetInnerHTML={{ 
              __html: article.content
                .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
                .replace(/## (.+)/g, '<h2>$1</h2>')
                .replace(/### (.+)/g, '<h3>$1</h3>')
                .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                .replace(/\n\n/g, '</p><p>')
                .replace(/\| (.+) \|/g, (match) => {
                  const cells = match.split('|').filter(c => c.trim());
                  if (cells.some(c => c.includes('---'))) return '';
                  const tag = match.includes('---') ? 'th' : 'td';
                  return `<tr>${cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('')}</tr>`;
                })
            }}
          />

          {/* CTA Box */}
          <div className="mt-10 p-6 bg-primary/10 rounded-xl border border-primary/20">
            <h3 className="text-xl font-bold mb-3">Ready to Sell Your Scrap?</h3>
            <p className="text-muted-foreground mb-4">
              Get the best rates in Kerala with free doorstep pickup from KN Traders. 
              Instant payment via Cash or UPI!
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigate('/book')}>
                Book Free Pickup
              </Button>
              <Button variant="outline" onClick={() => navigate('/rates')}>
                View Current Rates
              </Button>
              <Button variant="ghost" asChild>
                <a href="tel:+919497871067" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Call Now
                </a>
              </Button>
            </div>
          </div>
        </motion.article>

        {/* Related Articles */}
        {relatedArticles.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {relatedArticles.map((related) => (
                <Link key={related.id} to={`/blog/${related.slug}`}>
                  <Card className="h-full hover:shadow-md transition-shadow group">
                    <CardHeader className="pb-2">
                      <Badge variant="outline" className="w-fit mb-2">{related.category}</Badge>
                      <CardTitle className="text-base group-hover:text-primary transition-colors line-clamp-2">
                        {related.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <span className="text-primary text-sm font-medium flex items-center gap-1">
                        Read the full guide <ChevronRight className="h-3 w-3" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Back to Blog */}
        <div className="mt-12 text-center">
          <Button variant="outline" onClick={() => navigate('/blog')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to All Articles
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-muted/50 py-8 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-muted-foreground text-sm">
            © 2026 KN Traders. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Article Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          "headline": article.title,
          "description": article.excerpt,
          "author": {
            "@type": "Organization",
            "name": article.author
          },
          "publisher": {
            "@type": "Organization",
            "name": "KN Traders",
            "logo": {
              "@type": "ImageObject",
              "url": "https://sell-your-scrap.lovable.app/kn-traders-logo.png"
            }
          },
          "datePublished": article.publishedDate,
          "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": `https://sell-your-scrap.lovable.app/blog/${article.slug}`
          }
        })
      }} />
    </div>
  );
}
