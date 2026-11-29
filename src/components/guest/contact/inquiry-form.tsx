import { useEffect, useState } from "react";
import { formString } from "../../../lib/form";
import { t } from "../../../lib/messages/id";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";

export interface InquiryFormProps {
  productId?: string | null;
  sourcePath: string;
  layout?: "stacked" | "two-column";
}

export function InquiryForm({
  productId = null,
  sourcePath,
  layout = "stacked",
}: InquiryFormProps) {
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
      name: formString(form, "name").trim(),
      phone: formString(form, "phone").trim(),
      email: formString(form, "email").trim(),
      message: formString(form, "message").trim(),
      honeypot: formString(form, "company_website"),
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

  const nameField = (
    <div className="grid gap-2">
      <Label htmlFor="inq-name">{t("contact.nameLabel")}</Label>
      <Input
        id="inq-name"
        name="name"
        required
        maxLength={120}
        aria-invalid={Boolean(fieldErrors.name)}
        className="h-11 rounded-xl bg-background px-3.5"
      />
      {fieldErrors.name?.[0] && <p className="text-xs text-destructive">{fieldErrors.name[0]}</p>}
    </div>
  );

  const phoneField = (
    <div className="grid gap-2">
      <Label htmlFor="inq-phone">{t("contact.phoneLabel")}</Label>
      <Input
        id="inq-phone"
        name="phone"
        type="tel"
        required
        maxLength={30}
        aria-invalid={Boolean(fieldErrors.phone)}
        className="h-11 rounded-xl bg-background px-3.5"
      />
      {fieldErrors.phone?.[0] && <p className="text-xs text-destructive">{fieldErrors.phone[0]}</p>}
    </div>
  );

  const emailField = (
    <div className="grid gap-2">
      <Label htmlFor="inq-email">{t("contact.emailLabel")}</Label>
      <Input
        id="inq-email"
        name="email"
        type="email"
        aria-invalid={Boolean(fieldErrors.email)}
        className="h-11 rounded-xl bg-background px-3.5"
      />
      {fieldErrors.email?.[0] && <p className="text-xs text-destructive">{fieldErrors.email[0]}</p>}
    </div>
  );

  const messageField = (
    <div className={layout === "two-column" ? "flex flex-1 flex-col gap-2" : "grid gap-2"}>
      <Label htmlFor="inq-message">{t("contact.messageLabel")}</Label>
      <textarea
        id="inq-message"
        name="message"
        required
        rows={layout === "two-column" ? 5 : 4}
        maxLength={2000}
        aria-invalid={Boolean(fieldErrors.message)}
        className="w-full flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      {fieldErrors.message?.[0] && (
        <p className="text-xs text-destructive">{fieldErrors.message[0]}</p>
      )}
    </div>
  );

  const submitButton = (
    <Button
      type="submit"
      size="lg"
      disabled={pending}
      className="min-h-11 w-full rounded-full font-semibold sm:w-fit sm:px-7"
    >
      {pending ? t("contact.submitting") : t("contact.submitButton")}
    </Button>
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {success && (
        <div role="status" className="rounded-xl bg-secondary/15 p-4 text-sm font-medium text-foreground">
          {t("contact.successMessage")}
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-xl bg-destructive/10 p-4 text-sm font-medium text-destructive">
          {errorMsg}
        </div>
      )}

      {/* Honeypot anti-bot tersembunyi */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="inq-website">Website</label>
        <input id="inq-website" name="company_website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {layout === "two-column" ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-5">
            {nameField}
            {phoneField}
            {emailField}
          </div>

          <div className="flex flex-col gap-5 md:col-span-7">
            {messageField}
            <div className="flex md:justify-end">{submitButton}</div>
          </div>
        </div>
      ) : (
        <>
          {nameField}
          {phoneField}
          {emailField}
          {messageField}
          {submitButton}
        </>
      )}
    </form>
  );
}
