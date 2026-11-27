import { useEffect, useState } from "react";
import { t } from "../../../lib/messages/id";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";

export interface InquiryFormProps {
  productId?: string | null;
  sourcePath: string;
}

export function InquiryForm({ productId = null, sourcePath }: InquiryFormProps) {
  const [loadedAt, setLoadedAt] = useState<number>(0);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setLoadedAt(Date.now());
  }, []);

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setPending(true);
    setErrorMsg("");
    setSuccess(false);
    setFieldErrors({});

    const form = new FormData(ev.currentTarget);
    const payload = {
      name: String(form.get("name") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      message: String(form.get("message") ?? "").trim(),
      honeypot: String(form.get("company_website") ?? ""),
      productId,
      sourcePath,
      formLoadedAt: loadedAt || Date.now() - 4000,
    };

    try {
      const csrfRes = await fetch("/api/v1/csrf", { credentials: "same-origin" });
      const csrfJson = (await csrfRes.json()) as { data?: { token?: string } };
      const token = csrfJson.data?.token ?? "";

      const res = await fetch("/api/v1/inquiries", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": token,
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        error?: { message?: string; details?: Record<string, string[]> };
      };

      if (!res.ok) {
        const msg = data.error?.message || "Gagal mengirim pertanyaan.";
        setErrorMsg(msg);
        if (data.error?.details) setFieldErrors(data.error.details);
        toast.error(msg);
        return;
      }

      setSuccess(true);
      (ev.target as HTMLFormElement).reset();
      toast.success(t("contact.successMessage"));
    } catch {
      const msg = "Terjadi gangguan jaringan. Silakan coba lagi.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 pb-16" noValidate>
      {success && (
        <div role="status" className="bg-secondary/15 p-4 text-sm font-medium text-foreground">
          {t("contact.successMessage")}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="bg-destructive/10 p-4 text-sm font-medium text-destructive">
          {errorMsg}
        </div>
      )}

      {/* Honeypot anti-bot tersembunyi */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="inq-website">Website</label>
        <input id="inq-website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="inq-name">{t("contact.nameLabel")}</Label>
        <Input
          id="inq-name"
          name="name"
          required
          maxLength={120}
          aria-invalid={Boolean(fieldErrors.name)}
          className="h-11 bg-background"
        />
        {fieldErrors.name?.[0] && <p className="text-xs text-destructive">{fieldErrors.name[0]}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="inq-phone">{t("contact.phoneLabel")}</Label>
        <Input
          id="inq-phone"
          name="phone"
          type="tel"
          required
          maxLength={30}
          aria-invalid={Boolean(fieldErrors.phone)}
          className="h-11 bg-background"
        />
        {fieldErrors.phone?.[0] && <p className="text-xs text-destructive">{fieldErrors.phone[0]}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="inq-email">{t("contact.emailLabel")}</Label>
        <Input
          id="inq-email"
          name="email"
          type="email"
          aria-invalid={Boolean(fieldErrors.email)}
          className="h-11 bg-background"
        />
        {fieldErrors.email?.[0] && <p className="text-xs text-destructive">{fieldErrors.email[0]}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="inq-message">{t("contact.messageLabel")}</Label>
        <textarea
          id="inq-message"
          name="message"
          required
          rows={4}
          maxLength={2000}
          aria-invalid={Boolean(fieldErrors.message)}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {fieldErrors.message?.[0] && (
          <p className="text-xs text-destructive">{fieldErrors.message[0]}</p>
        )}
      </div>

      <Button type="submit" size="lg" disabled={pending} className="min-h-12 w-full rounded-none sm:w-fit sm:px-8">
        {pending ? t("contact.submitting") : t("contact.submitButton")}
      </Button>
    </form>
  );
}
