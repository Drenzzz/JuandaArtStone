import { useEffect, useState } from "react";
import {
  IconBrandWhatsapp,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCopy,
  IconExternalLink,
  IconMail,
  IconMailOpened,
  IconPhotoOff,
  IconTrash,
} from "@tabler/icons-react";
import { cn } from "cn";
import { apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { buildWhatsappUrl } from "../../../lib/whatsapp";
import { Button } from "../../ui/button";
import { Label } from "../../ui/label";
import {
  formatDisplayPhone,
  getAvatarTone,
  getInitials,
  INQUIRY_STATUS_BADGE_CLASS,
  INQUIRY_STATUS_LABELS,
  type InquiryRow,
} from "./inquiry-list";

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
      variant="ghost"
      size="icon-xs"
      onClick={() => void handleCopy()}
      aria-label={`Salin ${label}`}
      className="shrink-0 text-muted-foreground hover:text-foreground"
    >
      {copied ? <IconCheck className="size-3.5 text-secondary" /> : <IconCopy className="size-3.5" />}
    </Button>
  );
}

const QUICK_TEMPLATES: Array<{
  id: string;
  label: string;
  build: (item: InquiryRow) => string;
}> = [
  {
    id: "default",
    label: "Sapaan Default",
    build: (item) => {
      const refPart = item.productName ? ` mengenai produk *${item.productName}*` : "";
      return `Halo Kak ${item.name}, terima kasih telah menghubungi Juanda Art Stone${refPart}. Berikut informasi yang Anda butuhkan:`;
    },
  },
  {
    id: "stock",
    label: "Konfirmasi Stok",
    build: (item) => {
      const productPart = item.productName ? `*${item.productName}*` : "batu alam yang Anda tanyakan";
      return `Halo Kak ${item.name}, stok ${productPart} saat ini tersedia. Boleh kami kirimkan foto aktual dan detail ukurannya?`;
    },
  },
  {
    id: "specs",
    label: "Tanya Luas & Lokasi",
    build: (item) =>
      `Halo Kak ${item.name}, agar estimasinya lebih tepat, boleh info perkiraan luas area (m²) dan lokasi pengirimannya?`,
  },
  {
    id: "survey",
    label: "Survey / Sampel",
    build: (item) =>
      `Halo Kak ${item.name}, kami bisa jadwalkan kunjungan showroom atau pengiriman sampel batu fisik. Kapan waktu yang paling nyaman untuk Anda?`,
  },
];

export function InquiryDetailPanel({
  item,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onChangeStatus,
  onDelete,
}: {
  item: InquiryRow | null;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  onChangeStatus: (id: string, status: InquiryRow["status"]) => void;
  onDelete: (item: InquiryRow) => void;
}) {
  const [replyText, setReplyText] = useState("");
  const [activeTemplateId, setActiveTemplateId] = useState("default");
  const [sendingEmail, setSendingEmail] = useState(false);

  async function handleSendEmailReply() {
    if (!item?.email || !replyText.trim()) return;
    setSendingEmail(true);
    try {
      const subject = item.productName
        ? `Balasan Pertanyaan ${item.productName} - Juanda Art Stone`
        : "Balasan Pertanyaan - Juanda Art Stone";
      await apiPost(`/api/v1/admin/inquiries/${item.id}/reply-email`, {
        subject,
        message: replyText.trim(),
      });
      onChangeStatus(item.id, "replied");
      toast.success(`Email balasan terkirim ke ${item.email}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengirim email balasan.");
    } finally {
      setSendingEmail(false);
    }
  }

  useEffect(() => {
    if (item) {
      setActiveTemplateId("default");
      setReplyText(QUICK_TEMPLATES[0].build(item));
    }
  }, [item?.id]);

  if (!item) {
    return (
      <div className="flex h-full min-h-80 flex-col items-center justify-center gap-2.5 p-8 text-center">
        <IconMailOpened className="size-7 text-muted-foreground/70" />
        <p className="text-sm font-medium text-foreground">Pilih pesan untuk ditindaklanjuti</p>
        <p className="max-w-sm text-xs text-muted-foreground">
          Klik salah satu pertanyaan di sebelah kiri untuk membaca pesan lengkap dan membalas lewat WhatsApp.
        </p>
      </div>
    );
  }

  const waHref = buildWhatsappUrl(item.phone, replyText);

  return (
    <div className="flex h-full flex-col">
      <div className="sticky top-0 z-10 flex flex-wrap items-start justify-between gap-3 border-b border-border/80 bg-card/95 px-6 py-4 backdrop-blur-xs">
        <div className="flex min-w-0 items-start gap-3">
          <div
            aria-hidden="true"
            className={cn(
              "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
              getAvatarTone(item.name),
            )}
          >
            {getInitials(item.name)}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold text-foreground">{item.name}</h2>
              <span
                className={cn(
                  "rounded-md border px-2 py-0.5 text-[11px] font-medium",
                  INQUIRY_STATUS_BADGE_CLASS[item.status],
                )}
              >
                {INQUIRY_STATUS_LABELS[item.status]}
              </span>
            </div>
            <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">
              Diterima{" "}
              {new Date(item.createdAt).toLocaleString("id-ID", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}{" "}
              · Asal:{" "}
              <a
                href={item.sourcePath}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono hover:text-foreground hover:underline"
              >
                {item.sourcePath}
              </a>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(onPrev || onNext) && (
            <div className="flex items-center rounded-lg border border-border/80 bg-background/60 p-0.5">
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                disabled={!hasPrev}
                onClick={onPrev}
                aria-label="Pertanyaan sebelumnya"
              >
                <IconChevronLeft className="size-4" />
              </Button>
              <Button
                type="button"
                size="icon-xs"
                variant="ghost"
                disabled={!hasNext}
                onClick={onNext}
                aria-label="Pertanyaan berikutnya"
              >
                <IconChevronRight className="size-4" />
              </Button>
            </div>
          )}

          <div className="flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5">
            {(["read", "replied", "archived"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeStatus(item.id, s)}
                className={cn(
                  "cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                  item.status === s
                    ? "bg-card text-foreground shadow-2xs ring-1 ring-border/70"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {INQUIRY_STATUS_LABELS[s]}
              </button>
            ))}
          </div>

          <Button
            type="button"
            size="icon-xs"
            variant="ghost"
            aria-label="Hapus inquiry"
            onClick={() => onDelete(item)}
            className="text-muted-foreground hover:text-destructive"
          >
            <IconTrash className="size-4" />
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-6">
        <div className="grid grid-cols-1 gap-3 rounded-lg border border-border/80 bg-muted/25 p-3.5 text-xs sm:grid-cols-2 xl:grid-cols-3">
          <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-background/50 px-3 py-2">
            <div className="min-w-0">
              <span className="text-muted-foreground">WhatsApp</span>
              <p className="mt-0.5 truncate text-sm font-medium tabular-nums text-foreground">
                {formatDisplayPhone(item.phone)}
              </p>
            </div>
            <CopyButton value={item.phone} label="nomor WhatsApp" />
          </div>

          <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-background/50 px-3 py-2">
            <div className="min-w-0">
              <span className="text-muted-foreground">Email</span>
              <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                {item.email || "—"}
              </p>
            </div>
            {item.email && <CopyButton value={item.email} label="email" />}
          </div>

          {item.productName ? (
            <div className="flex items-center justify-between gap-2.5 rounded-md border border-border/60 bg-background/50 px-3 py-2 sm:col-span-2 xl:col-span-1">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="size-9 shrink-0 overflow-hidden rounded border border-border/70 bg-muted/60">
                  {item.productThumbUrl ? (
                    <img
                      src={item.productThumbUrl}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <IconPhotoOff className="size-4 opacity-60" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <span className="text-muted-foreground">Produk Terkait</span>
                  <p className="mt-0.5 truncate text-sm font-medium text-foreground">
                    {item.productName}
                  </p>
                </div>
              </div>
              {item.productSlug && (
                <a
                  href={`/catalog/${item.productSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Buka halaman ${item.productName}`}
                  className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <IconExternalLink className="size-3.5" />
                </a>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-background/50 px-3 py-2 sm:col-span-2 xl:col-span-1">
              <div className="min-w-0">
                <span className="text-muted-foreground">Halaman Asal</span>
                <p className="mt-0.5 truncate font-mono text-sm font-medium text-foreground">
                  {item.sourcePath}
                </p>
              </div>
              <a
                href={item.sourcePath}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka halaman asal"
                className="shrink-0 rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <IconExternalLink className="size-3.5" />
              </a>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium text-muted-foreground">Pesan Pelanggan</h3>
            <CopyButton value={item.message} label="isi pesan" />
          </div>
          <div className="rounded-lg border border-border/80 bg-background/60 p-4">
            <p className="max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {item.message}
            </p>
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-3 rounded-xl border border-border/80 bg-muted/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor="wa-composer" className="text-xs font-semibold">
              Balas lewat WhatsApp
            </Label>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_TEMPLATES.map((tpl) => {
                const isSelected = activeTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setActiveTemplateId(tpl.id);
                      setReplyText(tpl.build(item));
                    }}
                    className={cn(
                      "cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors",
                      isSelected
                        ? "border-secondary/50 bg-secondary/20 text-foreground"
                        : "border-border/70 bg-background/60 text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>
          </div>

          <textarea
            id="wa-composer"
            rows={4}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder="Tulis balasan WhatsApp untuk pelanggan..."
            className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm leading-relaxed outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] tabular-nums text-muted-foreground">
              {replyText.length} karakter · Otomatis menandai status menjadi Dibalas
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {item.email && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={sendingEmail || !replyText.trim()}
                  onClick={handleSendEmailReply}
                >
                  <IconMail data-icon="inline-start" className="size-4" />
                  {sendingEmail ? "Mengirim..." : "Kirim Email"}
                </Button>
              )}
              {waHref ? (
                <Button
                  type="button"
                  size="sm"
                  nativeButton={false}
                  className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  render={
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onChangeStatus(item.id, "replied")}
                    />
                  }
                >
                  <IconBrandWhatsapp data-icon="inline-start" className="size-4" />
                  Buka di WhatsApp
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Nomor telepon tidak valid untuk tautan wa.me.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
