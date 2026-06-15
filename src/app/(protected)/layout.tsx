"use client";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { SidebarProvider, Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarFooter, SidebarTrigger } from "@/components/ui/sidebar";
import { ShieldCheck, LayoutDashboard, Search, History, Bookmark, MessageSquare, User, GraduationCap, Globe, LogOut, Newspaper, Brain } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
    { icon: Search, label: "Analyzer", href: "/analyzer" },
    { icon: Newspaper, label: "Latest News", href: "/latest-news" },
    { icon: Brain, label: "Mini Quiz", href: "/mini-quiz" },
    { icon: History, label: "History", href: "/history" },
    { icon: Bookmark, label: "Bookmarks", href: "/bookmarks" },
    { icon: MessageSquare, label: "TruthLens Chat", href: "/chatbot" },
    { icon: Globe, label: "Fact-Check Hub", href: "/fact-check-hub" },
    { icon: GraduationCap, label: "Learning Center", href: "/learning" },
  ];

  return (
    <AuthGuard>
      <SidebarProvider>
        <div className="flex min-h-screen bg-background w-full">
          <Sidebar collapsible="icon" className="bg-card border-r border-border">
            <SidebarHeader className="h-16 flex items-center px-4 border-b border-border">
              <Link href="/dashboard" className="flex items-center space-x-2">
                <ShieldCheck className="w-8 h-8 text-primary" />
                <span className="font-headline font-bold text-lg group-data-[collapsible=icon]:hidden">TruthLens AI</span>
              </Link>
            </SidebarHeader>
            <SidebarContent className="p-2">
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <Link href={item.href}>
                      <SidebarMenuButton 
                        isActive={pathname === item.href}
                        tooltip={item.label}
                        className={pathname === item.href ? "bg-primary/10 text-primary font-bold" : "text-muted-foreground hover:text-foreground"}
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter className="p-2 border-t border-border">
              <SidebarMenu>
                <SidebarMenuItem>
                  <Link href="/profile">
                    <SidebarMenuButton isActive={pathname === "/profile"} tooltip="Profile" className="text-muted-foreground hover:text-foreground">
                      <User />
                      <span className="truncate">{user?.displayName || "Profile"}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={() => logout()} tooltip="Logout" className="text-destructive hover:text-destructive/80">
                    <LogOut />
                    <span>Logout</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>
          
          <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
            <header className="h-16 flex items-center justify-between px-6 bg-background border-b border-border shrink-0">
              <div className="flex items-center space-x-4">
                <SidebarTrigger />
                <h2 className="text-lg font-headline font-bold hidden sm:block">
                  {menuItems.find(i => i.href === pathname)?.label || "TruthLens AI"}
                </h2>
              </div>
              <div className="flex items-center space-x-4">
                <ThemeToggle />
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-bold text-foreground">{user?.displayName}</p>
                  <p className="text-[10px] text-muted-foreground">{user?.email}</p>
                </div>
                <Link href="/profile">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm cursor-pointer hover:bg-primary/30 transition-colors">
                    {user?.displayName?.charAt(0) || user?.email?.charAt(0)}
                  </div>
                </Link>
              </div>
            </header>
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-background">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
    </AuthGuard>
  );
}
