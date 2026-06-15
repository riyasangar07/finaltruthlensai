
"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { analyzeNewsContent } from "@/lib/analyzer";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription,
  CardFooter 
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  Link as LinkIcon, 
  FileText, 
  Mic, 
  MicOff,
  Loader2, 
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  AlertCircle,
  File as FileIcon,
  Upload,
  X,
  FileSearch
} from "lucide-react";

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

function AnalyzerContent() {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  
  // Voice states
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef<any>(null);

  // File states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileText, setFileText] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const [isExtractingFile, setIsExtractingFile] = useState(false);

  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    // Handle pre-filled text from query params (e.g. from Latest News)
    const prefilledText = searchParams.get("text");
    if (prefilledText) {
      setText(prefilledText);
      toast({ title: "News Loaded", description: "Content from headline is ready for analysis." });
    }
  }, [searchParams, toast]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const extractPdfText = async (file: File): Promise<string> => {
    const pdfjsLib = await import("pdfjs-dist");
    
    // Set up worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    let fullText = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();

      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ");

      fullText += pageText + "\n\n";
    }

    if (!fullText.trim()) {
      throw new Error("No readable text found in this PDF. It may be scanned or image-based.");
    }

    return fullText.trim();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFileError("");
    setSelectedFile(file);
    setFileName(file.name);
    setIsExtractingFile(true);

    try {
      if (file.size > 10 * 1024 * 1024) {
        throw new Error("File size should be less than 10 MB.");
      }

      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        const textContent = await file.text();
        setFileText(textContent);
        setText(textContent); // Also sync with main text for editing
      } else if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        const extractedText = await extractPdfText(file);
        setFileText(extractedText);
        setText(extractedText); // Also sync with main text for editing
      } else {
        throw new Error("Unsupported file type. Please upload a PDF or TXT file.");
      }
      
      toast({ title: "File Uploaded", description: `Successfully extracted text from ${file.name}` });
    } catch (error: any) {
      console.error("File extraction error:", error);
      setFileError(error.message || "Could not extract text from file.");
      setSelectedFile(null);
      setFileName("");
    } finally {
      setIsExtractingFile(false);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setFileText("");
    setFileName("");
    setFileError("");
  };

  const startVoiceInput = () => {
    if (typeof window === "undefined") return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError("Voice input is not supported in this browser. Please use Chrome.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;

      recognition.lang = "en-IN";
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceError("");
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setText(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error("Voice recognition error:", event.error);
        if (event.error === 'not-allowed') {
          setVoiceError("Microphone permission denied. Please allow microphone access from browser settings.");
        } else {
          setVoiceError("Could not access microphone or recognize speech. Please try again.");
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error("Speech recognition start failed:", err);
      setVoiceError("Failed to initialize voice recognition.");
    }
  };

  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleAnalysis = async (type: string) => {
    let inputContent = "";
    if (type === "url") inputContent = url;
    else if (type === "file") inputContent = fileText;
    else inputContent = text;
    
    if (!inputContent.trim()) {
      toast({ 
        variant: "destructive", 
        title: "Input Required", 
        description: type === "url" ? "Please enter a URL to analyze." : type === "file" ? "Please upload a file to analyze." : "Please enter or speak news content to analyze." 
      });
      return;
    }

    setLoading(true);
    setLoadingStep(type === "url" ? "Extracting article from URL..." : type === "file" ? "Scanning file content..." : "Analyzing content patterns...");
    
    try {
      const result = await analyzeNewsContent(inputContent, type, { fileName: type === "file" ? fileName : undefined });
      
      setLoadingStep("Saving verification report...");
      
      const reportData = {
        userId: user?.uid || null,
        inputText: inputContent || "",
        inputType: type, 
        verdict: result.verdict || "Unverified",
        confidenceScore: result.confidenceScore ?? 0,
        summary: result.summary || "",
        explanation: result.explanation || "",
        sourceAnalysis: result.sourceAnalysis || "",
        evidenceSignals: result.evidenceSignals || [],
        redFlags: result.redFlags || [],
        factCheckChecklist: result.factCheckChecklist || [],
        recommendation: result.recommendation || "",
        researchLinks: result.researchLinks || [],
        inputUrl: result.inputUrl || null,
        inputFileName: result.inputFileName || null,
        sourceDomain: result.sourceDomain || null,
        articleTitle: result.articleTitle || null,
        articleDescription: (result as any).articleDescription || null,
        extractedContent: (result as any).extractedContent || null,
        extractionWarning: result.extractionWarning || null,
        isFallback: !!result.isFallback,
        createdAt: serverTimestamp(),
      };

      // Ensure no undefined values for Firestore
      const safeReportData = Object.fromEntries(
        Object.entries(reportData).map(([key, value]) => [key, value === undefined ? null : value])
      );

      try {
        const reportRef = await addDoc(collection(db, "analysis_reports"), safeReportData);
        toast({ title: "Analysis Complete", description: "Your verification report is ready." });
        router.push(`/report/${reportRef.id}`);
      } catch (saveError: any) {
        console.error("Failed to save analysis report to Firestore:", saveError);
        toast({ 
          variant: "destructive", 
          title: "Save Failed", 
          description: "Your analysis was successful, but we couldn't save it to your history. Please check your connection." 
        });
      }
    } catch (err: any) {
      console.error("Analysis Error:", err);
      toast({ 
        variant: "destructive", 
        title: "Analysis Failed", 
        description: err.message || "An error occurred during verification." 
      });
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl md:text-5xl font-bold font-headline mb-4 gradient-text">TruthLens Analyzer</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Verify headlines, articles, documents or social media posts with professional fact-checking intelligence.
        </p>
      </div>

      <Card className="glass-card neon-border">
        <CardContent className="p-6">
          <Tabs defaultValue="text" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8 h-12">
              <TabsTrigger value="text" className="text-xs sm:text-sm font-bold">
                <FileText className="mr-2 w-4 h-4" /> Text
              </TabsTrigger>
              <TabsTrigger value="url" className="text-xs sm:text-sm font-bold">
                <LinkIcon className="mr-2 w-4 h-4" /> URL
              </TabsTrigger>
              <TabsTrigger value="voice" className="text-xs sm:text-sm font-bold">
                <Mic className="mr-2 w-4 h-4" /> Voice
              </TabsTrigger>
              <TabsTrigger value="file" className="text-xs sm:text-sm font-bold">
                <FileSearch className="mr-2 w-4 h-4" /> File
              </TabsTrigger>
            </TabsList>

            <TabsContent value="text" className="space-y-4">
              <Textarea 
                placeholder="Paste news headline or full article text here..." 
                className="min-h-[250px] bg-secondary/30 border-white/10 text-lg leading-relaxed focus:ring-primary/50"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <Button 
                onClick={() => handleAnalysis("text")} 
                className="w-full h-14 text-lg font-bold group overflow-hidden" 
                disabled={loading}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {loadingStep || "Deep Scanning Content..."}
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Sparkles className="mr-2 h-5 w-5 group-hover:animate-pulse" />
                    Start Truth Verification
                  </div>
                )}
              </Button>
            </TabsContent>

            <TabsContent value="url" className="space-y-4">
              <Input 
                type="url" 
                placeholder="https://example.com/news-article" 
                className="h-14 bg-secondary/30 border-white/10"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <Button onClick={() => handleAnalysis("url")} className="w-full h-14 text-lg font-bold" disabled={loading}>
                {loading ? (
                   <div className="flex items-center justify-center">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {loadingStep || "Accessing URL..."}
                  </div>
                ) : (
                  <div className="flex items-center">
                    <Search className="mr-2 h-5 w-5" /> Analyze Source URL
                  </div>
                )}
              </Button>
              <p className="text-[10px] text-muted-foreground italic text-center">
                Note: Some websites may block automatic extraction. If it fails, please paste the article text manually.
              </p>
            </TabsContent>

            <TabsContent value="voice" className="text-center py-8 space-y-6">
              <div className="space-y-4">
                <div className="relative inline-block">
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto transition-all duration-300 ${isListening ? 'bg-primary/20 scale-110 shadow-[0_0_20px_rgba(59,130,246,0.5)]' : 'bg-primary/10 border border-primary/20'}`}>
                    <Mic className={`w-12 h-12 ${isListening ? 'text-primary animate-pulse' : 'text-primary'}`} />
                  </div>
                  {isListening && (
                    <div className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-primary"></span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-headline font-bold">
                    {isListening ? "Listening to your claim..." : "Analyze with Voice"}
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    Speak the news claim clearly. TruthLens will convert your voice into text before analyzing.
                  </p>
                </div>
              </div>

              {voiceError && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm p-4 rounded-xl flex items-center gap-3 max-w-md mx-auto">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{voiceError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex justify-center gap-4">
                  {!isListening ? (
                    <Button onClick={startVoiceInput} size="lg" className="px-8 h-12 font-bold">
                      <Mic className="mr-2 w-4 h-4" /> Start Voice Input
                    </Button>
                  ) : (
                    <Button onClick={stopVoiceInput} variant="destructive" size="lg" className="px-8 h-12 font-bold animate-pulse">
                      <MicOff className="mr-2 w-4 h-4" /> Stop Listening
                    </Button>
                  )}
                </div>

                {text && (
                  <div className="space-y-4 pt-4">
                    <div className="text-left p-4 bg-secondary/20 border border-white/5 rounded-xl max-w-2xl mx-auto">
                      <p className="text-[10px] uppercase text-muted-foreground font-bold mb-2">Transcribed Text Preview</p>
                      <p className="text-lg italic leading-relaxed">"{text}"</p>
                    </div>
                    <Button 
                      onClick={() => handleAnalysis("voice")} 
                      className="w-full max-w-2xl h-14 text-lg font-bold" 
                      disabled={loading || isListening}
                    >
                      {loading ? (
                        <div className="flex items-center justify-center">
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Analyzing Voice Claim...
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Sparkles className="mr-2 h-5 w-5" /> Analyze Voice Text
                        </div>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="file" className="space-y-6 py-4">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto border border-primary/20">
                  <Upload className="w-8 h-8 text-primary" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-headline font-bold">Analyze File or PDF</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    Upload a news article, report, or text file. TruthLens will extract the text for analysis.
                  </p>
                </div>
              </div>

              {!selectedFile ? (
                <div className="relative group">
                  <input
                    type="file"
                    accept=".txt,.pdf"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    id="file-upload"
                  />
                  <label 
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-white/10 rounded-2xl bg-secondary/20 group-hover:bg-secondary/30 group-hover:border-primary/50 transition-all"
                  >
                    <Upload className="w-8 h-8 text-muted-foreground mb-2 group-hover:text-primary transition-colors" />
                    <span className="text-sm font-medium">Click or drag file here</span>
                    <span className="text-[10px] text-muted-foreground mt-1 uppercase tracking-widest">PDF, TXT (Max 10MB)</span>
                  </label>
                </div>
              ) : (
                <div className="p-4 bg-secondary/30 border border-primary/30 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <FileIcon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold truncate max-w-[200px] sm:max-w-xs">{fileName}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">Ready for Analysis</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={clearFile} className="hover:bg-destructive/10 hover:text-destructive">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              {fileError && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-xs p-4 rounded-xl flex items-center gap-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}

              {isExtractingFile && (
                <div className="flex items-center justify-center space-x-2 text-sm text-primary animate-pulse py-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Extracting text from document...</span>
                </div>
              )}

              <Button 
                onClick={() => handleAnalysis("file")} 
                className="w-full h-14 text-lg font-bold" 
                disabled={loading || isExtractingFile || !fileText}
              >
                {loading ? (
                   <div className="flex items-center justify-center">
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {loadingStep || "Analyzing Document..."}
                  </div>
                ) : (
                  <div className="flex items-center">
                    <FileSearch className="mr-2 h-5 w-5" /> Analyze Document Content
                  </div>
                )}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="glass-card bg-green-500/5 border-green-500/10">
          <CardHeader>
            <div className="text-sm font-bold flex items-center text-green-500 px-6 pt-6">
              <ShieldCheck className="mr-2 w-4 h-4" /> Verification Standards
            </div>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2 p-6">
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Mentions official government or news agencies (AP, Reuters).</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Contains specific dates and verifiable locations.</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Uses neutral, objective language without excessive adjectives.</li>
          </CardContent>
        </Card>

        <Card className="glass-card bg-red-500/5 border-red-500/10">
          <CardHeader>
            <div className="text-sm font-bold flex items-center text-red-500 px-6 pt-6">
              <AlertTriangle className="mr-2 w-4 h-4" /> Misinformation Signals
            </div>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground space-y-2 p-6">
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Excessive use of exclamation marks and ALL CAPS text.</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Highly inflammatory or emotionally charged vocabulary.</li>
            <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 shrink-0" /> Lack of primary sources or citation of "secret" information.</li>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AnalyzerPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center py-20 min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground">Initializing Analyzer...</p>
      </div>
    }>
      <AnalyzerContent />
    </Suspense>
  );
}
