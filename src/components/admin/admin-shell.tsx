import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { AdminNavbar } from "./admin-navbar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <div
          data-surface="admin"
          className="min-h-[100dvh] bg-background font-sans text-foreground"
        >
          <AdminNavbar />
          <main className="min-h-[calc(100dvh-3.5rem)] w-full bg-muted/25 px-4 py-6 lg:px-6">
            {children}
          </main>
        </div>
      </MotionConfig>
    </QueryClientProvider>
  );
}
