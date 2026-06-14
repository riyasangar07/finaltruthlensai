"use client";

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Globe, Search, ExternalLink, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useState } from "react";

const TRUSTED_SOURCES = [
  { name: "Reuters Fact Check", url: "https://www.reuters.com/fact-check", description: "Global standard for impartial reporting and real-time verification." },
  { name: "AP News Verification", url: "https://apnews.com/hub/ap-fact-check", description: "Associated Press deep-dives into viral misinformation." },
  { name: "BBC Verify", url: "https://www.bbc.com/news/verify", description: "The BBC's dedicated division for identifying deepfakes and fake news." },
  { name: "PIB Fact Check", url: "https://factcheck.pib.gov.in/", description: "Official Government of India verification portal for state-related news." },
  { name: "WHO Mythbusters", url: "https://www.who.int/emergencies/diseases/novel-coronavirus-2019/advice-for-public/myth-busters", description: "Global health misinformation monitoring by the World Health Organization." },
  { name: "Poynter / IFCN", url: "https://www.poynter.org/ifcn/", description: "The International Fact-Checking Network code of principles." },
];

export default function FactCheckHub() {
  const [search, setSearch] = useState("");

  const filtered = TRUSTED_SOURCES.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline gradient-text">Fact-Check Hub</h1>
          <p className="text-muted-foreground">Directory of world-class verification agencies and trusted news sources.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search sources..." 
            className="pl-10 bg-secondary/30 border-white/10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((source, i) => (
          <Card key={i} className="glass-card hover:neon-border transition-all flex flex-col">
            <CardHeader className="pb-2">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Globe className="w-5 h-5 text-primary" />
              </div>
              <CardTitle className="text-xl font-headline">{source.name}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {source.description}
              </p>
            </CardContent>
            <div className="p-6 pt-0 mt-auto">
              <Button variant="outline" className="w-full text-xs h-9 border-white/10 hover:bg-primary hover:text-white" onClick={() => window.open(source.url, '_blank')}>
                Visit Source <ExternalLink className="ml-2 w-3 h-3" />
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="glass-card bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center text-primary">
            <ShieldCheck className="mr-2 w-6 h-6" /> Source Verification Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-sm">Check the 'About Us' section</p>
                <p className="text-xs text-muted-foreground">Is the organization transparent about its funding and leadership?</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-sm">Verify the Author</p>
                <p className="text-xs text-muted-foreground">Search for the writer&apos;s credentials and other published work.</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-sm">Examine the URL</p>
                <p className="text-xs text-muted-foreground">Does the domain look suspicious (e.g., .co.co instead of .com)?</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              <div>
                <p className="font-bold text-sm">Cross-Reference Images</p>
                <p className="text-xs text-muted-foreground">Use Google Reverse Image Search to see if the photo is old or manipulated.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
