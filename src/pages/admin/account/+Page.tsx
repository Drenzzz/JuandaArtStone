import { useState } from "react";
import { usePageContext } from "vike-react/usePageContext";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { PasswordInput } from "../../../components/ui/password-input";
import { authClient } from "../../../lib/auth-client";
import { toast } from "../../../lib/toast";

export default function Page() {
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
  }

  return (
    <PageWrapper>
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pengaturan Akun</h1>
          <p className="text-sm text-muted-foreground">
            {currentUser?.email} · Peran: {currentUser?.role ?? "STAF"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Profil</CardTitle>
            <CardDescription>Perbarui nama tampilan Anda di dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateName} className="flex flex-col gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="acc-name">Nama</Label>
                <Input
                  id="acc-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" disabled={nameSaving} className="w-fit">
                {nameSaving ? "Menyimpan..." : "Simpan Nama"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ubah Kata Sandi</CardTitle>
            <CardDescription>Minimal 12 karakter dan memerlukan verifikasi kata sandi lama.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
              {pwErr && (
                <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {pwErr}
                </div>
              )}
              {pwMsg && (
                <div role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
                  {pwMsg}
                </div>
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
                <Label htmlFor="pw-new">Kata Sandi Baru</Label>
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
              <Button type="submit" disabled={pwSaving} className="w-fit">
                {pwSaving ? "Memproses..." : "Perbarui Kata Sandi"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}
