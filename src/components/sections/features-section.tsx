import { useState } from "react";
import { IconArrowRight } from "@tabler/icons-react";
import { cn } from "cn";
import { t } from "../../lib/messages/id";

const ROOM_PRESETS = [
  {
    id: "facade",
    room: "Fasad Eksterior",
    stone: "Andesit Abu Bakar / Susun Sirih",
    finish: "Bakar (Flamed) atau Rata Alam",
    thickness: "1.5 – 2.0 cm",
    note: "Tahan panas matahari dan hujan tropis, tidak mudah berlumut, dengan tekstur bayangan tegas.",
    catalogQuery: "andesit",
  },
  {
    id: "floor",
    room: "Lantai & Carport",
    stone: "Andesit Poles / Granit Kasar",
    finish: "Bakar Anti-Slip atau Honed",
    thickness: "2.0 – 3.0 cm",
    note: "Struktur padat menahan beban kendaraan dan lalu lintas tinggi dengan daya cengkeram aman saat basah.",
    catalogQuery: "granit",
  },
  {
    id: "interior",
    room: "Dinding Interior",
    stone: "Marmer Putih / Palimanan",
    finish: "Poles (Gloss) atau Honed Matte",
    thickness: "1.5 – 2.0 cm",
    note: "Urat alami marmer dan kehangatan palimanan memberi titik fokus tenang pada ruang tamu dan lobi.",
    catalogQuery: "marmer",
  },
  {
    id: "pool",
    room: "Tepi & Area Kolam",
    stone: "Batu Candi / Sukabumi Hijau",
    finish: "Rata Mesin (Sawn Cut) atau Honed",
    thickness: "2.0 cm",
    note: "Menyerap panas berlebih agar nyaman dipijak tanpa alas kaki dan menjaga nuansa air tetap sejuk.",
    catalogQuery: "",
  },
] as const;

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
  const [selectedRoomId, setSelectedRoomId] = useState<(typeof ROOM_PRESETS)[number]["id"]>("facade");
  const activeRoom = ROOM_PRESETS.find((r) => r.id === selectedRoomId) ?? ROOM_PRESETS[0];

  return (
    <section className="bg-foreground py-16 text-background md:py-24">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-4 md:px-8 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight md:text-5xl">
            <span className="block text-background">Lebih dari sekadar batu.</span>
            <span className="block text-background/45">Standar material terukur.</span>
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-background/75">
            {t("home.standardsSubtitle")}
          </p>

          <div className="mt-8 border-t border-background/15 pt-6">
            <p className="text-xs font-medium text-background/60">
              Simulasi rekomendasi per area pemasangan:
            </p>
            <div
              role="tablist"
              aria-label="Area pemasangan batu alam"
              className="mt-3 flex flex-wrap gap-1.5"
            >
              {ROOM_PRESETS.map((preset) => {
                const active = preset.id === activeRoom.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedRoomId(preset.id)}
                    className={cn(
                      "min-h-9 cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-background/20 bg-transparent text-background/80 hover:border-background/45 hover:text-background",
                    )}
                  >
                    {preset.room}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 border border-background/15 bg-background/5 p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif text-lg font-bold text-background">{activeRoom.stone}</h3>
                <span className="text-xs tabular-nums text-background/65">{activeRoom.thickness}</span>
              </div>
              <p className="mt-1 text-xs text-primary">{activeRoom.finish}</p>
              <p className="mt-2.5 text-sm leading-relaxed text-background/75">{activeRoom.note}</p>
              <a
                href={
                  activeRoom.catalogQuery
                    ? `/catalog?q=${encodeURIComponent(activeRoom.catalogQuery)}`
                    : "/catalog"
                }
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary underline underline-offset-4"
              >
                Lihat koleksi terkait
                <IconArrowRight className="size-3.5" />
              </a>
            </div>
          </div>
        </div>

        <ol className="divide-y divide-background/15 border-t border-background/15 lg:col-span-6 lg:col-start-7">
          {STANDARDS.map((item) => (
            <li key={item.title} className="py-7 first:pt-0 lg:first:pt-2">
              <h3 className="font-serif text-2xl font-bold tracking-tight text-background">
                {item.title}
              </h3>
              <p className="mt-2.5 max-w-xl text-base leading-relaxed text-background/75">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
