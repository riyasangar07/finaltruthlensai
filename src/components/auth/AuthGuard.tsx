"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Progress } from "@/components/ui/progress";

const publicRoutes = ["/", "/login", "/signup", "/forgot-password", "/register"];

export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    const isPublicRoute = publicRoutes.includes(pathname);
    
    if (!user && !isPublicRoute) {
      console.log("Unauthenticated access to protected route, redirecting to /login");
      router.replace("/login");
    } else if (user && (pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password" || pathname === "/register")) {
      console.log("Authenticated user on auth route, redirecting to /dashboard");
      router.replace("/dashboard");
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background space-y-4">
        <h2 className="text-xl font-headline gradient-text">Checking your session...</h2>
        <Progress value={45} className="w-[300px] animate-pulse" />
      </div>
    );
  }

  const isPublicRoute = publicRoutes.includes(pathname);
  
  // Prevent flashing protected content to unauthenticated users
  if (!user && !isPublicRoute) return null;
  
  // Prevent flashing auth pages to already authenticated users
  if (user && (pathname === "/login" || pathname === "/signup" || pathname === "/forgot-password" || pathname === "/register")) return null;

  return <>{children}</>;
};
