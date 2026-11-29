import { lazy, Suspense } from "react";
import { Toaster } from "../components/ui/toast";
import "./tailwind.css";
import "./Layout.css";

const PageTransitionOverlay = lazy(() => import("../components/guest/layout/page-transition-overlay"));

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="root">
      <Toaster>{children}</Toaster>
      <Suspense fallback={null}>
        <PageTransitionOverlay />
      </Suspense>
    </div>
  );
}
