"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Search, Trash2, ExternalLink, Calendar, ShieldAlert, Loader2 } from "lucide-react";
import Link from "next/link";

export default function HistoryPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, "analysis_reports"), where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      const data: any[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      // Client-side sort to avoid composite index error
      setReports(data.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || 0;
        const timeB = b.createdAt?.toMillis?.() || 0;
        return timeB - timeA;
      }));
    } catch (err) {
      console.error(err);
      toast({ variant: "destructive", title: "Fetch failed", description: "Could not load history." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [user]);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "analysis_reports", id));
      setReports(reports.filter(r => r.id !== id));
      toast({ title: "Report deleted" });
    } catch (err) {
      toast({ variant: "destructive", title: "Delete failed" });
    }
  };

  const getVerdictColor = (v: string) => {
    switch (v) {
      case "Likely True": return "text-green-500 bg-green-500/10 border-green-500/20";
      case "Likely Fake": return "text-red-500 bg-red-500/10 border-red-500/20";
      case "Misleading": return "text-orange-500 bg-orange-500/10 border-orange-500/20";
      default: return "text-blue-500 bg-blue-500/10 border-blue-500/20";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-headline gradient-text">Analysis History</h1>
          <p className="text-muted-foreground">Your complete record of verified news content.</p>
        </div>
        <Link href="/analyzer">
          <Button variant="outline" size="sm">
            <Search className="mr-2 h-4 w-4" /> New Scan
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Retrieving analysis history...</p>
        </div>
      ) : reports.length === 0 ? (
        <Card className="glass-card py-20 text-center">
          <ShieldAlert className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-muted-foreground mb-4">You haven&apos;t analyzed any content yet.</p>
          <Link href="/analyzer">
            <Button>Verify Your First Article</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4">
          {reports.map((report) => (
            <Card key={report.id} className="glass-card hover:border-primary/30 transition-all overflow-hidden">
              <div className="flex flex-col md:flex-row items-stretch md:items-center p-6 gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline" className={getVerdictColor(report.verdict)}>
                      {report.verdict}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {report.createdAt?.toMillis ? new Date(report.createdAt.toMillis()).toLocaleDateString() : 'Just now'}
                    </span>
                  </div>
                  <h3 className="font-bold truncate text-lg pr-4">{report.inputText}</h3>
                </div>
                
                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0 border-white/5">
                  <div className="text-center md:text-right pr-4 border-r border-white/10">
                    <p className="text-[10px] text-muted-foreground uppercase">Confidence</p>
                    <p className="text-xl font-bold font-headline text-primary">
                      {report.confidenceScore}%
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link href={`/report/${report.id}`}>
                      <Button variant="ghost" size="icon" className="hover:text-primary">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(report.id)} className="hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
