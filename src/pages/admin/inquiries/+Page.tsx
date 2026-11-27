import { useState } from "react";
import { IconSearch } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { ConfirmationDialog } from "../../../components/admin/confirmation-dialog";
import {
  InquiryDetailPanel,
} from "../../../components/admin/inquiries/inquiry-detail-panel";
import {
  InquiryList,
  type InquiryRow,
} from "../../../components/admin/inquiries/inquiry-list";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { AdminPagination } from "../../../components/admin/pagination";
import { TableSkeleton } from "../../../components/admin/table-skeleton";
import { Input } from "../../../components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../../../components/ui/sheet";
import { useDebounce } from "../../../hooks/use-debounce";
import { apiDelete, apiGetRaw, apiPatch } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";

interface InquiriesListResponse {
  data: InquiryRow[];
  counts: Record<"new" | "read" | "replied" | "archived" | "all", number>;
  meta: { page: number; limit: number; total: number; hasNext: boolean };
}

const TABS: Array<{ key: "new" | "read" | "replied" | "archived" | "all"; label: string }> = [
  { key: "new", label: "Baru" },
  { key: "read", label: "Dibaca" },
  { key: "replied", label: "Dibalas" },
  { key: "archived", label: "Arsip" },
  { key: "all", label: "Semua" },
];

export default function Page() {
  const qc = useQueryClient();
  const [statusTab, setStatusTab] = useState<"new" | "read" | "replied" | "archived" | "all">("new");
  const [search, setSearch] = useState("");
  const debouncedQ = useDebounce(search, 400);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<InquiryRow | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InquiryRow | null>(null);

  const queryParams = new URLSearchParams();
  if (statusTab !== "all") queryParams.set("status", statusTab);
  if (debouncedQ) queryParams.set("q", debouncedQ);
  queryParams.set("page", String(page));

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "inquiries", statusTab, debouncedQ, page],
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
      toast.success("Inquiry dihapus.");
    },
    onError: (err: Error) => toast.error(err.message),
  });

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

  const counts = data?.counts ?? { new: 0, read: 0, replied: 0, archived: 0, all: 0 };
  const items = data?.data ?? [];

  return (
    <PageWrapper>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Inquiries</h1>
            <p className="text-sm text-muted-foreground">
              Kelola pertanyaan pelanggan dan balas langsung melalui WhatsApp.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <IconSearch className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Cari nama atau telepon..."
              className="pl-8"
            />
          </div>
        </div>

        {/* Status tabs dengan counter (N) */}
        <div className="flex flex-wrap gap-1 border-b border-border">
          {TABS.map((tab) => {
            const active = statusTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setStatusTab(tab.key);
                  setPage(1);
                }}
                className={cn(
                  "border-b-2 px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label} ({counts[tab.key]})
              </button>
            );
          })}
        </div>

        {/* Master-Detail layout */}
        <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-border bg-card lg:grid-cols-[380px_1fr]">
          <div className="border-b border-border lg:border-r lg:border-b-0">
            {isLoading ? (
              <div className="p-3">
                <TableSkeleton rows={5} cols={2} />
              </div>
            ) : (
              <>
                <InquiryList
                  items={items}
                  selectedId={selected?.id ?? null}
                  onSelect={handleSelect}
                />
                {data?.meta && (
                  <div className="px-4 pb-4">
                    <AdminPagination
                      page={data.meta.page}
                      total={data.meta.total}
                      limit={data.meta.limit}
                      onPageChange={setPage}
                    />
                  </div>
                )}
              </>
            )}
          </div>

          <div className="hidden lg:block">
            <InquiryDetailPanel
              item={selected}
              onChangeStatus={(id, status) => statusMutation.mutate({ id, status })}
              onDelete={setDeleteTarget}
            />
          </div>
        </div>

        {/* Mobile Sheet <1024px */}
        <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
          <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>Detail Pertanyaan</SheetTitle>
            </SheetHeader>
            <InquiryDetailPanel
              item={selected}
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
      </div>
    </PageWrapper>
  );
}
