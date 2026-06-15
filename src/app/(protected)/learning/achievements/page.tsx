
"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Award, History, Brain, Star, Loader2, ArrowLeft, Calendar, ClipboardCheck } from "lucide-react";
import Link from "next/link";

export default function AchievementsPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [quizHistory, setQuizHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        // Fetch user profile stats
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setProfile(userSnap.data());
        }

        // Fetch quiz history
        const q = query(collection(db, "quiz_results"), where("userId", "==", user.uid));
        const snapshot = await getDocs(q);
        const history: any[] = [];
        snapshot.forEach((doc) => {
          history.push({ id: doc.id, ...doc.data() });
        });

        // Client-side sort
        setQuizHistory(history.sort((a, b) => {
          const timeA = a.createdAt?.toMillis?.() || 0;
          const timeB = b.createdAt?.toMillis?.() || 0;
          return timeB - timeA;
        }));
      } catch (err) {
        console.error("Error fetching achievements:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const getBadgeInfo = (points: number) => {
    if (points >= 500) return { label: "TruthLens Champion", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/20" };
    if (points >= 200) return { label: "Smart Verifier", color: "bg-primary/20 text-primary border-primary/20" };
    if (points >= 50) return { label: "Awareness Builder", color: "bg-blue-500/20 text-blue-500 border-blue-500/20" };
    return { label: "Beginner Learner", color: "bg-muted-foreground/10 text-muted-foreground border-muted-foreground/10" };
  };

  const badge = getBadgeInfo(profile?.totalQuizPoints || 0);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Loading achievements...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/learning">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold font-headline gradient-text">My Achievements</h1>
            <p className="text-muted-foreground">Track your progress and media literacy milestones.</p>
          </div>
        </div>
        <Link href="/mini-quiz">
          <Button className="font-bold">
            <Brain className="mr-2 h-4 w-4" /> Take a Quiz
          </Button>
        </Link>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        <Card className="glass-card md:col-span-1 text-center py-8">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 border-2 border-primary/20">
            <Trophy className="w-12 h-12 text-primary" />
          </div>
          <Badge className={`mb-2 ${badge.color}`}>{badge.label}</Badge>
          <h3 className="text-3xl font-bold font-headline">{profile?.totalQuizPoints || 0}</h3>
          <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Total Points</p>
        </Card>

        <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="text-xs text-muted-foreground font-bold">ATTEMPTS</span>
              </div>
              <p className="text-3xl font-bold">{profile?.quizAttempts || 0}</p>
              <p className="text-[10px] text-muted-foreground uppercase">Quizzes Completed</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <ClipboardCheck className="w-5 h-5 text-green-500" />
                <span className="text-xs text-muted-foreground font-bold">LATEST SCORE</span>
              </div>
              <p className="text-3xl font-bold">{profile?.lastQuizScore || 0}/10</p>
              <p className="text-[10px] text-muted-foreground uppercase">Recent Questions Correct</p>
            </CardContent>
          </Card>
          <Card className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Award className="w-5 h-5 text-primary" />
                <span className="text-xs text-muted-foreground font-bold">SUCCESS RATE</span>
              </div>
              <p className="text-3xl font-bold">{profile?.lastQuizPercentage || 0}%</p>
              <p className="text-[10px] text-muted-foreground uppercase">Last Attempt Percentage</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <History className="mr-2 w-5 h-5 text-primary" /> Quiz History
          </CardTitle>
          <CardDescription>Review your past quiz performances.</CardDescription>
        </CardHeader>
        <CardContent>
          {quizHistory.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardCheck className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground">No quiz attempts yet. Start your first quiz today!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {quizHistory.map((quiz) => (
                <div key={quiz.id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold">Media Awareness Quiz</p>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3 mr-1" />
                        {quiz.createdAt?.toMillis ? new Date(quiz.createdAt.toMillis()).toLocaleDateString() : 'Date unknown'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-right hidden sm:block">
                      <p className="text-[10px] text-muted-foreground uppercase">Score</p>
                      <p className="font-bold">{quiz.correctAnswers}/{quiz.totalQuestions}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground uppercase">Earned</p>
                      <p className="font-bold text-primary">+{quiz.pointsEarned} pts</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-center pb-8">
        <p className="text-sm text-muted-foreground italic">
          "Complete quizzes and courses to increase your achievement points and unlock new truth-seeking levels."
        </p>
      </div>
    </div>
  );
}
