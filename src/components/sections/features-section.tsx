import { t } from "../../lib/messages/id";

const STANDARDS = [
  {
    title: "Seleksi Bongkahan Terukur",
    description:
      "Setiap lempeng andesit, marmer, granit, dan palimanan disortir menurut kepadatan struktur dan keseragaman urat.",
  },
  {
    title: "Presisi Potong & Ketebalan",
    description:
      "Ukuran dan ketebalan disesuaikan dengan kebutuhan aplikasi dinding, fasad eksterior, lantai, maupun tepi kolam.",
  },
  {
    title: "Finishing Sesuai Karakter Ruang",
    description:
      "Tersedia pilihan bakar, poles, honed, hingga rata mesin untuk menghasilkan daya cengkeram dan pantulan cahaya tepat.",
  },
  {
    title: "Konsultasi Teknis Langsung",
    description:
      "Tim kami membantu estimasi kebutuhan volume, rekomendasi pola pasang, hingga koordinasi pengiriman proyek.",
  },
];

export function FeaturesSection() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-20 md:px-8 md:py-28">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-serif text-4xl leading-tight font-bold tracking-tight md:text-5xl">
            {t("home.standardsTitle")}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-foreground/80">
            {t("home.standardsSubtitle")}
          </p>
        </div>

        <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:col-span-7">
          {STANDARDS.map((item) => (
            <li key={item.title} className="flex flex-col gap-2 bg-card p-6">
              <h3 className="font-serif text-xl font-bold tracking-tight">{item.title}</h3>
              <p className="text-base leading-relaxed text-foreground/80">{item.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
