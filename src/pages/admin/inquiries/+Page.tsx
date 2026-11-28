import { useState } from "react";
import {
  IconArchive,
  IconCheck,
  IconMailOpened,
  IconSearch,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { ConfirmationDialog } from "../../../components/admin/confirmation-dialog";
import { InquiryDetailPanel } from "../../../components/admin/inquiries/inquiry-detail-panel";
import { InquiryList, type InquiryRow } from "../../../components/admin/inquiries/inquiry-list";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { AdminPagination } from "../../../components/admin/pagination";
import { TableSkeleton } from "../../../components/admin/table-skeleton";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../../components/ui/sheet";
import { useDebounce } from "../../../hooks/use-debounce";
import { apiDelete, apiGetRaw, apiPatch, apiPost } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";

interface InquiriesListResponse {
  data: InquiryRow[];
  counts: Record<"new" | "read" | "replied" | "archived" | "all", number>;
  meta: { page: number; limit: number; total: number; hasNext: boolean };
}

type BulkAction = "read" | "replied" | "archived" | "delete";

const TABS: Array<{ key: "new" | "read" | "replied" | "archived" | "all"; label: string }> = [
  { key: "new", label: "Baru" },
  { key: "read", label: "Dibaca" },
  { key: "replied", label: "Dibalas" },
  { key: "archived", label: "Arsip" },
  { key: "all", label: "Semua" },
];

const SORT_ITEMS = {
  newest: "Urut: Terbaru",
  oldest: "Urut: Terlama",
};

export default function Page() {
  const qc = useQueryClient();
  const [statusTab, setStatusTab] = useState<"new" | "read" | "replied" | "archived" | "all">("new");
  const [search, setSearch] = useState("");
  const debouncedQ = useDebounce(search, 400);
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<InquiryRow | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InquiryRow | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [bulkConfirm, setBulkConfirm] = useState<BulkAction | null>(null);

  const queryParams = new URLSearchParams({ sort, page: String(page) });
  if (statusTab !== "all") queryParams.set("status", statusTab);
  if (debouncedQ) queryParams.set("q", debouncedQ);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "inquiries", statusTab, debouncedQ, sort, page],
    queryFn: () => apiGetRaw<InquiriesListResponse>(`/api/v1/admin/inquiries?${queryParams.toString()}`),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: InquiryRow["status"] }) =>
      apiPatch<InquiryRow>(`/api/v1/admin/inquiries/${id}/status`, { status }),
    onSuccess: (updated) => {
      setSelected((prev) => (prev?.id === updated.id ? { ...prev, status: updated.status } : prev));
      void qc.invalidateQueries({ queryKey: ["admin", "inquiries"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiDelete(`/api/v1/admin/inquiries/${id}`),
    onSuccess: () => {
      if (selected?.id === deleteTarget?.id) {
        setSelected(null);
        setMobileSheetOpen(false);
      }
      setDeleteTarget(null);
      void qc.invalidateQueries({ queryKey: ["admin", "inquiries"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success("Pertanyaan dihapus.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const bulkMutation = useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: BulkAction }) =>
      apiPost<{ affected: number; action: BulkAction }>("/api/v1/admin/inquiries/bulk", {
        ids,
        action,
      }),
    onSuccess: (res) => {
      if (selected && selectedIds.has(selected.id)) {
        if (res.action === "delete") {
          setSelected(null);
          setMobileSheetOpen(false);
        } else {
          setSelected((prev) => (prev ? { ...prev, status: res.action as InquiryRow["status"] } : prev));
        }
      }
      setSelectedIds(new Set());
      setBulkConfirm(null);
      void qc.invalidateQueries({ queryKey: ["admin", "inquiries"] });
      void qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success(
        res.action === "delete"
          ? `${res.affected} pertanyaan dihapus.`
          : `${res.affected} pertanyaan diperbarui.`,
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const counts = data?.counts ?? { new: 0, read: 0, replied: 0, archived: 0, all: 0 };
  const items = data?.data ?? [];
  const hasActiveFilters = Boolean(debouncedQ);
  const selectedIndex = selected ? items.findIndex((row) => row.id === selected.id) : -1;

  function clearSelection() {
    setSelectedIds(new Set());
  }

  function resetFilters() {
    setSearch("");
    setPage(1);
    clearSelection();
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
    if (action === "delete") {
      setBulkConfirm(action);
      return;
    }
    bulkMutation.mutate({ ids: Array.from(selectedIds), action });
  }

  function handleSelect(item: InquiryRow) {
    setSelected(item);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
    // Silent auto-mark read saat klik pesan berstatus new (FR-A14)
    if (item.status === "new") {
      statusMutation.mutate({ id: item.id, status: "read" });
    }
  }

  function handleStep(offset: -1 | 1) {
    if (selectedIndex < 0) return;
    const nextItem = items[selectedIndex + offset];
    if (nextItem) handleSelect(nextItem);
  }

  return (
    <PageWrapper>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Inquiries</h1>
            <p className="text-sm tabular-nums text-muted-foreground">
              {counts.new > 0
                ? `${counts.new} pertanyaan baru menunggu balasan · ${counts.all} total pesan`
                : `Semua pertanyaan baru sudah ditangani · ${counts.all} total pesan`}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card/60 p-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter status pertanyaan"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-muted/60 p-1"
          >
            {TABS.map((tab) => {
              const active = statusTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setStatusTab(tab.key);
                    setPage(1);
                    clearSelection();
                  }}
                  className={cn(
                    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-card text-foreground shadow-2xs ring-1 ring-border/70"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded px-1 text-[11px] tabular-nums",
                      active ? "bg-primary/15 text-primary" : "text-muted-foreground/80",
                    )}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <IconSearch className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                  clearSelection();
                }}
                placeholder="Cari nama, telepon, atau pesan..."
                className="pr-7 pl-8"
              />
              {search && (
                <button
                  type="button"
                  aria-label="Hapus pencarian"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute top-2 right-2 cursor-pointer text-muted-foreground hover:text-foreground"
                >
                  <IconX className="size-4" />
                </button>
              )}
            </div>

            <Select
              value={sort}
              items={SORT_ITEMS}
              onValueChange={(v) => {
                if (v === "newest" || v === "oldest") {
                  setSort(v);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Urut: Terbaru</SelectItem>
                <SelectItem value="oldest">Urut: Terlama</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/35 bg-primary/8 px-4 py-2.5">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-semibold tabular-nums text-foreground">
                {selectedIds.size} pertanyaan dipilih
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
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={bulkMutation.isPending}
                onClick={() => runBulk("read")}
              >
                <IconMailOpened data-icon="inline-start" className="size-4" />
                Tandai Dibaca
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={bulkMutation.isPending}
                onClick={() => runBulk("replied")}
              >
                <IconCheck data-icon="inline-start" className="size-4" />
                Tandai Dibalas
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={bulkMutation.isPending}
                onClick={() => runBulk("archived")}
              >
                <IconArchive data-icon="inline-start" className="size-4" />
                Arsipkan
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={bulkMutation.isPending}
                onClick={() => runBulk("delete")}
              >
                <IconTrash data-icon="inline-start" className="size-4" />
                Hapus
              </Button>
            </div>
          </div>
        )}

        {data?.meta && !isLoading && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="tabular-nums">
              Menampilkan {items.length} dari {data.meta.total} pertanyaan
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="cursor-pointer font-medium text-primary hover:underline"
              >
                Reset filter
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-border/80 bg-card lg:h-[calc(100vh-250px)] lg:min-h-[540px] lg:grid-cols-[360px_1fr]">
          <div className="flex flex-col overflow-hidden border-b border-border/80 lg:border-r lg:border-b-0">
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="p-3">
                  <TableSkeleton rows={6} cols={2} />
                </div>
              ) : (
                <InquiryList
                  items={items}
                  selectedId={selected?.id ?? null}
                  selectedIds={selectedIds}
                  showStatusPill={statusTab === "all"}
                  hasActiveFilters={hasActiveFilters}
                  onToggleSelect={toggleSelect}
                  onToggleSelectAll={toggleSelectAll}
                  onResetFilters={resetFilters}
                  onSelect={handleSelect}
                />
              )}
            </div>
            {data?.meta && data.meta.total > data.meta.limit && (
              <div className="shrink-0 border-t border-border/80 px-4 py-2.5">
                <AdminPagination
                  page={data.meta.page}
                  total={data.meta.total}
                  limit={data.meta.limit}
                  onPageChange={(nextPage) => {
                    setPage(nextPage);
                    clearSelection();
                  }}
                />
              </div>
            )}
          </div>

          <div className="hidden overflow-y-auto lg:block">
            <InquiryDetailPanel
              item={selected}
              hasPrev={selectedIndex > 0}
              hasNext={selectedIndex >= 0 && selectedIndex < items.length - 1}
              onPrev={() => handleStep(-1)}
              onNext={() => handleStep(1)}
              onChangeStatus={(id, status) => statusMutation.mutate({ id, status })}
              onDelete={setDeleteTarget}
            />
          </div>
        </div>

        <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
          <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-lg">
            <SheetHeader className="border-b border-border/80 px-6 py-4">
              <SheetTitle>Detail Pertanyaan</SheetTitle>
            </SheetHeader>
            <InquiryDetailPanel
              item={selected}
              hasPrev={selectedIndex > 0}
              hasNext={selectedIndex >= 0 && selectedIndex < items.length - 1}
              onPrev={() => handleStep(-1)}
              onNext={() => handleStep(1)}
              onChangeStatus={(id, status) => statusMutation.mutate({ id, status })}
              onDelete={setDeleteTarget}
            />
          </SheetContent>
        </Sheet>

        <ConfirmationDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(v) => !v && setDeleteTarget(null)}
          title="Hapus Pertanyaan"
          description={`Hapus pesan dari "${deleteTarget?.name ?? ""}" secara permanen?`}
          confirmLabel="Hapus"
          destructive
          pending={deleteMutation.isPending}
          onConfirm={() => {
            if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
          }}
        />
        <ConfirmationDialog
          open={Boolean(bulkConfirm)}
          onOpenChange={(v) => !v && setBulkConfirm(null)}
          title={`Hapus permanen ${selectedIds.size} pertanyaan?`}
          description={`${selectedIds.size} pertanyaan terpilih akan dihapus permanen dan tidak bisa dipulihkan.`}
          confirmLabel="Hapus Permanen"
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
