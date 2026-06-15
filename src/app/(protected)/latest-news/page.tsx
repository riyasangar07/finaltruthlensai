
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, ExternalLink, ShieldCheck, Globe, Info, Clock, Newspaper } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Article = {
  title: string;
  source: string;
  description: string;
  url: string;
  publishedAt: string;
  category: string;
};

export default function LatestNewsPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("technology");
  const { toast } = useToast();
  const router = useRouter();

  const fetchNews = async (cat: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/latest-news?category=${cat}`);
      const data = await res.json();
      if (data.success) {
        setArticles(data.articles);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.error || "Could not load latest news.",
        });
      }
    } catch (err) {
      console.error("Fetch news failed:", err);
      toast({
        variant: "destructive",
        title: "Network Error",
        description: "Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(category);
  }, [category]);

  const handleAnalyze = (article: Article) => {
    const textToAnalyze = `${article.title} ${article.description}`;
    router.push(`/analyzer?text=${encodeURIComponent(textToAnalyze)}`);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline gradient-text">Latest News</h1>
          <p className="text-muted-foreground">Stay updated with current headlines across trusted categories.</p>
        </div>
        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 h-8 px-4 flex items-center gap-2">
          <Clock className="w-3 h-3" />
          Live Headlines
        </Badge>
      </div>

      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-4 text-blue-500">
        <Info className="w-5 h-5 mt-0.5 shrink-0" />
        <div className="text-sm">
          <p className="font-bold">Fact-Check Information</p>
          <p className="opacity-80">
            TruthLens shows headlines from external sources. Always verify important claims using multiple trusted sources.
          </p>
        </div>
      </div>

      <Tabs defaultValue="technology" onValueChange={setCategory} className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-12 mb-8 glass border-white/5">
          <TabsTrigger value="sports" className="text-xs sm:text-sm font-bold">Sports</TabsTrigger>
          <TabsTrigger value="technology" className="text-xs sm:text-sm font-bold">Technology</TabsTrigger>
          <TabsTrigger value="business" className="text-xs sm:text-sm font-bold">Business</TabsTrigger>
          <TabsTrigger value="health" className="text-xs sm:text-sm font-bold">Health</TabsTrigger>
        </TabsList>

        <div className="min-h-[400px] relative">
          {loading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
              <p className="text-muted-foreground animate-pulse font-medium">Fetching the latest headlines...</p>
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-20 space-y-4">
              <Globe className="w-16 h-16 text-muted-foreground/20 mx-auto" />
              <p className="text-muted-foreground">No news found for this category right now.</p>
              <Button variant="outline" onClick={() => fetchNews(category)}>Try Again</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {articles.map((article, i) => (
                <Card key={i} className="glass-card hover:border-primary/50 transition-all flex flex-col h-full overflow-hidden group">
                  <div className="h-1 w-full bg-primary/20 group-hover:bg-primary transition-colors" />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="outline" className="text-[10px] uppercase tracking-widest bg-secondary/30">
                        {article.category}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                         <Clock className="w-3 h-3" />
                         {new Date(article.publishedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <CardTitle className="text-lg font-bold leading-tight line-clamp-2 min-h-[3rem]">
                      {article.title}
                    </CardTitle>
                    <p className="text-[11px] font-bold text-primary mt-1 uppercase tracking-wider">{article.source}</p>
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed italic">
                      {article.description || "No description available for this headline."}
                    </p>
                  </CardContent>
                  <CardFooter className="grid grid-cols-1 gap-2 p-4 pt-0">
                    <Button 
                      variant="default" 
                      className="w-full text-xs font-bold h-9" 
                      asChild
                    >
                      <a href={article.url} target="_blank" rel="noopener noreferrer">
                        Learn More <ExternalLink className="ml-2 w-3 h-3" />
                      </a>
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full text-xs font-bold h-9 border-primary/20 text-primary hover:bg-primary/10"
                      onClick={() => handleAnalyze(article)}
                    >
                      <ShieldCheck className="mr-2 w-3 h-3" /> Analyze This News
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </Tabs>
      
      <div className="text-center pt-8 border-t border-white/5">
        <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-medium flex items-center justify-center gap-2">
          <Newspaper className="w-3 h-3" />
          Content provided by Global RSS Feeds
        </p>
      </div>
    </div>
  );
}
