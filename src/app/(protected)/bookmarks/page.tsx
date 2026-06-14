"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Bookmark, Trash2, ExternalLink, Calendar, Loader2, Search } from "lucide-react";
import Link from "next/link";

export default function BookmarksPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchBookmarks = async () => {
    if (!user) return;
    try {
      const q = query(collection(db, "bookmarks"), where("userId", "==", user.uid));
      const snapshot = await getDocs(q);
      const data: any[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      // Client-side sort to avoid composite index error
      setBookmarks(data.sort((a, b) => {
        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;
        return timeB - timeA;
      }));
    } catch (err) {
      console.error("Fetch bookmarks error:", err);
      toast({ variant: "destructive", title: "Fetch failed", description: "Could not load bookmarks." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, [user]);

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "bookmarks", id));
      setBookmarks(bookmarks.filter(b => b.id !== id));
      toast({ title: "Bookmark removed" });
    } catch (err) {
      toast({ variant: "destructive", title: "Delete failed" });
    }
  };

  const getClassificationColor = (c: string) => {
    switch (c) {
      case "Real": return "text-green-500 bg-green-500/10";
      case "Fake": return "text-red-500 bg-red-500/10";
      case "Misleading": return "text-orange-500 bg-orange-500/10";
      case "Clickbait": return "text-purple-500 bg-purple-500/10";
      default: return "text-blue-500 bg-blue-500/10";
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline gradient-text">My Bookmarks</h1>
        <p className="text-muted-foreground">Quick access to your saved verification reports.</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Retrieving bookmarks...</p>
        </div>
      ) : bookmarks.length === 0 ? (
        <Card className="glass-card py-20 text-center">
          <Bookmark className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <p className="text-muted-foreground mb-4">No bookmarks saved yet.</p>
          <Link href="/analyzer">
            <Button variant="outline">
              <Search className="mr-2 w-4 h-4" /> Analyze News to Save Reports
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4">
          {bookmarks.map((bookmark) => (
            <Card key={bookmark.id} className="glass-card hover:border-primary/30 transition-all overflow-hidden">
              <div className="flex flex-col md:flex-row items-stretch md:items-center p-6 gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <Badge variant="outline" className={getClassificationColor(bookmark.classification)}>
                      {bookmark.classification}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {bookmark.createdAt?.toMillis ? new Date(bookmark.createdAt.toMillis()).toLocaleDateString() : 'Date unavailable'}
                    </span>
                  </div>
                  <h3 className="font-bold truncate text-lg pr-4">{bookmark.inputText}</h3>
                </div>
                
                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 pt-4 md:pt-0 border-white/5">
                  <div className="text-center md:text-right pr-4 border-r border-white/10">
                    <p className="text-[10px] text-muted-foreground uppercase">Authenticity</p>
                    <p className={`text-xl font-bold font-headline ${bookmark.authenticityScore > 70 ? 'text-green-500' : bookmark.authenticityScore > 40 ? 'text-yellow-500' : 'text-red-500'}`}>
                      {bookmark.authenticityScore}%
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {bookmark.reportId && (
                      <Link href={`/report/${bookmark.reportId}`}>
                        <Button variant="ghost" size="icon" className="hover:text-primary">
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </Link>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(bookmark.id)} className="hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
