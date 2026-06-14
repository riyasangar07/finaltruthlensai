"use client";

import { useEffect, useState, use } from "react";
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ShieldCheck, FileDown, Bookmark, Share2, Scale, Info, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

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
          
          // Check if bookmarked
          const bookmarkRef = doc(db, "bookmarks", `${user?.uid}_${id}`);
          const bSnapshot = await getDoc(bookmarkRef);
          setIsBookmarked(bSnapshot.exists());
        }
      } catch (err) {
        console.error("Fetch report error:", err);
      } finally {
        setLoading(false);
      }
    };
    if (user && id) fetchReport();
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
          classification: report.classification,
          authenticityScore: report.authenticityScore,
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
      <p className="text-muted-foreground">Loading Intelligence Report...</p>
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
    { name: "Authenticity", value: report.authenticityScore },
    { name: "Remainder", value: 100 - report.authenticityScore },
  ];

  const getClassificationColor = (c: string) => {
    switch (c) {
      case "Real": return "bg-green-500/20 text-green-500 border-green-500/30";
      case "Fake": return "bg-red-500/20 text-red-500 border-red-500/30";
      case "Misleading": return "bg-orange-500/20 text-orange-500 border-orange-500/30";
      case "Clickbait": return "bg-purple-500/20 text-purple-500 border-purple-500/30";
      default: return "bg-blue-500/20 text-blue-500 border-blue-500/30";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 print:m-0 print:p-0">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-headline font-bold">Verification Report</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">ID: {id}</p>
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

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card className="glass-card overflow-hidden">
            <div className={`h-2 w-full ${report.riskLevel === 'High' ? 'bg-red-500' : report.riskLevel === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`} />
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="relative w-48 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={scoreData}
                        innerRadius={60}
                        outerRadius={80}
                        startAngle={180}
                        endAngle={0}
                        dataKey="value"
                      >
                        <Cell fill="hsl(var(--primary))" />
                        <Cell fill="rgba(255,255,255,0.05)" />
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
                    <span className="text-4xl font-bold font-headline">{report.authenticityScore}%</span>
                    <span className="text-[10px] uppercase text-muted-foreground tracking-widest">Authenticity</span>
                  </div>
                </div>

                <div className="flex-1 space-y-6 w-full">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold font-headline tracking-tight">{report.classification}</h2>
                      <div className="flex items-center mt-2 space-x-2">
                        <Badge variant="outline" className={getClassificationColor(report.classification)}>
                          {report.classification}
                        </Badge>
                        <span className="text-xs text-muted-foreground">• {report.confidence} Confidence</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground uppercase mb-1">Risk Level</p>
                      <Badge className={report.riskLevel === 'High' ? 'bg-red-500' : report.riskLevel === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}>
                        {report.riskLevel}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase mb-1">Source Credibility</p>
                      <div className="flex items-center space-x-2">
                        <Scale className="w-4 h-4 text-primary" />
                        <span className="font-bold">{report.sourceCredibilityScore}/100</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase mb-1">Bias Detected</p>
                      <div className="flex items-center space-x-2">
                        <Scale className="w-4 h-4 text-primary" />
                        <span className="font-bold">{report.bias}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center">
                <ShieldCheck className="mr-2 w-5 h-5 text-primary" /> AI Explanation
              </CardTitle>
              <CardDescription>Comprehensive reasoning for the verification results.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {report.explanation}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Suspicious Elements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-bold text-red-400">Suspicious Keywords</p>
                <div className="flex flex-wrap gap-2">
                  {report.suspiciousKeywords.length > 0 ? report.suspiciousKeywords.map((k: string) => (
                    <Badge key={k} variant="outline" className="text-[10px] bg-red-500/5">{k}</Badge>
                  )) : <span className="text-xs italic opacity-50">No critical keywords found</span>}
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-xs font-bold text-orange-400">Clickbait Indicators</p>
                <div className="flex flex-wrap gap-2">
                  {report.clickbaitIndicators.length > 0 ? report.clickbaitIndicators.map((k: string) => (
                    <Badge key={k} variant="outline" className="text-[10px] bg-orange-500/5">{k}</Badge>
                  )) : <span className="text-xs italic opacity-50">None detected</span>}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-bold text-purple-400">Emotional Manipulation</p>
                <div className="flex flex-wrap gap-2">
                  {report.emotionalManipulationTerms.length > 0 ? report.emotionalManipulationTerms.map((k: string) => (
                    <Badge key={k} variant="outline" className="text-[10px] bg-purple-500/5">{k}</Badge>
                  )) : <span className="text-xs italic opacity-50">Clean linguistic tone</span>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold flex items-center">
                <Info className="mr-2 w-4 h-4 text-blue-400" /> Original Input
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground italic line-clamp-6">
                &quot;{report.inputText}&quot;
              </p>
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
        This report is AI-assisted and should be verified with trusted official sources. TruthLens AI Verification Report © 2024.
      </div>
    </div>
  );
}
