"use client";

import { use, useMemo } from "react";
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
      { id: "what-is-fake-news", title: "What is fake news?", duration: "15 min", completed: true },
      { id: "types-of-misinformation", title: "Types of misinformation", duration: "20 min", completed: true },
      { id: "how-fake-news-spreads", title: "How fake news spreads", duration: "25 min", completed: true },
      { id: "basic-verification-checklist", title: "Basic verification checklist", duration: "10 min", completed: true },
    ]
  },
  "media-literacy-mastery": {
    title: "Media Literacy Mastery",
    level: "Intermediate",
    description: "Advanced techniques for critical thinking and analytical news consumption.",
    modules: [
      { id: "source-credibility", title: "Source credibility", duration: "20 min", completed: true },
      { id: "bias-detection", title: "Bias detection", duration: "30 min", completed: true },
      { id: "headline-analysis", title: "Headline analysis", duration: "15 min", completed: false },
      { id: "evidence-checking", title: "Evidence checking", duration: "25 min", completed: false },
      { id: "lateral-reading", title: "Lateral reading", duration: "20 min", completed: false },
      { id: "visual-verification", title: "Visual verification", duration: "30 min", completed: false },
    ]
  },
  "fact-checking-techniques": {
    title: "Fact Checking Techniques",
    level: "Advanced",
    description: "Professional tools and methodologies used by top verification agencies.",
    modules: [
      { id: "reverse-image-search", title: "Reverse image search", duration: "25 min", completed: false },
      { id: "cross-source-verification", title: "Cross-source verification", duration: "30 min", completed: false },
      { id: "claim-tracing", title: "Claim tracing", duration: "20 min", completed: false },
      { id: "fact-checking-tools", title: "Fact-checking tools", duration: "35 min", completed: false },
    ]
  },
  "ai-misinformation-detection": {
    title: "AI Misinformation Detection",
    level: "Expert",
    description: "Deep dive into identifying deepfakes and AI-generated deceptive content.",
    modules: [
      { id: "deepfake-basics", title: "Deepfake basics", duration: "30 min", completed: false },
      { id: "ai-text-detection", title: "AI-generated text detection", duration: "25 min", completed: false },
      { id: "synthetic-image-signs", title: "Synthetic image signs", duration: "35 min", completed: false },
      { id: "responsible-ai-verification", title: "Responsible AI verification", duration: "20 min", completed: false },
    ]
  }
};

export default function CourseDetailPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  const router = useRouter();
  const course = COURSE_DATA[courseId];

  const nextModule = useMemo(() => {
    if (!course) return null;
    return course.modules.find((m: any) => !m.completed) || course.modules[0];
  }, [course]);

  const progress = useMemo(() => {
    if (!course) return 0;
    const completedCount = course.modules.filter((m: any) => m.completed).length;
    return Math.round((completedCount / course.modules.length) * 100);
  }, [course]);

  const buttonText = useMemo(() => {
    if (progress === 100) return "Review Course";
    if (progress === 0) return "Start Learning";
    return "Resume";
  }, [progress]);

  const handleCourseAction = () => {
    if (nextModule) {
      router.push(`/learning/${courseId}/${nextModule.id}`);
    }
  };

  const handleModuleClick = (moduleId: string) => {
    router.push(`/learning/${courseId}/${moduleId}`);
  };

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold font-headline">Course not found</h2>
        <p className="text-muted-foreground">The requested course doesn't exist or has been moved.</p>
        <Button onClick={() => router.push("/learning")}>Return to Learning Center</Button>
      </div>
    );
  }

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
            {course.modules.map((module: any, idx: number) => (
              <Card 
                key={module.id} 
                className="glass-card hover:border-primary/50 transition-all cursor-pointer group"
                onClick={() => handleModuleClick(module.id)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${module.completed ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'}`}>
                      {module.completed ? <CheckCircle className="w-5 h-5" /> : <span className="text-xs font-bold">{idx + 1}</span>}
                    </div>
                    <div>
                      <p className={`font-medium text-sm group-hover:text-primary transition-colors ${module.completed ? 'text-muted-foreground line-through' : ''}`}>
                        {module.title}
                      </p>
                      <div className="flex items-center text-[10px] text-muted-foreground mt-0.5">
                        <Clock className="w-3 h-3 mr-1" /> {module.duration}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <PlayCircle className="w-5 h-5" />
                  </Button>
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
              <Button onClick={handleCourseAction} className="w-full font-bold group">
                <PlayCircle className="mr-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                {buttonText}
              </Button>
              {nextModule && !nextModule.completed && (
                <p className="text-[10px] text-muted-foreground text-center italic">
                  Next up: {nextModule.title}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
