"use client";

import { use, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CheckCircle, ChevronRight, Clock, BookOpen, ListChecks } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const LESSON_CONTENT: Record<string, Record<string, any>> = {
  "fake-news-basics": {
    "what-is-fake-news": {
      title: "What is fake news?",
      duration: "15 min",
      content: "Fake news is a term often used to refer to fabricated news. This type of news, found in traditional news, social media, or fake news websites, has no basis in fact, but is presented as being factually accurate. It's often used to influence people's views or to push a political agenda.",
      keyPoints: [
        "Fake news is intentionally fabricated information.",
        "It mimics real news formats to deceive readers.",
        "The primary goal is often political manipulation or profit through clicks.",
        "Linguistic markers like sensationalist adjectives are common."
      ]
    },
    "types-of-misinformation": {
      title: "Types of misinformation",
      duration: "20 min",
      content: "Misinformation is a broad term that covers everything from accidental errors to deliberate lies. Common types include satire, misleading content, imposter content, fabricated content, and manipulated content.",
      keyPoints: [
        "Satire: No intention to harm but has potential to fool.",
        "Misleading Content: Misleading use of information to frame an issue.",
        "Imposter Content: Sources are impersonated.",
        "Fabricated Content: New content is 100% false, designed to deceive and do harm."
      ]
    }
  },
  "media-literacy-mastery": {
    "source-credibility": {
      title: "Source Credibility",
      duration: "20 min",
      content: "Evaluating the credibility of a source is the first step in fact-checking. You should look at the 'About' section, the domain name, and the site's history of factual reporting.",
      keyPoints: [
        "Check for transparent ownership and funding.",
        "Verify if the source is specialized in the topic.",
        "Look for a clear editorial policy and correction policy.",
        "Use lateral reading to see what other reputable sources say about the site."
      ]
    }
  }
};

const COURSE_DATA: Record<string, any> = {
  "fake-news-basics": {
    title: "Understanding Fake News",
    modules: [
      { id: "what-is-fake-news", title: "What is fake news?" },
      { id: "types-of-misinformation", title: "Types of misinformation" },
      { id: "how-fake-news-spreads", title: "How fake news spreads" },
      { id: "basic-verification-checklist", title: "Basic verification checklist" },
    ]
  },
  "media-literacy-mastery": {
    title: "Media Literacy Mastery",
    modules: [
      { id: "source-credibility", title: "Source credibility" },
      { id: "bias-detection", title: "Bias detection" },
      { id: "headline-analysis", title: "Headline analysis" },
      { id: "evidence-checking", title: "Evidence checking" },
    ]
  }
};

export default function ModuleDetailPage({ params }: { params: Promise<{ courseId: string; moduleId: string }> }) {
  const { courseId, moduleId } = use(params);
  const router = useRouter();
  const { toast } = useToast();

  const lesson = LESSON_CONTENT[courseId]?.[moduleId];
  const course = COURSE_DATA[courseId];

  const nextModuleId = useMemo(() => {
    if (!course) return null;
    const currentIndex = course.modules.findIndex((m: any) => m.id === moduleId);
    if (currentIndex !== -1 && currentIndex < course.modules.length - 1) {
      return course.modules[currentIndex + 1].id;
    }
    return null;
  }, [course, moduleId]);

  const handleMarkComplete = () => {
    toast({
      title: "Module Completed!",
      description: "Progress saved. Moving back to course overview.",
    });
    router.push(`/learning/${courseId}`);
  };

  const handleNext = () => {
    if (nextModuleId) {
      router.push(`/learning/${courseId}/${nextModuleId}`);
    } else {
      router.push(`/learning/${courseId}`);
    }
  };

  if (!lesson) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold font-headline text-center">Lesson details coming soon!</h2>
        <p className="text-muted-foreground text-center">We are currently building this lesson module for you.</p>
        <Button onClick={() => router.push(`/learning/${courseId}`)}>Back to Course Overview</Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Button 
        variant="ghost" 
        onClick={() => router.push(`/learning/${courseId}`)}
        className="text-muted-foreground hover:text-primary pl-0"
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to {course?.title || "Course"}
      </Button>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-primary bg-primary/5">Lesson</Badge>
              <div className="flex items-center text-xs text-muted-foreground">
                <Clock className="w-3 h-3 mr-1" /> {lesson.duration}
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-headline gradient-text">{lesson.title}</h1>
          </div>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-xl flex items-center">
                <BookOpen className="mr-2 w-5 h-5 text-primary" /> Lesson Content
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
                {lesson.content}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-xl flex items-center">
                <ListChecks className="mr-2 w-5 h-5 text-primary" /> Key Takeaways
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {lesson.keyPoints.map((point: string, i: number) => (
                  <li key={i} className="flex items-start space-x-3 text-sm text-muted-foreground">
                    <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button onClick={handleMarkComplete} className="flex-1 font-bold h-12">
              <CheckCircle className="mr-2 h-4 w-4" /> Mark as Complete
            </Button>
            {nextModuleId && (
              <Button variant="outline" onClick={handleNext} className="flex-1 font-bold h-12">
                Next Module <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="hidden lg:block">
          <Card className="glass-card bg-secondary/20 sticky top-24">
            <CardHeader>
              <CardTitle className="text-sm uppercase tracking-widest text-muted-foreground">Quick Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs font-bold text-primary">Time to Read</p>
                <p className="text-sm">{lesson.duration}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-primary">Category</p>
                <p className="text-sm">Misinformation Basics</p>
              </div>
              <div className="pt-4 border-t border-white/5">
                <p className="text-[10px] text-muted-foreground">Your progress will be automatically saved in the Intelligence Briefing.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
