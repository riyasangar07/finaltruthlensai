
"use client";

import { useState, useRef, useEffect } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { chatbotFactCheckingAssistant } from "@/ai/flows/chatbot-fact-checking-assistant-flow";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Send, Bot, User, Loader2, Info } from "lucide-react";

export default function ChatbotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const sendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput("");
    
    // Add user message to UI
    const updatedMessagesWithUser = [...messages, { role: "user", message: userMessage }];
    setMessages(updatedMessagesWithUser);
    setLoading(true);

    try {
      // Call the assistant (which now has built-in fallback)
      const { response } = await chatbotFactCheckingAssistant({ message: userMessage });
      
      const assistantMessage = { role: "assistant", message: response };
      setMessages([...updatedMessagesWithUser, assistantMessage]);

      // Save to Firestore (silently and safely)
      try {
        const chatData = {
          userId: user?.uid || null,
          userEmail: user?.email || null,
          userMessage: userMessage || "",
          assistantResponse: response || "",
          createdAt: serverTimestamp(),
        };
        
        // Remove any unintentional undefined values
        const safeChatData = Object.fromEntries(
          Object.entries(chatData).map(([key, value]) => [key, value === undefined ? null : value])
        );

        await addDoc(collection(db, "chat_history"), safeChatData);
      } catch (saveErr) {
        console.error("Failed to save chat to Firestore:", saveErr);
      }
    } catch (err) {
      console.error("Chat error:", err);
      const assistantResponseText = "I encountered an error while processing your request. I can still help you with basics like 'How to spot fake news?' or 'What is clickbait?'";
      
      setMessages([...updatedMessagesWithUser, { 
        role: "assistant", 
        message: assistantResponseText 
      }]);
      
      toast({ 
        variant: "destructive", 
        title: "Communication Error", 
        description: "Falling back to basic assistance mode." 
      });
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "How do I detect fake news?",
    "Explain my last authenticity score",
    "What are clickbait signs?",
    "Recommend trusted news sources",
  ];

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-10rem)] flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-headline gradient-text">TruthLens Assistant</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest">AI Media Literacy Expert</p>
        </div>
        <div className="flex items-center space-x-2 text-xs text-muted-foreground bg-white/5 px-3 py-1 rounded-full border border-white/5">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span>System Active</span>
        </div>
      </div>

      <Card className="flex-1 glass-card overflow-hidden flex flex-col p-0">
        <ScrollArea className="flex-1 p-6">
          <div className="space-y-6 pb-4">
            {messages.length === 0 && (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto border border-primary/20">
                  <Bot className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-headline font-bold">How can I assist you today?</h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  I can explain your reports, guide your fact-checking efforts, and help you identify misinformation patterns.
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-4">
                  {suggestions.map((s) => (
                    <Button 
                      key={s} 
                      variant="outline" 
                      size="sm" 
                      className="text-xs rounded-full border-white/10 hover:border-primary/50" 
                      onClick={() => handleSuggestionClick(s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] flex items-start space-x-3 ${m.role === "user" ? "flex-row-reverse space-x-reverse" : ""}`}>
                  <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-white/10 text-primary"}`}>
                    {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground rounded-tr-none" : "bg-white/5 border border-white/10 rounded-tl-none"}`}>
                    {m.message}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[80%] flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary animate-pulse" />
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 rounded-tl-none">
                    <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  </div>
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>
        </ScrollArea>

        <CardContent className="p-4 border-t border-white/5 bg-secondary/20">
          <form onSubmit={sendMessage} className="flex space-x-2">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about news verification..."
              className="flex-1 bg-background border-white/10 focus-visible:ring-primary/50"
            />
            <Button type="submit" disabled={loading} size="icon" className="shrink-0">
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <p className="text-[10px] text-muted-foreground mt-2 text-center flex items-center justify-center">
            <Info className="w-3 h-3 mr-1" />
            Always cross-verify critical information from multiple official sources.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
