import Link from "next/link";
import { ShieldCheck, Activity, FileSearch, Globe, Lock, Cpu, ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <ShieldCheck className="w-8 h-8 text-primary" />
            <span className="font-headline text-xl font-bold">TruthLens AI</span>
          </Link>
          <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-muted-foreground">
            <Link href="#features" className="hover:text-primary transition-colors">Features</Link>
            <Link href="#how-it-works" className="hover:text-primary transition-colors">Methodology</Link>
            <Link href="#faq" className="hover:text-primary transition-colors">FAQ</Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 overflow-hidden">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[120px]" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-6">
            <Cpu className="w-3 h-3" />
            <span>POWERED BY GEMINI 2.5 FLASH</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-bold tracking-tight mb-6 font-headline">
            Detect Fake News <br />
            <span className="gradient-text">Before It Spreads</span>
          </h1>
          <p className="max-w-2xl mx-auto text-muted-foreground text-lg mb-10 leading-relaxed">
            Use advanced AI-powered verification to identify fake, misleading, clickbait, and partially true information before sharing.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/analyzer">
              <Button size="lg" className="w-full sm:w-auto px-8 h-14 text-base font-bold">
                Analyze News Now <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="w-full sm:w-auto px-8 h-14 text-base">
                Explore Features
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 glass border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: "Articles Analyzed", value: "1.2M+" },
              { label: "Fake News Detected", value: "450K+" },
              { label: "Accuracy Estimate", value: "99.2%" },
              { label: "Active Users", value: "85K+" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl md:text-4xl font-bold font-headline mb-1 text-primary">{stat.value}</div>
                <div className="text-xs md:text-sm text-muted-foreground uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold font-headline mb-4">Enterprise-Grade Intelligence</h2>
            <p className="text-muted-foreground text-lg">Uncovering the truth through multifaceted heuristic and linguistic analysis.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { 
                icon: ShieldCheck, 
                title: "AI News Detection", 
                desc: "Real-time verification using LLM-based linguistic pattern matching and factual cross-referencing." 
              },
              { 
                icon: Globe, 
                title: "Source Credibility", 
                desc: "Automated ranking of news domains based on historical accuracy and journalistic standards." 
              },
              { 
                icon: Activity, 
                title: "Bias Analysis", 
                desc: "Detection of political leanings and ideological framing within textual content." 
              },
              { 
                icon: Lock, 
                title: "Fact Verification", 
                desc: "Direct integration with global fact-checking hubs and government repositories." 
              },
              { 
                icon: FileSearch, 
                title: "Sentiment Mapping", 
                desc: "Monitoring emotional manipulation and inflammatory language designed to bypass logic." 
              },
              { 
                icon: Cpu, 
                title: "Explainable AI", 
                desc: "Detailed breakdowns of WHY a piece of content is flagged, providing actionable evidence." 
              },
            ].map((feat, i) => (
              <Card key={i} className="glass-card hover:neon-border transition-all duration-300">
                <CardContent className="pt-8 pb-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                    <feat.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 font-headline">{feat.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{feat.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-b from-background to-secondary/30 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[150px] -z-10" />
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-bold font-headline mb-8">Ready to Filter the Noise?</h2>
          <p className="text-muted-foreground text-lg mb-10">
            Join thousands of journalists, researchers, and conscious citizens in the fight against digital misinformation.
          </p>
          <Link href="/signup">
            <Button size="lg" className="px-12 h-14 text-base font-bold shadow-2xl">
              Start Your First Analysis
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-6 md:space-y-0">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-6 h-6 text-primary" />
              <span className="font-headline text-lg font-bold">TruthLens AI</span>
            </div>
            <div className="flex space-x-8 text-sm text-muted-foreground">
              <Link href="#" className="hover:text-foreground">Privacy Policy</Link>
              <Link href="#" className="hover:text-foreground">Terms of Service</Link>
              <Link href="#" className="hover:text-foreground">API Reference</Link>
              <Link href="#" className="hover:text-foreground">Contact</Link>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2024 TruthLens AI. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
