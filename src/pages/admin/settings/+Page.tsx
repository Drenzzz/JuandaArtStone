import { useEffect, useState } from "react";
import { IconBuildingStore, IconExternalLink, IconMapPin } from "@tabler/icons-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CoverPicker } from "../../../components/admin/media/cover-picker";
import { PageWrapper } from "../../../components/admin/page-wrapper";
import { AccountSettingsSection } from "../../../components/admin/settings/account-settings-section";
import { BusinessPreviewCard } from "../../../components/admin/settings/business-preview-card";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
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

export default function Page() {
  const qc = useQueryClient();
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
  const [errMsg, setErrMsg] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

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
      setSavedMsg("Pengaturan bisnis disimpan dan berlaku langsung di halaman publik.");
      setErrMsg("");
      void qc.invalidateQueries({ queryKey: ["admin", "settings"] });
      toast.success("Pengaturan disimpan.");
    },
    onError: (err: Error) => {
      setSavedMsg("");
      setErrMsg(err.message);
      toast.error(err.message);
    },
  });

  const textareaClass =
    "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

  return (
    <PageWrapper>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Pengaturan</h1>
            <p className="text-sm text-muted-foreground">
              Kelola identitas usaha, kontak WhatsApp publik, aset merek, serta profil dan keamanan akun Anda.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50"
            >
              <IconExternalLink className="size-4 text-muted-foreground" />
              <span>Lihat Halaman Kontak</span>
            </a>
            <Button
              type="submit"
              form="business-settings-form"
              disabled={isLoading || saveMutation.isPending}
            >
              {saveMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan Bisnis"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <form
              id="business-settings-form"
              onSubmit={(e) => {
                e.preventDefault();
                saveMutation.mutate();
              }}
              className="flex flex-col gap-5"
            >
              {errMsg && (
                <div role="alert" className="rounded-lg bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
                  {errMsg}
                </div>
              )}
              {savedMsg && (
                <output className="rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm">
                  {savedMsg}
                </output>
              )}

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <IconBuildingStore className="size-4 text-primary" />
                    <CardTitle>Identitas &amp; Aset Merek</CardTitle>
                  </div>
                  <CardDescription>
                    Nama situs, ringkasan usaha, logo, dan favicon yang tampil di header, footer, dan metadata SEO.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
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
                            onChange={(e) => setSiteName(e.target.value)}
                            required
                          />
                        </div>
                        <div className="grid gap-1.5">
                          <Label htmlFor="set-biz-name">Nama Bisnis</Label>
                          <Input
                            id="set-biz-name"
                            value={businessName}
                            onChange={(e) => setBusinessName(e.target.value)}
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
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Deskripsi singkat tentang Juanda Art Stone untuk footer dan halaman publik..."
                          className={textareaClass}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <CoverPicker
                          label="Logo Bisnis"
                          mediaId={logoMediaId}
                          onChange={setLogoMediaId}
                        />
                        <CoverPicker
                          label="Favicon Situs"
                          mediaId={faviconMediaId}
                          onChange={setFaviconMediaId}
                        />
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <IconMapPin className="size-4 text-primary" />
                    <CardTitle>Kontak, Lokasi &amp; WhatsApp</CardTitle>
                  </div>
                  <CardDescription>
                    Nomor WhatsApp otomatis dinormalisasi dari format 08xx menjadi 628xx dan langsung aktif di seluruh tombol CTA.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  {isLoading ? (
                    <p className="text-sm text-muted-foreground">Memuat pengaturan...</p>
                  ) : (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid gap-1.5">
                          <Label htmlFor="set-wa">Nomor WhatsApp</Label>
                          <Input
                            id="set-wa"
                            value={whatsappNumber}
                            onChange={(e) => setWhatsappNumber(e.target.value)}
                            placeholder="081234567890"
                            required
                          />
                          {whatsappNumber && (
                            <p className="text-xs text-muted-foreground tabular-nums">
                              Format tersimpan: {normalizeWhatsappNumber(whatsappNumber)}
                            </p>
                          )}
                        </div>
                        <div className="grid gap-1.5">
                          <Label htmlFor="set-hours">Jam Operasional</Label>
                          <Input
                            id="set-hours"
                            value={openingHours}
                            onChange={(e) => setOpeningHours(e.target.value)}
                            placeholder="Senin - Sabtu, 08.00 - 17.00"
                          />
                        </div>
                      </div>

                      <div className="grid gap-1.5">
                        <Label htmlFor="set-wa-msg">Pesan Default WhatsApp</Label>
                        <Input
                          id="set-wa-msg"
                          value={whatsappMessage}
                          onChange={(e) => setWhatsappMessage(e.target.value)}
                          placeholder="Halo Juanda Art Stone, saya ingin konsultasi batu alam..."
                        />
                      </div>

                      <div className="grid gap-1.5">
                        <Label htmlFor="set-address">Alamat Lengkap</Label>
                        <textarea
                          id="set-address"
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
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
                            onChange={(e) => setMapsUrl(e.target.value)}
                            placeholder="https://maps.google.com/..."
                          />
                        </div>
                        <div className="grid gap-1.5">
                          <Label htmlFor="set-ig">Instagram URL</Label>
                          <Input
                            id="set-ig"
                            type="url"
                            value={instagram}
                            onChange={(e) => setInstagram(e.target.value)}
                            placeholder="https://instagram.com/..."
                          />
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/80 bg-card px-4 py-3">
                <p className="text-xs text-muted-foreground">
                  Perubahan pengaturan bisnis langsung berlaku di halaman publik tanpa rebuild.
                </p>
                <Button type="submit" disabled={isLoading || saveMutation.isPending}>
                  {saveMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan Bisnis"}
                </Button>
              </div>
            </form>
          </div>

          <div className="flex flex-col gap-5 xl:col-span-4">
            <BusinessPreviewCard
              businessName={businessName}
              whatsappNumber={whatsappNumber}
              whatsappMessage={whatsappMessage}
              openingHours={openingHours}
              address={address}
            />
            <AccountSettingsSection />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
