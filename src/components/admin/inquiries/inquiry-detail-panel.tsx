import { useEffect, useState } from "react";
import { IconBrandWhatsapp, IconCheck, IconCopy, IconTrash } from "@tabler/icons-react";
import { buildWhatsappUrl } from "../../../lib/whatsapp";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Label } from "../../ui/label";
import type { InquiryRow } from "./inquiry-list";

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="xs"
      onClick={() => void handleCopy()}
      aria-label={`Salin ${label}`}
    >
      {copied ? <IconCheck className="size-3.5" /> : <IconCopy className="size-3.5" />}
      {copied ? "Tersalin" : "Salin"}
    </Button>
  );
}

function defaultReplyTemplate(item: InquiryRow): string {
  const refPart = item.productName ? ` mengenai produk *${item.productName}*` : "";
  return `Halo Kak ${item.name}, terima kasih telah menghubungi Juanda Art Stone${refPart}. Berikut informasi yang Anda butuhkan:`;
}

export function InquiryDetailPanel({
  item,
  onChangeStatus,
  onDelete,
}: {
  item: InquiryRow | null;
  onChangeStatus: (id: string, status: InquiryRow["status"]) => void;
  onDelete: (item: InquiryRow) => void;
}) {
  const [replyText, setReplyText] = useState("");

  useEffect(() => {
    if (item) {
      setReplyText(defaultReplyTemplate(item));
    }
  }, [item?.id]);

  if (!item) {
    return (
      <div className="flex h-full min-h-80 items-center justify-center p-8 text-sm text-muted-foreground">
        Pilih salah satu pertanyaan untuk melihat detail dan membalas via WhatsApp.
      </div>
    );
  }

  const waHref = buildWhatsappUrl(item.phone, replyText);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold">{item.name}</h2>
            <Badge variant="outline">{item.status}</Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            Diterima {new Date(item.createdAt).toLocaleString("id-ID")} · Asal: {item.sourcePath}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["read", "replied", "archived"] as const).map((s) => (
            <Button
              key={s}
              type="button"
              size="xs"
              variant={item.status === s ? "default" : "outline"}
              onClick={() => onChangeStatus(item.id, s)}
            >
              {s === "read" ? "Dibaca" : s === "replied" ? "Dibalas" : "Arsip"}
            </Button>
          ))}
          <Button
            type="button"
            size="icon-xs"
            variant="ghost"
            aria-label="Hapus inquiry"
            onClick={() => onDelete(item)}
          >
            <IconTrash className="size-4 text-destructive" />
          </Button>
        </div>
      </div>

      <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs text-muted-foreground">Telepon / WhatsApp: </span>
            <span className="font-medium tabular-nums">{item.phone}</span>
          </div>
          <CopyButton value={item.phone} label="nomor telepon" />
        </div>
        {item.email && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs text-muted-foreground">Email: </span>
              <span className="font-medium">{item.email}</span>
            </div>
            <CopyButton value={item.email} label="email" />
          </div>
        )}
        {item.productName && (
          <div>
            <span className="text-xs text-muted-foreground">Produk: </span>
            <span className="font-medium">{item.productName}</span>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-xs font-medium text-muted-foreground">Pesan Pelanggan</h3>
        <p className="mt-2 whitespace-pre-wrap rounded-lg border border-border bg-background p-4 text-sm leading-relaxed">
          {item.message}
        </p>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <Label htmlFor="wa-composer">Balas lewat WhatsApp</Label>
        <textarea
          id="wa-composer"
          rows={4}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <div className="flex items-center justify-between gap-3">
          {waHref ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onChangeStatus(item.id, "replied")}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-green-600 px-4 text-sm font-medium text-white hover:bg-green-700"
            >
              <IconBrandWhatsapp className="size-4" />
              Buka WhatsApp
            </a>
          ) : (
            <span className="text-xs text-muted-foreground">
              Nomor telepon tidak valid untuk tautan wa.me.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
