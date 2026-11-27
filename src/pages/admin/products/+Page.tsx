import { useState } from "react";
import { IconCategory, IconLayoutGrid, IconPlus, IconSearch, IconTable } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CategoryManagerDialog,
  type CategoryRow,
} from "../../../components/admin/categories/category-manager";
import { ConfirmationDialog } from "../../../components/admin/confirmation-dialog";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { AdminPagination } from "../../../components/admin/pagination";
import { ProductDetailDialog } from "../../../components/admin/products/product-detail-dialog";
import { ProductFormDialog } from "../../../components/admin/products/product-form-dialog";
import { ProductGrid } from "../../../components/admin/products/product-grid";
import { ProductTable, type AdminProductRow } from "../../../components/admin/products/product-table";
import { TableSkeleton } from "../../../components/admin/table-skeleton";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import { useDebounce } from "../../../hooks/use-debounce";
import { apiDelete, apiGet, apiGetRaw, apiPatch } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";

interface ProductListResponse {
  data: AdminProductRow[];
  meta: { page: number; limit: number; total: number; hasNext: boolean };
}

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
  const [editing, setEditing] = useState<AdminProductRow | null>(null);
  const [detailItem, setDetailItem] = useState<AdminProductRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ row: AdminProductRow; force: boolean } | null>(null);

  const { data: categories = [] } = useQuery({
    queryKey: ["admin", "categories", "products", false],
    queryFn: () => apiGet<CategoryRow[]>("/api/v1/admin/categories/products"),
  });

  const isTrash = statusFilter === "trashed";
  const sp = new URLSearchParams({ page: String(page), limit: "12" });
  if (debouncedQ) sp.set("q", debouncedQ);
  if (isTrash) sp.set("trash", "trashed");
  else if (statusFilter !== "all") sp.set("status", statusFilter);
  if (categoryFilter !== "__all") sp.set("categoryId", categoryFilter);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "products", debouncedQ, statusFilter, categoryFilter, page],
    queryFn: () => apiGetRaw<ProductListResponse>(`/api/v1/admin/products?${sp.toString()}`),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { status: "draft" | "published" } | { action: "restore" } }) =>
      apiPatch(`/api/v1/admin/products/${id}/status`, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "products"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Status produk diperbarui.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id, force }: { id: string; force: boolean }) =>
      apiDelete(`/api/v1/admin/products/${id}${force ? "?force=true" : ""}`),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin", "products"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      setDeleteTarget(null);
      toast.success("Produk dihapus.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const catItems: Record<string, string> = { __all: "Semua Kategori" };
  for (const c of categories) {
    catItems[c.id] = c.name;
  }

  return (
    <PageWrapper>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Produk Batu Alam</h1>
            <p className="text-sm text-muted-foreground">
              Kelola katalog, spesifikasi batu, foto galeri, dan status terbit.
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
              Tambah Produk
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
                placeholder="Cari nama produk..."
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

        {isLoading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : view === "table" ? (
          <ProductTable
            items={data?.data ?? []}
            isTrash={isTrash}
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
            onRestore={(row) =>
              statusMutation.mutate({ id: row.id, payload: { action: "restore" } })
            }
          />
        ) : (
          <ProductGrid
            items={data?.data ?? []}
            isTrash={isTrash}
            onDetail={setDetailItem}
            onEdit={(row) => {
              setEditing(row);
              setFormOpen(true);
            }}
            onTrash={(row, force) => setDeleteTarget({ row, force })}
            onRestore={(row) =>
              statusMutation.mutate({ id: row.id, payload: { action: "restore" } })
            }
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

        <ProductFormDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          editing={editing}
          categories={categories}
          onOpenCategoryManager={() => setCatOpen(true)}
        />

        <ProductDetailDialog
          item={detailItem}
          onClose={() => setDetailItem(null)}
          onEdit={(row) => {
            setEditing(row);
            setFormOpen(true);
          }}
        />

        <CategoryManagerDialog kind="products" open={catOpen} onOpenChange={setCatOpen} />

        <ConfirmationDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title={deleteTarget?.force ? "Hapus Permanen Produk" : "Pindahkan ke Sampah"}
          description={
            deleteTarget?.force
              ? `Hapus permanen "${deleteTarget.row.name}" beserta relasi galerinya?`
              : `Pindahkan "${deleteTarget?.row.name ?? ""}" ke sampah?`
          }
          confirmLabel={deleteTarget?.force ? "Hapus Permanen" : "Buang"}
          destructive
          pending={deleteMutation.isPending}
          onConfirm={() => {
            if (deleteTarget) {
              deleteMutation.mutate({ id: deleteTarget.row.id, force: deleteTarget.force });
            }
          }}
        />
      </div>
    </PageWrapper>
  );
}
