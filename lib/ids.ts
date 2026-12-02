/** Ubah parameter URL menjadi id angka positif, atau null bila tidak valid. */
export function parseId(raw: string): number | null {
  return /^\d{1,9}$/.test(raw) && Number(raw) > 0 ? Number(raw) : null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Ubah parameter URL menjadi UUID, atau null bila formatnya salah. */
export function parseUUID(raw: string): string | null {
  return UUID.test(raw) ? raw : null;
}
