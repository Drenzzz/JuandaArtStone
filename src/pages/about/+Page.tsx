import { IconArrowRight, IconBrandWhatsapp, IconCheck, IconTruckDelivery } from "@tabler/icons-react";
import { cn } from "cn";
import { useData } from "vike-react/useData";
import { AboutHeader } from "../../components/guest/about/about-header";
import { GuestShell } from "../../components/guest/layout/guest-shell";
import { buttonVariants } from "../../components/ui/button";
import { MagneticButton } from "../../components/ui/magnetic-button";
import { t } from "../../lib/messages/id";
import { buildGeneralWhatsappMessage, buildWhatsappUrl } from "../../lib/whatsapp";
import type { data } from "./+data";

const STORY_PARAGRAPHS = [
  "Juanda Art Stone merupakan penyedia batu alam yang telah beroperasi selama 5–10 tahun. Kami melayani kebutuhan material batu alam untuk hunian pribadi, bangunan komersial, maupun proyek konstruksi.",
  "Kami menyediakan pilihan batu alam Andesit dan Palimanan untuk berbagai kebutuhan, seperti fasad bangunan, dinding, lantai, taman, dan elemen dekoratif lainnya.",
  "Kami berupaya membantu pelanggan menemukan material yang sesuai dengan kebutuhan, konsep desain, dan anggaran proyek.",
];

const STONE_PRODUCTS = [
  {
    name: "Batu Andesit",
    tone: "Nuansa abu-abu hingga gelap",
    description:
      "Batu alam dengan nuansa abu-abu hingga gelap yang dapat digunakan untuk fasad, dinding, lantai, dan area luar ruangan sesuai jenis finishing dan kebutuhan pemasangan.",
    href: "/catalog",
  },
  {
    name: "Batu Palimanan",
    tone: "Karakter warna cerah alami",
    description:
      "Batu alam dengan karakter warna cerah dan tampilan alami yang cocok untuk mempercantik dinding, fasad, taman, serta elemen dekoratif bangunan.",
    href: "/catalog",
  },
];

const CONSULTATION_TOPICS = [
  "Jenis dan karakteristik batu alam.",
  "Ukuran dan ketebalan produk.",
  "Pilihan finishing yang tersedia.",
  "Ketersediaan stok.",
  "Perkiraan jumlah kebutuhan.",
  "Informasi harga dan pengiriman.",
];

type OrderStep = {
  step: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

const ORDER_STEPS: OrderStep[] = [
  {
    step: "01",
    title: "Hubungi Kami",
    paragraphs: [
      "Pelanggan menghubungi Juanda Art Stone melalui WhatsApp untuk menanyakan produk atau berkonsultasi mengenai kebutuhan batu alam.",
    ],
  },
  {
    step: "02",
    title: "Sampaikan Kebutuhan Anda",
    paragraphs: ["Agar kami dapat membantu dengan tepat, sampaikan informasi berikut:"],
    bullets: [
      "Jenis batu alam yang dicari: Andesit atau Palimanan.",
      "Ukuran dan finishing yang diinginkan, jika sudah ditentukan.",
      "Luas area atau jumlah kebutuhan.",
      "Penggunaan batu alam, misalnya untuk dinding, lantai, fasad, atau taman.",
      "Lokasi pengiriman.",
      "Foto area atau contoh desain, jika tersedia.",
    ],
  },
  {
    step: "03",
    title: "Konsultasi Produk dan Pengecekan Stok",
    paragraphs: [
      "Tim kami membantu memberikan informasi mengenai pilihan produk, spesifikasi, ukuran, finishing, dan ketersediaan stok sesuai kebutuhan pelanggan.",
    ],
  },
  {
    step: "04",
    title: "Terima Penawaran Harga",
    paragraphs: ["Setelah kebutuhan diketahui, tim kami memberikan rincian penawaran yang mencakup:"],
    bullets: [
      "Nama dan spesifikasi produk.",
      "Harga dan satuan penjualan.",
      "Jumlah pesanan.",
      "Total harga material.",
      "Biaya pengiriman jika berlaku.",
      "Informasi pembayaran dan estimasi pengiriman.",
    ],
  },
  {
    step: "05",
    title: "Konfirmasi Pesanan",
    paragraphs: [
      "Pelanggan memeriksa kembali seluruh rincian pesanan. Jika sudah sesuai, pelanggan dapat memberikan konfirmasi untuk melanjutkan pemesanan.",
    ],
  },
  {
    step: "06",
    title: "Lakukan Pembayaran",
    paragraphs: [
      "Pembayaran dilakukan melalui transfer bank ke rekening resmi yang diinformasikan oleh tim Juanda Art Stone.",
      "Setelah melakukan pembayaran, pelanggan mengirimkan bukti transfer untuk proses verifikasi. Pesanan diproses setelah pembayaran terkonfirmasi sesuai kesepakatan.",
    ],
  },
  {
    step: "07",
    title: "Persiapan dan Pengiriman Barang",
    paragraphs: [
      "Setelah pembayaran terverifikasi, tim kami mempersiapkan pesanan sesuai rincian yang telah disepakati.",
      "Pengiriman melayani wilayah Jabodetabek. Jadwal dan biaya pengiriman diinformasikan kepada pelanggan sebelum pengiriman dilakukan.",
    ],
  },
  {
    step: "08",
    title: "Pesanan Diterima",
    paragraphs: [
      "Pelanggan menerima dan memeriksa barang, termasuk jenis produk, jumlah, dan kondisi material.",
      "Apabila terdapat ketidaksesuaian atau kendala pada pesanan, segera hubungi tim Juanda Art Stone agar dapat ditindaklanjuti.",
    ],
  },
];

export default function Page() {
  const { settings } = useData<Awaited<ReturnType<typeof data>>>();
  const waHref = buildWhatsappUrl(
    settings.whatsappNumber,
    buildGeneralWhatsappMessage(settings.whatsappMessage),
  );

  return (
    <GuestShell settings={settings}>
      <AboutHeader
        title={t("about.title")}
        subtitle={t("about.subtitle")}
      />

      <section className="mx-auto w-full max-w-[1440px] px-4 pt-8 pb-16 sm:px-6 lg:px-8">
        {/* 1. Profil Usaha & Foto Material */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14">
          <div className="min-w-0 space-y-5">
            <h2 className="min-w-0 break-words font-serif text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl">
              Profil Usaha
            </h2>
            <div className="max-w-2xl space-y-4 text-base leading-relaxed text-foreground/85">
              {STORY_PARAGRAPHS.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl border border-border/60 bg-muted">
              <img
                src="/images/catalog-hero.jpg"
                alt="Sampel dan lempeng batu alam Juanda Art Stone"
                width={1600}
                height={900}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* 2. Produk Batu Alam Kami */}
        <div className="mt-16 border-t border-border/70 pt-12 md:mt-20 md:pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="min-w-0 break-words font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Produk Batu Alam Kami
            </h2>
            <a
              href="/catalog"
              className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              {t("common.viewCatalog")}
              <IconArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 border-t border-border/60 pt-8 md:grid-cols-2 md:gap-12">
            {STONE_PRODUCTS.map((product) => (
              <article key={product.name} className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="min-w-0 break-words font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                    {product.name}
                  </h3>
                  <span className="text-sm text-foreground/65">{product.tone}</span>
                </div>
                <p className="text-base leading-relaxed text-foreground/80">
                  {product.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* 3. Komitmen Kami & Layanan Pelanggan dan Pengiriman */}
        <div className="mt-16 grid grid-cols-1 gap-10 border-t border-border/70 pt-12 md:mt-20 md:pt-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-14">
          <div className="min-w-0 space-y-5">
            <h2 className="min-w-0 break-words font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Komitmen Kami
            </h2>
            <p className="max-w-2xl text-base leading-relaxed text-foreground/85">
              Kami berkomitmen memberikan informasi produk yang jelas dan membantu pelanggan sebelum menentukan pembelian.
            </p>
            <div className="space-y-3 pt-1">
              <p className="text-sm font-semibold text-foreground">
                Hal yang dapat dikonsultasikan meliputi:
              </p>
              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {CONSULTATION_TOPICS.map((topic) => (
                  <li
                    key={topic}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/80 sm:text-base"
                  >
                    <IconCheck
                      className="mt-1 size-4 shrink-0 text-secondary"
                      aria-hidden="true"
                    />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="min-w-0 rounded-2xl border border-border/70 bg-card p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary/12 text-secondary">
                <IconTruckDelivery className="size-5" aria-hidden="true" />
              </div>
              <h2 className="min-w-0 break-words font-serif text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Layanan Pelanggan dan Pengiriman
              </h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-foreground/80 sm:text-base">
              <p>
                Juanda Art Stone melayani kebutuhan pelanggan untuk pengiriman ke wilayah Jabodetabek.
              </p>
              <p>
                Pelanggan dapat berkonsultasi terlebih dahulu mengenai jenis material, jumlah kebutuhan, ketersediaan stok, serta biaya dan jadwal pengiriman.
              </p>
            </div>
          </aside>
        </div>

        {/* 4. Alur Konsultasi dan Pemesanan (Editorial Numbered Rail) */}
        <div className="mt-16 border-t border-border/70 pt-12 md:mt-20 md:pt-14">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-14">
            <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
              <h2 className="min-w-0 break-words font-serif text-2xl leading-tight font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                {t("about.processTitle")}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-foreground/80">
                Juanda Art Stone menyediakan batu alam Andesit dan Palimanan untuk kebutuhan hunian maupun proyek. Berikut langkah konsultasi dan pemesanan produk kami.
              </p>
            </div>

            <ol className="min-w-0 divide-y divide-border/70 border-y border-border/70">
              {ORDER_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-6 sm:py-7"
                >
                  <span className="font-serif text-2xl font-bold tabular-nums text-primary sm:text-3xl">
                    {item.step}
                  </span>
                  <div className="min-w-0 space-y-2.5">
                    <h3 className="min-w-0 break-words font-serif text-lg font-bold tracking-tight text-foreground sm:text-xl">
                      {item.title}
                    </h3>
                    {item.paragraphs.map((paragraph, idx) => (
                      <p
                        key={idx}
                        className="text-sm leading-relaxed text-foreground/80 sm:text-base"
                      >
                        {paragraph}
                      </p>
                    ))}
                    {item.bullets && (
                      <ul className="space-y-1.5 pt-1 text-sm leading-relaxed text-foreground/80 sm:text-base">
                        {item.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary/65"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* 5. Closing WhatsApp CTA */}
        <div className="jas-mineral-gradient mt-16 flex flex-col justify-between gap-6 rounded-3xl border border-border/70 p-8 md:mt-20 md:flex-row md:items-center md:p-10">
          <div className="min-w-0 max-w-xl">
            <h2 className="min-w-0 break-words font-serif text-2xl leading-snug font-bold tracking-tight text-foreground md:text-3xl">
              Konsultasikan Kebutuhan Batu Alam Anda
            </h2>
            <p className="mt-2.5 text-base leading-relaxed text-foreground/80">
              Masih bingung memilih Andesit atau Palimanan untuk hunian maupun proyek?
            </p>
            <p className="mt-1.5 text-base leading-relaxed text-foreground/80">
              Hubungi Juanda Art Stone melalui WhatsApp. Tim kami siap membantu memberikan informasi produk dan penawaran sesuai kebutuhan Anda.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5">
            {waHref && (
              <MagneticButton>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: "secondary", size: "lg" }),
                    "min-h-11 rounded-full px-6 text-sm font-semibold",
                  )}
                >
                  <IconBrandWhatsapp className="size-4" aria-hidden="true" />
                  {t("common.askWhatsapp")}
                </a>
              </MagneticButton>
            )}
            <a
              href="/catalog"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "min-h-11 rounded-full px-6 text-sm font-semibold",
              )}
            >
              {t("common.viewCatalog")}
              <IconArrowRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </GuestShell>
  );
}
