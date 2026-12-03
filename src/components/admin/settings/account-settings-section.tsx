import { useState } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { authClient } from "../../../lib/auth-client";
import { apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { PasswordInput } from "../../ui/password-input";
import { getUserInitials } from "../profile-menu-card";

export function AccountSettingsSection() {
  const { user } = usePageContext();
  const currentUser = user as { name?: string; email?: string; role?: string } | null;

  const [name, setName] = useState(currentUser?.name ?? "");
  const [nameSaving, setNameSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);

  async function handleTestEmail() {
    setTestingEmail(true);
    try {
      const res = await apiPost<{ sentTo: string }>("/api/v1/admin/settings/test-email", {});
      toast.success(`Email uji terkirim ke ${res.sentTo}.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengirim email uji.");
    } finally {
      setTestingEmail(false);
    }
  }

  const initials = getUserInitials(currentUser?.name);

  async function handleUpdateName(ev: React.FormEvent) {
    ev.preventDefault();
    if (!name.trim()) return;
    setNameSaving(true);
    const res = await authClient.updateUser({ name: name.trim() });
    setNameSaving(false);
    if (res.error) {
      toast.error(res.error.message ?? "Gagal memperbarui nama.");
      return;
    }
    toast.success("Nama akun diperbarui.");
  }

  async function handleChangePassword(ev: React.FormEvent) {
    ev.preventDefault();
    setPwMsg("");
    setPwErr("");
    if (newPassword.length < 8) {
      setPwErr("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwErr("Konfirmasi kata sandi baru tidak sama.");
      return;
    }
    setPwSaving(true);
    const res = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: false,
    });
    setPwSaving(false);
    if (res.error) {
      setPwErr(res.error.message ?? "Kata sandi lama tidak sesuai.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPwMsg("Kata sandi berhasil diperbarui.");
    toast.success("Kata sandi diperbarui.");
  }

  return (
    <div id="akun" className="flex scroll-mt-20 flex-col divide-y divide-border/70">
      <section className="flex flex-col gap-5 pb-8 lg:flex-row lg:gap-10">
        <div className="shrink-0 lg:w-72">
          <h2 className="text-base font-semibold text-foreground">Profil Akun</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Identitas pengguna yang sedang masuk ke panel admin.
          </p>
        </div>

        <div className="flex max-w-md flex-1 flex-col gap-5">
          <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-muted/25 p-3.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-card text-xs font-semibold tracking-wide text-foreground">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-foreground">
                  {currentUser?.name ?? "Pengguna"}
                </p>
                <span className="shrink-0 rounded border border-border/80 bg-card px-2 py-0.5 text-[10px] font-semibold tracking-wider text-muted-foreground">
                  {currentUser?.role ?? "STAF"}
                </span>
              </div>
              {currentUser?.email && (
                <p className="mt-0.5 break-all text-xs text-muted-foreground">
                  {currentUser.email}
                </p>
              )}
            </div>
          </div>

          <form onSubmit={handleUpdateName} className="flex flex-col gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="acc-name">Nama Tampilan</Label>
              <Input
                id="acc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={nameSaving} size="sm" variant="outline" className="w-fit">
              {nameSaving ? "Menyimpan..." : "Simpan Nama"}
            </Button>
          </form>
        </div>
      </section>

      <section className="flex flex-col gap-5 pt-8 lg:flex-row lg:gap-10">
        <div className="shrink-0 lg:w-72">
          <h2 className="text-base font-semibold text-foreground">Keamanan &amp; Kata Sandi</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Gunakan minimal 8 karakter untuk menjaga keamanan akses admin.
          </p>
        </div>

        <form onSubmit={handleChangePassword} className="flex max-w-md flex-1 flex-col gap-3.5">
          {pwErr && (
            <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {pwErr}
            </div>
          )}
          {pwMsg && (
            <output className="rounded-md border border-border/80 bg-muted/40 px-3 py-2 text-sm">
              {pwMsg}
            </output>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="pw-old">Kata Sandi Lama</Label>
            <PasswordInput
              id="pw-old"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="pw-new">Kata Sandi Baru</Label>
              {newPassword.length > 0 && (
                <span
                  className={`text-[11px] tabular-nums ${
                    newPassword.length >= 12 ? "text-secondary" : "text-muted-foreground"
                  }`}
                >
                  {newPassword.length}/8 karakter
                </span>
              )}
            </div>
            <PasswordInput
              id="pw-new"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="pw-confirm">Konfirmasi Kata Sandi Baru</Label>
            <PasswordInput
              id="pw-confirm"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              required
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button type="submit" disabled={pwSaving} size="sm" variant="outline" className="w-fit">
              {pwSaving ? "Memproses..." : "Perbarui Kata Sandi"}
            </Button>
            {currentUser?.role === "ADMIN" && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={testingEmail}
                onClick={handleTestEmail}
              >
                {testingEmail ? "Mengirim..." : "Tes Kirim Email"}
              </Button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
