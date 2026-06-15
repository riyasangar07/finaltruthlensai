
"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, addDoc, doc, updateDoc, increment, serverTimestamp, setDoc, getDoc } from "firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Brain, Trophy, CheckCircle2, XCircle, RotateCcw, ArrowRight, ClipboardCheck } from "lucide-react";
import Link from "next/link";

const QUIZ_QUESTIONS = [
  {
    question: "What should you check first before sharing a viral news message?",
    options: [
      { id: "A", text: "Number of likes" },
      { id: "B", text: "Source credibility" },
      { id: "C", text: "Font style" },
      { id: "D", text: "Emoji count" }
    ],
    correct: "B"
  },
  {
    question: "Which of these is a red flag for fake news?",
    options: [
      { id: "A", text: "Official source link" },
      { id: "B", text: "Author name" },
      { id: "C", text: "Share immediately before it is deleted" },
      { id: "D", text: "Published date" }
    ],
    correct: "C"
  },
  {
    question: "What does fact-checking mean?",
    options: [
      { id: "A", text: "Believing viral posts" },
      { id: "B", text: "Verifying information using trusted sources" },
      { id: "C", text: "Sharing quickly" },
      { id: "D", text: "Reading only headlines" }
    ],
    correct: "B"
  },
  {
    question: "Which source is usually more reliable?",
    options: [
      { id: "A", text: "Random WhatsApp forward" },
      { id: "B", text: "Unknown blog" },
      { id: "C", text: "Official government or verified news website" },
      { id: "D", text: "Anonymous social media post" }
    ],
    correct: "C"
  },
  {
    question: "What should you do if news seems shocking?",
    options: [
      { id: "A", text: "Share fast" },
      { id: "B", text: "Ignore source" },
      { id: "C", text: "Verify from multiple trusted sources" },
      { id: "D", text: "Believe immediately" }
    ],
    correct: "C"
  },
  {
    question: "What is a 'Deepfake'?",
    options: [
      { id: "A", text: "A very long article" },
      { id: "B", text: "Synthetic media where a person's likeness is replaced" },
      { id: "C", text: "A secure password" },
      { id: "D", text: "An encrypted email" }
    ],
    correct: "B"
  },
  {
    question: "What is the primary goal of 'Clickbait'?",
    options: [
      { id: "A", text: "To provide deep analysis" },
      { id: "B", text: "To encourage users to click a link using sensationalism" },
      { id: "C", text: "To save server bandwidth" },
      { id: "D", text: "To educate the public" }
    ],
    correct: "B"
  },
  {
    question: "What is 'Confirmation Bias'?",
    options: [
      { id: "A", text: "A technical error in news apps" },
      { id: "B", text: "The tendency to search for information that confirms one's beliefs" },
      { id: "C", text: "A type of internet connection" },
      { id: "D", text: "Verified news status" }
    ],
    correct: "B"
  },
  {
    question: "What does 'Lateral Reading' involve?",
    options: [
      { id: "A", text: "Reading an article very slowly" },
      { id: "B", text: "Checking what other reputable sites say about a source" },
      { id: "C", text: "Reading from right to left" },
      { id: "D", text: "Reading only the conclusion" }
    ],
    correct: "B"
  },
  {
    question: "Which of these is a reputable fact-checking organization?",
    options: [
      { id: "A", text: "Anonymous News Group" },
      { id: "B", text: "Reuters Fact Check" },
      { id: "C", text: "Viral Hub" },
      { id: "D", text: "Daily Rumors" }
    ],
    correct: "B"
  }
];

export default function MiniQuizPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quizResult, setQuizResult] = useState<any>(null);

  const handleAnswerSelect = (value: string) => {
    setAnswers({ ...answers, [currentStep]: value });
  };

  const nextStep = () => {
    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < QUIZ_QUESTIONS.length) {
      toast({
        variant: "destructive",
        title: "Incomplete Quiz",
        description: "Please answer all questions before submitting."
      });
      return;
    }

    setLoading(true);
    let correctCount = 0;
    QUIZ_QUESTIONS.forEach((q, idx) => {
      if (answers[idx] === q.correct) {
        correctCount++;
      }
    });

    const percentage = (correctCount / QUIZ_QUESTIONS.length) * 100;
    const pointsEarned = correctCount * 10;
    const wrongAnswers = QUIZ_QUESTIONS.length - correctCount;

    let message = "";
    if (percentage >= 90) message = "Excellent! You are a TruthLens Champion.";
    else if (percentage >= 70) message = "Great work! You have strong awareness.";
    else if (percentage >= 50) message = "Good attempt. Keep learning.";
    else message = "Keep practicing. Review the Learning Center.";

    const resultData = {
      userId: user?.uid || null,
      userEmail: user?.email || null,
      score: correctCount,
      totalQuestions: QUIZ_QUESTIONS.length,
      correctAnswers: correctCount,
      wrongAnswers: wrongAnswers,
      pointsEarned: pointsEarned,
      percentage: percentage,
      createdAt: serverTimestamp(),
    };

    try {
      // Save to quiz_results safely
      const safeResultData = Object.fromEntries(
        Object.entries(resultData).map(([key, value]) => [key, value === undefined ? null : value])
      );
      await addDoc(collection(db, "quiz_results"), safeResultData);

      // Update user achievement points
      if (user) {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          await updateDoc(userRef, {
            totalQuizPoints: increment(pointsEarned),
            quizAttempts: increment(1),
            lastQuizScore: correctCount,
            lastQuizPercentage: percentage,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(userRef, {
            uid: user.uid,
            fullName: user.displayName || "TruthLens User",
            email: user.email || "",
            totalQuizPoints: pointsEarned,
            quizAttempts: 1,
            lastQuizScore: correctCount,
            lastQuizPercentage: percentage,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      setQuizResult({
        correctCount,
        percentage,
        pointsEarned,
        message,
        wrongAnswers
      });
      setShowResult(true);
      toast({ title: "Quiz Submitted!", description: `You earned ${pointsEarned} points.` });
    } catch (err) {
      console.error("Quiz submission error:", err);
      toast({ variant: "destructive", title: "Submission Failed", description: "Could not save quiz results." });
    } finally {
      setLoading(false);
    }
  };

  const resetQuiz = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowResult(false);
    setQuizResult(null);
  };

  const currentQuestion = QUIZ_QUESTIONS[currentStep];
  const progress = ((currentStep + 1) / QUIZ_QUESTIONS.length) * 100;

  if (showResult && quizResult) {
    return (
      <div className="max-w-2xl mx-auto space-y-8 py-12">
        <Card className="glass-card neon-border overflow-hidden">
          <CardHeader className="text-center bg-primary/5 pb-8">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-10 h-10 text-primary" />
            </div>
            <CardTitle className="text-3xl font-headline font-bold">Quiz Results</CardTitle>
            <CardDescription className="text-lg text-primary font-medium mt-2">
              {quizResult.message}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                <p className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Score</p>
                <p className="text-3xl font-bold font-headline">{quizResult.correctCount}/{QUIZ_QUESTIONS.length}</p>
              </div>
              <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-center">
                <p className="text-[10px] uppercase text-muted-foreground font-bold mb-1">Points Earned</p>
                <p className="text-3xl font-bold font-headline text-primary">+{quizResult.pointsEarned}</p>
              </div>
              <div className="bg-green-500/5 p-4 rounded-xl border border-green-500/10 text-center text-green-500">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <p className="text-[10px] uppercase font-bold">Correct</p>
                </div>
                <p className="text-2xl font-bold">{quizResult.correctCount}</p>
              </div>
              <div className="bg-red-500/5 p-4 rounded-xl border border-red-500/10 text-center text-red-500">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <XCircle className="w-3 h-3" />
                  <p className="text-[10px] uppercase font-bold">Wrong</p>
                </div>
                <p className="text-2xl font-bold">{quizResult.wrongAnswers}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm mb-1">
                <span>Success Rate</span>
                <span>{quizResult.percentage}%</span>
              </div>
              <Progress value={quizResult.percentage} className="h-2" />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-4 p-8 pt-0">
            <Button onClick={resetQuiz} variant="outline" className="flex-1 font-bold h-12">
              <RotateCcw className="mr-2 h-4 w-4" /> Retake Quiz
            </Button>
            <Link href="/learning/achievements" className="flex-1">
              <Button className="w-full font-bold h-12">
                View Achievements <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl md:text-5xl font-bold font-headline mb-4 gradient-text">Media Literacy Quiz</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Test your skills in identifying misinformation and understanding digital news verification.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-end text-sm text-muted-foreground">
          <p className="font-medium">Question {currentStep + 1} of {QUIZ_QUESTIONS.length}</p>
          <p className="font-bold text-primary">{Math.round(progress)}% Complete</p>
        </div>
        <Progress value={progress} className="h-1.5" />
      </div>

      <Card className="glass-card neon-border overflow-hidden min-h-[400px] flex flex-col">
        <CardHeader className="pb-8">
          <div className="flex items-center space-x-2 text-primary mb-4">
            <Brain className="w-5 h-5" />
            <span className="text-xs font-bold uppercase tracking-widest">Media Awareness Challenge</span>
          </div>
          <CardTitle className="text-2xl font-headline font-bold leading-tight">
            {currentQuestion.question}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 p-6 pt-0">
          <RadioGroup 
            value={answers[currentStep]} 
            onValueChange={handleAnswerSelect}
            className="grid gap-4"
          >
            {currentQuestion.options.map((option) => (
              <Label
                key={option.id}
                className={`flex items-center space-x-3 p-4 rounded-xl border transition-all cursor-pointer ${
                  answers[currentStep] === option.id 
                    ? 'bg-primary/10 border-primary text-primary' 
                    : 'bg-secondary/20 border-white/5 hover:border-white/20'
                }`}
              >
                <RadioGroupItem value={option.id} id={option.id} className="sr-only" />
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                  answers[currentStep] === option.id ? 'bg-primary border-primary text-primary-foreground' : 'border-white/10 text-muted-foreground'
                }`}>
                  {option.id}
                </div>
                <span className="text-base font-medium leading-tight">{option.text}</span>
              </Label>
            ))}
          </RadioGroup>
        </CardContent>
        <CardFooter className="flex items-center justify-between p-6 border-t border-white/5 bg-secondary/10">
          <Button 
            variant="ghost" 
            onClick={prevStep} 
            disabled={currentStep === 0}
            className="font-bold"
          >
            Previous
          </Button>
          
          <div className="flex items-center gap-2">
            {currentStep < QUIZ_QUESTIONS.length - 1 ? (
              <Button 
                onClick={nextStep} 
                disabled={!answers[currentStep]}
                className="px-8 font-bold"
              >
                Next <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button 
                onClick={handleSubmit} 
                disabled={loading || !answers[currentStep]}
                className="px-8 font-bold bg-green-600 hover:bg-green-700 text-white"
              >
                {loading ? "Submitting..." : "Submit Quiz"}
                {!loading && <ClipboardCheck className="ml-2 h-4 w-4" />}
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>

      <div className="text-center">
        <p className="text-xs text-muted-foreground flex items-center justify-center gap-2">
          <Trophy className="w-3 h-3 text-yellow-500" />
          Each correct answer earns you 10 achievement points.
        </p>
      </div>
    </div>
  );
}
