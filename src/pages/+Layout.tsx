import PageTransitionOverlay from "../components/guest/layout/page-transition-overlay";
import { Toaster } from "../components/ui/toast";
import "./tailwind.css";
import "./Layout.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="root">
      <Toaster>{children}</Toaster>
      <PageTransitionOverlay />
    </div>
  );
}
