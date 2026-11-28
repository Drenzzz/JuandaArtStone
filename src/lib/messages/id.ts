export const messages = {
  brand: {
    name: "Juanda Art Stone",
    tagline: "Batu Alam Arsitektural & Material Pilihan",
    heroTitle: "Tekstur Batu Alam Pilihan",
    heroSubtitle:
      "Koleksi andesit, marmer, granit, dan palimanan pilihan untuk fasad, lantai, dinding, serta area lanskap.",
  },
  nav: {
    skipToContent: "Lewati ke konten utama",
    home: "Beranda",
    catalog: "Katalog",
    articles: "Artikel",
    portfolio: "Portofolio",
    about: "Tentang",
    contact: "Kontak",
    menu: "Menu navigasi",
    whatsappCta: "Konsultasi WhatsApp",
  },
  common: {
    viewCatalog: "Lihat Katalog",
    viewAllCatalog: "Jelajahi Semua Katalog",
    askWhatsapp: "Tanya via WhatsApp",
    noPhotoYet: "Foto segera hadir",
    allCategories: "Semua",
    previous: "Sebelumnya",
    next: "Berikutnya",
    notProvided: "Belum tersedia",
    close: "Tutup",
    backToHome: "Kembali ke Beranda",
    minutes: "menit baca",
    readMore: "Baca selengkapnya",
  },
  home: {
    categoriesTitle: "Pilihan Material Batu",
    categoriesSubtitle: "Telusuri ragam batu alam berdasarkan karakter permukaan dan kebutuhan ruang.",
    featuredTitle: "Produk Unggulan",
    featuredSubtitle: "Material yang paling sering dipilih untuk hunian dan proyek komersial.",
    standardsTitle: "Standar Material & Layanan",
    standardsSubtitle: "Pendekatan kerja kami dari pemilihan bongkahan hingga pengiriman ke lokasi proyek.",
    portfolioTitle: "Portofolio Pemasangan",
    articlesTitle: "Catatan & Panduan Batu",
    closingTitle: "Butuh Rekomendasi Material untuk Proyek Anda?",
    closingSubtitle:
      "Konsultasikan ukuran, jenis finishing, dan ketersediaan stok langsung dengan tim kami.",
  },
  catalog: {
    title: "Katalog Batu Alam",
    subtitle: "Temukan material batu alam sesuai karakter ruang, tekstur, dan ketebalan yang dibutuhkan.",
    searchPlaceholder: "Cari nama batu atau kegunaan...",
    searchButton: "Cari",
    sortNewest: "Terbaru",
    sortName: "Nama A-Z",
    emptyTitle: "Produk tidak ditemukan",
    emptyDescription: "Coba ubah kata kunci pencarian atau pilih kategori lain.",
    showingCount: "Menampilkan {count} produk",
  },
  product: {
    specifications: "Spesifikasi Material",
    materialType: "Jenis Material",
    color: "Warna",
    size: "Ukuran",
    thickness: "Ketebalan",
    finish: "Finishing",
    usage: "Penggunaan",
    relatedProducts: "Produk Terkait",
    relatedArticles: "Artikel Terkait",
    relatedProjects: "Portofolio Terkait",
    inquiryTitle: "Ajukan Pertanyaan Produk Ini",
  },
  contact: {
    title: "Hubungi Kami",
    subtitle: "Sampaikan kebutuhan material batu alam Anda atau hubungi kami langsung melalui WhatsApp.",
    infoTitle: "Informasi Toko",
    whatsappLabel: "WhatsApp",
    addressLabel: "Alamat",
    openingHoursLabel: "Jam Operasional",
    mapsLabel: "Lokasi Peta",
    openMaps: "Buka di Google Maps",
    socialLabel: "Media Sosial",
    formTitle: "Kirim Pertanyaan",
    nameLabel: "Nama Lengkap",
    phoneLabel: "Nomor Telepon / WhatsApp",
    emailLabel: "Email (opsional)",
    messageLabel: "Pesan / Kebutuhan Material",
    submitButton: "Kirim Pertanyaan",
    submitting: "Mengirim...",
    successMessage: "Terima kasih, pertanyaan Anda telah kami terima. Tim kami akan segera menghubungi Anda.",
  },
  about: {
    title: "Tentang Juanda Art Stone",
    subtitle: "Menyediakan batu alam berkualitas dengan seleksi tekstur dan ukuran yang konsisten untuk proyek arsitektur.",
    processTitle: "Alur Konsultasi & Pemesanan",
  },
  privacy: {
    title: "Kebijakan Privasi",
    subtitle: "Bagaimana kami menangani data yang Anda kirimkan melalui formulir pertanyaan.",
  },
  scope: {
    facade: "Fasad",
    floor: "Lantai",
    pool: "Kolam",
    other: "Lainnya",
  },
  error: {
    notFoundTitle: "Halaman Tidak Ditemukan",
    notFoundDescription: "Maaf, halaman atau produk yang Anda cari tidak tersedia atau sudah dipindahkan.",
    serverErrorTitle: "Terjadi Kesalahan Server",
    serverErrorDescription: "Mohon maaf, sistem sedang mengalami gangguan sementara. Silakan coba lagi nanti.",
  },
} as const;

type NestedRecord = { [key: string]: string | NestedRecord };

export function t(path: string, vars?: Record<string, string | number>): string {
  const parts = path.split(".");
  let current: unknown = messages;
  for (const part of parts) {
    if (current && typeof current === "object" && part in (current as NestedRecord)) {
      current = (current as NestedRecord)[part];
    } else {
      return path;
    }
  }
  if (typeof current !== "string") return path;
  if (!vars) return current;
  return current.replace(/\{(\w+)\}/g, (_, k: string) => (k in vars ? String(vars[k]) : `{${k}}`));
}
