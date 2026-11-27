import { useState } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { AuthShell } from "../../../components/auth/auth-shell";
import { Button } from "../../../components/ui/button";
import { Label } from "../../../components/ui/label";
import { PasswordInput } from "../../../components/ui/password-input";
import { authClient } from "../../../lib/auth-client";
import { formString } from "../../../lib/form";

export default function Page() {
  const { urlParsed } = usePageContext();
  const token = urlParsed.search?.token ?? "";
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError("");
    const form = new FormData(ev.currentTarget);
    const password = formString(form, "password");
    const confirm = formString(form, "confirmPassword");
    if (password.length < 12) {
      setError("Kata sandi minimal 12 karakter.");
      return;
    }
    if (password !== confirm) {
      setError("Konfirmasi kata sandi tidak sama.");
      return;
    }
    if (!token) {
      setError("Token reset tidak ditemukan pada tautan.");
      return;
    }
    setPending(true);
    const res = await authClient.resetPassword({ newPassword: password, token });
    if (res.error) {
      setError(res.error.message ?? "Gagal mereset kata sandi.");
      setPending(false);
      return;
    }
    setDone(true);
    setPending(false);
  }

  return (
    <AuthShell
      title="Atur Ulang Kata Sandi"
      subtitle="Masukkan kata sandi baru minimal 12 karakter."
    >
      {done ? (
        <div className="flex flex-col gap-4">
          <p className="rounded-md bg-muted p-4 text-sm">
            Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru Anda.
          </p>
          <a href="/admin/login" className="text-sm font-medium underline underline-offset-4">
            Masuk sekarang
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
            <Label htmlFor="reset-pass">Kata Sandi Baru</Label>
            <PasswordInput id="reset-pass" name="password" required minLength={12} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="reset-confirm">Konfirmasi Kata Sandi</Label>
            <PasswordInput id="reset-confirm" name="confirmPassword" required minLength={12} />
          </div>
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Menyimpan..." : "Simpan Kata Sandi"}
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
