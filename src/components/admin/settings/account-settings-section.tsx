import { useState } from "react";
import { IconKey, IconUser } from "@tabler/icons-react";
import { usePageContext } from "vike-react/usePageContext";
import { authClient } from "../../../lib/auth-client";
import { toast } from "../../../lib/toast";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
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

  const initials = getUserInitials(currentUser?.name);
  const isAdmin = currentUser?.role === "ADMIN";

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
    if (newPassword.length < 12) {
      setPwErr("Kata sandi baru minimal 12 karakter.");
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
    <div id="akun" className="flex scroll-mt-20 flex-col gap-5">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <IconUser className="size-4 text-primary" />
            <CardTitle>Profil Akun</CardTitle>
          </div>
          <CardDescription>Identitas pengguna yang masuk ke CMS saat ini.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-lg border border-border/80 bg-muted/35 p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold tracking-wide text-primary ring-1 ring-primary/25">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-foreground">
                  {currentUser?.name ?? "Pengguna"}
                </p>
                <Badge
                  variant={isAdmin ? "default" : "secondary"}
                  className="h-5 shrink-0 px-1.5 text-[10px] font-semibold tracking-wider"
                >
                  {currentUser?.role ?? "STAF"}
                </Badge>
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
            <Button type="submit" disabled={nameSaving} variant="outline" className="w-fit">
              {nameSaving ? "Menyimpan..." : "Simpan Nama"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <IconKey className="size-4 text-primary" />
            <CardTitle>Keamanan &amp; Kata Sandi</CardTitle>
          </div>
          <CardDescription>Minimal 12 karakter dengan verifikasi kata sandi lama.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="flex flex-col gap-3.5">
            {pwErr && (
              <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {pwErr}
              </div>
            )}
            {pwMsg && (
              <output className="rounded-md bg-muted px-3 py-2 text-sm">{pwMsg}</output>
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
                    {newPassword.length}/12 karakter
                  </span>
                )}
              </div>
              <PasswordInput
                id="pw-new"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={12}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="pw-confirm">Konfirmasi Kata Sandi Baru</Label>
              <PasswordInput
                id="pw-confirm"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={12}
                required
              />
            </div>
            <Button type="submit" disabled={pwSaving} variant="outline" className="mt-1 w-fit">
              {pwSaving ? "Memproses..." : "Perbarui Kata Sandi"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
