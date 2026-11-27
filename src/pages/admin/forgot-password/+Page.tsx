import { useState } from "react";
import { AuthShell } from "../../../components/auth/auth-shell";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { authClient } from "../../../lib/auth-client";
import { formString } from "../../../lib/form";

export default function Page() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError("");
    setPending(true);
    const form = new FormData(ev.currentTarget);
    const email = formString(form, "email");
    try {
      await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      setSent(true);
    } catch {
      setError("Gagal memproses permintaan. Silakan coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AuthShell
      title="Lupa Kata Sandi"
      subtitle="Kami akan mengirimkan tautan reset jika email Anda terdaftar di sistem."
    >
      {sent ? (
        <div className="flex flex-col gap-4">
          <p className="rounded-md bg-muted p-4 text-sm">
            Jika email terdaftar, instruksi pengaturan ulang kata sandi telah dikirim.
          </p>
          <a href="/admin/login" className="text-sm font-medium underline underline-offset-4">
            Kembali ke halaman masuk
          </a>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="forgot-email">Email</Label>
            <Input id="forgot-email" name="email" type="email" required autoComplete="email" />
          </div>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Mengirim..." : "Kirim Tautan Reset"}
          </Button>
          <a href="/admin/login" className="text-center text-xs text-muted-foreground hover:underline">
            Kembali ke halaman masuk
          </a>
        </form>
      )}
    </AuthShell>
  );
}
