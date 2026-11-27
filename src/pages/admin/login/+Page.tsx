import { useState } from "react";
import { AuthShell } from "../../../components/auth/auth-shell";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { PasswordInput } from "../../../components/ui/password-input";
import { signIn } from "../../../lib/auth-client";
import { formString } from "../../../lib/form";

export default function Page() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setError("");
    setPending(true);
    const form = new FormData(ev.currentTarget);
    const { error: signInErr } = await signIn.email({
      email: formString(form, "email"),
      password: formString(form, "password"),
    });
    if (signInErr) {
      // Pesan netral agar tidak membocorkan apakah email terdaftar (05 §1)
      setError("Email atau kata sandi tidak sesuai.");
      setPending(false);
      return;
    }
    window.location.href = "/admin";
  }

  return (
    <AuthShell
      title="Masuk ke Panel Admin"
      subtitle="Gunakan akun internal yang terdaftar untuk mengelola katalog dan inquiry."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <div className="grid gap-1.5">
          <Label htmlFor="login-email">Email</Label>
          <Input id="login-email" name="email" type="email" required autoComplete="email" />
        </div>
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Kata Sandi</Label>
            <a href="/admin/forgot-password" className="text-xs text-muted-foreground hover:underline">
              Lupa kata sandi?
            </a>
          </div>
          <PasswordInput
            id="login-password"
            name="password"
            required
            minLength={12}
            autoComplete="current-password"
          />
        </div>
        <Button type="submit" disabled={pending} className="mt-2 w-full">
          {pending ? "Memeriksa..." : "Masuk"}
        </Button>
      </form>
    </AuthShell>
  );
}
