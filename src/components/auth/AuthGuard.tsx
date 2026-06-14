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
      if (!user && !publicRoutes.includes(pathname)) {
        router.replace("/login");
      } else if (user && (pathname === "/login" || pathname === "/signup")) {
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

  // If loading is done, determine if we show children
  const isPublicRoute = publicRoutes.includes(pathname);
  if (!user && !isPublicRoute) return null;
  if (user && (pathname === "/login" || pathname === "/signup")) return null;

  return <>{children}</>;
};
