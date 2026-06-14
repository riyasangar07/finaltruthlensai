"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ShieldAlert, FileText, Bookmark, Scale, TrendingUp, Search, AlertCircle, CheckCircle2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, fake: 0, saved: 0, avgConfidence: 0 });
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const reportsRef = collection(db, "analysis_reports");
        const q = query(reportsRef, where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        
        let fakeCount = 0;
        let totalConfidence = 0;
        const reports: any[] = [];
        
        snapshot.forEach((doc) => {
          const data = doc.data();
          if (data.verdict === "Likely Fake" || data.verdict === "Misleading") fakeCount++;
          totalConfidence += data.confidenceScore || 0;
          reports.push({ id: doc.id, ...data });
        });

        // Client-side sort to avoid index creation requirements
        const sortedHistory = reports.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        }).slice(0, 5);

        setStats({
          total: snapshot.size,
          fake: fakeCount,
          saved: reports.length,
          avgConfidence: snapshot.size > 0 ? Math.round(totalConfidence / snapshot.size) : 0
        });
        setHistory(sortedHistory);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const trendData = [
    { day: "Mon", score: 65 },
    { day: "Tue", score: 72 },
    { day: "Wed", score: 68 },
    { day: "Thu", score: 85 },
    { day: "Fri", score: 78 },
    { day: "Sat", score: 90 },
    { day: "Sun", score: 82 },
  ];

  const statCards = [
    { label: "Total Analyses", value: stats.total, icon: FileText, color: "text-blue-500" },
    { label: "High Risk Flags", value: stats.fake, icon: ShieldAlert, color: "text-red-500" },
    { label: "Saved Reports", value: stats.saved, icon: Bookmark, color: "text-purple-500" },
    { label: "Avg Confidence", value: `${stats.avgConfidence}%`, icon: Scale, color: "text-green-500" },
  ];

  const getVerdictBadgeColor = (v: string) => {
    switch (v) {
      case "Likely True": return "text-green-500 bg-green-500/10";
      case "Likely Fake": return "text-red-500 bg-red-500/10";
      case "Misleading": return "text-orange-500 bg-orange-500/10";
      default: return "text-blue-500 bg-blue-500/10";
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline gradient-text">Intelligence Briefing</h1>
          <p className="text-muted-foreground">Welcome back, {user?.displayName}. Here is your verification summary.</p>
        </div>
        <Link href="/analyzer">
          <Button className="font-bold">
            <Search className="mr-2 w-4 h-4" /> Start New Analysis
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <Card key={i} className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-2 rounded-lg bg-white/5 ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <div className="text-3xl font-bold font-headline">{stat.value}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 glass-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <TrendingUp className="mr-2 w-5 h-5 text-primary" /> Risk Mitigation Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <XAxis dataKey="day" stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#4b5563" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}
                    itemStyle={{ color: 'hsl(var(--primary))' }}
                  />
                  <Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg">Recent Analysis</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-16 w-full bg-white/5 animate-pulse rounded-lg" />)}
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>No reports found.</p>
                <Link href="/analyzer" className="text-primary text-sm hover:underline">Verify your first article</Link>
              </div>
            ) : (
              history.map((report) => (
                <Link key={report.id} href={`/report/${report.id}`} className="block group">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 group-hover:border-primary/50 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate pr-4">{report.inputText}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] px-1.5 rounded-sm font-bold uppercase ${getVerdictBadgeColor(report.verdict)}`}>
                          {report.verdict}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {report.createdAt?.toMillis ? new Date(report.createdAt.toMillis()).toLocaleDateString() : 'Just now'}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs font-bold text-primary shrink-0">
                      {report.confidenceScore}%
                    </div>
                  </div>
                </Link>
              ))
            )}
            <Link href="/history" className="block text-center pt-2">
              <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground hover:text-primary">
                View All History
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
