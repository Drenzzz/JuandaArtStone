import { IconBrandWhatsapp, IconClock, IconExternalLink, IconMapPin } from "@tabler/icons-react";
import { buildWhatsappUrl, normalizeWhatsappNumber } from "../../../lib/whatsapp";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";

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
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <IconBrandWhatsapp className="size-4 text-primary" />
          <CardTitle>Pratinjau Kontak Publik</CardTitle>
        </div>
        <CardDescription>
          Simulasi tampilan nomor WhatsApp &amp; info toko di halaman publik.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3.5 text-sm">
        <div className="rounded-lg border border-border/80 bg-muted/35 p-3.5">
          <p className="font-semibold text-foreground">
            {businessName.trim() || "Juanda Art Stone"}
          </p>

          <div className="mt-2.5 space-y-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <IconBrandWhatsapp className="size-3.5 shrink-0 text-primary" />
              <span className="font-mono tabular-nums text-foreground">
                {normalized || "Nomor belum valid"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <IconClock className="size-3.5 shrink-0 text-muted-foreground" />
              <span>{openingHours.trim() || "Jam operasional belum diisi"}</span>
            </div>

            <div className="flex items-start gap-2">
              <IconMapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
              <span className="line-clamp-2">
                {address.trim() || "Alamat showroom / workshop belum diisi"}
              </span>
            </div>
          </div>

          {whatsappMessage.trim() && (
            <p className="mt-3 rounded-md border border-border/60 bg-background/70 px-2.5 py-2 text-xs italic text-muted-foreground">
              &ldquo;{whatsappMessage.trim()}&rdquo;
            </p>
          )}
        </div>

        {waHref ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-muted"
          >
            <IconExternalLink className="size-3.5" />
            <span>Tes Link WhatsApp</span>
          </a>
        ) : (
          <p className="text-center text-xs text-muted-foreground">
            Isi nomor WhatsApp valid untuk menguji tautan.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
