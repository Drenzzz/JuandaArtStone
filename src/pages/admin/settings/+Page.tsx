import { useEffect, useState } from "react";
import { IconExternalLink } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { CoverPicker } from "../../../components/admin/media/cover-picker";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { AccountSettingsSection } from "../../../components/admin/settings/account-settings-section";
import { BusinessPreviewCard } from "../../../components/admin/settings/business-preview-card";
import { OpeningHoursPicker } from "../../../components/admin/settings/opening-hours-picker";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { apiGet, apiPatch } from "../../../lib/api-client";
import { toast } from "../../../lib/toast";
import { normalizeWhatsappNumber } from "../../../lib/whatsapp";

interface SettingsData {
  siteName: string;
  businessName: string;
  whatsappNumber: string;
  whatsappMessage: string | null;
  address: string | null;
  mapsUrl: string | null;
  openingHours: string | null;
  description: string | null;
  logoMediaId: string | null;
  faviconMediaId: string | null;
  socialLinks: Record<string, string> | null;
}

type SettingsTab = "bisnis" | "kontak" | "akun";

const TABS: Array<{ key: SettingsTab; label: string }> = [
  { key: "bisnis", label: "Profil Bisnis" },
  { key: "kontak", label: "Kontak & Lokasi" },
  { key: "akun", label: "Akun & Keamanan" },
];

function readTabFromHash(): SettingsTab {
  if (typeof window === "undefined") return "bisnis";
  const hash = window.location.hash.replace("#", "");
  if (hash === "kontak" || hash === "akun") return hash;
  return "bisnis";
}

export default function Page() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<SettingsTab>("bisnis");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => apiGet<SettingsData>("/api/v1/admin/settings"),
  });

  const [siteName, setSiteName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [whatsappMessage, setWhatsappMessage] = useState("");
  const [address, setAddress] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [openingHours, setOpeningHours] = useState("");
  const [description, setDescription] = useState("");
  const [instagram, setInstagram] = useState("");
  const [logoMediaId, setLogoMediaId] = useState<string | null>(null);
  const [faviconMediaId, setFaviconMediaId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    setActiveTab(readTabFromHash());
    const onHash = () => setActiveTab(readTabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!data) return;
    setSiteName(data.siteName ?? "");
    setBusinessName(data.businessName ?? "");
    setWhatsappNumber(data.whatsappNumber ?? "");
    setWhatsappMessage(data.whatsappMessage ?? "");
    setAddress(data.address ?? "");
    setMapsUrl(data.mapsUrl ?? "");
    setOpeningHours(data.openingHours ?? "");
    setDescription(data.description ?? "");
    setInstagram(data.socialLinks?.instagram ?? "");
    setLogoMediaId(data.logoMediaId ?? null);
    setFaviconMediaId(data.faviconMediaId ?? null);
    setDirty(false);
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: () =>
      apiPatch<SettingsData>("/api/v1/admin/settings", {
        siteName: siteName.trim(),
        businessName: businessName.trim(),
        whatsappNumber: whatsappNumber.trim(),
        whatsappMessage: whatsappMessage.trim() || null,
        address: address.trim() || null,
        mapsUrl: mapsUrl.trim() || "",
        openingHours: openingHours.trim() || null,
        description: description.trim() || null,
        logoMediaId,
        faviconMediaId,
        socialLinks: instagram.trim() ? { instagram: instagram.trim() } : {},
      }),
    onSuccess: (updated) => {
      setWhatsappNumber(updated.whatsappNumber ?? "");
      setDirty(false);
      setErrMsg("");
      void qc.invalidateQueries({ queryKey: ["admin", "settings"] });
      toast.success("Pengaturan bisnis disimpan.");
    },
    onError: (err: Error) => {
      setErrMsg(err.message);
      toast.error(err.message);
    },
  });

  function switchTab(next: SettingsTab) {
    setActiveTab(next);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${next}`);
    }
  }

  const textareaClass =
    "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
              {dirty && activeTab !== "akun" && (
                <span className="rounded bg-primary/12 px-2 py-0.5 text-[11px] font-medium text-primary">
                  Belum disimpan
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              Kelola identitas usaha, kontak WhatsApp publik, serta keamanan akun Anda.
            </p>
          </div>

          <Button
            type="button"
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<a href="/contact" target="_blank" rel="noopener noreferrer" />}
          >
            <IconExternalLink data-icon="inline-start" className="size-4" />
            Lihat Halaman Kontak
          </Button>
        </div>

        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <div
            role="tablist"
            aria-label="Bagian pengaturan"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border/80 bg-muted/60 p-1"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchTab(tab.key)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center rounded-lg px-3.5 text-xs font-medium transition-colors",
                    active
                      ? "bg-card text-foreground shadow-2xs ring-1 ring-border/70"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {activeTab === "akun" ? (
          <AccountSettingsSection />
        ) : (
          <form
            id="business-settings-form"
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
            className="flex flex-col gap-8"
          >
            {errMsg && (
              <div role="alert" className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
                {errMsg}
              </div>
            )}

            {activeTab === "bisnis" && (
              <div className="flex flex-col divide-y divide-border/70">
                <section className="flex flex-col gap-5 pb-8 lg:flex-row lg:gap-10">
                  <div className="shrink-0 lg:w-72">
                    <h2 className="text-base font-semibold text-foreground">Identitas Usaha</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Nama situs, nama bisnis, dan deskripsi singkat yang tampil di header, footer, dan metadata SEO.
                    </p>
                  </div>

                  <div className="flex max-w-xl flex-1 flex-col gap-4">
                    {isLoading ? (
                      <p className="text-sm text-muted-foreground">Memuat pengaturan...</p>
                    ) : (
                      <>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="grid gap-1.5">
                            <Label htmlFor="set-site-name">Nama Situs</Label>
                            <Input
                              id="set-site-name"
                              value={siteName}
                              onChange={(e) => {
                                setSiteName(e.target.value);
                                setDirty(true);
                              }}
                              required
                            />
                          </div>
                          <div className="grid gap-1.5">
                            <Label htmlFor="set-biz-name">Nama Bisnis</Label>
                            <Input
                              id="set-biz-name"
                              value={businessName}
                              onChange={(e) => {
                                setBusinessName(e.target.value);
                                setDirty(true);
                              }}
                              required
                            />
                          </div>
                        </div>

                        <div className="grid gap-1.5">
                          <Label htmlFor="set-desc">Deskripsi Singkat Bisnis</Label>
                          <textarea
                            id="set-desc"
                            rows={3}
                            value={description}
                            onChange={(e) => {
                              setDescription(e.target.value);
                              setDirty(true);
                            }}
                            placeholder="Deskripsi singkat tentang Juanda Art Stone untuk footer dan halaman publik..."
                            className={textareaClass}
                          />
                        </div>
                      </>
                    )}
                  </div>
                </section>

                <section className="flex flex-col gap-5 pt-8 lg:flex-row lg:gap-10">
                  <div className="shrink-0 lg:w-72">
                    <h2 className="text-base font-semibold text-foreground">Aset Merek</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Logo bisnis untuk navbar dan favicon situs untuk tab browser.
                    </p>
                  </div>

                  <div className="grid max-w-xl flex-1 gap-4 sm:grid-cols-2">
                    <CoverPicker
                      label="Logo Bisnis"
                      mediaId={logoMediaId}
                      onChange={(id) => {
                        setLogoMediaId(id);
                        setDirty(true);
                      }}
                    />
                    <CoverPicker
                      label="Favicon Situs"
                      mediaId={faviconMediaId}
                      onChange={(id) => {
                        setFaviconMediaId(id);
                        setDirty(true);
                      }}
                    />
                  </div>
                </section>
              </div>
            )}

            {activeTab === "kontak" && (
              <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
                <div className="flex flex-col divide-y divide-border/70 xl:col-span-8">
                  <section className="flex flex-col gap-5 pb-8 lg:flex-row lg:gap-10">
                    <div className="shrink-0 lg:w-64">
                      <h2 className="text-base font-semibold text-foreground">WhatsApp Publik</h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Format <span className="font-mono">08xx</span> otomatis dinormalisasi ke{" "}
                        <span className="font-mono">628xx</span> untuk semua tombol CTA.
                      </p>
                    </div>

                    <div className="flex max-w-xl flex-1 flex-col gap-4">
                      <div className="grid gap-1.5 sm:max-w-xs">
                        <Label htmlFor="set-wa">Nomor WhatsApp</Label>
                        <Input
                          id="set-wa"
                          value={whatsappNumber}
                          onChange={(e) => {
                            setWhatsappNumber(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="081234567890"
                          required
                        />
                        {whatsappNumber && (
                          <p className="text-xs tabular-nums text-muted-foreground">
                            Tersimpan: {normalizeWhatsappNumber(whatsappNumber)}
                          </p>
                        )}
                      </div>

                      <div className="grid gap-1.5">
                        <Label htmlFor="set-wa-msg">Pesan Default WhatsApp</Label>
                        <Input
                          id="set-wa-msg"
                          value={whatsappMessage}
                          onChange={(e) => {
                            setWhatsappMessage(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="Halo Juanda Art Stone, saya ingin konsultasi batu alam..."
                        />
                      </div>
                    </div>
                  </section>

                  <section className="flex flex-col gap-5 py-8 lg:flex-row lg:gap-10">
                    <div className="shrink-0 lg:w-64">
                      <h2 className="text-base font-semibold text-foreground">Jam Operasional</h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Atur hari buka dan jam layanan showroom atau workshop.
                      </p>
                    </div>

                    <div className="max-w-xl flex-1">
                      <OpeningHoursPicker
                        value={openingHours}
                        onChange={(next) => {
                          setOpeningHours(next);
                          setDirty(true);
                        }}
                      />
                    </div>
                  </section>

                  <section className="flex flex-col gap-5 pt-8 lg:flex-row lg:gap-10">
                    <div className="shrink-0 lg:w-64">
                      <h2 className="text-base font-semibold text-foreground">Alamat &amp; Tautan</h2>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Alamat fisik, titik Google Maps, dan akun Instagram resmi.
                      </p>
                    </div>

                    <div className="flex max-w-xl flex-1 flex-col gap-4">
                      <div className="grid gap-1.5">
                        <Label htmlFor="set-address">Alamat Lengkap</Label>
                        <textarea
                          id="set-address"
                          rows={2}
                          value={address}
                          onChange={(e) => {
                            setAddress(e.target.value);
                            setDirty(true);
                          }}
                          placeholder="Jl. ..."
                          className={textareaClass}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                          <Label htmlFor="set-maps">URL Google Maps</Label>
                          <Input
                            id="set-maps"
                            type="url"
                            value={mapsUrl}
                            onChange={(e) => {
                              setMapsUrl(e.target.value);
                              setDirty(true);
                            }}
                            placeholder="https://maps.google.com/..."
                          />
                        </div>
                        <div className="grid gap-1.5">
                          <Label htmlFor="set-ig">Instagram URL</Label>
                          <Input
                            id="set-ig"
                            type="url"
                            value={instagram}
                            onChange={(e) => {
                              setInstagram(e.target.value);
                              setDirty(true);
                            }}
                            placeholder="https://instagram.com/..."
                          />
                        </div>
                      </div>
                    </div>
                  </section>
                </div>

                <div className="xl:sticky xl:top-20 xl:col-span-4">
                  <BusinessPreviewCard
                    businessName={businessName}
                    whatsappNumber={whatsappNumber}
                    whatsappMessage={whatsappMessage}
                    openingHours={openingHours}
                    address={address}
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-5">
              <p className="text-xs text-muted-foreground">
                Perubahan pengaturan bisnis langsung berlaku di halaman publik tanpa rebuild.
              </p>
              <Button type="submit" disabled={isLoading || saveMutation.isPending}>
                {saveMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan Bisnis"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </PageWrapper>
  );
}
