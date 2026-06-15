
"use client";

import { useEffect, useState, use } from "react";
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  ShieldCheck, 
  FileDown, 
  Bookmark, 
  Share2, 
  Scale, 
  Info, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  ArrowLeft,
  Search,
  AlertTriangle,
  Lightbulb,
  ExternalLink,
  Globe,
  Database,
  FileText
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import Link from "next/link";

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const { toast } = useToast();
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const docRef = doc(db, "analysis_reports", id);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          setReport(snapshot.data());
          
          if (user) {
            const bookmarkRef = doc(db, "bookmarks", `${user.uid}_${id}`);
            const bSnapshot = await getDoc(bookmarkRef);
            setIsBookmarked(bSnapshot.exists());
          }
        }
      } catch (err) {
        console.error("Fetch report error:", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchReport();
  }, [id, user]);

  const handleExportPDF = () => {
    window.print();
  };

  const toggleBookmark = async () => {
    if (!user || !report) return;
    setActionLoading(true);
    try {
      const bookmarkRef = doc(db, "bookmarks", `${user.uid}_${id}`);
      if (isBookmarked) {
        await deleteDoc(bookmarkRef);
        toast({ title: "Bookmark removed" });
      } else {
        await setDoc(bookmarkRef, {
          userId: user.uid,
          reportId: id,
          inputText: report.inputText,
          verdict: report.verdict,
          confidenceScore: report.confidenceScore,
          createdAt: serverTimestamp(),
        });
        toast({ title: "Report bookmarked" });
      }
      setIsBookmarked(!isBookmarked);
    } catch (err) {
      console.error("Toggle bookmark error:", err);
      toast({ variant: "destructive", title: "Action failed", description: "Could not update bookmark." });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
      <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
      <p className="text-muted-foreground">Generating Intelligence Report...</p>
    </div>
  );

  if (!report) return (
    <div className="text-center py-20">
      <h2 className="text-2xl font-bold font-headline mb-4">Report Not Found</h2>
      <p className="text-muted-foreground mb-8">The verification report you are looking for does not exist or has been deleted.</p>
      <Link href="/history">
        <Button>Return to History</Button>
      </Link>
    </div>
  );

  const scoreData = [
    { name: "Confidence", value: report.confidenceScore },
    { name: "Remainder", value: 100 - report.confidenceScore },
  ];

  const getVerdictColor = (v: string) => {
    switch (v) {
      case "Likely True": return "bg-green-500 text-white border-green-600";
      case "Likely Fake": return "bg-red-500 text-white border-red-600";
      case "Misleading": return "bg-orange-500 text-white border-orange-600";
      case "Satire/Opinion": return "bg-purple-500 text-white border-purple-600";
      default: return "bg-blue-500 text-white border-blue-600";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 print:m-0 print:p-0 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-4">
          <Link href="/history">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-headline font-bold">Verification Report</h1>
            <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Ref ID: {id}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={toggleBookmark} 
            disabled={actionLoading}
            className={isBookmarked ? "text-primary border-primary bg-primary/10" : ""}
          >
            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bookmark className={`mr-2 h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />}
            {isBookmarked ? 'Saved' : 'Save'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigator.share?.({ title: 'TruthLens Report', url: window.location.href })}>
            <Share2 className="mr-2 h-4 w-4" /> Share
          </Button>
          <Button size="sm" onClick={handleExportPDF}>
            <FileDown className="mr-2 h-4 w-4" /> Export PDF
          </Button>
        </div>
      </div>

      {report.extractionWarning && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-4 text-yellow-500">
          <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm">
            <p className="font-bold">Partial Analysis Warning</p>
            <p className="opacity-80">{report.extractionWarning}</p>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card className="glass-card overflow-hidden">
            <div className={`h-2 w-full ${getVerdictColor(report.verdict).split(' ')[0]}`} />
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="relative w-48 h-48 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={scoreData}
                        innerRadius={65}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="hsl(var(--primary))" />
                        <Cell fill="rgba(255,255,255,0.05)" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold font-headline">{report.confidenceScore}%</span>
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest">Confidence</span>
                  </div>
                </div>

                <div className="flex-1 space-y-6 w-full text-center md:text-left">
                  <div>
                    <Badge className={`text-lg px-4 py-1 mb-2 font-headline uppercase ${getVerdictColor(report.verdict)}`}>
                      {report.verdict}
                    </Badge>
                    <h2 className="text-xl font-bold mt-4 leading-snug">
                      {report.summary}
                    </h2>
                  </div>

                  {report.inputType === 'file' && report.inputFileName && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center md:justify-start">
                      <FileText className="w-3 h-3 text-primary" />
                      <span className="truncate max-w-[200px] font-bold">Source File: {report.inputFileName}</span>
                    </div>
                  )}

                  {report.isFallback && !report.extractionWarning && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 flex items-center gap-3 text-yellow-500 text-xs">
                      <AlertTriangle className="w-4 h-4" />
                      AI verification is limited. Displaying linguistic pattern analysis.
                    </div>
                  )}

                  {report.inputType === 'url' && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center md:justify-start">
                      <Globe className="w-3 h-3" />
                      <span className="truncate max-w-[200px]">{report.sourceDomain || 'URL Content'}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <ShieldCheck className="mr-2 w-5 h-5 text-primary" /> Comprehensive Explanation
              </CardTitle>
              <CardDescription>Logical reasoning for the analysis verdict.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {report.explanation}
              </div>
            </CardContent>
          </Card>

          {report.sourceAnalysis && (
            <Card className="glass-card border-blue-500/20 bg-blue-500/5">
              <CardHeader>
                <CardTitle className="flex items-center text-xl text-blue-400">
                  <Database className="mr-2 w-5 h-5" /> Source & Publication Analysis
                </CardTitle>
                <CardDescription>Investigation of the origin and platform context.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground leading-relaxed italic">
                  {report.sourceAnalysis}
                </div>
              </CardContent>
            </Card>
          )}

          {report.researchLinks && report.researchLinks.length > 0 && (
            <Card className="glass-card border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Globe className="mr-2 w-5 h-5 text-primary" /> Research More
                </CardTitle>
                <CardDescription>Open these links to verify the claim from more sources.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {report.researchLinks.map((link: any, i: number) => (
                  <Button 
                    key={i} 
                    variant="outline" 
                    asChild 
                    className="w-full justify-start text-xs h-auto py-3 px-4 bg-background/50 hover:bg-primary/10 border-white/5 hover:border-primary/50 transition-all"
                  >
                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                      <Search className="w-3 h-3 mr-2 text-primary" />
                      <span className="flex-1 text-left">{link.label}</span>
                      <ExternalLink className="w-3 h-3 ml-2 opacity-30" />
                    </a>
                  </Button>
                ))}
                <p className="col-span-full text-[10px] text-muted-foreground mt-2 italic flex items-start gap-1.5">
                  <Info className="w-3 h-3 mt-0.5 shrink-0" />
                  These links help you verify the topic manually. Always compare multiple trusted sources before sharing.
                </p>
              </CardContent>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="glass-card border-red-500/20 bg-red-500/5">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center text-red-500">
                  <AlertCircle className="mr-2 w-4 h-4" /> Red Flags Detected
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {report.redFlags?.length > 0 ? report.redFlags.map((flag: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="text-red-500 font-bold">•</span> {flag}
                  </div>
                )) : (
                  <p className="text-xs italic opacity-50">No critical red flags found.</p>
                )}
              </CardContent>
            </Card>

            <Card className="glass-card border-green-500/20 bg-green-500/5">
              <CardHeader>
                <CardTitle className="text-sm font-bold flex items-center text-green-500">
                  <CheckCircle2 className="mr-2 w-4 h-4" /> Credibility Signals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {report.evidenceSignals?.length > 0 ? report.evidenceSignals.map((sig: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                    <span className="text-green-500 font-bold">•</span> {sig}
                  </div>
                )) : (
                  <p className="text-xs italic opacity-50">No strong evidence signals detected.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader className="pb-4">
              <div className="text-sm uppercase tracking-wider text-muted-foreground flex items-center font-bold">
                <Lightbulb className="w-4 h-4 mr-2 text-yellow-500" /> Recommendation
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed italic">
                "{report.recommendation}"
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-4">
              <div className="text-sm uppercase tracking-wider text-muted-foreground flex items-center font-bold">
                <Scale className="w-4 h-4 mr-2 text-primary" /> Fact-Check Checklist
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.factCheckChecklist?.map((item: string, i: number) => (
                <div key={i} className="flex items-center gap-3 p-2 rounded bg-white/5 border border-white/5">
                  <div className="w-4 h-4 rounded-full border border-primary/50 shrink-0" />
                  <span className="text-xs text-muted-foreground">{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2">
              <div className="text-sm font-bold flex items-center">
                <Info className="mr-2 w-4 h-4 text-blue-400" /> Analyzed Content
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground italic line-clamp-[10] leading-relaxed">
                &quot;{report.inputText}&quot;
              </p>
              {report.inputFileName && (
                <p className="mt-2 text-[10px] text-primary font-bold">
                  Analyzed File: {report.inputFileName}
                </p>
              )}
              {report.articleTitle && (
                <p className="mt-2 text-[10px] text-primary font-bold">
                  Title: {report.articleTitle}
                </p>
              )}
            </CardContent>
          </Card>

          <div className="p-4 rounded-xl bg-primary/5 border border-primary/10 text-center">
            <p className="text-[10px] uppercase text-muted-foreground mb-1">Analysis Date</p>
            <p className="text-sm font-bold font-headline">
              {report.createdAt?.toMillis ? new Date(report.createdAt.toMillis()).toLocaleString() : 'Just now'}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 text-center text-[10px] text-muted-foreground border-t border-white/5 print:block hidden">
        This report is generated by TruthLens AI Verification Engine. Verified reports are intended for media literacy purposes only.
      </div>
    </div>
  );
}
