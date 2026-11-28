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
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border/80 bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
      >
        <IconBrandWhatsapp className="size-4 text-secondary" />
        Bagikan ke WhatsApp
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border/80 bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
      >
        {copied ? (
          <>
            <IconCheck className="size-4 text-secondary" />
            Tautan disalin
          </>
        ) : (
          <>
            <IconLink className="size-4 text-muted-foreground" />
            Salin tautan
          </>
        )}
      </button>
    </div>
  );
}
