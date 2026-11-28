import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "../../lib/gsap";
import { t } from "../../lib/messages/id";
import { AsciiStoneCanvas } from "../ui/ascii-stone-canvas";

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
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!rootRef.current || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      gsap.from(".standard-row", {
        opacity: 0,
        y: 28,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".standards-list",
          start: "top 80%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={rootRef} className="bg-background py-14 md:py-20">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-8">
        <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-5">
          <div>
            <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight text-foreground md:text-4xl">
              {t("home.standardsTitle")}
            </h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-foreground/75">
              {t("home.standardsSubtitle")}
            </p>
          </div>

          <div className="jas-mineral-dark-gradient overflow-hidden rounded-2xl border border-border/30 p-5 text-[#f4ede3]">
            <AsciiStoneCanvas
              cols={40}
              rows={9}
              className="w-full text-[#e4d5c3]/75 transition-colors hover:text-[#f5ebe0]"
            />
            <p className="mt-4 text-xs leading-relaxed text-[#d9cbb9]/80">
              Struktur pori dan urat alami setiap lempeng batu disortir langsung sebelum dipotong dan dikirim.
            </p>
          </div>
        </div>

        <ol className="standards-list divide-y divide-border/80 border-y border-border/80 lg:col-span-6 lg:col-start-7">
          {STANDARDS.map((item) => (
            <li key={item.title} className="standard-row py-6 md:py-7">
              <h3 className="font-serif text-xl font-bold tracking-tight text-foreground md:text-2xl">
                {item.title}
              </h3>
              <p className="mt-2 max-w-xl text-base leading-relaxed text-foreground/75">
                {item.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
