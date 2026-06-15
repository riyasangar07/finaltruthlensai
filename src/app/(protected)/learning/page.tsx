
"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { GraduationCap, PlayCircle, BookOpen, Award, CheckCircle, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LearningPage() {
  const router = useRouter();

  const courses = [
    { 
      id: "fake-news-basics",
      title: "Understanding Fake News", 
      level: "Beginner", 
      modulesCount: 4, 
      progress: 100,
      description: "Learn the fundamentals of misinformation and how it impacts society."
    },
    { 
      id: "media-literacy-mastery",
      title: "Media Literacy Mastery", 
      level: "Intermediate", 
      modulesCount: 6, 
      progress: 45,
      description: "Advanced techniques for critical thinking and analytical news consumption."
    },
    { 
      id: "fact-checking-techniques",
      title: "Fact Checking Techniques", 
      level: "Advanced", 
      modulesCount: 8, 
      progress: 0,
      description: "Professional tools and methodologies used by top verification agencies."
    },
    { 
      id: "ai-misinformation-detection",
      title: "AI Misinformation Detection", 
      level: "Expert", 
      modulesCount: 5, 
      progress: 0,
      description: "Deep dive into identifying deepfakes and AI-generated deceptive content."
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline gradient-text">Learning Center</h1>
          <p className="text-muted-foreground">Boost your media literacy with expert-led verification courses.</p>
        </div>
        <div className="flex items-center space-x-2">
          <Link href="/learning/achievements">
            <Button variant="outline" className="h-10 border-white/10 hover:border-primary/50">
              <Trophy className="mr-2 h-4 w-4 text-yellow-500" /> View My Achievements
            </Button>
          </Link>
          <div className="hidden lg:flex items-center space-x-4 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
            <Award className="w-6 h-6 text-yellow-500" />
            <div className="text-left">
              <p className="text-[10px] text-muted-foreground uppercase">Expert Level</p>
              <p className="text-sm font-bold">Misinfo Guardian</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {courses.map((course, i) => (
          <Card key={i} className="glass-card hover:border-primary/50 transition-all overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] uppercase font-bold text-primary tracking-widest">{course.level}</span>
                {course.progress === 100 && <CheckCircle className="w-5 h-5 text-green-500" />}
              </div>
              <CardTitle className="text-xl font-headline font-bold">{course.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {course.description}
              </p>
              <div className="space-y-2">
                <div className="flex justify-between text-xs mb-1">
                  <span>Course Progress</span>
                  <span>{course.progress}%</span>
                </div>
                <Progress value={course.progress} className="h-1.5" />
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                  <span className="flex items-center"><BookOpen className="w-3 h-3 mr-1" /> {course.modulesCount} Modules</span>
                </div>
                <Button 
                  size="sm" 
                  variant={course.progress > 0 && course.progress < 100 ? "outline" : "default"} 
                  className="text-xs h-9"
                  onClick={() => router.push(`/learning/${course.id}`)}
                >
                  <PlayCircle className="mr-2 h-4 w-4" /> {course.progress === 100 ? "Review" : course.progress > 0 ? "Resume" : "Start Learning"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="p-8 rounded-2xl glass-card bg-gradient-to-r from-primary/10 to-purple-500/10 border border-white/10 flex flex-col md:flex-row items-center gap-8">
        <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center shrink-0">
          <GraduationCap className="w-10 h-10 text-primary" />
        </div>
        <div className="text-center md:text-left flex-1">
          <h2 className="text-2xl font-bold font-headline mb-2">Become a TruthLens Certified Researcher</h2>
          <p className="text-muted-foreground text-sm max-w-xl">
            Complete all intermediate courses and quizzes to unlock the advanced verification toolkit and priority AI analysis quotas.
          </p>
        </div>
        <Link href="/mini-quiz">
          <Button className="font-bold">Take a Quiz Now</Button>
        </Link>
      </div>
    </div>
  );
}
