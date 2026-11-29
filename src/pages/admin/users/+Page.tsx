import { useState } from "react";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePageContext } from "vike-react/usePageContext";
import { ConfirmationDialog } from "../../../components/admin/confirmation-dialog";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { TableSkeleton } from "../../../components/admin/table-skeleton";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { PasswordInput } from "../../../components/ui/password-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { formString } from "../../../lib/form";
import { apiDelete, apiGet, apiPatch, apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "STAF";
  createdAt: string;
}

const ROLE_ITEMS = {
  ADMIN: "ADMIN (Penuh)",
  STAF: "STAF (Konten & Inquiry)",
};

export default function Page() {
  const { user } = usePageContext();
  const me = user as { id?: string; role?: string } | null;
  const qc = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [roleDraft, setRoleDraft] = useState<"ADMIN" | "STAF">("STAF");
  const [formErr, setFormErr] = useState("");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => apiGet<UserRow[]>("/api/v1/admin/users"),
    enabled: me?.role === "ADMIN",
  });

  const createMutation = useMutation({
    mutationFn: (payload: { name: string; email: string; password: string; role: "ADMIN" | "STAF" }) =>
      apiPost<UserRow>("/api/v1/admin/users", payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setCreateOpen(false);
      toast.success("Pengguna ditambahkan.");
    },
    onError: (err: Error) => setFormErr(err.message),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: "ADMIN" | "STAF" }) =>
      apiPatch<UserRow>(`/api/v1/admin/users/${id}`, { role }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success("Peran pengguna diperbarui.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiDelete(`/api/v1/admin/users/${id}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setDeleteTarget(null);
      toast.success("Pengguna dihapus.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (me?.role !== "ADMIN") {
    return (
      <PageWrapper>
        <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          Akses manajemen pengguna hanya tersedia untuk peran ADMIN.
        </div>
      </PageWrapper>
    );
  }

  function handleCreate(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setFormErr("");
    const fd = new FormData(ev.currentTarget);
    createMutation.mutate({
      name: formString(fd, "name").trim(),
      email: formString(fd, "email").trim(),
      password: formString(fd, "password"),
      role: roleDraft,
    });
  }

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Manajemen Pengguna</h1>
            <p className="text-sm text-muted-foreground">
              Kelola akses dashboard internal untuk ADMIN dan STAF.
            </p>
          </div>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <IconPlus className="size-4" />
            Tambah Pengguna
          </Button>
        </div>

        {isLoading ? (
          <TableSkeleton rows={4} cols={4} />
        ) : (
          <div className="rounded-lg border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Peran</TableHead>
                  <TableHead className="w-24 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => {
                  const isSelf = u.id === me?.id;
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">
                        {u.name} {isSelf && <Badge variant="outline">Anda</Badge>}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell>
                        <Select
                          value={u.role}
                          items={ROLE_ITEMS}
                          disabled={isSelf || roleMutation.isPending}
                          onValueChange={(val) => {
                            if (val === "ADMIN" || val === "STAF") {
                              roleMutation.mutate({ id: u.id, role: val });
                            }
                          }}
                        >
                          <SelectTrigger size="sm" className="w-44">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ADMIN">ADMIN (Penuh)</SelectItem>
                            <SelectItem value="STAF">STAF (Konten &amp; Inquiry)</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={isSelf}
                          aria-label={`Hapus ${u.name}`}
                          onClick={() => setDeleteTarget(u)}
                        >
                          <IconTrash className="size-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Tambah Pengguna</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="flex flex-col gap-4">
              {formErr && (
                <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {formErr}
                </div>
              )}
              <div className="grid gap-1.5">
                <Label htmlFor="u-name">Nama</Label>
                <Input id="u-name" name="name" required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="u-email">Email</Label>
                <Input id="u-email" name="email" type="email" required />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="u-pass">Kata Sandi (min 12 karakter)</Label>
                <PasswordInput id="u-pass" name="password" minLength={12} required />
              </div>
              <div className="grid gap-1.5">
                <Label>Peran</Label>
                <Select
                  value={roleDraft}
                  items={ROLE_ITEMS}
                  onValueChange={(v) => {
                    if (v === "ADMIN" || v === "STAF") setRoleDraft(v);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">ADMIN (Penuh)</SelectItem>
                    <SelectItem value="STAF">STAF (Konten &amp; Inquiry)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Menyimpan..." : "Simpan"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <ConfirmationDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
          title="Hapus Pengguna"
          description={`Hapus akun "${deleteTarget?.name ?? ""}" secara permanen?`}
          confirmLabel="Hapus"
          destructive
          pending={deleteMutation.isPending}
          onConfirm={() => {
            if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
          }}
        />
      </div>
    </PageWrapper>
  );
}
