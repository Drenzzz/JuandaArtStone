import { useData } from "vike-react/useData";
import { CatalogMasthead } from "../../components/guest/catalog/catalog-masthead";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { t } from "../../lib/messages/id";
import type { data } from "./+data";

export default function Page() {
  const { settings } = useData<Awaited<ReturnType<typeof data>>>();

  return (
    <GuestShell settings={settings} overDarkHero>
      <CatalogMasthead title={t("privacy.title")} subtitle={t("privacy.subtitle")} />

      <section className="mx-auto w-full max-w-3xl px-4 py-16 md:px-8 md:py-24">
        <div className="flex flex-col gap-8 text-base leading-relaxed text-foreground/85">
          <div>
            <h2 className="font-serif text-2xl font-bold text-foreground">
              Data yang Kami Kumpulkan
            </h2>
            <p className="mt-2">
              Saat Anda mengirimkan pertanyaan melalui formulir kontak atau halaman produk, kami
              hanya menyimpan nama, nomor telepon/WhatsApp, email opsional, isi pesan, serta produk
              atau halaman asal pertanyaan.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold text-foreground">
              Tujuan Penggunaan & Retensi
            </h2>
            <p className="mt-2">
              Data pertanyaan hanya digunakan oleh tim {settings.businessName} untuk menanggapi
              konsultasi material Anda. Data pertanyaan disimpan maksimal 90 hari sebelum dibersihkan
              secara berkala, dan tidak digunakan untuk newsletter atau dibagikan kepada pihak ketiga.
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-bold text-foreground">
              Cookie & Pelacakan
            </h2>
            <p className="mt-2">
              Website publik ini tidak memasang cookie analitik atau pelacakan pihak ketiga. Token
              keamanan CSRF hanya dibuat saat Anda mengirimkan formulir pertanyaan.
            </p>
          </div>
        </div>
      </section>
    </GuestShell>
  );
}
