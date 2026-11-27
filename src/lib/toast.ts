// Ponytail: stub ringan menggantikan `sonner` (dihapus dari package.json).
// API dibatasi toast.success/toast.error yang dipakai starter.
// Bila butuh parity penuh, ganti dengan Base UI Toast (toast.tsx).
export const toast = {
  success: (msg: string) => { try { console.log("[toast:success]", msg); } catch {} },
  error: (msg: string) => { try { console.error("[toast:error]", msg); } catch {} },
  promise: async <T>(p: Promise<T>) => { try { await p; } catch {} },
};
