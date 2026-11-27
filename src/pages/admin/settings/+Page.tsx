import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CoverPicker } from "../../../components/admin/media/cover-picker";
import { PageWrapper } from "../../../components/admin/page-wrapper";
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

  return (
    <PageWrapper>
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pengaturan Bisnis</h1>
          <p className="text-sm text-muted-foreground">
            Perubahan di sini langsung tampil di header, footer, kontak, dan tombol WhatsApp publik tanpa rebuild.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Identitas &amp; Kontak</CardTitle>
            <CardDescription>
              Nomor WhatsApp otomatis dinormalisasi dari format 08xx menjadi 628xx.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p className="text-sm text-muted-foreground">Memuat pengaturan...</p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  saveMutation.mutate();
                }}
                className="flex flex-col gap-4"
              >
                {errMsg && (
                  <div role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {errMsg}
                  </div>
                )}
                {savedMsg && (
                  <output className="rounded-md bg-muted px-3 py-2 text-sm">{savedMsg}</output>
                )}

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
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="set-address">Alamat Lengkap</Label>
                  <textarea
                    id="set-address"
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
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

                <div className="grid gap-1.5">
                  <Label htmlFor="set-desc">Deskripsi Singkat Bisnis</Label>
                  <textarea
                    id="set-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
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

                <Button type="submit" disabled={saveMutation.isPending} className="w-fit">
                  {saveMutation.isPending ? "Menyimpan..." : "Simpan Pengaturan"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </PageWrapper>
  );
}
