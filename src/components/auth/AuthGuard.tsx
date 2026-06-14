"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Progress } from "@/components/ui/progress";

const publicRoutes = ["/", "/login", "/signup", "/forgot-password"];

export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      const isPublicRoute = publicRoutes.includes(pathname);
      
      if (!user && !isPublicRoute) {
        // Redirect unauthorized access to login
        router.replace("/login");
      } else if (user && (pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password")) {
        // Redirect logged-in users away from auth pages to dashboard
        router.replace("/dashboard");
      }
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background space-y-4">
        <h2 className="text-xl font-headline gradient-text">Checking your session...</h2>
        <Progress value={45} className="w-[300px]" />
      </div>
    );
  }

  const isPublicRoute = publicRoutes.includes(pathname);
  
  // Guard logic for rendering
  if (!user && !isPublicRoute) return null;
  if (user && (pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password")) return null;

  return <>{children}</>;
};
