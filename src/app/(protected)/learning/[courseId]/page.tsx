"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, PlayCircle, CheckCircle, BookOpen, Clock } from "lucide-react";

const COURSE_DATA: Record<string, any> = {
  "fake-news-basics": {
    title: "Understanding Fake News",
    level: "Beginner",
    description: "Learn the fundamentals of misinformation and how it impacts society.",
    modules: [
      { id: 1, title: "What is fake news?", duration: "15 min", completed: true },
      { id: 2, title: "Types of misinformation", duration: "20 min", completed: true },
      { id: 3, title: "How fake news spreads", duration: "25 min", completed: true },
      { id: 4, title: "Basic verification checklist", duration: "10 min", completed: true },
    ]
  },
  "media-literacy-mastery": {
    title: "Media Literacy Mastery",
    level: "Intermediate",
    description: "Advanced techniques for critical thinking and analytical news consumption.",
    modules: [
      { id: 1, title: "Source credibility", duration: "20 min", completed: true },
      { id: 2, title: "Bias detection", duration: "30 min", completed: true },
      { id: 3, title: "Headline analysis", duration: "15 min", completed: false },
      { id: 4, title: "Evidence checking", duration: "25 min", completed: false },
      { id: 5, title: "Lateral reading", duration: "20 min", completed: false },
      { id: 6, title: "Visual verification", duration: "30 min", completed: false },
    ]
  },
  "fact-checking-techniques": {
    title: "Fact Checking Techniques",
    level: "Advanced",
    description: "Professional tools and methodologies used by top verification agencies.",
    modules: [
      { id: 1, title: "Reverse image search", duration: "25 min", completed: false },
      { id: 2, title: "Cross-source verification", duration: "30 min", completed: false },
      { id: 3, title: "Claim tracing", duration: "20 min", completed: false },
      { id: 4, title: "Fact-checking tools", duration: "35 min", completed: false },
      { id: 5, title: "Digital forensics intro", duration: "40 min", completed: false },
      { id: 6, title: "Geolocation basics", duration: "30 min", completed: false },
      { id: 7, title: "Metadata analysis", duration: "25 min", completed: false },
      { id: 8, title: "Reporting misinformation", duration: "15 min", completed: false },
    ]
  },
  "ai-misinformation-detection": {
    title: "AI Misinformation Detection",
    level: "Expert",
    description: "Deep dive into identifying deepfakes and AI-generated deceptive content.",
    modules: [
      { id: 1, title: "Deepfake basics", duration: "30 min", completed: false },
      { id: 2, title: "AI-generated text detection", duration: "25 min", completed: false },
      { id: 3, title: "Synthetic image signs", duration: "35 min", completed: false },
      { id: 4, title: "Responsible AI verification", duration: "20 min", completed: false },
      { id: 5, title: "Future of AI misinfo", duration: "30 min", completed: false },
    ]
  }
};

export default function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const course = COURSE_DATA[courseId];

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold font-headline">Course not found</h2>
        <p className="text-muted-foreground">The requested course doesn't exist or has been moved.</p>
        <Button onClick={() => router.push("/learning")}>Return to Learning Center</Button>
      </div>
    );
  }

  const nextModule = course.modules.find((m: any) => !m.completed) || course.modules[0];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Button 
        variant="ghost" 
        onClick={() => router.push("/learning")}
        className="text-muted-foreground hover:text-primary pl-0"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Learning Center
      </Button>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
            {course.level}
          </Badge>
          <span className="text-xs text-muted-foreground">• {course.modules.length} Modules</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold font-headline gradient-text">{course.title}</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          {course.description}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-4">
          <h3 className="text-xl font-bold font-headline flex items-center">
            <BookOpen className="mr-2 w-5 h-5 text-primary" /> Curriculum
          </h3>
          <div className="space-y-3">
            {course.modules.map((module: any) => (
              <Card key={module.id} className="glass-card hover:border-primary/30 transition-all">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${module.completed ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'}`}>
                      {module.completed ? <CheckCircle className="w-5 h-5" /> : <span className="text-xs font-bold">{module.id}</span>}
                    </div>
                    <div>
                      <p className={`font-medium text-sm ${module.completed ? 'text-muted-foreground line-through' : ''}`}>
                        {module.title}
                      </p>
                      <div className="flex items-center text-[10px] text-muted-foreground mt-0.5">
                        <Clock className="w-3 h-3 mr-1" /> {module.duration}
                      </div>
                    </div>
                  </div>
                  {!module.completed && (
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <PlayCircle className="w-5 h-5" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="glass-card bg-primary/5 border-primary/20 sticky top-24">
            <CardHeader>
              <CardTitle className="text-lg">Your Progress</CardTitle>
              <CardDescription>Keep going to earn your certificate.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-between text-xs mb-1">
                <span>Completed</span>
                <span>{course.modules.filter((m: any) => m.completed).length}/{course.modules.length}</span>
              </div>
              <Button className="w-full font-bold group">
                <PlayCircle className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                {nextModule.completed ? "Review Course" : "Continue Learning"}
              </Button>
              <p className="text-[10px] text-muted-foreground text-center italic">
                Next up: {nextModule.title}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
