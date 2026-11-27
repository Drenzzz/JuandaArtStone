import { IconBrandWhatsapp, IconCheck, IconLink } from "@tabler/icons-react";
import { useState } from "react";

export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
      >
        <IconBrandWhatsapp className="h-4 w-4 text-accent" />
        Bagikan ke WhatsApp
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-11 items-center gap-2 border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
      >
        {copied ? (
          <>
            <IconCheck className="h-4 w-4 text-accent" />
            Tautan disalin
          </>
        ) : (
          <>
            <IconLink className="h-4 w-4 text-muted-foreground" />
            Salin tautan
          </>
        )}
      </button>
    </div>
  );
}
