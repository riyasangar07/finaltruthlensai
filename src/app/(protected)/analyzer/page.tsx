"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { analyzeNewsContent } from "@/lib/analyzer";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  Link as LinkIcon, 
  FileText, 
  Mic, 
  Loader2, 
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  ChevronRight
} from "lucide-react";

export default function AnalyzerPage() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleAnalysis = async (type: string) => {
    const inputContent = type === "text" ? text : url;
    if (!inputContent.trim()) {
      toast({ variant: "destructive", title: "Input Required", description: "Please enter news content or a URL to analyze." });
      return;
    }

    setLoading(true);
    setLoadingStep(type === "url" ? "Extracting article from URL..." : "Analyzing content patterns...");
    
    try {
      if (type === "url") {
        // Step-by-step feedback for URL
        setLoadingStep("Extracting article from URL...");
      }

      const result = await analyzeNewsContent(inputContent, type);
      
      setLoadingStep("Saving verification report...");
      
      const reportRef = await addDoc(collection(db, "analysis_reports"), {
        userId: user?.uid,
        inputText: inputContent,
        inputType: type,
        ...result,
        createdAt: serverTimestamp(),
      });

      toast({ title: "Analysis Complete", description: "Your verification report is ready." });
      router.push(`/report/${reportRef.id}`);
    } catch (err: any) {
      console.error("Analysis Error:", err);
      toast({ 
        variant: "destructive", 
        title: "Analysis Failed", 
        description: err.message || "An error occurred during verification. Please paste text manually." 
      });
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl md:text-5xl font-bold font-headline mb-4 gradient-text">TruthLens Analyzer</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Verify headlines, articles, or social media posts with professional fact-checking intelligence.
        </p>
      </div>

      <Card className="glass-card neon-border">
        <CardContent className="p-6">
          <Tabs defaultValue="text" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8 h-12">
              <TabsTrigger value="text" className="text-sm font-bold">
                <FileText className="mr-2 w-4 h-4" /> Text
              </TabsTrigger>
              <TabsTrigger value="url" className="text-sm font-bold">
                <LinkIcon className="mr-2 w-4 h-4" /> URL
              </TabsTrigger>
              <TabsTrigger value="voice" className="text-sm font-bold">
                <Mic className="mr-2 w-4 h-4" /> Voice
              </TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="space-y-4">
              <Textarea 
                placeholder="Paste news headline or full article text here..." 
                className="min-h-[250px] bg-secondary/30 border-white/10 text-lg leading-relaxed focus:ring-primary/50"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <Button 
                onClick={() => handleAnalysis("text")} 
                className="w-full h-14 text-lg font-bold group overflow-hidden" 
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {loadingStep || "Deep Scanning Content..."}
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Sparkles className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                    Start Truth Verification
                  </div>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="url" className="space-y-4">
              <Input 
                type="url" 
                placeholder="https://example.com/news-article" 
                className="h-14 bg-secondary/30 border-white/10"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <Button onClick={() => handleAnalysis("url")} className="w-full h-14 text-lg font-bold" disabled={loading}>
                {loading ? (
                   <div className="flex items-center justify-center">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {loadingStep || "Accessing URL..."}
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Search className="mr-2 h-5 w-5" /> Analyze Source URL
                  </div>
                )}
              </Button>
              <p className="text-[10px] text-muted-foreground italic text-center">
                Note: Some websites may block automatic extraction. If it fails, please paste the article text manually.
              </p>
            </TabsContent>

            <TabsContent value="voice" className="text-center py-12">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 border border-primary/20">
                <Mic className="w-10 h-10 text-primary" />
              </div>
              <p className="text-muted-foreground mb-6">Voice analysis is currently in experimental beta.</p>
              <Button variant="outline" disabled>Start Recording</Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="glass-card bg-green-500/5 border-green-500/10">
          <CardHeader>
            <div className="text-sm font-bold flex items-center text-green-500 px-6 pt-6">
              <ShieldCheck className="mr-2 w-4 h-4" /> Verification Standards
            </div>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2 p-6">
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Mentions official government or news agencies (AP, Reuters).</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Contains specific dates and verifiable locations.</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Uses neutral, objective language without excessive adjectives.</li>
          </CardContent>
        </Card>

        <Card className="glass-card bg-red-500/5 border-red-500/10">
          <CardHeader>
            <div className="text-sm font-bold flex items-center text-red-500 px-6 pt-6">
              <AlertTriangle className="mr-2 w-4 h-4" /> Misinformation Signals
            </div>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2 p-6">
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Excessive use of exclamation marks and ALL CAPS text.</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Highly inflammatory or emotionally charged vocabulary.</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Lack of primary sources or citation of "secret" information.</li>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}