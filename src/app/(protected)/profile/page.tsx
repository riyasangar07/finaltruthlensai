"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { User, Mail, Shield, LogOut, Trash2 } from "lucide-react";
import { updateProfile } from "firebase/auth";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.displayName || "");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!user || !name.trim()) return;
    setLoading(true);
    try {
      await updateProfile(user, { displayName: name });
      toast({ title: "Profile updated", description: "Your display name has been changed." });
    } catch (err) {
      toast({ variant: "destructive", title: "Update failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline gradient-text">Account Settings</h1>
        <p className="text-muted-foreground">Manage your identity and app preferences.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Display Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    className="pl-10 bg-secondary/20 border-white/10"
                  />
                </div>
              </div>
              <div className="space-y-2 opacity-60">
                <Label>Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input value={user?.email || ""} disabled className="pl-10" />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleUpdate} disabled={loading} className="font-bold">
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </CardFooter>
          </Card>

          <Card className="glass-card border-destructive/20">
            <CardHeader>
              <CardTitle className="text-lg text-destructive flex items-center">
                <Shield className="mr-2 w-5 h-5" /> Security & Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-red-500/5 border border-red-500/10">
                <div>
                  <p className="font-bold text-sm">Delete Local History</p>
                  <p className="text-xs text-muted-foreground">This will remove all your analysis reports permanently.</p>
                </div>
                <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="glass-card text-center p-8">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4 text-primary text-3xl font-bold border-2 border-primary/20">
              {user?.displayName?.charAt(0) || user?.email?.charAt(0)}
            </div>
            <h3 className="text-xl font-bold">{user?.displayName}</h3>
            <p className="text-xs text-muted-foreground mb-6">{user?.email}</p>
            <Button variant="outline" className="w-full" onClick={() => logout()}>
              <LogOut className="mr-2 h-4 w-4" /> Log Out
            </Button>
          </Card>

          <div className="p-4 rounded-xl glass bg-primary/10 border border-primary/20 text-center">
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-widest">Membership</p>
            <p className="text-lg font-bold font-headline">TruthLens Pro</p>
          </div>
        </div>
      </div>
    </div>
  );
}
