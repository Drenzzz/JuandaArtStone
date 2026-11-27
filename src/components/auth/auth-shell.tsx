export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div data-surface="admin" className="grid min-h-[100dvh] bg-background text-foreground lg:grid-cols-[7fr_5fr]">
      <aside className="hidden flex-col justify-between bg-neutral-950 p-12 text-white lg:flex">
        <div>
          <a href="/" className="font-serif text-2xl font-bold tracking-tight">
            Juanda Art Stone
          </a>
        </div>
        <div className="max-w-md">
          <p className="font-serif text-4xl leading-tight font-bold">
            Katalog Batu Alam &amp; Manajemen Konten
          </p>
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            Panel internal untuk mengelola produk batu alam, artikel, portofolio pemasangan, dan
            pertanyaan pelanggan.
          </p>
        </div>
        <p className="text-xs text-white/50">Juanda Art Stone · Panel Internal</p>
      </aside>

      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <p className="text-xs font-medium text-muted-foreground lg:hidden">Juanda Art Stone</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
