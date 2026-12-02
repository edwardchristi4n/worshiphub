const COVER_SIZE = 600;
const QUALITY = 0.85;

export const COVER_ACCEPT = "image/jpeg,image/png,image/webp";
export const MAX_COVER_INPUT_BYTES = 15 * 1024 * 1024;

const EXTENSION: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg" };

export type PreparedCover = { blob: Blob; path: string };

function toBlob(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

/**
 * Potong foto menjadi persegi di tengah, kecilkan ke 600 piksel, lalu simpan sebagai WebP
 * (atau JPEG bila browser tidak bisa membuat WebP). Hasilnya kecil, jadi kuota storage aman.
 */
export async function prepareCover(file: File): Promise<PreparedCover> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const size = Math.min(COVER_SIZE, side);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas tidak tersedia");
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();

  const webp = await toBlob(canvas, "image/webp");
  const blob = webp?.type === "image/webp" ? webp : await toBlob(canvas, "image/jpeg");
  if (!blob) throw new Error("Gagal mengubah gambar");

  return { blob, path: `${crypto.randomUUID()}.${EXTENSION[blob.type] ?? "jpg"}` };
}
