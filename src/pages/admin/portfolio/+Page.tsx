import { useState } from "react";
import {
  IconCategory,
  IconLayoutGrid,
  IconPlus,
  IconRestore,
  IconSearch,
  IconTable,
  IconTrash,
  IconWorld,
  IconWorldOff,
} from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CategoryManagerDialog,
  type CategoryRow,
} from "../../../components/admin/categories/category-manager";
import { ConfirmationDialog } from "../../../components/admin/confirmation-dialog";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { AdminPagination } from "../../../components/admin/pagination";
import { PortfolioDetailDialog } from "../../../components/admin/portfolio/portfolio-detail-dialog";
import { PortfolioFormDialog } from "../../../components/admin/portfolio/portfolio-form-dialog";
import { PortfolioGrid } from "../../../components/admin/portfolio/portfolio-grid";
import { PortfolioTable, type AdminProjectRow } from "../../../components/admin/portfolio/portfolio-table";
import { TableSkeleton } from "../../../components/admin/table-skeleton";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { useDebounce } from "../../../hooks/use-debounce";
import { apiDelete, apiGet, apiGetRaw, apiPatch, apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";

interface PortfolioListResponse {
  data: AdminProjectRow[];
  meta: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
    counts?: {
      all: number;
      published: number;
      draft: number;
      trashed: number;
    };
  };
}

type BulkAction = "publish" | "draft" | "trash" | "restore" | "delete_permanent";

const STATUS_ITEMS = {
  all: "Semua Status",
  published: "Terbit",
  draft: "Draft",
  trashed: "Sampah",
};

export default function Page() {
  const qc = useQueryClient();
  const [view, setView] = useState<"table" | "grid">("table");
  const [search, setSearch] = useState("");
  const debouncedQ = useDebounce(search, 400);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("__all");
  const [page, setPage] = useState(1);

  const [catOpen, setCatOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminProjectRow | null>(null);
  const [detailItem, setDetailItem] = useState<AdminProjectRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ row: AdminProjectRow; force: boolean } | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [bulkConfirm, setBulkConfirm] = useState<BulkAction | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ["admin", "categories", "portfolio", false],
    queryFn: () => apiGet<CategoryRow[]>("/api/v1/admin/categories/portfolio"),
  });

  const isTrash = statusFilter === "trashed";
  const sp = new URLSearchParams({ page: String(page), limit: "12" });
  if (debouncedQ) sp.set("q", debouncedQ);
  if (isTrash) sp.set("trash", "trashed");
  else if (statusFilter !== "all") sp.set("status", statusFilter);
  if (categoryFilter !== "__all") sp.set("categoryId", categoryFilter);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "projects", debouncedQ, statusFilter, categoryFilter, page],
    queryFn: () => apiGetRaw<PortfolioListResponse>(`/api/v1/admin/projects?${sp.toString()}`),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { status: "draft" | "published" } | { action: "restore" } }) =>
      apiPatch(`/api/v1/admin/projects/${id}/status`, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Status proyek diperbarui.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, force }: { id: string; force: boolean }) =>
      apiDelete(`/api/v1/admin/projects/${id}${force ? "?force=true" : ""}`),
    onSuccess: (_res, vars) => {
      void qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDeleteTarget(null);
      toast.success(vars.force ? "Proyek dihapus permanen." : "Proyek dipindahkan ke sampah.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const bulkMutation = useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: BulkAction }) =>
      apiPost<{ affected: number; action: BulkAction }>("/api/v1/admin/projects/bulk", {
        ids,
        action,
      }),
    onSuccess: (res) => {
      void qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setSelectedIds(new Set());
      setBulkConfirm(null);
      toast.success(`${res.affected} proyek berhasil diperbarui.`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const catItems: Record<string, string> = { __all: "Semua Kategori" };
  for (const c of categories) catItems[c.id] = c.name;

  const items = data?.data ?? [];

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (items.length === 0) return;
    if (items.every((item) => selectedIds.has(item.id))) {
      clearSelection();
    } else {
      setSelectedIds(new Set(items.map((item) => item.id)));
    }
  }

  function runBulk(action: BulkAction) {
    if (selectedIds.size === 0) return;
    if (action === "trash" || action === "delete_permanent") {
      setBulkConfirm(action);
      return;
    }
    bulkMutation.mutate({ ids: Array.from(selectedIds), action });
  }

  return (
    <PageWrapper>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Portofolio Pemasangan</h1>
            <p className="text-sm text-muted-foreground">
              Kelola proyek terpasang, galeri dokumentasi, lokasi, tahun, dan lingkup pekerjaan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setCatOpen(true)}>
              <IconCategory className="size-4" />
              Kelola Kategori
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <IconPlus className="size-4" />
              Tambah Proyek
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-60">
              <IconSearch className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari judul proyek..."
                className="pl-8"
              />
            </div>
            <Select
              value={statusFilter}
              items={STATUS_ITEMS}
              onValueChange={(v) => {
                if (v) {
                  setStatusFilter(v);
                  setPage(1);
                  clearSelection();
                }
              }}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="published">Terbit</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="trashed">Sampah</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={categoryFilter}
              items={catItems}
              onValueChange={(v) => {
                if (v) {
                  setCategoryFilter(v);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all">Semua Kategori</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
            <Button
              type="button"
              size="icon-xs"
              variant={view === "table" ? "default" : "ghost"}
              aria-label="Tampilan tabel"
              onClick={() => setView("table")}
            >
              <IconTable className="size-4" />
            </Button>
            <Button
              type="button"
              size="icon-xs"
              variant={view === "grid" ? "default" : "ghost"}
              aria-label="Tampilan grid"
              onClick={() => setView("grid")}
            >
              <IconLayoutGrid className="size-4" />
            </Button>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/35 bg-primary/8 px-4 py-2.5">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-semibold tabular-nums text-foreground">
                {selectedIds.size} proyek dipilih
              </span>
              <button
                type="button"
                onClick={clearSelection}
                className="cursor-pointer text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
              >
                Batal pilih
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isTrash ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={bulkMutation.isPending}
                    onClick={() => runBulk("restore")}
                  >
                    <IconRestore data-icon="inline-start" className="size-4" />
                    Pulihkan
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={bulkMutation.isPending}
                    onClick={() => runBulk("delete_permanent")}
                  >
                    <IconTrash data-icon="inline-start" className="size-4" />
                    Hapus Permanen
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={bulkMutation.isPending}
                    onClick={() => runBulk("publish")}
                  >
                    <IconWorld data-icon="inline-start" className="size-4" />
                    Terbitkan
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={bulkMutation.isPending}
                    onClick={() => runBulk("draft")}
                  >
                    <IconWorldOff data-icon="inline-start" className="size-4" />
                    Tarik ke Draft
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={bulkMutation.isPending}
                    onClick={() => runBulk("trash")}
                  >
                    <IconTrash data-icon="inline-start" className="size-4" />
                    Hapus Sementara
                  </Button>
                </>
              )}
            </div>
          </div>
        )}

        {isLoading ? (
          <TableSkeleton rows={5} cols={5} />
        ) : view === "table" ? (
          <PortfolioTable
            items={items}
            isTrash={isTrash}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
            onDetail={setDetailItem}
            onEdit={(row) => {
              setEditing(row);
              setFormOpen(true);
            }}
            onTogglePublish={(row) =>
              statusMutation.mutate({
                id: row.id,
                payload: { status: row.status === "published" ? "draft" : "published" },
              })
            }
            onTrash={(row, force) => setDeleteTarget({ row, force })}
            onRestore={(row) => statusMutation.mutate({ id: row.id, payload: { action: "restore" } })}
          />
        ) : (
          <PortfolioGrid
            items={items}
            isTrash={isTrash}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onDetail={setDetailItem}
            onEdit={(row) => {
              setEditing(row);
              setFormOpen(true);
            }}
            onTrash={(row, force) => setDeleteTarget({ row, force })}
            onRestore={(row) => statusMutation.mutate({ id: row.id, payload: { action: "restore" } })}
          />
        )}

        {data?.meta && (
          <AdminPagination
            page={data.meta.page}
            total={data.meta.total}
            limit={data.meta.limit}
            onPageChange={setPage}
          />
        )}

        <PortfolioFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          editing={editing}
          categories={categories}
          onOpenCategoryManager={() => setCatOpen(true)}
        />
        <PortfolioDetailDialog
          item={detailItem}
          onClose={() => setDetailItem(null)}
          onEdit={(row) => {
            setEditing(row);
            setFormOpen(true);
          }}
        />
        <CategoryManagerDialog kind="portfolio" open={catOpen} onOpenChange={setCatOpen} />
        <ConfirmationDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title={deleteTarget?.force ? "Hapus Permanen Proyek" : "Hapus Sementara Proyek"}
          description={
            deleteTarget?.force
              ? `Hapus permanen "${deleteTarget.row.title}" beserta relasi galerinya? Tindakan ini tidak bisa dibatalkan.`
              : `Proyek "${deleteTarget?.row.title ?? ""}" akan dipindahkan ke Sampah (hapus sementara) dan disembunyikan dari publik.`
          }
          confirmLabel={deleteTarget?.force ? "Hapus Permanen" : "Hapus Sementara"}
          destructive
          pending={deleteMutation.isPending}
          onConfirm={() => {
            if (deleteTarget) deleteMutation.mutate({ id: deleteTarget.row.id, force: deleteTarget.force });
          }}
        />
        <ConfirmationDialog
          open={Boolean(bulkConfirm)}
          onOpenChange={(v) => !v && setBulkConfirm(null)}
          title={
            bulkConfirm === "delete_permanent"
              ? `Hapus permanen ${selectedIds.size} proyek?`
              : `Hapus sementara ${selectedIds.size} proyek?`
          }
          description={
            bulkConfirm === "delete_permanent"
              ? `${selectedIds.size} proyek terpilih beserta relasi galerinya akan dihapus permanen dan tidak bisa dipulihkan.`
              : `${selectedIds.size} proyek terpilih akan dipindahkan ke Sampah (hapus sementara).`
          }
          confirmLabel={bulkConfirm === "delete_permanent" ? "Hapus Permanen" : "Hapus Sementara"}
          destructive
          pending={bulkMutation.isPending}
          onConfirm={() => {
            if (bulkConfirm) bulkMutation.mutate({ ids: Array.from(selectedIds), action: bulkConfirm });
          }}
        />
      </div>
    </PageWrapper>
  );
}
