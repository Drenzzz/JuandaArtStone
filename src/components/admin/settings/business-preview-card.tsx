import { IconBrandWhatsapp, IconClock, IconExternalLink, IconMapPin } from "@tabler/icons-react";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "../../../lib/whatsapp";
import { Button } from "../../ui/button";

function formatDisplayPhone(raw: string): string {
  const digits = normalizeWhatsappNumber(raw);
  if (digits.startsWith("62") && digits.length >= 10) {
    const rest = digits.slice(2);
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 7);
    const p3 = rest.slice(7);
    return `+62 ${p1}-${p2}${p3 ? `-${p3}` : ""}`;
  }
  return digits;
}

export function BusinessPreviewCard({
  businessName,
  whatsappNumber,
  whatsappMessage,
  openingHours,
  address,
}: {
  businessName: string;
  whatsappNumber: string;
  whatsappMessage: string;
  openingHours: string;
  address: string;
}) {
  const normalized = normalizeWhatsappNumber(whatsappNumber);
  const waHref = buildWhatsappUrl(
    whatsappNumber,
    whatsappMessage.trim() || "Halo, saya ingin konsultasi batu alam Juanda Art Stone.",
  );

  return (
    <aside className="flex flex-col gap-3.5 rounded-xl border border-border/80 bg-card/70 p-4 text-sm">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Pratinjau Kontak Publik</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Simulasi tampilan info toko &amp; tautan WhatsApp di halaman kontak.
        </p>
      </div>

      <div className="rounded-lg border border-border/80 bg-muted/25 p-3.5">
        <p className="font-semibold text-foreground">
          {businessName.trim() || "Juanda Art Stone"}
        </p>

        <div className="mt-2.5 space-y-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <IconBrandWhatsapp className="size-3.5 shrink-0 text-secondary" />
            <span className="font-medium tabular-nums text-foreground">
              {normalized ? formatDisplayPhone(normalized) : "Nomor belum valid"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <IconClock className="size-3.5 shrink-0 text-muted-foreground" />
            <span>{openingHours.trim() || "Jam operasional belum diisi"}</span>
          </div>

          <div className="flex items-start gap-2">
            <IconMapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <span className="line-clamp-3">
              {address.trim() || "Alamat showroom / workshop belum diisi"}
            </span>
          </div>
        </div>

        {whatsappMessage.trim() && (
          <p className="mt-3 rounded-md border border-border/60 bg-background/60 px-2.5 py-2 text-xs italic text-muted-foreground">
            &ldquo;{whatsappMessage.trim()}&rdquo;
          </p>
        )}
      </div>

      {waHref ? (
        <Button
          type="button"
          size="sm"
          nativeButton={false}
          className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90"
          render={<a href={waHref} target="_blank" rel="noopener noreferrer" />}
        >
          <IconExternalLink data-icon="inline-start" className="size-4" />
          Tes Link WhatsApp
        </Button>
      ) : (
        <p className="text-center text-xs text-muted-foreground">
          Isi nomor WhatsApp valid untuk menguji tautan.
        </p>
      )}
    </aside>
  );
}
