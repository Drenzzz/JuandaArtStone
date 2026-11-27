export function CatalogMasthead({
  title,
  subtitle,
  backgroundUrl,
}: {
  title: string;
  subtitle: string;
  backgroundUrl?: string | null;
}) {
  return (
    <section className="relative overflow-hidden bg-neutral-950 pt-32 pb-16 text-white md:pt-40 md:pb-20">
      {backgroundUrl && (
        <img
          src={backgroundUrl}
          alt=""
          aria-hidden="true"
          width={1600}
          height={600}
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-black/70" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 md:px-8">
        <h1 className="font-serif text-4xl leading-tight font-bold tracking-tight text-white md:text-6xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
